// The prerenderer turns content.js into every page on the site, so a mistake
// here is a mistake on every page at once. These cover the parts that fail
// silently: escaping, the page list, and cross-page links.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { content } from '../src/content.js';
import { pages } from '../scripts/generate-pages.js';
import { esc } from '../scripts/lib/html.js';
import { feed, robots, sitemap } from '../scripts/lib/pages.js';

const all = pages();
const byPath = new Map(all.map((p) => [p.path, p.html]));

test('escapes the characters that would break out of markup', () => {
  assert.equal(esc('a & b'), 'a &amp; b');
  assert.equal(esc('<script>'), '&lt;script&gt;');
  assert.equal(esc('say "hi"'), 'say &quot;hi&quot;');
  assert.equal(esc(null), '');
});

test('renders one page per project and per note, plus index and 404', () => {
  assert.equal(all.length, 2 + content.projects.length + content.notes.length);
  assert.ok(byPath.has('index.html'));
  assert.ok(byPath.has('404.html'));
  for (const p of content.projects) assert.ok(byPath.has(`projects/${p.slug}.html`));
  for (const n of content.notes) assert.ok(byPath.has(`notes/${n.slug}.html`));
});

test('every internal page link points at a page that exists', () => {
  const known = new Set(all.map((p) => `/${p.path}`));
  for (const { path, html } of all) {
    for (const [, href] of html.matchAll(/href="(\/(?:projects|notes)\/[^"]+)"/g)) {
      assert.ok(known.has(href), `${path} links to missing page ${href}`);
    }
  }
});

test('project pages carry their own canonical, OG image and slug', () => {
  for (const p of content.projects) {
    const html = byPath.get(`projects/${p.slug}.html`);
    assert.match(html, new RegExp(`<link rel="canonical" href="[^"]*/projects/${p.slug}\\.html"`));
    assert.match(html, new RegExp(`og:image" content="[^"]*/og/${p.slug}\\.png"`));
    assert.match(html, new RegExp(`<body data-project="${p.slug}"[ >]`));
  }
});

test('content is in the HTML, not left to JavaScript', () => {
  const index = byPath.get('index.html');
  for (const p of content.projects) assert.ok(index.includes(esc(p.title)));
  for (const n of content.notes) assert.ok(index.includes(esc(n.title)));
  assert.ok(index.includes(esc(content.about[0])));
});

test('private repos never render a link that would 404 for a visitor', () => {
  for (const p of content.projects.filter((x) => x.repo?.private)) {
    const html = byPath.get(`projects/${p.slug}.html`);
    assert.ok(!html.includes(p.repo.url), `${p.slug} links its private repo`);
  }
});

test('every page declares a title and a description', () => {
  for (const { path, html } of all) {
    assert.match(html, /<title>[^<]+<\/title>/, `${path} has no title`);
    assert.match(html, /name="description" content="[^"]+"/, `${path} has no description`);
  }
});

test('the sitemap lists every indexable page and not the 404', () => {
  const xml = sitemap(content);
  assert.ok(xml.includes(`<loc>${content.site}/</loc>`));
  for (const p of content.projects) assert.ok(xml.includes(`/projects/${p.slug}.html`));
  for (const n of content.notes) assert.ok(xml.includes(`/notes/${n.slug}.html`));
  assert.ok(!xml.includes('404'));
});

