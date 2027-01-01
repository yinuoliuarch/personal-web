#!/usr/bin/env python3
"""Build the portfolio from site.json and projects/*/project.json. Standard library only.

    python3 build.py            -> index.html, work/<slug>/, playground/
    python3 build.py --local    -> the same, with links that also work when files are opened directly

site.json
  "latest"   the project folders shown on the home page, in order
  "sections" the groups on the All work page: title and list of project folders
  "ai"       the last part of the home page: title and [heading, text] rows, at #ai
  "roles"    the words the visitor can switch between at the top of the home page: label and intro
             ("small" is a word of the label set a little smaller, for capitals).
             "link" turns some of the intro's words into a link: [words, address].
             The first is the default; yinuoliu.com/?as=<key> opens the site on another.
project.json
  "blurb"    one line in the home page list
  "tag"      what kind of work it is, on the All work page
  "overview" the text beside the work              "facts"  [label, value, optional link] rows
  "stage"    the work on the first screen:
             {"type": "phones", "items": ["a.webp", {"live": "demo/index.html"}, "b.webp"]}
             {"type": "live", "src": "index.html"}, {"type": "views", "items": [[file, caption], ...]},
             {"type": "loop", "src": "loop.mp4", "poster": "loop.jpg"} or {"type": "image", "src": "cover.jpg"}
  "case"     sections of the story: title, text[], and any of figure + caption, quote + quote_by, table,
             phones [{"live": ... or "image": ..., "label": ...}]
  "page"     true: the page is written by hand in page.html ({dir} is the project folder), with its own page.css and page.js
  "board"    a colour: the images sit together on one board of that colour, with "images_title" above
  Without "case", the story is the project's description, sections and images with their captions and credits.
"""
import hashlib, html, json, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
IX = "index.html" if "--local" in sys.argv else ""  # the live site uses clean URLs

def e(s): return html.escape(str(s if s is not None else ""), quote=True)
def ver(name): return hashlib.md5((ROOT / name).read_bytes()).hexdigest()[:8]
V = {n: ver(n) for n in ("web.css", "web.js", "frog.js")}  # so browsers fetch the new file after a change
site = json.loads((ROOT / "site.json").read_text(encoding="utf-8"))

def img_size(path):
    """Width and height from a JPEG, PNG or lossy WebP header."""
    with open(path, "rb") as f:
        head = f.read(30)
        if head[:8] == b"\x89PNG\r\n\x1a\n":
            return int.from_bytes(head[16:20], "big"), int.from_bytes(head[20:24], "big")
        if head[:4] == b"RIFF" and head[12:16] == b"VP8 ":
            return int.from_bytes(head[26:28], "little") & 0x3fff, int.from_bytes(head[28:30], "little") & 0x3fff
        f.seek(2)
        while True:
            m = f.read(2)
            if len(m) < 2 or m[0] != 0xFF: return None
            if m[1] in (0xC0, 0xC1, 0xC2):
                f.read(3); h = int.from_bytes(f.read(2), "big"); return int.from_bytes(f.read(2), "big"), h
            f.seek(int.from_bytes(f.read(2), "big") - 2, 1)

def load(folder):
    p = json.loads((ROOT / "projects" / folder / "project.json").read_text(encoding="utf-8"))
    p["dir"] = f"projects/{folder}"
    return p
folders = list(dict.fromkeys(site["latest"] + [f for s in site["sections"] for f in s["projects"]]))
P = {f: load(f) for f in folders}
def cover(p): return f'{p["dir"]}/{p.get("cover", "cover.jpg")}'
def img(src, up, alt="", lazy=True, cls=""):
    size = img_size(ROOT / src)
    dims = f' width="{size[0]}" height="{size[1]}"' if size else ""
    return f'<img src="{up}{e(src)}" alt="{e(alt)}"{dims}{" loading=lazy" if lazy else ""}{f" class={cls}" if cls else ""}>'

