# -*- coding: utf-8 -*-
"""Grasshopper Python 3 脚本元件：读 fetch_osm_area.py 写的 osm_area_*.json，生成一小块城市的体块底图。Rhino 8。

状态：旧做法，课件里已经不用（2026-12-02 改成 osm_read.py 加 osm_project.py 加原生元件）。已在 Windows 验证 2026-12-02（Rhino 8，香港中环 800 米，1449 栋，三种上色都出图）。
      放进 Grasshopper 的 Python 3 Script 元件也跑通了，搭好的档是 osm_city.gh。只用标准库。

元件设置
  输入
    json_path  str    osm_area_*.json 的完整路径。不接时自动找 .gh 上一层 01_data/raw 里最新的一个
    mode       int    上色方式。0 按高度，1 按建筑类型，2 按到最近一个兴趣点的距离（0 到 300 米由深到浅）
    default_h  float  没有高度数据的楼给多高，米。默认 12
    poi_kind   str    mode 2 用哪一类兴趣点，默认 cafe。可选 restaurant，fast_food，convenience，station 等
  输出
    blocks     建筑体块（Extrusion）的列表
    colors     和 blocks 一一对应的颜色。没有高度数据的楼在 mode 0 里是灰色
    outlines   建筑轮廓线
    roads      Polyline 的树，分支 0 主干路，1 次干路和支路，2 步行
    water      水和海岸线
    green      绿地
    pois       兴趣点的树，一类一个分支；分支顺序见 info
    info       一句话：各类数量，高度数据的覆盖情况，数据日期和来源

原点是 json 里的 center，单位米，X 向东，Y 向北。OSM 是 WGS-84。
"""
import glob
import json
import math
import os

import Rhino.Geometry as rg
import System.Drawing as sd
from Grasshopper import DataTree
from Grasshopper.Kernel.Data import GH_Path

R_EARTH = 6371008.8
GREY = sd.Color.FromArgb(200, 200, 200)
NEAR_M = 300.0                            # mode 2 的色标范围：0 到 300 米
RAMP = [(237, 248, 251), (158, 202, 225), (66, 146, 198), (8, 81, 156), (8, 48, 107)]     # 浅到深，单一色相
KIND_COL = {"residential": (253, 174, 107), "apartments": (253, 174, 107), "house": (253, 208, 162),
            "commercial": (107, 174, 214), "office": (66, 146, 198), "retail": (158, 202, 225),
            "industrial": (189, 189, 189), "school": (161, 217, 155), "university": (116, 196, 118),
            "hospital": (252, 146, 114), "hotel": (188, 189, 220), "yes": (224, 224, 224)}
ROAD_BRANCH = {"motorway": 0, "trunk": 0, "primary": 0, "secondary": 1, "tertiary": 1, "residential": 1,
               "unclassified": 1, "living_street": 1, "service": 1, "pedestrian": 2, "footway": 2}

if not json_path:
    _doc = ghenv.Component.OnPingDocument()
    _base = os.path.dirname(_doc.FilePath) if _doc and _doc.FilePath else ""
    _found = sorted(glob.glob(os.path.normpath(os.path.join(_base, "..", "01_data", "raw", "osm_area_*.json"))))
    if _found:
        json_path = _found[-1]
if not json_path or not os.path.isfile(json_path):
    raise ValueError("找不到 osm_area_*.json，请把它的完整路径接到 json_path")
mode = int(mode) if mode is not None else 0
default_h = float(default_h) if default_h else 12.0
poi_kind = poi_kind or "cafe"

with open(json_path, encoding="utf-8") as f:
    data = json.load(f)
lon0, lat0 = data["center"]
cos0 = math.cos(math.radians(lat0))


def xy(lon, lat):
    return math.radians(lon - lon0) * R_EARTH * cos0, math.radians(lat - lat0) * R_EARTH


def ramp(t):
    t = max(0.0, min(1.0, t)) * (len(RAMP) - 1)
    i = min(int(t), len(RAMP) - 2); k = t - i
    a, b = RAMP[i], RAMP[i + 1]
    return sd.Color.FromArgb(*[int(round(a[j] + (b[j] - a[j]) * k)) for j in range(3)])


def curve(pts):
    return rg.Polyline([rg.Point3d(x, y, 0.0) for x, y in (xy(lon, lat) for lon, lat in pts)]).ToNurbsCurve()


# 兴趣点
pois = DataTree[object]()
poi_names = sorted(set(p["kind"] for p in data.get("pois", []) if p["kind"]))
poi_xy = {}
for p in data.get("pois", []):
    if not p["kind"]:
        continue
    x, y = xy(p["lon"], p["lat"])
    pois.Add(rg.Point3d(x, y, 0.0), GH_Path(poi_names.index(p["kind"])))
    poi_xy.setdefault(p["kind"], []).append((x, y))
targets = poi_xy.get(poi_kind, [])

# 建筑
blocks, colors, outlines = [], [], []
known = [b["height"] for b in data.get("buildings", []) if b.get("height")]
h_max = max(known) if known else default_h
rows = []
for b in data.get("buildings", []):
    c = curve(b["pts"])
    if c is None or not c.IsClosed:
        continue
    if c.ClosedCurveOrientation(rg.Vector3d.ZAxis) == rg.CurveOrientation.Clockwise:
        c.Reverse()
    h = b["height"] if b.get("height") else default_h
    ex = rg.Extrusion.Create(c, h, True)
    if ex is None:
        continue
    cx = sum(xy(lon, lat)[0] for lon, lat in b["pts"][:-1]) / (len(b["pts"]) - 1)
    cy = sum(xy(lon, lat)[1] for lon, lat in b["pts"][:-1]) / (len(b["pts"]) - 1)
    d = min(math.hypot(cx - tx, cy - ty) for tx, ty in targets) if targets else None
    rows.append((ex, c, b, h, d))
for ex, c, b, h, d in rows:
    if mode == 1:
        col = sd.Color.FromArgb(*KIND_COL.get(b.get("kind", "yes"), KIND_COL["yes"]))
    elif mode == 2:
        col = GREY if d is None else ramp(1.0 - min(d, NEAR_M) / NEAR_M)   # 越近越深，NEAR_M 米以外都是最浅
    else:
        col = GREY if b.get("h_src") == "none" else ramp(math.sqrt(h / h_max))
    blocks.append(ex); colors.append(col); outlines.append(c)

# 道路，水，绿地
roads = DataTree[object]()
for r in data.get("roads", []):
    roads.Add(curve(r["pts"]), GH_Path(ROAD_BRANCH.get(r["kind"], 1)))
water = [curve(w["pts"]) for w in data.get("water", [])]
green = [curve(g["pts"]) for g in data.get("green", [])]

cov = data.get("height_coverage", {})
info = "%s，半径 %d 米。建筑 %d 栋：有 height 的 %d，按层数乘 %g 米估的 %d，没有数据按 %g 米画的 %d。道路 %d 条，兴趣点 %d 个（%s）。%s 取数，%s" % (
    data.get("name", ""), data.get("radius", 0), len(blocks), cov.get("height", 0), data.get("level_m", 3.0), cov.get("levels", 0),
    default_h, cov.get("none", 0), len(data.get("roads", [])), len(data.get("pois", [])),
    "，".join("%d %s" % (i, k) for i, k in enumerate(poi_names)), data.get("fetched_at", ""), data.get("license", ""))
