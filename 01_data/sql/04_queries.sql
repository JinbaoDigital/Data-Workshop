-- 04_queries.sql  五个动作，和后面每张图要用的那张表。状态：六个视图已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10）（v_flow 33 行，v_map 2257 行）；上半部分的示例查询还没逐条跑。
-- 每条查询上面写的是这句话用中文怎么说。

USE workshop;

-- ───── 五个动作 ─────

-- 筛选 WHERE：天河区的瑞幸有哪些
SELECT name, address FROM store WHERE brand = '瑞幸' AND district = '天河区';

-- 排序 ORDER BY：评分最高的 10 家
SELECT brand, name, rating FROM store WHERE rating IS NOT NULL ORDER BY rating DESC, name LIMIT 10;

-- 分组 GROUP BY 加 汇总 COUNT：每个品牌各有几家店
SELECT brand, COUNT(*) AS stores FROM store GROUP BY brand ORDER BY stores DESC;

-- 分组以后再筛选 HAVING：门店超过 100 家的行政区
SELECT district, COUNT(*) AS stores FROM store GROUP BY district HAVING stores > 100;

-- 连接 JOIN：门店数接上人口，算每万人有几家
SELECT s.district,
       COUNT(*)                                   AS stores,
       d.population_10k,
       ROUND(COUNT(*) / d.population_10k, 2)      AS stores_per_10k
FROM store s
JOIN district d ON d.district = s.district
GROUP BY s.district, d.population_10k
ORDER BY stores_per_10k DESC;
-- 天河的店最多，不等于天河的店最密。换一个分母，排名会变。

-- 连接时丢了谁 LEFT JOIN：有没有哪个区在 store 里有、在 district 里对不上
SELECT s.district, COUNT(*) AS stores
FROM store s LEFT JOIN district d ON d.district = s.district
WHERE d.district IS NULL
GROUP BY s.district;

-- ───── 四张图各自要的表 ─────

-- 图 1 占比（饼图）：一列类别，一列数量
CREATE OR REPLACE VIEW v_share AS
SELECT brand, COUNT(*) AS stores FROM store GROUP BY brand;

-- 图 2 结构（堆叠条形图 / 矩形树图）：两列类别，一列数量
CREATE OR REPLACE VIEW v_structure AS
SELECT district, brand, COUNT(*) AS stores FROM store GROUP BY district, brand;

-- 图 3 趋势（折线图）：一列时间，一列类别，一列数量
CREATE OR REPLACE VIEW v_trend AS
SELECT quarter, brand, stores, scope FROM brand_quarter ORDER BY quarter, brand;

-- 图 4 流向（桑基图）：来源，去向，数量
--   RAWGraphs 的 Sankey Diagram 要的就是这三列
CREATE OR REPLACE VIEW v_flow AS
SELECT brand AS source, district AS target, COUNT(*) AS value
FROM store GROUP BY brand, district;

--   三层的流向：品牌 到 行政区 到 商圈。冲积图（Alluvial Diagram）要的是每行一条路径
CREATE OR REPLACE VIEW v_flow3 AS
SELECT brand, district, COALESCE(business_area, '未标商圈') AS business_area, COUNT(*) AS stores
FROM store GROUP BY brand, district, COALESCE(business_area, '未标商圈');

-- 图 5 地图：Grasshopper 读这张
CREATE OR REPLACE VIEW v_map AS
SELECT id, brand, name, district, lng_wgs, lat_wgs, lng_gcj, lat_gcj FROM store;

-- 把查询结果存成 CSV：在 Workbench 结果网格上方点 Export，存到 01_data/clean/
--   v_flow 存成 flow.csv，v_flow3 存成 flow3.csv，store 整表存成 store.csv

-- ───── 2026-12-02 补充的三张表 ─────

-- 图 3 比值（条形图）：每个区里，一家星巴克对应几家瑞幸
CREATE OR REPLACE VIEW v_ratio AS
SELECT district,
       SUM(brand = '瑞幸')   AS luckin,
       SUM(brand = '星巴克') AS starbucks,
       ROUND(SUM(brand = '瑞幸') / SUM(brand = '星巴克'), 1) AS luckin_per_starbucks
FROM store GROUP BY district;

-- 换分母：门店数接上人口，每万人几家
CREATE OR REPLACE VIEW v_percap AS
SELECT s.district, COUNT(*) AS stores, d.population_10k,
       ROUND(COUNT(*) / d.population_10k, 2) AS stores_per_10k
FROM store s JOIN district d ON d.district = s.district
GROUP BY s.district, d.population_10k;

-- 桑基图用：门店最多的 6 个区留名字，其余 5 个区并成 其他
CREATE OR REPLACE VIEW v_flow6 AS
SELECT s.brand AS source,
       IF(t.district IS NULL, '其他', s.district) AS target,
       COUNT(*) AS value
FROM store s
LEFT JOIN (SELECT district FROM store GROUP BY district ORDER BY COUNT(*) DESC LIMIT 6) t
       ON t.district = s.district
GROUP BY s.brand, IF(t.district IS NULL, '其他', s.district);

-- ───── 标准化（最小最大法）。已在 Windows 验证 2026-12-02（MySQL 8.4.9）：11 行，天河 1.00，白云 0.91，从化 0.00 ─────
-- OVER () 的意思：在所有行上取最小值和最大值，同时保留每一行
SELECT district, stores,
       ROUND((stores - MIN(stores) OVER ()) / (MAX(stores) OVER () - MIN(stores) OVER ()), 2) AS stores_01,
       population_10k,
       ROUND((population_10k - MIN(population_10k) OVER ()) / (MAX(population_10k) OVER () - MIN(population_10k) OVER ()), 2) AS pop_01
FROM v_percap
ORDER BY stores DESC;
