"""Render the 1200x630 link-preview cards: public/og.png for the
landing page and public/og/<slug>.png for every project page.

Matches the site's look: near-black bg, sparse star dots, tilted
wireframe rings, Inter type. Drawn at 2x and downscaled for
antialiasing. Deterministic (seeded) so reruns are stable.

Run from anywhere:  <venv>/bin/python scripts/make_og.py
"""

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from ogfonts import REPO, inter_ttf, load_content

S = 2  # supersampling factor
W, H = 1200 * S, 630 * S

BG = (11, 12, 15)
TEXT = (237, 237, 240)
MUTED = (143, 147, 158)
LEFT = 90 * S
MAX_TEXT_W = 1020 * S


def card(seed, ring_cy, ring_rot):
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img, 'RGBA')

    rng = random.Random(seed)
    for _ in range(130):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        r = rng.uniform(0.8, 2.6) * S
        tint = (255, 255, 255) if rng.random() < 0.5 else (207, 212, 222)
        d.ellipse([x - r, y - r, x + r, y + r], fill=tint + (int(rng.uniform(28, 110)),))

    def ring(cx, cy, a, b, alpha, width):
        rot = math.radians(ring_rot)
        pts = []
        for i in range(181):
            t = (i / 180) * 2 * math.pi
            x, y = a * math.cos(t), b * math.sin(t)
            pts.append((cx + x * math.cos(rot) - y * math.sin(rot),
                        cy + x * math.sin(rot) + y * math.cos(rot)))
        d.line(pts, fill=(255, 255, 255, alpha), width=width, joint='curve')

    ring(985 * S, ring_cy * S, 205 * S, 72 * S, 34, S)
    ring(985 * S, ring_cy * S, 141 * S, 49 * S, 20, S)
    return img, d


def tracked(d, xy, text, font, fill, tracking=0):
    """Draw text with letter-spacing (PIL has none built in)."""
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=font, fill=fill)
        x += d.textlength(ch, font=font) + tracking


def fitted(d, text, weight, size, max_w):
    """Largest font ≤ size (px) whose rendering fits in max_w."""
    while size > 40:
        f = ImageFont.truetype(str(inter_ttf(weight)), size * S)
        if d.textlength(text, font=f) <= max_w:
            return f
        size -= 4
    return ImageFont.truetype(str(inter_ttf(weight)), size * S)


def wrap(d, text, font, max_w):
    lines, line = [], ''
    for word in text.split():
        probe = f'{line} {word}'.strip()
        if d.textlength(probe, font=font) <= max_w:
            line = probe
        else:
            lines.append(line)
            line = word
    return lines + [line]


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.resize((1200, 630), Image.LANCZOS).save(path, optimize=True)
    print(f'wrote {path.relative_to(REPO)} ({path.stat().st_size // 1024} kB)')


content = load_content()
kicker_f = ImageFont.truetype(str(inter_ttf(600)), 22 * S)
foot_f = ImageFont.truetype(str(inter_ttf(400)), 22 * S)

# --- landing card ----------------------------------------------------
img, d = card(918, 300, -18)
name_f = ImageFont.truetype(str(inter_ttf(600)), 92 * S)
lede_f = ImageFont.truetype(str(inter_ttf(400)), 33 * S)
tracked(d, (LEFT, 208 * S), content['role'].upper(), kicker_f, MUTED, tracking=6 * S)
d.text((LEFT - 6 * S, 252 * S), content['name'], font=name_f, fill=TEXT)
d.text((LEFT, 392 * S), content['tagline'], font=lede_f, fill=MUTED)
d.text((LEFT, 512 * S), 'github.com/Dizzy918', font=foot_f, fill=MUTED + (150,))
save(img, REPO / 'public/og.png')

# --- one card per project -------------------------------------------
for p in content['projects']:
    rng = random.Random(p['slug'])
    img, d = card(p['slug'], rng.randint(230, 380), rng.uniform(-32, -8))

    tracked(d, (LEFT, 170 * S), 'RADOSLAV SLAVOV — PROJECT', kicker_f, MUTED, tracking=5 * S)
    title_f = fitted(d, p['title'], 600, 84, MAX_TEXT_W)
    d.text((LEFT - 4 * S, 212 * S), p['title'], font=title_f, fill=TEXT)

    desc_f = ImageFont.truetype(str(inter_ttf(400)), 29 * S)
    y = 348 * S
    lines = wrap(d, p['desc'], desc_f, MAX_TEXT_W)
    if len(lines) > 2:
        lines = lines[:2]
        lines[1] = lines[1].rstrip(' ,;—') + ' …'
    for line in lines:
        d.text((LEFT, y), line, font=desc_f, fill=MUTED)
        y += 42 * S

    d.text((LEFT, 468 * S), ' · '.join(p['tags']), font=foot_f, fill=MUTED + (170,))
    d.text((LEFT, 528 * S), 'github.com/Dizzy918', font=foot_f, fill=MUTED + (130,))
    save(img, REPO / f'public/og/{p["slug"]}.png')

# --- one card per note ----------------------------------------------
for n in content['notes']:
    rng = random.Random(n['slug'])
    img, d = card(n['slug'], rng.randint(230, 380), rng.uniform(-32, -8))

    tracked(d, (LEFT, 170 * S), 'RADOSLAV SLAVOV — NOTE', kicker_f, MUTED, tracking=5 * S)
    title_f = fitted(d, n['title'], 600, 84, MAX_TEXT_W)
    d.text((LEFT - 4 * S, 212 * S), n['title'], font=title_f, fill=TEXT)

    desc_f = ImageFont.truetype(str(inter_ttf(400)), 29 * S)
    y = 348 * S
    lines = wrap(d, n['summary'], desc_f, MAX_TEXT_W)
    if len(lines) > 2:
        lines = lines[:2]
        lines[1] = lines[1].rstrip(' ,;—') + ' …'
    for line in lines:
        d.text((LEFT, y), line, font=desc_f, fill=MUTED)
        y += 42 * S

    d.text((LEFT, 468 * S), n['dateLabel'], font=foot_f, fill=MUTED + (170,))
    d.text((LEFT, 528 * S), 'github.com/Dizzy918', font=foot_f, fill=MUTED + (130,))
    save(img, REPO / f'public/og/note-{n["slug"]}.png')
