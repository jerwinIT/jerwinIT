"""Builds the SVG cards used by README.md, in the portfolio's design system (DESIGN.md).

Run from the repo root after `npm run build` (the fonts come from out/_next/static/media):
    pip install fonttools brotli
    python .github/readme/build.py

Text is drawn with Bricolage Grotesque and JetBrains Mono, subset and embedded,
so the cards look the same on GitHub without loading web fonts.
"""

import base64
import glob
import io
import os
from xml.sax.saxutils import escape

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, ".github", "readme")
MEDIA = os.path.join(ROOT, "out", "_next", "static", "media")

# ---------- tokens (DESIGN.md §2) ----------
CANVAS, INK, RAISED = "#05080C", "#0A0E14", "#111820"
TEXT, MUTED = "#E6EDF0", "#8A96A2"
LINE, LINE2 = "rgba(230,237,240,.07)", "rgba(230,237,240,.13)"
FAINT = "rgba(230,237,240,.28)"
TEAL, TEAL_DEEP, ON_ACCENT, MINT = "#0D9488", "#0F766E", "#F0FDFA", "#5EEAD4"
ACCENT_TINT, ACCENT_EDGE = "rgba(13,148,136,.08)", "rgba(13,148,136,.3)"
INFO_TEXT, INFO_TINT = "#A9C7DE", "rgba(127,168,201,.14)"
STRING, COMMENT = "#D9C27A", "#6E7A88"
W = 840  # GitHub's README column on desktop, so 1 unit is about 1px

PORTFOLIO = "https://my-profile-app-eta.vercel.app"


# ---------- fonts ----------
def find_font(family):
    for f in glob.glob(os.path.join(MEDIA, "*.woff2")):
        if TTFont(f)["name"].getDebugName(1).startswith(family):
            return f
    raise SystemExit(f"{family} not found in {MEDIA}: run `npm run build` first")


SANS_PATH, MONO_PATH = find_font("Bricolage Grotesque"), find_font("JetBrains Mono")
_sans_var = TTFont(SANS_PATH)
_mono = TTFont(MONO_PATH)
_instances = {}


def _widths(font):
    cmap, hmtx = font.getBestCmap(), font["hmtx"].metrics
    upm = font["head"].unitsPerEm
    return {cp: hmtx[g][0] / upm for cp, g in cmap.items()}


def measure(text, size, weight=400, mono=False, tracking=0.0):
    """Width of a line of text in px (no kerning, close enough for layout)."""
    if mono:
        key = "mono"
        if key not in _instances:
            _instances[key] = _widths(_mono)
    else:
        opsz = max(12, min(96, size))
        key = (weight, round(opsz))
        if key not in _instances:
            inst = instancer.instantiateVariableFont(TTFont(SANS_PATH), {"wght": weight, "opsz": opsz})
            _instances[key] = _widths(inst)
    w = _instances[key]
    return sum(w.get(ord(c), 0.55) * size for c in text) + tracking * size * max(len(text) - 1, 0)


def wrap(text, size, width, weight=400, mono=False):
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if cur and measure(trial, size, weight, mono) > width:
            lines.append(cur)
            cur = word
        else:
            cur = trial
    return lines + [cur]


USED = set()


def font_css():
    chars = "".join(sorted(USED)) + " "
    out = []
    for family, path in (("Bricolage", SANS_PATH), ("JBMono", MONO_PATH)):
        opts = subset.Options()
        opts.flavor = "woff2"
        opts.layout_features = ["*"]
        sub = subset.Subsetter(opts)
        font = TTFont(path)
        sub.populate(text=chars)
        sub.subset(font)
        buf = io.BytesIO()
        font.flavor = "woff2"
        font.save(buf)
        b64 = base64.b64encode(buf.getvalue()).decode()
        weight = "200 800" if family == "Bricolage" else "400"
        out.append(
            f"@font-face{{font-family:{family};font-weight:{weight};"
            f"src:url(data:font/woff2;base64,{b64}) format('woff2')}}"
        )
    return "".join(out)


