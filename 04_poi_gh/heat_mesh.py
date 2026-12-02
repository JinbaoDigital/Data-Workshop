# -*- coding: utf-8 -*-
"""Grasshopper Python 3 脚本元件「热力图」：把点算成一张带颜色的网格。Rhino 8，只用标准库。
状态：已在 Windows 验证 2026-12-02（Rhino 8.34）。2257 个点，cell 150：radius 300 约 1 秒，900 约 1 秒，2000 约 5.5 秒。

做法：把地面切成 cell 米见方的格子，数每格有几个点，再按 radius 米做高斯模糊。
radius 越大，热区越连成片；越小，越接近一个个点。

输入
  pts     点（接「门店」的 pts，在这个输入上右键选 Flatten）
  radius  float  扩散半径，米。建议 300 到 1500
  cell    float  格子边长，米。建议 100 到 300，越小越慢
输出
  mesh    带顶点颜色的网格，浅蓝到深蓝；密度很低的地方不画
  info    一句话：画了几个面，最密的地方在哪
"""
import math

import Rhino.Geometry as rg
import System.Drawing as sd

radius = 900.0 if radius is None else max(50.0, float(radius))
cell = 150.0 if cell is None else max(50.0, float(cell))


def as_point(p):
    # 输入端口没设 Type Hint 时，Grasshopper 传进来的是点的编号，要换回坐标
    if hasattr(p, "X"):
        return p
    import rhinoscriptsyntax as rs
    return rs.coerce3dpoint(p)


P = [q for q in (as_point(p) for p in (pts or []) if p is not None) if q is not None]
if not P:
    raise ValueError("pts 是空的")

x0 = min(p.X for p in P)
y0 = min(p.Y for p in P)

# 只记有数的格子：键是（列，行），值是密度
count = {}
for p in P:
    key = (int((p.X - x0) / cell), int((p.Y - y0) / cell))
    count[key] = count.get(key, 0.0) + 1.0

# 高斯模糊分两次做：先横着，再竖着。超过 2.5 倍 radius 的地方当作 0
k = max(1, int(2.5 * radius / cell))
if (2 * k + 1) ** 2 * len(count) > 60000000:
    raise ValueError("算不动：把 cell 调大，或者把 radius 调小")
w = [math.exp(-0.5 * (i * cell / radius) ** 2) for i in range(-k, k + 1)]
s = sum(w)
w = [v / s for v in w]

rows = {}
for (i, j), v in count.items():
    for d in range(-k, k + 1):
        key = (i + d, j)
        rows[key] = rows.get(key, 0.0) + v * w[d + k]
grid = {}
for (i, j), v in rows.items():
    for d in range(-k, k + 1):
        key = (i, j + d)
        grid[key] = grid.get(key, 0.0) + v * w[d + k]

flat = sorted(grid.values())
vmax = flat[int(len(flat) * 0.999)] if flat else 1.0
STOPS = [(0.0, (232, 241, 252)), (0.25, (158, 199, 243)), (0.5, (70, 140, 222)),
         (0.75, (23, 82, 168)), (1.0, (10, 47, 102))]


def color(t):
    t = max(0.0, min(1.0, t)) ** 0.55
    for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
        if t <= b:
            u = (t - a) / (b - a)
            return sd.Color.FromArgb(*[int(ca[i] + (cb[i] - ca[i]) * u) for i in range(3)])
    return sd.Color.FromArgb(*STOPS[-1][1])


mesh = rg.Mesh()
cut = 0.03 * vmax          # 低于这个密度的地方不画，边缘就不会是一个方框
index = {}                 # 每个格子中心是一个顶点，相邻的面共用顶点，颜色才会平滑过渡
for (i, j), v in grid.items():
    if v >= cut:
        index[(i, j)] = mesh.Vertices.Count
        mesh.Vertices.Add(x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell, -1.0)
        mesh.VertexColors.Add(color(v / vmax))
for (i, j), a in index.items():
    b, c, d = index.get((i + 1, j)), index.get((i + 1, j + 1)), index.get((i, j + 1))
    if b is not None and c is not None and d is not None:
        mesh.Faces.AddFace(a, b, c, d)

(bi, bj), bv = max(grid.items(), key=lambda t: t[1])
info = "画了 %d 个面；radius %.0f 米，cell %.0f 米；最密处在 x %.0f，y %.0f" % (
    mesh.Faces.Count, radius, cell, x0 + (bi + 0.5) * cell, y0 + (bj + 0.5) * cell)
