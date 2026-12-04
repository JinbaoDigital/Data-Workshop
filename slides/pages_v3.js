/*
 * pages_v3.js — 第三版课件：把各段样稿按大纲的顺序接成一份。
 *   PAGES=./pages_v3 OUT=数据工作坊_课件_v3.pptx node build_deck.js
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
      rows: [["工具", "dashboard_mac.html", "Metabase 开源版"], ["数据", "store 表导出的数", "MySQL，活的连接"], ["安装", "双击，用浏览器打开", "Java，metabase.jar，localhost:3000"],
             ["连接", "", "localhost，3306，workshop，reader"], ["图", "占比，结构，比值，交叉筛选", "选表或写 SQL，出图"]],
      below: ["Power BI Desktop 只有 Windows 版", "02_powerbi/dashboard_mac.html"],
      notes: "Power BI Desktop 只有 Windows 版。用 Mac 的同学，MySQL 和 Workbench 那一段照常做，到了这一段分两步。课上：打开文件夹里的 02_powerbi/dashboard_mac.html，双击就能用浏览器打开，不用装任何东西。它画的是同样的三张图，点一下可以互相筛选。要说清楚的是，这一页里的数是从 store 表导出来以后放进去的，数据库改了它不会跟着变。课后：想要图真的连着数据库，可以用 Metabase 的开源版。它在 Mac 和 Windows 上都能跑：装好 Java，从 metabase.com 下载 metabase.jar，在终端里运行 java -jar metabase.jar，浏览器打开 localhost:3000，添加数据库时选 MySQL，主机 localhost，端口 3306，库名 workshop，账号用我们建的只读账号 reader。之后选一张表或者写一句 SQL 就能出图，数据库里的数变了，刷新一下图就跟着变，这和 Power BI 连数据库是同一个道理。Tableau Public 是免费的，但它只能读文件，连不了 MySQL。" },
    { t: "shot", img: "mac_dashboard", title: "dashboard_mac.html", caption: "02_powerbi/dashboard_mac.html",
      items: [{ name: "品牌，区", qual: "当前的筛选" }, { name: "占比" }, { name: "结构" }, { name: "比值" }],
      notes: "这一页和 Power BI 里要做的那一页报表是同一个内容：左上是三个品牌的占比，右上是各区的门店数按品牌堆起来，下面是每个区一家星巴克对应几家瑞幸，最下面还有一张表。点饼图里的一块或者上面的品牌按钮，按品牌筛选；点右边或者下面的一根柱子，按区筛选，占比跟着变成这个区的。图上是选了星巴克和天河区以后的样子。再点一次取消。" },
  ];
  const iPb = all.findIndex((q) => (q.title || "").startsWith("获取数据的列表里选 MySQL"));
  if (iPb < 0) throw new Error("找不到 Power BI 的第一页");
  all.splice(iPb, 0, ...mac);
  return require("./wording_v3.js")(all, ctx);   // 页面文字：词和数留在页面上，句子进备注
};