# ---------- drawing helpers ----------
SANS_STACK = "Bricolage,'Segoe UI',Helvetica,Arial,sans-serif"
MONO_STACK = "JBMono,ui-monospace,Consolas,monospace"


def t(x, y, text, size, fill=TEXT, weight=400, mono=False, tracking=0.0, anchor="start", upper=False):
    if upper:
        text = text.upper()
    USED.update(text)
    fam = MONO_STACK if mono else SANS_STACK
    ls = f' letter-spacing="{tracking}em"' if tracking else ""
    an = f' text-anchor="{anchor}"' if anchor != "start" else ""
    return (
        f'<text x="{x:.1f}" y="{y:.1f}" font-family="{fam}" font-size="{size}" '
        f'font-weight="{weight}" fill="{fill}"{ls}{an}>{escape(text)}</text>'
    )


def pill(x, y, text, color, tint, edge=None, mono=True, size=11, dot=None):
    """Pill with its top-left corner at x, y. Returns (svg, width)."""
    pad, h = 9, 22
    tw = measure(text.upper() if mono else text, size, 500, mono, tracking=0.06 if mono else 0)
    dx = 12 if dot else 0
    w = tw + pad * 2 + dx
    stroke = f' stroke="{edge}"' if edge else ""
    s = f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="11" fill="{tint}"{stroke}/>'
    if dot:
        s += f'<circle cx="{x + pad + 3:.1f}" cy="{y + h / 2}" r="3" fill="{dot}" filter="url(#glow)"/>'
    s += t(x + pad + dx, y + 15, text, size, color, 500, mono, 0.06 if mono else 0, upper=mono)
    return s, w


GLOW = (
    '<filter id="glow" x="-200%" y="-200%" width="500%" height="500%">'
    '<feGaussianBlur stdDeviation="2.4" result="b"/>'
    '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
)


def card(h, body, title, desc, defs=""):
    """Outer frame: --ink panel, 16px radius, hairline edge."""
    return (h, title, desc, defs, (
        f'<rect x=".5" y=".5" width="{W - 1}" height="{h - 1}" rx="16" fill="{INK}" stroke="{LINE2}"/>' + body
    ))


def section_head(y, index, kicker, heading, intro=None):
    s = t(36, y, f"{index:02d}", 12, TEAL, 500, mono=True)
    s += t(62, y, kicker, 12, MINT, 600, tracking=0.14, upper=True)
    s += t(36, y + 38, heading, 28, TEXT, 650, tracking=-0.035)
    if intro:
        s += t(36, y + 66, intro, 15, MUTED)
    return s


def write(name, svg_parts):
    h, title, desc, defs, body = svg_parts
    css = font_css()
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
        f'width="{W}" height="{h}" viewBox="0 0 {W} {h}" role="img" aria-labelledby="t d">'
        f'<title id="t">{escape(title)}</title><desc id="d">{escape(desc)}</desc>'
        f"<defs><style>{css}text{{font-optical-sizing:auto}}</style>{GLOW}{defs}</defs>{body}</svg>"
    )
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(svg)
    USED.clear()
    print(f"{name}: {len(svg) // 1024} KB")


