-- 05_user.sql  给 Power BI 和 Grasshopper 用的只读账号。状态：未在 MySQL 上跑过。
-- 只能从本机连，只能读 workshop 库。这是课堂练习用的账号，不要用在别处。

CREATE USER IF NOT EXISTS 'reader'@'localhost' IDENTIFIED BY 'workshop';
GRANT SELECT, SHOW VIEW ON workshop.* TO 'reader'@'localhost';
FLUSH PRIVILEGES;

-- 用 root 写，用 reader 读：画图的软件只需要读，就不给它改数据的权限。
