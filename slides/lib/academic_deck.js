/*
 * academic_deck.js — shared template for the Grasshopper → G-code course decks (第零、第一、第二部分).
 *
 * Built on pptxgenjs as a structured deck (theme, three layouts, sections, speaker notes) following
 * the academic-pptx rules agreed with the teacher: action titles, figure left / interpretation right,
 * one exhibit per slide, ≤ ~40 words of body text, explanations in the speaker notes.
 * No breadcrumb bar, page numbers, progress bars, eyebrow labels, title underlines or colour bars.
 *
 * Colours (theme slots in brackets): ink 1C1C1C (dk1), grey 6B6B6B (dk2), red E2352B (accent1),
 * white background (lt1), code fill F2F2F2 (lt2), hairline BFBFBF (accent2).
 * Red is reserved for the numbered callout boxes, their badges and highlighted G-code lines;
 * red curves come from the Rhino viewport images themselves.
 * Fonts: Microsoft YaHei everywhere (theme major/minor, incl. East Asian slot); Consolas for code.
 * Sizes: title 28 pt bold, body 20 pt, callout labels and menu paths 16 pt grey, citations 12 pt grey.
 * Canvas: LAYOUT_WIDE 13.333 × 7.5 in. Content titles all sit at the same place (layout "CONTENT").
 *
 * API — all positions in inches, image boxes in source-image pixels:
 *   const AD = require("./academic_deck");
 *   const d = AD.createDeck({ title, subject, author });
 *   d.section("画曲线")                         start a PowerPoint section (no slide is added)
 *   d.cover({ title, subtitle, image, notes })
 *   d.divider({ title, subtitle, notes })      dark section slide
 *   d.questions({ title, items, notes })       the lesson's questions, numbered
 *   d.figureText({ title, image, lines, cite, notes })            one picture left, short lines right
 *   d.viewPair({ title, views:[{image,label}], lines, cite, notes }) one or two Rhino viewports left
 *        (label is drawn white inside the image's top-left, like Rhino's own viewport title)
 *   d.ghShot({ title, image, items, caption, note, figNote, notes, pad, avoid, area, align })
 *        items: [{ rects:[[x,y,w,h],…], extra:[[x,y,w,h],…], name, qual, path, side }]  item i gets badge i+1;
 *        rects are unioned into one red box, extra rects get a red box without a badge.
 *        name = component name as Grasshopper shows it, qual = optional setting shown grey after it
 *        ("N = 36"), path = "Tab › Panel" (grey, 16 pt). caption = the .gh file name under the shot,
 *        note = one optional 20 pt line under the legend; figNote = one under the screenshot.
 *        pad = box padding in image px; avoid = px rects of every component (soft), avoidStrong = px
 *        rects of the Bifocals name labels and group title tags (hard); side = preferred badge side.
 *        Each badge is placed by least overlap, then least ambiguity, then distance (see annotate). area/align override the figure placement;
 *        the returned slide has s._fig = {x, y, w, h, k} for adding insets.
 *   d.video({ title, mp4, poster, notes })       title + video only; poster frame shown before play
 *   d.table({ title, header, rows, colW, mono, highlightRow, boldRow, size, below, cite, notes })
 *   d.codeText({ title, lines, highlight, caption, image, list, bullets, notes, codeSize, codeW })
 *        code block (Consolas, lines in `highlight` red) left; list = [{label, text}] or bullets = [str]
 *        just right of it. With `image`, the picture goes left and code (+ bullets below it) right.
 *   d.timeline({ title, entries:[{year,label}], cite, notes })
 *   d.diagram({ title, notes, cite }, draw)      title + citation; draw(slide, api) composes shapes
 *   d.references({ title, refs, notes })        two columns, 12 pt
 *   d.conclusions({ title, points, lines, notes })   numbered takeaways, then plain 20 pt sentences
 *        (where the files are, what the next part does) — no label words above them
 *   d.inset(slide, { image, x, y, w, h, n })   extra zoomed crop, optionally tied to callout n
 *   Low level, for custom slides: d.content(title, notes) → slide; d.text(slide, x,y,w,h, runs, opt);
 *     d.annotate(slide, { image, x,y,w,h, boxes:[{n, rect, extra}], pad, badges:"auto"|"corner" });
 *     d.box(slide, x,y,w,h) red callout; d.badge(slide, x,y,n); d.cite(slide, text); d.caption(…)
 *   await d.save("deck.pptx")     write → theme colours (skill applyTheme) → YaHei theme fonts →
 *                                 click-to-play timing on every video slide
 *   AD.docToPx([x,y,w,h], { x0, y0, Z })   Grasshopper canvas units → screenshot pixels
 *   AD.textWidth(str, pt) / AD.bodyUnits(str)   rough fit check / word budget (CJK char = 1, Latin word = 1)
 *   d.log  per-slide {n, kind, title, body[], notes} for QA; d.videos  slide numbers with a video.
 *
 * Writing rules the decks follow (checked by qa_text.py): titles are one plain sentence with concrete
 * numbers (a comma is fine; vary the structure, no "；", no "…而…" or tool-as-subject formula on every slide);
 * no 「」, middle dots, arrows, eyebrow labels, doubled 中文 English labels,
 * "不是…而是", 本质上, 核心, 关键在于, 让我们, 其实, question or exclamation marks; video slides carry the
 * title and the video only; explanations go in 2–6 spoken sentences of speaker notes.
 *
 * Requires pptxgenjs (npm i pptxgenjs). The theme step uses the pptx skill's apply_theme.js when
 * PPTX_SKILL_DIR points at it (or it sits at the default skill path), otherwise an equivalent built in.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const PptxGenJS = require("pptxgenjs");

const TOK = { ink: "1C1C1C", grey: "6B6B6B", red: "E2352B", white: "FFFFFF", code: "F2F2F2", rule: "BFBFBF" };
const THEME = {
  name: "Spiral Course",
  headFontFace: "Microsoft YaHei",
  bodyFontFace: "Microsoft YaHei",
  colors: {
    dk1: TOK.ink, lt1: TOK.white, dk2: TOK.grey, lt2: TOK.code,
    accent1: TOK.red, accent2: TOK.rule, accent3: TOK.ink, accent4: TOK.grey, accent5: TOK.rule, accent6: TOK.red,
    hlink: TOK.ink, folHlink: TOK.grey,
  },
};
const FONT = "Microsoft YaHei";
const MONO = "Consolas";
const SIZE = { title: 28, display: 24, body: 18, label: 14, cite: 12, code: 16, cover: 36, divider: 40 };
const G = {
  W: 13.333, H: 7.5, L: 0.6, R: 12.733,
  titleY: 0.45, titleH: 1.0,
  top: 1.62, bottom: 6.55,          // content band
  citeY: 6.62, citeH: 0.33,         // ends at 6.95 (≥ 0.5 in bottom margin)
  figW: 7.75, gap: 0.4,
};
G.textX = G.L + G.figW + G.gap;     // 8.75
G.textW = G.R - G.textX;            // 3.98
const LS = (pt) => Math.round(pt * 1.3);   // exact line spacing: same height in PowerPoint and LibreOffice

// ---------------------------------------------------------------- measuring
function isWide(ch) {
  const c = ch.codePointAt(0);
  return (c >= 0x2E80 && c <= 0x9FFF) || (c >= 0xF900 && c <= 0xFAFF) || (c >= 0xFF00 && c <= 0xFF60) || c === 0x2026 || c === 0x3000;
}
function textWidth(s, pt, mono = false) {
  let w = 0, prev = null;
  for (const ch of String(s)) {
    if (ch === " ") { w += mono ? 0.6 : 0.28; continue; }
    const wide = isWide(ch);
    if (mono) w += wide ? 1 : 0.6;
    else w += wide ? 1 : /[A-Z0-9]/.test(ch) ? 0.62 : /[iltfj.,:;'|!()\[\]{}]/.test(ch) ? 0.3 : /[mw]/.test(ch) ? 0.8 : 0.53;
    if (!mono && prev !== null && prev !== wide) w += 0.12;
    prev = wide;
  }
  return (w * pt) / 72;
}
function nLines(s, pt, width, mono = false) {
  return String(s).split("\n").reduce((a, part) => a + Math.max(1, Math.ceil(textWidth(part, pt, mono) / (width * 0.88))), 0);
}
function bodyUnits(s) {
  const t = String(s);
  const cjk = (t.match(/[一-鿿]/g) || []).length;
  const latin = (t.match(/[A-Za-z0-9θπΔ][A-Za-z0-9θπΔ.\-+/]*/g) || []).length;
  return cjk + latin;
}

