import { content } from './content.js';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export function renderUI() {
  document.querySelector('#hero-name').textContent = content.name;
  document.querySelector('#hero-tagline').textContent = content.tagline;

  const aboutBody = document.querySelector('#about-body');
  content.about.forEach((p) => aboutBody.append(el('p', null, p)));

  const grid = document.querySelector('#projects-grid');
  content.projects.forEach((p, i) => {
    const card = el('article', 'card project-card reveal' + (p.featured ? ' featured' : ''));
    card.style.transitionDelay = `${i * 120}ms`;
    const h3 = el('h3');
    const titleLink = el('a', null, p.title);
    titleLink.href = `/projects/${p.slug}.html`;
    h3.append(titleLink);
    card.append(h3);
    card.append(el('p', 'muted', p.desc));
    const tags = el('div', 'tags');
    p.tags.forEach((t) => tags.append(el('span', 'tag', t)));
    card.append(tags);
    const links = el('div', 'card-links');
    const details = el('a', 'plink', 'Case study →');
    details.href = `/projects/${p.slug}.html`;
    links.append(details);
    if (p.repo?.private) {
      links.append(el('span', 'plink soon', 'Private repo'));
    } else if (p.repo?.url) {
      const a = el('a', 'plink', 'GitHub ↗');
      a.href = p.repo.url;
      a.target = '_blank';
      a.rel = 'noreferrer';
      links.append(a);
    }
    card.append(links);
    grid.append(card);
  });

  const chips = document.querySelector('#skills-chips');
  content.skills.forEach((s, i) => {
    const c = el('span', 'chip reveal', s);
    c.style.transitionDelay = `${i * 60}ms`;
    chips.append(c);
  });

  const tl = document.querySelector('#timeline');
  content.timeline.forEach((t, i) => {
    const li = el('li', 'reveal');
    li.style.transitionDelay = `${i * 100}ms`;
    li.append(el('span', 'period', t.period), el('h3', null, t.title), el('p', 'muted', t.body));
    tl.append(li);
  });

  const email = document.querySelector('#contact-email');
  email.textContent = content.contact.email;
  email.href = `mailto:${content.contact.email}`;

  const socials = document.querySelector('#socials');
  content.contact.socials.forEach((s) => {
    const a = el('a', 'social', `${s.label} ↗`);
    a.href = s.url;
    a.target = '_blank';
    a.rel = 'noreferrer';
    socials.append(a);
  });

  observeReveals();
}

export function observeReveals() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll('.reveal').forEach((r) => io.observe(r));
}