# Opening a project grows its picture into the project page; going back shrinks it to where it was.
# Browsers without page-to-page view transitions simply open the page.
SWAP = """(()=>{const slug=u=>(new URL(u).pathname.match(/work\\/([^/]+)\\/(index\\.html)?$/)||[])[1],
seen=x=>{const r=x.getBoundingClientRect();return Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))},
mark=s=>{const all=[...document.querySelectorAll('[data-work]')];all.forEach(x=>{x.style.viewTransitionName='none';x.querySelectorAll('.fill,figure img,iframe').forEach(im=>im.style.viewTransitionName='none')});
document.documentElement.classList.toggle('vt',!!s);if(!s)return;for(const part of ['title','work']){/* a work can be on home twice, as a slide and as a row: only the one in view moves */
const x=all.filter(x=>x.dataset.work===s&&(x.dataset.part||'work')===part).sort((a,b)=>seen(b)-seen(a))[0];if(!x||part==='title'&&!seen(x))continue;x.style.viewTransitionName=part;
const im=part==='work'&&(x.closest('.tool')&&x.querySelector('iframe')||x.querySelector('.fill')||x.querySelector('figure.on img')||x.querySelector('figure img'));if(im)im.style.viewTransitionName='pic'}};
/* a picture only grows or shrinks when it is on screen on both pages; from far down a page it would fall in from above, so the pages just fade */
const here=s=>[...document.querySelectorAll('[data-work]')].some(x=>x.dataset.work===s&&(x.dataset.part||'work')==='work'&&seen(x)>.35*Math.min(x.offsetWidth*x.offsetHeight,innerWidth*innerHeight));
const keep=v=>{try{if(v===undefined){const k=sessionStorage.getItem('vt');sessionStorage.removeItem('vt');return k}sessionStorage.setItem('vt',v)}catch(e){}};
addEventListener('pageswap',e=>{if(e.viewTransition&&e.activation){const s=slug(e.activation.entry.url)||slug(location.href),ok=!!s&&here(s);keep(ok?'1':'0');mark(ok?s:null)}});
addEventListener('pagereveal',e=>{if(e.viewTransition){const me=slug(location.href),from=window.navigation&&navigation.activation&&navigation.activation.from;
const s=me||(from?slug(from.url):''),ok=keep()!=='0'&&!!s&&here(s);mark(ok?s:null);window.vt=e.viewTransition;const ty=vt.types;if(ty){if(!ok)ty.add('fade');else if(document.querySelector('.tool'))ty.add('grow');else if(document.querySelector('[data-work="'+s+'"]>video'))ty.add('shrink')}e.viewTransition.finished.finally(()=>mark(null))}})})()"""

# the Playground page and its link exist only once site.json has a "play" entry
PLAY = f'<a href="{{up}}playground/{IX}"{{on}}>Playground</a>' if site.get("play") else ""

# ---------- page shell ----------
def page(title, desc, up, body, here="", cls="", css="", js=""):
    home = f"{up}{IX}" or "./"
    cur = lambda k: ' aria-current="page"' if k == here else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{up}favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
