# r: pymysql
# -*- coding: utf-8 -*-
"""Grasshopper Python 3 脚本元件：读门店，输出按品牌分支的点。Rhino 8。

状态：未在 Rhino 里跑过。第一行 # r: pymysql 是 Rhino 8 声明第三方包的写法，
第一次运行会联网安装；装不上时把 use_mysql 设成 False，改读 CSV，其余不变。

元件设置（在元件上放大后加减端口，右键改名和 Type Hint）
  输入
    use_mysql  bool   True 从 MySQL 读，False 从 CSV 读
    sql        str    例如  SELECT * FROM v_map WHERE brand = '瑞幸'
    csv_path   str    01_data/clean/store.csv 的完整路径（File Path 元件）
    lon0       float  本地坐标原点的经度，默认 113.3245
    lat0       float  本地坐标原点的纬度，默认 23.1064
    use_gcj    bool   True 时故意用高德原始坐标画点，用来看偏移；平时 False
  输出
    pts        Point3d 的树，每个品牌一个分支，单位米
    brands     每个分支的品牌名，顺序和分支一致
    names      店名的树，和 pts 一一对应
    districts  行政区的树，和 pts 一一对应
    info       一句话：读了多少行，来源是什么
"""
import csv
import math

import Rhino.Geometry as rg
from Grasshopper import DataTree
from Grasshopper.Kernel.Data import GH_Path

R_EARTH = 6371008.8


def to_local(lon, lat, lon_0, lat_0):
    x = math.radians(lon - lon_0) * R_EARTH * math.cos(math.radians(lat_0))
    y = math.radians(lat - lat_0) * R_EARTH
    return x, y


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


lon0 = 113.3245 if lon0 is None else float(lon0)
lat0 = 23.1064 if lat0 is None else float(lat0)
sql = sql or "SELECT * FROM v_map"

if use_mysql:
    q = sql.strip().rstrip(";")
    if not q.lower().startswith("select"):
        raise ValueError("这里只接受 SELECT 开头的查询")
    rows = read_mysql(q)
    src = "MySQL：" + q
else:
    if not csv_path:
        raise ValueError("use_mysql 为 False 时要接上 csv_path")
    rows = read_csv(csv_path)
    src = "CSV：" + str(csv_path)

kx, ky = ("lng_gcj", "lat_gcj") if use_gcj else ("lng_wgs", "lat_wgs")

order, groups = [], {}
skipped = 0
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
    x, y = to_local(lon, lat, lon0, lat0)
    groups[b].append((rg.Point3d(x, y, 0.0), str(r.get("name") or ""), str(r.get("district") or "")))

pts, names, districts = DataTree[object](), DataTree[object](), DataTree[object]()
for i, b in enumerate(order):
    path = GH_Path(i)
    for p, n, d in groups[b]:
        pts.Add(p, path)
        names.Add(n, path)
        districts.Add(d, path)

brands = order
total = sum(len(v) for v in groups.values())
info = "%d 个点，%d 个品牌，跳过 %d 行没有坐标的；%s；坐标：%s" % (
    total, len(order), skipped, src, "GCJ-02（高德原始，偏的）" if use_gcj else "WGS-84")
