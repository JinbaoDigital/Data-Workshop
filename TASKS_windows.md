# Windows 端任务清单

## 2026-12-01 现状（云端的 Claude 接上这台 Surface Studio 后记的）

- 这台机器上已有：Rhino 8、Power BI Desktop（中文界面，不登录能打开）、PowerPoint、MySQL Server 8.4（有 Command Line Client 和 Configurator）、Python 3.13、Git。
- 还没有：**MySQL Workbench、八爪鱼**。Node.js 是否已装没能确认。本机没有任何 MCP。
- 云端 Claude 能做的：通过电脑操作看屏幕、点击、打字（Power BI、Rhino、PowerPoint、记事本已授权）；读写这个文件夹里的文件。
- 云端 Claude 不能做的：在这台机器上跑命令。它的本机工作区起不来，提示要装最新的 Windows 更新并重启；终端窗口它只能看和点，不能打字。所以 **跑脚本、跑 mysql 命令、git、npm 这些要由本机的 Claude Code 或教师来做**。
- 截图时没授权的窗口会被涂黑。现在屏幕中间有一个没授权的窗口挡着（系统设置和另一个应用），截 Power BI 之前要先关掉或最小化。
- B5 已由云端完成（见下）。

---

## 2026-12-02 进度（云端 Claude 直接在这台机器上做的）

- 高德取数完成：poi_raw 2258 行。坐标换算和 OSM 路网对过（换算后到最近主干路的中位距离 74 米，不换算 157 米）。
- MySQL：Configurator 跑过后服务才起来（之前报 10061）。Workbench 26.10 建了连接 Workshop，01_schema、02a、02b、清洗、六个视图、reader 账号都已跑通，数字和预先算的一致：store 2257（瑞幸 1314，库迪 587，星巴克 356），v_flow 33 行，区名全部对得上人口表。
- **Workbench 26 没有 CSV 导入向导**，改成用 INSERT 脚本（File，Open，Run Script）。课件里原来写导入向导的两页要重写。
- Rhino 8（评估版）：Rhino MCP 接上了。路网 12597 条线、门店点、热力网格在 Rhino 里 3.3 秒建完并出图。视窗的显示模式要用 SetDisplayMode 命令切，直接改属性不生效。
- 截图已有 12 张在 slides/assets/shots/（wb_00 到 wb_03）。
- 这台机器上另有 Documents\Workshop\_run\（不在仓库里）：跑数据用的 CSV、SQL 和测试图。

---

从上往下做。每做完一项：勾上方框，在 `结果：` 后面写一两行实际情况，commit，push。
卡住超过 15 分钟的，写清楚卡在哪，跳到下一项不依赖它的任务，并告诉教师。

`how` 一栏的意思：**auto** 你自己用命令或脚本完成；**script** 用 Rhino 的脚本接口完成；**gui** 需要有人在界面上点，你不能操作时请教师点，你来截图。

---

## A. 环境（先做，约 1 小时）

- [ ] **A1 工作文件夹**。仓库克隆到 `D:\DataWorkshop\data-workshop`（没有 D 盘用 `C:\DataWorkshop`）。路径纯英文，不在桌面和网盘同步目录里。
  结果：
- [ ] **A2 基础工具**。`python --version`（3.10 以上）、`node --version`（18 以上）、`git --version`。缺的用 winget 装。然后 `python 01_data/tests/test_coord.py`，应打印 OK。
  结果：
- [ ] **A3 MySQL**。装 MySQL Community Server 8.x 和 MySQL Workbench。记下安装时设的 root 密码（只告诉教师，不写进文件）。确认服务在运行，Workbench 能连上 localhost:3306。记下：安装包名和大小、安装用了几分钟、有哪些要选的选项。这些要写进课前通知。
  结果：
- [ ] **A4 Power BI Desktop**。从微软商店或官网装。记下版本号。**先不要登录账号**，看不登录能不能用到做图这一步。
  结果：
- [ ] **A5 Power BI 连 MySQL 的驱动**。在 Power BI 里选 获取数据，MySQL 数据库，看它提示缺什么驱动、给的下载链接是什么。装上，记下驱动的名字和版本，要不要重启。（BRIEF 风险 1）
  结果：
- [ ] **A6 Rhino 8**。确认已装，`Grasshopper` 命令能打开画布。新建一个 Python 3 Script 元件，内容只写两行 `# r: pymysql` 和 `import pymysql; a = pymysql.__version__`，看能不能自动装上并输出版本号。记下第一次用了多久，有没有弹窗。（BRIEF 风险 4）
  结果：
