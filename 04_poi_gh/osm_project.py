# -*- coding: utf-8 -*-
"""Grasshopper Python 3 脚本元件之二：对齐坐标系。把经纬度换成以一个原点为中心的米。Rhino 8。

状态：已在 Windows 验证 2026-12-02（Rhino 8）。只用标准库。

元件设置
  输入
    lon, lat    float，List Access（在端口名上点右键，选 List Access）。经度和纬度
    lon0, lat0  float，Item Access。原点，接 osm_read 的 lon0，lat0
    from_gcj    bool，Item Access。输入是高德、腾讯的 GCJ-02 坐标时拨到 True，先换回 WGS-84 再算。不接时是 False
  输出
    x, y        米。x 向东，y 向北。接 Construct Point 的 X 和 Y

算法：等距圆柱投影。1 度纬度约 111195 米，经度方向再乘原点纬度的余弦。几公里的范围内误差在厘米到分米。
几份数据要叠在一起，用同一个原点：都接同一个 osm_read 的 lon0，lat0。
"""
import math

R_EARTH = 6371008.8
A, EE = 6378245.0, 0.00669342162296594323       # GCJ-02 用的椭球


def _dlat(x, y):
    r = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * math.sqrt(abs(x))
    r += (20.0 * math.sin(6.0 * x * math.pi) + 20.0 * math.sin(2.0 * x * math.pi)) * 2.0 / 3.0
    r += (20.0 * math.sin(y * math.pi) + 40.0 * math.sin(y / 3.0 * math.pi)) * 2.0 / 3.0
    r += (160.0 * math.sin(y / 12.0 * math.pi) + 320.0 * math.sin(y * math.pi / 30.0)) * 2.0 / 3.0
    return r


def _dlon(x, y):
    r = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * math.sqrt(abs(x))
    r += (20.0 * math.sin(6.0 * x * math.pi) + 20.0 * math.sin(2.0 * x * math.pi)) * 2.0 / 3.0
    r += (20.0 * math.sin(x * math.pi) + 40.0 * math.sin(x / 3.0 * math.pi)) * 2.0 / 3.0
    r += (150.0 * math.sin(x / 12.0 * math.pi) + 300.0 * math.sin(x / 30.0 * math.pi)) * 2.0 / 3.0
    return r


def wgs_to_gcj(lo, la):
    dla, dlo = _dlat(lo - 105.0, la - 35.0), _dlon(lo - 105.0, la - 35.0)
    rad = la / 180.0 * math.pi
    magic = 1 - EE * math.sin(rad) ** 2
    sq = math.sqrt(magic)
    dla = (dla * 180.0) / ((A * (1 - EE)) / (magic * sq) * math.pi)
    dlo = (dlo * 180.0) / (A / sq * math.cos(rad) * math.pi)
    return lo + dlo, la + dla


def gcj_to_wgs(lo, la):
    wlo, wla = lo, la
    for _ in range(30):                          # 迭代到差值小于 1e-9 度
        glo, gla = wgs_to_gcj(wlo, wla)
        dlo, dla = glo - lo, gla - la
        wlo, wla = wlo - dlo, wla - dla
        if abs(dlo) < 1e-9 and abs(dla) < 1e-9:
            break
    return wlo, wla


if lon0 is None or lat0 is None:
    raise ValueError("请接上原点 lon0，lat0")
lon = list(lon or [])
lat = list(lat or [])
if len(lon) != len(lat):
    raise ValueError("lon 和 lat 的个数不一样：%d，%d" % (len(lon), len(lat)))
kx = math.radians(1.0) * R_EARTH * math.cos(math.radians(float(lat0)))
ky = math.radians(1.0) * R_EARTH
x, y = [], []
for lo, la in zip(lon, lat):
    lo, la = float(lo), float(la)
    if from_gcj:
        lo, la = gcj_to_wgs(lo, la)
    x.append((lo - float(lon0)) * kx)
    y.append((la - float(lat0)) * ky)
