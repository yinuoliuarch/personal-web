#!/usr/bin/env python3
"""Build the portfolio from site.json and projects/*/project.json.

    python3 build.py            -> index.html (about + contact), work/index.html (project names),
                                   work/<slug>/index.html (one per project)
    python3 build.py --preview  -> same, but the home page goes to preview.html
                                   (so the live index.html is not touched)

A project page is laid out in lettered sections, like the thesis statement:
  a  Brief            <- "summary"
  b, c, ...           <- "chapters": [{"title": ..., "text": [...], "images": ["images/x.jpg", ...]}]
If a project has no "chapters" yet, its "description" becomes one section and its
images are grouped by kind (drawings, models, ...). An image file that is missing
shows as an empty frame, so you can delete images and decide later.

Edit the JSON files, then run this again. Standard library only.
"""
import json, sys, html
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PREVIEW = "--preview" in sys.argv
HOME_FILE = "preview.html" if PREVIEW else "index.html"
IX = "index.html" if PREVIEW else ""  # local files need explicit index.html; the live site uses clean URLs
LETTERS = "abcdefghijklmnopqrstuvwxyz"
KIND_TITLES = [("photo", "Photographs"), ("drawing", "Drawings"), ("map", "Maps"), ("diagram", "Diagrams"),
               ("collage", "Collages"), ("render", "Renderings"), ("model", "Models"), ("grid", "Studies")]

def e(s):
    return html.escape(str(s or ""), quote=True)

def img_size(path):
    """Width/height from a JPEG or PNG header, without Pillow."""
    try:
        with open(path, "rb") as f:
            head = f.read(26)
            if head[:8] == b"\x89PNG\r\n\x1a\n":
                return int.from_bytes(head[16:20], "big"), int.from_bytes(head[20:24], "big")
            f.seek(2)
            while True:
                marker = f.read(2)
                if len(marker) < 2 or marker[0] != 0xFF:
                    return None
                if marker[1] in (0xC0, 0xC1, 0xC2):
                    f.read(3)
                    h = int.from_bytes(f.read(2), "big"); w = int.from_bytes(f.read(2), "big")
                    return w, h
                f.seek(int.from_bytes(f.read(2), "big") - 2, 1)
    except OSError:
        return None

site = json.loads((ROOT / "site.json").read_text(encoding="utf-8"))

# version tags so browsers fetch the new CSS/JS after each change instead of a cached copy
import hashlib
def ver(name):
    return hashlib.md5((ROOT / name).read_bytes()).hexdigest()[:8]
V = {n: ver(n) for n in ("site.css", "site.js", "home.js")}

def load(folder):
    p = json.loads((ROOT / "projects" / folder / "project.json").read_text(encoding="utf-8"))
    p["_dir"] = f"projects/{folder}"
    return p

# "show" in site.json limits the site to those project folders (the others stay in projects/, hidden)
SHOW = site.get("show")
groups = [(g["label"], [load(f) for f in g["projects"] if not SHOW or f in SHOW]) for g in site["groups"]]
groups = [(l, ps) for l, ps in groups if ps]
flat = [p for _, ps in groups for p in ps]

def year_of(p):
    return p.get("term") or str(p.get("year") or "")

