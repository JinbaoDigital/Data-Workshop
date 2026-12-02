# -*- coding: utf-8 -*-
"""下载美国农业部 ERS 的食物密度表（2015-18 归档），原样写成 CSV 和一个 INSERT 脚本。
状态：已在 Windows 那台机器的 Linux 环境里跑过 2026-12-02（下载 122,728 字节的 ZIP，取出 1,372 行）。

来源：USDA Economic Research Service, Food Consumption, Nutrient Intakes, and Diet Quality（归档数据 2015-18）
      https://www.ers.usda.gov/data/foodconsumption
用到的文件：ZIP 里的 food_table2.csv，Average density of food group by food source and demographic characteristics
原文件是 Windows-1252 编码（年份里的短横是 U+2013），这里转成 UTF-8，内容一个字不改。

用法：python 01_data/scripts/fetch_usda_food.py            联网下载
      python 01_data/scripts/fetch_usda_food.py some.zip   用已经下载好的 ZIP
输出：01_data/raw/usda_food_table2_2015_18.csv，01_data/sql/06a_data_usda_food.sql
"""
import csv, io, os, sys, zipfile, urllib.request

URL = ("https://www.ers.usda.gov/media/5460/data-on-food-consumption-and-nutrient-intakes-by-food-source-"
       "and-demographic-characteristics-2015-18.zip?v=51021")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")


def main():
    if len(sys.argv) > 1:
        blob = open(sys.argv[1], "rb").read()
    else:
        req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
        blob = urllib.request.urlopen(req, timeout=120).read()
    z = zipfile.ZipFile(io.BytesIO(blob))
    name = [n for n in z.namelist() if n.endswith("food_table2.csv")][0]
    text = z.read(name).decode("cp1252")
    rows = list(csv.reader(io.StringIO(text)))
    header, data = rows[0], rows[1:]
    out_csv = os.path.join(ROOT, "01_data", "raw", "usda_food_table2_2015_18.csv")
    with open(out_csv, "w", encoding="utf-8-sig", newline="") as f:
        csv.writer(f).writerows(rows)
    q = lambda s: "'" + s.replace("\\", "\\\\").replace("'", "''") + "'"
    out_sql = os.path.join(ROOT, "01_data", "sql", "06a_data_usda_food.sql")
    with open(out_sql, "w", encoding="utf-8", newline="\n") as f:
        f.write("-- 06a_data_usda_food.sql  美国农业部 food_table2.csv 的 %d 行，原样写成 INSERT。由 fetch_usda_food.py 生成，不要手改。\n" % len(data))
        f.write("-- 先执行 06_usda_food.sql 的建库建表部分，再执行这个文件。\n\nUSE usda_food;\nTRUNCATE TABLE food_table2_raw;\n\n")
        for i in range(0, len(data), 200):
            f.write("INSERT INTO food_table2_raw (food_group, variable, value, commodity) VALUES\n")
            f.write(",\n".join("  (" + ", ".join(q(c) for c in r) + ")" for r in data[i:i + 200]) + ";\n\n")
    print(header, len(data), "rows ->", os.path.basename(out_csv), os.path.basename(out_sql))


if __name__ == "__main__":
    main()
