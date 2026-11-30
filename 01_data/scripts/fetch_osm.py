# -*- coding: utf-8 -*-
"""从 OpenStreetMap（Overpass API）取广州的主干路网和水系，存成 JSON。只用标准库。

状态：已在云端对真实接口跑通 2026-12-01（overpass-api.de 和 kumi 从云端连不上，用的是 maps.mail.ru 镜像）。
一次查全部会 504，所以拆成四次小查询。Windows 和国内网络下还没跑过。

用法：
  python 01_data/scripts/fetch_osm.py                # 默认广州中心城区的范围
  python 01_data/scripts/fetch_osm.py --bbox 22.95 113.15 23.25 113.50

OSM 的坐标是 WGS-84，不用换算。数据许可 ODbL，图上要写 © OpenStreetMap contributors。
Overpass 主站连不上时依次换镜像；都连不上就报告，不要改用别的来源。
"""
from __future__ import print_function
import argparse
import json
import os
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

# 一次要全部会让镜像超时（504），所以拆成四次小查询，结果合并。
PARTS = [
    'way["highway"~"^(motorway|trunk)$"]',
    'way["highway"="primary"]',
    'way["highway"="secondary"]',
    'way["waterway"="river"]',
]
QUERY = "[out:json][timeout:90];{part}({s},{w},{n},{e});out tags geom;"


def ask(url, q, timeout):
    req = Request(url, data=urlencode({"data": q}).encode("utf-8"),
                  headers={"User-Agent": "data-workshop teaching script"})
    return json.loads(urlopen(req, timeout=timeout).read().decode("utf-8"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bbox", nargs=4, type=float, default=[22.95, 113.15, 23.25, 113.50],
                    metavar=("S", "W", "N", "E"))
    ap.add_argument("--from-files", nargs="+", metavar="JSON",
                    help="不联网，改读已经存下来的 Overpass 原始返回（一个或几个 .json）")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "raw", "osm_base.json"))
    a = ap.parse_args()
    s, w, n, e = a.bbox
    # 先用第一段小查询找一个连得上的地址，再用它取其余三段
    elements, used = [], None
    if a.from_files:
        for fp in a.from_files:
            with open(fp, encoding="utf-8") as f:
                elements.extend(json.load(f).get("elements", []))
        used = "saved Overpass responses"
    for url in ([] if a.from_files else ENDPOINTS):
        try:
            elements = ask(url, QUERY.format(part=PARTS[0], s=s, w=w, n=n, e=e), 100).get("elements", [])
            used = url
            break
        except Exception as ex:
            print("连不上 %s：%s" % (url, ex))
    if used is None:
        sys.exit("三个 Overpass 地址都连不上")
    print("用 %s" % used)
    for part in ([] if a.from_files else PARTS[1:]):
        time.sleep(3)
        got = None
        for attempt in (1, 2, 3):          # 镜像偶尔 504，最多试三次，每次多等一会儿
            try:
                got = ask(used, QUERY.format(part=part, s=s, w=w, n=n, e=e), 150).get("elements", [])
                break
            except Exception as ex:
                print("  第 %d 次没成：%s" % (attempt, ex))
                time.sleep(15 * attempt)
        if got is None:
            sys.exit("这一段三次都没取到，停下：" + part)
        print("  %s  %d 条" % (part, len(got)))
        elements.extend(got)
    data = {"elements": elements}

    ways, seen = [], set()
    for el in data.get("elements", []):
        if el.get("type") != "way" or "geometry" not in el or el["id"] in seen:
            continue
        seen.add(el["id"])
        tags = el.get("tags", {})
        kind = tags.get("highway") or ("river" if tags.get("waterway") or tags.get("natural") else "other")
        ways.append({"id": el["id"], "kind": kind, "name": tags.get("name", ""),
                     "pts": [[round(p["lon"], 6), round(p["lat"], 6)] for p in el["geometry"]]})

    out = os.path.abspath(a.out)
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"source": used, "bbox": a.bbox, "fetched_at": time.strftime("%Y-%m-%d"),
                   "license": "ODbL, © OpenStreetMap contributors", "ways": ways}, f, ensure_ascii=False)
    kinds = {}
    for wy in ways:
        kinds[wy["kind"]] = kinds.get(wy["kind"], 0) + 1
    print("共 %d 条线：%s，写到 %s" % (len(ways), kinds, out))


if __name__ == "__main__":
    main()
