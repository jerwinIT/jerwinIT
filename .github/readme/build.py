"""Builds the README hero (hero.svg): the JLP logo from public/assets/jlp-logo.png,
cropped to a banner and framed with the portfolio's card style (16px radius,
hairline edge; see DESIGN.md).

Run from the repo root:
    pip install pillow
    python .github/readme/build.py
"""

import base64
import io
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LOGO = os.path.join(ROOT, "public", "assets", "jlp-logo.png")
OUT = os.path.join(ROOT, ".github", "readme", "hero.svg")

CROP = (0, 170, 1536, 830)  # keeps the mark, the name and the rule under it
W = 840  # GitHub's README column on desktop


def main():
    img = Image.open(LOGO).convert("RGB").crop(CROP)
    h = round(W * img.height / img.width)
    # 2x for sharp edges on high-density screens
    img = img.resize((W * 2, h * 2), Image.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, "WEBP", quality=88)
    data = base64.b64encode(buf.getvalue()).decode()
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{h}" viewBox="0 0 {W} {h}" '
        f'role="img" aria-labelledby="t"><title id="t">JLP logo, Jerwin Louise Peria</title>'
        f'<defs><clipPath id="c"><rect width="{W}" height="{h}" rx="16"/></clipPath></defs>'
        f'<image href="data:image/webp;base64,{data}" width="{W}" height="{h}" clip-path="url(#c)"/>'
        f'<rect x=".5" y=".5" width="{W - 1}" height="{h - 1}" rx="15.5" fill="none" stroke="rgba(230,237,240,.1)"/>'
        f"</svg>"
    )
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(svg)
    print(f"hero.svg: {W}x{h}, {len(svg) // 1024} KB")


if __name__ == "__main__":
    main()
