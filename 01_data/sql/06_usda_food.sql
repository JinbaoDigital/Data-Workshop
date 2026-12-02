-- 06_usda_food.sql  教师操作的例子一：美国农业部的食物摄入表。同学课后照着重做。
-- 状态：已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10）。
-- 数据：USDA ERS，Food Consumption, Nutrient Intakes, and Diet Quality，2015-18 归档里的 food_table2.csv（1372 行）。
--       用 01_data/scripts/fetch_usda_food.py 下载，原样装进来，一个字不改。清理全部在下面的查询里做。
-- 顺序：先执行第 0 步，再打开 06a_data_usda_food.sql 执行，然后回来从第 1 步往下。

-- 第 0 步  新建一个库，一张原始表。四列全部当文字
CREATE DATABASE IF NOT EXISTS usda_food DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE usda_food;
CREATE TABLE IF NOT EXISTS food_table2_raw (
  id          INT AUTO_INCREMENT PRIMARY KEY,   -- 原文件里的行号
  food_group  VARCHAR(200),
  variable    VARCHAR(80),
  value       VARCHAR(16),
  commodity   VARCHAR(200)
);

-- 第 1 步  看一眼
SELECT id, food_group, variable, value FROM food_table2_raw LIMIT 10;

-- 第 2 步  数一数：多少行，food_group 和 variable 各有几种写法，value 有几个是空的
SELECT COUNT(*) AS 行数,
       COUNT(DISTINCT food_group) AS food_group的写法,
       COUNT(DISTINCT variable)   AS variable的写法,
       SUM(value = '')            AS value是空的
FROM food_table2_raw;

-- 第 3 步  variable 一列里挤着两样东西：在哪吃的，哪两年。分隔的写法还有两种
SELECT variable, COUNT(*) AS 行数 FROM food_table2_raw GROUP BY variable ORDER BY MIN(id);

-- 第 4 步  清理：把挤在一起的拆开，空字符串换成空值，文字换成数字。存成视图 food_long
CREATE OR REPLACE VIEW food_long AS
SELECT id,
       TRIM(SUBSTRING_INDEX(food_group, ' (', 1))                           AS food,        -- 左括号前面：食物
       SUBSTRING_INDEX(SUBSTRING_INDEX(food_group, '(', -1), ')', 1)        AS unit,        -- 括号里面：单位
       SUBSTRING_INDEX(food_group, ' - ', -1)                               AS population,  -- 最后一段：人群
       TRIM(TRIM(TRAILING '-' FROM TRIM(LEFT(variable, CHAR_LENGTH(variable) - 7)))) AS source,  -- 去掉末尾 7 个字的年份
       RIGHT(variable, 7)                                                   AS years,
       CAST(NULLIF(value, '') AS DECIMAL(8,2))                              AS value
FROM food_table2_raw;

SELECT food, unit, population, source, years, value
FROM food_long
WHERE food = 'Added sugar' AND years LIKE '2015%' AND source IN ('Total', 'Away from home-School')
ORDER BY id;

-- 第 5 步  单位有几种
SELECT unit, COUNT(DISTINCT food) AS 几种食物 FROM food_long GROUP BY unit;

-- 第 6 步  第一轮处理：只要 2015-16 的 Total，三种食物各成一列，糖从茶匙换成克（讲义按 1 茶匙 4 克）
CREATE OR REPLACE VIEW food_2015 AS
SELECT MIN(id) AS seq, population,
       MAX(CASE WHEN food = 'Added sugar'        THEN value * 4 END) AS sugar_g,
       MAX(CASE WHEN food = 'Discretionary fats' THEN value     END) AS fat_g,
       MAX(CASE WHEN food = 'Discretionary oils' THEN value     END) AS oil_g
FROM food_long
WHERE years LIKE '2015%' AND source = 'Total'
GROUP BY population;

SELECT population, sugar_g, fat_g, oil_g FROM food_2015 ORDER BY seq;

-- 第 7 步  第二轮处理：算出原表里没有的量。糖减去脂肪和油
SELECT population, sugar_g, fat_g, oil_g,
       ROUND(sugar_g - fat_g - oil_g, 2) AS sugar_minus_fat_oil
FROM food_2015
ORDER BY seq;
