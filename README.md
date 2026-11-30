# Data-Workshop

GAFA_MSc-PhD_Workshop

《数字技术：把材料与方法用准》下午工作坊的教材：从一份真实数据做到四张图表和一张地图。
MySQL 做中枢，Power BI、RAWGraphs、Grasshopper 三种输出。例子是广州三个连锁咖啡品牌的门店。

## 先读

| 文件 | 给谁 |
|---|---|
| `BRIEF.md` | 所有人：课程结构、写法规则、边界、已知风险 |
| `TASKS_windows.md` | Windows 上的 Claude Code：逐项任务清单 |
| `CLAUDE.md` | Claude Code 进这个仓库时自动读的规则 |
| `00_prep/notice.md` | 给学生的课前通知草稿 |

## 目录

```
00_prep/        课前通知
01_data/        scripts 取数和换算   sql 五个 SQL 文件   raw 原始数据   clean 导出结果   tests 自检
02_powerbi/     步骤；workshop.pbix（待做）
03_rawgraphs/   步骤；导出的 SVG（待做）
04_poi_gh/      两个 GhPython 元件源码；poi_map.gh（待做）
slides/         pages.js 页面内容   build_deck.js 构建   shots.tsv 截图清单   lib 版式库（勿改）
tools/          shot.ps1 截图脚本
handout/        课上发的一页纸（待做）
数据工作坊_课件.pptx   当前构建结果
```

## 现在的状态（2026-12-01）

云端写好了全部草稿，**没有任何一段在真实环境里跑过**：

- 能在云端自检并通过的：坐标换算的往返和量级（`01_data/tests/test_coord.py`）、课件构建（58 页，截图位是占位框）、课件文字检查（禁用写法 0）。
- 没跑过的：两个取数脚本、五个 SQL 文件、两个 GhPython 元件、截图脚本。
- 课件里凭印象写的软件界面文字，要对着截图改。
- 还没有的数据：`district.csv` 和 `brand_quarter.csv` 只有表头。

## 还没定的事（教师）

日期、教室、人数；例子是否用广州连锁咖啡；学生的 Rhino 版本；Mac 同学的比例。
