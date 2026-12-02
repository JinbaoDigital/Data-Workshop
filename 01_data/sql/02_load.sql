-- 02_load.sql  把三份 CSV 导进三张表。状态：未在 MySQL 上跑过。
-- 注意：Workbench 26.x 已经没有 Table Data Import Wizard（表的右键菜单里只有 Select Rows、Copy to Clipboard、Send to SQL Editor、Drop Table）。
-- 课上改用 02a_data_poi_raw.sql 和 02b_data_district.sql：File，Open，Run Script。这两个文件已在 Windows 验证 2026-12-02，poi_raw 2258 行约 2 秒。
-- 下面的 LOAD DATA 写法留作参考。
--
-- 课上用的做法（不用改任何设置）：
--   Workbench 左侧 Schemas，展开 workshop，在表名上右键，Table Data Import Wizard，
--   选 CSV，选 Use existing table，编码 utf-8，一路 Next。
--   poi_raw 用 01_data/raw/poi_raw.csv
--   district 用 01_data/raw/district.csv
--   brand_quarter 用 01_data/raw/brand_quarter.csv
--
-- 下面是命令行做法，行数多时快得多，但要先打开 local_infile：
--   服务端  SET GLOBAL local_infile = 1;
--   客户端  mysql --local-infile=1 -u root -p workshop
-- Workbench 里要在连接的 Advanced 页 Others 框里加一行 OPT_LOCAL_INFILE=1 再重连。
-- 路径改成自己机器上的路径，用正斜杠。

USE workshop;

LOAD DATA LOCAL INFILE 'D:/DataWorkshop/data-workshop/01_data/raw/poi_raw.csv'
INTO TABLE poi_raw
CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"'
LINES TERMINATED BY '\r\n'
IGNORE 1 LINES;

LOAD DATA LOCAL INFILE 'D:/DataWorkshop/data-workshop/01_data/raw/district.csv'
INTO TABLE district
CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"'
LINES TERMINATED BY '\r\n'
IGNORE 1 LINES;

LOAD DATA LOCAL INFILE 'D:/DataWorkshop/data-workshop/01_data/raw/brand_quarter.csv'
INTO TABLE brand_quarter
CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"'
LINES TERMINATED BY '\r\n'
IGNORE 1 LINES;

-- 导完先数一数，和 CSV 的行数对一下（CSV 行数减 1 行表头）
SELECT 'poi_raw' AS t, COUNT(*) AS n FROM poi_raw
UNION ALL SELECT 'district', COUNT(*) FROM district
UNION ALL SELECT 'brand_quarter', COUNT(*) FROM brand_quarter;

-- 带 BOM 的 CSV 第一行第一格可能多出一个看不见的字符，查一下
SELECT id, HEX(LEFT(id, 3)) FROM poi_raw LIMIT 1;
