#!/bin/sh
# 把仓库根目录下的每个课件 .pptx 各存一份同名 PDF（LibreOffice 转，字体和 PowerPoint 里略有出入）。
# 用法：sh slides/to_pdf.sh        每次重建课件之后跑一次
cd "$(dirname "$0")/.." || exit 1
for f in *.pptx; do soffice --headless --convert-to pdf --outdir . "$f" >/dev/null 2>&1 && echo "$f -> ${f%.pptx}.pdf"; done