function pngSize(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  let i = 2; // JPEG
  while (i < b.length) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    i += 2 + len;
  }
  throw new Error("cannot read image size: " + file);
}
function fitBox(file, x, y, w, h, align = "c", valign = "m") {
  const s = pngSize(file);
  const k = Math.min(w / s.w, h / s.h);
  const iw = s.w * k, ih = s.h * k;
  return {
    x: align === "l" ? x : align === "r" ? x + w - iw : x + (w - iw) / 2,
    y: valign === "t" ? y : valign === "b" ? y + h - ih : y + (h - ih) / 2,
    w: iw, h: ih, k, px: s,
  };
}
const docToPx = (r, { x0, y0, Z }) => [(r[0] - x0) * Z, (r[1] - y0) * Z, r[2] * Z, r[3] * Z];
const union = (rs) => {
  const x = Math.min(...rs.map((r) => r[0])), y = Math.min(...rs.map((r) => r[1]));
  return [x, y, Math.max(...rs.map((r) => r[0] + r[2])) - x, Math.max(...rs.map((r) => r[1] + r[3])) - y];
};
const hit = (a, b, m = 0) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;

// ---------------------------------------------------------------- deck
function createDeck(meta = {}) {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = meta.title || "";
  pres.subject = meta.subject || "";
  if (meta.author) pres.author = meta.author;
  pres.company = "";
  const C = pres.SchemeColor;
  const COL = { ink: C.text1, grey: C.text2, red: C.accent1, white: C.background1, code: C.background2, rule: C.accent2 };
  let currentSection = null;
  const videos = [];   // slide numbers that carry a video
  const log = [];      // per-slide record for QA: { n, kind, title, body }

  // ---- layouts
  pres.defineSlideMaster({
    title: "COVER",
    background: { color: TOK.white },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: G.L, y: 1.75, w: 7.5, h: 2.6, fontSize: SIZE.cover, bold: true,
        color: COL.ink, valign: "bottom", align: "left", margin: 0, lineSpacing: LS(SIZE.cover) }, text: "" } },
      { placeholder: { options: { name: "subtitle", type: "body", x: G.L, y: 4.6, w: 7.5, h: 0.6, fontSize: SIZE.body,
        color: COL.grey, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "DIVIDER",
    background: { color: TOK.ink },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 1.1, y: 2.75, w: 11.1, h: 1.1, fontSize: SIZE.divider, bold: true,
        color: COL.white, valign: "bottom", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "subtitle", type: "body", x: 1.1, y: 4.05, w: 11.1, h: 0.6, fontSize: SIZE.body,
        color: COL.rule, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: TOK.white },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: G.L, y: G.titleY, w: G.R - G.L, h: G.titleH, fontSize: SIZE.title,
        bold: true, color: COL.ink, valign: "top", align: "left", margin: 0, lineSpacing: LS(SIZE.title) }, text: "" } },
    ],
  });

  pres.defineSlideMaster({ title: "PLATE", background: { color: TOK.white }, objects: [] });

  // ---- primitives
  function newSlide(master, kind, title, notes) {
    const s = pres.addSlide({ masterName: master, sectionTitle: currentSection || undefined });
    if (title) s.addText(title, { placeholder: "title", lang: "zh-CN" });
    if (notes) s.addNotes(notes);
    const rec = { n: log.length + 1, kind, title: title || "", body: [], notes: notes || "" };
    log.push(rec);
    s._rec = rec;
    return s;
  }
  /** runs: string | [{text, options}] ; opt: size, color, bold, mono, align, valign, body (count toward budget) */
  function text(s, x, y, w, h, runs, opt = {}) {
    const size = opt.size || SIZE.body;
    const base = {
      x, y, w, h, margin: 0, isTextBox: true, fit: "none", lang: "zh-CN", fontSize: size,
      color: opt.color || COL.ink, bold: !!opt.bold, align: opt.align || "left", valign: opt.valign || "top",
      lineSpacing: opt.lineSpacing || LS(size), paraSpaceAfter: opt.after || 0, objectName: opt.name,
    };
    if (opt.mono) base.fontFace = MONO;
    s.addText(runs, base);
    if (opt.body !== false && s._rec) {
      const flat = Array.isArray(runs) ? runs.map((r) => r.text).join("") : runs;
      if (opt.body === true || (!opt.mono && size >= 18)) s._rec.body.push(flat);
    }
  }
  function box(s, x, y, w, h, name) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w, h, rectRadius: Math.min(0.08, Math.min(w, h) / 4), fill: { type: "none" },
      line: { color: COL.red, width: 2.25 }, objectName: name || "callout box",
    });
  }
  const BD = 0.32; // badge diameter
  function badge(s, x, y, n) {
    s.addText(String(n), {
      shape: pres.shapes.OVAL, x, y, w: BD, h: BD, fill: { color: COL.red }, line: { color: COL.red, width: 0.5 },
      color: COL.white, fontSize: 14, bold: true, align: "center", valign: "middle", margin: 0, lang: "zh-CN",
      objectName: `badge ${n}`,
    });
  }
  function cite(s, t) { text(s, G.L, G.citeY, G.R - G.L, G.citeH, t, { size: SIZE.cite, color: COL.grey, valign: "bottom", body: false, name: "citation" }); }
  function caption(s, x, y, w, t, opt = {}) { text(s, x, y, w, 0.34, t, { size: SIZE.label, color: COL.grey, body: false, mono: opt.mono, name: "caption" }); }

  /**
   * Place an image and draw red callout boxes (native shapes) on it.
   * boxes: [{ n, rect:[x,y,w,h] px, extra:[[...]], side }] — extra rects are boxed without a badge;
   *   side ("left" | "above" | "right" | "below") is tried first for that badge.
   * avoid: image-px rects badges should not cover (components); avoidStrong: image-px rects they must
   *   not cover (name labels, group title tags); keepOut: the same in slide inches. Each badge takes the
   *   outside position with the least weighted overlap, then the least ambiguity (no other box nearer
   *   than its own), then the shortest distance.
   */
  function annotate(s, P) {
    const f = fitBox(P.image, P.x, P.y, P.w, P.h, P.align || "c", P.valign || "m");
    s.addImage({ path: P.image, x: f.x, y: f.y, w: f.w, h: f.h, objectName: P.name || path.basename(P.image) });
    const pad = (P.pad == null ? 8 : P.pad) * f.k;
    const toIn = (r, p = pad) => {
      let x = f.x + r[0] * f.k - p, y = f.y + r[1] * f.k - p, w = r[2] * f.k + 2 * p, h = r[3] * f.k + 2 * p;
      const x2 = Math.min(x + w, f.x + f.w - 0.02), y2 = Math.min(y + h, f.y + f.h - 0.02);
      x = Math.max(x, f.x + 0.02); y = Math.max(y, f.y + 0.02);
      return { x, y, w: x2 - x, h: y2 - y };
    };
    const placed = [];
    for (const b of P.boxes || []) {
      placed.push({ n: b.n, item: b.n, r: toIn(b.rect), side: b.side });
      for (const e of b.extra || []) placed.push({ n: null, item: b.n, r: toIn(e) });
    }
    placed.forEach((p, i) => box(s, p.r.x, p.r.y, p.r.w, p.r.h, p.n ? `callout ${p.n}` : `callout ${i} (no number)`));
    const area = P.badgeArea || { x: 0.5, y: 1.5, w: G.textX - 0.15 - 0.5, h: 6.95 - 1.5 };
    // obstacles, weighted: labels / title tags 12 (P.avoidStrong), other badges 6, keepOut 4, callout boxes 2, components 1
    const obst = [];
    placed.forEach((p) => obst.push({ r: p.r, w: 2, item: p.item }));
    (P.keepOut || []).forEach((r) => obst.push({ r, w: 4 }));
    if (P.capW) obst.push({ r: { x: f.x - 0.05, y: f.y + f.h + 0.04, w: P.capW + 0.1, h: 0.36 }, w: 12 });   // the .gh caption under the picture
    (P.avoidStrong || []).forEach((r) => obst.push({ r: toIn(r, 0), w: 12 }));
    (P.avoid || []).forEach((r) => obst.push({ r: toIn(r, 0), w: 1 }));
    const ov = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const dist = (cx, cy, r) => Math.hypot(Math.max(r.x - cx, 0, cx - r.x - r.w), Math.max(r.y - cy, 0, cy - r.y - r.h));
    const numbered = placed.filter((q) => q.n != null);
    for (const p of numbered) {
      const r = p.r, g = 0.04;
      const by = {
        left: [{ x: r.x - BD - g, y: r.y }, { x: r.x - BD - g, y: r.y + (r.h - BD) / 2 }, { x: r.x - BD - g, y: r.y + r.h - BD }],
        above: [{ x: r.x, y: r.y - BD - g }, { x: r.x + (r.w - BD) / 2, y: r.y - BD - g }, { x: r.x + r.w - BD, y: r.y - BD - g }],
        right: [{ x: r.x + r.w + g, y: r.y }, { x: r.x + r.w + g, y: r.y + (r.h - BD) / 2 }, { x: r.x + r.w + g, y: r.y + r.h - BD }],
        below: [{ x: r.x, y: r.y + r.h + g }, { x: r.x + (r.w - BD) / 2, y: r.y + r.h + g }, { x: r.x + r.w - BD, y: r.y + r.h + g }],
        corner: [{ x: r.x - BD - g, y: r.y - BD - g }, { x: r.x + r.w + g, y: r.y - BD - g }, { x: r.x - BD - g, y: r.y + r.h + g },
                 { x: r.x + r.w + g, y: r.y + r.h + g }, { x: r.x - BD / 2, y: r.y - BD / 2 }],
      };
      if (P.badges === "corner") {        // overview style: every badge centred on its box's top-left corner
        badge(s, r.x - BD / 2, r.y - BD / 2, p.n);
        continue;
      }
      const order = [p.side, "left", "above", "right", "below", "corner"].filter((v, i, a) => v && a.indexOf(v) === i);
      let best = null;
      order.forEach((k, rank) => by[k].forEach((c) => {
        const bb = { x: c.x, y: c.y, w: BD, h: BD };
        if (bb.x < area.x || bb.y < area.y || bb.x + BD > area.x + area.w || bb.y + BD > area.y + area.h) return;
        let cost = 0;
        for (const o of obst) if (o.r !== r) cost += o.w * ov(bb, o.r) / (BD * BD);
        // the badge must read as belonging to its own box: no other numbered box may be nearer
        const cx = c.x + BD / 2, cy = c.y + BD / 2, dOwn = dist(cx, cy, r);
        let amb = 0;
        for (const q of placed) if (q.item !== p.item) amb = Math.max(amb, dOwn + 0.03 - dist(cx, cy, q.r));
        const score = cost * 10 + amb * 20 + dOwn + rank * 0.02;
        if (!best || score < best.score) best = { ...c, score };
      }));
      const pos = best || { x: r.x - BD / 2, y: r.y - BD / 2 };
      badge(s, pos.x, pos.y, p.n);
      obst.push({ r: { x: pos.x, y: pos.y, w: BD, h: BD }, w: 6 });
    }
    return f;
  }

  function lines(s, x, y, w, items, opt = {}) {
    // plain short lines (no bullet glyphs), 20 pt, returns bottom y
    const size = opt.size || SIZE.body;
    let yy = y;
    for (const raw of items) {
      const it = typeof raw === "string" ? { text: raw } : raw;   // (a bare string has a .bold() method)
      // it.label: a short grey prefix ("讨论 1") drawn on the same line, not counted as body text
      const t = (it.label ? it.label + "　" : "") + it.text;
      const h = nLines(t, size, w) * LS(size) / 72;
      const runs = it.label ? [{ text: it.label + "　", options: { color: COL.grey } }, { text: it.text, options: {} }] : t;
      text(s, x, yy, w, h + 0.05, runs, { size, color: it.color || COL.ink, mono: !!it.mono, bold: it.bold === true });
      yy += h + (opt.gap == null ? 0.22 : opt.gap);
    }
    return yy;
  }

  // ---- slide types
  const api = {
    pres, COL, TOK, G, SIZE, LS, log, videos,
    section(t) { currentSection = t; pres.addSection({ title: t }); },
    content(title, notes, kind = "custom") { return newSlide("CONTENT", kind, title, notes); },
    text, box, badge, cite, caption, annotate, lines,

    cover({ title, subtitle, image, notes }) {
      const s = newSlide("COVER", "cover", null, notes);
      s.addText(title, { placeholder: "title", lang: "zh-CN" });
      if (subtitle) s.addText(subtitle, { placeholder: "subtitle", lang: "zh-CN" });
      s._rec.title = title;
      if (image) {
        const f = fitBox(image, 8.45, 1.6, 4.28, 4.6);
        s.addImage({ path: image, x: f.x, y: f.y, w: f.w, h: f.h, objectName: "cover image" });
      }
      return s;
    },

    divider({ title, subtitle, notes }) {
      const s = newSlide("DIVIDER", "divider", null, notes);
      s.addText(title, { placeholder: "title", lang: "zh-CN" });
      if (subtitle) s.addText(subtitle, { placeholder: "subtitle", lang: "zh-CN" });
      s._rec.title = title;
      return s;
    },

    questions({ title, items, notes }) {
      const s = newSlide("CONTENT", "questions", title, notes);
      let y = 2.0;
      items.forEach((q, i) => {
        const it = typeof q === "string" ? { text: q } : q;
        text(s, G.L + 0.6, y, 0.6, 0.6, String(i + 1), { size: SIZE.display, bold: true, color: COL.grey, body: false });
        text(s, G.L + 1.3, y, 5.2, 0.6, it.text, { size: SIZE.display });
        if (it.note) text(s, G.L + 6.6, y + 0.1, 5.5, 0.5, it.note, { size: SIZE.body, color: COL.grey });
        y += 1.15;
      });
      return s;
    },

    figureText({ title, image, lines: ls = [], cite: c, caption: cap, notes, kind = "figure" }) {
      const s = newSlide("CONTENT", kind, title, notes);
      const capH = cap ? 0.42 : 0;
      const f = fitBox(image, G.L, G.top, G.figW, G.bottom - G.top - capH, "c", "m");
      s.addImage({ path: image, x: f.x, y: f.y, w: f.w, h: f.h, objectName: path.basename(image) });
      if (cap) caption(s, f.x, f.y + f.h + 0.08, f.w, cap);
      lines(s, G.textX, f.y, G.textW, ls);
      if (c) cite(s, c);
      return s;
    },

    viewPair({ title, views, lines: ls = [], cite: c, notes }) {
      const s = newSlide("CONTENT", "viewport", title, notes);
      const H = G.bottom - G.top;
      const figW = views.length === 1 ? 7.4 : 8.0;
      const tx = G.L + figW + G.gap, tw = G.R - tx;
      let topY = G.top;
      if (views.length === 1) {
        const f = fitBox(views[0].image, G.L, G.top, figW, H, "c", "m");
        s.addImage({ path: views[0].image, x: f.x, y: f.y, w: f.w, h: f.h, objectName: path.basename(views[0].image) });
        if (views[0].label) text(s, f.x + 0.12, f.y + 0.08, 3, 0.32, views[0].label, { size: SIZE.label, color: COL.white, body: false });
        topY = f.y;
      } else {
        const gap = 0.25, cw = (figW - gap) / 2;
        let fy = null;
        views.forEach((v, i) => {
          const f = fitBox(v.image, G.L + i * (cw + gap), G.top, cw, H, "c", "m");
          s.addImage({ path: v.image, x: f.x, y: f.y, w: f.w, h: f.h, objectName: path.basename(v.image) });
          if (v.label) text(s, f.x + 0.12, f.y + 0.08, 2.5, 0.32, v.label, { size: SIZE.label, color: COL.white, body: false });
          fy = fy == null ? f.y : Math.min(fy, f.y);
        });
        topY = fy;
      }
      lines(s, tx, topY, tw, ls);
      if (c) cite(s, c);
      return s;
    },

    ghShot({ title, image, items, caption: cap, note, figNote, notes, pad, avoid, avoidStrong, area: areaIn, align = "c" }) {
      const s = newSlide("CONTENT", "gh", title, notes);
      // legend: name (+ grey qualifier) on one line, grey "Tab › Panel" under it; gaps shrink for 7 items
      const nameSize = SIZE.body, pathSize = SIZE.label, nameW = G.textW - 0.5;
      if (items.length > 1 && items.every((it) => it.path && it.path === items[0].path) && note) items = items.map((it) => ({ ...it, path: null }));
      {
        const est = (its) => its.reduce((a, it) => a + nLines(it.qual ? `${it.name}  ${it.qual}` : it.name, nameSize, nameW) * LS(nameSize) / 72 +
          (it.path ? nLines(it.path, pathSize, nameW) * LS(pathSize) / 72 : 0), 0) + 0.12 * (its.length - 1) +
          (note ? nLines(note, SIZE.body, G.textW) * LS(SIZE.body) / 72 + 0.3 : 0);
        if (est(items) > 6.9 - G.top) items = items.map((it, i) => (i > 0 && it.path === items[i - 1].path ? { ...it, path: null } : it));
        if (est(items) > 6.9 - G.top) console.warn("legend overflow:", title);
      }
      const nameOf = (it) => it.qual ? `${it.name}  ${it.qual}` : it.name;
      const itemH = items.map((it) => nLines(nameOf(it), nameSize, nameW) * LS(nameSize) / 72 +
        (it.path ? nLines(it.path, pathSize, nameW) * LS(pathSize) / 72 : 0));
      const sumH = itemH.reduce((a, b) => a + b, 0);
      const noteH = note ? nLines(note, SIZE.body, G.textW) * LS(SIZE.body) / 72 + 0.3 : 0;
      const legendBottom = 6.85;                          // no citation on screenshot slides
      const avail = legendBottom - G.top;
      let gapI = 0.2;
      if (sumH + gapI * (items.length - 1) + noteH > avail) gapI = Math.max(0.04, (avail - sumH - noteH) / (items.length - 1));
      const legendH = sumH + gapI * (items.length - 1) + noteH;
      // figure: screenshot, then the .gh caption and an optional 20 pt line under it
      const capH = cap ? 0.42 : 0;
      const fnH = figNote ? nLines(figNote, SIZE.body, G.figW - 0.42) * LS(SIZE.body) / 72 + 0.12 : 0;
      const area = areaIn || { x: G.L + 0.42, y: G.top, w: G.figW - 0.42, h: G.bottom - G.top - capH - fnH };
      const boxes = items.map((it, i) => ({ n: i + 1, rect: union(it.rects), extra: it.extra || [], side: it.side }));
      const f = annotate(s, { image, ...area, boxes, pad, avoid, avoidStrong, align, valign: "m", capW: cap ? textWidth(cap, SIZE.label) : 0 });
      if (cap) caption(s, f.x, f.y + f.h + 0.08, Math.max(f.w, 3), cap);
      if (figNote) text(s, f.x, f.y + f.h + 0.08 + capH, G.figW - (f.x - G.L), fnH, figNote, { size: SIZE.body });
      let y = Math.max(G.top, Math.min(f.y, legendBottom - legendH));
      items.forEach((it, i) => {
        badge(s, G.textX, y + (LS(nameSize) / 72 - BD) / 2, i + 1);
        const nh = nLines(nameOf(it), nameSize, nameW) * LS(nameSize) / 72;
        const runs = it.qual ? [{ text: it.name, options: {} }, { text: "  " + it.qual, options: { color: COL.grey } }] : it.name;
        text(s, G.textX + 0.5, y, nameW, nh + 0.04, runs, { size: nameSize });
        if (it.path) text(s, G.textX + 0.5, y + nh, nameW, itemH[i] - nh + 0.04, it.path, { size: pathSize, color: COL.grey, body: false });
        y += itemH[i] + gapI;
      });
      if (note) text(s, G.textX, y + 0.1, G.textW, noteH, note, { size: SIZE.body });
      s._fig = f;
      return s;
    },

    /** extra picture (e.g. a zoomed crop of a Panel) with an optional red badge tying it to a callout */
    inset(s, { image, x, y, w, h, n, align = "l", valign = "t" }) {
      const f = fitBox(image, x, y, w, h, align, valign);
      s.addImage({ path: image, x: f.x, y: f.y, w: f.w, h: f.h, objectName: "inset " + path.basename(image) });
      s.addShape(pres.shapes.RECTANGLE, { x: f.x, y: f.y, w: f.w, h: f.h, fill: { type: "none" }, line: { color: COL.rule, width: 0.75 }, objectName: "inset frame" });
      if (n != null) badge(s, f.x - BD - 0.06, f.y, n);
      return f;
    },

    /** a bare page: no title, the picture (or video) fills the slide, one grey reference line (APA 7) at the bottom.
     *  { image | mp4 + poster, ref, notes, pad = 0.45, fill = "fit" | "cover" } ; `title` is kept only in the log for QA. */
    plate({ image, mp4, poster, ref, notes, title, link, pad = 0.45, refH = 0.42, fill = "fit" }) {
      const s = newSlide("PLATE", mp4 ? "plate-video" : "plate", null, notes);
      s._rec.title = title || (ref || "").slice(0, 60);
      const src = mp4 ? poster : image;
      const z = pngSize(src);
      let ix, iy, iw, ih, onImage = false;
      if (fill === "bleed") {
        // 整页铺满：横图裁掉不超过 25% 即出血铺满（溢出页面被裁掉），竖图或超宽图按整高 / 整宽居中
        const a = z.w / z.h, A = G.W / G.H;
        const cropFrac = 1 - Math.min(a / A, A / a);
        const cover = !mp4 && cropFrac <= 0.25;
        const k = cover ? Math.max(G.W / z.w, G.H / z.h) : Math.min(G.W / z.w, G.H / z.h);
        iw = z.w * k; ih = z.h * k; ix = (G.W - iw) / 2; iy = (G.H - ih) / 2;
        onImage = ih >= G.H - 0.01;   // the reference line sits over the picture
      } else {
        const x = pad, y = pad, w = G.W - 2 * pad, h = G.H - 2 * pad - (ref ? refH : 0);
        const k = Math.min(w / z.w, h / z.h); iw = z.w * k; ih = z.h * k;
        ix = x + (w - iw) / 2; iy = y + (h - ih) / 2;
      }
      if (mp4) {
        const cover = "data:image/png;base64," + fs.readFileSync(poster).toString("base64");
        s.addMedia({ type: "video", path: mp4, x: ix, y: iy, w: iw, h: ih, cover, objectName: path.basename(mp4) });
        videos.push(log.length);
      } else {
        const o = { path: image, x: ix, y: iy, w: iw, h: ih, objectName: path.basename(image) };
        if (link) o.hyperlink = { url: link, tooltip: "播放视频" };
        s.addImage(o);
      }
      if (ref && fill === "bleed") {
        s.addText(ref, { x: 0.5, y: G.H - 0.42, w: G.W - 1.0, h: 0.3, margin: 0, isTextBox: true, fit: "none", lang: "zh-CN",
          fontSize: 9, color: onImage ? "F2F2F2" : COL.grey, valign: "bottom", align: "left", objectName: "reference",
          shadow: onImage ? { type: "outer", blur: 3, offset: 1, angle: 90, color: "000000", opacity: 0.7 } : undefined });
      } else if (ref) {
        text(s, pad, G.H - pad - refH + 0.04, G.W - 2 * pad, refH, ref, { size: 11, color: COL.grey, valign: "bottom", body: false, name: "reference" });
      }
      return s;
    },

    video({ title, mp4, poster, notes }) {
      const s = newSlide("CONTENT", "video", title, notes);
      const w = 9.6, h = 5.4, x = (G.W - w) / 2, y = 1.55;
      const cover = "data:image/png;base64," + fs.readFileSync(poster).toString("base64");
      s.addMedia({ type: "video", path: mp4, x, y, w, h, cover, objectName: path.basename(mp4) });
      videos.push(log.length);
      return s;
    },

    table({ title, header, rows, colW, mono = [], highlightRow = -1, boldRow = -1, size = 18, x = G.L, y = G.top + 0.1,
            rowH = 0.48, below, cite: c, notes, kind = "table" }) {
      const s = newSlide("CONTENT", kind, title, notes);
      const W = colW.reduce((a, b) => a + b, 0);
      const none = { type: "none" };
      const cell = (t, j, opt) => ({
        text: t,
        options: {
          fontSize: opt.size, color: opt.color, bold: !!opt.bold, lang: "zh-CN", valign: "middle",
          fontFace: mono.includes(j) && opt.allowMono !== false ? MONO : undefined,
          margin: [0.03, 0.12, 0.03, j === 0 ? 0 : 0.12],
          border: [none, none, { type: "solid", pt: opt.rule || 0.75, color: opt.ruleColor || TOK.rule }, none],
        },
      });
      const data = [];
      if (header) data.push(header.map((t, j) => cell(t, j, { size: SIZE.label, color: COL.grey, rule: 1, ruleColor: TOK.ink, allowMono: false })));
      rows.forEach((r, i) => data.push(r.map((t, j) => cell(t, j, {
        size, color: i === highlightRow ? COL.red : COL.ink, bold: i === boldRow,
      }))));
      s.addTable(data, { x, y, w: W, colW, rowH, autoPage: false, fill: { color: TOK.white } });
      const realH = (r, sz) => Math.max(rowH, ...r.map((t, j) => nLines(t || " ", sz, colW[j] - 0.24, mono.includes(j)) * sz * 1.22 / 72 + 0.1));
      const tableH = (header ? realH(header, SIZE.label) : 0) + rows.reduce((a, r) => a + realH(r, size), 0);
      rows.forEach((r) => r.forEach((t, j) => { if (!mono.includes(j)) s._rec.body.push(t); }));
      if (header) s._rec.body.push(header.join(" "));
      let end = y + tableH;
      if (below) end = lines(s, x, end + 0.2, W, [].concat(below), { gap: 0.1 });
      if (end > (c ? G.citeY : 6.95)) console.warn(`table slide "${title}": content ends at ${end.toFixed(2)} in`);
      if (c) cite(s, c);
      return s;
    },

    codeText({ title, lines: code, highlight = [], caption: cap, image, list, bullets, notes, codeSize = SIZE.code, codeW }) {
      const s = newSlide("CONTENT", "code", title, notes);
      const padX = 0.25, padY = 0.2;
      const lh = LS(codeSize) / 72;
      const longest = Math.max(...code.map((l) => textWidth(l, codeSize, true)));
      let cx = G.L, cw = codeW || Math.min(G.figW, longest * 1.06 + 2 * padX + 0.1);
      const ch = code.length * lh + 2 * padY;
      if (image) {
        const f = fitBox(image, G.L, G.top, 5.6, G.bottom - G.top, "c", "m");
        s.addImage({ path: image, x: f.x, y: f.y, w: f.w, h: f.h, objectName: path.basename(image) });
        cx = G.L + 5.6 + G.gap; cw = codeW || G.R - cx;
      }
      // right-hand column (list of {label, text} or plain bullets)
      const rx = image ? cx : cx + cw + 0.55, rw = image ? cw : G.R - rx;
      const listH = list ? list.reduce((a, it) => a + 0.3 + nLines(it.text, SIZE.body, rw) * LS(SIZE.body) / 72 + 0.16, -0.16) : 0;
      const bulH = bullets ? bullets.reduce((a, t) => a + nLines(t, SIZE.body, rw) * LS(SIZE.body) / 72 + 0.22, -0.22) : 0;
      const blockH = image ? ch + (cap ? 0.42 : 0) + (bullets ? 0.35 + bulH : 0) : Math.max(ch + (cap ? 0.42 : 0), listH, bulH);
      const y0 = G.top + Math.max(0, (G.bottom - G.top - blockH) / 2);
      const cy = y0;
      s.addShape(pres.shapes.RECTANGLE, { x: cx, y: cy, w: cw, h: ch, fill: { color: COL.code }, line: { type: "none" }, objectName: "code block" });
      const runs = code.map((l, i) => ({
        text: l,
        options: { breakLine: i < code.length - 1, color: highlight.includes(i) ? COL.red : l.trim() === "…" ? COL.grey : COL.ink, bold: highlight.includes(i) },
      }));
      text(s, cx + padX, cy + padY, cw - 2 * padX, ch - 2 * padY, runs, { size: codeSize, mono: true, lineSpacing: LS(codeSize), body: false, name: "code" });
      if (cap) caption(s, cx, cy + ch + 0.08, cw, cap);
      if (list) {
        let y = y0;
        for (const it of list) {
          text(s, rx, y, rw, 0.32, it.label, { size: SIZE.label, color: COL.grey, mono: true, body: false });
          const h = nLines(it.text, SIZE.body, rw) * LS(SIZE.body) / 72;
          text(s, rx, y + 0.3, rw, h + 0.04, it.text, { size: SIZE.body });
          y += 0.3 + h + 0.16;
        }
      }
      if (bullets) lines(s, rx, image ? cy + ch + (cap ? 0.42 : 0) + 0.35 : y0, rw, bullets);
      return s;
    },

    timeline({ title, entries, cite: c, notes, axisY = 4.05 }) {
      const s = newSlide("CONTENT", "timeline", title, notes);
      const n = entries.length, W = G.R - G.L;
      let bw = 2.9;
      let step = (W - bw) / (n - 1);
      bw = Math.min(bw, 2 * step - 0.2);
      step = (W - bw) / (n - 1);
      s.addShape(pres.shapes.LINE, { x: G.L, y: axisY, w: W, h: 0, line: { color: COL.ink, width: 1 }, objectName: "time axis" });
      entries.forEach((e, i) => {
        const cx = G.L + bw / 2 + step * i;
        s.addShape(pres.shapes.OVAL, { x: cx - 0.07, y: axisY - 0.07, w: 0.14, h: 0.14, fill: { color: COL.ink }, line: { color: COL.ink, width: 0.5 }, objectName: `tick ${e.year}` });
        const bx = cx - bw / 2;
        const up = i % 2 === 0;
        const lab = [
          { text: String(e.year), options: { bold: true, breakLine: true } },
          { text: e.label, options: {} },
        ];
        const lh = (1 + nLines(e.label, SIZE.body, bw)) * LS(SIZE.body) / 72;
        s.addShape(pres.shapes.LINE, { x: cx, y: up ? axisY - 0.42 : axisY + 0.1, w: 0, h: 0.32, line: { color: COL.rule, width: 0.75 }, objectName: "leader" });
        text(s, bx, up ? axisY - 0.5 - lh : axisY + 0.5, bw, lh + 0.05, lab, { size: SIZE.body, align: "center", valign: up ? "bottom" : "top", body: true });
      });
      if (c) cite(s, c);
      return s;
    },

    diagram({ title, notes, cite: c }, draw) {
      const s = newSlide("CONTENT", "diagram", title, notes);
      draw(s, api);
      if (c) cite(s, c);
      return s;
    },

    references({ title, refs, notes }) {
      const s = newSlide("CONTENT", "references", title, notes);
      const cw = (G.R - G.L - 0.4) / 2;
      const hRef = (r) => nLines(r, SIZE.cite, cw) * 15 / 72 + 6 / 72;
      const total = refs.reduce((a, r) => a + hRef(r), 0);
      let acc = 0, half = refs.length;
      for (let i = 0; i < refs.length; i++) { if (acc + hRef(refs[i]) / 2 > total / 2) { half = i; break; } acc += hRef(refs[i]); }
      [refs.slice(0, half), refs.slice(half)].forEach((col, ci) => {
        const runs = col.map((r, i) => ({ text: r, options: { breakLine: i < col.length - 1 } }));
        text(s, G.L + ci * (cw + 0.4), G.top, cw, G.bottom - G.top + 0.35, runs, { size: SIZE.cite, color: COL.ink, after: 6, lineSpacing: 15, body: false });
      });
      return s;
    },

    conclusions({ title, points, lines: after = [], notes }) {
      const s = newSlide("CONTENT", "conclusions", title, notes);
      let y = G.top + 0.1;
      const W = G.R - G.L - 0.55;
      points.forEach((p, i) => {
        text(s, G.L, y, 0.5, 0.45, String(i + 1), { size: SIZE.body, bold: true, color: COL.grey, body: false });
        const h = nLines(p, SIZE.body, W) * LS(SIZE.body) / 72;
        text(s, G.L + 0.55, y, W, h + 0.05, p, { size: SIZE.body });
        y += h + 0.3;
      });
      if (after.length) lines(s, G.L, y + 0.35, G.R - G.L, after, { gap: 0.2 });
      return s;
    },

    async save(file) {
      await pres.writeFile({ fileName: file });
      await applyThemeColors(file);
      await postProcess(file, videos);
      return file;
    },
  };
  return api;
}