- [ ] **A7 八爪鱼**。装八爪鱼采集器，注册免费账号。确认免费版能本地采集并导出 CSV，有没有行数限制。（BRIEF 风险 8）
  结果：
- [ ] **A8 RAWGraphs**。浏览器打开 `https://app.rawgraphs.io/`，记下打开用了几秒。如果教师说教室网络打不开，就在本机搭一份：克隆 `https://github.com/rawgraphs/rawgraphs-app`，按它的 README 建出静态文件，记下做法。（BRIEF 风险 2）
  结果：
- [ ] **A9 课件工具链**。`cd slides; npm install; node build_deck.js --list` 应生成 58 页的 `数据工作坊_课件.pptx`，列出缺 28 张截图和 13 个数。`pip install python-pptx` 后跑 `python slides/qa_text.py 数据工作坊_课件.pptx slides/_qa.json`，禁用写法计数应全为 0。用 PowerPoint 打开课件，确认不报修复，字体是微软雅黑。
  结果：

## B. 数据（约 1.5 小时）

- [ ] **B1 高德 POI**。教师把 key 设进环境变量 `AMAP_KEY`。先 `python 01_data/scripts/fetch_amap_poi.py --probe`，对照返回的 JSON 检查脚本里用的字段名（`pois`、`location`、`adname`、`typecode`、`business.business_area` 等），不一致就改脚本。再正式跑，得到 `01_data/raw/poi_raw.csv`。记下：总行数、每个品牌的行数、有没有哪个 区×品牌 取满了上限、一共用了多少次请求。（BRIEF 风险 5）
  结果：
- [ ] **B2 坐标抽查**。从 `poi_raw.csv` 里挑一家位置好认的店，把它的 `lng_wgs, lat_wgs` 贴到 openstreetmap.org 的搜索框，把 `lng_gcj, lat_gcj` 贴到高德地图网页版，两边都应该落在同一栋楼上。截两张图存到 `01_data/raw/_check/`。这是对 `coord.py` 唯一的外部核对，一定要做。
  结果：
- [ ] **B3 行政区人口 `district.csv`**。找广州 11 个区最新的常住人口和面积，来源用广州市统计局的统计年鉴或人口普查公报的官方页面。填 `01_data/raw/district.csv` 的六列，`district` 的写法必须和高德返回的 `adname` 完全一样（天河区，不是天河）。`source_url` 填实际网址，`data_year` 填数据年份。**这一页同时是八爪鱼的课堂例子**，所以选一个表格结构清楚、不用登录的页面，记下网址；先看它的 robots.txt。找不到合适的单页表格就告诉教师，不要拼凑。
  结果：
- [ ] **B4 季度门店数 `brand_quarter.csv`**。从瑞幸咖啡和星巴克的季度财报新闻稿里抄期末门店数，最近 8 个季度以上。库迪没有上市，没有可靠的季度数，就不填，在结果里说明。每行的 `scope` 写清楚口径（瑞幸是全部门店，星巴克用中国门店数），`source_url` 填那一季财报的网址。数字只抄原文，不估算，不插值。
  结果：
- [x] **B5 OSM 底图**。`python 01_data/scripts/fetch_osm.py`。记下用的是哪个地址、返回多少条线、文件多大。三个地址都连不上就报告。（BRIEF 风险 3）
  结果：2026-12-01 云端完成。overpass-api.de 和 kumi 从云端连不上，maps.mail.ru 镜像能连但一次查全部会 504，脚本已改成拆四次小查询并重试；镜像随后又连续 504，所以最终文件是用第一次成功取回的四段原始返回经 `--from-files` 生成的。12597 条线（motorway 1231，trunk 2178，primary 3502，secondary 5000，river 686），102408 个点，3.4 MB，OSM 数据时间 2026-11-30T18:15Z。**从国内网络能不能连上还没试。** secondary 正好 5000 条，要查一下是不是碰到了上限。
- [ ] **B6 建库和导入**。在 Workbench 里依次执行 `01_schema.sql`；用导入向导导三份 CSV（记下 poi_raw 导入用了多久，BRIEF 风险 7）；跑 `02_load.sql` 最后两句核对行数。如果向导超过 3 分钟，试 `LOAD DATA LOCAL INFILE` 的做法并记下要改哪些设置。
  结果：
- [ ] **B7 清洗**。逐步执行 `03_clean.sql`，每一步看输出。重点核对：第 1 步里咖啡厅的 typecode 实际是什么（BRIEF 风险 6）；第 2 步带回了哪些不相干的点；第 4 步的 `GROUP BY id, brand` 加 `HAVING` 在 MySQL 8 默认设置下能不能跑。把每个条件各去掉多少行记下来，课件第 21 页要用。SQL 有错就改。
  结果：
