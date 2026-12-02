/*
 * pages_s58.js — 第三版课件第 5 到 8 段新加的案例页。按组导出，由 pages_v3.js 插到第二版操作页的前后。
 * 版式 plate：原页整页撑满，下面一行灰色出处，讲解在备注里。
 *   A = 《信息化时代：面对数据的囚笼》（assets/cases/full_NN.jpg）
 *   W = 从刘再行《信息与可视化设计》讲义 PDF 里取出的原图（assets/cases/w_NNN.jpg），页面上只写原作者
 */
"use strict";
module.exports = ({ n }) => {
  const A = (page, title, ref, notes) => ({ t: "plate", img: "full_" + String(page).padStart(2, "0") + ".jpg", title, ref, notes });
  // X = 从 Behance 上选的当代信息图（assets/cases/x_*.jpg），出处写设计者和项目名
  const X = (f, title, ref, notes) => ({ t: "plate", img: "x_" + f + ".jpg", title, ref, notes });
  const W = (i, title, ref, notes) => ({ t: "plate", img: "w_" + i + ".jpg", title, ref: ref || undefined, notes });

  // ───── 5 数据库：插在 数据库 段首之后
  const db = [
    A(61, "关系代数：输入是表，输出还是表", "Codd, E. F. (1970). A relational model of data for large shared data banks. Communications of the ACM, 13(6), 377–387",
      "1970 年 IBM 的 Codd 提出关系模型：数据放在表里，对表做的每一种操作，结果仍然是一张表。操作只有几种：选列，筛行，排序，分组汇总，把两张表接起来。下午写的每一句 SQL 都是这几种操作的组合。"),
    A(70, "一张表和描述它的表", null,
      "左边是数据：一行一位员工。右边是元数据：每一列叫什么，什么类型，什么含义。数据库把这两样都存着，在 Workbench 左边的 SCHEMAS 里点开一张表看到的就是右边这种信息。"),
    A(71, "SQL：向数据库提问的语言", null,
      "很多人，很多应用，同时要读写同一份数据，所以数据放在数据库里。和数据库说话用的语言叫 SQL，全称 Structured Query Language，读作 S-Q-L 或者 sequel。"),
    A(72, "一台服务器，几个数据库，每个库里几张表", null,
      "层级从上到下：服务器，数据库，schema，表。在 MySQL 里 database 和 schema 是同一个意思。下午的咖啡数据在 workshop 库里，美国食物的例子在 usda_food 库里，成绩的例子在 class_grades 库里，三个库在同一台服务器上。"),
    A(73, "三层：看到的，逻辑的，物理的", null,
      "最上面是使用者看到的视图，中间是表、关系、函数这些逻辑上的东西，最下面是硬盘上的文件。写 SQL 只和上面两层打交道，文件怎么存由数据库自己管。"),
    A(76, "提问：SELECT", null,
      "向数据库问一个问题，写一句 SELECT，数据库回一张结果表。原来的表保持原样。下午的五个动作：看，筛，排，数，分组，全都是 SELECT。"),
    A(75, "一句 SELECT 的样子", null,
      "SELECT 后面写要哪几列，FROM 后面写从哪张表，WHERE 后面写留下哪些行。读的时候从 FROM 读起：从 customers 表里，留下国家是意大利的行，取名字和国家两列。"),
    A(77, "SQL 的命令分三类", null,
      "查询用 SELECT。定义结构用 CREATE，ALTER，DROP。修改数据用 INSERT，UPDATE，DELETE。下午三类都会用到：建表是第二类，装数据和清洗是第三类，其余全是第一类。"),
    A(78, "定义结构：CREATE，ALTER，DROP", null,
      "CREATE 新建一张表，写明每一列的名字和类型。ALTER 改表的结构，比如加一列。DROP 把整张表删掉，连数据一起，所以用之前想清楚。"),
    A(79, "几张表靠共同的列连在一起", null,
      "每张表有一个主键，记作 PK，它的值在表里各不相同。订单表里存着顾客的编号和商品的编号，靠这两列就能找到顾客表和商品表里对应的那一行。下午的 store 表和 district 表靠区名连起来。"),
    A(80, "修改数据：INSERT，UPDATE，DELETE", null,
      "INSERT 加几行，UPDATE 改已有的行，DELETE 删掉一些行。这三个命令直接改表里的数据。"),
    A(81, "INSERT", null, "INSERT INTO 表名，括号里是列名，VALUES 后面每个括号是一行。值的个数要和列的个数对上。下午的 02_data 脚本里全是这样的句子。"),
    A(82, "UPDATE", null, "UPDATE 表名 SET 列 = 新值 WHERE 条件。WHERE 一定要写：漏了它，整张表的每一行都会被改。"),
    A(83, "DELETE", null, "DELETE FROM 表名 WHERE 条件。同样，漏了 WHERE 就是清空整张表。稳妥的做法是先用同一个 WHERE 写一句 SELECT，看清楚选中的是哪些行，再改成 DELETE。"),
    A(84, "WHERE 里能用的运算符", null,
      "比较：等于，大于，小于。逻辑：AND，OR，NOT。范围：BETWEEN。成员：IN。模糊匹配：LIKE。下午清洗品牌名时用的是 LIKE，百分号代表任意多个字符。"),
    A(85, "数据从业务系统到报表的路", null,
      "企业里的数据从各个业务系统汇到数据仓库，整理成一个个主题的数据集市，最后变成报表。今天下午是这条路的缩小版：两份原始数据进 MySQL，整理成视图，Power BI 读视图出图。"),
    A(91, "一个现成的例子：顾客表", "Northwind 示例数据库，w3schools.com",
      "Northwind 是一个流传很广的教学数据库，讲的是一家食品贸易公司。这是它的顾客表，CustomerID 是主键。课后想多练 SQL，可以在 w3schools 的网页上直接对着这个库写查询。"),
    A(92, "商品表", "Northwind 示例数据库，w3schools.com",
      "商品表的主键是 ProductID。SupplierID 和 CategoryID 两列指向另外两张表：供应商和类别。"),
    A(93, "订单明细表：只存编号和数量", "Northwind 示例数据库，w3schools.com",
      "订单明细表里一行是某张订单里的一种商品。它只存订单号、商品号和数量，商品叫什么、多少钱，要到商品表里查。同一件事只存一处，这是关系数据库的基本做法，把表接起来用的是 JOIN。"),
  ];

  // ───── 6 图表：插在 图表 段首之后
  const chart = [
    { t: "table", title: "Bertin 的七种视觉变量",
      header: ["变量", "适合的数据类型", "今天在哪里用到"],
      rows: [
        ["位置", "N，O，Q", "柱状图的横轴，地图上的点"],
        ["大小", "O，Q", "柱子的长度，桑基图带子的宽度"],
        ["明度", "O，Q", "热力图的深浅"],
        ["色相", "N", "三个品牌三种颜色"],
        ["形状", "N", "今天没有用"],
        ["方向", "N", "今天没有用"],
        ["纹理", "N，O", "今天没有用"],
      ],
      colW: [2.2, 3.6, 6.3], size: 16,
      below: ["Bertin, J. (1967). Sémiologie graphique"],
      notes: "法国制图学家 Jacques Bertin 在 1967 年把图形能变化的方式归成七种，称为视觉变量。做图就是把数据的每一列交给其中一种。第 2 段读 Playfair 和 Minard 的图时用的就是这个办法。右边一列是今天下午的三种输出里实际用到的。" },
    { t: "table", title: "哪种编码读得最准",
      header: ["从准到粗", "编码", "例子"],
      rows: [
        ["1", "同一根轴上的位置", "柱状图，散点图"],
        ["2", "错开的轴上的位置", "并排的小图"],
        ["3", "长度，方向，角度", "堆叠柱里的一段，饼图"],
        ["4", "面积", "气泡图，树图"],
        ["5", "体积，曲率", "立体柱"],
        ["6", "明暗，色彩饱和度", "热力图，分级着色地图"],
      ],
      colW: [2.0, 4.6, 5.5], size: 16,
      below: ["Cleveland, W. S., & McGill, R. (1984). Journal of the American Statistical Association, 79(387), 531–554"],
      notes: "Cleveland 和 McGill 在 1984 年做了实验：让人估计图上两个量的比例，看哪种画法估得准。排在前面的读得准。所以要比较精确的数量时用柱状图；饼图靠角度，只适合看占了大约几成；热力图靠明暗，适合看哪里多哪里少，读具体的数要配图例。Mackinlay 在 1986 年把这个排序推广到了顺序型和名义型数据。" },
    { t: "table", title: "信息组织：五种角色，四种舞台",
      header: ["角色", "常用的图", "今天的例子"],
      rows: [
        ["比较", "柱状图，雷达图", "各区的门店数"],
        ["趋势", "折线图，面积图，河流图", "今天没有时间序列"],
        ["分布", "散点图，箱线图，地图", "门店点图，热力图"],
        ["关系", "网络图，桑基图", "品牌到各区的流向"],
        ["组成", "饼图，堆叠图，树图", "三个品牌的占比"],
      ],
      colW: [1.8, 5.0, 5.3],
      below: ["四种舞台：时间，流程，地图，层级。后面各看几个例子", "按类型查图表：datavizproject.com"],
      notes: "这是刘老师课上的讲法。角色是数据之间的五种关系，舞台是安放它们的四种结构。拿到一份数据想不出怎么画的时候，先问它是五种角色里的哪一种，再去 Data Viz Project 这样的网站按类型找图。" },
    W("057", "按想表达的关系来选图", "Abela, A. (2006). Chart suggestions: A thought-starter",
      "这张图出自 Andrew Abela。它从中间的问题出发：想表达的是比较、分布、组成还是关系，然后按变量的个数和时间点的多少一步步分下去，走到头就是一种图表。"),
  ];

  // ───── 6 之后：叙事舞台 时间，流程。插在 地图 段首之前
  const stage = [
    W("060", "叙事舞台：时间。索尼产品的时间线", null, "舞台的第一种是时间。把东西按先后排在一条线上，是最容易懂的结构。这一张把索尼几十年的产品排成一条时间线。"),
    W("062", "时间线可以弯成环", null, "一个序列首尾相接，排成了环。"),
    W("064", "环形的统计图", null, "同样是环：一圈是一个整体，颜色分出各部分。"),
    W("065", "螺旋", null, "序列很长的时候，环可以一圈圈叠成螺旋。"),
    W("068", "一行一行排开的时间", null, "按时间一行一行排开，每个图形是一个事件。"),
    W("072", "一条线串起一个个场景", null, "一条线按先后串起一个个场景，下面配着几张小图表。"),
    W("075", "一位投资者的投资历史", null, "沃伦·巴菲特的伯克希尔哈撒韦公司的资产和投资历史。横轴是时间，纵向按行业分成几条色带。"),
    W("077", "科学家的学术生涯", "Kim Albrecht，sciencepaths.kimalbrecht.com", "每条线是一位科学家的学术生涯，横轴是时间，凸起的高度是论文的影响力。它想说明的是：一位科学家影响力最大的那篇论文，出现在生涯的任何阶段都有可能。"),
    W("079", "一位歌手录过的每一首歌", "Adam McCann", "Adam McCann 把 Bruce Springsteen 录过的每一首歌画了出来，数据来自 Spotify 等来源。专辑按时间排，每张专辑画成一株植物，叶子和花各代表歌曲的一个属性。"),
    W("081", "一部剧里的感情线", null, "《老友记》六位主角十季里的感情线，时间弯成了一个环。"),
    W("082", "一年里听过的音乐", null, "一个人一年里听的音乐，画成河流图：横轴是时间，每条色带是一位音乐人，带子的宽度是听的次数。"),
    W("084", "叙事舞台：流程。用行为来叙事", "香港理工大学学生作业，指导老师：辛向阳", "舞台的第二种是流程：一件事分几步，每一步之后去哪里。"),
    W("095", "把步骤画成同心圆", null, "每个环节一个圆，圈数是这个环节里的操作次数。圈越多的地方越费事。"),
    W("097", "iOS 和 Android：每个环节只有一圈", null, "和前一页上下一比，哪一种手机在哪个环节最繁琐就出来了。"),
    X("editorial_4", "流向画在地图上", "Adam Sharratt，Editorial Infographics 2020-21，Behance", "杂志跨页上的一张流向图：带子从左边的类别流到右边地图上的地区。下午用 RAWGraphs 做的桑基图是同一种结构：门店从品牌流向各个区。"),
  ];

  // ───── 7 地图：插在 地图 段首之后
  const map = [
    A(29, "回到 John Snow：点画在地图上，才看得出那口水泵", "Snow, J. (1855). On the Mode of Communication of Cholera (2nd ed.)",
      "第 1 段看过这张图。死者的住址列成表，看不出规律；画在地图上，水泵就出来了。下面要做的门店地图是同一件事：两千多个经纬度在表里只是数字。"),
    W("100", "叙事舞台：地图。同一片城区的四种指标", null,
      "舞台的第三种是地图。四张图画的是同一片城区：建筑高度，发展程度，土地价值，土地利用率和税收。并排着比，哪里高、哪里密、哪里贵，各不相同。"),
    W("102", "失踪移民的地图", "国际移民组织 Missing Migrants Project", "国际移民组织全球移民数据分析中心发起的失踪移民记录项目。地图上标的是出事的地点。"),
    W("104", "美国的人口分布", null, "把各地的人口密度画成立起来的尖峰。地图上的高度可以拿来放数据。"),
    W("103", "日本各地樱花开放的日期", null, "颜色从南到北渐变，每一种颜色是一个日期。地图上的颜色可以拿来放数据。"),
  ];

  // ───── 8 收尾之前：层级，修饰，交互（课后读）
  const tail = [
    W("105", "叙事舞台：层级。山本耀司的宇宙", null, "舞台的第四种是层级：谁属于谁，谁围着谁。这一张以山本耀司为中心，家庭、同侪、老友、合作者、门生各成一组向外展开。"),
    W("106", "进入美国众议院的路", null, "梳理第 116 届美国众议院议员当选前的职业经历：超过三分之一有法律学位，近五分之二有商业背景。每条线是一位议员走过的路。"),
    W("107", "海平面上升到多高，淹到哪座城市", "Information is Beautiful，When Sea Levels Attack", "竖轴是海平面上升的高度，城市按会被淹到的高度从下往上排。"),
    W("109", "太空垃圾", "Federica Fragapane，BBC 委托", "BBC 委托数据艺术家 Federica Fragapane 制作。数据按离地球的距离、垃圾的类型、物体的大小和质量分了层。"),
    W("110", "经济是否已经回暖", null, "一张用航空仪表的样子做的经济数据图。形式上的比喻让读者先有兴趣，再去读数。"),
    W("112", "分类，地图和时间线放在一起（一）", null, "一组三张信息图的第一张。"),
    W("113", "分类，地图和时间线放在一起（二）", null, "第二张，以地图为主。"),
    W("114", "分类，地图和时间线放在一起（三）", null, "第三张，以时间线为主。"),
    X("constel_1", "层级画成星座", "Jerónimo García，Company Constellation，Behance", "设计者的说明：这张图画的是大型游戏公司之间的关系，母公司在中心，旗下的工作室围着它转。层级结构换了一种摆法。"),
    X("precious_1", "层级画成一片叶子", "Federica Fragapane，Precious Objects，为 Corriere della Sera 的 La Lettura 副刊 Visual Data 栏目所作，Behance", "Federica Fragapane 为意大利《晚邮报》文化副刊的数据专栏做的图。数值沿着叶脉从一个点展开。"),
    X("gender_1", "很多国家，很多指标，排成一行行", "Federica Fragapane，Tracking Gender Equality，Behance", "一张追踪性别平等进展的图。指标很多的时候，整齐地重复同一种小图形，比换很多种图表好读。"),
    X("afghan_1", "用一种图形贯穿整张图", "Federica Fragapane，Malnutrition in Afghanistan，Behance", "关于阿富汗营养不良状况的数据可视化。整张图只用一种叶片状的图形，靠数量和排列来表达。"),
    W("122", "表述与修饰：和情景相关的视觉元素", null, "数据的结构定下来以后，才轮到修饰。用和主题有关的图形来装数据，读者更容易记住。这是田老师那一讲的内容。"),
    W("124", "修饰的四个例子", null, "四张图各用了和主题相关的形象：仪表，瓶子，酒和食物，城市的剪影。"),
    X("chit_1", "图形本身就是主题", "till noon，Chit Chart，Behance", "各国捕鲸数量的图：一头鲸按比例切成几段。用和主题有关的形象来装数据。"),
    X("chit_4", "两个国家的对比，画成一枚火箭", "till noon，Chit Chart，Behance", "同一组作品里的另一张：飞到 100 公里以上的载人航天飞行次数，美国 171，俄罗斯和苏联 142。"),
    X("comp_3", "杂志单页上的信息图", "Caroline Aranha，Infographic Compilation，Behance", "一页之内的版式：标题，主图，几个大数字，小图表。颜色只用两三种。"),
    X("comp_4", "同一套版式换一个题目", "Caroline Aranha，Infographic Compilation，Behance", "同一位设计者的另一页，结构相同，配色和图形跟着主题换。"),
    X("editorial_1", "杂志跨页：一期内容里的数字", "Adam Sharratt，Editorial Infographics 2020-21，Behance", "一个跨页上放了地图、柱状图、面积图和几个大数字，用同一种红色统一起来。"),
    X("parola_1", "健康主题的跨页信息图", "Manuel Bortoletti，La Parola – Health Infographics, 2023，Behance", "人体的插图放在中间，数据和说明围在四周，标题的大字本身也是版面的一部分。"),
    X("parola_3", "同一个系列的另一期", "Manuel Bortoletti，La Parola – Health Infographics, 2023，Behance", "同一套版式。系列做下来，读者一眼认得出。"),
    X("info2225_2", "等轴测的城市插图", "Mauco Sosa，Infographics 22/25，Behance", "用等轴测的小建筑和场景来组织信息，只用绿色一个色系。"),
    W("140", "交互式信息可视化", null, "英国政府向公众公开地方开支的可视化系统。点一个圆，右边的地图跟着变。下午在 Power BI 里做的联动是同一种交互。"),
    { t: "table", title: "课后练习，和这门课的三次作业",
      header: ["这门课的作业", "要求", "今天的哪一部分用得上"],
      rows: [
        ["小作业 1", "数据基本操作，交一张数据图表", "MySQL 的五个动作，Power BI 的三张图"],
        ["小作业 2", "数据进阶操作和交互开发，做一个简单应用", "视图，Power BI 联动，Grasshopper 的开关和滑杆"],
        ["大作业", "汇报 PPT，信息可视化图表，概念展示视频", "从选题到地图的整条流程"],
      ],
      colW: [2.2, 5.0, 4.9],
      below: ["课后练习：换一个城市，或者换三个品牌，把今天的流程从头走一遍"],
      notes: "这张表把今天下午的内容和刘老师课上的三次作业对起来。课后的练习是把整条流程自己走一遍：改一下取数脚本里的城市或者品牌，重新取数，进 MySQL，出图，上地图。遇到报错先看附录的那一页。" },
  ];

  const refs = { t: "references", title: "参考文献：案例和概念",
    refs: [
      "Anscombe, F. J. (1973). Graphs in statistical analysis. The American Statistician, 27(1), 17–21.",
      "Bertin, J. (1967). Sémiologie graphique. Gauthier-Villars.",
      "Card, S. K., Mackinlay, J. D., & Shneiderman, B. (1999). Readings in information visualization: Using vision to think. Morgan Kaufmann.",
      "Cleveland, W. S., & McGill, R. (1984). Graphical perception. Journal of the American Statistical Association, 79(387), 531–554.",
      "Codd, E. F. (1970). A relational model of data for large shared data banks. Communications of the ACM, 13(6), 377–387.",
      "Mackinlay, J. (1986). Automating the design of graphical presentations of relational information. ACM Transactions on Graphics, 5(2), 110–141.",
      "Matejka, J., & Fitzmaurice, G. (2017). Same stats, different graphs. Proceedings of CHI 2017. https://doi.org/10.1145/3025453.3025912",
      "Minard, C. J. (1869). Carte figurative des pertes successives en hommes de l'Armée Française dans la campagne de Russie 1812–1813.",
      "Nightingale, F. (1858). Notes on matters affecting the health, efficiency, and hospital administration of the British Army.",
      "Playfair, W. (1786). The commercial and political atlas.",
      "Sagan, C. (1977). The dragons of Eden. Random House.",
      "Snow, J. (1855). On the mode of communication of cholera (2nd ed.). John Churchill.",
      "Stevens, S. S. (1946). On the theory of scales of measurement. Science, 103(2684), 677–680.",
      "Tufte, E. R. (1997). Visual explanations. Graphics Press.",
      "Viégas, F. B., Wattenberg, M., & Dave, K. (2004). Studying cooperation and conflict between authors with history flow visualizations. Proceedings of CHI 2004.",
      "Wickham, H. (2014). Tidy data. Journal of Statistical Software, 59(10). https://doi.org/10.18637/jss.v059.i10",
      "国务院. (2024). 网络数据安全管理条例（国务院令第 790 号）.",
      "刘再行. (2025). 信息与可视化设计：数据分析及可视化作为研究工具［课程讲义］. 广州美术学院.",
      "钟金宝. (2025). 信息化时代：面对数据的囚笼［课程讲义］. 广州美术学院.",
    ],
    notes: "这一页是案例页和概念页引用的文献。操作部分用到的软件和数据来源在前一页。" };

  return { db, chart, stage, map, tail, refs };
};