// ---------------------------------------------------------------- after writeFile
function loadJSZip() {
  return require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
}
async function applyThemeColors(file) {
  const cands = [
    process.env.PPTX_SKILL_DIR && path.join(process.env.PPTX_SKILL_DIR, "scripts", "apply_theme.js"),
    "/root/.claude/skills/synced/ce21d6b7-6d8b-40b0-8522-a1819a93c93b_eaa59394-6469-47f5-aa6f-8094a8c3cfd6/pptx/scripts/apply_theme.js",
  ].filter(Boolean);
  const skill = cands.find((p) => fs.existsSync(p));
  if (skill) return require(skill).applyTheme(file, THEME);
  // built-in equivalent: write the twelve colours and the theme name
  const JSZip = loadJSZip();
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const part = "ppt/theme/theme1.xml";
  const SL = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
  const scheme = `<a:clrScheme name="${THEME.name}">` + SL.map((k) => `<a:${k}><a:srgbClr val="${THEME.colors[k]}"/></a:${k}>`).join("") + "</a:clrScheme>";
  let x = await zip.file(part).async("string");
  x = x.replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, scheme).replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, `$1${THEME.name}"`);
  zip.file(part, x);
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

function timingXml(spid) {
  // same structure python-pptx writes for add_movie: the video plays when clicked, poster shows before
  return '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>' +
    `<p:video><p:cMediaNode vol="80000"><p:cTn id="2" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cMediaNode></p:video></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
}

async function postProcess(file) {
  const JSZip = loadJSZip();
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  // 1. theme fonts: Microsoft YaHei also for the East Asian slot and the Hans script entry
  const tp = "ppt/theme/theme1.xml";
  let th = await zip.file(tp).async("string");
  th = th.replace(/<a:ea typeface=""\/>/g, `<a:ea typeface="${FONT}"/>`)
         .replace(/<a:font script="Hans" typeface="[^"]*"\/>/g, `<a:font script="Hans" typeface="${FONT}"/>`);
  zip.file(tp, th);
  // 2. video slides: add a click-to-play timing node (pptxgenjs writes none)
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    let x = await zip.file(name).async("string");
    if (!x.includes("<a:videoFile") || x.includes("<p:timing>")) continue;
    const m = x.match(/<p:cNvPr id="(\d+)" name="[^"]*"><a:hlinkClick r:id="" action="ppaction:\/\/media"\/>/);
    if (!m) throw new Error(`${name}: video shape id not found`);
    x = x.includes("</p:clrMapOvr>") ? x.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + timingXml(m[1]))
                                     : x.replace("</p:cSld>", "</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>" + timingXml(m[1]));
    zip.file(name, x);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

module.exports = { createDeck, docToPx, textWidth, nLines, bodyUnits, pngSize, TOK, THEME, G, SIZE, FONT, MONO };
