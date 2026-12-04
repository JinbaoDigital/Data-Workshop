# 数据工作坊 学生资料

2026-12-04，广州美术学院昌岗校区设计大厦 325 室。

## 文件夹

| 文件夹 | 内容 |
|---|---|
| `00_课件` | 课件 PDF；带备注的 PPTX（每一页的讲解和操作步骤写在备注里）；课前软件安装说明 |
| `01_data/raw` | 原始数据：高德门店 `poi_raw.csv`，统计年鉴人口 `district.csv`，美国食物摄入表，两个 OpenStreetMap 导出文件（香港中环，广州天河） |
| `01_data/clean` | 整理好的数据：`store.csv` 和五个视图导出的 CSV |
| `01_data/sql` | MySQL 脚本，按文件名前面的编号从小到大执行 |
| `01_data/scripts` | 取数和坐标换算的 Python 脚本，课后自己取数时用 |
| `02_powerbi` | Power BI 报表 `workshop_mysql.pbix`；用 Mac 的同学打开 `dashboard_mac.html` |
| `03_rawgraphs` | 桑基图的数据 `flow6.csv`；占比、结构、比值三张图用的 `wide.csv` |
| `04_grasshopper` | 两个 Python 元件的脚本，两个搭好的 Grasshopper 档 |

## 按这个顺序做

1. **MySQL**：在 MySQL Workbench 里依次打开并执行 `01_schema.sql`，`02a_data_poi_raw.sql`，`02b_data_district.sql`，`03_clean.sql`，`04_queries.sql`，`05_user.sql`。SQL 入门练习是 `09a`，`09b`，`09c`，一句一句执行（Ctrl+Shift+Enter）。
2. **Power BI**（Windows）：获取数据，MySQL 数据库，服务器 `localhost`，数据库 `workshop`，账号 `reader`，密码 `workshop`。这个账号是 `05_user.sql` 建的，只能读。
3. **Mac**：Power BI Desktop 没有 Mac 版。三张图用 RAWGraphs 画（见下一条），或者双击 `02_powerbi/dashboard_mac.html` 看做好的。课后想让图连着数据库，可以装 Metabase 开源版（metabase.com），连接参数同上。
4. **RAWGraphs**（Mac 和 Windows 都能用）：打开 app.rawgraphs.io。桑基图：贴 `flow6.csv`，选 Sankey Diagram。占比、结构、比值：贴 `wide.csv`，分别选 Pie chart，Stacked bar chart，Bar chart。
5. **Grasshopper**（Rhino 8）：打开 `osm_native.gh`（香港中环）或 `gz_tianhe.gh`（广州天河）。打开以后在 File Path 元件上点右键，选 Select one existing file，重新选自己电脑上的文件：`.osm` 文件在 `01_data/raw`，门店是 `01_data/clean/store.csv`。

## 注意

- 高德的 Key 相当于密码。自己申请的 Key 不要写进文件，不要截图发给别人；脚本从环境变量 `AMAP_KEY` 里读。
- 坐标系：高德是 GCJ-02，OpenStreetMap 是 WGS-84，两者在广州相差约 600 米。`store.csv` 里两套都有。
- 数据的取数日期是 2026-12-02。OpenStreetMap 的数据 © OpenStreetMap contributors，ODbL；门店数据来自高德开放平台；人口来自广州统计年鉴。
- 只采集公开的、不需要登录的页面，不采集评论和个人信息。
