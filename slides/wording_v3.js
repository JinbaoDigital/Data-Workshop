/*
 * wording_v3.js — 第三版课件的页面文字（2026-12-02 教师定）。
 * 规则：页面上放词和数，句子进备注。标题是一个术语、命令名、软件里的名字或数据的名字。
 *       页面上没有设问、目标、口号、冒号两段式、对同学说的话。
 * 做法：各段的 pages_*.js 保持原样（第二版的课件还要用），这里按原标题的开头逐页对上，再改。
 *       改掉的原文自动接到这一页的备注后面，一个字都留着。
 *   old    原标题的开头，按顺序往后找
 *   title  新标题          sub    分隔页的小字（null 去掉）
 *   below  表下面的小字，默认去掉；KEEP 保留原样
 *   header, rows, cells [[行, 列, 字]], dropCol    表格
 *   bullets, list（只换右边的字）, lines, names {序号: 字}, quals {序号: 字或 null}
 *   drop   这一页不放进第三版      page   整页换掉
 * WORDING_REPORT=1 时把改前改后写到 wording_v3_对照.md
 */
"use strict";
const fs = require("fs"), path = require("path");
const KEEP = Symbol("keep");

const W = [
  { old: "今天下午要回答的四个问题", page: {
      t: "table", title: "内容", header: ["", "内容", "工具"], colW: [3.0, 5.3, 3.8], size: 16,
      rows: [
        ["为什么要可视化", "记录，推理，传达", ""],
        ["数据是什么", "数据集，字段，类型，元数据", ""],
        ["选题与取数", "数据源，接口，采集", "高德开放平台，八爪鱼"],
        ["数据整理", "清理，计算，标准化", "MySQL"],
        ["数据库", "建表，导入，清洗，连接，查询", "MySQL Workbench"],
        ["图表", "占比，结构，比值", "Power BI"],
        ["流向", "桑基图", "RAWGraphs"],
        ["地图", "城市底图，门店点图，热力图", "OpenStreetMap，Grasshopper"],
        ["空间指标", "区位商，最近邻指数，Spacematrix", "MySQL，Python"],
      ] } },
  { old: "这堂课在整门课里的位置", title: "课程位置", header: ["步骤", "内容", "本次工作坊"] },
  { old: "两份数据进 MySQL", title: "流程" },
  { old: "一个下午分五段", drop: true },
  { old: "这份课件有两种页", drop: true },

  // ---- 数据是什么
  { old: "同一个数有两层", title: "数据模型，概念模型",
    rows: [["定义", "形式，存储，运算", "语义"], ["例一", "浮点数 23.5", "气温，摄氏度"], ["例二", "三个浮点数", "空间位置"],
           ["例三", "字符串 B0J02R5S4T", "高德的门店编号"], ["例四", "两个浮点数 113.24，23.11", "经度，纬度，坐标系"]] },
  { old: "数据类型分三种", title: "数据类型", header: ["类型", "例子", "运算", "门店表的列"],
    cells: [[0, 2, "= ≠"], [1, 2, "= ≠ < >"], [2, 2, "= ≠ < > + −"], [3, 2, "= ≠ < > + − × ÷"], [1, 3, "评分的高中低三档"]] },
  { old: "练习：给咖啡门店表", title: "练习" },
  { old: "答案：6 列名义", title: "答案", header: ["列", "类型", "运算"],
    cells: [[0, 2, "相同，不同"], [1, 2, "可相减"], [2, 2, "可相除"], [3, 1, "Q 或 O"], [3, 2, "可排序"]] },
  { old: "元数据：描述数据的数据", title: "元数据", below: ["描述数据的数据"] },
  { old: "咖啡门店表的元数据", title: "门店表的元数据",
    cells: [[4, 1, "GCJ-02（lng_gcj，lat_gcj），WGS-84（lng_wgs，lat_wgs）"], [5, 0, "局限"], [5, 1, "仅高德收录的门店；评分和人均消费有空值"]] },
  { old: "同一份数据的两种形状：宽表", title: "宽表" },
  { old: "同一份数据的两种形状：长表", title: "长表" },
  { old: "整洁数据的三条规则", title: "整洁数据", header: ["规则", "门店表"], below: KEEP,
    cells: [[0, 0, "一个变量，一列"], [1, 0, "一个观测，一行"], [2, 0, "一类观测，一张表"],
            [0, 1, "brand，district"], [1, 1, (n) => `${n("store_rows")} 行`], [2, 1, "store，district"]] },

  // ---- 选题与取数
  { old: "选题与取数", sub: "数据源，接口，采集" },
  { old: "数据源分四类", title: "数据源", header: ["类别", "例子", "获取"],
    cells: [[1, 1, "平台上公开的信息"], [2, 1, "行业数据，客户数据"], [2, 2, "合作；抽样，聚合，脱敏"], [3, 1, "面向特定的群体"]] },
  { old: "权威机构和开放数据去哪里找", title: "权威机构的数据", header: ["来源", "网址", "内容"],
    cells: [[0, 2, "全国，各省；年度，季度，月度"], [1, 2, "广州统计年鉴"], [3, 2, "分主题的全球数据和图表"], [4, 2, "食物摄入表"]] },
  { old: "互联网上的开放数据去哪里找", title: "互联网开放数据", header: ["来源", "网址", "内容"],
    cells: [[0, 2, "地点的名称，类别，坐标"], [1, 2, "路网，水系，建筑轮廓"], [2, 2, "各主题的数据集，附说明"], [3, 2, "分领域的数据集清单"], [4, 2, "数据新闻的原始数据"]] },
  { old: "我们的选题", title: "选题", header: ["问题", "数据", "来源"],
    cells: [[0, 0, "各品牌的门店数"], [1, 0, "各区的门店数"], [2, 0, "每万人门店数"], [3, 0, "空间分布"],
            [0, 1, "品牌"], [1, 1, "区"], [2, 1, "常住人口"], [3, 1, "经纬度，路网"]] },
  { old: "三份数据各有来源", title: "三份数据", header: ["数据", "来源", "获取", "内容"],
    cells: [[0, 3, "门店位置"], [1, 2, "八爪鱼"], [1, 3, "各区人口"], [2, 3, "路网，河流"]] },
  { old: "高德开放平台登录以后", title: "高德开放平台" },
  { old: "给应用添加 Key", title: "Key，Web 服务" },
  { old: "高德一次最多返回 25 条", title: "搜索 POI 2.0",
    bullets: (n) => ["11 区 × 3 品牌，33 组查询", `${n("raw_rows")} 行，按 id 去重`, `取数日期 ${n("fetched_at")}`] },
  { old: "八爪鱼首页的输入框", title: "八爪鱼" },
  { old: "八爪鱼自己认出了表格", title: "自动识别" },
  { old: "右边出现四步流程", title: "采集流程" },
  { old: "运行环境选本地采集", title: "本地采集" },
  { old: "6 秒采完 19 条", title: "采集完成" },
  { old: "导出文件类型选 CSV", title: "导出 CSV" },
  { old: "采回来的表有三处要整理", title: "采集结果", header: ["位置", "现象", "后果"],
    cells: [[0, 2, "列的含义不明"], [1, 2, "全市被重复计入"], [2, 1, "不可见"], [2, 2, "与门店表连接失败"]] },
  { old: "采集一个网页之前先看三件事", drop: true },
  { old: "采集的四条边界", title: "采集的边界", header: ["边界", "本次"],
    rows: [["公开页面", "统计年鉴的网页，无需登录"], ["许可，robots.txt", "政府公开信息；高德开放平台服务协议"],
           ["服务器负载", "一页一次；请求之间有间隔"], ["个人信息", "不取评论，不取用户名"]] },
  { old: "法规里对应的条文", title: "法规", header: ["法规", "施行", "要求"],
    cells: [[0, 2, "自动化采集：评估对网络服务的影响；不得侵入，不得干扰"], [1, 2, "合法依据，最小范围"], [2, 2, "合法，正当"]] },
  { old: "写进作业和论文的数据来源", title: "数据来源", header: ["数据", "来源", "获取", "日期"], cells: [[1, 2, "八爪鱼"]] },

  // ---- 数据整理
  { old: "整理数据是三件事", title: "清理，计算，标准化", header: ["", "目的", "示范", "练习"],
    rows: [["清理", "可用的值", "美国食物摄入表", "人口表"], ["两轮处理", "回答问题的量", "美国食物摄入表", "每万人门店数"],
           ["标准化", "同一尺度", "成绩与学习时间", "门店数，人口，面积"]] },
  { old: "例一  美国食物摄入表", title: "美国食物摄入表", sub: "06_usda_food.sql" },
  { old: "数据直接从美国农业部的网站下载", title: "food_table2.csv",
    bullets: ["ZIP，123 KB", "1372 行，4 列", "Windows-1252 转 UTF-8", "06a_data_usda_food.sql"] },
  { old: "新建一个库 usda_food", title: "CREATE DATABASE，CREATE TABLE",
    bullets: ["库 usda_food", "表 food_table2_raw", "四列，全部文字", "id：原文件的行号"] },
  { old: "打开 06a 执行", title: "导入", quals: { 1: "U+2013" } },
  { old: "先看前 10 行", title: "food_table2_raw", quals: { 1: "地点，年份", 2: "文字" } },
  { old: "数一数：1372 行", title: "COUNT，COUNT DISTINCT" },
  { old: "variable 一列的分隔写法有两种", title: "variable 的两种写法", quals: { 0: "有空格", 1: "没有空格" } },
  { old: "原始表的五处要整理", title: "清理用的函数", header: ["现状", "目标", "函数"],
    cells: [[0, 0, "food_group 三项合一"], [1, 0, "variable 两项合一"], [3, 0, "文字型的数值"], [4, 1, "同一种单位"], [4, 2, "换算系数"]] },
  { old: "清理写成一个视图 food_long", title: "CREATE VIEW food_long",
    bullets: ["food：左括号之前", "unit：括号之内", "population：最后一段", "years：末尾 7 个字符"] },
  { old: "视图 food_long：一列只放一样东西", title: "food_long", quals: { 0: "food_group", 1: "variable", 2: "数字，NULL" } },
  { old: "四种单位：茶匙", title: "四种单位" },
  { old: "第一轮处理：取 2015", title: "第一轮处理",
    bullets: ["WHERE：年份，来源", "GROUP BY：人群", "糖：茶匙 × 4 = 克", "CASE WHEN：三种食物，三列"] },
  { old: "视图 food_2015", title: "food_2015", quals: { 0: "7.74 × 4 = 30.96 克" } },
  { old: "第二轮处理：一句减法", title: "第二轮处理", quals: { 0: "糖 − 脂肪 − 油" } },
  { old: "两轮处理画出来", title: "两轮处理的结果",
    cite: "数据：USDA ERS, Food Consumption, Nutrient Intakes, and Diet Quality, 2015–16" },
  { old: "例二  成绩和学习时间", title: "成绩与学习时间", sub: "07_grades.sql" },
  { old: "新建一个库 class_grades", title: "grades", quals: { 2: "24 行" } },
  { old: "Bill 的成绩是空的", title: "NULL", quals: { 0: "IS NULL" } },
  { old: "COUNT(*) 数行", title: "COUNT(*)，COUNT(列)" },
  { old: "公式分三步", title: "最小最大标准化" },
  { old: "标准化写成 SQL", title: "标准化的查询", bullets: ["OVER ()：全表的最小和最大", "行数不变", "22 行"] },
  { old: "22 行结果", title: "hours_01，grade_01", quals: { 0: "0 到 1" } },
  { old: "标准化以前只看得见成绩", title: "标准化前后", lines: [], cite: null },
  { old: "咖啡数据做同样的三件事", title: "咖啡数据", sub: null },
  { old: "无效数据常见的五种样子", title: "无效数据", header: ["类型", "表现", "处理"],
    cells: [[0, 2, "NULL"], [1, 1, "空"], [1, 2, "NULL"], [2, 1, "不可见"], [2, 2, "TRIM，NULL"], [3, 1, "多行列名"], [3, 2, "保留一行"], [4, 2, "剔除"]] },
  { old: "单位和写法先统一", title: "单位与写法", header: ["情形", "例子", "统一"],
    cells: [[0, 2, "同一种单位，或分图"], [1, 2, "一种，写入列名"], [2, 2, "瑞幸"], [3, 2, "与另一张表一致"]] },
  { old: "咖啡数据：八爪鱼采回来的人口表", title: "人口表" },
  { old: "19 行里有 11 行是区", title: "表头与合计", below: ["列名：district，area_km2，population_10k"] },
  { old: "区名前面有两个不换行空格", title: "不换行空格 U+00A0", lines: [] },
  { old: "空值的三种写法一起数", title: "空值", bullets: ["NULL，空字符串，空格", "TRIM：首尾空格", "商圈为空：475 家"] },
  { old: "CASE WHEN 把一个品牌的几种写法", title: "CASE WHEN", bullets: ["中文，英文，分店名", "Starbuks：1 家", "取值：瑞幸，星巴克，库迪"] },
  { old: "清理的账", title: "清理的结果", header: ["检查", "条件", "剔除"] },
  { old: "两轮处理各有一个目标", title: "两轮处理", header: ["", "目标", "结果", "工具"],
    cells: [[0, 2, "一行一个观测，一列一个变量"], [1, 2, "新增一列"]], below: ["第一轮存成表，第二轮存成视图"] },
  { old: "咖啡数据第一轮", title: "store", below: (n) => [`${n("store_rows")} 行，12 列`] },
  { old: "咖啡数据第二轮", title: "每万人门店数" },
  { old: "换一个分母，排名跟着变", title: "门店数，每万人门店数" },
  { old: "第二轮的第二个量", title: "瑞幸与星巴克的比值" },
  { old: "两种常用的标准化", title: "最小最大，Z 分数",
    cells: [[1, 2, "约 −3 到 3"], [2, 0, "含义"], [2, 1, "区间内的位置"], [2, 2, "距平均值的标准差数"], [3, 0, "用途"], [3, 1, "多列同轴"], [3, 2, "离群值"]] },
  { old: "咖啡数据：三列的大小相差几十倍", title: "门店数，人口，面积" },
  { old: "标准化以后，三列用同一把尺", title: "标准化以后", lines: ["天河：门店数 1，人口 0.51，面积 0.03"] },
  { old: "同一把尺上的两列可以相减", title: "门店减人口", lines: ["蓝：门店高于人口", "橙：门店低于人口", "天河 +0.49，越秀 +0.26", "花都 −0.10，白云 −0.09"] },
  { old: "一个特别大的值会把其余的值压到一边", title: "离群值", lines: ["从化 9.3，标准化后为 1；其余十个区 0 到 0.46"] },
  { old: "咖啡数据照样写", title: "stores_01" },
  { old: "Workbench 里的结果：多了 stores_01", title: "stores_01，pop_01", quals: { 0: "门店数", 1: "人口" } },
  { old: "在 Excel 里写", title: "Excel", bullets: ["B2:B12：11 个区的门店数", "$：锁定行号", "C2 至 C12"] },
  { old: "练习：在这 6 行里做三件事", title: "练习", below: ["一  待剔除的行和字符", "二  三个区的人口密度（人 / 平方公里）", "三  密度的最小最大标准化"] },
  { old: "三件事写进论文", title: "方法部分的写法", header: ["", "方法部分"] },

  // ---- 数据库
  { old: "打开 MySQL Workbench", title: "MySQL Workbench" },
  { old: "名字随便起", title: "Setup New Connection" },
  { old: "Test Connection 通过", title: "Test Connection", quals: { 1: null } },
  { old: "Workbench 的窗口分四块", title: "Workbench 的窗口", quals: { 0: "库，表", 1: "查询", 3: "结果，报错" } },
  { old: "Run 有两种", title: "Run" },
  { old: "SQL 入门", sub: "CREATE，INSERT，SELECT，UPDATE，DELETE，DROP" },
  { old: "SQL 的命令分三类", title: "SQL 的三类命令", dropCol: 3, header: ["类别", "命令", "作用"],
    cells: [[0, 2, "库和表的结构"], [1, 2, "行的增，改，删"], [2, 2, "查询，表不变"]] },
  { old: "练习用的表：8 家真实的门店", title: "shop", below: ["8 行，6 列", "01_data/sql/09a，09b，09c_sql_basics.sql"] },
  { old: "在 Workbench 里一句一句执行", title: "逐句执行", header: ["", "操作"],
    rows: [["1", "File，Open SQL Script，09a_sql_basics.sql"], ["2", "光标置于语句内"], ["3", "Ctrl+Shift+Enter"], ["4", "Output：OK。或 Result 结果页"], ["5", "下一句"]] },
  { old: "第 1 步", title: "CREATE DATABASE，USE", quals: { 0: null } },
  { old: "第 2 步", title: "CREATE TABLE", quals: { 0: null, 1: "空表" } },
  { old: "第 3 步", title: "INSERT" },
  { old: "第 4 步", title: "INSERT，多行", quals: { 0: "七行" } },
  { old: "第 5 步", title: "SELECT *", quals: { 1: "8 行，6 列" } },
  { old: "第 6 步", title: "09b_sql_basics.sql" },
  { old: "第 7 步", title: "SELECT 列名", names: { 1: "8 行，3 列" } },
  { old: "第 8 步", title: "WHERE" },
  { old: "第 9 步", title: "AND" },
  { old: "第 10 步", title: "BETWEEN", quals: { 1: "含两端" } },
  { old: "第 11 步", title: "IN" },
  { old: "第 12 步", title: "LIKE", quals: { 1: "含 广州" } },
  { old: "第 13 步", title: "ORDER BY，LIMIT" },
  { old: "第 14 步", title: "COUNT，AVG，MAX", names: { 1: "1 行" } },
  { old: "第 15 步", title: "GROUP BY" },
  { old: "查询这几步合起来是一句话", title: "SELECT 语句的结构", dropCol: 3, header: ["顺序", "关键词", "内容"],
    cells: [[0, 2, "列，汇总"], [1, 2, "表"], [2, 2, "行的条件"], [3, 2, "分组"], [4, 2, "排序"], [5, 2, "行数"]] },
  { old: "第 16 步", title: "09c_sql_basics.sql" },
  { old: "第 17 步", title: "ALTER TABLE" },
  { old: "第 18 步", title: "UPDATE", quals: { 0: "1 行" } },
  { old: "第 19 步", title: "note 列" },
  { old: "第 20 步", title: "DELETE" },
  { old: "第 21 步", title: "COUNT(*)" },
  { old: "第 22 步", title: "CREATE TABLE … AS SELECT" },
  { old: "第 23 步", title: "DROP TABLE" },
  { old: "三类命令各自的危险程度", title: "命令与风险", header: ["命令", "改动", "恢复", "执行前"],
    rows: [["SELECT", "无", "", ""], ["INSERT", "增加行", "DELETE", "列的顺序"], ["UPDATE", "改写值", "备份", "同一 WHERE 的 SELECT"],
           ["DELETE", "减少行", "备份", "同一 WHERE 的 SELECT"], ["DROP", "整表，整库", "备份", "名字"]],
    below: ["poi_raw 只读，清洗的结果另存 store"] },
  { old: "01_schema.sql 建一个库和四张表", title: "01_schema.sql" },
  { old: "点 SCHEMAS 旁边的刷新", title: "SCHEMAS" },
  { old: "数据用一个写好的脚本装进去", title: "02a_data_poi_raw.sql",
    bullets: (n) => ["02a：门店", "02b：人口", `${n("raw_rows")} 行，约 2 秒`, "Ctrl+Enter"] },
  { old: "装完先数行数", title: "行数核对" },
  { old: "搜关键词会带回不相干的点", title: "NOT LIKE", bullets: ["没有品牌名的行", "保留，或剔除"] },
  { old: "空值有三种写法", title: "空值", bullets: ["NULL，空字符串，空格", "TRIM：首尾空格", "行政区为空：不可用", "商圈为空：可保留"] },
  { old: "CASE WHEN 把同一个品牌的几种写法", title: "CASE WHEN", bullets: ["店名的写法不一", "Starbuks：1 家", "未匹配：NULL"] },
  { old: "从 ", title: "清洗的结果", header: ["检查", "条件", "剔除"] },
  { old: "SQL 今天只用五个动作", title: "五个动作", header: ["动作", "关键词", "例"],
    cells: [[0, 2, "天河区"], [1, 2, "按品牌"], [2, 2, "每组的数量"], [3, 2, "人口表"], [4, 2, "从多到少"]] },
  { old: "分组加汇总", title: "GROUP BY，COUNT" },
  { old: "连接：门店数接上人口", title: "JOIN", bullets: ["ON：区名", "写法不同，连接失败"] },
  { old: "换一个分母，白云区", title: "门店数，每万人门店数" },
  { old: "一张图要一张表", title: "五个视图", below: ["视图：保存下来的查询"] },
  { old: "最后建一个只读账号", title: "只读账号", bullets: ["账号 reader", "密码 workshop", "权限：SELECT，workshop 库"] },

  // ---- 图表
  { old: "图表", sub: "Power BI" },
  { old: "Bertin 的七种视觉变量", title: "视觉变量", header: ["变量", "数据类型", "本次"], below: KEEP,
    cells: [[1, 2, "柱长，桑基图的带宽"], [2, 2, "热力图"], [3, 2, "三个品牌"], [4, 2, ""], [5, 2, ""], [6, 2, ""]] },
  { old: "哪种编码读得最准", title: "图形感知", header: ["精度", "编码", "例子"], below: KEEP },
  { old: "信息组织：五种角色", title: "五种角色", header: ["角色", "常用的图", "本次"], cells: [[1, 2, ""]],
    below: ["舞台：时间，流程，地图，层级", "datavizproject.com"] },
  { old: "获取数据的列表里选 MySQL", title: "获取数据" },
  { old: "看到这句提示", title: "MySQL Connector/NET 8.4.0" },
  { old: "服务器填 localhost", title: "服务器，数据库" },
  { old: "先点左边的数据库", title: "账号 reader" },
  { old: "导航器里勾 store", title: "导航器" },
  { old: "饼图：点饼图图标", title: "饼图", quals: { 1: "图例", 2: "值，计数" } },
  { old: "堆积条形图：勾 district", title: "堆积条形图" },
  { old: "第三张图勾了比值以后是空的", title: "比值图", quals: { 1: "误放" } },
  { old: "把它从图例拖到 X 轴", title: "X 轴，求和", quals: { 0: "来自图例" } },
  { old: "三张图放在一页", title: "占比，结构，比值" },
  { old: "点饼图里星巴克那一块", title: "交叉筛选", lines: ["点选：筛选", "再点一次：取消", "v_ratio：另一张表，不联动"] },

  // ---- 流向
  { old: "流向", sub: "RAWGraphs，桑基图" },
  { old: "桑基图要三列", title: "v_flow6", bullets: ["source，target，value", "3 个品牌 × 7 个去向，21 行", "其他：其余 5 个区", "01_data/clean/flow6.csv"] },
  { old: "贴进 RAWGraphs 第一步", title: "RAWGraphs" },
  { old: "第二步在图库里选 Sankey", title: "Sankey Diagram" },
  { old: "第三步把三列拖进三个格子", title: "Source Node，Target Node，Size" },
  { old: "图马上出来", title: "桑基图", lines: ["默认排序：按大小", "第四步：顺序，颜色，字号", "第五步：导出 SVG"] },

  // ---- 地图
  { old: "地图", sub: "城市底图，门店点图，热力图" },
  { old: "先做一小块城市的底图", title: "城市底图", sub: "OpenStreetMap，香港中环" },
  { old: "OpenStreetMap：志愿者画的开放地图", title: "OpenStreetMap", header: ["", ""],
    rows: [["作者", "全世界的志愿者"], ["许可", "ODbL，署名 © OpenStreetMap contributors"], ["坐标系", "WGS-84"],
           ["获取", "Overpass 接口，免费，无需 key"], ["局限", "各地的详细程度不一"]] },
  { old: "OSM 的数据只有三种元素", title: "node，way，relation，tag", header: ["元素", "定义", "本次"],
    rows: [["node 节点", "点：经度，纬度", "兴趣点 472"], ["way 路径", "有序的点；首尾相同为面", "建筑 1449，道路 3510"],
           ["relation 关系", "way 的组合", "带内院的建筑"], ["tag 标签", "键 = 值", "building = yes，height = 415.8"]],
    below: ["几何：node，way。含义：tag"] },
  { old: "一栋楼在 OSM 里的原始记录", title: "way 25589595",
    bullets: ["国际金融中心二期", "type：way", "id：全球唯一", "geometry：25 个点", "tags：21 个，节选"] },
  { old: "标签就是元数据", title: "标签", header: ["键", "值", "含义", "本次"],
    cells: [[0, 2, "建筑，类型未注明"], [0, 3, "上色"], [1, 3, "体块高度"], [2, 3, "× 3 米，补高度"], [3, 2, "名称"], [3, 3, "核对"],
            [4, 3, ""], [5, 2, "核对日期"], [5, 3, ""]], below: ["wiki.openstreetmap.org"] },
  { old: "取回来先看标签有多全", title: "标签覆盖率", header: ["项目", "栋数", "占比（1449 栋）"],
    cells: [[1, 0, "building = yes"], [3, 0, "仅有层数"], [4, 0, "两者皆无"]], below: ["有高度信息：43%"] },
  { old: "向 Overpass 提问", title: "Overpass QL", list: ["JSON", "带 building 标签的 way", "半径 800 米", "标签，坐标"],
    caption: "fetch_osm_area.py 的第一个查询" },
  { old: "运行脚本：默认就是香港中环", title: "fetch_osm_area.py", bullets: ["服务器探测", "六个查询，约一分钟", "高度覆盖率", "文件名含日期"] },
  { old: "取回来的文件：八项是元数据", title: "文件结构",
    cells: [[0, 2, "范围名称"], [1, 2, "中心经纬度，半径（米）"], [3, 2, "服务器，许可"], [4, 2, "层高；高度来源的栋数"], [5, 2, "数据"]],
    below: ["8 项元数据，5 项数据", "JSON，1.2 MB"] },
  { old: "整理以后，一栋楼是这样一条记录", title: "一栋楼的记录", bullets: ["pts：经度，纬度", "height：数字", "h_src：高度的来源", "kind：building 的值"] },
  { old: "经纬度换成米", title: "经纬度换算成米", header: ["", "算式", "国际金融中心二期的第 1 个点"],
    below: ["原点：中心点。x 向东，y 向北", "1° 纬度 ≈ 111195 米；cos 22.28° = 0.925"] },
  { old: "从一条记录到一个体块", title: "从记录到体块", header: ["", "操作", "字段"],
    cells: [[0, 1, "经纬度换算成米，闭合折线"], [1, 1, "方向：逆时针"], [2, 1, "高度；缺省 12 米"], [3, 1, "拉伸，封顶"], [4, 1, "上色"], [4, 2, "height，kind，距离"]],
    below: ["1449 栋，不到 1 秒"] },
  { old: "建筑的高度有三种来源", title: "高度的三种来源", header: ["来源", "栋数", "高度", "图上"],
    cells: [[0, 2, "height"], [0, 3, "色阶"], [1, 2, "层数 × 3 米"], [1, 3, "色阶"], [2, 2, "12 米"]],
    below: ["国际金融中心二期 415.8 米，中环中心 346 米"] },
  { old: "osm_city.py 放进 Grasshopper", title: "osm_city.py",
    cells: [[0, 2, "数据文件；缺省为 01_data/raw 里最新的一个"], [1, 2, "0 高度，1 类型，2 距离"], [2, 2, "缺省高度；兴趣点的类别"],
            [3, 2, "体块，颜色，轮廓线"], [4, 2, "道路（三级），水，绿地，兴趣点"], [5, 2, "数量，覆盖率，日期，来源"]],
    below: ["Grasshopper，Python 3 元件", "Python 标准库"] },
  { old: "三种上色各回答一个问题", title: "三种上色", header: ["mode", "颜色", "读出", "编码"],
    cells: [[0, 2, "高，矮"], [0, 3, "Q，明度"], [1, 2, "商业，住宅"], [1, 3, "N，色相"], [2, 2, "近，远"], [2, 3, "Q，明度"]] },
  { old: "换一座城市", title: "另一座城市", bullets: ["--lat，--lon", "--radius：上限 1500 米", "--name", "高度覆盖率"] },
  { old: "同一个地点有三套经纬度", title: "三套坐标系", header: ["坐标系", "使用者", "与 WGS-84 的偏差"],
    cells: [[2, 2, "GCJ-02 之上再偏移"]], below: ["store 表：lng_wgs，lng_gcj 两套"] },
  { old: "底图来自 OpenStreetMap", title: "osm_base.json", bullets: ["主干路四级，河流", "WGS-84", "© OpenStreetMap contributors"] },
  { old: "poi_map.gh 里三个脚本元件", title: "poi_map.gh", quals: { 1: "点，颜色", 3: "网格", 4: "路网，河流" } },
  { old: "use_gcj 拨到 True", title: "use_gcj", lines: ["WGS-84：门店在路边", "GCJ-02：偏移约 600 米", "默认 False"] },
  { old: "热力图：门店最密的地方", title: "热力图",
    lines: (n) => [`${n("store_rows")} 家门店`, "深色：密", `高德开放平台，${n("fetched_at")}`, "底图 © OpenStreetMap contributors"] },
  { old: "radius 滑杆决定", title: "radius", lines: ["300 米：点", "1500 米：片", "默认 900 米"] },
  { old: "换品牌不用改代码", title: "sql 面板", bullets: ["双击 sql 面板", "WHERE brand = '星巴克'", "OK"] },
  { old: "只看星巴克", title: "星巴克的热力图", lines: (n) => [`${n("by_brand.星巴克")} 家`, "热区：天河中部"] },

  // ---- 空间指标
  { old: "从论文里借一个公式", title: "空间指标", sub: "区位商，最近邻指数，Spacematrix" },
  { old: "三个公式，三种数据", title: "三个公式", header: ["公式", "出处", "数据", "工具"],
    cells: [[2, 2, "香港中环：轮廓，层数"]] },
  { old: "区位商：这个区里某品牌的占比", title: "区位商 LQ", header: ["", "越秀区，星巴克", "值"],
    below: ["LQ = 区内的品牌占比 ÷ 全市的品牌占比", "LQ > 1：比全市集中"] },
  { old: "写成 SQL：两个占比都用 OVER 算", title: "区位商 LQ 的查询" },
  { old: "集中度 HHI", title: "集中度 HHI", header: ["区", "门店", "HHI", ""],
    cells: [[0, 3, "最集中：瑞幸 28，星巴克 3"]], below: ["HHI = 各品牌占比的平方和", "三个品牌均分 0.333，一个品牌独占 1"] },
  { old: "最近邻指数 R：实测的平均最近邻距离", title: "最近邻指数 R", header: ["量", "算法", "含义"],
    cells: [[0, 1, "到最近的同品牌门店的距离，取平均"], [0, 2, "实际的间距"], [1, 2, "随机分布的间距"], [2, 2, "< 1 聚集，> 1 均匀"]],
    below: ["范围：珠江新城为中心，20 公里见方"] },
  { old: "写成 SQL：表和自己连接", title: "最近邻指数 R 的查询", bullets: ["w：范围内的门店", "a，b：同一张表", "同品牌，不同店", "单位：米"] },
  { old: "结果：星巴克最聚集", title: "最近邻指数 R 的结果", below: ["|z| > 1.96：与随机分布有显著差别", "库迪 −1.6：不显著"] },
  { old: "这个结果的三条限制", title: "最近邻指数 R 的限制", header: ["限制", "本例", "影响"],
    rows: [["范围的选取", "20 公里的方框，含水面和山", "面积偏大，R 偏小"], ["边界效应", "最近邻可能在框外", "R 偏大"], ["重合点", "星巴克 6 家，距离为 0", "R 偏小"]] },
  { old: "Spacematrix：用三个面积算出四个密度指标", title: "Spacematrix",
    cells: [[0, 2, "建筑覆盖的地面"], [1, 2, "建设强度"], [2, 2, "高度"], [3, 2, "单位楼板的空地"]] },
  { old: "三个面积从 OSM 的数据里这样得到", title: "Spacematrix 的三个面积", header: ["量", "算法", "本例"],
    cells: [[0, 1, "划定的范围"], [0, 2, "200 米方格，32 格"], [1, 1, "轮廓面积之和"], [1, 2, "按中心点归格"], [2, 2, "层数：标签；高度 ÷ 3；缺省 4"]],
    below: ["不计：building = roof，38 个"] },
  { old: "香港中环这 1.28 平方公里的四个数", title: "Spacematrix 的结果", header: ["指标", "数值", "含义"],
    cells: [[0, 2, "约三分之一的地面"], [1, 2, "楼板 = 地面 × 3.69"], [2, 2, "约 12 层"], [3, 2, "每平方米楼板，0.18 平方米空地"]],
    below: ["香港中环，1.28 平方公里，32 格合计", "含部分水面和山坡绿地"] },
  { old: "这个结果的三条限制", title: "Spacematrix 的限制", header: ["限制", "本例", "影响"],
    rows: [["层数缺失", "57% 的楼按 4 层计", "占楼地板面积 14%"], ["按中心点归格", "整栋计入一格", "单格的 GSI 偏高或偏低"], ["轮廓重叠", "裙楼与塔楼各一个轮廓", "占地重复计算"]] },
  { old: "借一个公式来用", title: "方法部分", header: ["", "区位商", "最近邻指数", "Spacematrix"] },
  { old: "课后练习，和这门课的三次作业", title: "作业", header: ["作业", "要求", "对应内容"],
    cells: [[0, 1, "数据基本操作；一张数据图表"], [1, 1, "进阶操作，交互开发；一个简单应用"], [2, 2, "选题至地图的全流程"]],
    below: ["课后练习：另一座城市，或另三个品牌"] },
  { old: "四个问题各用一句话回答", title: "小结", points: ["来源与日期", "原始数据只读", "一张图，一张表", "坐标系"],
    lines: ["Data-Workshop", "课后：另一座城市"] },
  { old: "参考文献：案例和概念", title: "参考文献（续）" },
];