# ---------- header ----------
def header():
    h = 400
    mark = base64.b64encode(open(os.path.join(ROOT, "public", "assets", "jlp-mark.webp"), "rb").read()).decode()
    defs = (
        '<pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">'
        '<circle cx="1" cy="1" r="1" fill="rgba(230,237,240,.07)"/></pattern>'
        '<linearGradient id="fade" x1="0" x2="1"><stop offset=".45" stop-color="#fff" stop-opacity="0"/>'
        '<stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>'
        '<mask id="m"><rect width="840" height="400" fill="url(#fade)"/></mask>'
        '<clipPath id="frame"><rect x="1" y="1" width="838" height="398" rx="15"/></clipPath>'
    )
    b = f'<rect x="1" y="1" width="838" height="290" fill="url(#dots)" mask="url(#m)" clip-path="url(#frame)"/>'

    # top bar: mark, name, availability
    b += (
        f'<svg x="30" y="26" width="58" height="30" viewBox="310 250 930 460" preserveAspectRatio="xMidYMid meet">'
        f'<image href="data:image/webp;base64,{mark}" xlink:href="data:image/webp;base64,{mark}" width="1535" height="1024"/></svg>'
    )
    b += t(96, 46, "Jerwin Louise Peria", 15, TEXT, 600, tracking=-0.01)
    p, pw = pill(0, 0, "Available · full-time or remote", TEXT, ACCENT_TINT, ACCENT_EDGE, mono=False, size=12.5, dot=MINT)
    b += f'<g transform="translate({W - 30 - pw:.1f},29)">{p}</g>'

    # headline block
    b += t(36, 108, "Full-stack developer · web apps & automation", 12, MINT, 600, tracking=0.14, upper=True)
    for i, line in enumerate(["I build intelligent software", "that transforms how", "businesses work."]):
        b += t(34, 150 + i * 40, line, 37, TEXT, 650, tracking=-0.038)
    sub = "Web applications, AI integrations and workflow automation that cut repetitive work."
    for i, line in enumerate(wrap(sub, 15, 470)):
        b += t(36, 258 + i * 22, line, 15, MUTED)

    # How I build flow, right column
    nodes = [("01", "Understand"), ("02", "Design"), ("03", "Build"), ("04", "Test"), ("05", "Ship")]
    nx, nw, nh, gap, ny = 570, 160, 32, 14, 86
    for i, (num, label) in enumerate(nodes):
        y = ny + i * (nh + gap)
        last = i == len(nodes) - 1
        edge = TEAL if last else LINE2
        b += f'<rect x="{nx}" y="{y}" width="{nw}" height="{nh}" rx="8" fill="{RAISED}" stroke="{edge}"/>'
        b += t(nx + 12, y + 20.5, num, 11, TEAL, 500, mono=True)
        b += t(nx + 36, y + 21, label, 13.5, TEXT, 600)
        if last:
            b += f'<circle cx="{nx + nw - 14}" cy="{y + nh / 2}" r="3.2" fill="{MINT}" filter="url(#glow)"/>'
        if i < len(nodes) - 1:
            b += f'<line x1="{nx + 22}" y1="{y + nh}" x2="{nx + 22}" y2="{y + nh + gap}" stroke="{TEAL}" stroke-width="1.5"/>'
            b += f'<circle cx="{nx + 22}" cy="{y + nh}" r="2.4" fill="{TEAL}"/>'
    # dashed AI branch from Build to Test
    by, ty = ny + 2 * (nh + gap) + nh / 2, ny + 3 * (nh + gap) + nh / 2
    b += (
        f'<path d="M{nx + nw} {by} h18 a6 6 0 0 1 6 6 v{ty - by - 12} a6 6 0 0 1 -6 6 h-18" fill="none" '
        f'stroke="{TEAL}" stroke-width="1.3" stroke-dasharray="3 4"/>'
    )
    b += t(nx + nw + 32, (by + ty) / 2 - 1, "+ AI", 11, MINT, 500, mono=True)
    b += t(nx + nw + 32, (by + ty) / 2 + 13, "if it helps", 10, MUTED, 400, mono=True)

    # stats band
    b += f'<line x1="1" y1="306" x2="839" y2="306" stroke="{LINE}"/>'
    stats = [
        ("4", "module enterprise student portal, frontend led"),
        ("40+", "end-to-end tests written"),
        ("1", "high-severity vulnerability caught pre-launch"),
    ]
    colw = (W - 72) / 3
    for i, (val, label) in enumerate(stats):
        x = 36 + i * colw
        if i:
            b += f'<line x1="{x - 18:.1f}" y1="326" x2="{x - 18:.1f}" y2="380" stroke="{LINE}"/>'
        b += t(x, 352, val, 30, TEXT, 650, tracking=-0.03)
        vw = measure(val, 30, 650, tracking=-0.03)
        for j, line in enumerate(wrap(label, 13, colw - vw - 40)):
            b += t(x + vw + 12, 340 + j * 18, line, 13, MUTED)
    write("header.svg", card(h, b, "Jerwin Louise Peria, full-stack developer",
        "I build intelligent software that transforms how businesses work. Web applications, AI integrations "
        "and workflow automation. Available for full-time or remote work. 4-module enterprise student portal, "
        "frontend led; 40+ end-to-end tests written; 1 high-severity vulnerability caught pre-launch.", defs))


