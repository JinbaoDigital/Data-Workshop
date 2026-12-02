# -*- coding: utf-8 -*-
"""export_clean.py  把 03_clean.sql 和 04_queries.sql 的结果用 Python 再算一遍，写到 01_data/clean/。
状态：已在云端跑过 2026-12-02，行数和 MySQL 里的视图一致（store 2257，v_flow 33，v_flow6 21）。
用途：Power BI 没装 MySQL 驱动时读这些 CSV；Grasshopper 连不上库时读 store.csv。
"""
import csv, os, collections
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "..", "raw"); OUT = os.path.join(HERE, "..", "clean")

def brand_of(name):
    n = name.lower()
    if "瑞幸" in name or "luckin" in n: return "瑞幸"
    if "星巴克" in name or "starbucks" in n or "starbuks" in n: return "星巴克"
    if "库迪" in name or "cotti" in n: return "库迪"
    return None

def num(s):
    s = (s or "").strip()
    return s if s else ""

def write(name, header, rows):
    with open(os.path.join(OUT, name), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f); w.writerow(header); w.writerows(rows)
    print(name, len(rows))

def main():
    os.makedirs(OUT, exist_ok=True)
    seen, store = set(), []
    for r in csv.DictReader(open(os.path.join(RAW, "poi_raw.csv"), encoding="utf-8-sig")):
        b = brand_of(r["name"])
        if not b or not r["adname"].strip() or not r["lng_gcj"].strip(): continue
        if not r["cityname"].startswith("广州") or r["id"] in seen: continue
        seen.add(r["id"])
        store.append([r["id"], b, r["name"].strip(), r["adname"].strip(), r["business_area"].strip(),
                      r["address"].strip(), num(r["rating"]), num(r["cost"]),
                      r["lng_gcj"], r["lat_gcj"], r["lng_wgs"], r["lat_wgs"]])
    write("store.csv", ["id","brand","name","district","business_area","address","rating","cost",
                        "lng_gcj","lat_gcj","lng_wgs","lat_wgs"], store)
    pop = {r["district"]: float(r["population_10k"]) for r in csv.DictReader(open(os.path.join(RAW, "district.csv"), encoding="utf-8-sig"))}
    bd = collections.Counter((s[1], s[3]) for s in store)
    dist = collections.Counter(s[3] for s in store)
    brands = ["瑞幸", "库迪", "星巴克"]
    write("v_share.csv", ["brand","stores"], [[b, sum(v for (bb, _), v in bd.items() if bb == b)] for b in brands])
    write("v_structure.csv", ["district","brand","stores"], [[d, b, bd[(b, d)]] for d, _ in dist.most_common() for b in brands])
    write("v_ratio.csv", ["district","luckin","starbucks","luckin_per_starbucks"],
          [[d, bd[("瑞幸", d)], bd[("星巴克", d)], round(bd[("瑞幸", d)] / bd[("星巴克", d)], 1)] for d, _ in dist.most_common()])
    write("v_percap.csv", ["district","stores","population_10k","stores_per_10k"],
          [[d, n, pop[d], round(n / pop[d], 2)] for d, n in dist.most_common()])
    write("flow.csv", ["source","target","value"], [[b, d, bd[(b, d)]] for b in brands for d, _ in dist.most_common()])
    top6 = [d for d, _ in dist.most_common(6)]
    f6 = collections.Counter()
    for (b, d), v in bd.items(): f6[(b, d if d in top6 else "其他")] += v
    write("flow6.csv", ["source","target","value"], [[b, d, f6[(b, d)]] for b in brands for d in top6 + ["其他"]])

if __name__ == "__main__":
    main()
