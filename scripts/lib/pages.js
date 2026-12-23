// Renders every page of the site from src/content.js. Each function returns
// a complete HTML document; generate-pages.js writes them to disk.

import { document_, esc, join, nav } from './html.js';

const LANDING_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#awards', label: 'Awards' },
  { href: '#skills', label: 'Skills' },
  { href: '#notes', label: 'Notes' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
];

const SUB_LINKS = [
  { href: '/#projects', label: 'Projects' },
  { href: '/#notes', label: 'Notes' },
  { href: '/#contact', label: 'Contact' },
];

const url = (c, path) => `${c.site}${path}`;

/** Staggered reveal delay, matching what the old client-side render used. */
const delay = (i, step) => (i ? ` style="--reveal-delay:${i * step}ms"` : '');

/** Coverage on another site. Says the page's language, so a reader (and a
 *  screen reader) is not surprised by a page in Bulgarian. */
function pressLinks(list, cls, indent) {
  return (list ?? []).map(
    (x) =>
      `${indent}<a class="${cls}" href="${esc(x.url)}"${
        x.lang ? ` hreflang="${esc(x.lang)}"` : ''
      } target="_blank" rel="noreferrer">${esc(x.label)} ↗</a>`
  );
}

function repoLink(repo) {
  if (repo?.private) return '<span class="plink soon">Private repo</span>';
  if (repo?.url) {
    return `<a class="plink" href="${esc(repo.url)}" target="_blank" rel="noreferrer">GitHub ↗</a>`;
  }
  return '';
}

function projectCard(p, i) {
  const tags = p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('');
  const live = p.live
    ? `<a class="plink" href="${esc(p.live.url)}" target="_blank" rel="noreferrer">Live ↗</a>`
    : '';
  const id = p.identity
    ? ` data-slug="${esc(p.slug)}" data-formation="${esc(p.identity.formation)}" data-accent="${esc(p.identity.accent)}"`
    : '';
  // The project's own colour, for the star on its card, and the stagger.
  const vars = [
    p.identity && `--accent:${p.identity.accent}`,
    i > 0 && `--reveal-delay:${i * 120}ms`,
  ].filter(Boolean);
  const style = vars.length ? ` style="${esc(vars.join(';'))}"` : '';
  // The hover preview: the project's first screenshot, else its link card.
  const cover = p.media?.[0]?.src ?? `/og/${p.slug}.png`;
  return `        <article class="card project-card reveal"${id} data-cover="${esc(cover)}"${style}>
          <h3><a href="/projects/${esc(p.slug)}.html">${esc(p.title)}</a></h3>
          <p class="muted">${esc(p.desc)}</p>
          <div class="tags">${tags}</div>
          <div class="card-links">
            <a class="plink" href="/projects/${esc(p.slug)}.html">Case study →</a>
            ${join([live, repoLink(p.repo)], '\n            ')}
          </div>
        </article>`;
}

/** A number that counts up when revealed. The final value is in the HTML, so
 *  it reads correctly without JavaScript; ui.js animates from zero. */
function stat(st) {
  const shown = `${st.prefix ?? ''}${Number(st.value).toLocaleString('en-US')}${st.suffix ?? ''}`;
  return `<span class="stat"><span class="stat-num" data-count="${esc(st.value)}" data-prefix="${esc(
    st.prefix ?? ''
  )}" data-suffix="${esc(st.suffix ?? '')}">${esc(shown)}</span><span class="stat-label">${esc(st.label)}</span></span>`;
}

/** Splits text into per-letter spans for the hero animation. Screen readers
 *  get the whole word from aria-label; the letters are hidden from them. */
function letters(text) {
  let i = 0;
  const words = text
    .split(' ')
    .map(
      (w) =>
        `<span class="word">${[...w]
          .map((ch) => `<span class="ch" style="--i:${i++}">${esc(ch)}</span>`)
          .join('')}</span>`
    );
  return words.join(' ');
}

