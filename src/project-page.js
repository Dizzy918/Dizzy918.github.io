import * as THREE from 'three';
import { CONFIG } from './scene/config.js';
import { createStars } from './scene/stars.js';
import { createNebula } from './scene/nebula.js';
import { content } from './content.js';
import { observeReveals } from './ui.js';

// ---------- content ----------

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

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
    meta.append(el('span', 'meta-chip', '🔒 Private repo'));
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

  const pnav = el('nav', 'project-nav reveal');
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const prevA = el('a', null, `← ${prev.title}`);
  prevA.href = `/projects/${prev.slug}.html`;
  const nextA = el('a', null, `${next.title} →`);
  nextA.href = `/projects/${next.slug}.html`;
  pnav.append(prevA, nextA);

  root.append(back, hero, overview, highlights, stack, pnav);
}

observeReveals();

// ---------- lightweight background scene ----------

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = window.matchMedia('(max-width: 768px)').matches;

const canvas = document.querySelector('#bg');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(CONFIG.bg);
scene.fog = new THREE.FogExp2(CONFIG.bg, CONFIG.fogDensity);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 600);
camera.position.z = 12;

const stars = createStars(small);
scene.add(stars.group);
scene.add(createNebula());

const mouse = new THREE.Vector2();
const offset = new THREE.Vector2();
window.addEventListener('pointermove', (e) => {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const timer = new THREE.Timer();
renderer.setAnimationLoop(() => {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.getElapsed();

  // gentle descent as the page scrolls
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const target = 12 - (window.scrollY / maxScroll) * 40;
  const k = reduced ? 1 : Math.min(1, dt * 3.5);
  camera.position.z += (target - camera.position.z) * k;

  const mk = reduced ? 0 : Math.min(1, dt * 2.5);
  offset.x += (mouse.x * 1.6 - offset.x) * mk;
  offset.y += (-mouse.y * 1.0 - offset.y) * mk;
  camera.position.x = offset.x;
  camera.position.y = offset.y;
  camera.lookAt(offset.x * 0.4, offset.y * 0.4, camera.position.z - 50);

  if (!reduced) stars.tick(dt, t);
  renderer.render(scene, camera);
});
