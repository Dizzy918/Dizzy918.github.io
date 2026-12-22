# dizzy918.github.io — portfolio

Personal portfolio of Radoslav Slavov. A scroll-driven 3D site: the camera flies through a starfield that streaks into warp as you scroll, escorted by a core of ~9,000 particles that takes a new shape for every section (sphere, helix, data blocks, a gold knot, a galaxy, terrain, a spiral, a ringed planet) and shatters between them. On top sits an instrument-panel layer: a boot sequence, text that decodes into place, a custom cursor, a live section HUD and constellation readouts.

Built with [Vite](https://vitejs.dev), no framework and no runtime dependencies — plain HTML, CSS and JavaScript, with the 3D scene written directly against WebGL. Every page is **prerendered at build time** from a single content file, so the site reads fine with JavaScript switched off.

The whole scene — starfield, warp streaks, particle core, fog, scroll-driven camera — is about **21 kB** (9 kB gzipped). It started on Three.js, which was 528 kB for a far simpler picture; the swap is written up in [`src/scene/`](src/scene). Everything that moves on its own switches off under `prefers-reduced-motion`.

## Development

```bash
npm install
npm run dev       # generates pages, then serves at http://localhost:5173
npm run build     # generates pages, then builds to dist/
npm run preview   # serve the production build locally
npm run check     # lint + tests + build
npm run e2e       # build, then browser smoke tests against `vite preview`
```

Node version is pinned in `.nvmrc`. CI runs both `check` and `e2e`, and deploys only when both pass.

`npm run e2e` drives the production build in headless Chromium with [Playwright](https://playwright.dev) (`e2e/*.spec.js`): every page in the sitemap plus the 404 on a phone and a desktop (no console errors, no horizontal overflow, no broken images), an [axe](https://github.com/dequelabs/axe-core) accessibility scan of every page on both (WCAG 2.2 A and AA), and one test for each runtime bug found in December 2026 — Tab order through content that has not faded in yet, lightbox swipe, cursors and scroll lock, the sound toggle, WebGL context loss and the HUD overlapping the frame. Before the first run, `npx playwright install chromium` downloads the browser; or point `CHROMIUM_PATH` at a Chromium you already have.

## Editing content

**All site text lives in [`src/content.js`](src/content.js)** — about, projects, notes, skills, timeline, contact, and the hero name and tagline. Nothing else needs editing; the 3D code never does.

`npm run generate` turns that file into every HTML page on the site plus `public/sitemap.xml`. It runs automatically before `dev` and `build`.

> **The HTML files in this repo are generated.** `index.html`, `404.html`, `projects/*.html` and `notes/*.html` are outputs of `scripts/generate-pages.js`. Edit `src/content.js` (for text) or `scripts/lib/pages.js` (for markup) — hand edits to the HTML are overwritten on the next build, and CI fails if the committed HTML has drifted from the content file.

### Adding a project or a note

Add an entry to `content.projects` or `content.notes` in `src/content.js`. That's the whole process — the page, the Vite build input, the sitemap entry and the prev/next links are all derived from it.

Optional per-project fields:

| field      | shape                                     | effect                                      |
| ---------- | ----------------------------------------- | ------------------------------------------- |
| `live`     | `{ url, label }`                          | adds a "Live ↗" link to the card and page   |
| `retro`    | `[ '…' ]`                                 | renders a "What I'd do differently" section |
| `media`    | `[{ src, alt, caption?, width, height }]` | renders the screenshot gallery              |
| `featured` | `true`                                    | slightly brighter card border               |
| `stats`    | `[{ value, prefix?, label }]`             | counting numbers under the page title       |
| `press`    | `[{ url, label, lang? }]`                 | "label ↗" links to coverage on other sites  |

Awards live in `content.awards` (`kicker`, `title`, `body`, optional `stat`, `link`, `press`, and `highlight` for the animated border). Notes take `press` too. `lang` on a press link becomes its `hreflang`, for coverage that is not in English. The hero pill is `content.badge`.

### Deployment

Every push to `main` that passes CI is deployed to GitHub Pages at **https://dizzy918.github.io** by the `deploy` job in `.github/workflows/ci.yml`. Pull requests are checked, not deployed.

### Moving to another domain

Change `content.site`, and for a custom domain on GitHub Pages also add it under _Settings → Pages → Custom domain_. Every canonical URL, OG tag and sitemap entry is built from it.

## Project screenshots

Drop images into `public/media/`, then list them on the project in `src/content.js`:

```js
media: [
  { src: '/media/pulsa-watch.png', alt: 'Pulsa alerting on an Apple Watch',
    caption: 'optional', width: 1200, height: 750 },
],
```

Always pass `width` and `height` — they are the image's real pixel dimensions and they stop the page shifting while images load. Clicking a shot opens it in a lightbox.

WebP at quality ~88 keeps UI screenshots crisp at roughly a tenth of PNG's size. To capture a local app headlessly:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless \
  --screenshot=shot.png --window-size=1440,900 --virtual-time-budget=8000 \
  --user-data-dir=/tmp/shotprofile http://localhost:PORT/
```

### Provenance of the current screenshots

| file                           | how it was made                                                     |
| ------------------------------ | ------------------------------------------------------------------- |
| `bean-flames-home.webp`        | `npm run dev` in `bean-flames-bg`, headless capture at 1440×900     |
| `clearwake-map.webp`           | `uvicorn src.main:app`, `/map` route, headless capture              |
| `lyme-intrusion.webp`          | frame at t=13s of `demo.mp4` from the LYME repo                     |
| `after-the-shutter-photo.webp` | photograph saved in-game with **P** on an ending card (Unity build) |
| `after-the-shutter-title.webp` | the game's title art (team-generated with Higgsfield), 1440 px wide |
| `raisen-rover-grid.webp`       | `mapping/rover_verified.png` from the `raisen-rover` repo           |

Still missing: **Pulsa** and **LocalMind**. Both need a real device or a running local model to show anything true — `web-preview/` in the Pulsa repo is a visual mock, not the app, so it must not be used here.

## Structure

```
src/content.js        ← the only file you normally edit
src/style.css         design system — near-black, hairline borders, Inter
src/main.js           landing page behaviour
src/project-page.js   project page behaviour
src/note-page.js      note page behaviour
src/ui.js             reveal-on-scroll, scroll-spy nav, self-hosted Inter
src/lightbox.js       gallery lightbox (<dialog>-based)
src/scene/            WebGL scene, loaded after content paints
  load.js             defers the scene; skips it on save-data / 2G links
  config.js           tuning knobs (colors, fog, camera keyframes, star counts)
  gl.js               matrix maths and shader/buffer helpers
  shaders.js          the two programs: additive points, alpha-blended lines
  geometry.js         generated wireframes (icosahedron, octahedron, rings)
  setup.js            GL context, camera, stars, resize, render loop
  landing.js          landing flight: scroll rig + wireframe landmarks
  backdrop.js         sub-pages: starfield with gentle scroll descent
  scroll.js           scroll → camera depth mapping with damped parallax
  stars.js            two sparse monochrome star layers
  shapes.js           wireframe landmarks along the flight path

scripts/generate-pages.js   writes every page from content.js
scripts/lib/pages.js        the page templates
scripts/lib/html.js         escaping and the document shell
scripts/make_og.py          link-preview cards
scripts/make_cv.py          the résumé PDF
scripts/make_icons.py       favicon.svg, favicon-32.png, apple-touch-icon.png
tests/                      node --test coverage of the generator
e2e/                        Playwright smoke tests of the built site (npm run e2e)

index.html, 404.html, projects/*.html, notes/*.html   ← generated
public/                     copied to dist as-is (og images, cv.pdf, robots, media)
```

Adding a `<section>` to the landing page also needs a camera keyframe in `src/scene/config.js` — there's a test that fails if you forget.

## Regenerating assets

`public/og.png`, `public/og/*.png` and `public/cv.pdf` are generated from `src/content.js` (plus the résumé prose in `scripts/make_cv.py`). After changing content:

```bash
python3 -m venv .tools && .tools/bin/pip install pillow fonttools brotli fpdf2   # once
.tools/bin/python scripts/make_og.py
.tools/bin/python scripts/make_cv.py
.tools/bin/python scripts/make_icons.py
```

`public/sitemap.xml`, `public/robots.txt` and `public/feed.xml` are written by `npm run generate` — don't edit those by hand either.

The Inter TTFs the generators need are converted from the `@fontsource` woff2 files in `node_modules`, so `npm install` is the only prerequisite.
