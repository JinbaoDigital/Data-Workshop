-- 06_practice.sql  两个小例子：成绩和学习时间，美国食物摄入。教师在课上操作，同学课后照着重做。
-- 状态：已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10）：整份脚本一次跑通，十个查询的结果都和讲义的数一致。
-- 数据抄自刘再行《信息与可视化设计》第 13 页和第 15 页的表。成绩表 24 行按讲义右表的标准化结果核对过；
-- 食物表只有 total 一列能用讲义第 14 页的结果核对，其余六列是照图抄的。原始出处：美国农业部 ERS，Food Consumption，2015-16。

CREATE DATABASE IF NOT EXISTS practice DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE practice;

-- ───── 例一：成绩和学习时间（24 行） ─────
DROP TABLE IF EXISTS grades;
CREATE TABLE grades (
  seq          INT PRIMARY KEY,      -- 讲义里的顺序
  name         VARCHAR(32),
  study_hours  DECIMAL(5,2),         -- 学习时间，小时
  grade        INT                   -- 成绩，分
);
INSERT INTO grades (seq, name, study_hours, grade) VALUES
  (1, 'Dan', 10, 50),
  (2, 'Joann', 11.5, 50),
  (3, 'Pedro', 9, 47),
  (4, 'Rosie', 16, 97),
  (5, 'Ethan', 9.25, 49),
  (6, 'Vicky', 1, 3),
  (7, 'Frederic', 11.5, 53),
  (8, 'Jimmie', 9, 42),
  (9, 'Rhonda', 8.5, 26),
  (10, 'Giovanni', 14.5, 74),
  (11, 'Francesca', 15.5, 82),
  (12, 'Rajab', 13.75, 62),
  (13, 'Naiyana', 9, 37),
  (14, 'Kian', 8, 15),
  (15, 'Jenny', 15.5, 70),
  (16, 'Jakeem', 8, 27),
  (17, 'Helena', 9, 36),
  (18, 'Ismat', 6, 35),
  (19, 'Anila', 10, 48),
  (20, 'Skye', 12, 52),
  (21, 'Daniel', 12.5, 63),
  (22, 'Aisha', 12, 64),
  (23, 'Bill', 8, NULL),
  (24, 'Ted', NULL, NULL);

-- 1 看一眼
SELECT * FROM grades;

-- 2 有空值的行。空值写作 NULL，判断用 IS NULL
SELECT * FROM grades WHERE study_hours IS NULL OR grade IS NULL;

-- 3 COUNT(*) 数行，COUNT(列) 只数有值的
SELECT COUNT(*) AS 行数, COUNT(study_hours) AS 有学习时间, COUNT(grade) AS 有成绩 FROM grades;

-- 4 两列各自的最小值和最大值
SELECT MIN(study_hours) AS 最短, MAX(study_hours) AS 最长, MIN(grade) AS 最低分, MAX(grade) AS 最高分 FROM grades;

-- 5 标准化：(x - min) / (max - min)。OVER () 表示在所有行上取最小最大，同时保留每一行
SELECT name, study_hours, grade,
       ROUND((study_hours - MIN(study_hours) OVER ()) / (MAX(study_hours) OVER () - MIN(study_hours) OVER ()), 1) AS hours_01,
       ROUND((grade - MIN(grade) OVER ()) / (MAX(grade) OVER () - MIN(grade) OVER ()), 1) AS grade_01
FROM grades
WHERE grade IS NOT NULL
ORDER BY grade_01 DESC, hours_01 DESC;

