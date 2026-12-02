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
  const all = [
    ...trim(s03.slice(0, cut3)), ...trim(s12), ...trim(s03.slice(cut3)), ...s4,
    v2[iDb], ...trim(x.db), ...v2.slice(iDb + 1, iRun + 1), ...x.sqlb, ...v2.slice(iRun + 1, iChart),
    v2[iChart], ...trim(x.chart), ...v2.slice(iChart + 1, iMap), ...trim(x.stage),
    v2[iMap], ...trim(x.map, true), ...x.hk, ...v2.slice(iMap + 1, iEnd), ...x.paper, ...trim(x.tail),
    ...v2.slice(iEnd, iRef + 1), x.refs,   // 附录不放进第三版，第二版里还在
  ];
  return require("./wording_v3.js")(all, ctx);   // 页面文字：词和数留在页面上，句子进备注
};
