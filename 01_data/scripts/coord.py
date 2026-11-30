# -*- coding: utf-8 -*-
"""坐标换算，只用标准库。Python 3 和 Rhino 7 的 IronPython 2.7 都能跑。

三套坐标：
  WGS-84  OpenStreetMap、GPS 用的经纬度
  GCJ-02  高德返回的经纬度，在 WGS-84 上加了一个非线性偏移，广州一带偏约 500 m
  BD-09   百度返回的经纬度，在 GCJ-02 上再偏一次

gcj_to_wgs 用迭代求逆，误差小于 1e-7 度（约 1 cm）。
to_local 把 WGS-84 经纬度换成以 (lon0, lat0) 为原点的米，供 Grasshopper 画图。
"""
from __future__ import division
import math

A = 6378245.0                    # GCJ-02 用的克拉索夫斯基椭球长半轴
EE = 0.00669342162296594323      # 第一偏心率平方
X_PI = math.pi * 3000.0 / 180.0
R_EARTH = 6371008.8              # 平均地球半径，米


def out_of_china(lon, lat):
    return not (73.66 < lon < 135.05 and 3.86 < lat < 53.55)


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


def wgs_to_gcj(lon, lat):
    """WGS-84 到 GCJ-02。中国范围以外原样返回。"""
    if out_of_china(lon, lat):
        return lon, lat
    dlat = _dlat(lon - 105.0, lat - 35.0)
    dlon = _dlon(lon - 105.0, lat - 35.0)
    rad = lat / 180.0 * math.pi
    magic = 1 - EE * math.sin(rad) ** 2
    sq = math.sqrt(magic)
    dlat = (dlat * 180.0) / ((A * (1 - EE)) / (magic * sq) * math.pi)
    dlon = (dlon * 180.0) / (A / sq * math.cos(rad) * math.pi)
    return lon + dlon, lat + dlat


def gcj_to_wgs(lon, lat, tol=1e-9, max_iter=30):
    """GCJ-02 到 WGS-84，迭代求逆。"""
    if out_of_china(lon, lat):
        return lon, lat
    wlon, wlat = lon, lat
    for _ in range(max_iter):
        glon, glat = wgs_to_gcj(wlon, wlat)
        dlon, dlat = glon - lon, glat - lat
        wlon -= dlon
        wlat -= dlat
        if abs(dlon) < tol and abs(dlat) < tol:
            break
    return wlon, wlat


def bd_to_gcj(lon, lat):
    """BD-09 到 GCJ-02。"""
    x, y = lon - 0.0065, lat - 0.006
    z = math.sqrt(x * x + y * y) - 0.00002 * math.sin(y * X_PI)
    theta = math.atan2(y, x) - 0.000003 * math.cos(x * X_PI)
    return z * math.cos(theta), z * math.sin(theta)


def gcj_to_bd(lon, lat):
    z = math.sqrt(lon * lon + lat * lat) + 0.00002 * math.sin(lat * X_PI)
    theta = math.atan2(lat, lon) + 0.000003 * math.cos(lon * X_PI)
    return z * math.cos(theta) + 0.0065, z * math.sin(theta) + 0.006


def bd_to_wgs(lon, lat):
    return gcj_to_wgs(*bd_to_gcj(lon, lat))


def to_local(lon, lat, lon0, lat0):
    """WGS-84 经纬度到本地平面坐标（米），原点 (lon0, lat0)，x 向东，y 向北。

    等距圆柱近似：城市尺度够用，离原点 30 km 处的误差见 tests/test_coord.py 的输出。
    """
    x = math.radians(lon - lon0) * R_EARTH * math.cos(math.radians(lat0))
    y = math.radians(lat - lat0) * R_EARTH
    return x, y


def haversine(lon1, lat1, lon2, lat2):
    """两点球面距离，米。"""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 2 * R_EARTH * math.asin(math.sqrt(a))
