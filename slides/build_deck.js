/*
 * build_deck.js — 读 pages.js，用 lib/academic_deck.js 写出 ../数据工作坊_课件.pptx
 *
 *   cd slides && npm install && node build_deck.js
 *
 * 截图放 assets/shots/<名字>.png；红框放同名 .json：
 *   { "boxes": { "1": [x, y, w, h], "2": [[x, y, w, h], [x, y, w, h]] } }   单位是截图的像素，键是图例的序号
 * 图还没有：放灰色占位框，页面照常生成。有图没有框：只放图和图例。
 * numbers.json 里没有的数字显示成 [键]。两类缺口都写进 deck.log.json 并在结束时打印。
 * lib/academic_deck.js 是从 G-code 课件原样拷来的，不要改它；要加的东西写在这个文件里。
 */
"use strict";
const fs = require("fs");
const path = require("path");
const AD = require("./lib/academic_deck");

const HERE = __dirname;
const SHOTS = path.join(HERE, "assets", "shots");
const CASES = path.join(HERE, "assets", "cases");
const PAGES = process.env.PAGES || "./pages";
const OUT = path.join(HERE, "..", process.env.OUT || "数据工作坊_课件.pptx");

// ---- numbers
const N = fs.existsSync(path.join(HERE, "numbers.json")) ? JSON.parse(fs.readFileSync(path.join(HERE, "numbers.json"), "utf8")) : {};
const missingNumbers = new Set();
function n(key) {
  let v = N;
  for (const k of key.split(".")) v = v == null ? undefined : v[k];
  if (v === undefined || v === null || v === "") { missingNumbers.add(key); return `[${key}]`; }
  return String(v);
}

// ---- shots
const missingShots = [], unboxedShots = [];
function shotPath(name) {
  for (const ext of [".png", ".jpg", ".jpeg"]) {
    const p = path.join(SHOTS, name + ext);
    if (fs.existsSync(p)) return p;
  }
  return null;
}
function shotBoxes(name, count) {
  const p = path.join(SHOTS, name + ".json");
  if (!fs.existsSync(p)) return null;
  const b = (JSON.parse(fs.readFileSync(p, "utf8")).boxes) || {};
  const out = [];
  for (let i = 1; i <= count; i++) {
    const r = b[String(i)];
    if (!r) return null;
    out.push(Array.isArray(r[0]) ? r : [r]);
  }
  return out;
}

const d = AD.createDeck({ title: "数字技术工作坊", subject: "数据工作坊", author: "钟金宝" });
const { G, SIZE } = AD;

function placeholder(s, name, x, y, w, h) {
  s.addShape(d.pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: AD.TOK.code }, line: { color: AD.TOK.rule, width: 0.75 }, objectName: "placeholder " + name });
  d.text(s, x, y + h / 2 - 0.3, w, 0.6, [{ text: "待截图  ", options: {} }, { text: name + ".png", options: { fontFace: AD.MONO } }],
    { size: SIZE.label, color: d.COL.grey, align: "center", valign: "middle", body: false });
}
function legend(s, items) {
  let y = G.top;
  items.forEach((it, i) => {
    d.badge(s, G.textX, y + 0.02, i + 1);
    const runs = it.qual ? [{ text: it.name, options: {} }, { text: "  " + it.qual, options: { color: d.COL.grey } }] : it.name;
    const lines = AD.nLines(it.qual ? `${it.name}  ${it.qual}` : it.name, SIZE.body, G.textW - 0.5);
    const h = lines * d.LS(SIZE.body) / 72;
    d.text(s, G.textX + 0.5, y, G.textW - 0.5, h + 0.04, runs, { size: SIZE.body });
    y += h;
    if (it.path) { d.text(s, G.textX + 0.5, y, G.textW - 0.5, 0.3, it.path, { size: SIZE.label, color: d.COL.grey, body: false }); y += 0.3; }
    y += 0.2;
  });
}

