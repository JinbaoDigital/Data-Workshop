-- 01_schema.sql  建库和四张表。MySQL 8.x。状态：已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10，10 条语句全部成功）。
-- 在 MySQL Workbench 里打开，按闪电图标整段执行。

CREATE DATABASE IF NOT EXISTS workshop
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE workshop;

-- 原始表：高德返回什么就存什么，全部当文字，不在这一步做判断
DROP TABLE IF EXISTS poi_raw;
CREATE TABLE poi_raw (
  id            VARCHAR(32),
  name          VARCHAR(255),
  brand_query   VARCHAR(64),
  type          VARCHAR(255),
  typecode      VARCHAR(64),
  pname         VARCHAR(64),
  cityname      VARCHAR(64),
  adname        VARCHAR(64),
  adcode        VARCHAR(16),
  address       VARCHAR(255),
  business_area VARCHAR(128),
  rating        VARCHAR(16),
  cost          VARCHAR(16),
  lng_gcj       VARCHAR(32),
  lat_gcj       VARCHAR(32),
  lng_wgs       VARCHAR(32),
  lat_wgs       VARCHAR(32),
  fetched_at    VARCHAR(16)
);

-- 行政区表：开放数据，来自统计年鉴或人口普查公报
DROP TABLE IF EXISTS district;
CREATE TABLE district (
  district        VARCHAR(64) PRIMARY KEY,
  adcode          CHAR(6),
  population_10k  DECIMAL(8,2),     -- 常住人口，万人
  area_km2        DECIMAL(10,2),
  data_year       SMALLINT,
  source_url      VARCHAR(255)
);

-- 季度门店数：开放数据，来自各公司的季度财报
DROP TABLE IF EXISTS brand_quarter;
CREATE TABLE brand_quarter (
  brand       VARCHAR(32),
  quarter     CHAR(6),              -- 2024Q1
  stores      INT,                  -- 期末门店数
  scope       VARCHAR(32),          -- 统计口径：中国 / 全球 / 中国内地
  source_url  VARCHAR(255),
  PRIMARY KEY (brand, quarter)
);

-- 门店表：清洗的结果，由 03_clean.sql 填入
DROP TABLE IF EXISTS store;
CREATE TABLE store (
  id            VARCHAR(32) PRIMARY KEY,
  brand         VARCHAR(32)  NOT NULL,
  name          VARCHAR(255) NOT NULL,
  district      VARCHAR(64)  NOT NULL,
  business_area VARCHAR(128),
  address       VARCHAR(255),
  rating        DECIMAL(3,1),
  cost          DECIMAL(8,2),
  lng_gcj       DECIMAL(10,6) NOT NULL,
  lat_gcj       DECIMAL(10,6) NOT NULL,
  lng_wgs       DECIMAL(10,6) NOT NULL,
  lat_wgs       DECIMAL(10,6) NOT NULL,
  INDEX (brand), INDEX (district)
);
