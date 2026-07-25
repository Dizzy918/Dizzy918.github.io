// Writes every HTML page (plus the sitemap) from src/content.js.
//
// Runs automatically before `npm run dev` and `npm run build`. The generated
// files are committed so the repo shows exactly what ships — but they are
// outputs: edit src/content.js or scripts/lib/pages.js, never the HTML.

import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { content } from '../src/content.js';
import { feed, landing, notFound, notePage, projectPage, robots, sitemap } from './lib/pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Every page the site has, as { path, html }. Also drives the Vite input map. */
export function pages(c = content) {
  const out = [
    { path: 'index.html', html: landing(c) },
    { path: '404.html', html: notFound(c) },
  ];

  const at = (list, i) => list[(i + list.length) % list.length];

  c.projects.forEach((p, i) => {
    out.push({
      path: `projects/${p.slug}.html`,
      html: projectPage(c, p, at(c.projects, i - 1), at(c.projects, i + 1)),
    });
  });

  c.notes.forEach((n, i) => {
    const multiple = c.notes.length > 1;
    out.push({
      path: `notes/${n.slug}.html`,
      html: notePage(
        c,
        n,
        multiple ? at(c.notes, i - 1) : null,
        multiple ? at(c.notes, i + 1) : null
      ),
    });
  });

  return out;
}

async function write(path, body) {
  const full = join(ROOT, path);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, body);
  return path;
}

export async function generate() {
  // Slugs change; stale HTML in projects/ or notes/ would keep building and
  // keep 200-ing. Rebuild both directories from scratch every time.
  await Promise.all(
    ['projects', 'notes'].map((d) => rm(join(ROOT, d), { recursive: true, force: true }))
  );

  const written = await Promise.all([
    ...pages().map((p) => write(p.path, p.html)),
    write('public/sitemap.xml', sitemap(content)),
    write('public/robots.txt', robots(content)),
    write('public/feed.xml', feed(content)),
  ]);
  return written;
}

// Only run when invoked directly, so vite.config.js can import pages() freely.
if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const written = await generate();
  const rel = written.map((w) => relative('', w)).sort();
  console.log(`generated ${rel.length} files:\n  ${rel.join('\n  ')}`);
}
