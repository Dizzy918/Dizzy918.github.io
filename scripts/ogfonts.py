"""Shared helpers for the generator scripts: repo paths, site content
(via Node, so src/content.js stays the single source of truth), and
Inter TTFs converted from the self-hosted @fontsource woff2 files.

Deps: pip install pillow fonttools brotli fpdf2
"""

import json
import subprocess
from pathlib import Path

from fontTools.ttLib import TTFont

REPO = Path(__file__).resolve().parent.parent
FONT_DIR = REPO / 'node_modules/@fontsource/inter/files'
CACHE = Path(__file__).resolve().parent / '.fonts'


def load_content():
    out = subprocess.run(
        ['node', '--input-type=module', '-e',
         "const {content} = await import('./src/content.js'); console.log(JSON.stringify(content))"],
        cwd=REPO, capture_output=True, text=True, check=True,
    )
    return json.loads(out.stdout)


def inter_ttf(weight):
    """Convert the shipped woff2 to a ttf PIL/fpdf can load (cached)."""
    CACHE.mkdir(exist_ok=True)
    dst = CACHE / f'inter-{weight}.ttf'
    if not dst.exists():
        f = TTFont(FONT_DIR / f'inter-latin-{weight}-normal.woff2')
        f.flavor = None
        f.save(dst)
    return dst
