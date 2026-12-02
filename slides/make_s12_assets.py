# -*- coding: utf-8 -*-
"""第 1、2 段（为什么要可视化，数据是什么）用的图。
用法：python slides/make_s12_assets.py <《信息化时代》PDF> <datasaurus.tsv>
  1. 把 PDF 的指定页渲染成 JPG，裁掉四周白边，存 assets/cases/a_NN.jpg（需要 pdftoppm）
  2. 自己画两张图：全球数据量，Datasaurus
Datasaurus 数据：https://github.com/jumpingrivers/datasauRus （inst/extdata/DatasaurusDozen-Long.tsv）
"""
import csv, os, sys, subprocess, tempfile, statistics as st
from PIL import Image, ImageChops
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "assets", "cases"); os.makedirs(OUT, exist_ok=True)
for f in ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "C:/Windows/Fonts/msyh.ttc"):
    if os.path.exists(f):
        fm.fontManager.addfont(f); plt.rcParams["font.family"] = fm.FontProperties(fname=f).get_name(); break
plt.rcParams.update({"axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": "#BFBFBF",
                     "xtick.color": "#6B6B6B", "ytick.color": "#1C1C1C", "font.size": 15, "axes.unicode_minus": False})
INK, GREY, BLUE, PALE = "#1C1C1C", "#6B6B6B", "#257de0", "#c9ddf6"

PAGES = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35,
         37, 38, 39, 40, 41, 44, 45, 46, 47, 48, 50, 53, 54, 56, 58, 59, 66, 67, 68, 69]
if len(sys.argv) > 1:
    tmp = tempfile.mkdtemp()
    for p in PAGES:
        subprocess.run(["pdftoppm", "-png", "-r", "130", "-f", str(p), "-l", str(p), sys.argv[1], os.path.join(tmp, "p")],
                       check=True, stderr=subprocess.DEVNULL)
        src = [f for f in os.listdir(tmp) if f.startswith("p-") and int(f[2:-4]) == p][0]
        im = Image.open(os.path.join(tmp, src)).convert("RGB")
        box = ImageChops.difference(im, Image.new("RGB", im.size, (255, 255, 255))).point(lambda v: 255 if v > 12 else 0).getbbox()
        if box:
            m = 12; box = (max(box[0] - m, 0), max(box[1] - m, 0), min(box[2] + m, im.width), min(box[3] + m, im.height)); im = im.crop(box)
        im.save(os.path.join(OUT, "a_%02d.jpg" % p), quality=86)
    # 第 1 段用原课件的版式：整页不裁，图撑满
    for p in [q for q in PAGES if q <= 41]:
        subprocess.run(["pdftoppm", "-png", "-r", "150", "-f", str(p), "-l", str(p), sys.argv[1], os.path.join(tmp, "f")],
                       check=True, stderr=subprocess.DEVNULL)
        src = [f for f in os.listdir(tmp) if f.startswith("f-") and int(f[2:-4]) == p][0]
        Image.open(os.path.join(tmp, src)).convert("RGB").save(os.path.join(OUT, "full_%02d.jpg" % p), quality=88)
    print("pages", len(PAGES))

# ---- 全球数据量。只画查得到出处的年份
yrs = [("2010", 2), ("2012", 6.5), ("2020", 64.2), ("2021", 79), ("2023", 120), ("2024", 149), ("2025", 181)]
fig, ax = plt.subplots(figsize=(13, 5.2))
ax.bar([y for y, _ in yrs], [v for _, v in yrs], 0.62, color=[BLUE] * 6 + [PALE])
for i, (y, v) in enumerate(yrs): ax.text(i, v + 3, ("%g" % v), ha="center", fontsize=15, color=INK)
ax.set_ylabel("泽字节 ZB", color=GREY); ax.yaxis.grid(True, color="#E6E6E6"); ax.set_axisbelow(True); ax.tick_params(length=0)
ax.text(6, 181 + 16, "预测值", ha="center", fontsize=13, color=GREY); ax.set_ylim(0, 215)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "s1_data_growth.png"), dpi=130); plt.close(fig)

# ---- Datasaurus
if len(sys.argv) > 2:
    d = {}
    for r in csv.DictReader(open(sys.argv[2], encoding="utf-8"), delimiter="\t"):
        d.setdefault(r["dataset"], []).append((float(r["x"]), float(r["y"])))
    def corr(p):
        xs, ys = zip(*p); mx, my = st.mean(xs), st.mean(ys)
        return sum((a - mx) * (b - my) for a, b in p) / (len(p) - 1) / st.stdev(xs) / st.stdev(ys)
    names = ["dino", "star", "circle", "bullseye", "x_shape"]
    fig, axs = plt.subplots(1, 5, figsize=(16, 4.3))
    for ax, k in zip(axs, names):
        xs, ys = zip(*d[k]); ax.scatter(xs, ys, s=11, color=BLUE)
        ax.set_xlim(0, 105); ax.set_ylim(0, 105); ax.set_aspect("equal"); ax.set_xticks([]); ax.set_yticks([])
        ax.set_xlabel("x 均值 %.2f   y 均值 %.2f\nx 标准差 %.2f   y 标准差 %.2f\n相关系数 %.2f" % (st.mean(xs), st.mean(ys), st.stdev(xs), st.stdev(ys), corr(d[k])),
                      fontsize=12.5, color=INK, labelpad=10)
        for s in ax.spines.values(): s.set_visible(True)
    fig.tight_layout(w_pad=1.2); fig.savefig(os.path.join(OUT, "s1_datasaurus.png"), dpi=130); plt.close(fig)
    for k in names:
        xs, ys = zip(*d[k]); print(k, len(xs), round(st.mean(xs), 2), round(st.mean(ys), 2), round(st.stdev(xs), 2), round(st.stdev(ys), 2), round(corr(d[k]), 2))
