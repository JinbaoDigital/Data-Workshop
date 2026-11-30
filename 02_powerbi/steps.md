# 02_powerbi：三张图和联动

状态：云端凭印象写的步骤，界面上的字以 Windows 上实际看到的为准，做的时候逐条改。

成品存成 `workshop.pbix`。

## 连数据库

1. 主页，获取数据，更多，搜 MySQL，选 MySQL 数据库，连接。
2. 第一次会提示缺驱动。按提示下载安装，重开 Power BI。（驱动的名字和版本记到 TASKS A5）
3. 服务器 `localhost`，数据库 `workshop`。数据连接模式选导入。
4. 凭据页左边切到数据库，用户名 `reader`，密码 `workshop`（`05_user.sql` 建的只读账号）。
5. 导航器里勾 `v_share`、`v_structure`、`v_trend`，加载。

## 三张图

| 图 | 视图 | 字段放哪 | 标题 |
|---|---|---|---|
| 饼图 | v_share | 图例 brand，值 stores | 广州三个品牌的门店占比 |
| 堆积条形图 | v_structure | 轴 district，值 stores，图例 brand | 各区门店数和品牌构成 |
| 折线图 | v_trend | 横轴 quarter，纵轴 stores，图例 brand | 季度期末门店数，口径见 scope |

- 条形图按 stores 从大到小排。
- quarter 是文字，按字母顺序排正好是时间顺序；确认横轴没有被当成数字汇总。
- 三张图里同一个品牌用同一种颜色。底色白，网格线浅灰，去掉不必要的边框和阴影。
- 标题写陈述句；数据来源和取数日期写在页面底部一行小字。

## 联动

三张图在同一页。点饼图的一块，另两张图突出同一个品牌。v_trend 和另外两个视图之间要有关系才能联动：
在模型视图里把三个视图的 `brand` 连起来（或建一张只有 brand 一列的小表做中间表）。这一步在 Windows 上试，
把实际可行的做法写回这里；如果太绕，课上只演示饼图和条形图之间的联动，课件第 36 页的说法跟着改。

## Mac 同学

这一段 Mac 上做不了。他们和 Windows 同学同组看；课后可以用 RAWGraphs 把同样三张图做出来
（Pie chart、Stacked bar chart、Line chart），数据用 Workbench 导出的 CSV。