- [ ] **B8 查询和视图**。执行 `04_queries.sql` 和 `05_user.sql`。确认五个视图都能查，`reader` 账号能读不能写。把 `store`、`v_flow`、`v_flow3` 导出成 `01_data/clean/store.csv`、`flow.csv`、`flow3.csv`（utf-8）。
  结果：
- [ ] **B9 数字**。`python 01_data/scripts/make_numbers.py`，再 `node slides/build_deck.js --list`，缺的数应为 0。读一遍 `slides/numbers.json`，看有没有明显不合理的数（例如某个区是 0）。
  结果：

## C. 成品文件（约 1.5 小时）

- [ ] **C1 `02_powerbi/workshop.pbix`**（gui）。按 `02_powerbi/steps.md` 做：连 MySQL，加载三个视图，一页上放饼图、堆积条形图、折线图，颜色用课件的三色加两级灰，标题用陈述句。保存。
  结果：
- [ ] **C2 RAWGraphs 的两张图**（auto）。按 `03_rawgraphs/steps.md`，用 flow.csv 做桑基图，用 flow3.csv 做冲积图，各导出 SVG 存到 `03_rawgraphs/`。如果三层的图太密，回到 SQL 给 `v_flow3` 加条件只留门店数前十的商圈，改动写回 `04_queries.sql`。
  结果：
- [ ] **C3 `04_poi_gh/poi_map.gh`**（script）。按 `04_poi_gh/README.md` 的五组搭画布。两个 `.py` 贴进 Python 3 Script 元件，按文件头设端口。先用 CSV 跑通，再试 MySQL。核对：点落在路网上（和 B2 的结论一致）；`use_gcj` 拨到 True 时整体偏移约 600 m；`brands` 的顺序和分支一致。脚本有错就改 `.py` 并同步到元件里。每个 Group 起中文名。只用自带元件。
  结果：

## D. 截图（约 2 小时）

清单在 `slides/shots.tsv`，一共 28 张。规格见 `CLAUDE.md` 的截图一节。

- [ ] **D1 截图工具**。试 `tools/shot.ps1`（未在 Windows 上跑过）：`powershell -File tools/shot.ps1 -Name test -Delay 3` 应在 3 秒后把当前前台窗口存成 `slides/assets/shots/test.png`。不好用就改它或换你自己的办法。
  结果：
- [ ] **D2 RAWGraphs 5 张**（auto，可用 Playwright 之类驱动浏览器）。
  结果：
- [ ] **D3 Grasshopper 5 张画布加 3 张视图**（script）。画布截图要能看清元件名；G-code 课件用的是 Bifocals 显示元件名，这里没有装插件，就把画布放大到元件上的字可读。三张视图用 Rhino 的 `ViewCaptureToFile`，白底，宽 2400 像素。`gh_view_wgs` 和 `gh_view_gcj` 必须是完全相同的取景。
  结果：
- [ ] **D4 Workbench 4 张**（gui）。
  结果：
- [ ] **D5 Power BI 8 张**（gui）。凭据那一张密码框里不能是明文。
  结果：
- [ ] **D6 八爪鱼 3 张**（gui）。账号名不要入镜。
  结果：
- [ ] **D7 红框**。每张 `shot` 类型的图写一个同名 `.json`：`{"boxes": {"1": [x, y, w, h], …}}`，单位像素，序号和 `pages.js` 里那一页 `items` 的顺序一致。框住的是界面元素本身，留 6 到 8 像素的边。
  结果：
- [ ] **D8 对界面文字**。逐页对照截图，把 `pages.js` 里 `items` 的 `name` 改成屏幕上实际显示的字（按钮名、菜单名、栏目名），`path` 改成实际的菜单路径。标题和备注里提到界面的地方一并改。（BRIEF 风险 9）
  结果：

### 2026-12-02 下午补记：Power BI 和 RAWGraphs 的结果