// ---- 套用
const strs = (p) => {
  const out = [];
  const add = (v) => { if (Array.isArray(v)) v.forEach(add); else if (v && typeof v === "object") Object.values(v).forEach(add); else if (typeof v === "string" && v.trim()) out.push(v.trim()); };
  for (const k of ["title", "subtitle", "below", "header", "rows", "bullets", "list", "lines", "items", "en", "key", "cite", "caption", "points"]) add(p[k]);
  return out;
};
const cjk = (s) => (s.match(/[一-鿿]/g) || []).length;

module.exports = (pages, ctx) => {
  const n = ctx.n, val = (v) => (typeof v === "function" ? v(n) : v);
  const plan = new Map();
  let k = 0;
  for (const e of W) {
    let i = k;
    while (i < pages.length && !(pages[i].t !== "plate" && (pages[i].title || "").startsWith(e.old))) i++;
    if (i >= pages.length) throw new Error("wording_v3：找不到原标题 " + e.old);
    plan.set(i, e); k = i + 1;
  }
  const out = [], report = [];
  pages.forEach((p, i) => {
    const e = plan.get(i);
    if (!e) { out.push(p); if (!["plate", "cover", "references"].includes(p.t)) report.push({ old: p.title, now: p.title, same: true }); return; }
    if (e.drop) { report.push({ old: p.title, now: "（不放进第三版）" }); return; }
    let q;
    if (e.page) q = { ...e.page, notes: p.notes };
    else {
      q = { ...p };
      if (e.title) q.title = val(e.title);
      if ("sub" in e) { if (e.sub === null) delete q.subtitle; else q.subtitle = e.sub; }
      if (q.t === "table") {
        if (e.below === KEEP) { /* 原样 */ } else if (e.below) q.below = val(e.below); else delete q.below;
        if (e.rows) q.rows = e.rows; else q.rows = q.rows.map((r) => r.slice());
        for (const [r, c, t] of e.cells || []) q.rows[r][c] = val(t);
        if (e.header) q.header = e.header;
        if (e.dropCol !== undefined) {
          const c = e.dropCol, w = q.colW[c];
          q.rows = q.rows.map((r) => r.filter((_, j) => j !== c));
          if (!e.header) q.header = q.header.filter((_, j) => j !== c);
          q.colW = q.colW.filter((_, j) => j !== c); q.colW[q.colW.length - 1] += w;
        }
        if (q.header.length !== q.colW.length || q.rows.some((r) => r.length !== q.colW.length)) throw new Error("wording_v3：列数对不上 " + e.old);
      }
      if (e.bullets) q.bullets = val(e.bullets);
      if (e.list) q.list = q.list.map((it, j) => ({ ...it, text: e.list[j] }));
      if (e.lines) q.lines = val(e.lines);
      if (e.points) q.points = e.points;
      if (e.caption) q.caption = e.caption;
      if (e.names || e.quals) q.items = q.items.map((it, j) => {
        const o = { ...it };
        if (e.names && j in e.names) o.name = e.names[j];
        if (e.quals && j in e.quals) { if (e.quals[j] === null) delete o.qual; else o.qual = e.quals[j]; }
        return o;
      });
      if (q.t === "case") { delete q.en; delete q.key; if ("cite" in e) { if (e.cite === null) delete q.cite; else q.cite = e.cite; } }
    }
    const now = new Set(strs(q));
    const gone = strs(p).filter((s) => !now.has(s) && s !== p.title && cjk(s) >= 5);
    const head = p.title !== q.title && !(p.notes || "").includes(p.title) ? p.title + "。" : "";
    q.notes = head + (p.notes || "") + (gone.length ? "页面上原来的说明：" + [...new Set(gone)].join("；") + "。" : "");
    out.push(q);
    report.push({ old: p.title, now: q.title + (q.subtitle && q.subtitle !== p.subtitle ? "（" + q.subtitle + "）" : ""), gone });
  });
  if (process.env.WORDING_REPORT) {
    const esc = (s) => String(s).replace(/\|/g, "｜");
    const md = ["# 第三版课件：页面文字改前改后", "", "页面上去掉的句子都接在这一页的备注后面。整页图只有一行出处，没有改。", "",
      "| 原标题 | 现在 | 移到备注的文字 |", "|---|---|---|",
      ...report.map((r) => `| ${esc(r.old)} | ${r.same ? "（没有改）" : esc(r.now)} | ${esc((r.gone || []).join("；"))} |`)];
    fs.writeFileSync(path.join(__dirname, "wording_v3_对照.md"), md.join("\n") + "\n");
  }
  return out;
};