# ---------- buttons ----------
ICONS = {
    "arrow": '<path d="M7 17 17 7M8 7h9v9"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    "in": '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    "doc": '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
}


def button(name, label, icon, filled=False):
    global W
    h, pad, isz, gap = 40, 16, 16, 8
    tw = measure(label, 14, 600)
    w = round(pad * 2 + isz + gap + tw)
    fill, color, icol = (TEAL_DEEP, ON_ACCENT, ON_ACCENT) if filled else (RAISED, TEXT, MINT)
    stroke = "" if filled else f' stroke="{LINE2}"'
    b = f'<rect x=".5" y=".5" width="{w - 1}" height="{h - 1}" rx="10" fill="{fill}"{stroke}/>'
    b += (
        f'<g transform="translate({pad},{(h - isz) / 2}) scale({isz / 24})" fill="none" stroke="{icol}" '
        f'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{ICONS[icon]}</g>'
    )
    b += t(pad + isz + gap, 25, label, 14, color, 600)
    saved, W = W, w
    css = font_css()
    W = saved
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" '
        f'aria-label="{escape(label)}"><title>{escape(label)}</title><defs><style>{css}</style></defs>{b}</svg>'
    )
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(svg)
    USED.clear()
    print(f"{name}: {len(svg) // 1024} KB, {w}px")


# ---------- projects ----------
def projects():
    rows = [
        ("CAIST Enterprise Student Portal", ["Web app"], "Featured",
         "A four-module university portal. I led the frontend and the testing.",
         "Next.js · shadcn/ui · FastAPI · Playwright",
         "High-severity vulnerability caught before launch"),
        ("Personal Work Assistant", ["Web app", "AI"], None,
         "Tells me what needs attention the moment my workday starts.",
         "Next.js · n8n · LLM API", "In development"),
        ("Quality and Security Monitor", ["Automation"], None,
         "Tests web apps on a schedule and reports what broke.",
         "Playwright · OWASP ZAP · FastAPI", "In development"),
    ]
    b = section_head(46, 1, "Projects", "Selected work", "Three builds. The CAIST portal is the featured case study.")
    y = 136
    for i, (title, tags, feat, summary, meta, result) in enumerate(rows):
        b += f'<line x1="36" y1="{y}" x2="{W - 36}" y2="{y}" stroke="{LINE}"/>'
        if feat:
            b += f'<rect x="1" y="{y + 1}" width="2" height="104" fill="{TEAL}"/>'
        b += t(36, y + 34, f"{i + 1:02d}", 12, TEAL, 500, mono=True)
        b += t(70, y + 34, title, 18, TEXT, 600, tracking=-0.02)
        x = 70 + measure(title, 18, 600, tracking=-0.02) + 12
        for tag in tags:
            p, pw = pill(x, y + 17, tag, MUTED, "rgba(230,237,240,.05)", LINE2)
            b += p
            x += pw + 6
        if feat:
            p, pw = pill(x, y + 17, feat, MINT, ACCENT_TINT, ACCENT_EDGE)
            b += p
        b += t(70, y + 60, summary, 14.5, MUTED)
        b += t(70, y + 86, meta, 12, MUTED, 400, mono=True)
        if result == "In development":
            p, pw = pill(0, 0, result, INFO_TEXT, INFO_TINT)
        else:
            p, pw = pill(0, 0, result, MINT, ACCENT_TINT, dot=MINT, mono=False, size=12)
        b += f'<g transform="translate({W - 36 - pw:.1f},{y + 70})">{p}</g>'
        y += 106
    b += f'<line x1="36" y1="{y}" x2="{W - 36}" y2="{y}" stroke="{LINE}"/>'
    b += t(36, y + 34, "Full case studies on the portfolio  →", 13.5, MINT, 500)
    h = y + 60
    write("projects.svg", card(h, b, "Selected work: three projects",
        "CAIST Enterprise Student Portal: a four-module university portal, I led the frontend and testing "
        "(Next.js, shadcn/ui, FastAPI, Playwright); a high-severity vulnerability caught before launch. "
        "Personal Work Assistant: tells me what needs attention when my workday starts (Next.js, n8n, LLM API), in development. "
        "Quality and Security Monitor: tests web apps on a schedule and reports what broke (Playwright, OWASP ZAP, FastAPI), in development."))