<link rel="stylesheet" href="{up}web.css?v={V['web.css']}">
{css}<script>{SWAP}</script>
</head>
<body{f' class="{cls}"' if cls else ''}>
<header class="bar"><a href="{home}">{e(site["name"])}</a>
<nav><a href="{f"{up}{IX}#work" if up else "#work"}">Work</a>{PLAY.format(up=up, on=cur("playground"))}</nav><span></span>
<button type="button" class="jot" aria-haspopup="dialog">Leave a note</button></header>
<dialog class="jotter" aria-label="Leave a note"><form method="dialog" data-to="{e(site["email"])}"><textarea name="note" rows="5" maxlength="1200" placeholder="Hello, a question, a frog fact…" aria-label="Your note" required></textarea>
<input name="who" maxlength="80" placeholder="Your name, if you like" aria-label="Your name, optional" autocomplete="name"><p><small>Opens your mail app with the note filled in.</small><button class="go">Send</button></p></form></dialog>
{body}
{js}<script src="{up}web.js?v={V['web.js']}"></script>
</body>
</html>
"""

# ---------- the work on a first screen ----------
def phone(p, it, up, main=False, cur="Try it"):
    cls = "phone main" if main else "phone"
    if isinstance(it, dict):
        src = f'{up}{p["dir"]}/{it["live"]}'
        still = f' style="background-image:url({up}{e(p["dir"])}/{e(it["still"])})"' if it.get("still") else ""
        return (f'<div class="{cls}"{still}><iframe src="{e(src)}" title="{e(it.get("label") or p["title"] + " prototype")}" loading="lazy"></iframe>'
                f'<button type="button" class="shield" data-cur="{cur}" aria-label="Use the prototype"></button></div>')
    return f'<div class="{cls}">{img(p["dir"] + "/" + it, up, "", True)}</div>'

CAP = '<p class="cap mono"><span class="now"></span><span class="n"></span></p>'

def stage(p, up, home):
    s = p.get("stage") or {"type": "image", "src": p.get("cover", "cover.jpg")}
    t, d = s["type"], p["dir"]
    go = p.get("go", "See the project"); verb = go.split()[0] if go.split()[0] in ("Read", "Watch") else "View"
    link = f'<a class="cover" data-cur="{verb}" href="work/{e(p["slug"])}/{IX}" aria-label="{e(go)}: {e(p["title"])}"></a>' if home else ""
    if t == "phones":
        return ('<div class="stage tallish"><div class="phones">' + "".join(phone(p, i, up, isinstance(i, dict)) for i in s["items"] if isinstance(i, dict) or not home)
                + '</div></div>')
    if t == "live":
        return (f'<div class="stage live" data-src="{up}{e(d)}/{e(s["src"])}" data-title="{e(p["title"])}">{img(cover(p), up, p["title"], True, "fill")}'
                f'<button type="button" class="shield" data-cur="Try it" aria-label="Use the interactive version"></button></div>')
    if t == "views":
        figs = "".join(f'<figure data-cap="{e(c)}">{img(f"{d}/{f}", up, c)}</figure>' for f, c in (s["items"][:1] if home else s["items"]))
        nxt = link or '<button type="button" class="cover" data-cur="Next" aria-label="Next view"></button>'
        return f'<div class="stage views">{figs}{"" if home else CAP}{nxt}</div>'
    if t == "loop":
        return (f'<div class="stage"><video class="fill" data-loop muted{"" if s.get("once") else " loop"} playsinline preload="metadata" poster="{up}{e(d)}/{e(s["poster"])}" data-still="{up}{e(cover(p))}" '
                f'src="{up}{e(d)}/{e(s["src"])}" aria-label="{e(s.get("label") or p["title"] + ", three silent excerpts")}"></video>{link}</div>')
    return f'<div class="stage">{img(d + "/" + s["src"], up, p["title"], home, "fill")}{link}</div>'

def staged(p, up, home):
    return stage(p, up, home).replace('<div class="stage', f'<div data-work="{e(p["slug"])}" class="stage', 1)

def words(p, up, home):
    h = "h2" if home else "h1"
    facts = "".join(f'<li><span>{e(k)}</span><span>' + (f'<a href="{e(u[0])}" target="_blank" rel="noopener">{e(v)} ↗</a>' if u else e(v)) + "</span></li>"
                    for k, v, *u in (p["facts"][:2] if home else p["facts"]))
    text = p["overview"][:1] if home else p["overview"]
    title = f'<{h} data-work="{e(p["slug"])}" data-part="title">{e(p["title"])}</{h}>'
    return f'<div class="txt">{title}{"".join(f"<p>{e(t)}</p>" for t in text)}<ul class="facts">{facts}</ul></div>'

# ---------- home: who, the latest three, and the way to the rest ----------
LINKS = "".join(f'<a href="{e(l["href"])}" target="_blank" rel="noopener">{e(l["label"])} ↗</a>' for l in site["links"] if l["href"].startswith("http"))
MAIL = f'<a class="big" href="mailto:{e(site["email"])}">{e(site["email"])}</a><p class="out">{LINKS}</p>'

def intro(r):
    w, to = r.get("link", ("", ""))
    return e(r["intro"]).replace(e(w), f'<a href="{e(to)}">{e(w)}</a>', 1) if w else e(r["intro"])

def method():
    a = site.get("ai")
    if not a: return ""
    rows = "".join(f'<div class="way"><h3>{e(h)}</h3><p>{e(t)}</p></div>' for h, t in a["items"])
    return f'<section class="group" id="ai"><h2>{e(a["title"])}</h2><div>{rows}</div></section>'

def home():
    R = site["roles"]; first = next(iter(R.values()))
    slides = "".join(f'<section class="slide" id="{e(P[f]["slug"])}">{words(P[f], "", True)}{staged(P[f], "", True)}</section>\n' for f in site["latest"])
    swap = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15l-4-4M20 16H5l4 4"/></svg>'
    # invisible copies of every role's words, so the text keeps one height and the frog one size whichever is showing
    ghosts = "".join(f'<div class="h1 ghost" aria-hidden="true">{e(site["name"])} is {e(r["article"])}<br><span class="role"><span>{e(r["label"]).replace(r.get("small") or chr(0), "<small>" + r.get("small", "") + "</small>")}</span>{swap}</span></div>' for r in R.values())
    lines = "".join(f'<p class="intro ghost" aria-hidden="true">{e(r["intro"])}</p>' for r in R.values())
    body = f"""<main>
