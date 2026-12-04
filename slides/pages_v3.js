/*
 * pages_v3.js — 第三版课件：把各段样稿按大纲的顺序接成一份。
 *   PAGES=./pages_v3 OUT=数据工作坊_课件.pptx node build_deck.js
 * 0 开场，1 为什么要可视化，2 数据是什么，3 选题与取数，4 数据整理，之后是第二版从 数据库 起的全部操作页。
 * 第 5 到 8 段的案例页在 pages_s58.js，按组插到操作页前后。第二版的 数据工作坊_课件.pptx 保持原样。
 */
"use strict";
module.exports = (ctx) => {
  const s03 = require("./pages_s03.js")(ctx), s12 = require("./pages_s12.js")(ctx), s4 = require("./pages_s4.js")(ctx), v2 = require("./pages.js")(ctx);
  const x = require("./pages_s58.js")(ctx);
  const cut3 = s03.findIndex((p) => p.t === "divider" && p.title === "选题与取数");
  const at = (t, title) => { const i = v2.findIndex((p) => p.t === t && (!title || p.title === title)); if (i < 0) throw new Error("找不到：" + (title || t)); return i; };
  const iDb = at("divider", "数据库"), iChart = at("divider", "图表"), iMap = at("divider", "地图"), iEnd = at("conclusions"), iRef = at("references");
  const iRun = v2.findIndex((p) => (p.title || "").startsWith("Run 有两种")); if (iRun < 0) throw new Error("找不到 Run 有两种 那一页");
  if (cut3 < 0) throw new Error("找不到分段的位置");
  // 2026-12-02 教师定：咖啡数据的清理、计算、标准化放到数据进了 MySQL 之后。第 4 段只留两个示范。
  // 和第二版重复的五页（空值，CASE WHEN，清理的账，每万人门店数的查询，换一个分母）用第二版的，第 4 段那几页不放。
  const cut4 = s4.findIndex((p) => p.t === "divider" && p.title.startsWith("咖啡数据"));
  const i4 = (t) => { const i = s4.findIndex((p, j) => j > cut4 && (p.title || "").startsWith(t)); if (i < 0) throw new Error("第 4 段找不到：" + t); return i; };
  const c4 = (a, b) => s4.slice(i4(a), i4(b) + 1);
  const iv = (t) => { const i = v2.findIndex((p) => (p.title || "").startsWith(t)); if (i < 0) throw new Error("第二版找不到：" + t); return i; };
  const iLook = iv("搜关键词"), iFive = iv("SQL 今天只用五个动作"), iViews = iv("一张图要一张表");
  // 2026-12-02 教师定：案例只留和操作直接有关的十几页，其余不放进合并稿（各段的 pages_s*.js 里还在）
  const KEEP = new Set(["full_14.jpg", "full_15.jpg", "s1_datasaurus.png", "full_25.jpg", "full_26.jpg", "full_27.jpg",
    "full_56.jpg", "full_47.jpg", "full_48.jpg", "full_66.jpg", "full_61.jpg", "full_75.jpg", "w_057.jpg", "full_29.jpg"]);
  const DROP = ["创建可视化的九个理由", "这些理由归成三个目的", "一个题目值得做的三个特征"];
  const seen = new Set();
  const trim = (list, keepSnow) => list.filter((p) => {
    if (DROP.includes(p.title)) return false;
    if (p.t !== "plate") return true;
    if (!KEEP.has(p.img) || (p.img === "full_29.jpg" && !keepSnow) || seen.has(p.img)) return false;
    seen.add(p.img); return true;
  });
  // 第二版的 poi_map.gh 几页（脚本元件做的点图和热力图）不放进第三版，换成 pages_s58.js 里的 gzA，gzB（广州天河，原生元件）
  const all = [
    ...trim(s03.slice(0, cut3)), ...trim(s12), ...trim(s03.slice(cut3)), ...s4.slice(0, cut4),
    v2[iDb], ...trim(x.db), ...v2.slice(iDb + 1, iRun + 1), ...x.sqlb,
    ...v2.slice(iRun + 1, iLook), ...c4("无效数据", "区名前面"), ...v2.slice(iLook, iFive), ...c4("两轮处理各有", "咖啡数据第一轮"),
    ...v2.slice(iFive, iViews), ...c4("第二轮的第二个量", "三件事写进论文"), ...v2.slice(iViews, iChart),
    v2[iChart], ...trim(x.chart), ...v2.slice(iChart + 1, iMap), ...trim(x.stage),
    v2[iMap], ...trim(x.map, true), ...x.hk, ...x.gzA, v2[iv("同一个地点有三套经纬度")], ...x.gzB, ...x.paper, ...trim(x.tail),
    ...v2.slice(iEnd, iRef + 1), x.refs,   // 附录不放进第三版，第二版里还在
  ];
  // 2026-12-04 教师定：Power BI Desktop 只有 Windows 版，给用 Mac 的同学加两页，放在 Power BI 的操作页前面。
  const mac = [
    { t: "table", title: "Mac", header: ["", "课上", "课后"], colW: [2.2, 4.6, 5.3], size: 16,
      rows: [["工具", "RAWGraphs，dashboard_mac.html", "Metabase 开源版"], ["数据", "store 表导出的数", "MySQL，活的连接"], ["安装", "双击，用浏览器打开", "Java，metabase.jar，localhost:3000"],
             ["连接", "", "localhost，3306，workshop，reader"], ["图", "占比，结构，比值，交叉筛选", "选表或写 SQL，出图"]],
      below: ["Power BI Desktop 只有 Windows 版", "02_powerbi/dashboard_mac.html"],
      notes: "Power BI Desktop 只有 Windows 版。用 Mac 的同学，MySQL 和 Workbench 那一段照常做，到了这一段分两步。课上：打开文件夹里的 02_powerbi/dashboard_mac.html，双击就能用浏览器打开，不用装任何东西。它画的是同样的三张图，点一下可以互相筛选。想自己动手画，用后面的 RAWGraphs，它在浏览器里运行，三张图都能画。要说清楚的是，这一页里的数是从 store 表导出来以后放进去的，数据库改了它不会跟着变。课后：想要图真的连着数据库，可以用 Metabase 的开源版。它在 Mac 和 Windows 上都能跑：装好 Java，从 metabase.com 下载 metabase.jar，在终端里运行 java -jar metabase.jar，浏览器打开 localhost:3000，添加数据库时选 MySQL，主机 localhost，端口 3306，库名 workshop，账号用我们建的只读账号 reader。之后选一张表或者写一句 SQL 就能出图，数据库里的数变了，刷新一下图就跟着变，这和 Power BI 连数据库是同一个道理。Tableau Public 是免费的，但它只能读文件，连不了 MySQL。" },
    { t: "shot", img: "mac_dashboard", title: "dashboard_mac.html", caption: "02_powerbi/dashboard_mac.html",
      items: [{ name: "品牌，区", qual: "当前的筛选" }, { name: "占比" }, { name: "结构" }, { name: "比值" }],
      notes: "这一页和 Power BI 里要做的那一页报表是同一个内容：左上是三个品牌的占比，右上是各区的门店数按品牌堆起来，下面是每个区一家星巴克对应几家瑞幸，最下面还有一张表。点饼图里的一块或者上面的品牌按钮，按品牌筛选；点右边或者下面的一根柱子，按区筛选，占比跟着变成这个区的。图上是选了星巴克和天河区以后的样子。再点一次取消。" },
  ];
  // 2026-12-04 教师定：讲八爪鱼之前，先讲 HTML，JavaScript，JSON 各是什么，采集一般怎么做。
  const web = [
    { t: "table", title: "HTML，JavaScript，JSON", header: ["", "是什么", "例子", "采集时"], colW: [2.2, 3.1, 4.3, 2.5], mono: [2], size: 16,
      rows: [["HTML", "网页的结构", "<td>天河区</td>", "读标签"], ["JavaScript", "网页里的程序", "fetch(\"/api/list\")", "等它运行完"], ["JSON", "数据的格式", "{\"name\": \"天河区\"}", "读键和值"]],
      notes: "采集网页上的数据之前，先认识三样东西。HTML 是网页的结构：一个网页的源代码是一层一层的标签，标题、段落、表格、链接各有各的标签，浏览器照着它把页面画出来。JavaScript 是写在网页里的程序：页面打开以后它才运行，可以再向服务器要数据，把内容填进页面，所以有些数据在最初的 HTML 里是没有的。JSON 是一种数据的格式：用大括号、键和值把数据写成文字，程序和程序之间传数据大多用它，接口返回的基本都是 JSON。三样东西对应三种取数的办法：读标签，等程序运行完再读，直接读键和值。" },
    { t: "code", title: "HTML", caption: "tjj.gz.gov.cn，广州统计年鉴 2024，表 1-2 的源代码，节选，样式省略",
      lines: ["<table>", "  <tr>", "    <td>&nbsp;&nbsp;天河区</td>", "    <td>&nbsp;&nbsp;Tianhe</td>", "    <td>96.33</td>", "    <td>223.80</td>", "    <td>109.36</td>", "    <td>23233</td>", "    <td>11353</td>", "  </tr>", "  …", "</table>"],
      highlight: [2, 5], bullets: ["table：表格", "tr：一行", "td：一格", "&nbsp;：不换行空格"],
      notes: "这是统计年鉴那一页表格的源代码，节选了天河区这一行，每一格里很长的样式省掉了。在浏览器里点右键选 查看网页源代码，或者按 F12，看到的就是这个。table 是一张表，tr 是一行，td 是一格。一行里依次是区名，英文名，面积，年末常住人口，户籍人口，两个人口密度。采集工具做的事，就是顺着这些标签把每一格的字取出来。注意第一格：区名前面有两个 &nbsp;，这是不换行空格，页面上用它来缩进。它会跟着区名一起被采下来，眼睛看不见，后面清理数据的时候要处理，就是这里来的。" },
    { t: "code", title: "JSON", caption: "高德开放平台，搜索 POI 2.0 的返回，节选",
      lines: ["{", "  \"status\": \"1\",", "  \"count\": \"25\",", "  \"pois\": [", "    {", "      \"id\": \"B0J02R5S4T\",", "      \"name\": \"瑞幸咖啡(广州沙面店)\",", "      \"adname\": \"荔湾区\",", "      \"location\": \"113.243277,23.108017\"", "    },", "    …", "  ]", "}"],
      highlight: [6, 8], bullets: ["{ }：一个对象", "[ ]：一个列表", "\"键\": 值", "pois：25 家店"],
      notes: "这是高德的接口返回的内容，节选。大括号里是一个对象，由一对一对的键和值组成；方括号里是一个列表。最外层有 status，count 和 pois 三个键，pois 的值是一个列表，里面每个对象是一家店，有编号，名字，所在的区，经纬度。JSON 已经是整理好的数据，不用再从页面里找，读键和值就行。OpenStreetMap 的标签，Grasshopper 里脚本读的文件，也都是这一类键和值的结构。" },
    { t: "table", title: "数据在哪里", header: ["位置", "怎么看出来", "取法", "本次"], colW: [3.0, 3.6, 3.3, 2.2], size: 16,
      rows: [["HTML 里", "查看网页源代码，能搜到", "读标签", "统计年鉴"], ["JavaScript 后加载", "源代码里搜不到，F12 的 Network 里有请求", "浏览器渲染后再读，或直接请求那个接口", ""], ["开放接口", "平台的开发文档", "带 Key 请求，得到 JSON", "高德"]],
      below: ["F12：开发者工具。Elements 看结构，Network 看请求"],
      notes: "动手采集之前先判断数据在哪里，办法是在浏览器里看。第一种，数据直接写在 HTML 里：点右键查看网页源代码，搜页面上的一个数，搜得到，就是这一种。统计年鉴那张表是这一种，最好采。第二种，数据是 JavaScript 后来加载的：源代码里搜不到那个数，按 F12 打开开发者工具，在 Network 一栏里刷新页面，能看到页面又发出去的请求，数据在那些请求的返回里，通常是 JSON。这种情况要么让一个真的浏览器把页面运行完再读，八爪鱼内置了浏览器，就是这么做的；要么直接去请求那个接口。第三种，平台本来就提供开放接口，有文档，申请一个 Key 就能用，高德是这一种，最规范。能用开放接口的时候优先用接口。" },
    { t: "table", title: "一次采集的过程", header: ["", "步骤", "八爪鱼", "高德脚本"], colW: [0.8, 3.2, 3.9, 4.2], size: 16,
      rows: [["1", "请求：一个网址", "输入网址，打开网页", "接口地址，Key，关键词，区"], ["2", "响应：HTML 或 JSON", "内置浏览器显示页面", "一页 JSON，最多 25 条"], ["3", "解析：定位到数据", "自动识别表格", "读 pois 里的键"], ["4", "循环：下一页，下一项", "循环列表，翻页", "11 区 × 3 品牌，逐页"], ["5", "保存：一张表", "导出 CSV", "poi_raw.csv"]],
      notes: "不管用什么工具，一次采集都是这五步。请求：向一个网址要内容。响应：服务器返回 HTML 或者 JSON。解析：在返回的内容里定位到要的数据，HTML 靠标签，JSON 靠键。循环：一页不够就翻页，一个关键词不够就换下一个。保存：存成一张表。中间一列是八爪鱼里对应的操作，接下来几页就按这个顺序做；右边一列是取门店的那个 Python 脚本做的事。八爪鱼把这五步做成了点鼠标的界面，脚本是把这五步写成代码，道理是同一个。采集的边界在前面讲过：只取公开的页面，看许可，请求要慢，不取个人信息。" },
  ];
  const iBz = all.findIndex((q) => (q.title || "").startsWith("八爪鱼首页的输入框"));
  if (iBz < 0) throw new Error("找不到八爪鱼的第一页");
  all.splice(iBz, 0, ...web);
  // 2026-12-04 教师定：RAWGraphs 也画前面三张图（占比，结构，比值），Mac 和 Windows 都能用。放在桑基图后面。
  const rawg = [
    { t: "code", title: "wide.csv", caption: "03_rawgraphs/wide.csv",
      lines: ["district,瑞幸,星巴克,库迪,瑞幸除以星巴克", "天河区,234,80,97,2.9", "白云区,233,44,100,5.3", "番禺区,187,47,91,4.0", "海珠区,144,50,55,2.9", "… 共 11 行"],
      bullets: ["一个区一行", "三个品牌三列", "一列比值", "贴进 1. Load your data"],
      notes: "前面在 Power BI 里做的三张图，RAWGraphs 也能画，而且它在浏览器里运行，Mac 和 Windows 都能用。先准备一张宽表：一个区一行，三个品牌各一列，再加一列瑞幸除以星巴克。这张表就是 v_structure 换了个形状，再接上 v_ratio 的比值，文件夹里有现成的 wide.csv。打开 app.rawgraphs.io，把它的内容贴进第一步的框里。三张图都用这一张表，只是第二步选的图和第三步拖的列不一样。" },
    { t: "shot", img: "raw_stack", title: "Stacked bar chart", caption: "app.rawgraphs.io",
      items: [{ name: "X Axis", qual: "district" }, { name: "Size", qual: "瑞幸，星巴克，库迪" }],
      notes: "结构图。第二步选 Stacked bar chart。第三步把 district 拖到 X Axis，把瑞幸，星巴克，库迪三列依次拖到 Size，三列就叠成一根柱子。第四步左边把 Show legend 打开，图例才会出来。柱子的先后顺序、颜色、宽度都在第四步的 CHART 和 COLORS 里调。" },
    { t: "shot", img: "raw_pie", title: "Pie chart", caption: "app.rawgraphs.io",
      items: [{ name: "Arcs", qual: "瑞幸，星巴克，库迪" }, { name: "Series", qual: "district" }],
      notes: "占比图。第二步选 Pie chart。把三个品牌拖到 Arcs，每一列是饼里的一块；把 district 拖到 Series，每个区画一个饼，饼的大小是这个区的门店总数。这样一张图里同时看到各区的规模和品牌的占比。只想要全市一个饼，就把三列各自加起来，贴一张只有一行的表。" },
    { t: "shot", img: "raw_bar", title: "Bar chart", caption: "app.rawgraphs.io",
      items: [{ name: "Bars", qual: "district" }, { name: "Size", qual: "瑞幸除以星巴克" }],
      notes: "比值图。第二步选 Bar chart。district 拖到 Bars，瑞幸除以星巴克 那一列拖到 Size。比值是先在 SQL 里算好的，RAWGraphs 只负责画。它和 Power BI 的区别在这里：Power BI 连着数据库，数据变了图跟着变；RAWGraphs 画的是贴进去的那一份数据，数据变了要重新贴。它的长处是图的种类多，导出的是矢量图。" },
    { t: "shot", img: "raw_05_export", title: "5. Export", caption: "app.rawgraphs.io",
      items: [{ name: ".svg", qual: "也可以选 .png" }, { name: "Download" }],
      notes: "每张图做完都到第五步导出。格式选 .svg，点 Download。SVG 是矢量图，可以在 Illustrator 或 Figma 里打开，继续改字体、颜色和排版，放大也不会糊；直接要位图就选 .png。左边的框是文件名。" },
  ];
  const iRg = all.findIndex((q) => (q.title || "").startsWith("图马上出来"));
  if (iRg < 0) throw new Error("找不到桑基图那一页");
  all.splice(iRg + 1, 0, ...rawg);
  const iPb = all.findIndex((q) => (q.title || "").startsWith("获取数据的列表里选 MySQL"));
  if (iPb < 0) throw new Error("找不到 Power BI 的第一页");
  all.splice(iPb, 0, ...mac);
  const out = require("./wording_v3.js")(all, ctx);
  // TEACH=1：讲课用的版本。页面一样，备注改成一句一行，去掉 页面上原来的说明 那一段，演示者视图里一眼能扫完。
  if (process.env.TEACH) {
    let sec = "";
    for (const q of out) {
      if (q.t === "divider") sec = q.title;
      if (!q.notes) continue;
      const body = q.notes.split("页面上原来的说明：")[0];
      const lines = body.split("。").map((s) => s.trim()).filter(Boolean);
      q.notes = (sec && q.t !== "divider" ? "【" + sec + "】\n" : "") + lines.map((s) => "· " + s).join("\n");
    }
  }
  return out;   // 页面文字：词和数留在页面上，句子进备注
};
