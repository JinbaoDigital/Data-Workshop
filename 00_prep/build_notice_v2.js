const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, LevelFormat, VerticalAlign } = require("docx");
const FONT = { ascii: "Microsoft YaHei", hAnsi: "Microsoft YaHei", eastAsia: "Microsoft YaHei", cs: "Microsoft YaHei" };
const W = 9070;
const r = (t, o = {}) => new TextRun({ text: t, font: FONT, size: o.size || 22, bold: !!o.bold, color: "000000" });
const P = (t, o = {}) => new Paragraph({ children: [r(t, o)], alignment: o.align, spacing: { before: o.before || 0, after: o.after == null ? 160 : o.after, line: 380 } });
const LI = (t) => new Paragraph({ numbering: { reference: "n", level: 0 }, children: [r(t)], spacing: { after: 80, line: 380 } });
const line = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const widths = [700, 2900, 2970, 2500];
const cell = (t, i, bold) => new TableCell({ width: { size: widths[i], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
  margins: { top: 80, bottom: 80, left: 100, right: 100 }, borders: { top: line, bottom: line, left: line, right: line },
  children: [new Paragraph({ children: [r(t, { size: 20, bold })], alignment: i === 0 ? AlignmentType.CENTER : AlignmentType.LEFT, spacing: { after: 0, line: 320 } })] });
const rows = [
  ["序号", "软件", "下载地址", "备注"],
  ["1", "MySQL Community Server 8.4", "dev.mysql.com/downloads/mysql", "安装时设置的 root 密码请记住"],
  ["2", "MySQL Workbench", "dev.mysql.com/downloads/workbench", ""],
  ["3", "Rhino 8", "www.rhino3d.com/download", "无授权可用 90 天试用版"],
  ["4", "八爪鱼采集器", "www.bazhuayu.com", "需注册账号，免费版即可"],
  ["5", "Power BI Desktop", "Microsoft Store", "仅 Windows"],
  ["6", "MySQL Connector/NET 8.4.0", "downloads.mysql.com/archives/c-net", "仅 Windows，版本请选 8.4.0"],
];
const doc = new Document({
  creator: "ISGBA GAFA", title: "课前通知",
  styles: { default: { document: { run: { font: FONT, size: 22 } } } },
  numbering: { config: [{ reference: "n", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 440, hanging: 440 } }, run: { font: FONT } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1418, left: 1418, right: 1418 } } }, children: [
    P("课前通知（更新）", { size: 32, bold: true, align: AlignmentType.CENTER, after: 360 }),
    P("各位同学："),
    P("数字技术工作坊定于 2026 年 12 月 4 日（星期五）下午 2:00 在昌岗校区设计大厦 3 楼 325 室进行。本次为上机课，请自带笔记本电脑，并在上课前安装以下软件。", { after: 240 }),
    new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths, rows: rows.map((row, k) => new TableRow({ children: row.map((t, i) => cell(t, i, k === 0)) })) }),
    P("注意事项：", { before: 320, bold: true, after: 100 }),
    LI("Power BI Desktop 没有 Mac 版。使用 Mac 的同学请于 12 月 3 日前告知，课上与使用 Windows 的同学同组。"),
    LI("安装包较大，请提前完成，不要留到课上安装。"),
    LI("MySQL 安装完成后，请运行 MySQL Configurator 完成配置，否则数据库无法启动。"),
    LI("课上需要用到 MySQL 的 root 密码，请务必记住。"),
    LI("请带电源和鼠标。"),
    LI("安装遇到问题，请在上课前联系任课教师。"),
    P("数智赋能人文 科技驱动研究", { align: AlignmentType.RIGHT, before: 360, after: 0 }),
    P("Digital Intelligence Empowers the Humanities", { align: AlignmentType.RIGHT, after: 0, size: 20 }),
    P("Technology Drives Research", { align: AlignmentType.RIGHT, after: 120, size: 20 }),
    P("广州美术学院湾区创新学院", { align: AlignmentType.RIGHT, after: 0 }),
    P("ISGBA GAFA", { align: AlignmentType.RIGHT, after: 120, size: 20 }),
    P("2026 年 12 月 2 日", { align: AlignmentType.RIGHT }),
  ] }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync("课前通知_v2.docx", b); console.log("ok"); });
