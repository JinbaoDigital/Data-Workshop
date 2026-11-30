const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  AlignmentType, LevelFormat, HeadingLevel, ExternalHyperlink, VerticalAlign } = require("docx");

const INK = "1C1C1C", GREY = "6B6B6B", RED = "E2352B", RULE = "BFBFBF", FILL = "F2F2F2";
const FONT = { ascii: "Microsoft YaHei", hAnsi: "Microsoft YaHei", eastAsia: "Microsoft YaHei", cs: "Microsoft YaHei" };
const MONO = { ascii: "Consolas", hAnsi: "Consolas", eastAsia: "Microsoft YaHei", cs: "Consolas" };
const W = 9638; // A4 内容宽，左右各 2 cm

const r = (t, o = {}) => new TextRun({ text: t, font: o.mono ? MONO : FONT, size: o.size || 21, color: o.color || INK, bold: !!o.bold });
// "普通文字 `等宽` **加粗**" 的小写法
function runs(s, o = {}) {
  return s.split(/(`[^`]+`|\*\*[^*]+\*\*)/).filter(Boolean).map((p) =>
    p.startsWith("`") ? r(p.slice(1, -1), { ...o, mono: true }) :
    p.startsWith("**") ? r(p.slice(2, -2), { ...o, bold: true }) : r(p, o));
}
const P = (s, o = {}) => new Paragraph({ children: runs(s, o), spacing: { before: o.before || 0, after: o.after == null ? 100 : o.after, line: 340 }, keepNext: !!o.keepNext });
const H1 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [r(s, { size: 28, bold: true })] });
const H2 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [r(s, { size: 23, bold: true })] });
const LI = (s, ref = "steps", inst = 0) => new Paragraph({ numbering: { reference: ref, level: 0, instance: inst }, children: runs(s), spacing: { after: 60, line: 330 } });
const BL = (s) => new Paragraph({ numbering: { reference: "dots", level: 0 }, children: runs(s), spacing: { after: 60, line: 330 } });
const CK = (s) => new Paragraph({ numbering: { reference: "checks", level: 0 }, children: runs(s), spacing: { after: 70, line: 330 } });
const LINK = (label, url) => new Paragraph({ spacing: { after: 100, line: 330 }, children: [r(label + "　", { color: GREY }), new ExternalHyperlink({ link: url, children: [new TextRun({ text: url.replace(/^https?:\/\//, ""), font: MONO, size: 20, color: INK, underline: {} })] })] });
// 重点框：单格表，灰底，左边一道红
function BOX(lines) {
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], rows: [new TableRow({ cantSplit: true, children: [new TableCell({
    width: { size: W, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: FILL, color: "auto" },
    margins: { top: 140, bottom: 100, left: 220, right: 200 },
    borders: { top: none, bottom: none, right: none, left: { style: BorderStyle.SINGLE, size: 18, color: RED } },
    children: lines.map((l) => P(l, { after: 60 })) })] })] });
}
function TABLE(header, rows, widths) {
  const line = (c, sz) => ({ style: BorderStyle.SINGLE, size: sz, color: c });
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const cell = (t, i, head) => new TableCell({ width: { size: widths[i], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 90, bottom: 90, left: i ? 110 : 0, right: 110 },
    borders: { top: none, left: none, right: none, bottom: head ? line(INK, 8) : line(RULE, 4) },
    children: [new Paragraph({ children: runs(t, head ? { size: 18, color: GREY } : { size: 20 }), spacing: { after: 0, line: 300 } })] });
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths, rows: [
    new TableRow({ tableHeader: true, children: header.map((t, i) => cell(t, i, true)) }),
    ...rows.map((row) => new TableRow({ cantSplit: true, children: row.map((t, i) => cell(t, i, false)) }))] });
}
const GAP = (n = 120) => new Paragraph({ spacing: { after: n }, children: [] });

let stepInst = 0;
const steps = (arr) => { stepInst++; return arr.map((s) => LI(s, "steps", stepInst)); };

const body = [
  new Paragraph({ children: [r("数字技术：把材料与方法用准", { size: 40, bold: true })], spacing: { after: 60 } }),
  new Paragraph({ children: [r("下午工作坊　课前准备：请提前装好软件", { size: 26, color: GREY })], spacing: { after: 260 } }),

  TABLE(["", ""], [
    ["时间", "[　　月　　日　星期　　]　下午 [　　:　　–　　:　　]"],
    ["地点", "[　教室　]"],
    ["教师", "钟金宝"],
    ["装好的期限", "上课前一晚。安装包较大，课上的网络装不完。"],
  ], [1700, W - 1700]),
  GAP(200),

  H1("这个下午做什么"),
  P("每个人在自己的电脑上，从一份真实数据做到四张图表和一张地图。数据先放进数据库整理干净，再从数据库出发做三种输出。"),
  TABLE(["段", "内容", "用到的软件"], [
    ["1　取数", "开放数据，采集一页网页表格", "浏览器，八爪鱼"],
    ["2　数据库", "建表，导入，清洗，连接，查询", "MySQL"],
    ["3　图表", "占比，结构，趋势三张图", "Power BI"],
    ["4　流向", "桑基图", "RAWGraphs（网页，不用装）"],
    ["5　地图", "一张城市 POI 地图", "Rhino 8 的 Grasshopper"],
  ], [1700, 4638, 3300]),
  GAP(120),
  P("不要求会写代码，也不要求用过数据库。Grasshopper 部分使用课上发的现成文件。", { color: GREY }),

  H1("要装哪些"),
  TABLE(["软件", "Windows", "Mac", "费用"], [
    ["MySQL Community Server", "装", "装", "免费"],
    ["MySQL Workbench", "装", "装", "免费"],
    ["Rhino 8 或更新版本", "装", "装", "已有授权的直接用；没有的用官方 90 天试用"],
    ["八爪鱼采集器", "装", "装", "免费版即可，要注册账号"],
    ["Power BI Desktop", "装", "**不装**，没有 Mac 版", "免费"],
  ], [3000, 1300, 2338, 3000]),
  GAP(140),
  BOX([
    "**使用 Mac 的同学**：Power BI Desktop 只有 Windows 版。第 3 段请和使用 Windows 的同学同组，其余四段照常在自己电脑上做。",
    "请在 [　　月　　日　] 前在群里回复“Mac”，方便安排分组。",
  ]),

  H1("先建一个文件夹"),
  P("课上所有文件都放在这里。路径用纯英文，不要放在桌面、下载，或者网盘会同步的位置。"),
  TABLE(["系统", "位置"], [
    ["Windows", "`D:\\DataWorkshop\\`　没有 D 盘就用 `C:\\DataWorkshop\\`"],
    ["Mac", "用户目录下的 `DataWorkshop`，即 `~/DataWorkshop/`"],
  ], [1700, W - 1700]),

  H1("逐项安装"),

  H2("1　MySQL Community Server"),
  P("数据库本身。装好以后它在后台运行，没有窗口。"),
  LINK("下载", "https://dev.mysql.com/downloads/mysql/"),
  ...steps([
    "版本选 **8.4 LTS**。Windows 选 MSI Installer（约 130 MB）；Mac 选和自己芯片对应的 DMG。",
    "下载页会请你登录 Oracle 账号，点下方的 `No thanks, just start my download` 可以直接下载。",
    "Windows：装完后打开 `MySQL Configurator`，一路使用默认设置。Mac：按安装向导走。",
    "中途会让你给 **root 账号设一个密码**。请设一个自己记得住的，写下来。**课上要用，忘了只能重装。**",
    "保持默认端口 3306，并让它随系统启动。",
  ]),

  H2("2　MySQL Workbench"),
  P("操作数据库的图形界面，课上写查询、导入数据都在这里。"),
  LINK("下载", "https://dev.mysql.com/downloads/workbench/"),
  ...steps([
    "下载页上当前的版本即可，按自己的系统选安装包，同样可以跳过登录。",
    "装好后打开，连接本机的 MySQL：主机 `localhost`，端口 `3306`，用户 `root`，密码是刚才设的那个。首页如果已经有一个本机连接，直接点它。",
    "能进到写查询的界面，就是装好了。",
  ]),

  H2("3　Rhino 8"),
  P("第 5 段在 Rhino 里的 Grasshopper 中做地图。Grasshopper 已包含在 Rhino 里，不用另装，也不用装任何插件。"),
  LINK("下载", "https://www.rhino3d.com/download/"),
  ...steps([
    "已经有 Rhino 8 或更新版本的同学不用重装。Rhino 7 及更早的版本不行，课上的脚本需要 8 以上。",
    "没有授权的同学：在下载页选 90 天试用版，需要注册一个 Rhino 账号。每人每个大版本只能试用一次，过期后不能保存，所以不要太早开始试用。",
    "安装需要约 5 GB 空间。Windows 版不支持 ARM 处理器的电脑。",
    "装好后打开 Rhino，在命令行输入 `Grasshopper` 回车，能出现画布就是装好了。",
  ]),

  H2("4　八爪鱼采集器"),
  P("第 1 段用它从一个公开的网页上采一张表格。"),
  LINK("官网", "https://www.bazhuayu.com/"),
  ...steps([
    "在官网首页找到下载，按自己的系统安装。",
    "打开后注册一个账号并登录。免费版够用，不需要付费。",
    "能看到新建任务的界面，就是装好了。",
  ]),

  H2("5　Power BI Desktop　只有 Windows"),
  P("第 3 段用它直接连数据库做图。"),
  ...steps([
    "打开 Microsoft Store，搜索 `Power BI Desktop`，点获取。也可以从微软官网下载安装包。",
    "装好后打开。弹出的登录窗口可以关掉，不登录也能用。",
    "能看到“选择数据源或以空白报表开始”的首页，就是装好了。",
  ]),

  H2("不用装的"),
  BL("**RAWGraphs**：网页工具，课上用浏览器打开 `app.rawgraphs.io`。请先在自己的网络下试一次能不能打开。"),
  BL("**浏览器**：Chrome 或 Edge 的较新版本。"),

  H1("课前自检"),
  P("上课前一晚对着这张表过一遍。有一项不行的，上课前找我，不要等到课上。"),
  CK("`DataWorkshop` 文件夹建好了，路径里没有中文和空格"),
  CK("MySQL 的 root 密码记下来了"),
  CK("MySQL Workbench 能连上本机的 MySQL"),
  CK("Rhino 里输入 `Grasshopper` 能打开画布"),
  CK("八爪鱼采集器能登录"),
  CK("Windows：Power BI Desktop 能打开到首页"),
  CK("Mac：已经在群里回复“Mac”"),
  CK("浏览器能打开 `app.rawgraphs.io`"),
  GAP(100),

  H1("当天请带"),
  BL("笔记本电脑和电源"),
  BL("鼠标。Rhino 和 Grasshopper 用触控板很难操作"),
  GAP(100),
  P("课上用到的数据、脚本和步骤讲义会在课前发到 [　群 / 网盘 / 链接　]。", { color: GREY }),
];

const doc = new Document({
  creator: "钟金宝", title: "数字技术工作坊 课前准备",
  styles: {
    default: {
      document: { run: { font: FONT, size: 21, color: INK } },
      heading1: { run: { font: FONT, size: 28, bold: true, color: INK }, paragraph: { spacing: { before: 380, after: 140 }, keepNext: true } },
      heading2: { run: { font: FONT, size: 23, bold: true, color: INK }, paragraph: { spacing: { before: 280, after: 80 }, keepNext: true } },
    },
  },
  numbering: { config: [
    { reference: "steps", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 420, hanging: 420 } }, run: { font: FONT, color: GREY } } }] },
    { reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 420, hanging: 420 } }, run: { font: FONT, color: GREY } } }] },
    { reference: "checks", levels: [{ level: 0, format: LevelFormat.BULLET, text: "☐", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 480, hanging: 480 } }, run: { font: { ascii: "Segoe UI Symbol", hAnsi: "Segoe UI Symbol", eastAsia: "Microsoft YaHei" }, size: 24 } } }] },
  ] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: body }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync("课前准备_软件安装.docx", b); console.log("ok", b.length); });