function awardCard(a, i) {
  return `        <article class="card award-card reveal${a.highlight ? ' highlight' : ''}"${delay(i, 120)}>
          <p class="period">${esc(a.kicker)}</p>
          <h3>${esc(a.title)}</h3>
          <p class="muted">${esc(a.body)}</p>
${a.stat ? `          <div class="stats">${stat(a.stat)}</div>\n` : ''}${
    a.link || a.press?.length
      ? `          <div class="card-links">
${join([
  a.link && `            <a class="plink" href="${esc(a.link.href)}">${esc(a.link.label)}</a>`,
  ...pressLinks(a.press, 'plink', '            '),
])}
          </div>\n`
      : ''
  }        </article>`;
}

function noteCard(n, i) {
  return `        <article class="card note-card reveal"${delay(i, 120)}>
          <p class="period"><time datetime="${esc(n.date)}">${esc(n.dateLabel)}</time></p>
          <h3><a href="/notes/${esc(n.slug)}.html">${esc(n.title)}</a></h3>
          <p class="muted">${esc(n.summary)}</p>
          <div class="card-links">
            <a class="plink" href="/notes/${esc(n.slug)}.html">Read →</a>
          </div>
        </article>`;
}

/**
 * The newest year in the content. Not the clock's: the generated HTML is
 * committed and CI fails when it drifts, so a footer that read the date would
 * block every deploy from 1 January. main.js shows visitors the current year.
 */
function contentYear(c) {
  const years = [...c.projects.map((p) => p.year), ...c.notes.map((n) => n.date)];
  return Math.max(...years.map((y) => parseInt(y, 10)));
}

export function landing(c) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: c.name,
    url: `${c.site}/`,
    email: `mailto:${c.contact.email}`,
    jobTitle: c.role,
    affiliation: { '@type': 'EducationalOrganization', name: c.school },
    sameAs: c.contact.socials.map((s) => s.url),
  };

  const main = `  <main id="main">
    <section id="hero">
      <div class="container hero-inner">
${
  c.badge
    ? `        <a class="badge reveal" href="${esc(c.badge.href)}"><span class="badge-dot" aria-hidden="true"></span>${esc(c.badge.label)}</a>\n`
    : ''
}        <p class="kicker reveal">${esc(c.role)}</p>
        <h1 class="split" aria-label="${esc(c.name)}"><span aria-hidden="true">${letters(c.name)}</span></h1>
        <p class="lede reveal">${esc(c.tagline)}</p>
        <a class="scroll-hint" href="#about" aria-label="Scroll down">⌄</a>
      </div>
    </section>

    <section id="about" data-word="About">
      <div class="container">
        <div class="card about-card reveal">
          <h2>About me</h2>
${c.about.map((p) => `          <p>${esc(p)}</p>`).join('\n')}
        </div>
${
  c.stats?.length
    ? `        <div class="stats stats-strip reveal">${c.stats.map(stat).join('')}</div>\n`
    : ''
}
      </div>
    </section>

    <section id="projects" data-word="Work">
      <div class="container">
        <h2 class="reveal">Projects</h2>
        <div class="grid">
${c.projects.map(projectCard).join('\n')}
        </div>
${
  c.alsoBuilt?.length
    ? `        <div class="also reveal">
          <h3>Also built</h3>
          <ul>
