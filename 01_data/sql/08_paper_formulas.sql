-- 08_paper_formulas.sql  把两篇文献里的公式用咖啡门店表算一遍。全部是 SELECT，只读账号 reader 就能跑。
-- 状态：已在 Windows 验证 2026-12-02（MySQL 8.4.9，用只读账号 reader 经 pymysql 执行，三个查询各返回 33，11，3 行）。Workbench 里还没有截图。
-- 用法：Workbench 里 File > Open，选这个文件，Ctrl+Shift+Enter 整段执行；每个查询的结果各占一个结果页。
USE workshop;

-- 一  区位商 LQ（location quotient）
--    LQ = 这个区里某品牌的占比 / 全市里这个品牌的占比。大于 1：这个品牌在这个区比全市平均更集中。
SELECT district, brand, COUNT(*) AS stores,
       ROUND(  (COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY district))
             / (SUM(COUNT(*)) OVER (PARTITION BY brand) / SUM(COUNT(*)) OVER ()), 2) AS lq
FROM store
GROUP BY district, brand
ORDER BY brand, lq DESC;

-- 二  集中度 HHI（Herfindahl-Hirschman index）
--    HHI = 各品牌占比的平方和。三个品牌平分时是 0.333，一个品牌独占时是 1。
SELECT district, SUM(stores) AS stores, ROUND(SUM(share * share), 3) AS hhi
FROM (SELECT district, brand, COUNT(*) AS stores,
             COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY district) AS share
      FROM store GROUP BY district, brand) t
GROUP BY district
ORDER BY hhi DESC;

-- 三  最近邻指数 R（Clark & Evans 1954）
--    R = 实测的平均最近邻距离 / 随机分布时的期望距离。期望距离 = 0.5 / sqrt(密度)。
--    小于 1 偏聚集，等于 1 接近随机，大于 1 偏均匀。
--    研究范围：以 (113.3245, 23.1064) 为中心、边长 20 公里的方框，面积 400 平方公里 = 400000000 平方米。
--    每家店只和同品牌的店比。ST_Distance_Sphere 返回两点之间的球面距离，单位米。
WITH w AS (
  SELECT id, brand, lng_wgs, lat_wgs FROM store
  WHERE lng_wgs BETWEEN 113.3245 - 0.0978 AND 113.3245 + 0.0978
    AND lat_wgs BETWEEN 23.1064 - 0.0899 AND 23.1064 + 0.0899
), nn AS (
  SELECT a.id, a.brand,
         MIN(ST_Distance_Sphere(POINT(a.lng_wgs, a.lat_wgs), POINT(b.lng_wgs, b.lat_wgs))) AS d
  FROM w a JOIN w b ON a.brand = b.brand AND a.id <> b.id
  GROUP BY a.id, a.brand
)
SELECT brand, COUNT(*) AS n,
       ROUND(AVG(d), 1)                                         AS r_obs,
       ROUND(0.5 / SQRT(COUNT(*) / 400000000), 1)               AS r_exp,
       ROUND(AVG(d) / (0.5 / SQRT(COUNT(*) / 400000000)), 3)    AS R,
       ROUND((AVG(d) - 0.5 / SQRT(COUNT(*) / 400000000))
             / (0.26136 / SQRT(COUNT(*) * COUNT(*) / 400000000)), 1) AS z
FROM nn
GROUP BY brand
ORDER BY R;
