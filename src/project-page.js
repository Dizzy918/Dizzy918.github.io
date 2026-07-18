import { content } from './content.js';
import { el } from './dom.js';
import { observeReveals } from './ui.js';

const slug = document.body.dataset.project;
const projects = content.projects;
const idx = projects.findIndex((p) => p.slug === slug);
const project = projects[idx];

const root = document.querySelector('#project-root');

if (!project) {
  root.append(el('h1', null, 'Lost in space'), el('p', 'lede', 'This project does not exist.'));
} else {
  document.title = `${project.title} — ${content.name}`;

  const back = el('a', 'back reveal', '← All projects');
  back.href = '/#projects';

  const hero = el('header', 'project-hero reveal');
  hero.append(el('h1', null, project.title));
  hero.append(el('p', 'lede', project.hero));
  const meta = el('div', 'meta-row');
  meta.append(el('span', 'meta-chip', project.year));
  meta.append(el('span', 'meta-chip', project.status));
  if (project.repo?.private) {
    meta.append(el('span', 'meta-chip', 'Private repo'));
  } else if (project.repo?.url) {
    const a = el('a', 'meta-chip link', 'GitHub ↗');
    a.href = project.repo.url;
    a.target = '_blank';
    a.rel = 'noreferrer';
    meta.append(a);
  }
  hero.append(meta);

  const overview = el('section', 'card project-body reveal');
  overview.append(el('h2', null, 'Overview'));
  project.overview.forEach((p) => overview.append(el('p', null, p)));

  const highlights = el('section', 'card reveal');
  highlights.append(el('h2', null, 'Highlights'));
  const ul = el('ul', 'highlights');
  project.highlights.forEach((h) => ul.append(el('li', null, h)));
  highlights.append(ul);

  const stack = el('section', 'card reveal');
  stack.append(el('h2', null, 'Tech stack'));
  const chips = el('div', 'chips left');
  project.stack.forEach((s) => chips.append(el('span', 'chip visible', s)));
  stack.append(chips);

  let gallery = null;
  if (project.media?.length) {
    gallery = el('section', 'card reveal');
    gallery.append(el('h2', null, 'In action'));
    const grid = el('div', 'gallery');
    project.media.forEach((m) => {
      const fig = el('figure');
      const img = el('img');
      img.src = m.src;
      img.alt = m.alt;
      img.loading = 'lazy';
      fig.append(img);
      if (m.caption) fig.append(el('figcaption', null, m.caption));
      grid.append(fig);
    });
    gallery.append(grid);
  }

  const pnav = el('nav', 'project-nav reveal');
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const prevA = el('a', null, `← ${prev.title}`);
  prevA.href = `/projects/${prev.slug}.html`;
  const nextA = el('a', null, `${next.title} →`);
  nextA.href = `/projects/${next.slug}.html`;
  pnav.append(prevA, nextA);

  root.append(...[back, hero, overview, highlights, stack, gallery, pnav].filter(Boolean));
}

observeReveals();

// The three.js backdrop loads after the content is on screen.
import('./scene/backdrop.js');
