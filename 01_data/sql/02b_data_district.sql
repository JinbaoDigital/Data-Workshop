-- 02b_data_district.sql  11 个区的面积和常住人口。来源见 source_url 列。

USE workshop;
TRUNCATE TABLE district;

INSERT INTO district (district, adcode, population_10k, area_km2, data_year, source_url) VALUES
('荔湾区', '440103', 113.30, 59.10, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('越秀区', '440104', 96, 33.80, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('海珠区', '440105', 176.83, 90.40, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('天河区', '440106', 223.80, 96.33, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('白云区', '440111', 366.68, 795.79, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('黄埔区', '440112', 122.21, 484.17, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('番禺区', '440113', 282.29, 529.94, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('花都区', '440114', 172.87, 970.04, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('南沙区', '440115', 96.79, 783.86, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('从化区', '440117', 73.26, 1974.50, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm'),
('增城区', '440118', 158.67, 1616.47, 2023, 'https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm');

SELECT 'district' AS t, COUNT(*) AS n FROM district;
