# -*- coding: utf-8 -*-
"""香港中环体块底图一段用的图和数。全部从仓库里的真实数据算，不联网。
用法：python slides/make_hk_assets.py
输入：01_data/raw/osm_area_hk_central_20261202.json
输出：slides/assets/cases/hk_ifc2_nodes.png，hk_footprints.png，hk_numbers.json
"""
import json, math, os, collections
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Polygon, Patch
from matplotlib.collections import PatchCollection

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..")
OUT = os.path.join(HERE, "assets", "cases")
for f in ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "C:/Windows/Fonts/msyh.ttc"):
    if os.path.exists(f):
        fm.fontManager.addfont(f); plt.rcParams["font.family"] = fm.FontProperties(fname=f).get_name(); break
plt.rcParams.update({"axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": "#BFBFBF",
                     "xtick.color": "#6B6B6B", "ytick.color": "#6B6B6B", "font.size": 14, "axes.unicode_minus": False})
INK, GREY, BLUE, PALE, RED = "#1C1C1C", "#6B6B6B", "#257de0", "#9ec5f3", "#E2352B"
R_EARTH = 6371008.8
D = json.load(open(os.path.join(ROOT, "01_data/raw/osm_area_hk_central_20261202.json"), encoding="utf-8"))
lon0, lat0 = D["center"]; cos0 = math.cos(math.radians(lat0))
def xy(lon, lat): return math.radians(lon - lon0) * R_EARTH * cos0, math.radians(lat - lat0) * R_EARTH
NUM = {}

# 一栋楼：国际金融中心二期
b = [x for x in D["buildings"] if "Two International Finance" in x.get("name", "")][0]
pts = [xy(lon, lat) for lon, lat in b["pts"]]
NUM["ifc2"] = dict(id=b["id"], n_pts=len(b["pts"]), first_lonlat=b["pts"][0], first_xy=[round(v, 1) for v in pts[0]],
                   height=b["height"], levels=b["levels"], h_src=b["h_src"], kind=b["kind"],
                   area=round(abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(pts, pts[1:]))) / 2))
fig, ax = plt.subplots(figsize=(7.6, 7.0))
ax.add_patch(Polygon(pts, closed=True, facecolor="#dbe9fb", edgecolor=BLUE, lw=2))
for i, (x, y) in enumerate(pts[:-1]):
    ax.scatter([x], [y], s=46, color=BLUE, zorder=3)
    ax.text(x, y, " %d" % (i + 1), fontsize=11, color=INK, va="bottom")
ax.scatter([pts[0][0]], [pts[0][1]], s=120, facecolor="none", edgecolor=RED, lw=2, zorder=4)
ax.set_aspect("equal"); ax.set_xlabel("向东，米（原点是取数的中心点）", color=GREY); ax.set_ylabel("向北，米", color=GREY)
ax.xaxis.grid(True, color="#EEEEEE"); ax.yaxis.grid(True, color="#EEEEEE"); ax.set_axisbelow(True); ax.tick_params(length=0)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "hk_ifc2_nodes.png"), dpi=130); plt.close(fig)

# 全部轮廓，按高度数据的来源上色
COL = {"height": "#0b4f9e", "levels": "#6aa9ec", "none": "#d0d0d0"}
fig, ax = plt.subplots(figsize=(9.6, 8.2))
for src in ("none", "levels", "height"):
    ax.add_collection(PatchCollection([Polygon([xy(lon, lat) for lon, lat in x["pts"]], closed=True) for x in D["buildings"] if x["h_src"] == src],
                                      facecolor=COL[src], edgecolor="white", linewidth=0.3))
ax.add_patch(plt.Circle((0, 0), D["radius"], fill=False, edgecolor="#BFBFBF", lw=1))
cov = D["height_coverage"]
ax.legend(handles=[Patch(color=COL["height"], label="有 height   %d 栋" % cov["height"]), Patch(color=COL["levels"], label="只有层数   %d 栋" % cov["levels"]),
                   Patch(color=COL["none"], label="两个都没有   %d 栋" % cov["none"])], frameon=False, loc="upper left", bbox_to_anchor=(0.98, 1.0), fontsize=14)
r = D["radius"] + 30; ax.set_xlim(-r, r); ax.set_ylim(-r, r); ax.set_aspect("equal"); ax.axis("off")
fig.tight_layout(); fig.savefig(os.path.join(OUT, "hk_footprints.png"), dpi=130, bbox_inches="tight"); plt.close(fig)

NUM["kinds"] = collections.Counter(x["kind"] for x in D["buildings"]).most_common(6)
NUM["roads"] = collections.Counter(x["kind"] for x in D["roads"]).most_common(6)
NUM["pois"] = collections.Counter(x["kind"] for x in D["pois"]).most_common()
NUM["named"] = sum(1 for x in D["buildings"] if x["name"])
NUM["pts_total"] = sum(len(x["pts"]) for x in D["buildings"])
NUM["keys"] = list(D.keys()); NUM["source"] = D["source"]; NUM["bytes"] = os.path.getsize(os.path.join(ROOT, "01_data/raw/osm_area_hk_central_20261202.json"))
json.dump(NUM, open(os.path.join(OUT, "hk_numbers.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps(NUM, ensure_ascii=False))
