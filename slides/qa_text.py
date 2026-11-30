# qa_text.py — 本课件的文字检查，由 lib/qa_text.py 改来（lib 里那份是 G-code 课件的原件，不改）。
# 改动：去掉只和 G-code 课件有关的三条（透视/顶视、Y-0.00、八步），因为这里要写 数据透视表；代码块里的 ? 和 ! 不计。
# text QA for the academic decks: banned-pattern counts, body word budget, notes sentence count.
#   python3 qa_text.py deck.pptx slides.json
# Needs python-pptx. Budget: CJK chars + Latin words of non-mono, non-grey text >= 18 pt, title excluded (limit ~70).
import sys, re, json
from pptx import Presentation
from pptx.util import Pt
deck = sys.argv[1]
prs = Presentation(deck)
MONO = {"Consolas", "Menlo", "Courier New"}
def run_info(r, default_size=None):
    sz = r.font.size.pt if r.font.size else default_size
    face = r.font.name
    return sz, face
slides = []
for i, s in enumerate(prs.slides, 1):
    title, body, other, mono = "", [], [], []
    for sh in s.shapes:
        if sh.is_placeholder and sh.placeholder_format.type is not None and 'TITLE' in str(sh.placeholder_format.type):
            title = sh.text_frame.text.replace("\n", " ").replace("\x0b", " ")
            continue
        if sh.is_placeholder:
            other.append(sh.text_frame.text); continue
        frames = []
        if sh.has_text_frame: frames.append(sh.text_frame)
        if getattr(sh, "has_table", False) and sh.has_table:
            for row in sh.table.rows:
                for c in row.cells: frames.append(c.text_frame)
        for tf in frames:
            for p in tf.paragraphs:
                for r in p.runs:
                    sz, face = run_info(r)
                    t = r.text
                    if not t.strip(): continue
                    xml = r._r.xml
                    grey = 'val="tx2"' in xml or 'val="6B6B6B"' in xml   # grey = labels, paths, numbering
                    if face in MONO: mono.append(t)
                    elif grey: other.append(t)
                    elif sz and sz >= 18: body.append(t)
                    else: other.append(t)
    notes = s.notes_slide.notes_text_frame.text if s.has_notes_slide else ""
    slides.append(dict(n=i, title=title, body=" ".join(body), other=" ".join(other), mono=" ".join(mono), notes=notes,
                       layout=s.slide_layout.name))
def units(t):
    cjk = len(re.findall(r"[一-鿿]", t))
    lat = len(re.findall(r"[A-Za-z0-9θπΔ][A-Za-z0-9θπΔ._\-+/]*", t))
    return cjk + lat
BANNED = {
    "title_semicolon(；)": ("title", r"[；;]"),
    "title_而_template": ("title", r"[^，]而[^且]"),
    "personification(在听|认识|照着走)": ("all", r"在听|认识|照着走"),
    "corner_quotes(「」)": ("all", r"[「」『』]"),
    "middle_dot(·・•)": ("all", r"[·・•]"),
    "eyebrow(概念|阶段|动画|演示)": ("all", r"概念|阶段|动画|演示"),
    "arrow(→⇒➜)": ("all", r"[→⇒➜]"),
    "不是…而是": ("all", r"不是[^。]*而是"),
    "本质上": ("all", r"本质上"), "核心": ("all", r"核心"), "关键在于": ("all", r"关键在于"),
    "让我们": ("all", r"让我们"), "其实": ("all", r"其实"),
    "question_mark(？?)": ("all", r"[？?]"),
    "exclamation(！!)": ("all", r"[！!]"),
    "emoji": ("all", r"[\U0001F300-\U0001FAFF☀-➿]"),
    "video_ui(单击|点击|分钟?\\d|秒　)": ("video", r"单击|点击|\d+ ?分 ?\d+ ?秒|播放画面"),
}
counts = {k: [] for k in BANNED}
for s in slides:
    fields = {"title": s["title"], "body": s["body"], "other": s["other"], "notes": s["notes"], "mono": s["mono"]}
    for k, (scope, rx) in BANNED.items():
        if scope == "title": tgt = {"title": fields["title"]}
        elif scope == "video": tgt = {"title": fields["title"], "body": fields["body"], "other": fields["other"]}
        else: tgt = dict(fields)
        if k.startswith(("question_mark", "exclamation")): tgt.pop("mono", None)
        for fname, txt in tgt.items():
            for m in re.finditer(rx, txt):
                if scope == "video" and not s.get("video"): pass
                counts[k].append((s["n"], fname, txt[max(0, m.start()-12):m.end()+12].replace("\n", " ")))
print("== banned-pattern counts ==")
for k, v in counts.items():
    print(f"{k}: {len(v)}")
    for x in v: print("    ", x)
print("\n== body budget (CJK chars + Latin words, size>=18 non-mono, excluding title) ==")
for s in slides:
    u = units(s["body"])
    flag = "  OVER" if u > 70 else ""
    print(f"{s['n']:>2} {u:>3}{flag}  [{s['layout']}] {s['title'][:40]}")
print("\n== notes sentences ==")
for s in slides:
    n = len([x for x in re.split(r"[。]", s["notes"]) if x.strip()])
    bullets = bool(re.search(r"(^|\n)\s*([-•*]|\d+[.、])\s", s["notes"]))
    flag = ("  CHECK" if n < 2 or n > 6 else "") + ("  BULLETS" if bullets else "")
    print(f"{s['n']:>2} {n}{flag}")
json.dump(slides, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
