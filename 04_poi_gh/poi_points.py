# r: pymysql
# -*- coding: utf-8 -*-
"""Grasshopper Python 3 脚本元件「门店」：读门店，输出点和每个点的颜色。Rhino 8。
状态：已在 Windows 验证 2026-12-02（Rhino 8.34，MySQL 和 CSV 两条路都读到 2257 个点）。
第一行 # r: pymysql 是 Rhino 8 声明第三方包的写法，第一次运行会联网安装，这台机器上用了约 6 秒。
没有网络时会怎样还没试过；装不上就删掉第一行，把 use_mysql 设成 False 读 CSV。

输入
  csv_path   str    store.csv 的完整路径。不接时自动找 .gh 文件上一层的 01_data/clean/store.csv
  use_mysql  bool   True 从 MySQL 读（要先装 pymysql），False 从 CSV 读
  sql        str    例如  SELECT * FROM v_map WHERE brand = '瑞幸'
  use_gcj    bool   True 时故意用高德原始坐标画点，用来看偏移；平时 False
输出
  pts        点的树，每个品牌一个分支，单位米
  colors     颜色的树，和 pts 的分支一致，接 Custom Preview 的 M
  brands     每个分支的品牌名
  info       一句话：读了多少行，来源是什么
"""
import csv
import math
import os

import Rhino.Geometry as rg
import System.Drawing as sd
from Grasshopper import DataTree
from Grasshopper.Kernel.Data import GH_Path

R_EARTH = 6371008.8
LON0, LAT0 = 113.3245, 23.1064          # 本地坐标原点：广州塔
BRAND_COLOR = {"瑞幸": (37, 125, 224), "库迪": (244, 114, 48), "星巴克": (0, 184, 148)}


def to_local(lon, lat):
    x = math.radians(lon - LON0) * R_EARTH * math.cos(math.radians(LAT0))
    y = math.radians(lat - LAT0) * R_EARTH
    return x, y


def find_default(*relative):
    doc = ghenv.Component.OnPingDocument()
    base = os.path.dirname(doc.FilePath) if doc and doc.FilePath else ""
    for rel in relative:
        p = os.path.normpath(os.path.join(base, rel))
        if os.path.isfile(p):
            return p
    return None


def read_mysql(query):
    import pymysql   # 放在函数里：只读 CSV 的同学不需要装
    conn = pymysql.connect(host="localhost", port=3306, user="reader", password="workshop",
                           database="workshop", charset="utf8mb4",
                           cursorclass=pymysql.cursors.DictCursor)
    try:
        with conn.cursor() as cur:
            cur.execute(query)
            return list(cur.fetchall())
    finally:
        conn.close()


def read_csv(path):
    with open(path, encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


if use_mysql:
    q = (sql or "SELECT * FROM v_map").strip().rstrip(";")
    if not q.lower().startswith("select"):
        raise ValueError("这里只接受 SELECT 开头的查询")
    rows = read_mysql(q)
    src = "MySQL：" + q
else:
    path = csv_path or find_default("../01_data/clean/store.csv", "../clean/store.csv", "store.csv")
    if not path:
        raise ValueError("找不到 store.csv，请把它的完整路径接到 csv_path")
    rows = read_csv(path)
    src = "CSV：" + str(path)

kx, ky = ("lng_gcj", "lat_gcj") if use_gcj else ("lng_wgs", "lat_wgs")

order, groups, skipped = [], {}, 0
for r in rows:
    try:
        lon, lat = float(r[kx]), float(r[ky])
    except (KeyError, TypeError, ValueError):
        skipped += 1
        continue
    b = str(r.get("brand") or "未分类")
    if b not in groups:
        groups[b] = []
        order.append(b)
    x, y = to_local(lon, lat)
    groups[b].append(rg.Point3d(x, y, 0.0))

pts, colors = DataTree[object](), DataTree[object]()
for i, b in enumerate(order):
    pts.AddRange(groups[b], GH_Path(i))
    colors.Add(sd.Color.FromArgb(*BRAND_COLOR.get(b, (120, 120, 120))), GH_Path(i))

brands = order
info = "%d 个点，%d 个品牌，跳过 %d 行没有坐标的；%s；坐标：%s" % (
    sum(len(v) for v in groups.values()), len(order), skipped, src,
    "GCJ-02（高德原始，偏的）" if use_gcj else "WGS-84")
