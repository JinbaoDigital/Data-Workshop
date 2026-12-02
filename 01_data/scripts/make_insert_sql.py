# -*- coding: utf-8 -*-
"""把 raw 里的 CSV 写成 INSERT 脚本（01_data/sql/02a、02b）。新版 Workbench 没有 CSV 导入向导时用。
用法：python 01_data/scripts/make_insert_sql.py
"""
import csv, os
ROOT = os.path.join(os.path.dirname(__file__), "..")

def q(v):
    return "'" + v.replace("\\", "\\\\").replace("'", "''") + "'"

def gen(csv_rel, table, out_rel, head, chunk=200, numeric=()):
    rows = list(csv.DictReader(open(os.path.join(ROOT, csv_rel), encoding="utf-8-sig")))
    cols = list(rows[0].keys())
    lines = [head, "", "USE workshop;", "TRUNCATE TABLE %s;" % table, ""]
    for i in range(0, len(rows), chunk):
        lines.append("INSERT INTO %s (%s) VALUES" % (table, ", ".join(cols)))
        lines.append(",\n".join("(" + ", ".join((r[c] if c in numeric and r[c] != "" else q(r[c])) for c in cols) + ")"
                                for r in rows[i:i + chunk]) + ";")
        lines.append("")
    lines.append("SELECT '%s' AS t, COUNT(*) AS n FROM %s;" % (table, table))
    with open(os.path.join(ROOT, out_rel), "w", encoding="utf-8", newline="\r\n") as f:
        f.write("\n".join(lines) + "\n")
    print(out_rel, len(rows), "rows")

if __name__ == "__main__":
    gen("raw/poi_raw.csv", "poi_raw", "sql/02a_data_poi_raw.sql",
        "-- 02a_data_poi_raw.sql  把 poi_raw.csv 写成 INSERT 语句。由 make_insert_sql.py 生成，不要手改。\n"
        "-- 新版 MySQL Workbench（26.x）没有导入 CSV 的向导：File，Open，选这个文件，Run Script。")
    gen("raw/district.csv", "district", "sql/02b_data_district.sql",
        "-- 02b_data_district.sql  11 个区的面积和常住人口。来源见 source_url 列。",
        numeric=("population_10k", "area_km2", "data_year"))
