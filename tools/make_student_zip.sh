#!/bin/bash
# 打一个发给学生的包。只放学生用得到的文件；不放密钥、教师的草稿和旧版本。用法：bash tools/make_student_zip.sh
set -e
cd "$(dirname "$0")/.."
N=数据工作坊_学生资料
D=/tmp/student_pkg/$N
rm -rf /tmp/student_pkg && mkdir -p "$D"/{00_课件,01_data/raw,01_data/clean,01_data/sql,01_data/scripts,02_powerbi,03_rawgraphs,04_grasshopper}
cp 数据工作坊_课件_v3.pdf "$D/00_课件/数据工作坊_课件.pdf"
cp 数据工作坊_课件_v3.pptx "$D/00_课件/数据工作坊_课件（带备注）.pptx"
cp 00_prep/课前准备_软件安装.pdf "$D/00_课件/"
cp 01_data/clean/*.csv "$D/01_data/clean/"
cp 01_data/raw/{district.csv,district_bazhuayu_20261202.csv,poi_raw.csv,usda_food_table2_2015_18.csv,osm_export_hk_central_20261202.osm,osm_export_gz_tianhe_20261202.osm} "$D/01_data/raw/"
cp 01_data/sql/*.sql "$D/01_data/sql/"
cp 01_data/scripts/{coord.py,fetch_amap_poi.py,export_clean.py,make_insert_sql.py} "$D/01_data/scripts/"
cp 01_data/clean/flow6.csv 03_rawgraphs/wide.csv "$D/03_rawgraphs/"
cp 04_poi_gh/{osm_read.py,osm_project.py,osm_native.gh,gz_tianhe.gh} "$D/04_grasshopper/"
cp tools/student_README.md "$D/README.md"
cd /tmp/student_pkg && rm -f "$N.zip" && zip -qr -X "$N.zip" "$N" && ls -la "$N.zip"
