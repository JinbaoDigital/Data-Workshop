# 03_rawgraphs：桑基图和冲积图

状态：云端凭印象写的步骤，界面上的字以实际看到的为准。

网址 https://app.rawgraphs.io/ 。数据只在浏览器里处理，不上传。打不开时用本机搭的那一份（TASKS A8）。

## 桑基图（两层：品牌到行政区）

1. 用记事本打开 `01_data/clean/flow.csv`，全选复制，贴进第一步。确认认出三列：source 文字，target 文字，value 数字。
2. 第二步选 Sankey Diagram。
3. 第三步：source 拖到来源，target 拖到去向，value 拖到大小。
4. 第四步：节点按大小排序；左边三个品牌用三种颜色，和 Power BI 里一致；宽 1200，高 800。
5. 第五步导出 SVG，存成 `03_rawgraphs/flow_sankey.svg`。

## 冲积图（三层：品牌，行政区，商圈）

1. 贴 `flow3.csv`。
2. 选 Alluvial Diagram。
3. brand、district、business_area 依次拖进 Steps，stores 拖进 Size。
4. 太密就回 MySQL 改 `v_flow3`，只留门店数前十的商圈，重新导出再贴。
5. 导出 `03_rawgraphs/flow3_alluvial.svg`。

## 课上要说清的一点

RAWGraphs 每种图要的数据形状不一样，图库里每张图下面都写着它要哪几种列。图出不来或者不对，先看贴进去的表的形状。
