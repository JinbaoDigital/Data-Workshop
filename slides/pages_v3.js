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
  if (cut3 < 0) throw new Error("找不到分段的位置");
  return [
    ...s03.slice(0, cut3), ...s12, ...s03.slice(cut3), ...s4,
    v2[iDb], ...x.db, ...v2.slice(iDb + 1, iChart),
    v2[iChart], ...x.chart, ...v2.slice(iChart + 1, iMap), ...x.stage,
    v2[iMap], ...x.map, ...v2.slice(iMap + 1, iEnd), ...x.tail,
    ...v2.slice(iEnd, iRef + 1), x.refs,   // 附录（段首和 A1 到 A3 三页）不放进第三版，第二版里还在
  ];
};
