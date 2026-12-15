"""Builds the README header card (header-dark.svg and header-light.svg) in the
portfolio's design system (DESIGN.md).

Run from the repo root after `npm run build` (the fonts come from out/_next/static/media):
    pip install fonttools brotli pillow
    python .github/readme/build.py

Bricolage Grotesque and JetBrains Mono are subset and embedded, so the card looks
the same on GitHub without loading web fonts. README.md picks the light or dark
file with <picture>, following the viewer's GitHub theme.
"""

import base64
import glob
import io
import os
from xml.sax.saxutils import escape

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, ".github", "readme")
MEDIA = os.path.join(ROOT, "out", "_next", "static", "media")

# ---------- content (keep in step with data/site.ts and data/hero.ts) ----------
NAME = "Jerwin Louise Peria"
KICKER = "Full-stack developer · web apps & automation"
TAGLINE = "I build intelligent software that transforms how businesses work."
AVAILABLE = "Available · full-time or remote"
PLACE = "Batangas, Philippines"

# ---------- themes (DESIGN.md §2; light mirrors it on a white page) ----------
THEMES = {
    "dark": dict(
        surface="#0A0E14", edge="rgba(230,237,240,.13)", text="#E6EDF0", muted="#8A96A2",
        kicker="#5EEAD4", dot="#5EEAD4", dots="rgba(230,237,240,.07)",
        tint="rgba(13,148,136,.08)", tint_edge="rgba(13,148,136,.3)", tile_edge="rgba(230,237,240,.13)",
    ),
    "light": dict(
        surface="#FFFFFF", edge="rgba(10,14,20,.12)", text="#0A0E14", muted="#5B6672",
        kicker="#0F766E", dot="#0D9488", dots="rgba(10,14,20,.08)",
        tint="rgba(13,148,136,.07)", tint_edge="rgba(13,148,136,.35)", tile_edge="rgba(10,14,20,0)",
    ),
}
LOGO_BG = "#0B141D"  # background of public/assets/jlp-logo.png, so the tile blends with it
W, H = 840, 172  # GitHub's README column on desktop, so 1 unit is about 1px


# ---------- fonts ----------
def find_font(family):
    for f in glob.glob(os.path.join(MEDIA, "*.woff2")):
        if TTFont(f)["name"].getDebugName(1).startswith(family):
            return f
    raise SystemExit(f"{family} not found in {MEDIA}: run `npm run build` first")


SANS_PATH, MONO_PATH = find_font("Bricolage Grotesque"), find_font("JetBrains Mono")
_widths_cache = {}


def measure(text, size, weight=400, mono=False, tracking=0.0):
    """Width of a line of text in px (no kerning, close enough for layout)."""
    key = "mono" if mono else (weight, round(max(12, min(96, size))))
    if key not in _widths_cache:
        font = TTFont(MONO_PATH) if mono else instancer.instantiateVariableFont(
            TTFont(SANS_PATH), {"wght": weight, "opsz": key[1]})
        cmap, hmtx, upm = font.getBestCmap(), font["hmtx"].metrics, font["head"].unitsPerEm
        _widths_cache[key] = {cp: hmtx[g][0] / upm for cp, g in cmap.items()}
    w = _widths_cache[key]
    return sum(w.get(ord(c), 0.55) * size for c in text) + tracking * size * max(len(text) - 1, 0)


USED = set()


def font_css():
    chars = "".join(sorted(USED)) + " "
    out = []
    for family, path, weight in (("Bricolage", SANS_PATH, "200 800"), ("JBMono", MONO_PATH, "400")):
        opts = subset.Options()
        opts.flavor = "woff2"
        opts.layout_features = ["*"]
        font = TTFont(path)
        sub = subset.Subsetter(opts)
        sub.populate(text=chars)
        sub.subset(font)
        buf = io.BytesIO()
        font.flavor = "woff2"
        font.save(buf)
        b64 = base64.b64encode(buf.getvalue()).decode()
        out.append(f"@font-face{{font-family:{family};font-weight:{weight};"
                   f"src:url(data:font/woff2;base64,{b64}) format('woff2')}}")
    return "".join(out)