-- ───── 例二：美国食物摄入（21 行） ─────
-- 原始表照原样存：数字先当文字，因为 school 一列里有 NA
DROP TABLE IF EXISTS food_raw;
CREATE TABLE food_raw (
  seq         INT PRIMARY KEY,
  food        VARCHAR(32),          -- 三种：Added sugar，Discretionary fats，Discretionary oils
  unit        VARCHAR(16),          -- 糖是 tsp/1000kcal，另外两种是 g/1000kcal
  population  VARCHAR(64),
  pop_seq     INT,                  -- 人群在原表里的顺序
  total       VARCHAR(8),
  at_home     VARCHAR(8),
  away_total  VARCHAR(8),
  restaurant  VARCHAR(8),
  fast_food   VARCHAR(8),
  school      VARCHAR(8),
  other       VARCHAR(8)
);
INSERT INTO food_raw VALUES
  (1, 'Added sugar', 'tsp/1000kcal', 'Total population', 1, '7.74', '8.92', '8.24', '5.44', '8.16', '6.12', '13.33'),
  (2, 'Added sugar', 'tsp/1000kcal', 'Children age 2-19', 2, '8.39', '9.60', '9.15', '6.91', '9.27', '6.12', '16.14'),
  (3, 'Added sugar', 'tsp/1000kcal', 'Adults age 20-64', 3, '7.69', '9.09', '8.09', '5.08', '8.00', 'NA', '13.22'),
  (4, 'Added sugar', 'tsp/1000kcal', 'Seniors age 65 and above', 4, '6.97', '7.30', '7.11', '5.40', '6.52', 'NA', '9.37'),
  (5, 'Added sugar', 'tsp/1000kcal', 'Household income < 185% poverty line', 5, '8.11', '9.55', '8.48', '6.56', '8.44', '5.83', '13.00'),
  (6, 'Added sugar', 'tsp/1000kcal', 'Household income 185-300% poverty line', 6, '8.19', '9.20', '9.23', '5.28', '8.90', '5.38', '14.99'),
  (7, 'Added sugar', 'tsp/1000kcal', 'Household income > 300% poverty line', 7, '7.19', '8.20', '7.64', '4.80', '7.69', '7.14', '12.93'),
  (8, 'Discretionary fats', 'g/1000kcal', 'Total population', 1, '16.63', '15.76', '17.34', '16.05', '17.70', '14.37', '18.12'),
  (9, 'Discretionary fats', 'g/1000kcal', 'Children age 2-19', 2, '17.44', '16.67', '16.95', '16.52', '17.56', '14.37', '16.70'),
  (10, 'Discretionary fats', 'g/1000kcal', 'Adults age 20-64', 3, '16.07', '14.94', '17.54', '16.14', '17.66', 'NA', '18.44'),
  (11, 'Discretionary fats', 'g/1000kcal', 'Seniors age 65 and above', 4, '17.50', '17.42', '17.18', '15.19', '18.28', 'NA', '18.93'),
  (12, 'Discretionary fats', 'g/1000kcal', 'Household income < 185% poverty line', 5, '16.38', '15.71', '16.88', '16.22', '17.43', '15.68', '16.26'),
  (13, 'Discretionary fats', 'g/1000kcal', 'Household income 185-300% poverty line', 6, '17.46', '15.94', '18.00', '15.90', '18.37', '14.76', '20.31'),
  (14, 'Discretionary fats', 'g/1000kcal', 'Household income > 300% poverty line', 7, '16.50', '15.73', '17.48', '15.99', '17.66', '11.78', '18.93'),
  (15, 'Discretionary oils', 'g/1000kcal', 'Total population', 1, '13.01', '11.41', '14.48', '17.63', '15.24', '10.18', '9.23'),
  (16, 'Discretionary oils', 'g/1000kcal', 'Children age 2-19', 2, '12.06', '10.73', '13.17', '15.93', '15.49', '10.18', '8.91'),
  (17, 'Discretionary oils', 'g/1000kcal', 'Adults age 20-64', 3, '13.40', '11.66', '14.69', '17.52', '15.21', 'NA', '8.71'),
  (18, 'Discretionary oils', 'g/1000kcal', 'Seniors age 65 and above', 4, '12.96', '11.52', '16.19', '19.79', '14.82', 'NA', '11.97'),
  (19, 'Discretionary oils', 'g/1000kcal', 'Household income < 185% poverty line', 5, '12.50', '10.96', '13.78', '16.50', '15.69', '9.95', '9.14'),
  (20, 'Discretionary oils', 'g/1000kcal', 'Household income 185-300% poverty line', 6, '12.42', '11.49', '13.63', '19.91', '15.03', '9.81', '7.31'),
  (21, 'Discretionary oils', 'g/1000kcal', 'Household income > 300% poverty line', 7, '13.75', '11.81', '15.43', '17.58', '14.98', '10.85', '10.13');

-- 1 看一眼：单位有两种，school 一列有 NA
SELECT food, unit, population, total, school FROM food_raw;

-- 2 数一数每种食物有几个 NA
SELECT food, unit, COUNT(*) AS 行数, SUM(school = 'NA') AS school是NA FROM food_raw GROUP BY food, unit;

-- 3 NA 换成空值，文字换成数字
SELECT food, population, CAST(NULLIF(school, 'NA') AS DECIMAL(6,2)) AS school FROM food_raw WHERE food = 'Added sugar';

-- 4 第一轮：统一单位，整理成一行一个人群。讲义按 1 茶匙糖 4 克换算
CREATE OR REPLACE VIEW food AS
SELECT pop_seq, population,
       MAX(CASE WHEN food = 'Added sugar'        THEN CAST(total AS DECIMAL(6,2)) * 4 END) AS sugar_g,
       MAX(CASE WHEN food = 'Discretionary fats' THEN CAST(total AS DECIMAL(6,2))     END) AS fat_g,
       MAX(CASE WHEN food = 'Discretionary oils' THEN CAST(total AS DECIMAL(6,2))     END) AS oil_g
FROM food_raw
GROUP BY pop_seq, population;
SELECT * FROM food ORDER BY pop_seq;

-- 5 第二轮：算出原表里没有的量。糖减去脂肪和油
SELECT population, sugar_g, fat_g, oil_g,
       ROUND(sugar_g - fat_g - oil_g, 2) AS sugar_minus_fat_oil
FROM food
ORDER BY pop_seq;
