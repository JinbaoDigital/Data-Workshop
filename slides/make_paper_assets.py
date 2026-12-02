# -*- coding: utf-8 -*-
"""「论文里的公式」一段用的图和数。全部从仓库里的真实数据算，不联网。
用法：python slides/make_paper_assets.py
输入：01_data/clean/store.csv（广州门店），01_data/raw/osm_export_hk_central_20261202.osm（香港中环，OSM，网页导出）
输出：slides/assets/cases/p_*.png，slides/assets/cases/paper_numbers.json
最近邻指数和区位商的权威数字以 01_data/sql/08_paper_formulas.sql 在 MySQL 里的结果为准；这里重算一遍只为画图。
"""
import csv, json, math, os, collections
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Polygon, Rectangle
from matplotlib.collections import PatchCollection

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..")
OUT = os.path.join(HERE, "assets", "cases")
for f in ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "C:/Windows/Fonts/msyh.ttc"):
    if os.path.exists(f):
        fm.fontManager.addfont(f); plt.rcParams["font.family"] = fm.FontProperties(fname=f).get_name(); break
plt.rcParams.update({"axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": "#BFBFBF",
                     "xtick.color": "#6B6B6B", "ytick.color": "#1C1C1C", "font.size": 15, "axes.unicode_minus": False})
INK, GREY, BLUE, ORANGE, GREEN = "#1C1C1C", "#6B6B6B", "#257de0", "#f47230", "#00a37a"
BCOL = {"瑞幸": BLUE, "库迪": ORANGE, "星巴克": GREEN}
R_EARTH = 6371008.8
NUM = {}

# ───────── 广州门店
S = list(csv.DictReader(open(os.path.join(ROOT, "01_data/clean/store.csv"), encoding="utf-8-sig")))
BR = ["瑞幸", "库迪", "星巴克"]
cnt = collections.Counter((r["district"], r["brand"]) for r in S); tot = collections.Counter(r["brand"] for r in S); N = len(S)
DS = sorted(set(r["district"] for r in S), key=lambda d: -sum(cnt[(d, b)] for b in BR))
lq = {d: {b: (cnt[(d, b)] / sum(cnt[(d, x)] for x in BR)) / (tot[b] / N) for b in BR} for d in DS}
order = sorted(DS, key=lambda d: lq[d]["星巴克"])
fig, ax = plt.subplots(figsize=(13, 5.6))
for b in BR:
    ax.scatter([lq[d][b] for d in order], range(len(order)), s=150 if b == "星巴克" else 70, color=BCOL[b], label=b, zorder=3,
               alpha=1 if b == "星巴克" else 0.75)
ax.axvline(1, color=INK, lw=1); ax.set_yticks(range(len(order))); ax.set_yticklabels(order)
ax.xaxis.grid(True, color="#E6E6E6"); ax.set_axisbelow(True); ax.tick_params(length=0); ax.set_xlabel("区位商 LQ（1 = 和全市平均一样）", color=GREY)
ax.legend(frameon=False, ncol=3, loc="lower center", bbox_to_anchor=(0.5, 1.0)); ax.spines["left"].set_visible(False)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "p_lq.png"), dpi=130); plt.close(fig)
NUM["lq_star"] = {d: round(lq[d]["星巴克"], 2) for d in DS}

lon0, lat0 = 113.3245, 23.1064; cos0 = math.cos(math.radians(lat0)); HALF = 10000.0
P = collections.defaultdict(list)
for r in S:
    x = math.radians(float(r["lng_wgs"]) - lon0) * R_EARTH * cos0; y = math.radians(float(r["lat_wgs"]) - lat0) * R_EARTH
    # 范围和 08_paper_formulas.sql 里的 WHERE 一样：经度正负 0.0978 度，纬度正负 0.0899 度，约 20 公里见方
    if abs(float(r["lng_wgs"]) - lon0) <= 0.0978 and abs(float(r["lat_wgs"]) - lat0) <= 0.0899: P[r["brand"]].append((x, y))