const BG = fs.existsSync(path.join(CASES, "bg.json")) ? JSON.parse(fs.readFileSync(path.join(CASES, "bg.json"), "utf8")) : {};
const draw = {
  cover: (p) => d.cover(p),
  divider: (p) => { d.section(p.title); return d.divider(p); },
  questions: (p) => d.questions(p),
  table: (p) => d.table(p),
  code: (p) => d.codeText(p),
  conclusions: (p) => d.conclusions(p),
  references: (p) => d.references(p),

  shot(p) {
    const img = shotPath(p.img);
    if (!img) {
      missingShots.push(p.img);
      const s = d.content(p.title, p.notes, "shot-placeholder");
      placeholder(s, p.img, G.L + 0.42, G.top, G.figW - 0.42, G.bottom - G.top - 0.42);
      if (p.caption) d.caption(s, G.L + 0.42, G.bottom - 0.34, G.figW, p.caption);
      legend(s, p.items);
      return s;
    }
    const rects = shotBoxes(p.img, p.items.length);
    if (!rects) {
      unboxedShots.push(p.img);
      const s = d.content(p.title, p.notes, "shot-unboxed");
      const sz = AD.pngSize(img), bw = G.figW - 0.42, bh = G.bottom - G.top - 0.42;
      const k = Math.min(bw / sz.w, bh / sz.h);
      s.addImage({ path: img, x: G.L + 0.42 + (bw - sz.w * k) / 2, y: G.top + (bh - sz.h * k) / 2, w: sz.w * k, h: sz.h * k, objectName: p.img });
      if (p.caption) d.caption(s, G.L + 0.42, G.bottom - 0.34, G.figW, p.caption);
      legend(s, p.items);
      return s;
    }
    return d.ghShot({ title: p.title, image: img, caption: p.caption, notes: p.notes, note: p.note,
      items: p.items.map((it, i) => ({ ...it, rects: rects[i] })) });
  },

  pair(p) {
    const imgs = p.views.map((v) => ({ image: shotPath(v.img), label: v.label, name: v.img }));
    if (imgs.every((v) => v.image)) return d.viewPair({ title: p.title, views: imgs, lines: p.lines, notes: p.notes });
    const s = d.content(p.title, p.notes, "pair-placeholder");
    const w = (G.figW - 0.2) / 2, h = 3.6;
    imgs.forEach((v, i) => { if (!v.image) missingShots.push(v.name); placeholder(s, v.name, G.L + i * (w + 0.2), G.top + 0.4, w, h); });
    let y = G.top + 0.4;
    for (const t of p.lines || []) { d.text(s, G.textX, y, G.textW, 0.5, t, { size: SIZE.body }); y += 0.62; }
    return s;
  },

  figure(p) {
    const img = shotPath(p.img);
    if (img) return d.figureText({ title: p.title, image: img, lines: p.lines, notes: p.notes });
    missingShots.push(p.img);
    const s = d.content(p.title, p.notes, "figure-placeholder");
    placeholder(s, p.img, G.L, G.top, G.figW, G.bottom - G.top);
    let y = G.top;
    for (const t of p.lines || []) { d.text(s, G.textX, y, G.textW, 0.5, t, { size: SIZE.body }); y += 0.62; }
    return s;
  },

  // 案例页：《信息化时代》的版式。大图为主，中文标题，英文小字，重点句浅黄底黑框。
  //   { t:"case", title, en, img, wide, lines, key, cite, notes }   img 在 assets/cases/
  case(p) {
    const s = d.content(p.title, p.notes, "case");
    let y = G.top;
    if (p.en) { d.text(s, G.L, G.top - 0.12, G.R - G.L, 0.32, p.en, { size: SIZE.label, color: d.COL.grey, body: false }); y += 0.38; }
    const LH = (t, w, size) => AD.nLines(t, size, w) * Math.round(size * 1.3) / 72;
    const keyBox = (x, yy, w) => {
      const h = LH(p.key, w - 0.4, SIZE.body) + 0.3;
      s.addShape(d.pres.shapes.RECTANGLE, { x, y: yy, w, h, fill: { color: "FFF6CC" }, line: { color: AD.TOK.ink, width: 1 }, objectName: "key" });
      d.text(s, x + 0.2, yy + 0.15, w - 0.4, h - 0.3, p.key, { size: SIZE.body, bold: true });
      return h;
    };
    const img = p.img ? path.join(CASES, p.img) : null;
    if (img && !fs.existsSync(img)) { missingShots.push("cases/" + p.img); }
    const has = img && fs.existsSync(img);
    if (p.wide || !has) {
      const below = (p.lines || []).reduce((a, t) => a + LH(t, G.R - G.L, SIZE.body) + 0.12, 0) + (p.key ? LH(p.key, G.R - G.L - 0.4, SIZE.body) + 0.45 : 0);
      if (has) {
        const sz = AD.pngSize(img), bw = G.R - G.L, bh = G.bottom - y - below - 0.1, k = Math.min(bw / sz.w, bh / sz.h);
        s.addImage({ path: img, x: G.L, y, w: sz.w * k, h: sz.h * k, objectName: p.img }); y += sz.h * k + 0.2;
      } else if (p.img) { placeholder(s, p.img, G.L, y, G.R - G.L, 2.5); y += 2.7; }
      for (const t of p.lines || []) { const h = LH(t, G.R - G.L, p.big ? SIZE.display : SIZE.body); d.text(s, G.L, y, G.R - G.L, h + 0.05, t, { size: p.big ? SIZE.display : SIZE.body }); y += h + (p.big ? 0.3 : 0.12); }
      if (p.key) keyBox(G.L, y + 0.1, G.R - G.L);
    } else {
      const sz = AD.pngSize(img), bw = G.figW, bh = G.bottom - y, k = Math.min(bw / sz.w, bh / sz.h);
      s.addImage({ path: img, x: G.L, y, w: sz.w * k, h: sz.h * k, objectName: p.img });
      let ty = y;
      for (const t of p.lines || []) { const h = LH(t, G.textW, SIZE.body); d.text(s, G.textX, ty, G.textW, h + 0.05, t, { size: SIZE.body }); ty += h + 0.18; }
      if (p.key) keyBox(G.textX, ty + 0.15, G.textW);
    }
    if (p.cite) d.cite(s, p.cite);
    return s;
  },

  // 整页图：图撑满整页，四周不留白边。有出处时底部留一行灰色小字；没有出处时图以外的地方用图的边缘色填。
  //   { t:"plate", img, ref, title, notes }   img 在 assets/cases/；title 只进日志
  plate(p) {
    const img = path.join(CASES, p.img);
    if (!fs.existsSync(img)) { missingShots.push("cases/" + p.img); return d.content(p.title || p.img, p.notes, "plate-missing"); }
    const s = d.plate({ image: img, ref: p.ref ? "   " + p.ref : undefined, notes: p.notes, title: p.title, pad: 0, refH: 0.3 });
    if (!p.ref && BG[p.img]) s.background = { color: BG[p.img] };
    return s;
  },

  // 流程图：三个来源，MySQL，三种输出。原生形状，没有图片。
  pipeline(p) {
    return d.diagram({ title: p.title, notes: p.notes }, (s) => {
      const node = (x, y, w, h, title, sub, strong) => {
        s.addShape(d.pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: strong ? AD.TOK.ink : AD.TOK.white },
          line: { color: strong ? AD.TOK.ink : AD.TOK.rule, width: 1 }, objectName: "node " + title });
        d.text(s, x + 0.18, y + 0.14, w - 0.36, 0.42, title, { size: SIZE.body, bold: true, color: strong ? d.COL.white : d.COL.ink, body: true });
        if (sub) d.text(s, x + 0.18, y + 0.58, w - 0.36, h - 0.66, sub, { size: SIZE.label, color: strong ? d.COL.rule : d.COL.grey, body: false });
      };
      const link = (x1, y1, x2, y2) => s.addShape(d.pres.shapes.LINE, { x: x1, y: Math.min(y1, y2), w: x2 - x1, h: Math.abs(y2 - y1), flipV: y2 < y1,
        line: { color: AD.TOK.grey, width: 1, endArrowType: "triangle" }, objectName: "link" });
      const ys = [1.95, 3.45, 4.95], h = 1.15, wS = 3.2, wM = 2.9, xS = G.L, xM = 5.2, xO = 9.5, wO = G.R - xO;
      const mid = (ys[0] + ys[1] + h) / 2;
      [["高德开放平台", "门店位置  poi_raw"], ["统计年鉴，八爪鱼采集", "各区人口  district"]]
        .forEach(([t, sub], i) => { node(xS, ys[i], wS, h, t, sub); link(xS + wS, ys[i] + h / 2, xM, mid); });
      node(xS, ys[2], wS, h, "OpenStreetMap", "路网和河流  osm_base.json");
      link(xS + wS, ys[2] + h / 2, xO, ys[2] + h / 2);
      node(xM, ys[0], wM, ys[1] + h - ys[0], "MySQL", "导入，清洗，连接，查询\n\n一张干净的门店表\n九个视图", true);
      [["Power BI", "占比，结构，比值"], ["RAWGraphs", "流向"], ["Grasshopper", "点图，热力图"]]
        .forEach(([t, sub], i) => { node(xO, ys[i], wO, h, t, sub); link(xM + wM, mid, xO, ys[i] + h / 2 - (i === 2 ? 0.25 : 0)); });
    });
  },
};

(async () => {
  const pages = require(PAGES)({ n });
  for (const p of pages) {
    if (!draw[p.t]) throw new Error("pages.js 里有不认识的页类型：" + p.t);
    draw[p.t](p);
  }
  await d.save(OUT);
  const report = { slides: d.log.length, missingShots: [...new Set(missingShots)], unboxedShots, missingNumbers: [...missingNumbers].sort() };
  fs.writeFileSync(path.join(HERE, "deck.log.json"), JSON.stringify({ report, slides: d.log }, null, 1));
  console.log(`${d.log.length} 页，写到 ${path.relative(process.cwd(), OUT)}`);
  console.log(`还缺截图 ${report.missingShots.length} 张，有图没有红框 ${unboxedShots.length} 张，numbers.json 里还缺 ${report.missingNumbers.length} 个数`);
  if (process.argv.includes("--list")) console.log(JSON.stringify(report, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
