/*
 * pages_s12.js — 第三版课件第 1 段（为什么要可视化）和第 2 段（数据是什么）样稿。
 *   PAGES=./pages_s12 OUT=第1-2段_为什么和是什么_样稿.pptx node build_deck.js
 * 案例和图来自《信息化时代：面对数据的囚笼》第 2 到 69 页（assets/cases/a_NN.jpg，NN 是原页码），
 * 自己画的两张图由 make_s12_assets.py 生成。事实和年份 2026-12-02 联网核对过，出处写在每页的 cite 里。
 * 写法：页面上用陈述句，提问和答案放备注。这两段主要供课后阅读，备注写成能独立读懂的一段话。
 */
"use strict";

const path = require("path");
const AD = require("./lib/academic_deck");
// 案例图接近 16:9 时放左边、文字放右边，图更大；很扁的图才通栏
const layout = (p) => {
  if (p.t !== "case" || !p.img) return p;
  const z = AD.pngSize(path.join(__dirname, "assets", "cases", p.img));
  return Object.assign({}, p, { wide: z.w / z.h >= 2.3 });
};

module.exports = ({ n }) => {
  const pages = [
  // ═════════════ 1 为什么要可视化
  { t: "divider", title: "为什么要可视化", subtitle: "记录，推理，传达",
    notes: "这一段课上只讲其中几页，其余留给大家课后读。它回答一件事：数据已经在表里了，为什么还要把它画出来。答案分三层：图能记录，图能帮人推理，图能把结论传给别人。" },

  { t: "case", title: "全世界一年产生的数据，2024 年约 149 泽字节", en: "Data created, captured, copied and consumed worldwide",
    img: "s1_data_growth.png", wide: true,
    lines: ["1 泽字节等于 10 的 21 次方字节。2010 年是 2 泽字节"],
    key: "十五年里，一年的数据量涨到原来的几十倍",
    cite: "数据：IDC Global DataSphere，经 Statista 整理。2025 年的 181 是 2021 年做的预测",
    notes: "这张图只画了查得到出处的年份。2010 年全世界一年创建、采集、复制和使用的数据约 2 泽字节，2020 年 64.2，2024 年约 149。2025 年的 181 是 IDC 在 2021 年做的预测，后来有的估计略低一些。1 泽字节是 1 后面 21 个零那么多字节。按 4K 视频每小时 10 GB 算，1 泽字节够连续播放一千多万年。" },

  { t: "table", title: "一个泽字节有多大",
    header: ["单位", "字节数", "相当于"],
    rows: [
      ["1 GB", "10 的 9 次方", "一部高清电影"],
      ["1 TB", "10 的 12 次方", "一块移动硬盘"],
      ["1 PB", "10 的 15 次方", "一千块这样的硬盘"],
      ["1 EB", "10 的 18 次方", "一百万块"],
      ["1 ZB", "10 的 21 次方", "十亿块"],
    ],
    colW: [2.4, 4.0, 5.7],
    below: ["2024 年的 149 ZB，相当于 1490 亿块 1 TB 的硬盘"],
    notes: "单位每上一级乘以一千。这一页给数量级一个手感：1 泽字节等于十亿块 1 TB 的硬盘。数据量这么大，靠一行一行读表是读不完的，这是可视化在今天变得重要的第一个原因。" },

  { t: "case", title: "数据的来源一：物理传感器", en: "Physical sensors. Cabspotting, Scott Snibbe and the Exploratorium, 2006",
    img: "a_05.jpg", wide: true,
    lines: ["旧金山出租车的 GPS 轨迹，一条线是一辆车走过的路"],
    key: "车上的定位器每隔一会儿报一次位置，城市的路网自己显了形",
    cite: "Cabspotting，Scott Snibbe 与 Exploratorium，2006",
    notes: "这是旧金山出租车的 GPS 轨迹。每辆车上的定位器定时报告位置，把这些点按时间连起来，线越亮表示走的车越多。作者一条路都没有画，路网是车自己走出来的。传感器是今天数据最大的来源之一：定位器、摄像头、温度计、手环。" },

  { t: "case", title: "数据的来源二：医疗和健康", en: "Health and medicine",
    img: "a_06.jpg", wide: true,
    lines: ["心率，血压，血氧，呼吸，每秒都在更新"],
    key: "一张病床一天产生的读数，多过一个医生一天能读完的量",
    notes: "监护仪上每一行是一位病人：心电波形、心率、血压、血氧饱和度。这些数每秒都在更新。屏幕本身就是一种可视化，它把连续的读数画成波形，护士扫一眼就知道哪一床需要过去看看。" },

  { t: "case", title: "数据的来源三：人的活动留下的记录", en: "Records of human activity",
    img: "a_07.jpg", wide: true,
    lines: ["一个点是一个人，一条线是两个人之间的一次联系"],
    key: "发消息，加好友，转发，每个动作都在某张表里多了一行",
    notes: "这是一张社交网络图。每个点是一个人，每条线是两个人之间的联系。我们在网上的每个动作，发消息、点赞、下单、打车，都被记成表里的一行。这类数据有一个共同点：它是人们做别的事情时顺带留下的，本来的用途和后来的分析是两回事。" },

  { t: "case", title: "数据的来源四：手机网络", en: "Records of cellphone network",
    img: "a_08.jpg", wide: true,
    lines: ["柱子的高度是那个位置某一小时的通信量"],
    key: "同一座城市，换一个小时，柱子最高的地方就换了位置",
    notes: "这张图把一座城市的手机通信量画在地图上，柱子越高表示那个位置在这一小时里的通信越多。白天的高峰在办公区，夜里移到住宅区和娱乐区。运营商记这些数据是为了计费和调度基站，城市研究者拿它来看人在什么时间聚在哪里。" },

  { t: "case", title: "一个词条的两个页面：正文和修改历史", en: "A Wikipedia article and its revision history",
    img: "a_11.jpg", wide: true,
    lines: ["每一行是一次修改：时间，作者，改了多少字节"],
    key: "几千次修改列成表，谁和谁在反复改同一段，从表里很难读出来",
    cite: "Wikipedia，Revision history 页面",
    notes: "维基百科的每个词条都有一个修改历史页面，谁在什么时候改了多少，一行一条。热门词条有几千上万次修改。数据全都在这里，公开，完整，但是人读这张表读不出故事：哪一段被反复删了又加，哪两位作者在拉锯，哪一天发生了大改。" },

  { t: "case", title: "History Flow：一种颜色是一位作者，从左到右是时间", en: "History Flow. Viégas, Wattenberg and Dave, IBM Research, 2004",
    img: "a_12.jpg", wide: true,
    lines: ["一条色带是一位作者写的文字，带子的高度是文字的长度"],
    key: "带子突然全部断掉又接上的地方，是整页被删空又被恢复",
    cite: "Viégas, F. B., Wattenberg, M., & Dave, K. (2004). Studying cooperation and conflict between authors with history flow visualizations. CHI 2004",
    notes: "IBM 的 Viégas 和 Wattenberg 在 2004 年把修改历史画成了这样的图。横向是一个又一个版本，纵向是文章的长度，每位作者一种颜色。一位作者写的段落一直留着，他的色带就一直向右延伸。图上有一道竖直的黑缝，那是有人把整页删空，几分钟后被别人恢复。这件事在修改列表里只是两行。" },

  { t: "case", title: "锯齿形的地方，是两位作者在反复改同一段", en: "Edit wars show up as zigzags",
    img: "a_13.jpg", wide: true,
    lines: ["你改过去，我改回来，带子就来回折"],
    key: "合作和冲突都是关系。关系在表里是散的，在图里是形状",
    cite: "Viégas, Wattenberg & Dave (2004)",
    notes: "这是另一个词条。中间一段带子来回折成锯齿，这是编辑战：一位作者改了一段，另一位改回去，如此反复。作者们用这种图发现了维基百科上合作与冲突的几种典型形态。这个例子说明可视化的第一个用处：把表里看不见的关系变成眼睛能认的形状。" },

  { t: "case", title: "四组数据，每组 11 个点", en: "Anscombe's quartet (1973)",
    img: "a_14.jpg", wide: true,
    lines: ["x 的均值都是 9，y 的均值都是 7.50，相关系数都是 0.816"],
    key: "四组数据的统计量几乎一模一样，回归直线都是 y = 3 + 0.5x",
    cite: "Anscombe, F. J. (1973). Graphs in statistical analysis. The American Statistician, 27(1), 17–21",
    notes: "统计学家 Anscombe 在 1973 年造了这四组数据。每组 11 个点。算一下常用的统计量：x 的均值、y 的均值、方差、相关系数、回归直线，四组几乎完全一样。只看这些数，会以为它们是同一种数据。请先看表，猜一猜四组画出来各是什么样，再翻下一页。" },

  { t: "case", title: "画出来是四种完全不同的形状", en: "Same statistics, four different stories",
    img: "a_15.jpg",
    lines: ["一：带噪声的直线", "二：一条曲线", "三：一条直线加一个离群点", "四：一列点加一个远处的点"],
    key: "统计量是摘要，图是原文",
    cite: "Anscombe (1973)",
    notes: "第一组是通常想象中的线性关系。第二组是一条光滑的曲线，用直线去拟合本身就是错的。第三组是一条完美的直线，被一个离群点拉偏。第四组的 x 几乎全相同，相关系数完全由右上角那一个点决定。Anscombe 写这篇文章是为了说服统计学家：计算之前先画图。" },

  { t: "case", title: "同样的统计量，还可以是一只恐龙", en: "The Datasaurus Dozen (2017)",
    img: "s1_datasaurus.png", wide: true,
    lines: ["13 组数据里的 5 组，每组 142 个点，统计量到小数点后两位都对得上"],
    key: "先画出来看，再算",
    cite: "Matejka, J., & Fitzmaurice, G. (2017). Same stats, different graphs. CHI 2017. 恐龙数据来自 Alberto Cairo。数据文件：github.com/jumpingrivers/datasauRus",
    notes: "2017 年 Autodesk 研究院的 Matejka 和 Fitzmaurice 把 Anscombe 的想法推到了极端。他们从 Alberto Cairo 画的一只恐龙出发，用模拟退火一点一点挪动点的位置，每挪一步都保持均值、标准差、相关系数到小数点后两位相同，最后挪成了星形、圆、靶心、叉。这一页的图是用他们公开的数据重画的，每张小图下面的数是现算的。" },

  { t: "table", title: "创建可视化的九个理由",
    header: ["理由", "例子"],
    rows: [
      ["回答问题，发现新的问题", "哪个区的店最密"],
      ["发现规律", "修改历史里的锯齿"],
      ["做出决策", "明天能否发射"],
      ["提出论点", "病死的士兵多过战死的"],
      ["在语境中理解数据", "50 万是多少人"],
      ["讲述故事", "一支军队的去和回"],
      ["扩展记忆", "纸笔算乘法"],
      ["激发灵感", "一张 X 射线衍射图"],
      ["支持图形化计算", "对数坐标纸，计算尺"],
    ],
    colW: [5.2, 6.9], size: 16,
    notes: "这九条来自信息可视化课程里常用的一张清单。右边一列是这份课件后面会出现的例子，每个例子对应其中一条。读完这一段再回来看这张表，每一行都有一张具体的图。" },

  { t: "table", title: "这些理由归成三个目的",
    header: ["目的", "做什么", "这一段的例子"],
    rows: [
      ["记录", "把信息以视觉的形式保存下来", "奔马的连续照片，伽利略画的月面"],
      ["推理", "处理，计算，比较，扩展记忆", "挑战者号，霍乱地图，脑重和体重"],
      ["传达", "分享，说服，强调关键的部分", "南丁格尔，纽约时报，Du Bois"],
    ],
    colW: [1.8, 4.6, 5.7],
    below: ["Record，Analyze，Present"],
    notes: "三个目的对应三种读图的人。记录是给以后的人看，包括以后的自己。推理是给正在想问题的人看，通常就是作图的人自己。传达是给别人看。同一份数据为这三个目的画出来的图可以很不一样。接下来按这三个目的各看几个例子。" },

  // ── 记录
  { t: "case", title: "Muybridge 和他拍的奔马", img: "a_18.jpg",
    cite: "Eadweard Muybridge，Animal Locomotion，1884–86",
    notes: "马全速奔跑的时候四蹄有没有同时离地，十九世纪的人争了很久，因为眼睛看不清。左边是摄影师 Eadweard Muybridge，右边是他拍的奔马连续照片。接下来两页讲他是怎么拍的。" },

  { t: "case", title: "记录：奔马的四蹄有一个瞬间同时离地", en: "Eadweard Muybridge, The Horse in Motion, 1878",
    img: "a_20.jpg", wide: true,
    lines: ["一排相机，马跑过时依次触发，每张相隔不到一秒"],
    key: "眼睛跟不上的瞬间，被记录下来以后，争论就结束了",
    cite: "Eadweard Muybridge，1878 年摄于加州 Palo Alto；后收入 Animal Locomotion (1887)",
    notes: "马全速奔跑的时候四蹄有没有同时离地，十九世纪的人争了很久，因为眼睛看不清。1878 年摄影师 Muybridge 受铁路大亨 Leland Stanford 委托，在跑道边摆了一排相机，马跑过时依次绊动快门。照片显示四蹄确实同时离地，位置是四条腿收在身下的那一刻，和当时画家们画的前后伸展的姿势正好相反。" },

  { t: "case", title: "这组照片是这样拍的", en: "Muybridge's setup",
    img: "a_19.jpg", wide: true,
    lines: ["跑道一侧是一排相机，另一侧是白色的背景墙，地上拉着细线"],
    key: "数据好看之前，先要有一套取数的装置",
    cite: "十九世纪的版画，画的是 Muybridge 的拍摄现场",
    notes: "这张版画画的是拍摄现场。跑道一侧的棚子里排着相机，对面是刷白的背景墙，上面标着等距的竖线当刻度。跑道上横拉着细线，马蹄绊到线，对应的相机就拍一张。背景上的刻度让每张照片都能读出马的位置。这是一套完整的测量装置，照片是它的输出。" },

  { t: "case", title: "记录：伽利略画下的月面", en: "Galileo's wash drawings of the Moon, 1609",
    img: "a_22.jpg", wide: true,
    lines: ["1609 年 11 月到 12 月，他用自己磨的望远镜连续看了十几个晚上"],
    key: "明暗交界线是锯齿状的。月亮表面有山，有坑",
    cite: "Galileo Galilei，水墨画，1609；收入 Sidereus Nuncius (1610)。佛罗伦萨国立中央图书馆藏",
    notes: "1609 年 11 月 30 日起，伽利略在帕多瓦用望远镜连续观察月亮，把每个晚上看到的明暗画成水墨画，1610 年 3 月印在《星际信使》里。当时的人相信月亮是一个完美光滑的球。他的画上明暗交界线参差不齐，暗的一侧有孤立的亮点，那是先被太阳照到的山顶。画是他的观测记录，也是他的论据。原课件里这一页写的年份是 1616，这里按文献改成 1609。" },

  { t: "case", title: "同一件事今天的记录：月相", en: "Phases of the Moon",
    img: "a_21.jpg", wide: true,
    lines: ["从新月到满月再回到新月，约 29.5 天"],
    key: "把连续的变化排成一排，周期就成了可以数的东西",
    notes: "这是今天拍的月相照片，按日期排开。伽利略一晚画一张，今天的相机一晚拍一张，做的是同一件事：把随时间变的东西并排放在一起。一张一张看是照片，排在一起看就是数据，可以数出周期，可以量出每天变了多少。" },

  // ── 推理
  { t: "case", title: "推理：1986 年 1 月 28 日，挑战者号", en: "Space Shuttle Challenger, 28 January 1986",
    img: "a_23.jpg", wide: true,
    lines: ["发射当天早晨，佛罗里达的气温在冰点附近"],
    key: "前一天晚上，工程师和管理层开了一场电话会议，讨论这么冷能否发射",
    cite: "NASA",
    notes: "1986 年 1 月 28 日早晨，挑战者号航天飞机在佛罗里达发射。那几天遇上寒潮，预报的气温是华氏 26 到 29 度，约零下 3 度到零下 2 度。前一天晚上，制造固体火箭助推器的 Morton Thiokol 公司的工程师和 NASA 开了电话会议。工程师担心助推器接缝处的橡胶 O 形环在低温下变硬，封不住高温燃气，建议推迟。" },

  { t: "case", title: "起飞 73 秒后解体，七名宇航员遇难", en: "73 seconds after liftoff",
    img: "a_24.jpg", wide: true,
    lines: ["右侧助推器的一个接缝漏出火焰，烧穿了外部燃料箱"],
    key: "工程师的担心是对的。他们前一晚的图没能说服决策的人",
    cite: "NASA",
    notes: "起飞后 73 秒，航天飞机解体。事后的调查确认：右侧助推器的一处接缝在低温下密封失效，火焰从缝里喷出，烧穿了旁边的燃料箱。工程师前一晚的判断是对的，会议最后的决定却是照常发射。Edward Tufte 在《Visual Explanations》里仔细分析了那场会议上用的图。" },

  { t: "case", title: "那天晚上传真过去的 13 页材料", en: "The charts faxed the night before",
    img: "a_25.jpg", wide: true,
    lines: ["手写的表格，一次发射一行；温度和损伤分在几页上"],
    key: "数据都在这 13 页里。温度和损伤的关系，要读的人自己去拼",
    cite: "Morton Thiokol 的会议材料，转引自 Tufte, E. R. (1997). Visual Explanations",
    notes: "工程师们连夜准备了 13 页材料传真给 NASA。里面有历次发射后回收的助推器上 O 形环的损伤记录，也有每次发射时的温度。问题在于这两样东西分别列在几张表里，没有一页把温度和损伤放在一起。读的人要自己翻来翻去对号。材料里也没有署名，没有一句话的结论放在最前面。" },

  { t: "case", title: "事故之后的听证会上，用的是这张图", en: "The chart shown at the hearings",
    img: "a_26.jpg", wide: true,
    lines: ["一枚小火箭是一次发射，按发射的先后从左到右排"],
    key: "横轴排的是日期。要比的是温度",
    cite: "总统调查委员会听证材料，转引自 Tufte (1997)",
    notes: "这是事故后提交给调查委员会的图。每次发射画成一对小火箭，损伤的位置用符号标在火箭上，温度写在每枚火箭下面的小字里。它按发射的先后排列。要看出温度和损伤的关系，读的人得把 24 个温度数一个一个读出来再在脑子里排序。图画得很用心，排序的变量选的是时间。" },

  { t: "case", title: "Tufte 重画：横轴是温度，纵轴是损伤", en: "\"Confusion is not evidence.\" Edward Tufte",
    img: "a_27.jpg", wide: true,
    lines: ["此前最冷的一次发射是华氏 53 度，损伤也最重。预报的 26 到 29 度远在图的最左边"],
    key: "把原因放在横轴，结果放在纵轴，关系一眼可见",
    cite: "Tufte, E. R. (1997). Visual Explanations: Images and Quantities, Evidence and Narrative. Graphics Press",
    notes: "Tufte 用同样的数据重画了一张散点图。每个点是一次发射，横轴是发射时接缝的温度，纵轴是 O 形环的损伤指数。温度高的一侧，点都贴着零；越往左损伤越重，最左上角那个点是华氏 53 度的那次。预报温度的范围画成左下角的一小段黑条，离所有已有的数据都很远。这张图用的数据，那天晚上的 13 页里全都有。" },

  { t: "case", title: "推理：1854 年伦敦，John Snow 的霍乱地图", en: "John Snow's map of the Broad Street cholera outbreak, 1854",
    img: "a_28.jpg", wide: true,
    lines: ["一道黑杠是一位病死的人，画在他住的那栋房子的位置"],
    key: "黑杠最密的地方，中间是 Broad Street 的那口水泵",
    cite: "Snow, J. (1855). On the Mode of Communication of Cholera (2nd ed.). John Churchill",
    notes: "1854 年 8 月底，伦敦 Soho 区爆发霍乱，十天里死了五百多人。当时的主流看法是霍乱通过污浊的空气传播。医生 John Snow 认为是水。他挨家挨户记下死者的住址，在街道图上每人画一道黑杠。黑杠围着 Broad Street 上的一口公共水泵聚成一团。他说服当地的管理者在 9 月 8 日拆掉了水泵的把手。" },

  { t: "case", title: "地图上的两处例外，同样支持他的判断", en: "He used the map to support a hypothesis",
    img: "a_29.jpg", wide: true,
    lines: ["水泵旁边的啤酒厂几乎没有人死：工人喝自己厂里的啤酒", "远处有一位死者：她每天派人来这口泵打水"],
    key: "地图给出了假设，例外的点检验了假设",
    cite: "Snow (1855)",
    notes: "这张地图的力量有一半来自例外。离水泵很近的一家啤酒厂有七十多个工人，几乎没有人得病，因为厂里有自己的水井，工人平时喝啤酒。几公里外 Hampstead 的一位老太太得霍乱死了，Snow 去查，发现她喜欢 Broad Street 这口泵的水的味道，每天派人来打。一个假设能解释聚集，也能解释例外，才站得住。" },

  { t: "case", title: "心算 58 × 75，再用纸笔算一遍", en: "Mental arithmetic versus paper and pencil",
    img: "a_31.jpg", wide: true,
    lines: ["纸笔算：290，406，相加得 4350"],
    key: "纸是外接的记忆。中间结果写在纸上，脑子就腾出来做下一步",
    cite: "Card, S. K., Mackinlay, J. D., & Shneiderman, B. (1999). Readings in Information Visualization: Using Vision to Think",
    notes: "请先心算 58 乘以 75，记下用了多久，再用纸笔算一遍。大多数人纸笔比心算快好几倍。两种算法的步骤完全一样，差别只在中间结果放在哪里：心算时 290 和 406 要一直记在脑子里，纸笔算时它们在纸上。可视化做的是同一件事，它把要记的东西放到眼睛前面。" },

  { t: "case", title: "把看不出的关系画出来：动物的体重和脑重", en: "Body mass and brain mass. Carl Sagan, The Dragons of Eden, 1977",
    img: "a_32.jpg", wide: true,
    lines: ["表里有几十种动物，一行一种：体重，脑重"],
    key: "体重从几克到几吨，差了一百万倍，表格里的数一眼看过去全是位数",
    cite: "Sagan, C. (1977). The Dragons of Eden. Random House",
    notes: "天文学家 Carl Sagan 在《伊甸园的飞龙》里讨论智力的演化，用了一张各种动物体重和脑重的表。右边是这张表放进 Excel 的样子。鼩鼱重几克，蓝鲸重一百多吨。直接读表，只能看出大动物的脑子也大，这是一句等于什么都没说的话。" },

  { t: "case", title: "两根轴都取对数，点排成了一条带子", en: "Log-log plot of brain mass against body mass",
    img: "a_33.jpg",
    lines: ["横轴是体重，纵轴是脑重", "一格是十倍", "带子上方的点：脑子比同体重的动物大"],
    key: "人和海豚在带子的上方，离得最远",
    cite: "Sagan (1977)",
    notes: "把体重和脑重都取对数再画，一格代表十倍，几克和几吨就能放进同一张图。点大致排成一条斜的带子：体重大十倍，脑重大约大五六倍。这条带子本身就是一个发现。更有意思的是离带子最远的点：人、海豚、黑猩猩在上方，它们的脑子比同样体重的动物该有的要大得多。" },

  { t: "case", title: "换成动物的剪影，同一张图给另一群读者", en: "The same plot, redrawn for a general audience",
    img: "a_34.jpg", wide: true,
    lines: ["位置完全一样，点换成了图形"],
    key: "给自己推理的图和给别人看的图，可以是同一份数据的两张图",
    notes: "这是同一组数据的另一种画法，每个点换成了那种动物的剪影。坐标完全一样。前一张图适合研究者自己看，这一张适合放进博物馆或者科普书。从这里开始进入第三个目的：传达。" },

  // ── 传达
  { t: "case", title: "传达：南丁格尔的玫瑰图", en: "Florence Nightingale, Diagram of the Causes of Mortality in the Army in the East, 1858",
    img: "a_35.jpg", wide: true,
    lines: ["一片扇形是一个月。蓝色：可预防的疾病。红色：战伤。黑色：其他"],
    key: "蓝色远大于红色。死于医院卫生条件的士兵，远多于死于战场的",
    cite: "Nightingale, F. (1858). Notes on Matters Affecting the Health, Efficiency, and Hospital Administration of the British Army",
    notes: "克里米亚战争期间，南丁格尔在英军的战地医院工作。她统计了每个月士兵的死因，发现绝大多数人死于霍乱、斑疹伤寒这类可以预防的传染病。回国以后她要说服的是议员和女王，这些人平时并不读统计表。她把十二个月画成十二片扇形，面积代表死亡人数。右边是卫生委员会到达之前的一年，左边是之后的一年，蓝色明显缩小。" },

  { t: "case", title: "传达：一篇让读者自己看懂指数增长的报道", en: "The Washington Post, 14 March 2020",
    img: "a_37.jpg", wide: true,
    lines: ["文章里是会动的小球：健康的，生病的，康复的"],
    key: "读者看着小球互相碰撞，自己得出了保持距离有用的结论",
    cite: "Stevens, H. (2020, March 14). Why outbreaks like coronavirus spread exponentially, and how to \"flatten the curve\". The Washington Post",
    notes: "2020 年 3 月，华盛顿邮报的 Harry Stevens 做了这篇报道，这里是它的中文版。文章里有四组模拟：一群小球在方框里乱跑，生病的小球碰到健康的就传染给它。四组分别是自由活动、强制隔离、大部分人待着、绝大部分人待着。每位读者看到的模拟都是现场随机算出来的，曲线各不相同，结论相同。它成了这家报纸网站历史上阅读量最高的文章之一。" },

  { t: "case", title: "传达：2021 年 2 月 21 日的纽约时报头版", en: "The New York Times, front page, 21 February 2021",
    img: "a_38.jpg", wide: true,
    lines: ["头版中间一条从上到下的灰色，由将近 50 万个点组成"],
    key: "一个点是一位死者。越往下越密，下方接近全黑",
    cite: "The New York Times，2021 年 2 月 21 日头版",
    notes: "美国新冠死亡人数接近 50 万的那一天，纽约时报的头版中间放了一张从上到下贯穿整版的图。每位死者一个点，按日期从上往下排。最上面是 2020 年 2 月，点很稀；越往下越密，到 2021 年 1 月几乎连成一片黑。50 万是一个很难感受的数，这张图让它有了重量。" },

  { t: "case", title: "整版看过去，是一条越来越深的灰带", en: "Each dot is one life",
    img: "a_39.jpg",
    lines: ["从上到下是日期", "旁边标着每个十万的日期", "每多 10 万用的时间越来越短"],
    key: "图的形式本身就是论点",
    cite: "The New York Times，2021 年 2 月 21 日",
    notes: "这是整个版面。图旁边标着累计死亡数到达每个十万的日期。第一个十万用了大约三个月，最后一个十万只用了一个多月。编辑没有用柱状图或者折线图，因为那样读者看到的是一条线；这里读者看到的是人。选哪一种图，取决于要读者带走什么。" },

  { t: "case", title: "传达：W. E. B. Du Bois 的数据肖像", en: "W. E. B. Du Bois, data portraits for the 1900 Paris Exposition",
    img: "a_40.jpg", wide: true,
    lines: ["手绘，墨水和水彩。约 60 张，1900 年在巴黎世界博览会展出"],
    key: "他用图向世界说明美国黑人在解放后三十多年里的处境和成就",
    cite: "Du Bois, W. E. B. (1900). The Georgia Negro: A Social Study. 美国国会图书馆藏",
    notes: "社会学家 Du Bois 和他在亚特兰大大学的学生为 1900 年巴黎世界博览会画了大约六十张图，内容是美国黑人的人口、教育、职业、财产。这些图全部手绘，用色大胆，有螺旋形的条带、扇形、色块，比同时代的统计图走得远得多。左边这一张黑色占了几乎全部，绿色的一小条是自由人：它画的是 1790 到 1870 年自由人和奴隶的比例。" },

  { t: "case", title: "图像本身成为科学证据", en: "Gray's Anatomy (1918). Photo 51 (1952). The double helix (1953)",
    img: "a_41.jpg", wide: true,
    lines: ["解剖图记录了结构。X 射线衍射图上的交叉图样，指向螺旋"],
    key: "有的发现是算出来的，有的是看出来的",
    cite: "Gray, H. (1918). Anatomy of the Human Body. Franklin, R., & Gosling, R. G. (1953). Nature, 171, 740–741. Watson, J. D., & Crick, F. H. C. (1953). Nature, 171, 737–738",
    notes: "左边是 1918 年版《格氏解剖学》里的手部骨骼图，一百年来医学生靠这样的图认识人体。右上是 1952 年 Rosalind Franklin 实验室拍的 DNA X 射线衍射图，编号 51。图上的斑点排成一个交叉的形状，懂晶体学的人看到这个形状就知道分子是螺旋的。一年后 Watson 和 Crick 发表了双螺旋模型。记录、推理、传达，三个目的在这一页合在了一起。" },

  { t: "conclusions", title: "这一段的三句话",
    points: ["先画出来看，再算", "要比的变量放在轴上", "图的形式跟着读者和目的走"],
    lines: ["Anscombe，Datasaurus", "挑战者号，霍乱地图", "南丁格尔，纽约时报"],
    notes: "三句话各对应这一段里的几个例子。第一句：统计量相同的数据可以长得完全不同。第二句：听证会上那张图按日期排，Tufte 那张按温度排，数据相同，结论的清楚程度差得很远。第三句：同一组脑重数据可以画给研究者，也可以画给博物馆的观众。" },

  // ═════════════ 2 数据是什么
  { t: "divider", title: "数据是什么", subtitle: "数据集，字段，类型，元数据",
    notes: "这一段讲几个词：数据集、字段、数据项、值、数据类型、元数据、长表和宽表。下午操作 MySQL 和 Power BI 的时候，这些词会反复出现。例子用一份糖果数据和我们自己的咖啡门店表。" },

  { t: "case", title: "从任务到图像的全景", en: "The big picture",
    img: "a_44.jpg", wide: true,
    lines: ["任务决定要什么数据。数据经过处理，映射成图形"],
    key: "这一段讲左边的 data 一格，下午的操作走完整张图",
    notes: "这张图是整门课的地图。左上是任务：要回答的问题、目标、假设。左中是数据：物理上它是什么类型，概念上它代表什么。左下是领域知识：元数据、语义、惯例。数据经过处理算法，再经过视觉映射，变成右边的图像。今天下午取数和 MySQL 对应 data 和 processing，Power BI、RAWGraphs、Grasshopper 对应 mapping 和 image。" },

  { t: "case", title: "万圣节收到哪一种糖更开心", en: "Which would you prefer as a trick-or-treater?",
    img: "a_45.jpg", wide: true,
    lines: ["网页上每次出现两种糖，访客点自己更想要的那一种"],
    key: "8371 个 IP 地址，约 26.9 万次两两比较",
    cite: "Hickey, W. (2017). The ultimate Halloween candy power ranking. FiveThirtyEight",
    notes: "2017 年万圣节前，数据新闻网站 FiveThirtyEight 做了一个小调查。网页每次随机给出两种糖，访客点更想要的那一种。一共有 8371 个 IP 地址参加，投了约 26.9 万次。这是一手数据的一个好例子：问题很小，取数的办法很简单，数据是自己造出来的。" },

  { t: "case", title: "结果：每种糖赢了百分之多少的比较", en: "How often did a candy win its matchups?",
    img: "a_46.jpg",
    lines: ["第一名 Reese's 花生酱杯，84.2%", "第二名 Reese's 迷你装，81.9%", "第三名 Twix，81.6%", "末尾 Nik L Nip，22.4%"],
    key: "85 种糖，按胜率从高到低排",
    cite: "FiveThirtyEight (2017)。数据：github.com/fivethirtyeight/data/tree/master/candy-power-ranking",
    notes: "每种糖参加了几千次比较，赢的比例就是它的胜率。排在前面的几乎都是巧克力加花生酱。这张条形图回答了哪种糖最受欢迎。作者接着问了第二个问题：受欢迎和什么有关，价格，含糖量，还是有没有巧克力。回答第二个问题需要一张更宽的表。" },

  { t: "case", title: "这张表就是数据集：85 行，13 列", en: "Halloween Candy Power Ranking dataset",
    img: "a_47.jpg", wide: true,
    lines: ["一行是一种糖。第一列是名字，中间九列填 0 或 1，最后三列是小数"],
    key: "这个文件是公开的，下载下来可以直接导进 MySQL",
    cite: "FiveThirtyEight，candy-data.csv",
    notes: "FiveThirtyEight 把数据放在了 GitHub 上，文件叫 candy-data.csv。85 行，一行一种糖。13 列：名字；有没有巧克力、水果味、焦糖、花生或杏仁、牛轧糖、脆米或威化，是不是硬糖，是不是条状，是不是一袋多粒，这九列填 1 或 0；含糖量的百分位，单价的百分位，胜率。" },

  { t: "case", title: "四个词：数据集，字段，数据项，值", en: "Dataset, data field, data item, cell value",
    img: "a_48.jpg", wide: true,
    lines: ["整张表是数据集。一列是一个字段。一行是一个数据项。一格是一个值"],
    key: "字段也叫变量或列，数据项也叫观测或记录",
    cite: "FiveThirtyEight，candy-data.csv",
    notes: "这四个词在不同的软件里叫法不同，指的是同样的东西。整张表叫数据集，在 MySQL 里是一张 table。一列叫字段，统计里叫变量，MySQL 里叫 column。一行叫数据项，统计里叫观测，MySQL 里叫 row 或 record。行和列交叉的一格是值。下午写 SQL 的时候，SELECT 后面写的是字段，WHERE 筛选的是数据项。" },

  { t: "table", title: "同一个数有两层：数据模型和概念模型",
    header: ["", "数据模型", "概念模型"],
    rows: [
      ["它是什么", "形式化的描述，机器按它存和算", "人脑里的理解，带着语义"],
      ["例一", "一个浮点数 23.5", "气温，摄氏度，有冷热，有早晚的变化"],
      ["例二", "三个浮点数", "空间里的一个位置"],
      ["例三", "字符串 B0J02R5S4T", "一家门店在高德的编号"],
      ["例四", "两个浮点数 113.24，23.11", "经度和纬度，属于某一套坐标系"],
    ],
    colW: [1.9, 4.6, 5.6],
    below: ["建表时写的是数据模型，选图表时想的是概念模型"],
    notes: "数据模型说的是这个值在机器里是什么：整数、浮点数、字符串、布尔值，以及能对它做哪些运算。概念模型说的是这个值在人的理解里代表什么。两个浮点数可以是经纬度，也可以是身高和体重，数据模型相同，概念模型不同，能画的图也就不同。例三和例四来自咖啡门店表。" },

  { t: "case", title: "糖果表的数据模型：一列字符串，九列布尔，三列浮点", en: "Data model of the candy dataset",
    img: "a_50.jpg", wide: true,
    lines: ["string，boolean × 9，float × 3", "MySQL 里写作 VARCHAR，TINYINT，DECIMAL"],
    key: "建表时每一列都要写明类型",
    cite: "FiveThirtyEight，candy-data.csv",
    notes: "给糖果表的每一列标上数据模型：名字是字符串，中间九列是布尔值，最后三列是浮点数。下午在 MySQL 里建表，CREATE TABLE 的每一行写的就是这个：列名，后面跟类型。类型选对了，数据库会拦住放错的值，比如往数字列里写文字。" },

  { t: "table", title: "数据类型分三种：N，O，Q",
    header: ["类型", "例子", "能做的运算", "咖啡门店表里的列"],
    rows: [
      ["N 名义", "水果：苹果，橘子", "相等，不等", "brand，district，name"],
      ["O 顺序", "鸡蛋等级：AA，A，B", "加上：大于，小于", "评分分成的高中低三档"],
      ["Q 区间", "日期，经纬度，摄氏温度", "加上：相减", "lng_wgs，lat_wgs"],
      ["Q 比例", "长度，数量，价格", "加上：相除，倍数", "cost，门店数"],
    ],
    colW: [1.7, 3.5, 3.0, 3.9],
    below: ["往下每一种都包含上一种的运算"],
    notes: "这个分法来自心理学家 Stevens 1946 年的论文。名义型只能问是不是同一个。顺序型可以排先后。数量型分两种：区间型的零点是人定的，可以相减，相除没有意义，比如 20 度不是 10 度的两倍热；比例型有真正的零点，可以说两倍。类型决定能用哪种视觉通道：名义型用颜色的色相和形状，顺序型用深浅，数量型用位置和长度。出处：Stevens, S. S. (1946). On the theory of scales of measurement. Science, 103, 677–680。" },

  { t: "case", title: "一张老图里的类型和通道：Playfair，1786", en: "William Playfair, exports and imports to and from North America, 1786",
    img: "a_53.jpg", wide: true,
    lines: ["年份 Q 放在横向位置，金额 Q 放在纵向位置，进口和出口 N 用颜色区分"],
    key: "两条线之间的面积是贸易差额，正负再用一次颜色",
    cite: "Playfair, W. (1786). The Commercial and Political Atlas",
    notes: "苏格兰人 Playfair 在 1786 年出版的图册里发明了折线图。这一张画的是英国对北美的进出口。读一张图的办法是问每个字段用了哪个视觉通道：年份是数量型，放在横轴；金额是数量型，放在纵轴；进口还是出口是名义型，用线的颜色区分；两条线的差是数量型，用中间的面积表示；顺差还是逆差是名义型，用面积的颜色表示。" },

  { t: "case", title: "一张今天的图：股市的树图", en: "Treemap of a stock market",
    img: "a_54.jpg", wide: true,
    lines: ["市值 Q 用矩形的面积，行业 N 用矩形的位置分组，涨跌 N 用色相，幅度 Q 用深浅"],
    key: "四个字段，四个通道，一张图",
    notes: "每个矩形是一家公司。面积是市值，同一个行业的公司挨在一起，红色和绿色表示跌和涨，颜色越深幅度越大。这种图叫树图，下午的 Power BI 里也有。它用面积表示数量，读得没有长度准，好处是几百家公司能放进一屏。" },

  { t: "case", title: "Minard 1869：拿破仑征俄的去和回", en: "Charles Joseph Minard, Carte figurative, 1869",
    img: "a_56.jpg", wide: true,
    lines: ["浅色的带子是去，黑色的带子是回，带子的宽度是军队的人数"],
    key: "出发时 42.2 万人，回到出发地时 1 万人",
    cite: "Minard, C. J. (1869). Carte figurative des pertes successives en hommes de l'Armée Française dans la campagne de Russie 1812–1813",
    notes: "法国工程师 Minard 在 1869 年画了这张图，内容是 1812 年拿破仑的军队从波兰边境打到莫斯科再撤回来的过程。带子从左边出发时很宽，一路变窄，到莫斯科时只剩不到四分之一；黑色的带子是撤退，越来越细。下面一条折线是撤退路上的气温。它常被称为有史以来最好的统计图之一。" },

  { t: "case", title: "上半张图用了四个字段", en: "Position, size and colour",
    img: "a_59.jpg", wide: true,
    lines: ["经度 Q 和纬度 Q 定位置，人数 Q 定宽度，去和回 N 定颜色"],
    key: "一条带子同时回答了在哪里、有多少人、往哪个方向",
    cite: "Minard (1869)",
    notes: "把图拆开读。带子的走向由经度和纬度决定，这两个是数量型，用了平面上的两个位置通道。带子的宽度是人数，数量型，用了大小通道。颜色区分进军和撤退，名义型，用了色相。一个图形元素上叠了四个字段。" },

  { t: "case", title: "下半张图再加两个：温度和日期", en: "Temperature along the retreat",
    img: "a_58.jpg", wide: true,
    lines: ["温度 Q 放在纵向位置，经度 Q 和日期 O 放在横向位置"],
    key: "上下两张图共用经度这根轴，带子变细的地方对着气温最低的地方",
    cite: "Minard (1869)",
    notes: "下面这条折线画的是撤退途中的气温，用的是列氏温标，最低到零下 30 度。它的横轴和上面的地图共用经度，所以可以竖着对：带子骤然变细的几处，下面正好是气温最低的几天，或者是渡河的地点。两张图靠一根共用的轴连在一起，这是组合图最常用的办法。" },

  { t: "table", title: "练习：给咖啡门店表的 12 列各标一个类型",
    header: ["列", "一个值", "列", "一个值"],
    rows: [
      ["id", "B0J02R5S4T", "rating", "4.1"],
      ["brand", "瑞幸", "cost", "16.00"],
      ["name", "瑞幸咖啡(广州沙面店)", "lng_gcj", "113.243277"],
      ["district", "荔湾区", "lat_gcj", "23.108017"],
      ["business_area", "空", "lng_wgs", "113.237953"],
      ["address", "沙面南街52号沙面岛…", "lat_wgs", "23.110703"],
    ],
    colW: [2.4, 4.2, 1.8, 3.7], mono: [0, 2], size: 16,
    below: ["在每一列旁边写 N，O 或 Q，答案在下一页"],
    notes: "这是下午要用的 store 表的第一行，共 12 列。请给每一列标一个类型。标的时候问自己两个问题：这一列的两个值能不能比大小；两个值相减或者相除有没有意义。提示：id 看起来像一串字符，其实只是一个名字。" },

  { t: "table", title: "答案：6 列名义，6 列数量",
    header: ["列", "类型", "理由"],
    rows: [
      ["id，brand，name，district，business_area，address", "N", "只能问是否相同"],
      ["lng_gcj，lat_gcj，lng_wgs，lat_wgs", "Q 区间", "零点是人定的，相减得到距离"],
      ["cost", "Q 比例", "人均 32 元是 16 元的两倍"],
      ["rating", "Q，也可当 O", "4.5 比 4.1 高；差 0.4 的含义因平台而异"],
    ],
    colW: [6.2, 1.9, 4.0], size: 16,
    below: ["表里没有顺序型的列。把 rating 分成高中低三档，就造出了一列"],
    notes: "六列是名义型：编号、品牌、店名、区、商圈、地址。四列经纬度是区间型数量：经度 113 度本身没有多少的含义，两家店的经度相减才有。人均消费是比例型数量。评分介于两者之间：它是数字，可以求平均，但 4.1 到 4.5 的差和 3.1 到 3.5 的差是不是一回事，取决于平台怎么算分，谨慎的做法是当成顺序型来用。" },

  { t: "table", title: "元数据：描述数据的数据",
    header: ["东西", "数据", "元数据"],
    rows: [
      ["一张照片", "像素", "拍摄时间，相机，光圈，经纬度"],
      ["一本书", "正文", "书名，作者，目录，摘要"],
      ["一个网页", "正文", "网址，标题，作者，发布日期"],
      ["一封邮件", "正文和附件", "发件人，时间，经过的服务器"],
      ["一张数据表", "每一行", "来源，取数日期，字段说明，单位，坐标系，许可"],
    ],
    colW: [2.4, 2.8, 6.9],
    below: ["metadata：information that is given to describe or help you use other information"],
    notes: "meta 这个前缀的意思是关于它自己的。元数据就是关于数据的数据。它告诉你这份数据是谁、在什么时候、用什么办法得到的，每一列是什么意思，用的什么单位。下面四页各是一个例子。最后一行是下午要用的：每张数据表都应该带着一份元数据。" },

  { t: "case", title: "一张照片的元数据", en: "EXIF",
    img: "a_66.jpg", wide: true,
    lines: ["蓝框是数据。红框是元数据：文件名，日期，相机，镜头，曝光，位置"],
    key: "发一张原图给别人，也就把拍摄的时间和地点一起发了出去",
    cite: "图：dataedo.com",
    notes: "手机和相机拍的每张照片里都嵌着一段叫 EXIF 的信息：拍摄时间、相机型号、光圈快门，开了定位的话还有经纬度。图片是数据，EXIF 是元数据。这也是一个隐私问题：原图发给别人，对方能读出你在什么时间站在什么地方。多数社交平台在上传时会把这段信息删掉。" },

  { t: "case", title: "一本书的元数据", en: "Title, author, table of contents, summary",
    img: "a_67.jpg", wide: true,
    lines: ["蓝框是正文。红框：书名和作者，目录，封底的简介"],
    key: "图书馆的卡片目录是一个只存元数据的数据库",
    cite: "图：dataedo.com",
    notes: "一本书的正文是数据。封面上的书名和作者、目录、封底的简介、版权页上的出版社和年份，都是元数据。找书的时候我们查的全是元数据，找到以后才读数据。论文也一样：标题、作者、摘要、关键词是元数据，数据库按它们检索。" },

  { t: "case", title: "一个网页的元数据", en: "URL, title, author, date, tags",
    img: "a_68.jpg",
    lines: ["红框：网址，标题，作者，日期，分类", "蓝框：正文"],
    key: "采集网页时，网址和采集时间要和正文一起存下来",
    cite: "图：dataedo.com",
    notes: "网页的正文是数据，网址、标题、作者、发布日期、分类标签是元数据。下午用八爪鱼采集网页的时候，采下来的表里应该有两列是元数据：这一行来自哪个网址，是哪一天采的。网页会改，会删，有了这两列，别人才能核对你的数据。" },

  { t: "case", title: "一封邮件的元数据", en: "Sender, time, route",
    img: "a_69.jpg",
    lines: ["蓝框：正文", "红框：邮件属性里的发件人，时间，经过的服务器"],
    key: "有时候元数据比数据本身说得更多",
    cite: "图：dataedo.com",
    notes: "邮件的正文和附件是数据。邮件头里记着发件人、收件人、每一台转发它的服务器和时间，这些是元数据，平时看不到，在邮件属性里可以打开。只看元数据，不看正文，就能知道谁和谁在什么时候联系，联系得多频繁。" },

  { t: "table", title: "咖啡门店表的元数据，写在数据旁边",
    header: ["项目", "内容"],
    rows: [
      ["来源", "高德开放平台，搜索 POI 2.0"],
      ["取数日期", n("fetched_at")],
      ["范围", "广州市 11 个区，瑞幸，库迪，星巴克"],
      ["行数", n("store_rows") + " 家门店"],
      ["坐标系", "lng_gcj，lat_gcj 是 GCJ-02；lng_wgs，lat_wgs 是换算后的 WGS-84"],
      ["已知的局限", "只包含高德收录的门店；评分和人均消费有空值"],
    ],
    colW: [2.6, 9.5], size: 16,
    below: ["论文的数据来源一节，写的就是这张表"],
    notes: "这是下午要用的门店表的元数据。六行分别回答：数据从哪来，哪一天取的，覆盖什么范围，有多少行，坐标用的哪一套，有什么已知的局限。坐标系这一行对地图特别重要，下午第五段会看到 GCJ-02 和 WGS-84 在广州差约 600 米。每做一份数据，都写这样一张表放在旁边。" },

  { t: "table", title: "同一份数据的两种形状：宽表",
    header: ["district", "瑞幸", "库迪", "星巴克"],
    rows: [
      ["天河区", "234", "97", "80"],
      ["白云区", "233", "100", "44"],
      ["番禺区", "187", "91", "47"],
    ],
    colW: [3.4, 2.9, 2.9, 2.9],
    below: ["一行是一个区，品牌横着排成三列", "适合人读，适合 Excel 里直接画柱状图"],
    notes: "这是三个区三个品牌的门店数，数字来自下午的 store 表。这种形状叫宽表：一行一个区，每个品牌占一列。人读起来很顺，横着比品牌，竖着比区。它有一个麻烦：品牌的名字跑到了列名里。再加一个品牌，表就要多一列，所有用到这张表的公式和图都得改。" },

  { t: "table", title: "同一份数据的两种形状：长表",
    header: ["district", "brand", "stores"],
    rows: [
      ["天河区", "瑞幸", "234"],
      ["天河区", "库迪", "97"],
      ["天河区", "星巴克", "80"],
      ["白云区", "瑞幸", "233"],
      ["白云区", "库迪", "100"],
      ["白云区", "星巴克", "44"],
    ],
    colW: [4.0, 4.0, 4.1], size: 16,
    below: ["一行是一个区的一个品牌。番禺区的三行接在下面", "Power BI，RAWGraphs，SQL 的 GROUP BY 要的都是这种形状"],
    notes: "同样的九个数换一种排法：一行只放一个数，旁边两列说明它是哪个区、哪个品牌。这叫长表。再加一个品牌，只是多几行，列一个都不用动。下午的三个软件要的都是长表：Power BI 把 brand 拖进图例，RAWGraphs 把 brand 和 district 拖进来源和去向，SQL 按 brand 分组。后面第 4 段里美国食物摄入表的清理，做的就是把一张挤在一起的表拆成长表。" },

  { t: "table", title: "整洁数据的三条规则",
    header: ["规则", "在咖啡门店表里"],
    rows: [
      ["每个变量占一列", "brand 一列，district 一列，品牌的名字留在格子里"],
      ["每个观测占一行", "一家门店一行，共 " + n("store_rows") + " 行"],
      ["每一类观测单位一张表", "门店一张 store，各区人口一张 district"],
    ],
    colW: [4.2, 7.9],
    below: ["Wickham, H. (2014). Tidy data. Journal of Statistical Software, 59(10)"],
    notes: "统计学家 Hadley Wickham 在 2014 年把好用的表的样子总结成三条。第一条：一列只放一个变量。第二条：一行只放一个观测。第三条：不同种类的东西分开放，门店的信息和区的信息是两张表，要用的时候靠区名连起来，这就是下午要学的 JOIN。整理数据的大部分工作，就是把拿到手的表变成满足这三条的样子。" },

  { t: "conclusions", title: "这一段的四句话",
    points: ["一行一个观测，一列一个变量", "建表写数据模型，选图想概念模型", "类型决定能用的通道", "每张表带着自己的元数据"],
    lines: ["数据集，字段，数据项，值", "N，O，Q", "来源，日期，单位，坐标系"],
    notes: "这四句话下午都会用到。建表的时候定行和列，写类型。选图表的时候看每个字段是 N、O 还是 Q。交作业和写论文的时候，把元数据那张表填好放在数据旁边。" },
];
  // 第 1 段用《信息化时代》原来的版式：整页图撑满，下面一行灰色的出处，讲解全部在备注里
  const s2 = pages.findIndex((p) => p.t === "divider" && p.title === "数据是什么");
  const own = { "s1_data_growth.png": 1, "s1_datasaurus.png": 1 };
  const plate = (p) => {
    if (p.t === "conclusions" || p.title === "一个泽字节有多大") return null;
    if (p.t !== "case") return p;
    return { t: "plate", img: own[p.img] ? p.img : p.img.replace(/^a_/, "full_"), ref: p.cite, title: p.title, notes: p.notes };
  };
  return pages.map((p, i) => (i < s2 ? plate(p) : layout(p))).filter(Boolean);
};
