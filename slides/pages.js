/*
 * pages.js — 课件的页清单。build_deck.js 读它，用 lib/academic_deck.js 画出来。
 *
 * 页类型：cover divider questions table code shot pair figure pipeline conclusions references
 *   shot  一张软件截图加右侧编号图例。图是 assets/shots/<img>.png，红框位置在同名 .json 里（见 TASKS_windows.md）。
 *         图还没有时构建放占位框；有图没有框时只放图和图例。
 *   n("键")  从 numbers.json 取数；没有时显示 [键]，构建结束时列出缺哪些。
 *
 * 写法规则见 BRIEF.md 第 4 节。界面上的词以截图为准：Windows 端截完图后把 items 里的 name 改成屏幕上实际显示的字。
 */
"use strict";

module.exports = ({ n }) => [
  // ───────────────────────────── 开场
  { t: "cover", title: "数字技术工作坊",
    subtitle: "MySQL，Power BI，RAWGraphs，Grasshopper",
    notes: "今天下午不讲概论，每个人在自己的电脑上从一份真实数据做起。前半场把数据放进数据库整理干净，做出四张图。后半场把同一份数据落到地图上。用的例子是广州三个连锁咖啡品牌的门店。" },

  { t: "questions", title: "今天下午要回答的四个问题",
    items: [
      { text: "数据从哪来", note: "开放数据，采集器，地图接口" },
      { text: "怎样整理才算准", note: "建表，清洗，连接，查询" },
      { text: "一张图需要一张什么样的表", note: "占比，结构，趋势，流向" },
      { text: "一个点怎样落到地图上", note: "三套坐标，路网，上色" },
    ],
    notes: "这四个问题对应下午的四段。每一段结束时我们回到这一页，看这个问题能不能用自己做出来的东西回答。第二个问题花的时间最长，因为后面三种输出都依赖它。" },

  { t: "pipeline", title: "数据只整理一次，三种输出都从 MySQL 取",
    notes: "这是今天的流程图。左边三个来源的数据都先进 MySQL，在里面清洗和连接。右边三种输出各取一张查询结果：Power BI 直接连数据库，RAWGraphs 用导出的 CSV，Grasshopper 用一句 SQL。数据改了，三边重新取一次就都更新。" },

  { t: "table", title: "一个下午分五段，数据库这一段最长",
    header: ["段", "时间", "做什么", "工具"],
    rows: [
      ["1 取数", "30 分钟", "下载，采集", "八爪鱼"],
      ["2 数据库", "70 分钟", "建表，导入，清洗，连接，查询", "MySQL"],
      ["3 图表", "40 分钟", "占比，结构，趋势", "Power BI"],
      ["4 流向", "20 分钟", "桑基图", "RAWGraphs"],
      ["5 地图", "70 分钟", "门店落到路网上", "Grasshopper"],
    ],
    colW: [1.6, 1.5, 5.6, 3.4], highlightRow: 1,
    notes: "五段加起来 230 分钟，中间休息 10 分钟。第二段最长，因为清洗和连接是今天真正要练的手艺。用 Mac 的同学第三段和旁边用 Windows 的同学一起看，其余四段都在自己电脑上做。" },

  // ───────────────────────────── 1 取数
  { t: "divider", title: "取数", subtitle: "三份数据，三种来法",
    notes: "先把三份数据拿到手。每一份的来法不同，可信的程度和要注意的事也不同。" },

  { t: "table", title: "三份数据各有来源，各回答一个问题",
    header: ["表", "来源", "怎么拿", "回答什么"],
    rows: [
      ["poi_raw", "高德开放平台", "接口", "店在哪里"],
      ["district", "统计年鉴", "采集网页表格", "每个区多少人"],
      ["brand_quarter", "公司季度财报", "逐季抄录", "门店数的变化"],
    ],
    colW: [2.2, 3.4, 3.4, 3.1], mono: [0],
    below: ["每一行都要说得出来源和日期"],
    notes: "门店位置来自高德，是别人整理好的商业数据。人口来自政府公开的统计，是今天说的开放数据。季度门店数来自上市公司的财报，口径由公司自己定。三份数据的行数分别是 " + n("raw_rows") + "、" + n("n_district") + " 和 " + n("quarter_rows") + "。" },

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
    notes: "高德的搜索接口每页最多 25 条，一个关键词能翻的页数也有限。直接搜广州的瑞幸会拿不全，所以脚本把广州拆成 11 个区，三个品牌各查一遍，一共 33 组。同一家店可能在两组里都出现，最后按 id 去重。今天课上用我提前取好的这一份，有接口密钥的同学课后可以自己跑。" },

  { t: "shot", img: "octo_01_new_task", title: "八爪鱼新建任务，把统计公报的网址贴进去",
    items: [{ name: "新建", qual: "自定义任务" }, { name: "网址输入框" }, { name: "保存设置" }],
    caption: "八爪鱼采集器",
    notes: "人口数据在一张网页表格里。打开八爪鱼，新建一个自定义任务，把这一页的网址贴进去。我们只采这一页公开的表格，不登录，不翻几百页。" },

  { t: "shot", img: "octo_02_detect", title: "自动识别找到表格以后，核对列数和行数",
    items: [{ name: "自动识别网页数据" }, { name: "数据预览", qual: "11 行" }, { name: "生成采集设置" }],
    caption: "八爪鱼采集器",
    notes: "点自动识别，八爪鱼会把页面上的表格框出来。下面的预览要看两件事：行数是不是 11，对应广州 11 个区；列有没有错位。不对就手动点选表格的第一行再试。" },

  { t: "shot", img: "octo_03_export", title: "本地采集跑完，导出成 CSV 放进 01_data/raw",
    items: [{ name: "启动本地采集" }, { name: "导出数据", qual: "CSV" }, { name: "保存位置", qual: "01_data/raw/district.csv" }],
    caption: "八爪鱼采集器",
    notes: "用本地采集，数据留在自己电脑上。导出选 CSV，文件名用 district，放进 raw 文件夹。raw 里的文件之后只读不改，所有修改都在数据库里做。" },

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
    notes: "这是今天最长的一段。目标是把三份原始数据变成一张干净的门店表，再从它查出每张图需要的那张小表。" },

  { t: "shot", img: "wb_01_layout", title: "Workbench 的窗口分四块，今天主要用中间两块",
    items: [{ name: "Schemas", qual: "有哪些库和表" }, { name: "SQL 编辑区", qual: "写查询" }, { name: "结果网格", qual: "看结果" }, { name: "Output", qual: "成功或报错" }],
    caption: "MySQL Workbench",
    notes: "左边是库和表的目录。中间上面写 SQL，下面出结果。最底下的 Output 每执行一句就多一行，绿色是成功，红色是报错，报错的原因写在右边。闪电图标执行全部，带光标的闪电只执行光标所在的那一句。" },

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
    bullets: ["poi_raw 原始，18 列", "district 人口，6 列", "brand_quarter 季度，5 列", "store 洗好的，12 列"],
    caption: "01_data/sql/01_schema.sql",
    notes: "打开 01_schema.sql，整段执行。它建一个叫 workshop 的库，里面四张表。注意原始表里连经度都存成文字，这是故意的：导入时不做任何判断，原样收下，判断留到清洗那一步，出了问题才知道是哪一步改的。" },

  { t: "shot", img: "wb_02_import_wizard", title: "在表名上右键打开导入向导，选 poi_raw.csv",
    items: [{ name: "poi_raw 右键" }, { name: "Table Data Import Wizard" }, { name: "Browse", qual: "01_data/raw/poi_raw.csv" }],
    caption: "MySQL Workbench",
    notes: "在左边目录里展开 workshop，在 poi_raw 上右键，选导入向导。文件选 raw 文件夹里的 poi_raw.csv。向导一次只导一张表，另外两张表待会儿重复同样的步骤。" },

  { t: "shot", img: "wb_03_import_map", title: "选已有的表，编码 utf-8，核对 18 列一一对上",
    items: [{ name: "Use existing table", qual: "workshop.poi_raw" }, { name: "Encoding", qual: "utf-8" }, { name: "列对应表", qual: "18 列" }],
    caption: "MySQL Workbench",
    notes: "这里选用已有的表，不让它新建。编码选 utf-8，中文才不会变成乱码。下面是 CSV 的列和表的列的对应，18 列应该全部自动对上。一路 Next，导入要等一两分钟。" },

  { t: "code", title: "导完先数行数，和 CSV 的行数对一遍",
    lines: [
      "SELECT 'poi_raw' AS t, COUNT(*) AS n FROM poi_raw",
      "UNION ALL",
      "SELECT 'district', COUNT(*) FROM district",
      "UNION ALL",
      "SELECT 'brand_quarter', COUNT(*) FROM brand_quarter;",
    ],
    list: [{ label: "poi_raw", text: n("raw_rows") + " 行" }, { label: "district", text: n("n_district") + " 行" }, { label: "brand_quarter", text: n("quarter_rows") + " 行" }],
    caption: "01_data/sql/02_load.sql",
    notes: "任何一次搬运数据之后都先数行数。这三个数应该和 CSV 的行数减去一行表头相等。少了，多半是某一行里有逗号或换行把格式弄坏了。多了，多半是导了两次。" },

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
    bullets: ["名字里没有品牌名的行", "看它们的 type 是什么", "决定留还是去"],
    caption: "01_data/sql/03_clean.sql 第 2 步",
    notes: "清洗先看，后删。这句查出名字里不含三个品牌名的行，这份数据里有两行。一行是别家的咖啡店，搜瑞幸时被带了回来。另一行是星巴克，店名里的英文少拼了一个字母。前一行要去掉，后一行要留下，所以判断品牌的条件里要把这个错拼也算上。" },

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
    notes: "同样是没有值，在数据里可能写成 NULL，可能是一个空字符串，也可能是几个空格。三种都要算进去。然后分开判断：没有行政区的店没法归到任何一个区，只能去掉。没有商圈的店位置是有的，留下，商圈那一栏标成未标商圈。" },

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
    notes: "原始数据里的店名五花八门，有中文有英文，有的带分店名。要按品牌分组，就需要一列只有三个取值的 brand。CASE WHEN 从上往下判断，哪一条对上就用哪个词。三条都对不上的行 brand 是 NULL，后面一起筛掉。" },

  { t: "table", title: "从 " + n("raw_rows") + " 行洗到 " + n("store_rows") + " 行，每去掉一行都说得出原因",
    header: ["去掉的原因", "条件", "写在哪"],
    rows: [
      ["没有行政区或坐标", "TRIM(…) <> ''", "WHERE"],
      ["不在广州", "cityname LIKE '广州%'", "WHERE"],
      ["同一个 id 出现两次", "GROUP BY id", "GROUP BY"],
      ["品牌对不上", "brand IS NOT NULL", "HAVING"],
    ],
    colW: [3.8, 5.0, 2.6], mono: [1, 2],
    below: ["一共去掉 " + n("dropped_rows") + " 行，原始表 poi_raw 一行没动"],
    notes: "这是整段清洗的账。四个条件各去掉一些行，最后留下的写进 store。原始表没有改，随时可以改条件重新洗一遍。做研究时这张表要写进方法部分，别人才知道你的门店数是怎么来的。" },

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
    list: [{ label: "瑞幸", text: n("by_brand.瑞幸") + " 家" }, { label: "星巴克", text: n("by_brand.星巴克") + " 家" }, { label: "库迪", text: n("by_brand.库迪") + " 家" }],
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
    notes: "门店在 store 表里，人口在 district 表里。JOIN 按区名把两张表的行对起来，于是每个区同时有了门店数和人口，可以相除。两张表的区名必须写得一模一样，一个写天河，一个写天河区，就对不上，那个区会从结果里消失。" },

  { t: "table", title: "门店最多的是" + n("top_district") + "，每万人门店最多的是" + n("densest_district"),
    header: ["比法", "第一名", "数值"],
    rows: [
      ["门店总数", n("top_district"), n("top_district_n") + " 家"],
      ["每万人门店数", n("densest_district"), n("densest_per_10k") + " 家"],
    ],
    colW: [3.6, 3.6, 3.6],
    below: ["换一个分母，排名会变", "用 LEFT JOIN 再查一遍，看有没有哪个区没接上"],
    notes: "同一份数据，两种比法，第一名可能不是同一个区。总数回答哪里店多，每万人回答哪里店密。选哪个分母是研究者的判断，要写明白。下面那句 LEFT JOIN 用来检查有没有哪个区因为名字写法不同被丢掉了。" },

  { t: "table", title: "一张图要一张表，四张图对应四个视图",
    header: ["图", "视图", "列"],
    rows: [
      ["占比", "v_share", "brand, stores"],
      ["结构", "v_structure", "district, brand, stores"],
      ["趋势", "v_trend", "quarter, brand, stores"],
      ["流向", "v_flow", "source, target, value"],
    ],
    colW: [2.4, 3.2, 5.6], mono: [1, 2],
    below: ["视图是一句存起来的查询，store 变了它跟着变"],
    notes: "每种图对数据的形状有要求。占比要一列类别一列数量。结构要两列类别。趋势要有一列时间。流向要来源、去向、数量三列。我们把这四句查询各存成一个视图，后面画图的软件直接读视图。" },

  { t: "shot", img: "wb_04_export", title: "结果网格上方的 Export 把查询结果存成 CSV",
    items: [{ name: "SELECT * FROM v_flow" }, { name: "Export", qual: "结果网格上方" }, { name: "保存位置", qual: "01_data/clean/flow.csv" }],
    caption: "MySQL Workbench",
    notes: "查 v_flow，在结果上方点导出，存成 flow.csv，放进 clean 文件夹。同样的办法把 store 整张表存成 store.csv。待会儿 RAWGraphs 和连不上数据库的 Grasshopper 都用这两个文件。" },

  // ───────────────────────────── 3 Power BI
  { t: "divider", title: "图表", subtitle: "Power BI 直接连数据库",
    notes: "用 Windows 的同学打开 Power BI Desktop。用 Mac 的同学和旁边的同学一起看这 40 分钟，下一段的 RAWGraphs 所有人都能做。" },

  { t: "shot", img: "pbi_01_get_data", title: "获取数据里选 MySQL 数据库",
    items: [{ name: "获取数据" }, { name: "更多", qual: "搜 MySQL" }, { name: "MySQL 数据库" }],
    caption: "Power BI Desktop",
    notes: "主页上点获取数据，在列表里找 MySQL 数据库。第一次连会提示装一个驱动，按提示装好以后重开 Power BI。这个驱动课前已经列在安装清单里。" },

  { t: "shot", img: "pbi_02_connect", title: "服务器填 localhost，数据库填 workshop，用只读账号登录",
    items: [{ name: "服务器", qual: "localhost" }, { name: "数据库", qual: "workshop" }, { name: "数据库凭据", qual: "reader" }],
    caption: "Power BI Desktop",
    notes: "服务器是 localhost，就是这台电脑自己。数据库填 workshop。凭据那一页切到数据库，用户名 reader。这个账号只能读不能改，画图的软件只需要读。" },

  { t: "shot", img: "pbi_03_navigator", title: "导航器里勾三个视图，然后加载",
    items: [{ name: "workshop.v_share" }, { name: "workshop.v_structure" }, { name: "workshop.v_trend" }, { name: "加载" }],
    caption: "Power BI Desktop",
    notes: "导航器列出库里所有的表和视图。勾 v_share、v_structure、v_trend 三个，右边可以预览。点加载。我们不勾 store，因为汇总已经在数据库里做完了。" },

  { t: "shot", img: "pbi_04_layout", title: "Power BI 的窗口分三块：画布，可视化，数据",
    items: [{ name: "画布", qual: "图放在这里" }, { name: "可视化", qual: "选图的类型，放字段" }, { name: "数据", qual: "三个视图和它们的列" }],
    caption: "Power BI Desktop",
    notes: "中间是画布。右边两栏，一栏选图的类型和放字段的格子，一栏是刚才加载的三个视图。做一张图就是三步：点一种图，把列拖进格子，调格式。" },

  { t: "shot", img: "pbi_05_pie", title: "饼图：brand 拖到图例，stores 拖到值",
    items: [{ name: "饼图" }, { name: "图例", qual: "brand" }, { name: "值", qual: "stores" }],
    caption: "v_share",
    notes: "点饼图，从 v_share 里把 brand 拖到图例，stores 拖到值。三个品牌三块。饼图只适合类别很少、想看谁占多大一块的时候用，这里正好三类。" },

  { t: "shot", img: "pbi_06_stacked", title: "堆叠条形图：district 做轴，brand 做图例，看每个区的构成",
    items: [{ name: "堆积条形图" }, { name: "Y 轴", qual: "district" }, { name: "X 轴", qual: "stores" }, { name: "图例", qual: "brand" }],
    caption: "v_structure",
    notes: "换 v_structure。district 放轴上，stores 放数值，brand 放图例。每个区一根条，条里三种颜色。这张图同时回答两个问题：哪个区店多，每个区里三个品牌各占多少。" },

  { t: "shot", img: "pbi_07_line", title: "折线图：quarter 做横轴，三个品牌三条线",
    items: [{ name: "折线图" }, { name: "X 轴", qual: "quarter" }, { name: "Y 轴", qual: "stores" }, { name: "图例", qual: "brand" }],
    caption: "v_trend",
    notes: "趋势用 v_trend。横轴是季度，纵轴是门店数。注意这张图的范围和前两张不一样：前两张是广州，这张是各公司财报里的全国或全球门店数，口径写在 scope 那一列。图的标题里要把口径写出来。" },

  { t: "shot", img: "pbi_08_cross_filter", title: "点饼图里的一块，另外两张图只剩这个品牌",
    items: [{ name: "点瑞幸这一块" }, { name: "条形图只亮瑞幸" }, { name: "折线图只亮瑞幸" }],
    caption: "Power BI Desktop",
    notes: "三张图放在同一页上。点饼图里瑞幸那一块，另外两张图自动只突出瑞幸。再点一次取消。这是 Power BI 和静态图的区别：读图的人可以自己提问。" },

  // ───────────────────────────── 4 RAWGraphs
  { t: "divider", title: "流向", subtitle: "RAWGraphs 做桑基图",
    notes: "这一段所有人都能做，只需要浏览器。数据不上传，只在自己的浏览器里处理。" },

  { t: "shot", img: "raw_01_paste", title: "打开 flow.csv 全选复制，贴进 RAWGraphs 的第一格",
    items: [{ name: "Paste your data" }, { name: "解析结果", qual: "3 列" }],
    caption: "RAWGraphs",
    notes: "用记事本打开 flow.csv，全选，复制，贴到第一步的格子里。下面会显示它认出了三列：source 和 target 是文字，value 是数字。类型认错了可以点列名旁边的图标改。" },

  { t: "shot", img: "raw_02_choose", title: "第二步在图库里选 Sankey Diagram",
    items: [{ name: "Networks" }, { name: "Sankey Diagram" }],
    caption: "RAWGraphs",
    notes: "往下滚到第二步。图库按用途分了类，桑基图在网络那一类里。旁边的冲积图长得像，区别在于冲积图要的是每行一条完整路径的表，待会儿做三层流向时用它。" },

  { t: "shot", img: "raw_03_mapping", title: "三列拖进三个格子：来源，去向，数量",
    items: [{ name: "Source", qual: "source" }, { name: "Target", qual: "target" }, { name: "Size", qual: "value" }],
    caption: "RAWGraphs",
    notes: "第三步是映射。把 source 拖到来源，target 拖到去向，value 拖到大小。图马上出来：左边三个品牌，右边 11 个区，带子的粗细是门店数。这三个格子和刚才 SQL 里起的三个列名一一对应。" },

  { t: "shot", img: "raw_04_export", title: "调好顺序和颜色，导出 SVG 到 Illustrator 里精修",
    items: [{ name: "Customize", qual: "节点顺序，间距，颜色" }, { name: "Export", qual: "SVG" }],
    caption: "RAWGraphs",
    notes: "第四步调样式，节点可以按大小排，颜色可以按来源上。第五步导出。选 SVG，它是矢量的，拿到 Illustrator 里每个带子、每个字都能单独改。RAWGraphs 负责把数据变成形状，排版和标注在设计软件里做。" },

  { t: "shot", img: "raw_05_alluvial", title: "换成 flow3.csv 和冲积图，流向从两层变三层",
    items: [{ name: "Alluvial Diagram" }, { name: "Steps", qual: "brand, district, business_area" }, { name: "Size", qual: "stores" }],
    caption: "RAWGraphs",
    notes: "把数据换成 flow3.csv，图换成冲积图，三列类别按顺序拖进 Steps。现在是品牌到行政区再到商圈三层。商圈很多，图会很密，可以回到 SQL 里加一个条件，只留门店数排前十的商圈。图不好看的时候，多半要回去改查询。" },

  // ───────────────────────────── 5 地图
  { t: "divider", title: "地图", subtitle: "Grasshopper 里的 POI 地图",
    notes: "最后一段把门店落到地图上。打开课上发的 poi_map.gh，这一段大部分时间在拨开关和改输入，不用从零搭。" },

  { t: "table", title: "同一个地点有三套经纬度，高德那一套在广州偏约 625 米",
    header: ["坐标系", "谁在用", "和 WGS-84 差多少"],
    rows: [
      ["WGS-84", "OpenStreetMap，GPS", "基准"],
      ["GCJ-02", "高德，腾讯", "广州塔处约 625 米"],
      ["BD-09", "百度", "在 GCJ-02 上再偏约 923 米"],
    ],
    colW: [2.6, 4.4, 4.6], highlightRow: 1,
    below: ["取数脚本已经把每家店换算好，表里 lng_wgs 和 lng_gcj 两套都留着"],
    notes: "这是做中国地图数据一定会碰到的事。高德返回的经纬度加了一个偏移，在广州大约六百米，方向和大小随地点变化。路网来自 OpenStreetMap，用的是没有偏移的那一套。不换算就叠在一起，店会整体挪开几条街。这两个数是用 01_data/tests/test_coord.py 在广州塔的位置算出来的。" },

  { t: "code", title: "底图来自 OpenStreetMap：主干路四个等级，加上河",
    lines: [
      "way[highway ~ motorway|trunk|primary|secondary]",
      "way[waterway = river]",
      "范围  南 22.95  西 113.15  北 23.25  东 113.50",
    ],
    bullets: ["取回来存成 osm_base.json", "坐标是 WGS-84，不用换算", "图上要写 © OpenStreetMap contributors"],
    caption: "01_data/scripts/fetch_osm.py",
    notes: "底图只要主干路和珠江，够认出广州的形状就行。脚本向 Overpass 接口要这个范围里四个等级的道路和河流，存成一个 JSON 文件。OpenStreetMap 的数据可以自由使用，条件是署名。" },

  { t: "shot", img: "gh_01_overview", title: "poi_map.gh 分五组，从左到右是输入、读数据、底图、门店、分析",
    items: [{ name: "输入", qual: "路径，开关，SQL" }, { name: "读数据", qual: "两个 Python 元件" }, { name: "底图" }, { name: "门店" }, { name: "分析" }],
    caption: "poi_map.gh",
    notes: "在 Rhino 8 里打开 Grasshopper，把 poi_map.gh 拖进画布。五组从左到右。只有第二组是脚本元件，其余都是 Grasshopper 自带的元件，不用装插件。先看第一组，今天主要动的是这里。" },

  { t: "shot", img: "gh_02_inputs", title: "先把两个 File Path 指到自己电脑上的文件",
    items: [{ name: "File Path", qual: "store.csv", path: "Params › Primitive" }, { name: "File Path", qual: "osm_base.json", path: "Params › Primitive" }, { name: "Boolean Toggle", qual: "use_mysql", path: "Params › Input" }],
    caption: "poi_map.gh 第 1 组",
    notes: "在第一个 File Path 上右键，选自己电脑上的 store.csv。第二个指到 osm_base.json。use_mysql 先留在 False，从 CSV 读。两个路径设好，Rhino 视图里应该出现路网和一片点。看不到就在视图里双击鼠标中键缩放到全部。" },

  { t: "pair", title: "use_gcj 拨到 True，门店整体挪开约 600 米，离开了路",
    views: [{ img: "gh_view_wgs", label: "WGS-84" }, { img: "gh_view_gcj", label: "GCJ-02" }],
    lines: ["左边换算过，店落在路边", "右边直接用高德坐标", "拨回 False 再继续"],
    notes: "把 use_gcj 拨到 True。所有的点一起往一个方向挪了一截，不再贴着路。这就是刚才表里说的六百米。拨回 False。以后拿到任何一份中国的地图数据，第一件事是问清楚它是哪一套坐标。" },

  { t: "shot", img: "gh_03_sql", title: "use_mysql 拨到 True，在 Panel 里改一句 SQL，地图只剩天河",
    items: [{ name: "Boolean Toggle", qual: "use_mysql = True", path: "Params › Input" }, { name: "Panel", qual: "SELECT * FROM v_map WHERE district = '天河区'", path: "Params › Input" }, { name: "info", qual: "点数和来源" }],
    caption: "poi_map.gh 第 1、2 组",
    notes: "现在换成直接读数据库。use_mysql 拨到 True，第一次会装一个连接数据库的包，等十几秒。然后在 Panel 里把查询改成只要天河区，地图上别的区的点就消失了。想看什么就改这一句。连不上数据库的同学继续用 CSV，后面的步骤一样。" },

  { t: "shot", img: "gh_04_colour", title: "每个品牌一个分支，三个色块按顺序给三个分支上色",
    items: [{ name: "Circle", qual: "半径 150 m", path: "Curve › Primitive" }, { name: "Boundary Surfaces", path: "Surface › Freeform" }, { name: "Colour Swatch ×3", path: "Params › Input" }, { name: "Custom Preview", path: "Display › Preview" }],
    caption: "poi_map.gh 第 4 组",
    notes: "脚本元件输出的点已经按品牌分成三个分支，brands 输出告诉你顺序。每个点画一个半径 150 米的圆，三个色块合成一个列表，和三个分支一一对应。颜色自己挑，注意三种颜色在灰色路网上都要看得清。" },

  { t: "shot", img: "gh_05_nearest", title: "每家瑞幸连到最近的一家星巴克，线越短颜色越深",
    items: [{ name: "List Item", qual: "取两个分支", path: "Sets › List" }, { name: "Closest Point", path: "Vector › Point" }, { name: "Line", path: "Curve › Primitive" }, { name: "Gradient", path: "Params › Input" }],
    caption: "poi_map.gh 第 5 组",
    notes: "最后做一个分析。取出瑞幸和星巴克两个分支，Closest Point 给每家瑞幸找最近的一家星巴克，连一条线，按长度上色。线短的地方两个品牌挨着开，线长的地方瑞幸独自在那里。这个距离是直线距离，而且本地坐标在离原点 30 公里处有约 11 米的误差，适合看格局，不能当精确测量。" },

  { t: "figure", img: "gh_view_final", title: "Top 视图，平行投影，烘焙到图层后导出 PDF 去排版",
    lines: ["门店 " + n("store_rows") + " 家", "高德开放平台，" + n("fetched_at"), "底图 © OpenStreetMap contributors"],
    notes: "视图切到 Top。把门店和路网分别烘焙到图层，导出 PDF 或者 AI 文件，到排版软件里加标题、图例和来源。来源那一行要写三样：数据来自哪里，哪一天取的，底图的署名。" },

  // ───────────────────────────── 收尾
  { t: "conclusions", title: "四个问题各用一句话回答",
    points: [
      "每一行数据都说得出来源和日期",
      "清洗先看再删，原始表不动",
      "图不对，回去改查询",
      "地图数据先问坐标系",
    ],
    lines: ["文件在 D:\\DataWorkshop\\data-workshop", "课后换一个城市或一组品牌，重做一遍"],
    notes: "回到开头的四个问题。今天做的东西都在这个文件夹里，SQL 文件和 Grasshopper 文件都可以改了重跑。课后的练习是换一个你自己研究里用得上的主题，从取数到地图完整走一遍。这一页留着，有问题现在问。" },

  { t: "references", title: "参考文献",
    refs: [
      "高德开放平台. (n.d.). 搜索 POI 2.0. https://lbs.amap.com/api/webservice/guide/api-advanced/newpoisearch",
      "Mauri, M., Elli, T., Caviglia, G., Uboldi, G., & Azzi, M. (2017). RAWGraphs: A visualisation platform to create open outputs. Proceedings of the 12th Biannual Conference on Italian SIGCHI Chapter. https://doi.org/10.1145/3125571.3125585",
      "OpenStreetMap contributors. (n.d.). OpenStreetMap [Data set]. https://www.openstreetmap.org/copyright",
      "Oracle. (n.d.). MySQL 8 reference manual. https://dev.mysql.com/doc/refman/8.4/en/",
      "Wickham, H. (2014). Tidy data. Journal of Statistical Software, 59(10). https://doi.org/10.18637/jss.v059.i10",
    ],
    notes: "这几条是今天用到的数据和工具的出处。district 和 brand_quarter 两张表的来源网址在表里的 source_url 列，取数以后补到这一页。" },

  { t: "divider", title: "附录", subtitle: "安装，文件，常见报错",
    notes: "后面三页课上不讲。它们给课后自己重做的同学查安装、文件和报错。" },

  { t: "table", title: "附录 A1　课前装四样，Mac 不装 Power BI",
    header: ["软件", "版本", "谁装", "检查装好了没有"],
    rows: [
      ["MySQL Server 和 Workbench", "8.x", "所有人", "Workbench 能连上 localhost"],
      ["Power BI Desktop", "最新", "Windows", "能打开空白报表"],
      ["Rhino", "8", "所有人", "输入 Grasshopper 能打开画布"],
      ["八爪鱼采集器", "最新", "所有人", "能登录"],
    ],
    colW: [3.8, 1.5, 1.9, 4.9],
    below: ["RAWGraphs 是网页，不用装"],
    notes: "课前通知里的安装清单。MySQL 安装时会让你设一个 root 密码，记下来，课上要用。Power BI 连 MySQL 需要的驱动在第一次连接时按提示装。" },

  { t: "table", title: "附录 A2　文件夹里有什么，按用的顺序排",
    header: ["文件", "哪一段用"],
    rows: [
      ["01_data/raw/poi_raw.csv  district.csv  brand_quarter.csv", "取数，导入"],
      ["01_data/sql/01_schema.sql 到 05_user.sql", "数据库"],
      ["01_data/clean/store.csv  flow.csv  flow3.csv", "流向，地图"],
      ["02_powerbi/workshop.pbix", "图表"],
      ["01_data/raw/osm_base.json", "地图"],
      ["04_poi_gh/poi_map.gh", "地图"],
    ],
    colW: [8.6, 3.2], mono: [0], size: 16,
    notes: "所有文件按这个顺序用。raw 是原始数据，只读。clean 是从数据库导出的结果，可以随时重新导。pbix 和 gh 是做好的成品，卡住的时候打开对照。" },

  { t: "table", title: "附录 A3　预计会遇到的五个报错",
    header: ["看到什么", "原因", "怎么办"],
    rows: [
      ["导入后中文是乱码", "编码没选 utf-8", "清空表，重新导入"],
      ["导入的行数少了", "某一行格式坏了", "看 Output 里跳过了哪一行"],
      ["JOIN 以后少了一个区", "两张表区名写法不同", "用 LEFT JOIN 找出来，改 district 表"],
      ["Power BI 连不上", "没装驱动，或 MySQL 没启动", "装驱动，在服务里启动 MySQL"],
      ["Grasshopper 元件变红", "路径不对，或包没装上", "看气泡里的报错，改用 CSV"],
    ],
    colW: [3.6, 3.8, 4.7], size: 16,
    notes: "这五种是预计课上会遇到的情况。遇到报错先读报错的文字，它通常已经说了原因。这张表在 Windows 上实际跑过一遍以后按真实遇到的报错改写。" },
];
