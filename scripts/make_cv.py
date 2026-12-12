"""Generate public/cv.pdf — a one-page A4 résumé in the site's type
(Inter), print-friendly white. Skills and contact links are pulled
from src/content.js; the résumé prose lives here.

Run from anywhere:  <venv>/bin/python scripts/make_cv.py
"""

from fpdf import FPDF

from ogfonts import REPO, inter_ttf, load_content

content = load_content()

INK = (17, 18, 22)
MUTED = (108, 112, 122)
RULE = (225, 226, 230)

pdf = FPDF(format='A4')
pdf.set_auto_page_break(auto=False)
pdf.set_margins(18, 16, 18)
pdf.add_page()
pdf.add_font('Inter', '', str(inter_ttf(400)))
pdf.add_font('Inter', 'B', str(inter_ttf(600)))

FULL = pdf.w - pdf.l_margin - pdf.r_margin


def rule(gap_before=1.4, gap_after=2.6):
    pdf.ln(gap_before)
    pdf.set_draw_color(*RULE)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.w - pdf.r_margin, pdf.get_y())
    pdf.ln(gap_after)


def heading(text):
    pdf.set_font('Inter', 'B', 10.5)
    pdf.set_text_color(*INK)
    pdf.set_char_spacing(1.1)
    pdf.cell(0, 6, text.upper(), new_x='LMARGIN', new_y='NEXT')
    pdf.set_char_spacing(0)
    pdf.ln(0.6)


def entry(title, meta, body, link=None):
    """`link` is an optional (label, url) shown after the meta, underlined so
    it reads as clickable in a PDF viewer."""
    pdf.set_font('Inter', 'B', 10)
    pdf.set_text_color(*INK)
    pdf.cell(pdf.get_string_width(title) + 1, 5.2, title)
    pdf.set_font('Inter', '', 9)
    pdf.set_text_color(*MUTED)
    if link:
        label, url = link
        lead = f'  ·  {meta}  ·  '
        pdf.cell(pdf.get_string_width(lead), 5.2, lead)
        pdf.set_font('Inter', 'U', 9)
        pdf.cell(0, 5.2, label, link=url, new_x='LMARGIN', new_y='NEXT')
    else:
        pdf.cell(0, 5.2, f'  ·  {meta}', new_x='LMARGIN', new_y='NEXT')
    pdf.set_font('Inter', '', 9.5)
    pdf.set_text_color(*INK)
    pdf.multi_cell(FULL, 4.3, body)
    pdf.ln(1.6)


# --- header ----------------------------------------------------------
pdf.set_font('Inter', 'B', 24)
pdf.set_text_color(*INK)
pdf.cell(0, 11, content['name'], new_x='LMARGIN', new_y='NEXT')
pdf.set_font('Inter', '', 10.5)
pdf.set_text_color(*MUTED)
# The portfolio goes on this line: the contact row below is full width already.
lead = 'Software developer — Sofia, Bulgaria  ·  '
pdf.cell(pdf.get_string_width(lead), 6, lead)
pdf.set_text_color(*INK)
pdf.cell(0, 6, content['site'].removeprefix('https://'), link=f"{content['site']}/", new_x='LMARGIN', new_y='NEXT')
pdf.set_text_color(*MUTED)
pdf.ln(1.5)
pdf.set_font('Inter', '', 9)
links = [
    (content['contact']['email'], f"mailto:{content['contact']['email']}"),
    ('github.com/Dizzy918', 'https://github.com/Dizzy918'),
    ('linkedin.com/in/radoslav-slavov-384a323ba', 'https://www.linkedin.com/in/radoslav-slavov-384a323ba/'),
]
for i, (label, url) in enumerate(links):
    pdf.cell(pdf.get_string_width(label) + 1, 5, label, link=url)
    if i < len(links) - 1:
        pdf.cell(6, 5, '·', align='C')
pdf.ln(6)

rule()

# --- education -------------------------------------------------------
heading('Education')
entry(
    'TUES — Technological School of Electronic Systems, Sofia',
    '2022 – 2027 (expected)',
    'Specialized secondary education in software and hardware engineering, '
    'attached to the Technical University of Sofia. Now in 12th grade; diploma project: '
    'RunSight, kinematic and telemetric running analysis.',
)

rule()