- MySQL 里又加了三张视图：`v_ratio`（一家星巴克对应几家瑞幸）、`v_percap`（每万人几家）、`v_flow6`（前 6 个区加 其他）。在 Workbench 跑通，核对查询返回 43 行（11 + 21 + 11）。
- Power BI Desktop 的界面语言改成了简体中文（选项、区域设置、应用程序语言）。这台机器的 Windows 是英文，所以默认是英文界面。
- **Power BI 直连 MySQL 没成功**：获取数据、MySQL 数据库、连接，弹出 此连接器需要安装一个或多个其他组件才能使用。缺的是 MySQL Connector/NET。截图 `pbi_01x_mysql_connector_missing.jpg`。没有自己去下载安装，等教师定。
- 改走 CSV：`01_data/scripts/export_clean.py` 按 03、04 两个 SQL 的规则用 Python 再算一遍，写到 `01_data/clean/`（store 2257 行，flow 33 行，flow6 21 行，数字和 MySQL 里的视图一致）。Power BI 用 获取数据、文本/CSV 读 `store.csv` 和 `v_ratio.csv`。
- 三张图做出来了，存成 `02_powerbi/workshop.pbix`：饼图（brand，id 的计数）58.22% / 26.01% / 15.77%；堆积条形图（district，id 的计数，图例 brand）；比值条形图（v_ratio）。点饼图的一块，堆积条形图跟着高亮；比值图来自另一张表，不跟着动。
- 做图时的实际操作：先点图标，再在右边勾字段。勾 brand 会自动进 图例，id 要拖到 值。`luckin_per_starbucks` 勾上以后进了图例，要拖到 X 轴，再把 计数 改成 求和。
- 第一次点 获取数据 会弹 推出全新的 Get Data 体验，选了 不，谢谢，用的是老对话框。
- RAWGraphs 2.1 在这台机器的 Chrome 里能打开（教室网络还没验）。贴 `flow6.csv` 的 21 行，选 Sankey Diagram（在 Networks 类），三个格子叫 Source Node、Target Node、Size，拖进去就出图。默认配色，右边按大小排，其他 排在最上面。结果图 `raw_result_sankey.png`。

### 2026-12-02 13:10 补记：Power BI 直连 MySQL 通了

- 教师同意后装了 MySQL Connector/NET **8.4.0**（`mysql-connector-net-8.4.0.msi`，1.6 MB，来自 downloads.mysql.com/archives/c-net/，教师本人点的安装）。重开 Power BI 后，缺组件的提示不再出现。
- 版本要点：Connector/NET 没有 8.0.36 这一版（8.0.33 之后直接是 8.1.0）；网上说 9.x 不被识别，8.0.33 和 8.1.0 有人报连不上。这台机器上实测能用的是 8.4.0，别的版本没试。
- 连接步骤：获取数据、MySQL 数据库、连接；服务器 `localhost`，数据库 `workshop`；凭据对话框默认在 Windows 页，要点左边的 数据库，用户名 `reader`，密码由教师输入；连接。导航器列出 13 项（9 张视图，4 张表）。勾 `workshop.store` 和 `workshop.v_share`，加载成功。载入后表名显示成 `workshop store`。
- 没有出现加密连接的警告。
- 现有的 `02_powerbi/workshop.pbix` 还是读 CSV 的那一版；直连版留到逐步截图时重做。

### 2026-12-02 13:20 补记：Grasshopper 档搭好了

- `04_poi_gh/poi_map.gh` 是用 Rhino MCP 写脚本搭出来的（放元件、加减端口、填代码、连线），不是手拖的。三个 Python 3 脚本元件：门店（`poi_points.py`）、热力图（`heat_mesh.py`，新写的）、底图（`osm_base.py`）。另有 use_mysql、use_gcj 两个开关，sql 面板，radius（300 到 1500）、cell（100 到 400）两个滑杆，三个 Custom Preview，三个 info 面板。
- MySQL 直读通了：`# r: pymysql` 第一次运行自动装包，约 6 秒；`SELECT * FROM v_map` 读到 2257 个点；把 sql 改成 `WHERE brand = '星巴克'` 读到 356 个点，热力图跟着变。
- CSV 也通：不接 csv_path 时自动找 .gh 上一层的 `01_data/clean/store.csv`。**.gh 要先存盘才找得到**，没存过的新档会报找不到 store.csv。
- use_gcj 开关能切到高德原始坐标。
- 热力图输入端口没设 Type Hint 时拿到的是点的编号（Guid），脚本里自己换回坐标了。
- 热力图改成只算有数的格子、相邻面共用顶点：颜色平滑，没有方框边。Grasshopper 预览直接显示网格的顶点颜色，不用另接元件。
- 底图里 secondary 仍是正好 5000 条，可能被截断，没处理。
- 视口抓图 `slides/assets/shots/gh_result_heat.png`、`gh_result_heat_starbucks.png`。画布的截图还没拍。
- 这台机器上数据在 `_run/` 下，和仓库的目录不一样；仓库里的 .gh 打开后按 `../01_data/...` 找数据，等教师 git pull 之后要在仓库目录里再开一次确认。

### 2026-12-02 13:40 补记：八爪鱼采到了人口表；教师定了 Power BI 走直连

