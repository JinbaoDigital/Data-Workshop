-- 09b  SQL 入门：查询。练习用的库 sql_basics，表 shop 里是从 store 表抄来的几家真实门店。
-- 状态：已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10，逐句执行并截图）。一句一句执行：光标放在那一句上，按 Ctrl+Shift+Enter。
USE sql_basics;

SELECT * FROM shop;

SELECT name, district, cost FROM shop;

SELECT name, cost FROM shop WHERE brand = '星巴克';

SELECT name, district, cost FROM shop WHERE district = '天河区' AND cost < 20;

SELECT name, cost FROM shop WHERE cost BETWEEN 10 AND 25;

SELECT name, district FROM shop WHERE district IN ('越秀区', '海珠区');

SELECT name FROM shop WHERE name LIKE '%广州%';

SELECT name, rating FROM shop ORDER BY rating DESC, name LIMIT 3;

SELECT COUNT(*) AS 行数, AVG(cost) AS 平均人均, MAX(rating) AS 最高评分 FROM shop;

SELECT brand, COUNT(*) AS 店数, ROUND(AVG(cost), 1) AS 平均人均 FROM shop GROUP BY brand;
