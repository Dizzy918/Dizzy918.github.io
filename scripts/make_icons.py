"""Render the favicon set: public/favicon.svg, favicon-32.png, favicon.ico
and apple-touch-icon.png.

The mark is the site's logo ring — a hairline circle on near-black, the same
shape the header uses. Drawn at 8x and downscaled so the thin stroke stays
smooth at 32 px.

Run from anywhere:  <venv>/bin/python scripts/make_icons.py
"""

from PIL import Image, ImageDraw

from ogfonts import REPO

BG = (11, 12, 15)
STROKE = (237, 237, 240)

# viewBox 0 0 100 100, circle r=32 stroke-width=8 — kept in step with the
# SVG below so every size shows the same mark.
R = 0.32
W = 0.08


def ring(size, background, padding=0.0):
    """Ring centred in a `size` square. `padding` shrinks it for iOS, whose
    home-screen icons are cropped to a rounded rect."""
    scale = 8
    px = size * scale
    img = Image.new('RGBA', (px, px), background or (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    radius = R * px * (1 - padding)
    width = max(1, round(W * px * (1 - padding)))
    centre = px / 2
    d.ellipse(
        [centre - radius, centre - radius, centre + radius, centre + radius],
        outline=STROKE,
        width=width,
    )
    return img.resize((size, size), Image.LANCZOS)


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, optimize=True)
    print(f'wrote {path.relative_to(REPO)} ({path.stat().st_size} B)')


# Scalable first — this is what modern browsers actually use.
svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
    f'<circle cx="50" cy="50" r="{R * 100:g}" fill="none" '
    f'stroke="#{STROKE[0]:02x}{STROKE[1]:02x}{STROKE[2]:02x}" '
    f'stroke-width="{W * 100:g}"/>'
    '</svg>\n'
)
(REPO / 'public/favicon.svg').write_text(svg)
print('wrote public/favicon.svg')

# Transparent, so it sits on whatever chrome the browser draws behind a tab.
save(ring(32, None), REPO / 'public/favicon-32.png')

# /favicon.ico is still asked for by name — by browsers showing the feed, the
# sitemap or the résumé PDF, and by crawlers — whatever the <link> tags say.
ico = REPO / 'public/favicon.ico'
ring(48, None).save(ico, sizes=[(16, 16), (32, 32), (48, 48)])
print(f'wrote {ico.relative_to(REPO)} ({ico.stat().st_size} B)')

# Opaque and inset: iOS ignores transparency and crops to a rounded square.
save(ring(180, BG, padding=0.22), REPO / 'public/apple-touch-icon.png')