SANS = "Bricolage,'Segoe UI',Helvetica,Arial,sans-serif"
MONO = "JBMono,ui-monospace,Consolas,monospace"


def t(x, y, text, size, fill, weight=400, mono=False, tracking=0.0, anchor="start", upper=False):
    text = text.upper() if upper else text
    USED.update(text)
    ls = f' letter-spacing="{tracking}em"' if tracking else ""
    an = f' text-anchor="{anchor}"' if anchor != "start" else ""
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{MONO if mono else SANS}" font-size="{size}" '
            f'font-weight="{weight}" fill="{fill}"{ls}{an}>{escape(text)}</text>')


# ---------- header ----------
def header(theme):
    c = THEMES[theme]
    # the JLP mark, cropped from the full logo (without the name under it)
    logo = Image.open(os.path.join(ROOT, "public", "assets", "jlp-logo.png")).convert("RGB")
    buf = io.BytesIO()
    logo.crop((390, 225, 1150, 625)).resize((285, 150), Image.LANCZOS).save(buf, "WEBP", quality=92)
    mark = base64.b64encode(buf.getvalue()).decode()
    defs = (
        f'<pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">'
        f'<circle cx="1" cy="1" r="1" fill="{c["dots"]}"/></pattern>'
        '<linearGradient id="fade" x1="0" x2="1"><stop offset=".5" stop-color="#fff" stop-opacity="0"/>'
        '<stop offset="1" stop-color="#fff"/></linearGradient>'
        f'<mask id="m"><rect width="{W}" height="{H}" fill="url(#fade)"/></mask>'
        f'<clipPath id="frame"><rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="15"/></clipPath>'
        '<clipPath id="tile"><rect width="96" height="52" rx="12"/></clipPath>'
        '<filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.2" result="b"/>'
        '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    )
    b = f'<rect x=".5" y=".5" width="{W - 1}" height="{H - 1}" rx="16" fill="{c["surface"]}" stroke="{c["edge"]}"/>'
    b += f'<rect width="{W}" height="{H}" fill="url(#dots)" mask="url(#m)" clip-path="url(#frame)"/>'

    # logo tile: the mark always sits on the logo's own dark background
    b += (f'<g transform="translate(36,40)"><g clip-path="url(#tile)"><rect width="96" height="52" fill="{LOGO_BG}"/>'
          f'<image href="data:image/webp;base64,{mark}" x="6" y="3.5" width="84" height="45"/></g>'
          f'<rect x=".5" y=".5" width="95" height="51" rx="11.5" fill="none" stroke="{c["tile_edge"]}"/></g>')

    # availability pill, top right
    pw = measure(AVAILABLE, 12.5, 500) + 18 + 12
    px = W - 36 - pw
    b += (f'<rect x="{px:.1f}" y="40" width="{pw:.1f}" height="24" rx="12" fill="{c["tint"]}" stroke="{c["tint_edge"]}"/>'
          f'<circle cx="{px + 12:.1f}" cy="52" r="3" fill="{c["dot"]}" filter="url(#glow)"/>')
    b += t(px + 21, 56.5, AVAILABLE, 12.5, c["text"], 500)

    # name block
    b += t(152, 56, KICKER, 11.5, c["kicker"], 600, tracking=0.14, upper=True)
    b += t(150, 92, NAME, 34, c["text"], 650, tracking=-0.038)
    b += t(36, 128, TAGLINE, 16, c["muted"])
    b += t(36, 150, PLACE, 11.5, c["muted"], 400, mono=True, tracking=0.06, upper=True)

    css = font_css()
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" '
           f'aria-labelledby="t"><title id="t">{escape(f"{NAME}, {KICKER}. {TAGLINE}")}</title>'
           f'<defs><style>{css}text{{font-optical-sizing:auto}}</style>{defs}</defs>{b}</svg>')
    name = f"header-{theme}.svg"
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(svg)
    USED.clear()
    print(f"{name}: {len(svg) // 1024} KB")


if __name__ == "__main__":
    header("dark")
    header("light")