fig, axs = plt.subplots(1, 3, figsize=(16, 5.9))
for ax, b in zip(axs, ["星巴克", "瑞幸", "库迪"]):
    pts = P[b]; nn = []
    for i, p in enumerate(pts):
        d, q = min((math.hypot(p[0] - q[0], p[1] - q[1]), q) for j, q in enumerate(pts) if j != i)
        nn.append(d); ax.plot([p[0] / 1000, q[0] / 1000], [p[1] / 1000, q[1] / 1000], color=BCOL[b], lw=1.1, alpha=0.8)
    ax.scatter([p[0] / 1000 for p in pts], [p[1] / 1000 for p in pts], s=9, color=BCOL[b], zorder=3)
    ro = sum(nn) / len(nn); re = 0.5 / math.sqrt(len(pts) / (2 * HALF) ** 2)
    ax.set_title("%s   %d 家   R = %.2f" % (b, len(pts), ro / re), loc="left", fontsize=17, pad=10)
    ax.set_xlim(-10.2, 10.2); ax.set_ylim(-10.2, 10.2); ax.set_aspect("equal"); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(True)
    ax.set_xlabel("平均最近邻 %.0f 米，随机时的期望 %.0f 米" % (ro, re), fontsize=13, color=INK, labelpad=8)
fig.tight_layout(w_pad=1.5); fig.savefig(os.path.join(OUT, "p_nn.png"), dpi=130); plt.close(fig)

# ───────── 香港中环：Spacematrix
# 2026-12-02 改：和 Grasshopper 那一段用同一份数据，网页导出的 .osm（约 1 公里见方）。原来用的是接口取的 800 米圆。
import xml.etree.ElementTree as ET
OSM = os.path.join(ROOT, "01_data/raw/osm_export_hk_central_20261202.osm")
_nodes, _ways, _box = {}, [], None
for _, el in ET.iterparse(OSM, events=("end",)):
    if el.tag == "bounds": _box = [float(el.get(k)) for k in ("minlon", "minlat", "maxlon", "maxlat")]
    elif el.tag == "node": _nodes[el.get("id")] = (float(el.get("lon")), float(el.get("lat"))); el.clear()
    elif el.tag == "way":
        t = {c.get("k"): c.get("v") for c in el if c.tag == "tag"}
        if "building" in t: _ways.append(([_nodes[c.get("ref")] for c in el if c.tag == "nd" and c.get("ref") in _nodes], t))
        el.clear()
clon, clat = (_box[0] + _box[2]) / 2, (_box[1] + _box[3]) / 2; c0 = math.cos(math.radians(clat)); CELL = 200.0; DEF_LEVELS = 4.0; LEVEL_M = 3.0; HALF = 500.0; NG = 5
def xy(lon, lat): return math.radians(lon - clon) * R_EARTH * c0, math.radians(lat - clat) * R_EARTH
def area(pts): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:]))) / 2.0
def num(v):
    try: return float(str(v).replace(" m", ""))
    except (TypeError, ValueError): return None
blds = []; n_roof = 0
for ll, t in _ways:
    if t.get("building") == "roof": n_roof += 1; continue     # 有盖通道和雨棚，没有楼地板
    if len(ll) < 4: continue
    pts = [xy(lon, lat) for lon, lat in ll]; a = area(pts)
    if a < 1: continue
    lv0, h0 = num(t.get("building:levels")), num(t.get("height"))
    lv = lv0 if lv0 else (h0 / LEVEL_M if h0 else DEF_LEVELS)
    cx = sum(p[0] for p in pts[:-1]) / (len(pts) - 1); cy = sum(p[1] for p in pts[:-1]) / (len(pts) - 1)
    blds.append(dict(pts=pts, a=a, lv=lv, cx=cx, cy=cy, src=("levels" if lv0 else ("height" if h0 else "none"))))
cells = {(i, j): dict(B=0.0, F=0.0, Fk=0.0, n=0) for i in range(NG) for j in range(NG)}      # 5 × 5 个 200 米的格子，正好 1 平方公里
for b in blds:
    key = (int(math.floor((b["cx"] + HALF) / CELL)), int(math.floor((b["cy"] + HALF) / CELL)))
    if key in cells:
        c = cells[key]; c["B"] += b["a"]; c["F"] += b["a"] * b["lv"]; c["n"] += 1
        if b["src"] != "none": c["Fk"] += b["a"] * b["lv"]
