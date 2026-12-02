# -*- coding: utf-8 -*-
"""Grasshopper Python 3 脚本元件之一：读数据。读一个从 openstreetmap.org 导出的 .osm 文件，按标签挑出元素，原样交出去。Rhino 8。

状态：已在 Windows 验证 2026-12-02（Rhino 8，香港中环 map.osm，建筑 1100 多栋）。只用标准库。

这个元件只读，不换算坐标，不生成几何。几何和上色在画布上用 Grasshopper 自带的元件搭。

元件设置（放大画布，点端口旁的加号减号；在端口名上点右键改名）
  输入（全部是 Item Access）
    osm_path  str  .osm 文件的完整路径，接一个 File Path
    element   str  way 或者 node。不接时是 way
    tag       str  挑哪些元素。building：带 building 标签的；amenity=cafe：amenity 等于 cafe 的
    key       str  要哪个标签的值，例如 height
    key2      str  再要一个，例如 building:levels。可以不接
  输出
    lon, lat  所有元素的顶点，经度和纬度，接成一长串
    count     每个元素有几个顶点。node 的话每个都是 1
    values    每个元素 key 这个标签的值，文件里怎么写就怎么给（3.5 m 这种去掉单位）；没有这个标签的是空
    values2   同上，key2 的值
    keys      挑出来的元素一共用到哪些标签，各有多少个元素写了，从多到少
    lon0, lat0  文件范围的中心点，给下一个元件当原点
    info      一句话：文件里有多少 node，way，relation，挑出来多少

relation（带内院的建筑等）这个元件不读。OSM 的坐标是 WGS-84。
"""
import os
import xml.etree.ElementTree as ET

if not osm_path or not os.path.isfile(osm_path):
    raise ValueError("找不到 .osm 文件，请把它的完整路径接到 osm_path")
element = (element or "way").strip().lower()
tag = (tag or "building").strip()
want_k, _, want_v = tag.partition("=")

nodes, picked = {}, []          # nodes: id -> (lon, lat)；picked: (顶点列表, 标签字典)
n_node = n_way = n_rel = 0
box = None
for _, el in ET.iterparse(osm_path, events=("end",)):
    if el.tag == "bounds":
        box = [float(el.get(k)) for k in ("minlon", "minlat", "maxlon", "maxlat")]
    elif el.tag == "node":
        n_node += 1
        p = (float(el.get("lon")), float(el.get("lat")))
        nodes[el.get("id")] = p
        if element == "node" and len(el):
            t = {c.get("k"): c.get("v") for c in el if c.tag == "tag"}
            if want_k in t and (not want_v or t[want_k] == want_v):
                picked.append(([p], t))
        el.clear()
    elif el.tag == "way":
        n_way += 1
        if element == "way":
            t = {c.get("k"): c.get("v") for c in el if c.tag == "tag"}
            if want_k in t and (not want_v or t[want_k] == want_v):
                pts = [nodes[c.get("ref")] for c in el if c.tag == "nd" and c.get("ref") in nodes]
                if len(pts) >= 2:
                    picked.append((pts, t))
        el.clear()
    elif el.tag == "relation":
        n_rel += 1
        el.clear()



def _val(t, k):
    """标签的值原样给。只有一种情况动一下：数后面带着单位 m 的（3.5 m），去掉单位，Grasshopper 才能当数用。"""
    v = t.get(k) if k else None
    if v and v.endswith(" m") and v[:-2].replace(".", "", 1).isdigit():
        v = v[:-2]
    return v


lon, lat, count, values, values2 = [], [], [], [], []
seen = {}
for pts, t in picked:
    lon.extend(p[0] for p in pts)
    lat.extend(p[1] for p in pts)
    count.append(len(pts))
    values.append(_val(t, key))
    values2.append(_val(t, key2))
    for k in t:
        seen[k] = seen.get(k, 0) + 1
keys = ["%s  %d" % (k, n) for k, n in sorted(seen.items(), key=lambda kv: (-kv[1], kv[0]))]
if box:
    lon0, lat0 = (box[0] + box[2]) / 2.0, (box[1] + box[3]) / 2.0
elif nodes:
    lon0 = sum(p[0] for p in nodes.values()) / len(nodes)
    lat0 = sum(p[1] for p in nodes.values()) / len(nodes)
else:
    lon0 = lat0 = None
info = "%s：node %d，way %d，relation %d。挑出 %s 带 %s 的 %d 个，顶点 %d 个。© OpenStreetMap contributors, ODbL" % (
    os.path.basename(osm_path), n_node, n_way, n_rel, element, tag, len(picked), len(lon))