- **教师决定：Power BI 走直连 MySQL**（装 Connector/NET 8.4.0），CSV 作备用。
- 八爪鱼（教师已登录，免费版）：首页输入年鉴表 1-2 的网址，点 开始采集；它自动识别出表格（7 个字段，19 条）；点 生成采集设置，流程是 打开网页、滚动网页、循环列表、提取列表数据；点 采集，选 本地采集，立即启动；6 秒采完 19 条；导出数据选 CSV 文件。存为 `01_data/raw/district_bazhuayu_20261202.csv`。
- 第一次用会连着弹四五个新手提示（生成采集设置、数据列表区、操作提示区、采集流程图区、基础设置区、登录网站），每个都要点 知道了 才能继续。
- 采到的表是脏的，正好拿来讲清洗：字段名是 字段、字段1 到 字段6；前 7 行是拆成多行的中英文表头；第 8 行是全市合计；区名前面带两个不换行空格（`\xa0`），直接和 `district` 表比对一个都对不上，去掉以后 11 个区的面积和常住人口与 `district.csv` 完全一致。
- 导出对话框里有 导出到数据库、MySql 这一项，没试。
- 截图 `bzy_02` 到 `bzy_07`。**首页那张会露出八爪鱼账号名，没存；逐步截图时要遮掉。**

### 2026-12-02 14:00 补记：课件按实际操作重写，第二版建出来了

- `slides/pages.js` 整份重写（上一版在 `_previous_v1/`）：70 页。去掉趋势图、导入向导、最近邻连线那几页；加了 Workbench 新建连接、INSERT 脚本装数据、只读账号、Power BI 直连五步和比值图的两处坑、RAWGraphs 实际的三步、Grasshopper 画布、坐标偏移对照、热力图、radius 对照、改 SQL 换品牌、八爪鱼六步和采回来的脏表。附录 A3 换成实际遇到的五个报错。
- `build_deck.js` 的流程图改成：高德和年鉴进 MySQL，OSM 直接给 Grasshopper。`slides/lib/` 没动。
- `qa_text.py`：禁用写法全为 0，没有 OVER。用 LibreOffice 转 PDF 看过缩略图，没有溢出。**没有在 PowerPoint 里打开看过。**
- 还缺 3 张图，都是留给教师的占位：`amap_01_console`、`amap_02_key`、`bzy_01_home`（八爪鱼首页会露出账号名，要遮）。
- **26 张图还没有红框 .json**，现在是小图加图例的版式；加了红框以后会换成大图带编号的版式。
- Power BI 直连版存为 `02_powerbi/workshop_mysql.pbix`，逐步截图 `pbi_06` 到 `pbi_12`。
- Grasshopper：`gh_01_canvas.png`（用 GenerateHiResImage 导出再拼的）、`gh_view_wgs/gcj.png`、`gh_heat_r300/r1500.png`。
- RAWGraphs 的三张步骤图是 1057 像素宽的低清图（当时浏览器窗口放不大），导出 SVG 那一步没有截。
- `shots.tsv` 按新页清单重新生成。
- 课前通知出了更新版 `00_prep/课前通知_v2.docx/.pdf`：加了第 6 项 MySQL Connector/NET 8.4.0 和运行 MySQL Configurator 的提醒。原版没动。发不发由教师定。

### 2026-12-02 14:35 补记：26 张截图的红框画完

- 每张图一个同名 `.json`，坐标是按看过的截图估的，转成 PDF 后逐页看过，框都落在该框的东西上，没有压住要读的字。没有在 PowerPoint 里看过。
- Power BI 的整窗截图放进页面后字很小，右边字段栏看不清；要不要改成只裁右半边，等教师看过再定。
- `build_deck.js --list`：缺截图 3 张（都是教师的占位），有图没有红框 0 张，缺数字 0 个。

### 2026-12-02 15:10 补记：第三版第 4 段（数据整理）样稿

- `slides/pages_s4.js`，30 页，单独建成 `第4段_数据整理_样稿.pptx`（`PAGES=./pages_s4 OUT=… node build_deck.js`）。
- `build_deck.js` 加了 `case` 页类型：大图，中文标题，英文小字，重点句浅黄底黑框。`slides/lib/` 没动。
- 图在 `slides/assets/cases/`，由 `slides/make_s4_assets.py` 生成：刘再行讲义第 13 到 15 页裁的四张，咖啡数据自己画的五张，数在 `s4_numbers.csv`。
- 标准化的 SQL（`MIN() OVER ()`）在 Workbench 跑通：11 行，天河 1.00，白云 0.91，从化 0.00，和 Python 算的一致。已写进 `04_queries.sql`。截图 `wb_norm_result.jpg`。
- Excel 那一页的公式没有在 Excel 里试过。
- 讲义第 14 页 糖摄入比重 的算法，讲义上没写公式，课件里只说 在第一轮的表上再算一步，没有替它补公式。
- 文字检查：禁用写法 0，没有 OVER。页面正文里的否定词扫过一遍，只剩术语里的（无效数据，不换行空格）。

