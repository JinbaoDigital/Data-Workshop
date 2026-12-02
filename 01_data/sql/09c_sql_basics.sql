-- 09c  SQL 入门：改，删，加列。练习用的库 sql_basics，表 shop 里是从 store 表抄来的几家真实门店。
-- 状态：已在 Windows 验证 2026-12-02（MySQL 8.4.9，Workbench 26.10，逐句执行并截图）。一句一句执行：光标放在那一句上，按 Ctrl+Shift+Enter。
USE sql_basics;

INSERT INTO shop VALUES ('B0K03U7TEV', '库迪', '库迪咖啡(金沙大都汇店)', '白云区', 4.3, 9.00);

ALTER TABLE shop ADD COLUMN note VARCHAR(40);

UPDATE shop SET note = '课上加的一行' WHERE id = 'B0K03U7TEV';

SELECT id, name, note FROM shop;

DELETE FROM shop WHERE id = 'B0K03U7TEV';

SELECT COUNT(*) AS 行数 FROM shop;

CREATE TABLE shop_copy AS SELECT * FROM shop;

DROP TABLE shop_copy;
