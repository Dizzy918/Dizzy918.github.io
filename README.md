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

All site text lives in [`src/content.js`](src/content.js) — name, about, projects, skills, timeline, contact links. Edit that file to update the site; the 3D code never needs to change.

Each project in `content.js` with a `slug` gets a standalone page at `/projects/<slug>.html`. Adding a project means:

1. Add its entry to `src/content.js`
2. Copy an existing file in `projects/` and change its `<title>`, meta description, and `data-project` slug
3. Register the new page in `vite.config.js` under `build.rollupOptions.input`

## Structure

```
index.html            landing page (hero → about → projects → skills → experience → contact)
projects/*.html       one standalone page per project
src/content.js        ALL site text
src/ui.js             renders content into the DOM, reveal-on-scroll
src/project-page.js   renders a project detail page
src/style.css         design system — near-black, hairline borders, Inter
src/scene/            Three.js scene
  config.js           tuning knobs (colors, fog, camera keyframes, star counts)
  scroll.js           scroll → camera depth mapping with damped parallax
  stars.js            two sparse monochrome star layers
  shapes.js           wireframe landmarks along the flight path
  textures.js         canvas-generated point sprite
```
