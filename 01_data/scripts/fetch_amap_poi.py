# -*- coding: utf-8 -*-
"""从高德开放平台取 POI，写成 CSV。只用标准库。

状态：未在真实接口上跑过。第一次运行先加 --probe，看一页原始返回，核对字段名。

用法（PowerShell）：
  $env:AMAP_KEY = "你的 Web 服务 key"          # 不要写进文件，不要提交
  python 01_data/scripts/fetch_amap_poi.py --probe
  python 01_data/scripts/fetch_amap_poi.py --city 广州 --brands 瑞幸咖啡 星巴克 库迪咖啡

接口：搜索 POI 2.0  https://lbs.amap.com/api/webservice/guide/api-advanced/newpoisearch
  GET https://restapi.amap.com/v5/place/text
一次查询返回的总条数有上限，所以按 行政区 x 品牌 拆开查，再按 id 去重。
请求之间停 0.35 秒，遇到配额或并发错误就停下并报告，不要重试刷接口。
"""
from __future__ import print_function
import argparse
import csv
import json
import os
import sys
import time

try:
    from urllib.parse import urlencode
    from urllib.request import urlopen
except ImportError:  # Python 2
    from urllib import urlencode
    from urllib2 import urlopen

sys.path.insert(0, os.path.dirname(__file__))
import coord  # noqa: E402

URL = "https://restapi.amap.com/v5/place/text"

# 广州 11 个区的 adcode（国家统计局区划代码）。运行 --probe 时会打印接口返回的 adcode，用来核对。
GUANGZHOU = [
    ("440103", "荔湾区"), ("440104", "越秀区"), ("440105", "海珠区"), ("440106", "天河区"),
    ("440111", "白云区"), ("440112", "黄埔区"), ("440113", "番禺区"), ("440114", "花都区"),
    ("440115", "南沙区"), ("440117", "从化区"), ("440118", "增城区"),
]

FIELDS = ["id", "name", "brand_query", "type", "typecode", "pname", "cityname", "adname", "adcode",
          "address", "business_area", "rating", "cost", "lng_gcj", "lat_gcj", "lng_wgs", "lat_wgs", "fetched_at"]


def call(params):
    raw = urlopen(URL + "?" + urlencode(params), timeout=20).read().decode("utf-8")
    data = json.loads(raw)
    if str(data.get("status")) != "1":
        raise RuntimeError("高德返回错误 infocode=%s info=%s" % (data.get("infocode"), data.get("info")))
    return data


def text(v):
    """高德把空值写成 [] 或 ''，统一成空字符串。"""
    if v is None or v == [] or v == {}:
        return ""
    return str(v).strip()


def rows_of(data, brand, stamp):
    for p in data.get("pois") or []:
        loc = text(p.get("location"))
        if "," not in loc:
            continue
        lng, lat = [float(t) for t in loc.split(",")[:2]]
        wlng, wlat = coord.gcj_to_wgs(lng, lat)
        biz = p.get("business") or {}
        yield {
            "id": text(p.get("id")), "name": text(p.get("name")), "brand_query": brand,
            "type": text(p.get("type")), "typecode": text(p.get("typecode")),
            "pname": text(p.get("pname")), "cityname": text(p.get("cityname")),
            "adname": text(p.get("adname")), "adcode": text(p.get("adcode")),
            "address": text(p.get("address")), "business_area": text(biz.get("business_area")),
            "rating": text(biz.get("rating")), "cost": text(biz.get("cost")),
            "lng_gcj": "%.6f" % lng, "lat_gcj": "%.6f" % lat,
            "lng_wgs": "%.6f" % wlng, "lat_wgs": "%.6f" % wlat, "fetched_at": stamp,
        }


def fetch(key, brand, adcode, page_size=25, max_pages=40, pause=0.35):
    out = []
    for page in range(1, max_pages + 1):
        data = call({"key": key, "keywords": brand, "region": adcode, "city_limit": "true",
                     "show_fields": "business", "page_size": page_size, "page_num": page})
        got = list(rows_of(data, brand, time.strftime("%Y-%m-%d")))
        out.extend(got)
        time.sleep(pause)
        if len(data.get("pois") or []) < page_size:
            break
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--city", default="广州")
    ap.add_argument("--brands", nargs="+", default=["瑞幸咖啡", "星巴克", "库迪咖啡"])
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "raw", "poi_raw.csv"))
    ap.add_argument("--probe", action="store_true", help="只取一页并打印原始 JSON")
    a = ap.parse_args()

    key = os.environ.get("AMAP_KEY")
    if not key:
        sys.exit("没有找到环境变量 AMAP_KEY")
    if a.city != "广州":
        sys.exit("目前只内置了广州的行政区表，其他城市先补 adcode 表")

    if a.probe:
        data = call({"key": key, "keywords": a.brands[0], "region": GUANGZHOU[3][0], "city_limit": "true",
                     "show_fields": "business", "page_size": 5, "page_num": 1})
        print(json.dumps(data, ensure_ascii=False, indent=1)[:4000])
        return

    seen, rows, log = set(), [], []
    for brand in a.brands:
        for adcode, adname in GUANGZHOU:
            got = fetch(key, brand, adcode)
            new = [r for r in got if r["id"] not in seen]
            seen.update(r["id"] for r in new)
            rows.extend(new)
            log.append((brand, adname, len(got), len(new)))
            print("%s %s 返回 %d 条，新增 %d 条" % (brand, adname, len(got), len(new)))

    out = os.path.abspath(a.out)
    with open(out, "w", newline="", encoding="utf-8-sig") as f:   # 带 BOM，Excel 直接打开不乱码
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)
    print("共 %d 条，写到 %s" % (len(rows), out))
    full = [l for l in log if l[2] >= 25 * 40]
    if full:
        print("这些组合取满了翻页上限，可能不全，需要再拆小：", full)


if __name__ == "__main__":
    main()