def head(title, desc, up):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<link rel="stylesheet" href="{up}site.css?v={V['site.css']}">
</head>
"""

def ext_links():
    return "".join(
        f'<a href="{e(l["href"])}"{" target=_blank rel=noopener" if l["href"].startswith("http") else ""}>{e(l["label"])} ↗</a>'
        for l in site["links"])

def write(rel, text):
    out = ROOT / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8")

def bar(up, here=None):
    """The same banner on every page, home included: the name, then every project; the open page is the blue box."""
    me = ' class="me here" aria-current="page"' if here is None else ' class="me"'
    items = "".join(f'<a href="{up}work/{e(p["slug"])}/{IX}"' + (' class="here" aria-current="page"' if p["slug"] == here else "") + f'>{e(p["title"])}</a>'
                    for p in flat)
    return f'<nav class="bar"><a{me} href="{up or "./"}{HOME_FILE}">{e(site["name"])}</a>{items}</nav>'

# ---------- home: about + contact, one screen ----------
CN_FONT = '<link rel="stylesheet" href="name-cn.css">'

def home(bg="a"):
    contact = "".join(
        f'<li><span class="k">{e(l["label"])}</span><a href="{e(l["href"])}"{" target=_blank rel=noopener" if l["href"].startswith("http") else ""}>'
        f'{e(l.get("text") or l["href"].replace("mailto:", "").replace("https://", "").replace("www.", "").rstrip("/"))}</a></li>'
        for l in site["links"])
    words = json.dumps(site.get("bounce_words", []), ensure_ascii=False)
    show_cn = site.get("show_name_cn")  # set to true in site.json to bring the Chinese name back
    cn = f'<span class="cn" lang="zh">{e(site["name_cn"])}</span>' if show_cn else ""
    # project names bottom left; pointing at one swaps the drifting words for its cover
    names, pics = "", ""
    for k, p in enumerate(flat):
        src = f'{p["_dir"]}/{p.get("cover", "cover.jpg")}'
        names += f'<li><a href="work/{e(p["slug"])}/{IX}" data-k="{k}">{e(p["title"])}</a></li>'
        if (ROOT / src).exists():
            pics += f'<img src="{e(src)}" alt="" data-k="{k}">'
    return head(site["title"], site["intro"], "").replace("</head>", (CN_FONT if show_cn else "") + "\n</head>") + f"""<body class="one" data-bg="{bg}">
<div id="stage">
<canvas id="bg" aria-hidden="true" data-words='{e(words)}'></canvas>
{bar("")}
<main class="screen home">
  <div class="left">
    <h1 class="name"><span class="en">{e(site["name"])}</span>{cn}</h1>
    <section id="about"><span class="lbl">About</span><p>{e(site["intro"])}</p></section>
    <section id="contact"><span class="lbl">Contact</span><ul class="kv">{contact}<li><span class="k">Based in</span><span>{e(site["location"])}</span></li></ul></section>
    <section id="projects"><span class="lbl">Projects</span><ul class="list">{names}</ul></section>
  </div>
  <div class="panel master" aria-hidden="true">{pics}</div>
</main>
</div><div id="spacer"></div>
<script src="site.js?v={V['site.js']}"></script>
<script src="home.js?v={V['home.js']}"></script>
</body>
</html>
"""

# ---------- projects: names only ----------
def projects_index():
    items, pics = [], []
    for k, p in enumerate(flat):
        src = f'{p["_dir"]}/{p.get("cover", "cover.jpg")}'
        items.append(f'<li><a href="../work/{e(p["slug"])}/{IX}" data-k="{k}">{e(p["title"])}</a></li>')
        if (ROOT / src).exists():
            pics.append(f'<img src="../{e(src)}" alt="" data-k="{k}" loading="lazy">')
    blocks = [f'<ul class="list">{"".join(items)}</ul>']
    return head(f'Projects — {site["name"]}', site["intro"], "../") + f"""<body class="one">
<div id="stage">
{bar("../")}
<main class="screen index">
  <div class="left">
    <h1 class="display">Projects</h1>
    <div class="names">{"".join(blocks)}</div>
  </div>
  <div class="panel master" aria-hidden="true">{"".join(pics)}</div>
</main>
</div><div id="spacer"></div>
<script src="../site.js?v={V['site.js']}"></script>
</body>
</html>
"""

# ---------- one project ----------
def image_entry(p, ref):
    """ref is a file path inside the project folder, or an images[] dict."""
    meta = ref if isinstance(ref, dict) else next((i for i in p.get("images", []) if i.get("file") == ref), {"file": ref})
    return meta

def short_caption(im):
    """2-3 words: an image's "short" field, else the part of its caption before a dash, else its first three words."""
    if im.get("short"): return im["short"]
    cap = (im.get("caption") or "").split(" — ")[0].split(" – ")[0]
    words = cap.split()
    return " ".join(words[:3]) if len(words) > 3 else cap

