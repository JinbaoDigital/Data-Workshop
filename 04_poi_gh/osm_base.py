# -*- coding: utf-8 -*-
"""Grasshopper Python 3 脚本元件：读 fetch_osm.py 写的 osm_base.json，输出路网和河流。Rhino 8。

状态：已在 Windows 验证 2026-12-02（Rhino 8.34，路网 11911 条，河流 686 条）。只用标准库，不需要装任何包。

元件设置
  输入
    json_path  str    osm_base.json 的完整路径。不接时自动找 .gh 文件上一层的 01_data/raw/osm_base.json
  输出
    roads      Polyline 的树，分支 0 motorway，1 trunk，2 primary，3 secondary
    rivers     Polyline 的列表
    info       一句话：各类各有几条，数据日期和来源
"""
import json
import math
import os

import Rhino.Geometry as rg
from Grasshopper import DataTree
from Grasshopper.Kernel.Data import GH_Path

R_EARTH = 6371008.8
KINDS = ["motorway", "trunk", "primary", "secondary"]

lon0, lat0 = 113.3245, 23.1064          # 和「门店」用同一个原点
if not json_path:
    _doc = ghenv.Component.OnPingDocument()
    _base = os.path.dirname(_doc.FilePath) if _doc and _doc.FilePath else ""
    for _rel in ("../01_data/raw/osm_base.json", "../osm_base.json", "osm_base.json"):
        _p = os.path.normpath(os.path.join(_base, _rel))
        if os.path.isfile(_p):
            json_path = _p
            break
if not json_path:
    raise ValueError("找不到 osm_base.json，请把它的完整路径接到 json_path")
cos0 = math.cos(math.radians(lat0))

with open(json_path, encoding="utf-8") as f:
    data = json.load(f)

roads = DataTree[object]()
rivers = []
count = {}
for w in data.get("ways", []):
    if len(w["pts"]) < 2:
        continue
    pl = rg.Polyline([rg.Point3d(math.radians(lon - lon0) * R_EARTH * cos0,
                                 math.radians(lat - lat0) * R_EARTH, 0.0) for lon, lat in w["pts"]])
    k = w.get("kind", "other")
    count[k] = count.get(k, 0) + 1
    if k in KINDS:
        roads.Add(pl.ToNurbsCurve(), GH_Path(KINDS.index(k)))
    elif k == "river":
        rivers.append(pl.ToNurbsCurve())

info = "%s；取数日期 %s；%s" % (
    "，".join("%s %d 条" % kv for kv in sorted(count.items())),
    data.get("fetched_at", ""), data.get("license", ""))
