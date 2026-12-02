# -*- coding: utf-8 -*-
"""从 OpenStreetMap（Overpass API）取一个点周围一小块城市的底图：建筑，道路，水，绿地，兴趣点。只用标准库。

状态：已在 Windows 验证 2026-12-02（教师电脑上的 Linux 环境，maps.mail.ru 镜像）。
      香港中环半径 800 米：建筑 1449 栋，有 height 的 71，只有层数的 552，两个都没有的 826；道路 3510 条，兴趣点 472 个。
      overpass-api.de 当时回 406，kumi 超时，所以脚本先用一个很小的查询逐个试，通了再取数。

用法：
  python 01_data/scripts/fetch_osm_area.py                              # 默认香港中环，半径 800 米
  python 01_data/scripts/fetch_osm_area.py --lat 22.2819 --lon 114.1580 --radius 800 --name hk_central
  python 01_data/scripts/fetch_osm_area.py --lat 31.2304 --lon 121.4737 --name shanghai_people_square

换城市只改 --lat --lon --name 三个参数。半径上限 1500 米：范围再大，建筑有几万栋，Grasshopper 会很慢。
结果存 01_data/raw/osm_area_<name>_<日期>.json，带日期另存，旧文件保持原样。

建筑高度的规则（写进每栋楼的 h_src，图上要能看出哪些楼是估的）：
  1. 有 height 标签，用它                      h_src = "height"
  2. 没有 height，有 building:levels，层数乘 3 米   h_src = "levels"
  3. 两个都没有，height 留空                    h_src = "none"   （Grasshopper 里给默认高度，另上灰色）

OSM 的坐标是 WGS-84，不用换算。数据许可 ODbL，图上要写 © OpenStreetMap contributors。
Overpass 主站连不上时依次换镜像；都连不上就报告，不要改用别的来源。
"""
from __future__ import print_function
import argparse
import datetime
import json
import os
import re
import sys
import time

try:
    from urllib.parse import urlencode
    from urllib.request import urlopen, Request
except ImportError:
    from urllib import urlencode
    from urllib2 import urlopen, Request

ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]
LEVEL_M = 3.0
MAX_RADIUS = 1500

# 拆成几次小查询，镜像不容易超时。{a} 会换成 (around:半径,纬度,经度)
PARTS = [
    ("building", 'way["building"]{a};'),
    ("building_rel", 'relation["building"]{a};'),
    ("road", 'way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|pedestrian|footway|living_street|service)$"]{a};'),
    ("water", '(way["natural"~"^(water|coastline)$"]{a};way["waterway"~"^(river|canal|stream)$"]{a};);'),
    ("green", '(way["leisure"~"^(park|garden|pitch)$"]{a};way["landuse"~"^(grass|forest|recreation_ground)$"]{a};way["natural"="wood"]{a};);'),
    ("poi", '(node["amenity"~"^(cafe|restaurant|fast_food|bank|school|library)$"]{a};node["shop"="convenience"]{a};node["railway"~"^(station|subway_entrance)$"]{a};);'),
]
QUERY = "[out:json][timeout:90];{body}out tags geom;"


def num(text):
    """'12' '12.5' '12 m' '12m' -> 12.0；读不出数就返回 None。"""
    m = re.match(r"^\s*(-?\d+(?:\.\d+)?)", str(text or ""))
    return float(m.group(1)) if m else None


def height_of(tags):
    h = num(tags.get("height"))
    if h is not None and h > 0:
        return round(h, 1), "height"
    lv = num(tags.get("building:levels"))
    if lv is not None and lv > 0:
        return round(lv * LEVEL_M, 1), "levels"
    return None, "none"


def ring(el):
    return [[round(p["lon"], 7), round(p["lat"], 7)] for p in el.get("geometry", []) if p]


