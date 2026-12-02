-- 07_grades.sql  教师操作的例子二：成绩和学习时间，做标准化。同学课后照着重做。
-- 状态：已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10）。
-- 数据：抄自刘再行《信息与可视化设计》第 15 页左边的表，24 行。按公式算出的结果和讲义右边的表逐格核对过。

CREATE DATABASE IF NOT EXISTS class_grades DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE class_grades;
DROP TABLE IF EXISTS grades;
CREATE TABLE grades (
  seq          INT PRIMARY KEY,      -- 讲义里的顺序
  name         VARCHAR(32),
  study_hours  DECIMAL(5,2),         -- 学习时间，小时
  grade        INT                   -- 成绩，分
);
INSERT INTO grades (seq, name, study_hours, grade) VALUES
  (1, 'Dan', 10, 50), (2, 'Joann', 11.5, 50), (3, 'Pedro', 9, 47), (4, 'Rosie', 16, 97),
  (5, 'Ethan', 9.25, 49), (6, 'Vicky', 1, 3), (7, 'Frederic', 11.5, 53), (8, 'Jimmie', 9, 42),
  (9, 'Rhonda', 8.5, 26), (10, 'Giovanni', 14.5, 74), (11, 'Francesca', 15.5, 82), (12, 'Rajab', 13.75, 62),
  (13, 'Naiyana', 9, 37), (14, 'Kian', 8, 15), (15, 'Jenny', 15.5, 70), (16, 'Jakeem', 8, 27),
  (17, 'Helena', 9, 36), (18, 'Ismat', 6, 35), (19, 'Anila', 10, 48), (20, 'Skye', 12, 52),
  (21, 'Daniel', 12.5, 63), (22, 'Aisha', 12, 64), (23, 'Bill', 8, NULL), (24, 'Ted', NULL, NULL);

-- 第 1 步  看一眼
SELECT * FROM grades;

-- 第 2 步  有空值的行。空值写作 NULL，判断用 IS NULL
SELECT * FROM grades WHERE study_hours IS NULL OR grade IS NULL;

-- 第 3 步  COUNT(*) 数行，COUNT(列) 只数有值的
SELECT COUNT(*) AS 行数, COUNT(study_hours) AS 有学习时间, COUNT(grade) AS 有成绩 FROM grades;

-- 第 4 步  两列各自的最小值和最大值
SELECT MIN(study_hours) AS 最短, MAX(study_hours) AS 最长, MIN(grade) AS 最低分, MAX(grade) AS 最高分 FROM grades;

-- 第 5 步  标准化：(x - min) / (max - min)。OVER () 表示在所有行上取最小最大，同时保留每一行
SELECT name, study_hours, grade,
       ROUND((study_hours - MIN(study_hours) OVER ()) / (MAX(study_hours) OVER () - MIN(study_hours) OVER ()), 1) AS hours_01,
       ROUND((grade - MIN(grade) OVER ()) / (MAX(grade) OVER () - MIN(grade) OVER ()), 1) AS grade_01
FROM grades
WHERE grade IS NOT NULL
ORDER BY grade_01 DESC, hours_01 DESC;