# --- experience ------------------------------------------------------
heading('Experience')
entry(
    'Engineer Access — software engineering intern',
    'Summer 2026',
    'Built Python pipelines that ingest job postings directly from ATS '
    'providers such as Workday — scraping public postings with no paid '
    'aggregators in the loop.',
)
entry(
    'Raisen — robotics intern',
    'Summer 2026',
    'Two weeks on an autonomous rover: stereo vision, cuVSLAM and mapping on a Jetson; 13.7 to 29.9 fps.',
)
entry(
    'Erasmus+ — Stockholm, Sweden and Izvoare, Romania',
    'July and September 2026',
    'A week-long student exchange, then "Beyond the Algorithm", ten days on AI in everyday life.',
)

rule()

# --- awards ----------------------------------------------------------
heading('Awards & certificates')
# The school's report of the win, from the same entry the site links it from.
amusnet = next(a for a in content['awards'] if a['title'].startswith('Amusnet'))
news = (amusnet['press'][0]['label'], amusnet['press'][0]['url']) if amusnet.get('press') else None
entry(
    'Amusnet Hackathon 2.0 — first place',
    'November 2026',
    'After the Shutter, a 3D butterfly-effect game built in 36 hours by a team of four '
    '(€5,000 first prize). I built the 3D world in Blender and fixed playtest issues in Unity.',
    link=news,
)

entry(
    'HackTUES 12 — finalists',
    'March 2026',
    'LYME: live analog video over a laser beam with an AI security camera on the feed.',
)

rule()

# --- projects --------------------------------------------------------
heading('Projects')
summaries = {
    'after-the-shutter': 'Hackathon-winning 3D game (Unity 6, first built in Three.js): sixty '
                         'seconds on a 1926 London wharf, nineteen endings. My part: the Blender '
                         'models and engine-ready third-party assets.',
    'pulsa': 'Sound-to-vibration accessibility app for deaf and hard-of-hearing users: '
             'on-device ML (TensorFlow Lite / YAMNet) classifies ambient sound; an Apple Watch '
             'app and notification mirroring deliver eight distinct wrist patterns.',
    'localmind': 'Private, local-first AI assistant for macOS (Swift 6): local RAG with '
                 'citations, auto-detected backends (Ollama, LM Studio, Apple Intelligence), '
                 'vision and voice — no cloud, no telemetry.',
    'lyme': 'Live analog video transmitted over a laser beam through free air — custom '
            'TX/RX electronics designed from first principles — with a real-time AI security '
            'camera on the feed (MediaPipe, Qwen2.5-VL).',
    'clearwake-routing': 'B2B maritime routing API: A* pathfinding over ocean waypoint graphs, '
                         'dynamic GeoJSON no-go zones via MongoDB geospatial queries, FastAPI, '
                         'Docker, CI/CD, 195 tests.',
    'fitness-tracker': 'Training database for iOS and macOS (SwiftUI, SwiftData): FIT import, '
                       'Strava and intervals.icu sync, training-load analytics, 800 tests.',
    'bean-flames': 'Marketing site for a Teenovator-programme startup turning coffee grounds into '
                   'heating pellets: React 19, TanStack Start, Cloudflare Workers.',
}
order = ['after-the-shutter', 'pulsa', 'localmind', 'lyme', 'clearwake-routing', 'bean-flames']
by_slug = {p['slug']: p for p in content['projects']}
for slug in order:
    p = by_slug[slug]
    # Statuses are lowercased for the meta line, which would mangle a proper
    # noun like the hackathon's name.
    status = {'after-the-shutter': 'hackathon winner', 'lyme': 'HackTUES 12 finalist'}.get(
        slug, p['status'].lower()
    )
    entry(p['title'], f"{p['year']} · {status}", summaries[slug])

rule()

# --- skills ----------------------------------------------------------
heading('Skills')
pdf.set_font('Inter', '', 9.5)
pdf.set_text_color(*INK)
pdf.multi_cell(FULL, 5, '  ·  '.join(content['skills']))

out = REPO / 'public/cv.pdf'
pdf.output(str(out))
print(f'wrote {out.relative_to(REPO)} ({out.stat().st_size // 1024} kB), '
      f'1 page, bottom at y={pdf.get_y():.0f}mm of {pdf.h:.0f}mm')