def figure(p, im, num=""):
    src = f'{p["_dir"]}/{im.get("file", "")}'
    cap = short_caption(im)
    if not im.get("file") or not (ROOT / src).exists():
        return f'<figure class="ph" data-cap="{e(cap)}"><div class="box"><span>Image</span></div></figure>'
    return f'<figure data-cap="{e(cap)}"><img src="../../{e(src)}" alt="{e(cap)}" loading="lazy"></figure>'

def chapters_of(p):
    """List of (title, [paragraphs], [image dicts], extra_html)."""
    out = []
    if p.get("embed"):
        src = f'../../{p["_dir"]}/{p["embed"]}'
        cover = f'../../{p["_dir"]}/{p.get("cover", "cover.jpg")}'
        live = (f'<div class="embed" data-src="{e(src)}" data-title="{e(p["title"])}">'
                f'<div class="stage"><div class="frame"></div><button class="shield" type="button" style="background-image:url(&quot;{e(cover)}&quot;)"><span>Click to explore the map</span></button></div>'
                f'<p class="ctl">{e(p.get("embed_hint"))} <a href="{e(src)}" target="_blank" rel="noopener">Open full page ↗</a></p></div>')
        out.append(("Interactive map", [], [], live))
    if p.get("chapters"):
        for c in p["chapters"]:
            out.append((c["title"], c.get("text", []), [image_entry(p, r) for r in c.get("images", [])], ""))
        return out
    if p.get("description"):
        out.append(("Project description", p["description"], [], ""))
    for s in p.get("sections", []):
        txt = [s["text"]] + ([f'Credit: {s["credit"]}'] if s.get("credit") else [])
        out.append((s["title"], txt, [], ""))
    imgs = [i for i in p.get("images", []) if not i.get("is_hero")]
    used = set()
    for kind, title in KIND_TITLES:
        group = [i for i in imgs if (i.get("kind") == kind or (kind == "render" and i.get("kind") == "hero"))]
        if group:
            out.append((title, [], group, "")); used.update(id(i) for i in group)
    rest = [i for i in imgs if id(i) not in used]
    if rest:
        out.append(("Images", [], rest, ""))
    if not imgs and not p.get("embed"):
        out.append(("Images", [], [{"caption": ""}, {"caption": ""}], ""))
    return out

