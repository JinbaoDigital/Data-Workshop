# -*- coding: utf-8 -*-
"""fetch_osm_area.py 的自检，不需要网络。下面的几个元素是手写的测试样例，形状照 Overpass 的返回，不是真实数据。
用法：python 01_data/tests/test_osm_area.py
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "scripts"))
import fetch_osm_area as f

assert f.num("12") == 12.0 and f.num("12.5 m") == 12.5 and f.num("abc") is None and f.num(None) is None
assert f.height_of({"height": "45 m", "building:levels": "3"}) == (45.0, "height")
assert f.height_of({"building:levels": "10"}) == (30.0, "levels")
assert f.height_of({"building": "yes"}) == (None, "none")
assert f.height_of({"height": "0"}) == (None, "none")

sq = [{"lat": 0, "lon": 0}, {"lat": 0, "lon": 1}, {"lat": 1, "lon": 1}, {"lat": 0, "lon": 0}]
b = f.simplify("building", [
    {"type": "way", "id": 1, "tags": {"building": "office", "building:levels": "20"}, "geometry": sq},
    {"type": "way", "id": 2, "tags": {"building": "yes"}, "geometry": sq[:3]},          # 没闭合，丢掉
])
assert len(b) == 1 and b[0]["height"] == 60.0 and b[0]["h_src"] == "levels" and b[0]["kind"] == "office"
r = f.simplify("building_rel", [{"type": "relation", "id": 3, "tags": {"building": "yes", "height": "100"},
     "members": [{"type": "way", "role": "outer", "geometry": sq}, {"type": "way", "role": "inner", "geometry": sq}]}])
assert len(r) == 1 and r[0]["height"] == 100.0
assert f.simplify("road", [{"type": "way", "id": 4, "tags": {"highway": "primary"}, "geometry": sq[:2]}])[0]["kind"] == "primary"
p = f.simplify("poi", [{"type": "node", "id": 5, "lat": 1.0, "lon": 2.0, "tags": {"amenity": "cafe", "name": "x"}}])
assert p == [{"lon": 2.0, "lat": 1.0, "kind": "cafe", "name": "x"}]
print("fetch_osm_area 自检通过")