def simplify(kind, elements):
    """把 Overpass 的返回整理成 Grasshopper 好读的几类。kind 是 PARTS 里的名字。"""
    out = []
    for el in elements:
        tags = el.get("tags", {})
        if kind in ("building", "building_rel"):
            rings = [ring(el)] if el["type"] == "way" else [ring(m) for m in el.get("members", []) if m.get("role") == "outer" and m.get("type") == "way"]
            h, src = height_of(tags)
            for pts in rings:
                if len(pts) >= 4 and pts[0] == pts[-1]:
                    out.append({"id": el["id"], "pts": pts, "height": h, "h_src": src,
                                "levels": num(tags.get("building:levels")), "kind": tags.get("building", "yes"),
                                "name": tags.get("name", "")})
        elif kind == "road":
            pts = ring(el)
            if len(pts) >= 2:
                out.append({"pts": pts, "kind": tags.get("highway", ""), "name": tags.get("name", "")})
        elif kind in ("water", "green"):
            pts = ring(el)
            if len(pts) >= 2:
                k = tags.get("natural") or tags.get("waterway") or tags.get("leisure") or tags.get("landuse") or ""
                out.append({"pts": pts, "kind": k, "closed": len(pts) >= 4 and pts[0] == pts[-1]})
        elif kind == "poi" and el["type"] == "node":
            k = tags.get("amenity") or ("convenience" if tags.get("shop") == "convenience" else tags.get("railway", ""))
            out.append({"lon": round(el["lon"], 7), "lat": round(el["lat"], 7), "kind": k, "name": tags.get("name", "")})
    return out


def ask(url, q, timeout):
    req = Request(url, data=urlencode({"data": q}).encode("utf-8"),
                  headers={"User-Agent": "data-workshop teaching script"})
    return json.loads(urlopen(req, timeout=timeout).read().decode("utf-8"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lat", type=float, default=22.2819)
    ap.add_argument("--lon", type=float, default=114.1580)
    ap.add_argument("--radius", type=int, default=800, help="米，上限 %d" % MAX_RADIUS)
    ap.add_argument("--name", default="hk_central", help="写进文件名，用英文和下划线")
    ap.add_argument("--endpoint", help="直接指定一个 Overpass 地址，跳过逐个试")
    ap.add_argument("--outdir", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "raw"))
    a = ap.parse_args()
    if not 50 <= a.radius <= MAX_RADIUS:
        sys.exit("半径要在 50 到 %d 米之间" % MAX_RADIUS)
    around = "(around:%d,%.6f,%.6f)" % (a.radius, a.lat, a.lon)

    used, got = None, {}
    probe = "[out:json][timeout:15];way[\"building\"](around:50,%.6f,%.6f);out ids 1;" % (a.lat, a.lon)
    for url in ([a.endpoint] if a.endpoint else ENDPOINTS):
        try:
            ask(url, probe, 20)                      # 先用一个很小的查询试通不通，20 秒不回就换下一个
            got[PARTS[0][0]] = ask(url, QUERY.format(body=PARTS[0][1].format(a=around)), 100).get("elements", [])
            used = url
            break
        except Exception as ex:
            print("连不上 %s：%s" % (url, ex)); sys.stdout.flush()
    if used is None:
        sys.exit("三个 Overpass 地址都连不上")
    print("用 %s" % used); sys.stdout.flush()
    for kind, body in PARTS[1:]:
        time.sleep(3)
        for attempt in (1, 2, 3):
            try:
                got[kind] = ask(used, QUERY.format(body=body.format(a=around)), 100).get("elements", [])
                break
            except Exception as ex:
                print("%s 第 %d 次没取到：%s" % (kind, attempt, ex))
                time.sleep(8 * attempt)
        else:
            sys.exit("%s 取了三次都失败，停下。已取到的没有存盘" % kind)

    buildings = simplify("building", got["building"]) + simplify("building_rel", got["building_rel"])
    data = {
        "name": a.name, "center": [a.lon, a.lat], "radius": a.radius,
        "fetched_at": datetime.date.today().isoformat(), "source": used,
        "license": "© OpenStreetMap contributors, ODbL", "level_m": LEVEL_M,
        "buildings": buildings, "roads": simplify("road", got["road"]),
        "water": simplify("water", got["water"]), "green": simplify("green", got["green"]),
        "pois": simplify("poi", got["poi"]),
    }
    n = len(buildings)
    src = {k: sum(1 for b in buildings if b["h_src"] == k) for k in ("height", "levels", "none")}
    data["height_coverage"] = src
    out = os.path.join(a.outdir, "osm_area_%s_%s.json" % (a.name, data["fetched_at"].replace("-", "")))
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print("建筑 %d 栋：有 height 的 %d，只有层数的 %d，两个都没有的 %d" % (n, src["height"], src["levels"], src["none"]))
    print("道路 %d 条，水 %d，绿地 %d，兴趣点 %d" % (len(data["roads"]), len(data["water"]), len(data["green"]), len(data["pois"])))
    print("存到 %s" % os.path.normpath(out))


if __name__ == "__main__":
    main()