### 2026-12-02 15:20 补记：两个讲义例子改成在 MySQL 里做

- 教师定：美国食物表和成绩表由教师在课上操作，同学课后照着重做；课上动手的仍是咖啡数据。两个例子都要有 SQL 里看数据的截图。
- 新脚本 `01_data/sql/06_practice.sql`：新建 schema `practice`，两张表 `grades`（24 行）和 `food_raw`（21 行），一个视图 `food`，十个查询。在 Workbench 用 File，Open，Run Script 一次跑通，每个查询一个结果页。
- 数据是从讲义第 13，15 页的图上抄的。核对：成绩表按公式算出的 22 行和讲义右表逐格一致；食物表 total 一列乘 4 再相减，七个结果和讲义第 14 页一致（1.32，4.06，1.29，−2.58，3.56，2.88，−1.49）。**食物表另外六列（at_home 到 other）只是照图抄的，没有别的数可以核对；没有去找美国农业部的原表比对。**
- 讲义第 14 页两轮处理的算法是对数对出来的：第一轮糖乘以 4（茶匙换克），第二轮糖减脂肪减油。讲义上没有写公式。
- 截图 `pr_00_run`，`pr_g1/g2/g5`，`pr_f1/f3/f4/f5`，都有红框。结果页的截图裁掉了右边的空白。
- 样稿 `第4段_数据整理_样稿.pptx` 现在 43 页。

## E. 课件和检查（约 1 小时）

- [ ] **E1 建课件**。`node slides/build_deck.js --list`：缺截图 0，缺红框 0，缺数字 0。
  结果：
- [ ] **E2 文字检查**。`python slides/qa_text.py …`：禁用写法全为 0，没有 OVER，备注句数没有 CHECK。
  结果：
- [ ] **E3 看图检查**。用 PowerPoint 把课件导出成 PDF，每 12 页拼一张缩略图存到 `slides/_qa/`，逐张看：红框有没有压住要看的字，编号有没有重叠，图例有没有溢出，代码有没有超出灰底。（G-code 课件的 `qa_visual.sh` 是 Mac 上的做法，这里用 PowerShell 调 PowerPoint 的 COM 接口重写一个 `tools/qa_visual.ps1`。）
  结果：
- [ ] **E4 对事实**。这几处是云端凭印象写的，逐条核对，错了就改 `pages.js`：
  - 第 7 页：高德 v5 每页最多 25 条。
  - 第 29、30 页：Power BI 连接对话框的字段名，驱动的说法。
  - 第 38 到 42 页：RAWGraphs 五步的名字，Sankey 在哪个分类下，三个格子叫什么。
  - 第 44 页：625 米和 923 米（`test_coord.py` 的输出，B2 抽查通过后才算数）。
  - 第 54 页：五条参考文献的链接逐个打开，DOI 能解析。
  - 附录 A3：按你实际遇到的报错重写。
  结果：
- [ ] **E5 走一遍**。把自己当成学生，从空的 MySQL 开始，只看课件，不看别的文件，把五段完整做一遍。记下每段实际用的分钟数，和课件里哪一步看不懂、缺一步、顺序不对。这份记录写到 `slides/_qa/walkthrough.md`，交给教师决定怎么改。
  结果：

## F. 课前通知和讲义

- [ ] **F1** 用 A3 到 A8 记下的安装信息，把 `00_prep/notice.md` 里的安装清单补准确（包名、大小、大概要多久）。日期和教室留给教师填。
  结果：
- [ ] **F2** 把课上要打的 SQL 和要改的输入整理成一页 A4 的 `handout/cheatsheet.md`：五个动作各一句例子，四个视图的列，Grasshopper 的三个开关。
  结果：

- [x] 两个教师操作的例子放进 MySQL（各一个库，各一个脚本）
  结果：2026-12-02 在 Workbench 26 里跑通。`usda_food`：从 ers.usda.gov 下载的 food_table2.csv 原样装进 1372 行，视图 food_long、food_2015 和第二轮的 7 个数与讲义第 14 页逐个一致。`class_grades`：24 行，标准化结果 22 行。旧的 `practice` 库还留在 MySQL 里，脚本移到 `_previous_v1/`。

