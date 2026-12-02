// Minimal HTML-building helpers for the prerenderer. No template engine —
// the site has four page shapes and they all fit in one file.

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** Escape text for use in element content or a double-quoted attribute. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"]/g, (c) => ENTITIES[c]);
}

/** Join parts, dropping null/undefined/false so callers can inline conditionals. */
export function join(parts, sep = '\n') {
  return parts.filter(Boolean).join(sep);
}

// Hides the reveal elements until the app fades them in, and drops the class
// again if the bundle never runs, so the prerendered text stays readable.
const BOOTSTRAP =
  "var d=document.documentElement;d.classList.add('js');" +
  "setTimeout(function(){d.classList.contains('ready')||d.classList.remove('js')},4000)";

/**
 * Full HTML document. `main` is the prerendered <main> markup; `entry` is the
 * module the page loads.
 */
export function document_({
  title,
  description,
  ogDescription = description,
  canonical,
  // Where the page lives, for og:url. Defaults to the canonical; pages that
  // deliberately have no canonical (the 404) still need one.
  pageUrl,
  ogType = 'website',
  ogImage,
  ogImageAlt,
  bodyAttrs = '',
  noindex = false,
  head = '',
  skipTarget,
  nav,
  main,
  entry,
  // A GoatCounter site code (the part before .goatcounter.com). Empty: no
  // analytics at all, not even the script tag.
  analytics = '',
}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script>${BOOTSTRAP}</script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
${noindex ? '  <meta name="robots" content="noindex" />\n' : ''}  <meta name="theme-color" content="#0b0c0f" />
${canonical ? `  <link rel="canonical" href="${esc(canonical)}" />\n` : ''}  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(ogDescription)}" />
  <meta property="og:type" content="${esc(ogType)}" />
  <meta property="og:url" content="${esc(pageUrl ?? canonical)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${esc(ogImageAlt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="alternate" type="application/rss+xml" title="Notes" href="/feed.xml" />
${head}  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/favicon-32.png" sizes="32x32" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="stylesheet" href="/src/style.css" />
</head>
<body${bodyAttrs}>
  <canvas id="bg" aria-hidden="true"></canvas>
  <a class="skip" href="#${esc(skipTarget)}">Skip to content</a>
${nav}
${main}
  <script type="module" src="${esc(entry)}"></script>
${
  analytics
    ? `  <script data-goatcounter="https://${esc(analytics)}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>\n`
    : ''
}</body>
</html>
`;
}

/** The fixed header. `links` is a list of { href, label }. */
export function nav(links, { logoHref = '/' } = {}) {
  const items = links.map((l) => `      <a href="${esc(l.href)}">${esc(l.label)}</a>`).join('\n');
  return `  <header class="nav">
    <a class="logo" href="${esc(logoHref)}">RS<span>.</span></a>
    <nav aria-label="Sections">
${items}
    </nav>
  </header>`;
}