rows = []
for key, c in cells.items():
    A = CELL * CELL; gsi = c["B"] / A; fsi = c["F"] / A
    rows.append(dict(key=key, n=c["n"], gsi=gsi, fsi=fsi, L=(fsi / gsi if gsi else 0), osr=((1 - gsi) / fsi if fsi else None),
                     known=(c["Fk"] / c["F"] if c["F"] else 0)))
built = [r for r in rows if r["n"] >= 3]
A_all = len(cells) * CELL * CELL; B_all = sum(c["B"] for c in cells.values()); F_all = sum(c["F"] for c in cells.values())
NUM["hk"] = dict(buildings=len(blds), roofs=n_roof, in_grid=sum(c["n"] for c in cells.values()), none_n=sum(1 for b in blds if b["src"] == "none"), none_F=round(sum(b["a"] * b["lv"] for b in blds if b["src"] == "none") / sum(b["a"] * b["lv"] for b in blds), 2), cells=len(cells), cells_built=len(built), cell_m=CELL, default_levels=DEF_LEVELS,
                 GSI=round(B_all / A_all, 2), FSI=round(F_all / A_all, 2), L=round(F_all / B_all, 1), OSR=round((1 - B_all / A_all) / (F_all / A_all), 2),
                 known_share=round(sum(c["Fk"] for c in cells.values()) / F_all, 2),
                 top=[dict(gsi=round(r["gsi"], 2), fsi=round(r["fsi"], 1), L=round(r["L"], 1), known=round(r["known"], 2), key=r["key"]) for r in sorted(built, key=lambda r: -r["fsi"])[:3]])

fig, ax = plt.subplots(figsize=(9.2, 6.4))
xm = 1.0; ym = max(r["fsi"] for r in built) * 1.12
for L in (2, 5, 10, 20, 40):
    x1 = min(xm, ym / L); ax.plot([0, x1], [0, L * x1], color="#D9D9D9", lw=1, zorder=1)
    ax.text(x1, L * x1, " L=%d" % L, color=GREY, fontsize=12, va="bottom", ha="left" if x1 < xm else "right")
ax.scatter([r["gsi"] for r in built], [r["fsi"] for r in built], s=[60 + 140 * r["known"] for r in built], color=BLUE, alpha=0.8, zorder=3, edgecolor="white", linewidth=1)
ax.set_xlim(0, xm); ax.set_ylim(0, ym); ax.set_xlabel("GSI 覆盖率", color=GREY); ax.set_ylabel("FSI 容积率", color=GREY)
ax.xaxis.grid(True, color="#EEEEEE"); ax.yaxis.grid(True, color="#EEEEEE"); ax.set_axisbelow(True); ax.tick_params(length=0)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "p_spacemate.png"), dpi=130); plt.close(fig)

fig, ax = plt.subplots(figsize=(7.4, 7.4))
fmax = max(r["fsi"] for r in rows) or 1
cm = plt.get_cmap("Blues")
for r in rows:
    i, j = r["key"]
    ax.add_patch(Rectangle((i * CELL - HALF, j * CELL - HALF), CELL, CELL, facecolor=cm(0.08 + 0.9 * math.sqrt(r["fsi"] / fmax)) if r["fsi"] else "white", edgecolor="white", lw=1.2, zorder=1))
    if r["n"] >= 3: ax.text(i * CELL - HALF + CELL / 2, j * CELL - HALF + CELL / 2, "%.1f" % r["fsi"], ha="center", va="center", fontsize=10, color="white" if r["fsi"] / fmax > 0.3 else INK, zorder=4)
ax.add_collection(PatchCollection([Polygon(b["pts"], closed=True) for b in blds], facecolor="none", edgecolor="#1C1C1C", linewidth=0.3, alpha=0.55, zorder=3))
ax.add_patch(Rectangle((-HALF, -HALF), 2 * HALF, 2 * HALF, fill=False, edgecolor="#BFBFBF", lw=1))
ax.set_xlim(-HALF - 60, HALF + 60); ax.set_ylim(-HALF - 60, HALF + 60); ax.set_aspect("equal"); ax.axis("off")
fig.tight_layout(); fig.savefig(os.path.join(OUT, "p_fsi_map.png"), dpi=130); plt.close(fig)

json.dump(NUM, open(os.path.join(OUT, "paper_numbers.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps(NUM["hk"], ensure_ascii=False))
