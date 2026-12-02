# -*- coding: utf-8 -*-
"""第 4 段（数据整理）用的图：从刘再行讲义裁的三张原例，和用咖啡数据自己画的图。
用法：python slides/make_s4_assets.py <讲义第13到15页的PNG所在文件夹>
数据：01_data/clean/store.csv，01_data/raw/district.csv，01_data/raw/district_bazhuayu_20261202.csv
"""
import csv, os, sys, collections
from PIL import Image
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..")
OUT = os.path.join(HERE, "assets", "cases"); os.makedirs(OUT, exist_ok=True)
for f in ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "C:/Windows/Fonts/msyh.ttc"):
    if os.path.exists(f):
        fm.fontManager.addfont(f); plt.rcParams["font.family"] = fm.FontProperties(fname=f).get_name(); break
plt.rcParams.update({"axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": "#BFBFBF",
                     "xtick.color": "#6B6B6B", "ytick.color": "#1C1C1C", "font.size": 15, "axes.unicode_minus": False})
INK, GREY, BLUE, RED, PALE = "#1C1C1C", "#6B6B6B", "#257de0", "#E2352B", "#c9ddf6"

# ---- 讲义原例
if len(sys.argv) > 1:
    src = sys.argv[1]
    def crop(page, box, name):
        fs = sorted(f for f in os.listdir(src) if f.startswith("hi-") and f.endswith("%02d.png" % page))
        Image.open(os.path.join(src, fs[0])).crop(box).save(os.path.join(OUT, name))
    crop(13, (270, 240, 1420, 940), "liu_13_usda_raw.png")
    crop(14, (250, 1210 - 1088 + 30, 1820, 590), "liu_14_round1.png")
    crop(14, (250, 590, 1820, 1050), "liu_14_round2.png")
    crop(15, (250, 150, 1870, 1040), "liu_15_normalize.png")

# ---- 咖啡数据
store = list(csv.DictReader(open(os.path.join(ROOT, "01_data/clean/store.csv"), encoding="utf-8-sig")))
dist = list(csv.DictReader(open(os.path.join(ROOT, "01_data/raw/district.csv"), encoding="utf-8-sig")))
n = collections.Counter(r["district"] for r in store)
lk = collections.Counter(r["district"] for r in store if r["brand"] == "瑞幸")
sb = collections.Counter(r["district"] for r in store if r["brand"] == "星巴克")
rows = [dict(d=r["district"], stores=n[r["district"]], pop=float(r["population_10k"]), area=float(r["area_km2"]),
             ratio=round(lk[r["district"]] / sb[r["district"]], 1)) for r in dist]
rows.sort(key=lambda r: -r["stores"])
def mm(vals):
    lo, hi = min(vals), max(vals); return [(v - lo) / (hi - lo) for v in vals]
for k in ("stores", "pop", "area", "ratio"):
    for r, v in zip(rows, mm([r[k] for r in rows])): r[k + "_01"] = v