${c.alsoBuilt
  .map(
    (a) => `            <li>
              <a href="${esc(a.url)}" target="_blank" rel="noreferrer"><span class="also-title">${esc(a.title)}</span><span class="also-year">${esc(a.year)}</span></a>
              <p class="muted">${esc(a.desc)}</p>
              <span class="also-tags">${a.tags.map(esc).join(' · ')}</span>
            </li>`
  )
  .join('\n')}
          </ul>
        </div>\n`
    : ''
}
      </div>
    </section>

    <section id="awards" data-word="Awards">
      <div class="container">
        <h2 class="reveal">Awards &amp; certificates</h2>
        <p class="muted reveal">Prizes, programmes and the odd certificate.</p>
        <div class="grid awards-grid">
${(c.awards ?? []).map(awardCard).join('\n')}
        </div>
      </div>
    </section>

    <section id="skills" data-word="Stack">
      <div class="container skills-inner">
        <h2 class="reveal">Skills</h2>
        <p class="muted reveal">Tools I build with.</p>
        <div class="chips">
${c.skills.map((s, i) => `          <span class="chip reveal"${delay(i, 60)}>${esc(s)}</span>`).join('\n')}
        </div>
      </div>
    </section>

    <section id="notes" data-word="Notes">
      <div class="container">
        <h2 class="reveal">Notes</h2>
        <p class="muted reveal">Things I worked out the hard way.</p>
        <div class="grid">
${c.notes.map(noteCard).join('\n')}
        </div>
      </div>
    </section>

    <section id="experience" data-word="Timeline">
      <div class="container">
        <h2 class="reveal">Experience</h2>
        <ol class="timeline">
${c.timeline
  .map(
    (t, i) => `          <li class="reveal"${delay(i, 100)}>
            <span class="period">${esc(t.period)}</span>
            <h3>${esc(t.title)}</h3>
            <p class="muted">${esc(t.body)}</p>
          </li>`
  )
  .join('\n')}
        </ol>
      </div>
    </section>

    <section id="contact" data-word="Contact">
      <div class="container contact-inner">
        <h2 class="reveal">Get in touch</h2>
        <p class="lede reveal">Have an idea, a project, or just want to say hi?</p>
        <div class="cta-row reveal">
          <a class="btn" href="mailto:${esc(c.contact.email)}">${esc(c.contact.email)}</a>
          <button class="btn ghost copy-email" type="button" data-email="${esc(c.contact.email)}" hidden>Copy email</button>
          <a class="btn ghost" href="/cv.pdf" download="Radoslav-Slavov-CV.pdf">Résumé (PDF)</a>
        </div>
        <p class="copy-status" role="status" aria-live="polite"></p>
        <div class="socials">
${c.contact.socials
  .map(
    (s) =>
      `          <a class="social" href="${esc(s.url)}" target="_blank" rel="noreferrer">${esc(s.label)} ↗</a>`
  )
  .join('\n')}
        </div>
        <footer>© <span class="year">${contentYear(c)}</span> ${esc(c.name)}&nbsp;· <span>${esc(c.colophon)}</span></footer>
      </div>
    </section>
  </main>`;

  return document_({
    title: `${c.name} — Portfolio`,
    description: c.description,
    ogDescription: c.ogDescription,
    canonical: `${c.site}/`,
    ogImage: url(c, '/og.png'),
    ogImageAlt: `${c.name} — software developer`,
    head: `  <script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n  </script>\n`,
    skipTarget: 'about',
    nav: nav(LANDING_LINKS, { logoHref: '#hero' }),
    main,
    entry: '/src/main.js',
    analytics: c.analytics?.goatcounter,
  });
}