- [ ] OSM 城市体块底图（香港为例）：`fetch_osm_area.py` 和 `04_poi_gh/osm_city.py`
  结果：2026-12-02 取数跑通（maps.mail.ru 镜像；overpass-api.de 回 406，kumi 超时）。香港中环 800 米：建筑 1449 栋，有 height 的 71，只有层数的 552，两个都没有的 826。
  `osm_city.py` 在 Rhino 8 的 Python 里直接跑通，体块方向正确，三种上色各出了图（`slides/assets/cases/hk_*.jpg`）。
  还没做：放进 Grasshopper 的 Python 3 元件，接开关和滑杆，存成 `04_poi_gh/osm_city.gh`，画布截图。

- [ ] 论文里的公式：`01_data/sql/08_paper_formulas.sql`
  结果：2026-12-02 三个查询用只读账号 reader 经 pymysql 在 MySQL 8.4.9 里跑通（33，11，3 行；最近邻那个约 3 秒）。数字已写进课件。
  还没做：在 Workbench 里打开执行并截图。Spacematrix 那一个是 Python 算的（`slides/make_paper_assets.py`），没有 SQL。

- [x] SQL 入门三个脚本：`01_data/sql/09a，09b，09c_sql_basics.sql`
  结果：2026-12-02 在 Workbench 26.10 里逐句执行（Ctrl+Shift+Enter），23 步各截一张图，存 `slides/assets/shots/sb_*.jpg`。练习库 `sql_basics` 留在 MySQL 里，表 shop 现在是 8 行 7 列（多了 note 列）。

### 2026-12-02 19:30 补记：osm_city.gh 搭好了，课件加了四页 Grasshopper 的接法

- `04_poi_gh/osm_city.gh`：一个 Python 3 Script 元件（osm_city.py，4 输入 8 输出），File Path，mode 和 default_h 两个滑杆，poi_kind 面板，两个 Custom Preview，一个 Colour Swatch，info 面板。用 Rhino MCP 写脚本搭的。在 Grasshopper 里跑出 1449 个体块，没有报错。
- 档里 File Path 存的是这台机器上 `_run/osm_hk/01_data/raw/` 的路径。换一台电脑要在 File Path 上点右键重新选文件，或者把线断开让脚本自己找 `.gh` 上一层的 `01_data/raw`。
- 截图：`gh_city_01_editor.jpg` 是屏幕截图（Maths 标签，Script 一组，Script Editor）；`gh_city_02a/02b/03/04` 是画布导出的图。Grasshopper 界面是英文的。
- 没有截：放大画布以后端口旁边的加号减号，File Path 的右键菜单。这两步现在只写在备注里。

### 2026-12-02 20:00 补记：香港底图改成 .osm 文件加原生元件

- 数据：`01_data/raw/osm_export_hk_central_20261202.osm`，从 api.openstreetmap.org 按范围 114.1530，22.2775，114.1630，22.2865 取的，和网页上点 导出 得到的是同一个文件。node 18275，way 4254，relation 660，12 MB。
- `04_poi_gh/osm_read.py`、`osm_project.py`：已在 Windows 验证 2026-12-02（Rhino 8）。建筑 719 栋：有 height 的 53，只有层数的 248，都没有的 418。道路 2702 条。GCJ-02 换回 WGS-84 的结果和 `01_data/scripts/coord.py` 一致。
- `04_poi_gh/osm_native.gh`：两个 Python 元件各用两次，其余是原生元件（File Path，Panel，Number，Number Slider，Construct Point，Partition List，PolyLine，Replace Nulls，Multiplication，Null Item，Pick'n'Choose，Graft Tree，Unit Z，Extrude，Cap Holes，Gradient，Custom Preview，Colour Swatch）。719 个体块，高度逐个核对过。用 Rhino MCP 写脚本搭的。
- 试过用 Replace Nulls 把 height 的空值按位置换成层数估的高度：它不按位置对应，结果是错的。改用 Null Item 加 Pick'n'Choose。
- 有 2 栋楼的 building:levels 是 0，Extrude 对它们报 Cannot extrude，元件显示橙色。没有处理，备注里写了。
- 截图：网页三张是云端浏览器截的（界面中文）；Grasshopper 八张是画布导出的图；Rhino 视窗五张是 ViewCapture。没有带 Grasshopper 视窗边框的屏幕截图，也没有截右键菜单（List Access，Select one existing file）。
- 档里 File Path 存的是这台机器 `_run/osm_export/map.osm` 的路径，换电脑要右键重新选。
- 没有做：水面，绿地，咖啡店的点；按到咖啡店的距离上色；把高德门店叠到这张底图上。

### 2026-12-02 20:10 补记：osm_native.gh 加了三种上色，三张结果图还没截

