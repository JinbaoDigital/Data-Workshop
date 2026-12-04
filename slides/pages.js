/*
 * pages.js — 课件的页清单。build_deck.js 读它，用 lib/academic_deck.js 画出来。
 *
 * 2026-12-02 按真机上实际做过的操作重写（上一版在 _previous_v1/pages.js）。
 * 页类型：cover divider questions table code shot pair figure pipeline conclusions references
 *   shot  一张软件截图加右侧编号图例。图是 assets/shots/<img>.png 或 .jpg，红框位置在同名 .json 里。
 *         图还没有时构建放占位框；有图没有框时只放图和图例。
 *   n("键")  从 numbers.json 取数；没有时显示 [键]。
 * 占位（教师自己补）：amap_01_console，amap_02_key，bzy_01_home。
 * 写法规则见 BRIEF.md 第 4 节。界面上的词以截图为准。
 */
"use strict";

module.exports = ({ n }) => [
  // ───────────────────────────── 开场
  { t: "cover", title: "数字技术工作坊",
    subtitle: "八爪鱼，MySQL，Power BI，RAWGraphs，Grasshopper",
    notes: "今天下午每个人在自己的电脑上从一份真实数据做起。前半场把数据放进数据库整理干净，做出四张图。后半场把同一份数据落到地图上。用的例子是广州三个连锁咖啡品牌的门店。" },

  { t: "questions", title: "今天下午要回答的四个问题",
    items: [
      { text: "数据从哪来", note: "地图接口，采集器，开放数据" },
      { text: "怎样整理才算准", note: "建表，导入，清洗，连接，查询" },
      { text: "一张图需要一张什么样的表", note: "占比，结构，比值，流向" },
      { text: "一个点怎样落到地图上", note: "三套坐标，路网，热力图" },
    ],
    notes: "这四个问题对应下午的四段。每一段结束时回到这一页，看这个问题能不能用自己做出来的东西回答。第二个问题花的时间最长，因为后面三种输出都依赖它。" },

  { t: "pipeline", title: "两份数据进 MySQL 整理一次，三种输出都从 MySQL 取",
    notes: "这是今天的流程图。门店和人口两份数据先进 MySQL，在里面清洗和连接。右边三种输出各取一张查询结果：Power BI 直接连数据库，RAWGraphs 贴一张小表，Grasshopper 用一句 SQL。路网只当底图用，不进数据库，直接给 Grasshopper。" },

  { t: "table", title: "一个下午分五段，数据库这一段最长",
    header: ["段", "时间", "做什么", "工具"],
    rows: [
      ["1 取数", "30 分钟", "接口，采集", "八爪鱼"],
      ["2 数据库", "70 分钟", "建表，导入，清洗，连接，查询", "MySQL"],
      ["3 图表", "40 分钟", "占比，结构，比值", "Power BI"],
      ["4 流向", "20 分钟", "桑基图", "RAWGraphs"],
      ["5 地图", "70 分钟", "点图，热力图", "Grasshopper"],
    ],
    colW: [1.6, 1.5, 5.6, 3.4], highlightRow: 1,
    notes: "五段加起来 230 分钟，中间休息 10 分钟。第二段最长，因为清洗和连接是今天真正要练的手艺。Power BI 只有 Windows 版，用 Mac 的同学第三段和旁边的同学一起看，其余四段都在自己电脑上做。" },

  // ───────────────────────────── 1 取数
  { t: "divider", title: "取数", subtitle: "三份数据，三种来法",
    notes: "先把三份数据拿到手。每一份的来法不同，可信的程度和要注意的事也不同。" },

  { t: "table", title: "三份数据各有来源，各回答一个问题",
    header: ["数据", "来源", "怎么拿", "回答什么"],
    rows: [
      ["poi_raw", "高德开放平台", "接口", "店在哪里"],
      ["district", "广州统计年鉴 2024", "八爪鱼采集网页表格", "每个区多少人"],
      ["osm_base.json", "OpenStreetMap", "接口", "路和河在哪里"],
    ],
    colW: [2.4, 3.4, 3.6, 2.7], mono: [0],
    below: ["每一行都要说得出来源和日期"],
    notes: "门店位置来自高德，是别人整理好的商业数据，共 " + n("raw_rows") + " 行，取数日期 " + n("fetched_at") + "。人口来自政府公开的统计年鉴，" + n("n_district") + " 个区，是 2023 年末的常住人口。路网来自 OpenStreetMap，可以自由使用，条件是署名。" },

  { t: "shot", img: "amap_01_console", title: "高德开放平台登录以后，在应用管理里新建一个应用",
    items: [{ name: "控制台" }, { name: "应用管理", qual: "我的应用" }, { name: "创建新应用" }],
    caption: "lbs.amap.com",
    notes: "取门店数据要先有一个接口密钥。注册高德开放平台的账号，进控制台，在应用管理里新建一个应用，名字随便起。今天课上用我提前取好的数据，这两页留给课后想自己取数的同学。图是高德开放平台官方文档 创建应用和 Key 那一页上的。" },

  { t: "shot", img: "amap_02_key", title: "给应用添加 Key，服务平台选 Web 服务",
    items: [{ name: "添加 Key" }, { name: "服务平台", qual: "Web 服务" }, { name: "提交" }],
    caption: "lbs.amap.com",
    notes: "在应用里添加一个 Key，服务平台一定选 Web 服务，选错了接口会拒绝。Key 是一串字母数字，相当于密码，不要写进文件，不要截图发给别人。脚本从环境变量 AMAP_KEY 里读它。" },

  { t: "code", title: "高德一次最多返回 25 条，所以按 11 个区乘 3 个品牌拆开查",
    lines: [
      "接口   restapi.amap.com/v5/place/text",
      "keywords     瑞幸咖啡",
      "region       440106        天河区",
      "city_limit   true",
      "page_size    25",
      "page_num     1, 2, 3 …",
    ],
    highlight: [2],
    bullets: ["33 组查询，每组翻到不满 25 条为止", "按 id 去重后共 " + n("raw_rows") + " 行", "取数日期 " + n("fetched_at")],
    caption: "01_data/scripts/fetch_amap_poi.py",
    notes: "高德的搜索接口每页最多 25 条，一个关键词能翻的页数也有限。直接搜广州的瑞幸会拿不全，所以脚本把广州拆成 11 个区，三个品牌各查一遍，一共 33 组。同一家店可能在两组里都出现，最后按 id 去重。" },

  { t: "shot", img: "bzy_01_home", title: "八爪鱼首页的输入框里贴上年鉴那一页的网址，点开始采集",
    items: [{ name: "网址输入框" }, { name: "开始采集" }],
    caption: "八爪鱼采集器",
    notes: "人口数据在统计年鉴的一张网页表格里。打开八爪鱼，把这一页的网址贴进首页的输入框，点开始采集。我们只采这一页公开的表格，不登录那个网站，只请求一次。" },

  { t: "shot", img: "bzy_02_detected", title: "八爪鱼自己认出了表格，核对下方预览的字段数和行数",
    items: [{ name: "操作提示", qual: "已识别到列表数据" }, { name: "数据预览", qual: "7 个字段，19 条" }, { name: "生成采集设置" }],
    caption: "八爪鱼采集器",
    notes: "页面打开以后八爪鱼自动识别，绿色框出来的就是它认为的表格。下面的预览要看两件事：字段是不是 7 个，行数是不是 19。对了就点生成采集设置。第一次用会连着弹出几个新手提示，每个都点知道了。" },

  { t: "shot", img: "bzy_03_flow_ready", title: "右边出现四步流程：打开网页，滚动网页，循环列表，提取列表数据",
    items: [{ name: "流程图", qual: "四步" }, { name: "数据预览", qual: "共 19 条" }, { name: "采集" }],
    caption: "八爪鱼采集器",
    notes: "生成设置以后，右边多了一张流程图。它说的是八爪鱼待会儿要做的四件事：打开这个网页，往下滚，对表格的每一行循环一次，把那一行的字取出来。采集器做的事就是这四步，别的网站也一样。点右上角的采集。" },

  { t: "shot", img: "bzy_04_run_dialog", title: "运行环境选本地采集，数据留在自己电脑上",
    items: [{ name: "本地采集" }, { name: "立即启动" }],
    caption: "八爪鱼采集器",
    notes: "这里有两个选择。本地采集用自己的电脑去打开网页，数据存在本地，免费版就能用。云采集把任务交给八爪鱼的服务器。今天选本地采集，点立即启动。" },

  { t: "shot", img: "bzy_05_done", title: "6 秒采完 19 条，点导出数据",
    items: [{ name: "已采集到数据", qual: "19" }, { name: "导出数据" }],
    caption: "八爪鱼采集器",
    notes: "一页表格几秒钟就采完。左上角的数字是采到的行数，和刚才预览的 19 对得上。点导出数据。" },

  { t: "shot", img: "bzy_06_export_type", title: "导出文件类型选 CSV 文件，存进 01_data/raw",
    items: [{ name: "CSV文件" }, { name: "确定" }],
    caption: "八爪鱼采集器",
    notes: "导出类型选 CSV，它是纯文字，什么软件都能打开。文件名带上日期，放进 raw 文件夹。raw 里的文件之后只读不改，所有修改都在数据库里做。" },

  { t: "table", title: "采回来的表有三处要整理，第三处肉眼看不出来",
    header: ["哪里", "看到什么", "后果"],
    rows: [
      ["字段名", "字段，字段1 到 字段6", "分不清哪列是人口"],
      ["多余的行", "7 行表头，1 行合计", "汇总会算进全市"],
      ["区名前的空格", "看不见", "和门店表对不上"],
    ],
    colW: [3.2, 4.6, 4.3], highlightRow: 2,
    below: ["去掉空格以后 11 个区全部对上"],
    notes: "这是采集器给的真实结果。前两处一眼能看出来。第三处最麻烦：网页为了缩进，在区名前面放了两个不换行空格，屏幕上看不见，可是在数据库里，前面带空格的荔湾区和不带空格的荔湾区是两个不同的词。下一段清洗时会专门处理空格。课上直接用整理好的 district 表。" },

  { t: "table", title: "采集一个网页之前先看三件事",
    header: ["看什么", "在哪看", "今天的做法"],
    rows: [
      ["页面公开吗", "不登录能打开", "只采公开页面"],
      ["网站允许吗", "robots.txt 和用户协议", "不允许的不采"],
      ["会添负担吗", "请求几次，间隔多久", "一页，一次"],
    ],
    colW: [3.4, 4.6, 4.1],
    below: ["带个人信息的页面今天不碰"],
    notes: "采集器让取数变得很容易，所以更要先想清楚。今天只采政府公开的统计表，一页，一次请求。点评类网站的用户评论带有个人信息，平台协议通常也不允许批量采集，做研究时要另外走伦理审查，不在今天的范围里。" },

  // ───────────────────────────── 2 数据库
  { t: "divider", title: "数据库", subtitle: "建表，导入，清洗，连接，查询",
    notes: "这是今天最长的一段。目标是把原始数据变成一张干净的门店表，再从它查出每张图需要的那张小表。" },

  { t: "shot", img: "wb_00_home", title: "打开 MySQL Workbench，第一次没有连接，先新建一个",
    items: [{ name: "Database Connections" }, { name: "加号", qual: "新建连接" }],
    caption: "MySQL Workbench 26",
    notes: "Workbench 是操作 MySQL 的窗口。数据库本身在后台运行，没有界面。第一次打开这里是空的，点加号新建一个连接，告诉 Workbench 数据库在哪里，用哪个账号。" },

  { t: "shot", img: "wb_00b_new_connection_filled", title: "名字随便起，用户 root，主机 localhost，端口 3306，再存密码",
    items: [{ name: "Caption", qual: "Workshop" }, { name: "User Name", qual: "root" }, { name: "Host Name or IP Address", qual: "localhost" }, { name: "Store Password" }, { name: "Test Connection" }],
    caption: "MySQL Workbench 26",
    notes: "Caption 是这个连接的名字，随便起。主机填 localhost，意思是这台电脑自己。端口 3306 是 MySQL 的默认值。用户名 root 是安装时建的管理员账号。点 Store Password，输入你安装时自己设的密码，然后点 Test Connection。" },

  { t: "shot", img: "wb_00d_test_succeeded", title: "Test Connection 通过，说明数据库在运行，密码也对",
    items: [{ name: "Connection test succeeded." }, { name: "OK", qual: "保存这个连接" }],
    caption: "MySQL Workbench 26",
    notes: "右下角出现这一行字就通了，点 OK 保存，回到首页双击这个连接进去。如果报错 10061，说明 MySQL 服务没有启动，多半是装完以后没有运行 MySQL Configurator，附录 A3 有处理办法。" },

  { t: "shot", img: "wb_01_layout_empty", title: "Workbench 的窗口分四块：目录，编辑区，Run，结果",
    items: [{ name: "SCHEMAS", qual: "有哪些库和表" }, { name: "SQL 编辑区", qual: "写查询" }, { name: "Run", qual: "执行" }, { name: "Output", qual: "成功或报错" }],
    caption: "MySQL Workbench 26",
    notes: "左边是库和表的目录。中间写 SQL。右上角蓝色的 Run 执行。下面的 Output 每执行一句就多一行，写着成功还是报错，报错的原因也在那里。" },

  { t: "shot", img: "wb_01b_run_menu", title: "Run 有两种：整个脚本 Ctrl+Enter，光标所在的一句 Ctrl+Shift+Enter",
    items: [{ name: "Run Script", qual: "Ctrl+Enter" }, { name: "Run Current Statement", qual: "Ctrl+Shift+Enter" }],
    caption: "MySQL Workbench 26",
    notes: "点 Run 旁边的小三角能看到两种执行方式。Run Script 把编辑区里所有的语句从头跑到尾。Run Current Statement 只跑光标所在的那一句。今天打开现成的文件用第一种，自己试着改一句用第二种。" },

  { t: "code", title: "01_schema.sql 建一个库和四张表，原始表全部先存成文字",
    lines: [
      "CREATE DATABASE workshop;",
      "USE workshop;",
      "",
      "CREATE TABLE poi_raw (",
      "  id       VARCHAR(32),",
      "  name     VARCHAR(255),",
      "  adname   VARCHAR(64),",
      "  lng_gcj  VARCHAR(32),",
      "  …",
      ");",
    ],
    highlight: [7],
    bullets: ["poi_raw 原始，18 列", "district 人口，6 列", "store 洗好的，12 列"],
    caption: "01_data/sql/01_schema.sql",
    notes: "File 菜单里 Open，选 01_schema.sql，按 Ctrl+Enter 整段执行。它建一个叫 workshop 的库和里面的表。注意原始表里连经度都存成文字，这是故意的：导入时不做任何判断，原样收下，判断留到清洗那一步，出了问题才知道是哪一步改的。" },

  { t: "shot", img: "wb_01d_tables", title: "点 SCHEMAS 旁边的刷新，workshop 库下面出现四张表",
    items: [{ name: "刷新" }, { name: "workshop", qual: "Tables" }, { name: "四张表" }],
    caption: "MySQL Workbench 26",
    notes: "执行完左边不会自己更新，要点一下 SCHEMAS 旁边的刷新图标。展开 workshop，再展开 Tables，能看到四张表。这时它们都是空的。" },

  { t: "code", title: "数据用一个写好的脚本装进去：打开 02a，按 Ctrl+Enter",
    lines: [
      "INSERT INTO poi_raw (id, name, …) VALUES",
      "  ('B0J02R5S4T', '瑞幸咖啡(广州沙面店)', …),",
      "  ('B0L1UY1WQ0', '瑞幸咖啡', …),",
      "  …",
    ],
    highlight: [0],
    bullets: ["02a_data_poi_raw.sql 装门店", "02b_data_district.sql 装人口", n("raw_rows") + " 行约 2 秒"],
    caption: "01_data/sql/02a_data_poi_raw.sql",
    notes: "这一版 Workbench 没有导入 CSV 的向导，所以数据写成了一个 SQL 脚本，每一行数据是一句 INSERT。File，Open，选 02a，执行，再对 02b 做一遍。数据库之间搬数据本来就常用这种脚本，它比向导快，也不会在列对应那一步出错。" },

  { t: "shot", img: "wb_03_all_checked_lowres", title: "装完先数行数，和原始文件对一遍",
    items: [{ name: "SELECT … COUNT(*)" }, { name: "结果", qual: "poi_raw " + n("raw_rows") + "，district " + n("n_district") }],
    caption: "MySQL Workbench 26",
    notes: "任何一次搬运数据之后都先数行数。poi_raw 应该是 " + n("raw_rows") + " 行，district 是 " + n("n_district") + " 行。少了，多半是脚本中途报错停了。多了，多半是执行了两次。" },

  { t: "code", title: "搜关键词会带回不相干的点，先按名字看一遍",
    lines: [
      "SELECT name, type, address",
      "FROM poi_raw",
      "WHERE name NOT LIKE '%瑞幸%'",
      "  AND name NOT LIKE '%星巴克%'",
      "  AND name NOT LIKE '%库迪%'",
      "LIMIT 50;",
    ],
    highlight: [2, 3, 4],
    bullets: ["名字里没有品牌名的行", "看它们是什么", "决定留还是去"],
    caption: "01_data/sql/03_clean.sql 第 2 步",
    notes: "清洗先看，后删。这句查出名字里不含三个品牌中文名的行。里面有一家把 Starbucks 少拼了一个字母的星巴克，还有一家别的咖啡店，搜瑞幸时被带了回来。前一家要留，后一家要去，所以判断品牌的条件要写得比这句细。" },

  { t: "code", title: "空值有三种写法：NULL，空字符串，只有空格",
    lines: [
      "SELECT",
      "  SUM(adname IS NULL OR TRIM(adname) = '')   AS 没有行政区,",
      "  SUM(TRIM(business_area) = '')              AS 没有商圈,",
      "  SUM(TRIM(rating) = '')                     AS 没有评分",
      "FROM poi_raw;",
    ],
    highlight: [1],
    bullets: ["TRIM 去掉首尾空格", "三种写法都算空", "没有行政区的行不能用", "没有商圈的行可以留"],
    caption: "01_data/sql/03_clean.sql 第 3 步",
    notes: "同样是没有值，在数据里可能写成 NULL，可能是一个空字符串，也可能是几个空格。三种都要算进去。然后分开判断：没有行政区的店没法归到任何一个区，只能去掉。没有商圈的店位置是有的，留下。这份数据里有 475 家店没有标商圈。" },

  { t: "code", title: "CASE WHEN 把同一个品牌的几种写法统一成一个词",
    lines: [
      "CASE",
      "  WHEN name LIKE '%瑞幸%'",
      "    OR LOWER(name) LIKE '%luckin%'    THEN '瑞幸'",
      "  WHEN name LIKE '%星巴克%'",
      "    OR LOWER(name) LIKE '%starbucks%'",
      "    OR LOWER(name) LIKE '%starbuks%'  THEN '星巴克'",
      "  WHEN name LIKE '%库迪%'",
      "    OR LOWER(name) LIKE '%cotti%'     THEN '库迪'",
      "END AS brand",
    ],
    highlight: [5],
    bullets: ["店名各写各的", "有一家把 Starbucks 拼错了", "分组要一个统一的词", "对不上的得到 NULL，被筛掉"],
    caption: "01_data/sql/03_clean.sql 第 4 步",
    notes: "这是今天清洗的主要工作。原始数据里的店名五花八门，有中文有英文，有的带分店名。要按品牌分组，就需要一列只有三个取值的 brand。CASE WHEN 从上往下判断，哪一条对上就用哪个词。三条都对不上的行 brand 是 NULL，后面一起筛掉。" },

  { t: "table", title: "从 " + n("raw_rows") + " 行洗到 " + n("store_rows") + " 行，去掉的那一行说得出原因",
    header: ["检查什么", "条件", "去掉几行"],
    rows: [
      ["没有行政区或坐标", "TRIM(…) <> ''", "0"],
      ["不在广州", "cityname LIKE '广州%'", "0"],
      ["同一个 id 出现两次", "GROUP BY id", "0"],
      ["品牌对不上", "brand IS NOT NULL", "1"],
    ],
    colW: [3.8, 5.0, 2.6], mono: [1],
    below: ["这份数据的清洗主要在统一写法，删掉的很少", "原始表 poi_raw 一行没动"],
    notes: "这是整段清洗的账。四个条件只去掉了一行，就是那家被搜索带回来的别的咖啡店。数据很干净不等于不用检查：不查一遍就不知道它干净。原始表没有改，随时可以改条件重新洗一遍。做研究时这张表要写进方法部分。" },

  { t: "table", title: "SQL 今天只用五个动作",
    header: ["动作", "关键词", "用中文说"],
    rows: [
      ["筛选", "WHERE", "只要天河区的"],
      ["分组", "GROUP BY", "按品牌分开"],
      ["汇总", "COUNT  SUM  AVG", "每组数一数"],
      ["连接", "JOIN", "接上另一张表的人口"],
      ["排序", "ORDER BY", "从多到少排"],
    ],
    colW: [2.2, 3.6, 5.6], mono: [1],
    below: ["在 Excel 的数据透视表里拖过字段，就已经做过前三个"],
    notes: "这五个动作够回答今天所有的问题。前三个在 Excel 的数据透视表里都见过：把字段拖到行是分组，拖到值是汇总，筛选器就是筛选。SQL 把拖的动作写成一句话，好处是这句话可以保存，可以重跑，可以给别人看。" },

  { t: "code", title: "分组加汇总：每个品牌在广州各有几家店",
    lines: [
      "SELECT brand, COUNT(*) AS stores",
      "FROM store",
      "GROUP BY brand",
      "ORDER BY stores DESC;",
    ],
    highlight: [2],
    list: [{ label: "瑞幸", text: n("by_brand.瑞幸") + " 家" }, { label: "库迪", text: n("by_brand.库迪") + " 家" }, { label: "星巴克", text: n("by_brand.星巴克") + " 家" }],
    caption: "01_data/sql/04_queries.sql",
    notes: "第一句完整的查询。从 store 表里，按 brand 分组，每组数一数有几行，从多到少排。结果只有三行两列。这张三行的小表就是待会儿饼图要用的全部数据。" },

  { t: "code", title: "连接：门店数接上人口，算每万人有几家",
    lines: [
      "SELECT s.district,",
      "       COUNT(*) AS stores,",
      "       d.population_10k,",
      "       ROUND(COUNT(*) / d.population_10k, 2) AS per_10k",
      "FROM store s",
      "JOIN district d ON d.district = s.district",
      "GROUP BY s.district, d.population_10k",
      "ORDER BY per_10k DESC;",
    ],
    highlight: [5],
    bullets: ["两张表靠区名对上", "区名写法不同就接不上"],
    caption: "01_data/sql/04_queries.sql",
    notes: "门店在 store 表里，人口在 district 表里。JOIN 按区名把两张表的行对起来，于是每个区同时有了门店数和人口，可以相除。两张表的区名必须写得一模一样。八爪鱼采回来的区名前面带着两个看不见的空格，不去掉的话这句查询一行结果都没有。" },

  { t: "table", title: "换一个分母，白云区从第 2 名掉到第 7 名，越秀区从第 5 名升到第 2 名",
    header: ["区", "门店数", "排名", "每万人门店数", "排名"],
    rows: [
      ["天河区", n("by_district.天河区"), "1", n("per_10k.天河区"), "1"],
      ["白云区", n("by_district.白云区"), "2", n("per_10k.白云区"), "7"],
      ["越秀区", n("by_district.越秀区"), "5", n("per_10k.越秀区"), "2"],
    ],
    colW: [2.4, 2.2, 1.6, 3.0, 1.6], highlightRow: 1,
    below: ["总数回答哪里店多，每万人回答哪里店密"],
    notes: "同一份数据，两种比法。白云区有 366 万人，是广州人口最多的区，店的总数排第二，按人口平均以后只排第七。越秀区面积小人口少，总数第五，密度第二。选哪个分母是研究者的判断，要写明白。" },

  { t: "table", title: "一张图要一张表，五种输出对应五个视图",
    header: ["输出", "视图", "列"],
    rows: [
      ["占比", "v_share", "brand, stores"],
      ["结构", "v_structure", "district, brand, stores"],
      ["比值", "v_ratio", "district, luckin, starbucks, luckin_per_starbucks"],
      ["流向", "v_flow6", "source, target, value"],
      ["地图", "v_map", "id, brand, name, district, 两套经纬度"],
    ],
    colW: [1.8, 2.6, 7.4], mono: [1, 2], size: 16,
    below: ["视图是一句存起来的查询，store 变了它跟着变"],
    notes: "每种图对数据的形状有要求。占比要一列类别一列数量。结构要两列类别。流向要来源、去向、数量三列。我们把这几句查询各存成一个视图，后面的软件直接读视图。04_queries.sql 整段执行一次，这些视图就都建好了。" },

  { t: "code", title: "最后建一个只读账号，画图的软件用它连数据库",
    lines: [
      "CREATE USER 'reader'@'localhost'",
      "  IDENTIFIED BY 'workshop';",
      "GRANT SELECT, SHOW VIEW",
      "  ON workshop.* TO 'reader'@'localhost';",
    ],
    highlight: [2],
    bullets: ["账号 reader", "密码 workshop", "只能读 workshop 这个库"],
    caption: "01_data/sql/05_user.sql",
    notes: "root 账号什么都能改，不适合交给画图的软件。这句建一个叫 reader 的账号，只给它读 workshop 库的权限。后面 Power BI 和 Grasshopper 都用它。就算软件出了问题，也改不了数据。" },

  // ───────────────────────────── 3 Power BI
  { t: "divider", title: "图表", subtitle: "Power BI 直接连数据库",
    notes: "用 Windows 的同学打开 Power BI Desktop。用 Mac 的同学和旁边的同学一起看这 40 分钟，下一段的 RAWGraphs 所有人都能做。" },

  { t: "shot", img: "pbi_01_getdata_mysql", title: "获取数据的列表里选 MySQL 数据库，点连接",
    items: [{ name: "获取数据" }, { name: "MySQL 数据库" }, { name: "连接" }],
    caption: "Power BI Desktop",
    notes: "主页上点从其他源获取数据，在列表里往下找到 MySQL 数据库，点连接。第一次点获取数据时会问要不要试新的界面，选不，谢谢，用的就是这一页的样子。" },

  { t: "shot", img: "pbi_01x_mysql_connector_missing", title: "看到这句提示，说明还没装 MySQL Connector/NET 8.4.0",
    items: [{ name: "此连接器需要安装一个或多个其他组件" }, { name: "确定" }],
    caption: "Power BI Desktop",
    notes: "Power BI 连 MySQL 要另外装一个驱动，叫 MySQL Connector/NET。版本要选 8.4.0，在 MySQL 官网的历史版本页里。官网首页给的最新版装了以后，这句提示可能还在。装完要把 Power BI 关掉重开。这一项在课前通知里。" },

  { t: "shot", img: "pbi_04_mysql_server", title: "服务器填 localhost，数据库填 workshop",
    items: [{ name: "服务器", qual: "localhost" }, { name: "数据库", qual: "workshop" }, { name: "确定" }],
    caption: "Power BI Desktop",
    notes: "驱动装好以后，点连接出来的是这个对话框。服务器是 localhost，就是这台电脑自己。数据库填 workshop。" },

  { t: "shot", img: "pbi_05_mysql_credentials", title: "先点左边的数据库，再填只读账号 reader",
    items: [{ name: "数据库", qual: "左边第二项" }, { name: "用户名", qual: "reader" }, { name: "密码", qual: "workshop" }, { name: "连接" }],
    caption: "Power BI Desktop",
    notes: "这一页最容易错。对话框默认停在 Windows 那一项，那是用电脑登录账号去连，连不上。要先点左边的数据库，再填用户名 reader 和密码 workshop。" },

  { t: "shot", img: "pbi_06_navigator", title: "导航器里勾 store 和 v_ratio，然后加载",
    items: [{ name: "workshop.v_ratio" }, { name: "workshop.store" }, { name: "预览" }, { name: "加载" }],
    caption: "Power BI Desktop",
    notes: "导航器列出库里所有的表和视图，一共 13 项。勾 store 和 v_ratio 两个，右边可以预览。点加载。store 是每家店一行的明细，Power BI 自己会数；v_ratio 是数据库里已经算好的比值。" },

  { t: "shot", img: "pbi_08_pie", title: "饼图：点饼图图标，勾 brand，把 id 拖到值",
    items: [{ name: "饼图" }, { name: "brand", qual: "勾上，进图例" }, { name: "id", qual: "拖到值，变成 id 的计数" }],
    caption: "workshop store",
    notes: "做一张图是三步：点一种图，勾字段，看结果。点饼图图标，在右边勾 brand，它自动进了图例。id 是文字，要用鼠标拖到值那一格，Power BI 会数有几个 id。三个品牌三块，瑞幸 58.22%，和刚才 SQL 查的一样。拖图的角可以放大。" },

  { t: "shot", img: "pbi_09_stacked", title: "堆积条形图：勾 district，把 id 拖到 X 轴，再勾 brand",
    items: [{ name: "堆积条形图" }, { name: "Y 轴", qual: "district" }, { name: "X 轴", qual: "id 的计数" }, { name: "图例", qual: "brand" }],
    caption: "workshop store",
    notes: "先点画布的空白处，不然会改到刚才的饼图。点第一个图标堆积条形图，勾 district，把 id 拖到 X 轴，再勾 brand，它进图例。每个区一根条，条里三种颜色。这张图同时回答两个问题：哪个区店多，每个区里三个品牌各占多少。" },

  { t: "shot", img: "pbi_10_ratio_in_legend", title: "第三张图勾了比值以后是空的，因为它跑进了图例",
    items: [{ name: "workshop v_ratio", qual: "district 和 luckin_per_starbucks" }, { name: "图例", qual: "放错了地方" }],
    caption: "workshop v_ratio",
    notes: "再点空白处，再点堆积条形图，这次勾 v_ratio 表里的 district 和 luckin_per_starbucks。图是空的。看右边的格子：比值被放进了图例。Power BI 猜错了这一列的用途。" },

  { t: "shot", img: "pbi_11_ratio_sum_menu", title: "把它从图例拖到 X 轴，再把计数改成求和",
    items: [{ name: "X 轴", qual: "从图例拖上来" }, { name: "下拉箭头" }, { name: "求和" }],
    caption: "workshop v_ratio",
    notes: "把那个字段从图例拖到 X 轴。条出来了，可是每根一样长，因为 Power BI 在数个数，每个区都是 1。点字段右边的小箭头，把计数改成求和。每个区只有一行，求和就是它本身的值。" },

  { t: "shot", img: "pbi_12_three_charts", title: "三张图放在一页：占比，结构，比值",
    items: [{ name: "占比", qual: "瑞幸 58%" }, { name: "结构", qual: "天河最多" }, { name: "比值", qual: "从化 9.3，越秀 2.3" }],
    caption: "02_powerbi/workshop_mysql.pbix",
    notes: "右边这张比值图说的是：每个区里，一家星巴克对应几家瑞幸。越秀是 2.3，从化是 9.3。星巴克集中在老城区和商务区，瑞幸铺得更开，越往外围这个比值越高。这是今天第一个从数据里读出来的发现。Ctrl+S 存盘。" },

  { t: "figure", img: "pbi_result_crossfilter", title: "点饼图里星巴克那一块，结构图跟着只亮星巴克",
    lines: ["点一块，筛选", "再点一次，取消", "比值图来自另一张表，不跟着动"],
    notes: "三张图在同一页上。点饼图里星巴克那一块，左下的结构图里只有星巴克那一段是亮的。再点一次取消。读图的人可以自己提问，这是 Power BI 和静态图的区别。比值图没有变，因为它读的是另一张表。" },

  // ───────────────────────────── 4 RAWGraphs
  { t: "divider", title: "流向", subtitle: "RAWGraphs 做桑基图",
    notes: "这一段所有人都能做，只需要浏览器，网址是 app.rawgraphs.io。数据不上传，只在自己的浏览器里处理。" },

  { t: "code", title: "桑基图要三列：来源，去向，数量。右边只留门店最多的 6 个区",
    lines: [
      "SELECT * FROM v_flow6;",
      "",
      "source   target   value",
      "瑞幸     天河区     234",
      "瑞幸     白云区     233",
      "…",
      "星巴克   其他        70",
    ],
    highlight: [0],
    bullets: ["3 个品牌乘 7 个去向，21 行", "其余 5 个区并成 其他", "01_data/clean/flow6.csv 是同一张表"],
    caption: "01_data/sql/04_queries.sql",
    notes: "在 Workbench 里查 v_flow6。它把门店最多的 6 个区留下名字，其余 5 个区并成其他，一共 21 行。11 个区全画上去，右边会挤得看不清。合并哪些、留哪些，是在查询里决定的。clean 文件夹里的 flow6.csv 是同一张表，用记事本打开，全选，复制。" },

  { t: "shot", img: "raw_01_data_parsed", title: "贴进 RAWGraphs 第一步，它认出三列：两列文字，一列数字",
    items: [{ name: "source", qual: "Aa 文字" }, { name: "target", qual: "Aa 文字" }, { name: "value", qual: "# 数字" }],
    caption: "RAWGraphs 2.1",
    notes: "打开 app.rawgraphs.io，把刚才复制的内容贴进第一步的大格子。它马上解析成表格。看列名前面的图标：Aa 是文字，井号是数字。下面写着 21 行解析成功。" },

  { t: "shot", img: "raw_02_choose_sankey", title: "第二步在图库里选 Sankey Diagram，它在 Networks 这一类",
    items: [{ name: "Sankey Diagram", qual: "Networks" }],
    caption: "RAWGraphs 2.1",
    notes: "往下滚到第二步。图库里有几十种图，每种下面写着它的用途。桑基图归在网络一类。点一下，它变成绿色。" },

  { t: "shot", img: "raw_03_mapping", title: "第三步把三列拖进三个格子：Source Node，Target Node，Size",
    items: [{ name: "Source Node", qual: "source" }, { name: "Target Node", qual: "target" }, { name: "Size", qual: "value" }],
    caption: "RAWGraphs 2.1",
    notes: "第三步是映射。左边是数据的三列，右边是这种图需要的三个格子。source 拖到来源节点，target 拖到目标节点，value 拖到大小。带红色星号的格子必须填。这三个格子和 SQL 里起的三个列名一一对应。" },

  { t: "figure", img: "raw_result_sankey", title: "图马上出来：左边三个品牌，右边七个去向，带子的粗细是门店数",
    lines: ["默认按大小排，其他 在最上面", "第四步调顺序，颜色，字号", "第五步导出 SVG"],
    notes: "这是默认的样子。其他因为加起来最大，排在了最上面。往下第四步可以调节点的顺序、颜色和标签的字号。第五步导出选 SVG，它是矢量的，拿到 Illustrator 里每条带子、每个字都能单独改。RAWGraphs 负责把数据变成形状，排版和标注在设计软件里做。" },

  // ───────────────────────────── 5 地图
  { t: "divider", title: "地图", subtitle: "Grasshopper 里的门店地图和热力图",
    notes: "最后一段把门店落到地图上。打开课上发的 poi_map.gh，这一段大部分时间在拨开关和改输入，不用从零搭。" },

  { t: "table", title: "同一个地点有三套经纬度，高德那一套在广州偏约 600 米",
    header: ["坐标系", "谁在用", "和 WGS-84 差多少"],
    rows: [
      ["WGS-84", "OpenStreetMap，GPS", "基准"],
      ["GCJ-02", "高德，腾讯", "广州约 590 到 635 米"],
      ["BD-09", "百度", "在 GCJ-02 上再偏一截"],
    ],
    colW: [2.6, 4.4, 4.6], highlightRow: 1,
    below: ["取数脚本已经把每家店换算好，表里 lng_wgs 和 lng_gcj 两套都留着"],
    notes: "这是做中国地图数据一定会碰到的事。高德返回的经纬度加了一个偏移，在广州大约六百米，方向和大小随地点变化。路网来自 OpenStreetMap，用的是没有偏移的那一套。不换算就叠在一起，店会整体挪开几条街。" },

  { t: "code", title: "底图来自 OpenStreetMap：主干路四个等级，加上河",
    lines: [
      "way[highway ~ motorway|trunk|primary|secondary]",
      "way[waterway = river]",
      "范围  南 22.95  西 113.15  北 23.25  东 113.50",
    ],
    bullets: ["取回来存成 osm_base.json", "坐标是 WGS-84，不用换算", "图上要写 © OpenStreetMap contributors"],
    caption: "01_data/scripts/fetch_osm.py",
    notes: "底图只要主干路和珠江，够认出广州的形状就行。脚本向 Overpass 接口要这个范围里四个等级的道路和河流，存成一个 JSON 文件，课上直接用。OpenStreetMap 的数据可以自由使用，条件是署名。" },

  { t: "shot", img: "gh_01_canvas", title: "poi_map.gh 里三个脚本元件：门店，热力图，底图。能动的只有左边五样",
    items: [{ name: "use_mysql  sql  use_gcj", qual: "两个开关，一句查询" }, { name: "门店", qual: "读数据，输出点和颜色" }, { name: "radius  cell", qual: "两个滑杆" }, { name: "热力图", qual: "把点算成网格" }, { name: "底图", qual: "路网和河" }],
    caption: "04_poi_gh/poi_map.gh",
    notes: "在 Rhino 8 里输入 Grasshopper，用 File，Open 打开 poi_map.gh，不要自己新建。带 Python 图标的三个是脚本元件，代码已经写好。左边两个开关、一句 SQL、两个滑杆是今天要动的。黄色的 info 面板会用一句话告诉你读到了多少数据。第一次打开会联网装一个连接数据库的小包，等几秒。" },

  { t: "pair", title: "use_gcj 拨到 True，所有门店一起挪开约 600 米，离开了路",
    views: [{ img: "gh_view_wgs", label: "WGS-84" }, { img: "gh_view_gcj", label: "GCJ-02" }],
    lines: ["左边换算过，店落在路边", "右边直接用高德坐标", "拨回 False 再继续"],
    notes: "在 Rhino 的 Top 视图里放大到珠江新城。双击 use_gcj 把它拨到 True。所有的点一起往东南挪了一截，不再贴着路。这就是刚才表里说的六百米。拨回 False。以后拿到任何一份中国的地图数据，第一件事是问清楚它是哪一套坐标。" },

  { t: "figure", img: "gh_result_heat", title: "热力图：门店最密的地方在天河的冼村和林和一带",
    lines: [n("store_rows") + " 家门店", "颜色越深，店越密", "高德开放平台，" + n("fetched_at"), "底图 © OpenStreetMap contributors"],
    notes: "缩小到能看见越秀、天河、海珠三个区。蓝色的深浅是门店的密度。最深的一块在天河的冼村到林和，其次是越秀的建设路一带和荔湾的西关。点图告诉你每家店在哪里，热力图告诉你哪里店多，两张图回答的问题不同。" },

  { t: "pair", title: "radius 滑杆决定热区连成片还是散成点",
    views: [{ img: "gh_heat_r300", label: "radius 300 米" }, { img: "gh_heat_r1500", label: "radius 1500 米" }],
    lines: ["300 米接近一个个点", "1500 米连成几大片", "默认 900 米"],
    notes: "拖 radius 滑杆。它是每家店的影响范围：300 米时热区是一个个小团，接近点图；1500 米时连成几大片，看得出城市尺度的格局。没有哪个值是对的，它取决于你想回答街区尺度的问题还是城市尺度的问题。图注里要写明用的是多少。" },

  { t: "code", title: "换品牌不用改代码，改 sql 面板里的那一句",
    lines: [
      "SELECT * FROM v_map",
      "WHERE brand = '星巴克'",
    ],
    highlight: [1],
    bullets: ["双击黄色的 sql 面板", "加上 WHERE 这一行", "点 OK，地图重算"],
    caption: "poi_map.gh 的 sql 面板",
    notes: "双击 sql 面板，在后面加一行 WHERE brand 等于星巴克，点 OK。门店元件重新向数据库查了一次，info 面板里的点数从 " + n("store_rows") + " 变成 " + n("by_brand.星巴克") + "。上半场学的 WHERE 在这里用上了。想看天河区，就把条件换成 district 等于天河区。" },

  { t: "figure", img: "gh_result_heat_starbucks", title: "只看星巴克：热区缩到天河中部，外围几乎没有",
    lines: [n("by_brand.星巴克") + " 家星巴克", "和三个品牌合起来的图对照着看", "呼应刚才的比值图"],
    notes: "同一张地图，只剩星巴克。热区明显更集中，外围很淡。这和 Power BI 里那张比值图说的是同一件事：星巴克集中在中心，瑞幸铺得开。一个发现用两种图各说了一遍，这样的结论才站得住。导出时用 Rhino 的 ViewCaptureToFile。" },

  // ───────────────────────────── 收尾
  { t: "conclusions", title: "四个问题各用一句话回答",
    points: [
      "每一行数据都说得出来源和日期",
      "清洗先看再改，原始表不动",
      "图不对，回去改查询",
      "地图数据先问坐标系",
    ],
    lines: ["文件在 Data-Workshop 文件夹", "课后换一个城市重做一遍"],
    notes: "回到开头的四个问题。今天做的东西都在这个文件夹里，SQL 文件和 Grasshopper 文件都可以改了重跑。课后的练习是换一个你自己研究里用得上的主题，从取数到地图完整走一遍。这一页留着，有问题现在问。" },

  { t: "references", title: "参考文献",
    refs: [
      "高德开放平台. (n.d.). 搜索 POI 2.0. https://lbs.amap.com/api/webservice/guide/api-advanced/newpoisearch",
      "广州市统计局. (2024). 广州统计年鉴 2024，表 1-2 行政区域面积和人口密度. https://tjj.gz.gov.cn/datav/admin/home/www_nj/2024/directory/01/html/01-02.htm",
      "Mauri, M., Elli, T., Caviglia, G., Uboldi, G., & Azzi, M. (2017). RAWGraphs: A visualisation platform to create open outputs. Proceedings of the 12th Biannual Conference on Italian SIGCHI Chapter. https://doi.org/10.1145/3125571.3125585",
      "OpenStreetMap contributors. (n.d.). OpenStreetMap [Data set]. https://www.openstreetmap.org/copyright",
      "Oracle. (n.d.). MySQL 8.4 reference manual. https://dev.mysql.com/doc/refman/8.4/en/",
      "Wickham, H. (2014). Tidy data. Journal of Statistical Software, 59(10). https://doi.org/10.18637/jss.v059.i10",
    ],
    notes: "这几条是今天用到的数据和工具的出处。人口那张表的网址就是第二条，课上八爪鱼采的是同一页。" },

  { t: "divider", title: "附录", subtitle: "安装，文件，遇到过的报错",
    notes: "后面三页课上不讲。它们给课后自己重做的同学查安装、文件和报错。" },

  { t: "table", title: "附录 A1　课前装六样，Mac 不装 Power BI 和它的驱动",
    header: ["软件", "版本", "谁装", "检查装好了没有"],
    rows: [
      ["MySQL Community Server", "8.4", "所有人", "装完运行 MySQL Configurator"],
      ["MySQL Workbench", "最新", "所有人", "Test Connection 通过"],
      ["Power BI Desktop", "最新", "Windows", "能打开空白报表"],
      ["MySQL Connector/NET", "8.4.0", "Windows", "Power BI 里点 MySQL 数据库不再提示"],
      ["Rhino", "8", "所有人", "输入 Grasshopper 能打开画布"],
      ["八爪鱼采集器", "最新", "所有人", "能登录"],
    ],
    colW: [3.6, 1.4, 1.8, 5.3], size: 16,
    below: ["RAWGraphs 是网页，不用装"],
    notes: "课前通知里的安装清单。MySQL 安装时会让你设一个 root 密码，记下来，课上要用。Connector/NET 要在 MySQL 官网的历史版本页里选 8.4.0，这是在讲台这台电脑上试过能用的版本。" },

  { t: "table", title: "附录 A2　文件夹里有什么，按用的顺序排",
    header: ["文件", "哪一段用"],
    rows: [
      ["01_data/raw/poi_raw.csv  district.csv  osm_base.json", "取数"],
      ["01_data/sql/01_schema.sql 到 05_user.sql", "数据库"],
      ["02_powerbi/workshop_mysql.pbix", "图表"],
      ["01_data/clean/flow6.csv", "流向"],
      ["01_data/clean/store.csv", "地图，连不上数据库时用"],
      ["04_poi_gh/poi_map.gh", "地图"],
    ],
    colW: [8.6, 3.2], mono: [0], size: 16,
    notes: "所有文件按这个顺序用。raw 是原始数据，只读。clean 是和数据库里一样的结果，存成了 CSV。pbix 和 gh 是做好的成品，卡住的时候打开对照。" },

  { t: "table", title: "附录 A3　准备这堂课时实际遇到的五个报错",
    header: ["看到什么", "原因", "怎么办"],
    rows: [
      ["Workbench 连接报错 10061", "MySQL 服务没启动", "运行 MySQL Configurator 走完配置"],
      ["Workbench 找不到导入 CSV 的向导", "这一版没有这个功能", "用 02a 和 02b 两个脚本"],
      ["Power BI 提示需要安装其他组件", "没装 Connector/NET", "装 8.4.0，重开 Power BI"],
      ["Power BI 凭据填了连不上", "停在 Windows 那一项", "先点左边的 数据库 再填"],
      ["Grasshopper 报找不到 store.csv", ".gh 是新建的，没存过盘", "打开课上发的 poi_map.gh"],
    ],
    colW: [4.0, 3.5, 4.6], size: 16,
    notes: "这五种都是在讲台这台电脑上准备时真的遇到过的。遇到报错先读报错的文字，它通常已经说了原因。Grasshopper 的脚本元件变红时，把鼠标放在右上角的红色气泡上能看到报错。" },
];
