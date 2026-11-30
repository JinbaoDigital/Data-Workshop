# -*- coding: utf-8 -*-
"""读洗好的表，写 slides/numbers.json。课件里的数字都从这里取，不手写。

用法：python 01_data/scripts/make_numbers.py
输入：01_data/clean/store.csv（MySQL 里 store 表的导出）、01_data/raw/district.csv、01_data/raw/brand_quarter.csv
"""
from __future__ import print_function
import csv
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")


def read(rel):
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def main():
    N = {}
    raw = read("01_data/raw/poi_raw.csv")
    store = read("01_data/clean/store.csv")
    district = read("01_data/raw/district.csv")
    quarter = read("01_data/raw/brand_quarter.csv")

    if raw is not None:
        N["raw_rows"] = len(raw)
        N["fetched_at"] = raw[0]["fetched_at"] if raw else ""
    if store is not None:
        N["store_rows"] = len(store)
        N["dropped_rows"] = (N.get("raw_rows") or 0) - len(store)
        by_brand, by_district, pair = {}, {}, {}
        for r in store:
            by_brand[r["brand"]] = by_brand.get(r["brand"], 0) + 1
            by_district[r["district"]] = by_district.get(r["district"], 0) + 1
            pair[(r["brand"], r["district"])] = pair.get((r["brand"], r["district"]), 0) + 1
        N["by_brand"] = by_brand
        N["by_district"] = by_district
        top = sorted(by_district.items(), key=lambda kv: -kv[1])
        N["top_district"], N["top_district_n"] = top[0]
        N["n_district"] = len(by_district)
        N["pairs"] = len(pair)
        for b, n in by_brand.items():
            N["share_" + b] = round(100.0 * n / len(store), 1)
    if district is not None and store is not None:
        pop = {r["district"]: float(r["population_10k"]) for r in district if r.get("population_10k")}
        per = {d: round(n / pop[d], 2) for d, n in N["by_district"].items() if d in pop and pop[d] > 0}
        N["per_10k"] = per
        if per:
            best = max(per.items(), key=lambda kv: kv[1])
            N["densest_district"], N["densest_per_10k"] = best
    if quarter is not None:
        N["quarter_rows"] = len(quarter)
        N["quarters"] = sorted({r["quarter"] for r in quarter})

    out = os.path.join(ROOT, "slides", "numbers.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(N, f, ensure_ascii=False, indent=1, sort_keys=True)
    print(json.dumps(N, ensure_ascii=False, indent=1, sort_keys=True))
    print("写到", os.path.abspath(out))


if __name__ == "__main__":
    main()
