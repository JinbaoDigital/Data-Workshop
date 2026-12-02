-- 03_clean.sql  从 poi_raw 洗出 store。状态：第 4 步（写入 store）已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10）：2258 行留下 2257 行，瑞幸 1314，库迪 587，星巴克 356。其余几步的查询还没逐条跑。
-- 每一步先 SELECT 看一眼有多少行会受影响，再做下一步。原始表 poi_raw 始终不改。

USE workshop;

-- 第 1 步  看原始数据长什么样
SELECT COUNT(*) AS 行数, COUNT(DISTINCT id) AS 不同的id FROM poi_raw;
SELECT brand_query, COUNT(*) AS n FROM poi_raw GROUP BY brand_query;
SELECT typecode, type, COUNT(*) AS n FROM poi_raw GROUP BY typecode, type ORDER BY n DESC LIMIT 20;

-- 高德的分类不可靠：同是瑞幸的门店，有的标咖啡厅 050500，有的标休闲餐饮 050400、甜品店、冷饮店，
-- 还有标成公司、服装店、住宅小区的。所以不按分类筛，按店名里的品牌筛。

-- 第 2 步  搜关键词会带回不相干的点，按名字看一遍
--   搜 瑞幸咖啡 可能带回写字楼里的公司、停车场、自提柜
SELECT name, type, address FROM poi_raw
WHERE name NOT LIKE '%瑞幸%' AND name NOT LIKE '%luckin%'
  AND name NOT LIKE '%星巴克%' AND name NOT LIKE '%Starbucks%'
  AND name NOT LIKE '%库迪%' AND name NOT LIKE '%COTTI%'
LIMIT 50;

-- 第 3 步  空值有几种写法：NULL、空字符串、只有空格
SELECT
  SUM(adname IS NULL OR TRIM(adname) = '')               AS 没有行政区,
  SUM(lng_gcj IS NULL OR TRIM(lng_gcj) = '')             AS 没有坐标,
  SUM(business_area IS NULL OR TRIM(business_area) = '') AS 没有商圈,
  SUM(rating IS NULL OR TRIM(rating) = '')               AS 没有评分
FROM poi_raw;

-- 第 4 步  写入 store：统一品牌写法，文字转数字，去掉首尾空格，按 id 去重
TRUNCATE TABLE store;

INSERT INTO store (id, brand, name, district, business_area, address, rating, cost,
                   lng_gcj, lat_gcj, lng_wgs, lat_wgs)
SELECT
  id,
  CASE
    WHEN name LIKE '%瑞幸%' OR LOWER(name) LIKE '%luckin%'    THEN '瑞幸'
    WHEN name LIKE '%星巴克%' OR LOWER(name) LIKE '%starbucks%'
      OR LOWER(name) LIKE '%starbuks%'                         THEN '星巴克'   -- 原始数据里有一家拼错的
    WHEN name LIKE '%库迪%' OR LOWER(name) LIKE '%cotti%'     THEN '库迪'
  END                                             AS brand,
  TRIM(MAX(name))                                 AS name,
  TRIM(MAX(adname))                               AS district,
  NULLIF(TRIM(MAX(business_area)), '')            AS business_area,
  NULLIF(TRIM(MAX(address)), '')                  AS address,
  CAST(NULLIF(TRIM(MAX(rating)), '') AS DECIMAL(3,1)) AS rating,
  CAST(NULLIF(TRIM(MAX(cost)), '') AS DECIMAL(8,2))   AS cost,
  CAST(MAX(lng_gcj) AS DECIMAL(10,6)), CAST(MAX(lat_gcj) AS DECIMAL(10,6)),
  CAST(MAX(lng_wgs) AS DECIMAL(10,6)), CAST(MAX(lat_wgs) AS DECIMAL(10,6))
FROM poi_raw
WHERE TRIM(COALESCE(adname, '')) <> ''
  AND TRIM(COALESCE(lng_gcj, '')) <> ''
  AND cityname LIKE '广州%'
GROUP BY id, brand
HAVING brand IS NOT NULL;

-- 第 5 步  核对：洗掉了多少，为什么
SELECT (SELECT COUNT(DISTINCT id) FROM poi_raw) AS 原始, (SELECT COUNT(*) FROM store) AS 留下;
SELECT brand, COUNT(*) AS n FROM store GROUP BY brand;

-- 第 6 步  同一家店被收录两次（名字相同，坐标相差不到约 20 m）
SELECT a.id, b.id, a.name, a.address, b.address
FROM store a JOIN store b
  ON a.brand = b.brand AND a.id < b.id
 AND ABS(a.lng_gcj - b.lng_gcj) < 0.0002 AND ABS(a.lat_gcj - b.lat_gcj) < 0.0002
LIMIT 50;
-- 这一步只列出来看，删不删由人决定：同一栋楼里开两家店是真实存在的。