- `osm_native.gh` 里现在有：按高度（蓝色由浅到深，没有数据的 418 栋是灰色），按类型（Create Set，23 种），按到最近咖啡店的距离（Area，Closest Point，36 家），用 Stream Filter 和滑杆 mode 三选一；另有道路，水面（natural=water，17），绿地（leisure，33）。全部是原生元件，在 Rhino 8 里解算一次约 6 秒，除 Extrude 那两栋 0 层的楼以外没有报错。
- 三张结果图没有截到：我自己开的那个 Rhino（不是教师开着的那个）内存涨到 29 GB 后报内存不足，关掉了。之后新开 Rhino 两次都卡在启动，没有连上。课件里这三页现在是空白页，文件名 `slides/assets/cases/osm_view_a_height.jpg`，`osm_view_b_type.jpg`，`osm_view_c_dist.jpg`。
- 那次崩溃在桌面留下了一个 `RHINO_EMERGENCY_SAVE.3dm`，是我临时的香港模型，可以删。
- 崩溃之后 Power BI Desktop 弹出过一次 是否保存更改，我点了 取消，文件没有动。

### 2026-12-02 20:30 补记：三张结果图截到了

- 新开 Rhino 连不上的原因：上次崩溃以后，Rhino 启动时弹 复原自动保存 的提示，等人点。经教师同意用屏幕操作点了 确定，复原出来的模型另存到 `_run/recovered_autosave.3dm`（3 MB）。之后重开正常。
- 重开后打开 `osm_native.gh`，mode 拨 0，1，2 各截一张：`osm_view_a_height.jpg`，`osm_view_b_type.jpg`，`osm_view_c_dist.jpg`。这次内存 1.7 GB，截完把这个 Rhino 关了。

### 2026-12-02 21:05 补记：屏幕截图，门店叠到底图，Spacematrix 改用同一份 .osm

- 屏幕截图三张（Grasshopper 真实窗口）：`osm_scr_1_ports`（放大后端口旁的加号减号），`osm_scr_2_filepath`（File Path 的右键菜单），`osm_scr_3_listaccess`（端口的右键菜单）。
- `04_poi_gh/osm_native_gz.gh`：在 `osm_native.gh` 上加了门店一组。底图换成 `01_data/raw/osm_export_gz_beijinglu_20261202.osm`（广州北京路，范围 113.2600，23.1195，113.2700，23.1285；建筑 327 栋）。门店读 `store.csv`，全部原生元件（Read File，Cull Index，Text Split，List Item，Flatten Tree，Sphere，Create Set，Merge），经 `osm_project` 把 GCJ-02 换回 WGS-84。解算约 5 秒，没有报错，2257 个点。
- 范围内 23 家门店（瑞幸 12，星巴克 8，库迪 3）是在云端按 `store.csv` 的 WGS 坐标数的，没有在 Grasshopper 里逐个核对。
- 档里 File Path 存的是 `_run/osm_export/` 下的路径，换电脑要重新选两个文件。
- Spacematrix 改用 `osm_export_hk_central_20261202.osm`，正中间 1 公里见方，5 × 5 个格子：GSI 0.35，FSI 4.19，L 11.9，OSR 0.15，最高一格 10.7。原来是接口取的 800 米圆（0.32，3.69，11.6，0.18）。

### 2026-12-02 21:20 补记：广州天河，门店对地铁口，原生元件的热力图

- 数据：`01_data/raw/osm_export_gz_tianhe_20261202.osm`（范围 113.3100，23.1175，113.3393，23.1445；node 36802，建筑 2024，道路 3298，地铁口 56）。从 api.openstreetmap.org 直接取到，没有超过 50000 个 node 的上限。
- `04_poi_gh/gz_tianhe.gh`：115 个元件，解算约 5 秒，没有报错。范围内门店 154 家（瑞幸 79，星巴克 47，库迪 28），和云端按 store.csv 算的一致。到最近地铁口的平均距离 290，281，309 米（瑞幸，星巴克，库迪）；中位数 227，194，247 米是把 Cull Pattern 的输出取出来另算的。热力图每格最多 17 家。
- 更正：之前那版 `osm_native_gz.gh`（广州北京路）读的是 `_run/store.csv`，那个文件只有 9 列，倒数第 4 列是 WGS 坐标，又被当成 GCJ 换了一次，点的位置是错的。那两页已经从课件里拿掉，`osm_native_gz.gh` 不要用。现在读的是仓库里的 `01_data/clean/store.csv`（12 列），拷了一份在 `_run/osm_export/store.csv`。
- Equality 元件不能比文字（报 Text to Number），改成比品牌的序号。
- 档里两个 File Path 存的是 `_run/osm_export/` 下的路径，换电脑要重新选。