export function projectPage(c, p, prev, next) {
  const metaChips = join(
    [
      `          <span class="meta-chip">${esc(p.year)}</span>`,
      `          <span class="meta-chip">${esc(p.status)}</span>`,
      p.live &&
        `          <a class="meta-chip link" href="${esc(p.live.url)}" target="_blank" rel="noreferrer">${esc(p.live.label)} ↗</a>`,
      p.repo?.private
        ? '          <span class="meta-chip">Private repo</span>'
        : p.repo?.url &&
          `          <a class="meta-chip link" href="${esc(p.repo.url)}" target="_blank" rel="noreferrer">GitHub ↗</a>`,
      ...pressLinks(p.press, 'meta-chip link', '          '),
    ],
    '\n'
  );

  const gallery = p.media?.length
    ? `    <section class="card reveal">
      <h2>In action</h2>
      <div class="gallery">
${p.media
  .map(
    (m) => `        <figure>
          <button type="button" class="shot" aria-label="Enlarge: ${esc(m.alt)}">
            <img src="${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy" decoding="async"${
              m.width ? ` width="${esc(m.width)}"` : ''
            }${m.height ? ` height="${esc(m.height)}"` : ''} />
          </button>
${m.caption ? `          <figcaption>${esc(m.caption)}</figcaption>` : ''}
        </figure>`
  )
  .join('\n')}
      </div>
    </section>`
    : '';

  const retro = p.retro?.length
    ? `    <section class="card reveal">
      <h2>What I'd do differently</h2>
      <ul class="highlights">
${p.retro.map((r) => `        <li>${esc(r)}</li>`).join('\n')}
      </ul>
    </section>`
    : '';

  const main = `  <main class="project-main" id="project-root">
    <a class="back reveal" href="/#projects">← All projects</a>

    <header class="project-hero reveal">
      <h1>${esc(p.title)}</h1>
      <p class="lede">${esc(p.hero)}</p>
      <div class="meta-row">
${metaChips}
      </div>
${p.stats?.length ? `      <div class="stats">${p.stats.map(stat).join('')}</div>\n` : ''}    </header>

    <section class="card project-body reveal">
      <h2>Overview</h2>
${p.overview.map((o) => `      <p>${esc(o)}</p>`).join('\n')}
    </section>

    <section class="card reveal">
      <h2>Highlights</h2>
      <ul class="highlights">
${p.highlights.map((h) => `        <li>${esc(h)}</li>`).join('\n')}
      </ul>
    </section>

    <section class="card reveal">
      <h2>Tech stack</h2>
      <div class="chips left">
${p.stack.map((s) => `        <span class="chip visible">${esc(s)}</span>`).join('\n')}
      </div>
    </section>
${join([gallery, retro], '\n')}

    <nav class="project-nav reveal" aria-label="Other projects">
      <a href="/projects/${esc(prev.slug)}.html">← ${esc(prev.title)}</a>
      <a href="/projects/${esc(next.slug)}.html">${esc(next.title)} →</a>
    </nav>
  </main>`;

  return document_({
    title: `${p.title} — ${c.name}`,
    description: p.desc,
    canonical: url(c, `/projects/${p.slug}.html`),
    ogType: 'article',
    ogImage: url(c, `/og/${p.slug}.png`),
    ogImageAlt: `${p.title} — project by ${c.name}`,
    bodyAttrs: ` data-project="${esc(p.slug)}"${
      p.identity
        ? ` data-formation="${esc(p.identity.formation)}" data-accent="${esc(p.identity.accent)}" style="--accent:${esc(p.identity.accent)}"`
        : ''
    }`,
    skipTarget: 'project-root',
    nav: nav(SUB_LINKS),
    main,
    entry: '/src/project-page.js',
    analytics: c.analytics?.goatcounter,
  });
}

function noteBlock(b) {
  if (typeof b === 'string') return `      <p>${esc(b)}</p>`;
  if (b.h) return `      <h2>${esc(b.h)}</h2>`;
  // Focusable, so a keyboard can scroll a long line sideways.
  if (b.code) return `      <pre tabindex="0"><code>${esc(b.code)}</code></pre>`;
  return '';
}