def project_page(p):
    line = ", ".join(x for x in [p.get("context"), year_of(p)] if x)
    details = []
    if p.get("location"): details.append(("Location", p["location"]))
    if p.get("role"): details.append(("Role", p["role"]))
    if p.get("instructors"): details.append(("Instructors", ", ".join(p["instructors"])))
    if p.get("collaborators"): details.append(("With", ", ".join(p["collaborators"])))
    rows = ""  # location / role / instructors are kept in project.json but not shown
    overview = p.get("overview") or [p.get("summary", "")]
    # an overview item is a paragraph, or {"title": ..., "text": ...} for a titled one
    desc = "".join(f'<span class="lbl">{e(x["title"])}</span><p>{e(x["text"])}</p>' if isinstance(x, dict) else f"<p>{e(x)}</p>"
                   for x in overview if x)
    # "facts" are [label, value] rows at the foot of the column, the same two on every project: Role, Date; "tagline" opens the text on its own line
    facts = "".join(f'<li><span class="k">{e(k)}</span><span>{e(v)}</span></li>' for k, v in p.get("facts") or [["Project", line]])
    if p.get("tagline"): desc = f'<p>{e(p["tagline"])}</p>' + desc
    cover = {"file": p.get("cover", "cover.jpg"), "caption": cover_caption(p)}
    imgs, extra = [cover], ""
    for _, _, ims, ex in chapters_of(p):
        imgs += ims; extra += ex
    # every project shows its work in the same fixed panel on the right
    if p.get("window"):  # a live web page, e.g. the thesis statement
        w = p["window"]
        inner = f'<iframe class="win" src="{e(w["url"])}" title="{e(w.get("label", p["title"]))}" data-w="{int(w.get("render_width", 1440))}"></iframe>'
        barhtml = (f'<span>{e(w.get("label", ""))}</span><span class="sp"></span>'
                   f'<button type="button" class="win-full">Enlarge</button><a href="{e(w["url"])}" target="_blank" rel="noopener">Open in new tab ↗</a>')
    elif p.get("phone"):  # a working app prototype, shown inside a phone
        ph = p["phone"]
        src = f'../../{p["_dir"]}/'
        inner = '<div class="phones">' + "".join(
            f'<div class="phone"><iframe src="{e(src + s["file"])}" title="{e(s["label"])}"></iframe></div>' for s in ph["screens"]) + '</div>'
        barhtml = ""  # the phone stands alone, no caption
    elif p.get("video"):  # a film
        v = p["video"]
        inner = (f'<video src="../../{e(p["_dir"])}/{e(v["file"])}" poster="../../{e(p["_dir"])}/{e(v.get("poster", ""))}" '
                 f'controls playsinline preload="metadata" style="aspect-ratio:{v.get("width", 16)}/{v.get("height", 9)}"></video>')
        barhtml = ""
    else:  # images: one at a time, flipped through
        figs = "".join(figure(p, im) for im in imgs)
        n = len(imgs)
        inner = f'<div class="viewer">{figs}</div>' + ('<button type="button" class="hit prev" aria-label="Previous image"></button><button type="button" class="hit next" aria-label="Next image"></button>' if n > 1 else "")
        barhtml = (f'<span class="count">01 / {n:02d}</span><span class="cap-now"></span><span class="sp"></span>'
                   + ('<button type="button" class="go prev">←</button><button type="button" class="go next">→</button>' if n > 1 else ""))
    right = f'<div class="panel">{inner}</div><p class="panel-bar">{barhtml}</p>' if barhtml else f'<div class="panel bare">{inner}</div>'
    image_row = ""
    return head(f'{p["title"]} — {site["name"]}', p.get("summary", ""), "../../") + f"""<body class="split">
<div id="stage">
{bar("../../", p["slug"])}
<main class="screen proj">
  <div class="left">
    <h1 class="display sel">{e(p["title"])}</h1>
    <div class="desc">{desc}</div>
    <ul class="kv facts">{facts}</ul>
  </div>
  {right}
</main>
</div><div id="spacer"></div>
<script src="../../site.js?v={V['site.js']}"></script>
</body>
</html>
"""

def cover_caption(p):
    if p.get("cover_caption"): return p["cover_caption"]
    hero = next((i for i in p.get("images", []) if i.get("is_hero")), None)
    return hero["caption"] if hero else ""

# ---------- old about/ address: send to home ----------
def about_redirect():
    return f'''<!doctype html><meta charset="utf-8"><title>{e(site["name"])}</title>
<meta http-equiv="refresh" content="0; url=../{HOME_FILE}"><link rel="canonical" href="../">'''

write(HOME_FILE, home(site.get("home_bg", "a")))
if PREVIEW:  # extra home variants to compare
    for v in "abc":
        write(f"preview-{v}.html", home(v))
write("work/index.html", about_redirect())  # the project list now lives on the home page
import shutil
for d in (ROOT / "work").glob("*/"):  # pages of hidden or renamed projects
    if d.is_dir() and d.name not in {p["slug"] for p in flat}:
        shutil.rmtree(d)
for p in flat:
    write(f'work/{p["slug"]}/index.html', project_page(p))
write("about/index.html", about_redirect())
print(f"wrote {HOME_FILE}, work/ (index + {len(flat)} projects), about/")