# ---------- experience ----------
def experience():
    roles = [
        ("Jul 2026 – present", "IT / SEO Specialist", "SerpNames", "Full-time, remote", "4",
         "internal tools built with AI-assisted development", True),
        ("Feb – May 2026", "Frontend Development Lead", "CAIST, Batangas State University", "Internship, on-site", "40+",
         "Playwright end-to-end tests written", False),
        ("Feb – Apr 2025", "Backend Developer", "Tech Executive Labs I.T. Solutions", "Internship, remote", "2",
         "layers of API protection added before launch", False),
    ]
    b = section_head(46, 2, "Experience", "Where I've worked", "Three roles since 2025, from backend to frontend lead.")
    y0, step = 150, 92
    rail_x = 44
    b += f'<line x1="{rail_x}" y1="{y0 + 6}" x2="{rail_x}" y2="{y0 + step * 2 + 6}" stroke="{LINE2}" stroke-width="2"/>'
    b += f'<line x1="{rail_x}" y1="{y0 + 6}" x2="{rail_x}" y2="{y0 + step * 2 + 6}" stroke="{TEAL}" stroke-width="2"/>'
    for i, (dates, role, company, kind, val, label, current) in enumerate(roles):
        y = y0 + i * step
        if current:
            b += f'<circle cx="{rail_x}" cy="{y + 6}" r="7" fill="{INK}" stroke="{MINT}" stroke-width="2" filter="url(#glow)"/>'
            b += f'<circle cx="{rail_x}" cy="{y + 6}" r="3" fill="{MINT}"/>'
        else:
            b += f'<circle cx="{rail_x}" cy="{y + 6}" r="5" fill="{TEAL}" stroke="{INK}" stroke-width="3"/>'
        b += t(68, y + 10, dates, 12, MUTED, 400, mono=True, tracking=0.02)
        b += t(68, y + 36, role, 18, TEXT, 600, tracking=-0.02)
        b += t(68, y + 58, company, 14, MUTED)
        cx = 68 + measure(company, 14) + 10
        p, _ = pill(cx, y + 44, kind, MUTED, "rgba(230,237,240,.05)", LINE2)
        b += p
        # stat on the right
        sx = W - 36 - 210
        b += t(sx, y + 36, val, 26, MINT, 650, tracking=-0.03)
        vw = measure(val, 26, 650, tracking=-0.03)
        for j, line in enumerate(wrap(label, 12.5, 210 - vw - 12)):
            b += t(sx + vw + 10, y + 22 + j * 17, line, 12.5, MUTED)
    h = y0 + step * 2 + 82
    write("experience.svg", card(h, b, "Experience: three roles since 2025",
        "IT / SEO Specialist at SerpNames, Jul 2026 to present, full-time remote: 4 internal tools built with AI-assisted development. "
        "Frontend Development Lead at CAIST, Batangas State University, Feb to May 2026, internship: 40+ Playwright end-to-end tests. "
        "Backend Developer at Tech Executive Labs I.T. Solutions, Feb to Apr 2025, internship: 2 layers of API protection added before launch."))