test('camera keyframes cover every section on the landing page', async () => {
  const { CONFIG } = await import('../src/scene/config.js');
  const sections = [...byPath.get('index.html').matchAll(/<section id="/g)].length;
  assert.equal(
    CONFIG.cameraKeyframes.length,
    sections,
    'add a keyframe in scene/config.js for the new section'
  );
});

test('no output hardcodes the domain — everything derives from content.site', () => {
  // Swapping content.site must move every absolute URL with it. Anything left
  // pointing at the old host would be an invisible SEO break.
  const moved = { ...content, site: 'https://example.test' };
  const outputs = [
    ...pages(moved).map((p) => p.html),
    sitemap(moved),
    robots(moved),
    feed(moved),
  ].join('\n');

  const host = content.site.replace(/^https?:\/\//, '');
  assert.ok(!outputs.includes(host), `output still references ${host} after changing content.site`);
  assert.ok(outputs.includes('https://example.test/'), 'new site URL never appears');
});

test('robots.txt points at the sitemap on the configured domain', () => {
  assert.match(robots(content), new RegExp(`^Sitemap: ${content.site}/sitemap\\.xml$`, 'm'));
});

test('the 404 is noindex and claims no canonical', () => {
  const html = byPath.get('404.html');
  assert.match(html, /name="robots" content="noindex"/);
  assert.ok(!html.includes('rel="canonical"'), '404 should not canonicalise itself');
  assert.match(html, /og:url" content="[^"]+\/404\.html"/);
});

test('every JSON-LD block is valid JSON with a type', () => {
  for (const { path, html } of all) {
    for (const [, body] of html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    )) {
      let data;
      assert.doesNotThrow(() => {
        data = JSON.parse(body);
      }, `${path} has unparseable JSON-LD`);
      assert.ok(data['@type'], `${path} JSON-LD has no @type`);
    }
  }
});

test('notes carry BlogPosting data with a machine-readable date', () => {
  for (const n of content.notes) {
    assert.match(n.date, /^\d{4}-\d{2}-\d{2}$/, `${n.slug} date is not ISO`);
    const html = byPath.get(`notes/${n.slug}.html`);
    assert.ok(html.includes('"@type": "BlogPosting"'));
    assert.ok(html.includes(`"datePublished": "${n.date}"`));
    assert.match(html, new RegExp(`<time datetime="${n.date}">`));
  }
});

test('the feed lists every note, newest first, with RFC 822 dates', () => {
  const xml = feed(content);
  for (const n of content.notes) {
    assert.ok(xml.includes(`/notes/${n.slug}.html`), `${n.slug} missing from feed`);
    assert.ok(xml.includes(esc(n.title)));
  }
  const order = [...xml.matchAll(/<link>[^<]*\/notes\/([^.]+)\.html<\/link>/g)].map((m) => m[1]);
  const newestFirst = [...content.notes]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((n) => n.slug);
  assert.deepEqual(order, newestFirst);
  for (const [, date] of xml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)) {
    assert.match(date, /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} \+0000$/);
    assert.ok(!Number.isNaN(Date.parse(date)), `unparseable pubDate: ${date}`);
  }
});

test('the feed is stable across builds', (t) => {
  // lastBuildDate must follow the newest post, not the clock, or every
  // build would rewrite the file and the CI drift check would fail.
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2030-01-01T00:00:00Z') });
  const first = feed(content);
  t.mock.timers.setTime(Date.parse('2031-06-15T12:34:56Z'));
  assert.equal(feed(content), first);
});

test('no generated page depends on the clock', (t) => {
  // The footer year used to: from 1 January every CI run would have failed
  // on drift, and nothing would have deployed.
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2031-01-01T00:00:00Z') });
  for (const { path, html } of pages()) {
    assert.ok(html === byPath.get(path), `${path} changes with the date`);
  }
});

test('every page advertises the feed and the icon set', () => {
  for (const { path, html } of all) {
    assert.ok(html.includes('type="application/rss+xml"'), `${path} does not link the feed`);
    assert.ok(html.includes('rel="apple-touch-icon"'), `${path} has no touch icon`);
    assert.ok(html.includes('/favicon.svg'), `${path} has no svg favicon`);
  }
});

test('awards render on the landing page with their numbers prerendered', () => {
  const index = byPath.get('index.html');
  assert.match(index, /<section id="awards"[ >]/);
  for (const a of content.awards) assert.ok(index.includes(esc(a.title)), `${a.title} missing`);
  // Count-up starts from zero in JS; the HTML must already hold the real value.
  for (const a of content.awards.filter((x) => x.stat)) {
    const shown = `${a.stat.prefix ?? ''}${a.stat.value.toLocaleString('en-US')}`;
    assert.ok(index.includes(`>${esc(shown)}</span>`), `${a.title} stat not prerendered`);
  }
});

test('press coverage links out from the project, award and note that carry it', () => {
  const carriers = [
    ...content.projects.filter((p) => p.press).map((p) => [`projects/${p.slug}.html`, p.press]),
    ...content.notes.filter((n) => n.press).map((n) => [`notes/${n.slug}.html`, n.press]),
    ...content.awards.filter((a) => a.press).map((a) => ['index.html', a.press]),
  ];
  assert.ok(carriers.length, 'no press links configured');
  for (const [path, press] of carriers) {
    for (const x of press) {
      const tag = byPath.get(path).match(new RegExp(`<a [^>]*href="${esc(x.url)}"[^>]*>`))?.[0];
      assert.ok(tag, `${path} is missing ${x.url}`);
      // External: a new tab, no referrer, and the page's language when it isn't English.
      assert.match(tag, /target="_blank" rel="noreferrer"/);
      if (x.lang) assert.ok(tag.includes(`hreflang="${x.lang}"`), `${path}: no hreflang`);
    }
  }
});

test('the hero name stays readable to assistive tech after splitting into letters', () => {
  const index = byPath.get('index.html');
  assert.match(index, new RegExp(`<h1 class="split" aria-label="${esc(content.name)}">`));
});

test('every project names a real particle formation and a hex accent', async () => {
  const { FORMATION_NAMES } = await import('../src/scene/formations.js');
  for (const p of content.projects) {
    assert.ok(p.identity, `${p.slug} has no identity`);
    assert.ok(
      FORMATION_NAMES.includes(p.identity.formation),
      `${p.slug} uses unknown formation ${p.identity.formation}`
    );
    assert.match(p.identity.accent, /^#[0-9a-f]{6}$/i, `${p.slug} accent is not #rrggbb`);
  }
});

test('analytics is off unless a GoatCounter code is set, and correct when it is', () => {
  for (const { path, html } of all) {
    if (!content.analytics?.goatcounter)
      assert.ok(!html.includes('goatcounter'), `${path} loads analytics`);
  }
  const on = pages({ ...content, analytics: { goatcounter: 'demo' } });
  for (const { html } of on) {
    assert.ok(html.includes('data-goatcounter="https://demo.goatcounter.com/count"'));
  }
});
