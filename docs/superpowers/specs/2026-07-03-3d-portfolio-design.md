# 3D Portfolio Website — Design

**Date:** 2026-07-03
**Owner:** Radoslav Slavov
**Status:** Approved (interview conducted in Claude Code session)

## Purpose

A personal portfolio website with a "wow" factor: a dark, futuristic deep-space 3D
experience. It presents Radoslav, his projects (Tactiq featured), skills, experience,
and contact info.

## Decisions from the interview

| Question | Answer |
|---|---|
| Site purpose | Personal portfolio |
| Visual concept | Dark space / futuristic (starfield, glow, scroll-driven camera) |
| Sections | Hero + About, Projects, Skills, Experience + Contact |
| Content | Real content where known (Tactiq, email); editable placeholders elsewhere |
| Tech stack | Vite + vanilla Three.js |

## Architecture

- **Fixed WebGL canvas** behind everything; normal HTML sections scroll on top.
- **Camera flight:** scroll position maps to camera depth (piecewise-linear over
  actual section offsets, so uneven section heights stay in sync). Each section has
  a 3D "landmark" placed at its depth: hero planet, about crystal, project asteroids,
  skills constellation, experience ring, contact sun.
- **Mouse parallax** gently offsets the camera (disabled on touch devices).
- **Content lives in `src/content.js`** — one data file; UI is rendered from it so
  text edits never touch 3D code.

## Modules

| File | Responsibility |
|---|---|
| `src/main.js` | Renderer/scene setup, animation loop, wiring |
| `src/content.js` | All text content (name, bio, projects, skills, timeline, links) |
| `src/ui.js` | Renders content into the DOM, reveal-on-scroll observer |
| `src/scene/config.js` | Palette, star counts, camera keyframes |
| `src/scene/stars.js` | Layered starfield (THREE.Points, additive blending) |
| `src/scene/nebula.js` | Soft glow sprites along the flight path |
| `src/scene/planet.js` | Hero planet: icosahedron + wireframe shell + particle ring |
| `src/scene/constellation.js` | Skills as glowing text sprites linked by lines |
| `src/scene/landmarks.js` | Crystal, asteroids, ring, sun for other sections |
| `src/scene/scroll.js` | Scroll → camera mapping, mouse parallax, damping |

## Non-functional requirements

- Pixel ratio capped at 2; star counts reduced on small screens.
- `prefers-reduced-motion`: no idle rotation or camera damping lag.
- Skills also rendered as HTML chips (constellation is decorative) — accessible.
- Responsive down to mobile widths.
- Static build (`npm run build`) deployable to any static host.

## Addendum (2026-07-07): standalone project pages

Real GitHub projects replaced the placeholders: Pulsa, LocalMind, LYME,
Bean Flames website, Quadtree Image Compression (older/trivial repos excluded).
Each has a standalone page at `projects/<slug>.html` (Vite multi-page build,
inputs in `vite.config.js`). One shared `src/project-page.js` renders page
content from `content.js` by the shell's `data-project` attribute and runs a
lightweight starfield scene. Private repos show a "Private repo" chip instead
of a link. Tactiq references renamed to Pulsa (2026-07-04 rebrand).

## Out of scope

- CMS/backend, contact form submission (mailto link only), blog, analytics.
