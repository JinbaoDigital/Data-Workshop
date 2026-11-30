# 给在这个仓库里工作的 Claude Code

这是一堂下午工作坊的教材仓库。开始前读 `BRIEF.md`（课程、写法规则、边界），再按 `TASKS_windows.md` 从上往下做。

## 你在 Windows 上，负责所有执行

- 云端写的 SQL、Python、GhPython 都没有跑过。跑不通就改，改完把文件头的 `状态：` 一行改成 `已在 Windows 验证 YYYY-MM-DD`。
- 每完成一个任务：在 `TASKS_windows.md` 里把方框勾上，在它下面的 `结果：` 写一两行实际情况，然后 commit 并 push。
- 提交信息用中文，一句话说做了什么。

## 不要做的事

- 不改 `slides/lib/` 里的两个文件。
- 不改 `01_data/raw/` 里已经取好的数据；重新取数就带日期另存。
- 不删文件，不覆盖已有的课件；大改先拷到 `_previous_vN/`。
- 不造数据。取不到、连不上、装不上，就停下来写进结果栏并告诉教师。
- 不把高德 key、MySQL root 密码写进任何文件或截图。key 用环境变量 `AMAP_KEY`。
- 不采集需要登录的页面，不采集用户评论和个人信息。
- 不替教师决定没定的事（日期、题目、是否换工具）。列出选项，问。

## 截图

- 文件名和内容以 `slides/shots.tsv` 为准，存到 `slides/assets/shots/`，PNG。
- 窗口宽 1600 像素左右，系统缩放 100%，浅色主题，软件界面语言用简体中文（Workbench 只有英文）。
- 截图里不要出现个人信息：账号邮箱、root 密码、桌面上别的窗口。
- 每张图配一个同名 `.json` 写红框的像素位置，格式见 `slides/build_deck.js` 开头。
- 需要人手点击的界面，如果你不能自己操作，就把要做的步骤一步一步告诉教师，他点，你用 `tools/shot.ps1` 截。

## 常用命令

```powershell
python 01_data/tests/test_coord.py            # 坐标换算自检，不需要网络
python 01_data/scripts/fetch_amap_poi.py --probe
python 01_data/scripts/make_numbers.py        # 写 slides/numbers.json
cd slides; npm install; node build_deck.js --list   # 建课件，列出还缺的截图和数字
python slides/qa_text.py 数据工作坊_课件.pptx slides/_qa.json   # 禁用写法计数应全为 0
```
