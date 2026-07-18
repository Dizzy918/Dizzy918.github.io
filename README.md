# radoslav.dev — portfolio

Personal portfolio of Radoslav Slavov. A minimal, scroll-driven 3D site: the camera glides through a sparse starfield past quiet wireframe forms as you move between sections.

Built with [Vite](https://vitejs.dev) and [Three.js](https://threejs.org), no framework — plain HTML, CSS, and JavaScript.

## Development

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # production build to dist/
npm run preview   # serve the production build locally
```

## Editing content

All site text lives in [`src/content.js`](src/content.js) — about, projects, skills, timeline, contact links — except the hero name/tagline, which sit directly in `index.html` so they render without JavaScript. Edit those files to update the site; the 3D code never needs to change.

Each project in `content.js` with a `slug` gets a standalone page at `/projects/<slug>.html`. Adding a project means:

1. Add its entry to `src/content.js`
2. Copy an existing file in `projects/` and change its `<title>`, meta description, and `data-project` slug
3. Register the new page in `vite.config.js` under `build.rollupOptions.input`

## Structure

```
index.html            landing page (hero → about → projects → skills → experience → contact)
projects/*.html       one standalone page per project
404.html              not-found page (picked up automatically by most static hosts)
public/               static files copied to dist as-is:
  og.png, og/*.png    link-preview cards (landing + one per project)
  cv.pdf              one-page résumé (the "Résumé (PDF)" button in Contact)
  robots.txt, sitemap.xml
  media/              drop project screenshots here (see below)
scripts/              generators for og images and the CV — see "Regenerating assets"
src/content.js        site text (hero name/tagline live in index.html)
src/dom.js            shared DOM helper
src/ui.js             renders content into the DOM, reveal-on-scroll, self-hosted Inter
src/project-page.js   renders a project detail page
src/style.css         design system — near-black, hairline borders, Inter
src/scene/            Three.js scene (loaded with a dynamic import so content paints first)
  config.js           tuning knobs (colors, fog, camera keyframes, star counts)
  setup.js            shared bootstrap: renderer, camera, stars, resize, render loop
  landing.js          landing page flight: scroll rig + wireframe landmarks
  backdrop.js         project pages: starfield with gentle scroll descent
  scroll.js           scroll → camera depth mapping with damped parallax
  stars.js            two sparse monochrome star layers
  shapes.js           wireframe landmarks along the flight path
  textures.js         canvas-generated point sprite
```

## Project screenshots

Each project page can show a gallery. Drop images into `public/media/` and add them to the project's entry in `src/content.js`:

```js
media: [{ src: '/media/pulsa-watch.png', alt: 'Pulsa on Apple Watch', caption: 'optional' }],
```

## Regenerating assets

`public/og.png`, `public/og/*.png` and `public/cv.pdf` are generated from `src/content.js` (plus the résumé prose in `scripts/make_cv.py`). After changing content, regenerate with:

```bash
python3 -m venv .tools && .tools/bin/pip install pillow fonttools brotli fpdf2   # once
.tools/bin/python scripts/make_og.py
.tools/bin/python scripts/make_cv.py
```

## Before deploying

The absolute URLs in canonical/OG tags and the sitemap assume `https://radoslav.dev`. If the site ends up at a different URL, replace it everywhere in one go:

```bash
grep -rl 'radoslav\.dev' index.html projects public | xargs sed -i '' 's|radoslav\.dev|your-domain.example|g'
```

The OG preview card is `public/og.png` (1200×630).
