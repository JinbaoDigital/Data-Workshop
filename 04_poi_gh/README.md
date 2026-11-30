# 04_poi_gh：Grasshopper 里的 POI 地图

两个 Python 3 脚本元件，其余全部用 Grasshopper 自带元件，不装插件。Rhino 8。

| 文件 | 作用 | 状态 |
|---|---|---|
| `poi_points.py` | 从 MySQL 或 CSV 读门店，输出按品牌分支的点 | 未在 Rhino 里跑过 |
| `osm_base.py` | 读 `osm_base.json`，输出路网和河流 | 未在 Rhino 里跑过 |
| `poi_map.gh` | 课上发的成品，Windows 端按下面的画布搭出来后存这里 | 还没有 |

## 画布分五组，从左到右

1. **输入**：`File Path`（store.csv）、`File Path`（osm_base.json）、`Boolean Toggle` use_mysql、`Panel` sql、`Boolean Toggle` use_gcj、两个 `Number Slider` 或 `Panel` 给 lon0 和 lat0。
2. **读数据**：`poi_points`、`osm_base` 两个脚本元件。把 `.py` 的内容贴进元件，按文件头的说明加端口、改名、设 Type Hint。
3. **底图**：`roads` 四个分支各接一个 `Custom Preview`，线宽靠颜色深浅区分：灰 `6B6B6B` 到浅灰 `BFBFBF`；`rivers` 用浅蓝灰。
4. **门店**：`pts` 接 `Circle`（半径滑块，默认 150 m）再接 `Boundary Surfaces`，每个分支配一种颜色。颜色用 `Colour Swatch` 合成一个列表后 `Graft`，和分支一一对应。品牌名用 `Text Tag` 或图例 `Legend`。
5. **一个分析**：取瑞幸那一支和星巴克那一支，`Closest Point` 求每家瑞幸到最近一家星巴克的距离，`Line` 连起来，`Gradient` 按距离上色；`Panel` 里看距离的中位数。

第 5 组是课上最后 15 分钟的内容，前四组做完就已经有一张地图。

## 两个要在课上让学生亲手拨的开关

- `use_gcj`：拨到 True，门店整体挪开约 600 m，不再落在路上。再拨回 False。这一下说明高德坐标为什么要先换算。
- `sql`：把 `SELECT * FROM v_map` 改成 `SELECT * FROM v_map WHERE district = '天河区'`，地图只剩天河。数据库在这里起作用。

## 出图

Rhino 视图设成 Top，平行投影；`Bake` 到按品牌分的图层后可以导出 PDF 或 AI 去排版。图上写明：门店数据来自高德开放平台（取数日期），底图 © OpenStreetMap contributors。

## 已知要核对的

- `# r: pymysql` 在学生机器上能不能装上（网络、权限）。装不上就走 CSV。
- Rhino 8 脚本元件里输出 `DataTree[object]` 是否按预期分支；不行就改成每个品牌一个输出端口。
- `to_local` 是等距圆柱近似，离原点 30 km 处距离误差约 11 m（`01_data/tests/test_coord.py` 的输出），画城市尺度的图够用，不能拿来量精确距离。