names = [r["d"] for r in rows]
with open(os.path.join(OUT, "s4_numbers.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f); w.writerow(["district", "stores", "pop_10k", "area_km2", "stores_01", "pop_01", "area_01", "stores_minus_pop", "ratio", "ratio_01"])
    for r in rows: w.writerow([r["d"], r["stores"], r["pop"], r["area"], round(r["stores_01"], 2), round(r["pop_01"], 2), round(r["area_01"], 2), round(r["stores_01"] - r["pop_01"], 2), r["ratio"], round(r["ratio_01"], 2)])

def hbars(ax, vals, title, fmt="%g", color=BLUE, xlim=None):
    y = range(len(names)); ax.barh(list(y), vals, color=color, height=0.62)
    ax.set_yticks(list(y)); ax.set_yticklabels(names); ax.invert_yaxis(); ax.set_title(title, loc="left", color=INK, fontsize=16, pad=10)
    ax.tick_params(length=0); ax.spines["left"].set_visible(False); ax.xaxis.grid(True, color="#E6E6E6"); ax.set_axisbelow(True)
    if xlim: ax.set_xlim(*xlim)

# 1 三列原始值：三把不同的尺
fig, axs = plt.subplots(1, 3, figsize=(15, 4.9), sharey=True)
hbars(axs[0], [r["stores"] for r in rows], "门店数（家）"); hbars(axs[1], [r["pop"] for r in rows], "常住人口（万人）"); hbars(axs[2], [r["area"] for r in rows], "面积（平方公里）")
fig.tight_layout(w_pad=2); fig.savefig(os.path.join(OUT, "s4_raw_three.png"), dpi=130); plt.close(fig)

# 2 标准化以后：同一把 0 到 1 的尺
fig, axs = plt.subplots(1, 3, figsize=(15, 4.9), sharey=True)
for ax, k, t in zip(axs, ("stores_01", "pop_01", "area_01"), ("门店数", "常住人口", "面积")): hbars(ax, [r[k] for r in rows], t + "（0 到 1）", xlim=(0, 1.02))
fig.tight_layout(w_pad=2); fig.savefig(os.path.join(OUT, "s4_norm_three.png"), dpi=130); plt.close(fig)

# 3 门店的标准化值减去人口的标准化值
d = sorted(rows, key=lambda r: -(r["stores_01"] - r["pop_01"])); vals = [r["stores_01"] - r["pop_01"] for r in d]
fig, ax = plt.subplots(figsize=(11, 6.2)); y = range(len(d))
ax.barh(list(y), vals, color=[BLUE if v >= 0 else "#f47230" for v in vals], height=0.62)
ax.set_yticks(list(y)); ax.set_yticklabels([r["d"] for r in d]); ax.invert_yaxis(); ax.axvline(0, color=INK, lw=1)
for i, v in enumerate(vals): ax.text(v + (0.012 if v >= 0 else -0.012), i, "%+.2f" % v, va="center", ha="left" if v >= 0 else "right", color=INK, fontsize=13)
ax.set_title("门店数的标准化值 减 常住人口的标准化值", loc="left", fontsize=16, pad=10); ax.tick_params(length=0); ax.spines["left"].set_visible(False)
ax.set_xlim(min(vals) - 0.12, max(vals) + 0.12); fig.tight_layout(); fig.savefig(os.path.join(OUT, "s4_diff.png"), dpi=130); plt.close(fig)

# 4 离群值：比值做标准化
fig, axs = plt.subplots(1, 2, figsize=(15, 4.9), sharey=True)
rr = sorted(rows, key=lambda r: -r["ratio"]); names_bak = names; names = [r["d"] for r in rr]
hbars(axs[0], [r["ratio"] for r in rr], "一家星巴克对应几家瑞幸")
hbars(axs[1], mm([r["ratio"] for r in rr]), "标准化以后（0 到 1）", xlim=(0, 1.02))
axs[1].patches[0].set_color(RED); axs[0].patches[0].set_color(RED)
fig.tight_layout(w_pad=2); fig.savefig(os.path.join(OUT, "s4_outlier.png"), dpi=130); plt.close(fig); names = names_bak

# 5 两个 荔湾区 逐个字符
raw = list(csv.reader(open(os.path.join(ROOT, "01_data/raw/district_bazhuayu_20261202.csv"), encoding="utf-8-sig")))
a = [r[0] for r in raw if "荔湾区" in r[0]][0]; b = "荔湾区"
fig, ax = plt.subplots(figsize=(11, 4.6)); ax.axis("off"); ax.set_xlim(0, 11); ax.set_ylim(0, 4.6)
for row, (label, s) in enumerate((("八爪鱼采回来的", a), ("门店表里的", b))):
    yy = 3.0 - row * 2.0; ax.text(0.1, yy + 0.45, label, fontsize=15, color=GREY, va="center")
    for i, ch in enumerate(s):
        x = 3.2 + i * 1.5; inv = ch == "\xa0"
        ax.add_patch(plt.Rectangle((x, yy), 1.3, 0.95, fill=True, fc="#FFF6CC" if inv else "white", ec=RED if inv else "#BFBFBF", lw=2 if inv else 1))
        ax.text(x + 0.65, yy + 0.55, "" if inv else ch, ha="center", va="center", fontsize=22, color=INK)
        ax.text(x + 0.65, yy - 0.25, "U+%04X" % ord(ch), ha="center", va="center", fontsize=12, color=RED if inv else GREY, family="DejaVu Sans Mono")
fig.savefig(os.path.join(OUT, "s4_nbsp.png"), dpi=130, bbox_inches="tight"); plt.close(fig)
print(open(os.path.join(OUT, "s4_numbers.csv"), encoding="utf-8-sig").read())

# ---- 两个教师操作的例子：用 SQL 结果里的数自己画图
import re
usda = list(csv.reader(open(os.path.join(ROOT, "01_data/raw/usda_food_table2_2015_18.csv"), encoding="utf-8-sig")))[1:]
tot = {}
for fg, var, val, _ in usda:
    if var.startswith("Total") and var.endswith("16"):
        tot[(fg.split(" (")[0].strip(), fg.split(" - ")[-1])] = float(val)
pops = ["Total population", "Children age 2–19", "Adults age 20–64", "Seniors age 65 and above",
        "Household income < 185% poverty line", "Household income 185–300% poverty line", "Household income > 300% poverty line"]
zh = ["总体", "2 到 19 岁", "20 到 64 岁", "65 岁以上", "收入低于贫困线 1.85 倍", "1.85 到 3 倍", "高于 3 倍"]
r1 = [(tot[("Added sugar", p)] * 4, tot[("Discretionary fats", p)], tot[("Discretionary oils", p)]) for p in pops]
r2 = [round(a - b - c, 2) for a, b, c in r1]
fig, axs = plt.subplots(1, 2, figsize=(15, 4.9))
x = range(7); wd = 0.26
for k, (lab, col) in enumerate((("糖", BLUE), ("脂肪", "#f47230"), ("油", "#00b894"))):
    axs[0].bar([i + (k - 1) * wd for i in x], [r[k] for r in r1], wd, color=col, label=lab)
axs[0].set_xticks(list(x)); axs[0].set_xticklabels(zh, fontsize=11, rotation=20, ha="right"); axs[0].legend(frameon=False, ncol=3, loc="upper right")
axs[0].set_title("第一轮：三列都是 克 / 千卡", loc="left", fontsize=16, pad=10); axs[0].yaxis.grid(True, color="#E6E6E6"); axs[0].set_axisbelow(True); axs[0].tick_params(length=0)
axs[1].bar(list(x), r2, 0.6, color=[BLUE if v >= 0 else "#f47230" for v in r2]); axs[1].axhline(0, color=INK, lw=1)
for i, v in enumerate(r2): axs[1].text(i, v + (0.15 if v >= 0 else -0.15), "%+.2f" % v, ha="center", va="bottom" if v >= 0 else "top", fontsize=13)
axs[1].set_xticks(list(x)); axs[1].set_xticklabels(zh, fontsize=11, rotation=20, ha="right"); axs[1].set_ylim(min(r2) - 1, max(r2) + 1)
axs[1].set_title("第二轮：糖 减 脂肪 减 油", loc="left", fontsize=16, pad=10); axs[1].tick_params(length=0); axs[1].spines["bottom"].set_visible(False)
fig.tight_layout(w_pad=3); fig.savefig(os.path.join(OUT, "s4_food_rounds.png"), dpi=130); plt.close(fig)
print("food round2", r2)

g = re.findall(r"\((\d+), '(\w+)', ([\d.]+|NULL), (\d+|NULL)\)", open(os.path.join(ROOT, "01_data/sql/07_grades.sql"), encoding="utf-8").read())
g = [(nm, float(h), float(s)) for _, nm, h, s in g if h != "NULL" and s != "NULL"]
hs, ss = [r[1] for r in g], [r[2] for r in g]
fig, axs = plt.subplots(1, 2, figsize=(15, 4.9)); x = range(len(g)); wd = 0.4
for ax, a, b, t in ((axs[0], hs, ss, "原始值：学习时间（小时）和成绩（分）"), (axs[1], mm(hs), mm(ss), "标准化以后：两列都在 0 到 1 之间")):
    ax.bar([i - wd / 2 for i in x], a, wd, color=BLUE, label="学习时间"); ax.bar([i + wd / 2 for i in x], b, wd, color="#f47230", label="成绩")
    ax.set_xticks(list(x)); ax.set_xticklabels([r[0] for r in g], fontsize=10, rotation=60, ha="right"); ax.set_title(t, loc="left", fontsize=16, pad=10)
    ax.yaxis.grid(True, color="#E6E6E6"); ax.set_axisbelow(True); ax.tick_params(length=0); ax.legend(frameon=False, ncol=2, loc="upper right")
fig.tight_layout(w_pad=3); fig.savefig(os.path.join(OUT, "s4_grades_norm.png"), dpi=130); plt.close(fig)
print("grades", len(g))
