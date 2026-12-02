-- 09a  SQL 入门：建库，建表，装数据。练习用的库 sql_basics，表 shop 里是从 store 表抄来的几家真实门店。
-- 状态：已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10，逐句执行并截图）。一句一句执行：光标放在那一句上，按 Ctrl+Shift+Enter。
DROP DATABASE IF EXISTS sql_basics;
CREATE DATABASE sql_basics;
USE sql_basics;

CREATE TABLE shop (
  id        VARCHAR(12) PRIMARY KEY,
  brand     VARCHAR(10),
  name      VARCHAR(40),
  district  VARCHAR(10),
  rating    DECIMAL(2,1),
  cost      DECIMAL(5,2)
);

INSERT INTO shop (id, brand, name, district, rating, cost)
VALUES ('B0FFK69S94', '瑞幸', '瑞幸咖啡(丽晶都汇店)', '天河区', 4.0, 13.00);

INSERT INTO shop VALUES
  ('B0FFFG0Z4N', '星巴克', '星巴克(花城湾店)', '天河区', 4.3, 30.00),
  ('B0JRJ7J44F', '库迪', '库迪咖啡(天河沙河顶店)', '天河区', 4.1, 9.00),
  ('B0J0PU6AET', '瑞幸', '瑞幸咖啡(广东国际大厦店)', '越秀区', 4.2, 13.00),
  ('B0FFH9R9EX', '星巴克', '星巴克(东峻广场店)', '越秀区', 4.3, 30.00),
  ('B0L69DQ8JV', '库迪', '库迪咖啡(海珠江泰路店)', '海珠区', 4.1, 9.00),
  ('B0LASD1HHA', '瑞幸', '瑞幸咖啡(广州南站1F店)', '番禺区', 4.2, 21.00),
  ('B0FFGFSSUF', '星巴克', '星巴克(广州江燕路万科里店)', '海珠区', 4.4, 30.00);

SELECT * FROM shop;