export function notePage(c, n, prev, next) {
  const main = `  <main class="project-main" id="project-root">
    <a class="back reveal" href="/#notes">← All notes</a>

    <header class="project-hero reveal">
      <h1>${esc(n.title)}</h1>
      <p class="lede">${esc(n.summary)}</p>
      <div class="meta-row">
${join([
  `        <span class="meta-chip"><time datetime="${esc(n.date)}">${esc(n.dateLabel)}</time></span>`,
  ...pressLinks(n.press, 'meta-chip link', '        '),
])}
      </div>
    </header>

    <article class="card note-body reveal">
${n.body.map(noteBlock).filter(Boolean).join('\n')}
    </article>
${
  prev && next
    ? `
    <nav class="project-nav reveal" aria-label="Other notes">
      <a href="/notes/${esc(prev.slug)}.html">← ${esc(prev.title)}</a>
      <a href="/notes/${esc(next.slug)}.html">${esc(next.title)} →</a>
    </nav>`
    : ''
}
  </main>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: n.title,
    description: n.summary,
    datePublished: n.date,
    url: url(c, `/notes/${n.slug}.html`),
    image: url(c, `/og/note-${n.slug}.png`),
    author: { '@type': 'Person', name: c.name, url: `${c.site}/` },
  };

  return document_({
    title: `${n.title} — ${c.name}`,
    description: n.summary,
    canonical: url(c, `/notes/${n.slug}.html`),
    ogType: 'article',
    ogImage: url(c, `/og/note-${n.slug}.png`),
    ogImageAlt: `${n.title} — a note by ${c.name}`,
    head: `  <script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n  </script>\n`,
    skipTarget: 'project-root',
    nav: nav(SUB_LINKS),
    main,
    entry: '/src/note-page.js',
    analytics: c.analytics?.goatcounter,
  });
}

export function notFound(c) {
  const main = `  <main id="main">
    <section>
      <div class="container notfound">
        <p class="kicker">404</p>
        <h1>Lost in space</h1>
        <p class="lede">This page doesn't exist — or drifted off course.</p>
        <a class="btn" href="/">Back to base</a>
      </div>
    </section>
  </main>`;

  return document_({
    title: `Lost in space — ${c.name}`,
    description: 'Page not found.',
    // No canonical: this page is noindex, and it is served for every bad
    // URL, so pointing them all at /404.html says nothing useful.
    pageUrl: url(c, '/404.html'),
    ogImage: url(c, '/og.png'),
    ogImageAlt: `${c.name} — software developer`,
    noindex: true,
    skipTarget: 'main',
    nav: nav(SUB_LINKS),
    main,
    entry: '/src/notfound.js',
    analytics: c.analytics?.goatcounter,
  });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** RFC 822 date, which is what RSS wants — built from the ISO date in UTC. */
function rfc822(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${DAYS[d.getUTCDay()]}, ${pad(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ` +
    `${d.getUTCFullYear()} 00:00:00 +0000`
  );
}

export function feed(c) {
  // Newest first, and lastBuildDate follows the newest post rather than the
  // clock — otherwise every build would produce a different file.
  const notes = [...c.notes].sort((a, b) => b.date.localeCompare(a.date));
  const items = notes
    .map(
      (n) => `    <item>
      <title>${esc(n.title)}</title>
      <link>${esc(c.site)}/notes/${esc(n.slug)}.html</link>
      <guid isPermaLink="true">${esc(c.site)}/notes/${esc(n.slug)}.html</guid>
      <pubDate>${rfc822(n.date)}</pubDate>
      <description>${esc(n.summary)}</description>
    </item>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(c.name)} — Notes</title>
    <link>${esc(c.site)}/#notes</link>
    <description>Short technical write-ups by ${esc(c.name)}.</description>
    <language>en</language>
    <atom:link href="${esc(c.site)}/feed.xml" rel="self" type="application/rss+xml" />
${notes.length ? `    <lastBuildDate>${rfc822(notes[0].date)}</lastBuildDate>\n` : ''}${items}
  </channel>
</rss>
`;
}

export function robots(c) {
  // Generated so the Sitemap line follows content.site instead of quietly
  // pointing at the old domain after a move.
  return `User-agent: *
Allow: /

Sitemap: ${c.site}/sitemap.xml
`;
}

export function sitemap(c) {
  const paths = [
    '/',
    ...c.projects.map((p) => `/projects/${p.slug}.html`),
    ...c.notes.map((n) => `/notes/${n.slug}.html`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${esc(c.site)}${esc(p)}</loc></url>`).join('\n')}
</urlset>
`;
}