# ---------- skills ----------
def skills():
    groups = [
        ("frontend", ["React", "Next.js", "TypeScript", "Tailwind", "shadcn/ui"]),
        ("backend", ["Node.js", "Express", "FastAPI", "Laravel", "Prisma"]),
        ("data", ["PostgreSQL", "PostGIS", "MySQL", "Supabase"]),
        ("testing", ["Playwright", "Pytest", "Postman", "OWASP ZAP"]),
        ("automation_ai", ["n8n", "LLM APIs", "Chrome extensions"]),
        ("ship", ["Docker", "Vercel", "Firebase", "GitHub", "Jira"]),
        ("languages", ["JavaScript", "TypeScript", "Python", "PHP"]),
    ]
    b = section_head(46, 3, "Skills", "Tools I use", "What I build and test with, plus education.")
    bx, by, bw = 36, 134, W - 72
    lh, fs = 23, 12.5
    lines = [[("{", TEXT)]]
    for i, (key, items) in enumerate(groups):
        parts = [("  ", TEXT), (f'"{key}"', MINT), (": [", TEXT)]
        for j, it in enumerate(items):
            parts.append((f'"{it}"', STRING))
            if j < len(items) - 1:
                parts.append((", ", TEXT))
        parts.append(("]" + ("," if i < len(groups) - 1 else ""), TEXT))
        lines.append(parts)
    lines.append([("}", TEXT)])
    bh = 38 + len(lines) * lh + 18
    b += f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" rx="12" fill="{CANVAS}" stroke="{LINE}"/>'
    b += f'<line x1="{bx}" y1="{by + 34}" x2="{bx + bw}" y2="{by + 34}" stroke="{LINE}"/>'
    for k, c in enumerate(["#3A434D", "#3A434D", "#3A434D"]):
        b += f'<circle cx="{bx + 18 + k * 14}" cy="{by + 17}" r="4" fill="{c}"/>'
    b += t(bx + 70, by + 21.5, "skills.json", 12, MUTED, 400, mono=True)
    for n, parts in enumerate(lines):
        y = by + 38 + 20 + n * lh
        b += t(bx + 30, y, f"{n + 1}", fs, FAINT, 400, mono=True, anchor="end")
        x = bx + 46
        for txt, col in parts:
            # whitespace-only spans still need to advance x
            if txt.strip():
                b += t(x, y, txt, fs, col, 400, mono=True)
            x += measure(txt, fs, mono=True)
    # education key/value
    ey = by + bh + 26
    kv = [
        ("Education", "BS IT, Service Management · Batangas State University TNEU Lipa · 2022–2026"),
        ("Honours", "Cum laude · Dean's Lister · 3rd place, CICS Week UI/UX competition"),
        ("Certificates", "Red Hat OpenShift AI (AI262F) · Java EE (AD183) · Vercel Next.js App Router"),
    ]
    for i, (k, v) in enumerate(kv):
        y = ey + i * 40
        b += f'<line x1="36" y1="{y}" x2="{W - 36}" y2="{y}" stroke="{LINE}"/>'
        b += t(36, y + 25, k, 11, MUTED, 500, mono=True, tracking=0.08, upper=True)
        b += t(160, y + 25, v, 13.5, TEXT)
    y = ey + len(kv) * 40
    b += f'<line x1="36" y1="{y}" x2="{W - 36}" y2="{y}" stroke="{LINE}"/>'
    h = y + 30
    write("skills.svg", card(h, b, "Skills and education",
        "Frontend: React, Next.js, TypeScript, Tailwind, shadcn/ui. Backend: Node.js, Express, FastAPI, Laravel, Prisma. "
        "Data: PostgreSQL, PostGIS, MySQL, Supabase. Testing: Playwright, Pytest, Postman, OWASP ZAP. "
        "Automation and AI: n8n, LLM APIs, Chrome extensions. Ship: Docker, Vercel, Firebase, GitHub, Jira. "
        "Languages: JavaScript, TypeScript, Python, PHP. Education: BS IT, Service Management, Batangas State University "
        "TNEU Lipa, 2022 to 2026, cum laude, Dean's Lister. Certificates: Red Hat OpenShift AI, Java EE, Vercel Next.js App Router."))


if __name__ == "__main__":
    header()
    projects()
    experience()
    skills()
    button("btn-portfolio.svg", "View portfolio", "arrow", filled=True)
    button("btn-email.svg", "Email", "mail")
    button("btn-linkedin.svg", "LinkedIn", "in")
    button("btn-resume.svg", "Résumé", "doc")
