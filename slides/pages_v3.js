/*
 * pages_v3.js — 第三版课件：把各段样稿按大纲的顺序接成一份。
 *   PAGES=./pages_v3 OUT=数据工作坊_课件_v3.pptx node build_deck.js
 * 0 开场，1 为什么要可视化，2 数据是什么，3 选题与取数，4 数据整理，之后是第二版从 数据库 起的全部操作页。
 * 第 5 到 8 段的案例页还没有加（见 OUTLINE_v3.md）。第二版的 数据工作坊_课件.pptx 保持原样。
 */
"use strict";
module.exports = (ctx) => {
  const s03 = require("./pages_s03.js")(ctx), s12 = require("./pages_s12.js")(ctx), s4 = require("./pages_s4.js")(ctx), v2 = require("./pages.js")(ctx);
  const cut3 = s03.findIndex((p) => p.t === "divider" && p.title === "选题与取数");
  const cutDb = v2.findIndex((p) => p.t === "divider" && p.title === "数据库");
  if (cut3 < 0 || cutDb < 0) throw new Error("找不到分段的位置");
  return [...s03.slice(0, cut3), ...s12, ...s03.slice(cut3), ...s4, ...v2.slice(cutDb)];
};
