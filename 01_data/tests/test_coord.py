# -*- coding: utf-8 -*-
"""python 01_data/tests/test_coord.py    不需要网络，不需要第三方包。"""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "scripts"))
import coord  # noqa: E402

GZ = (113.3245, 23.1064)   # 广州塔附近，WGS-84，用作本地坐标原点


def test_roundtrip():
    worst = 0.0
    for dlon in (-0.4, -0.1, 0.0, 0.2, 0.5):
        for dlat in (-0.5, -0.1, 0.0, 0.3, 0.7):
            lon, lat = GZ[0] + dlon, GZ[1] + dlat
            g = coord.wgs_to_gcj(lon, lat)
            w = coord.gcj_to_wgs(*g)
            worst = max(worst, coord.haversine(lon, lat, *w))
    assert worst < 0.01, worst
    return worst


def test_offset_size():
    g = coord.wgs_to_gcj(*GZ)
    d = coord.haversine(GZ[0], GZ[1], g[0], g[1])
    assert 300 < d < 800, d      # 广州一带 GCJ-02 偏移的量级
    return d


def test_bd_roundtrip():
    g = coord.wgs_to_gcj(*GZ)
    b = coord.gcj_to_bd(*g)
    g2 = coord.bd_to_gcj(*b)
    d = coord.haversine(g[0], g[1], g2[0], g2[1])
    assert d < 1.0, d
    return d, coord.haversine(g[0], g[1], b[0], b[1])


def test_local_error():
    """等距圆柱近似和球面距离的差，分别在 10、30、60 km 处。"""
    out = []
    for km in (10, 30, 60):
        worst = 0.0
        for brg in range(0, 360, 15):
            d = km * 1000.0
            lat = GZ[1] + math.degrees(d * math.cos(math.radians(brg)) / coord.R_EARTH)
            lon = GZ[0] + math.degrees(d * math.sin(math.radians(brg)) / (coord.R_EARTH * math.cos(math.radians(GZ[1]))))
            x, y = coord.to_local(lon, lat, *GZ)
            worst = max(worst, abs(math.hypot(x, y) - coord.haversine(GZ[0], GZ[1], lon, lat)))
        out.append((km, worst))
    assert out[1][1] < 60, out
    return out


if __name__ == "__main__":
    print("往返误差 最大 %.5f m" % test_roundtrip())
    print("广州塔处 WGS-84 到 GCJ-02 偏移 %.0f m" % test_offset_size())
    d, off = test_bd_roundtrip()
    print("BD-09 往返误差 %.3f m，GCJ-02 到 BD-09 偏移 %.0f m" % (d, off))
    for km, e in test_local_error():
        print("本地平面坐标 离原点 %d km 处距离误差 最大 %.1f m" % (km, e))
    print("OK")
