// After `next build site`: puts the Next.js public pages into dist/ next to the Vite app.
//   site/out/_next/**        -> dist/_next/**            (scripts, styles and fonts of the public pages)
//   site/out/index.html      -> dist/home.html           (/)
//   site/out/<page>.html     -> dist/<page>.html         (/services, /pricing, /about, /contactus …)
// Each page gets the same SEO head as before (title, description, canonical link to mysuccessai.in, share card,
// structured data) from src/seo/pages.json, so Google sees no change. These files replace the plain ones
// scripts/seo-build.mjs wrote for the same addresses; every other address still gets the Vite app.
import { createRequire } from 'node:module';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

const require = createRequire(import.meta.url);
const { withHead } = require('../public/seo-head.js');
const OUT = 'site/out';
const DIST = 'dist';

if (!existsSync(OUT)) {
  console.error('site-merge: site/out not found; run `next build site` first');
  process.exit(1);
}
const pages = JSON.parse(readFileSync('src/seo/pages.json', 'utf8'));

cpSync(join(OUT, '_next'), join(DIST, '_next'), { recursive: true });

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === '_next' ? [] : walk(full);
    return [full];
  });

let count = 0;
for (const file of walk(OUT)) {
  const rel = relative(OUT, file).split(sep).join('/');
  // Data Next.js fetches when moving between its pages without a reload (index.txt, about.txt…).
  if (rel.endsWith('.txt')) {
    mkdirSync(dirname(join(DIST, rel)), { recursive: true });
    cpSync(file, join(DIST, rel));
    continue;
  }
  if (!rel.endsWith('.html') || rel === '404.html' || rel.startsWith('_')) continue;
  const path = rel === 'index.html' ? '/' : `/${rel.replace(/\.html$/, '')}`;
  const target = join(DIST, path === '/' ? 'home.html' : rel);
  const meta = pages[path];
  let html = readFileSync(file, 'utf8');
  if (meta) html = withHead(html, { ...meta, path });
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
  count += 1;
  console.log(`site-merge: ${path} -> ${relative(DIST, target)}${meta ? '' : ' (no SEO entry in src/seo/pages.json)'}`);
}
console.log(`site-merge: ${count} public pages from Next.js`);