<section class="hero">
<canvas class="frog" role="img" aria-label="A green frog, slowly turning"></canvas>
<div class="here"><p class="reach"><a class="mail" href="mailto:{e(site["email"])}">{e(site["email"])}</a><span class="out">{LINKS}</span></p>
<p>{e(site["location"])}<br><span class="mute">{e(site["open_to"])}</span></p></div>
<div><div class="same"><h1>{e(site["name"])} is <span class="art">{e(first["article"])}</span><br><button type="button" class="role"><span>{e(first["label"])}</span>{swap}</button></h1>{ghosts}</div>
<div class="same"><p class="intro" aria-live="polite">{intro(first)}</p>{lines}</div></div>
<a class="down" href="#{e(P[site["latest"][0]]["slug"])}">Selected work <i aria-hidden="true">↓</i></a>
</section>
{slides}<section class="end" id="work" aria-label="All work">{work_list()}{method()}</section>
</main>
<script src="frog.js?v={V['frog.js']}"></script>
<script type="application/json" id="roles">{json.dumps(R, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>"""
    return page(site["title"], first["intro"], "", body, "", "home")

def thumb(p, up): return f'<span class="thumb" data-work="{e(p["slug"])}">{img(cover(p), up)}</span>'

def row(f, up, at):
    p = P[f]
    return (f'<a class="row" href="{at}{e(p["slug"])}/{IX}">{thumb(p, up)}<span><b data-work="{e(p["slug"])}" data-part="title">{e(p["title"])}</b><span class="mute">{e(p["blurb"])}</span></span>'
            f'<span class="mute kind">{e(p.get("tag"))}</span><span class="mute year">{e(p["facts"][0][1])}</span></a>')

# ---------- all work: one list in groups ----------
def work_list():
    out = ""
    for s in site["sections"]:
        rows = "".join(row(f, "", "work/") for f in s["projects"])
        out += f'<section class="group"><h2>{e(s["title"])}</h2><div>{rows}</div></section>'
    return out

# ---------- playground: small things, each one can be used ----------
def playground():
    def tile(x):
        k = x["kind"]
        if k == "frog": top = '<canvas class="frog" data-cur="Drag me" role="img" aria-label="A green frog, slowly turning"></canvas>'
        elif k == "type": top = '<div class="set"><div class="sheet"><p id="ttl" aria-live="polite"></p></div><label>Type any event name<input id="nm" maxlength="60" value="Frog Karaoke in the Garden" autocomplete="off"></label></div>'
        else: top = img("images/play/" + x["src"], "../", x["title"])
        text = f'<b>{e(x["title"])}</b><span class="mute">{e(x["text"])}</span>'
        if k == "frog": text += '<button type="button" class="skin">Change its skin</button>'
        if x.get("href"):
            out = x["href"].startswith("http"); h = x["href"] if out else "../" + x["href"]
            return f'<a class="toy {k}" data-cur="Open" href="{e(h)}" target="_blank" rel="noopener"><span class="pic">{top}</span><span class="cap2">{text}</span></a>'
        return f'<div class="toy {"pet" if k == "frog" else k}"><div class="pic">{top}</div><p class="cap2">{text}</p></div>'
    body = (f'<main class="play"><div class="txt"><h1>Playground</h1><p>{e(site["play"]["text"])}</p></div><div class="toys">' + "".join(tile(x) for x in site["play"]["items"]) + "</div></main>")
    own = lambda n: f'../{n}?v={ver(n)}'
    return page(f'Playground — {site["name"]}', site["play"]["text"], "../", body, "playground", "",
                js=f'<script src="{own("projects/00-marquee/proto/poster-layout.js")}"></script>\n<script src="{own("projects/00-marquee/page.js")}"></script>\n<script src="../frog.js?v={V["frog.js"]}"></script>\n')

# old addresses go to the home page
def moved(to):
    return f'<!doctype html>\n<html lang="en"><meta charset="utf-8"><title>{e(site["name"])}</title><meta http-equiv="refresh" content="0; url={to}"><link rel="canonical" href="https://yinuoliu.com/"><a href="{to}">{e(site["name"])}</a></html>\n'

# ---------- one project ----------
def zoom(p, file, up, cap, pad=False):
    size = img_size(ROOT / p["dir"] / file)
    tall = size and size[1] > size[0] * 1.25
    return (f'<figure{" class=tall" if tall else ""}><button type="button" class="zoom{" pad" if pad else ""}" aria-label="Enlarge image">{img(p["dir"] + "/" + file, up, cap)}</button>'
            f'<figcaption>{e(cap)}</figcaption></figure>')

def part(p, i, s, up):
    text = "".join(f"<p>{e(t)}</p>" for t in s.get("text", []))
    if len(s.get("text", [])) > 1 and not s.get("film"): text = f'<div class="text">{text}</div>'
    out = f'<section class="part" id="s{i}">' + ('<div class="reel"><div>' if s.get("film") else "") + f'<h2>{e(s["title"])}</h2>' + text + ("</div>" if s.get("film") else "")
    if s.get("quote"): out += f'<blockquote><p>{e(s["quote"])}</p><footer>{e(s.get("quote_by"))}</footer></blockquote>'
    out += "".join(f"<p>{e(t)}</p>" for t in s.get("after", []))
    if s.get("table"): out += '<dl class="pairs">' + "".join(f"<div><dt>{e(a)}</dt><dd>{e(t)}</dd></div>" for a, t in s["table"]) + "</dl>"
    if s.get("figure"): out += zoom(p, s["figure"], up, s.get("caption"), True)
    if s.get("phones"): out += '<div class="trio">' + "".join(f'<div>{phone(p, x if "live" in x else x["image"], up)}<p>{e(x["label"])}</p></div>' for x in s["phones"]) + "</div>"
    if s.get("film"):
        f = s["film"]; out += f'<figure><video class="film" src="{up}{e(p["dir"])}/{e(f["file"])}" poster="{up}{e(p["dir"])}/{e(f["poster"])}" controls playsinline preload="metadata"></video></figure></div>'
    if s.get("images"):
        cells = ""
        for im in s["images"]:
            w, h = img_size(ROOT / p["dir"] / im["file"])
            by = f' Drawn by {im["credit"]}.' if im.get("credit") and p.get("collaborators") else ""
            cells += zoom(p, im["file"], up, im.get("caption", "") + ("." if by else "") + by).replace("<figure", '<figure', 1).replace("<figure>", '<figure class="wide">' if w > h * 1.7 else "<figure>", 1)
        out += f'<div class="pics{" board" if s.get("board") else ""}"{chr(32) + f'style="--board:{e(s["board"])}"' if s.get("board") else ""}>{cells}</div>'
    return out + "</section>"

def story(p):
    if p.get("case"): return p["case"]
    out = [{"title": "The project", "text": p.get("description", [])}]
    out += [{"title": s["title"], "text": [s["text"]] + ([f'By {s["credit"]}.'] if s.get("credit") else [])} for s in p.get("sections") or []]
    if p.get("images"): out.append({"title": p.get("images_title", "Drawings and images"), "images": p["images"], "board": p.get("board")})
    return out

def project_page(f):
    p, up = P[f], "../../"
    mates = folders
    k = mates.index(f); nxt = [P[mates[(k + j) % len(mates)]] for j in (1, 2) if len(mates) > j]
    more = "".join(f'<a href="../{e(q["slug"])}/{IX}">{thumb(q, up)}<b>{e(q["title"])}</b><br><span class="mute">{e(q["blurb"])}</span></a>' for q in nxt)
    after = f'<nav class="next" aria-label="More projects">{more}</nav>'
    if p.get("page"):
        d = p["dir"]; own = lambda n: f'{up}{d}/{n}?v={ver(d + "/" + n)}'
        return page(f'{p["title"]} — {site["name"]}', p.get("summary", ""), up, (ROOT / d / "page.html").read_text(encoding="utf-8").replace("{dir}", up + d).replace("</article>", after + "</article>", 1).rstrip(),
                    css=f'<link rel="stylesheet" href="{own("page.css")}">\n',
                    js="".join(f'<script src="{own(n)}"></script>\n' for n in p.get("scripts", []) + ["page.js"]))
    parts = story(p)
    index = "".join(f'<a href="#s{i}">{e(s["title"])}</a>' for i, s in enumerate(parts)) if len(parts) > 1 else ""
    if index: index = '<a href="#top">Overview</a>' + index
    left = words(p, up, False).replace('class="txt"', 'class="txt panel"').replace('<ul class="facts">', f'<nav class="index" aria-label="Sections">{index}</nav><ul class="facts">')
    body = f"""<main>
<div class="story split">{left}
<article>{staged(p, up, False).replace("<div ", '<div id="top" ', 1)}{"".join(part(p, i, s, up) for i, s in enumerate(parts))}
{after}</article></div>
</main>"""
    return page(f'{p["title"]} — {site["name"]}', p.get("summary", ""), up, body)

def write(rel, text):
    out = ROOT / rel; out.parent.mkdir(parents=True, exist_ok=True); out.write_text(text, encoding="utf-8")

write("index.html", home())
slugs = {p["slug"] for p in P.values()}
for d in (ROOT / "work").glob("*/"):  # pages of projects no longer shown
    if d.name not in slugs: shutil.rmtree(d)
for f in folders: write(f'work/{P[f]["slug"]}/index.html', project_page(f))
write("work/index.html", moved("../#work"))
write("about/index.html", moved("../"))
if site.get("play"): write("playground/index.html", playground())
print(f"wrote index.html and {len(folders)} projects")
