// After `vite build`: one ready HTML file per public page, so Google, WhatsApp and Facebook see each page's own
// title, description, canonical link (https://mysuccessai.in/...), share card, structured data and words without
// running JavaScript. Hostinger serves these files directly (public/.htaccess); Azure's server.js serves them too.
//   dist/home.html               the home page (/)
//   dist/pricing.html …          every page in src/seo/pages.json
//   dist/user-guide/<id>.html    every user guide
//   dist/mahals/<id>.html        every hall taking online bookings (read from the API; skipped if it can't be reached)
//   dist/sitemap.xml, dist/robots.txt
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const { SITE, withHead, seoBody, hallMeta, PRICE_LIST, PAY_NOTE, priceListHtml } = require('../public/seo-head.js');
const DIST = 'dist';
const API = (process.env.VITE_API_BASE_URL || 'https://successapi.azurewebsites.net/api/').replace(/\/?$/, '/');
const today = new Date().toISOString().slice(0, 10);

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('seo-build: dist/index.html not found; run vite build first');
  process.exit(1);
}
const index = readFileSync(join(DIST, 'index.html'), 'utf8');
const pages = JSON.parse(readFileSync('src/seo/pages.json', 'utf8'));
const urls = []; // [path, changefreq, priority]

const write = (rel, html) => {
  const file = join(DIST, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
};

// Links every page carries in its pre-app words, so search engines find the whole site.
const NAV = [
  ['/', 'Home'],
  ['/services', 'Products'],
  ['/mahals', 'Book a marriage hall'],
  ['/mahal-reg', 'Mahal Management for hall owners'],
  ['/purchase', 'DigiMoi moi accounting'],
  ['/download-app?app=construction', 'Construction App'],
  ['/pricing', 'Pricing'],
  ['/user-guide', 'User guides'],
  ['/contactus', 'Contact us'],
];
const FREQ = { '/': ['weekly', '1.0'], '/mahals': ['daily', '0.9'], '/services': ['weekly', '0.9'] };
const NOT_LISTED = new Set(['/mahals/status']); // reachable, but not worth a sitemap entry

// 1. Pages with their own title and description.
for (const [path, meta] of Object.entries(pages)) {
  // Pages that talk about prices carry the full price list in plain words.
  const extra = ['/', '/pricing', '/services'].includes(path) ? `<h2>Prices</h2>${priceListHtml()}` : '';
  const html = withHead(index, { ...meta, path, body: seoBody(meta.title, meta.description, NAV, extra) });
  write(path === '/' ? 'home.html' : `${path.slice(1)}.html`, html);
  if (!NOT_LISTED.has(path)) urls.push([path, ...(FREQ[path] || ['monthly', '0.7'])]);
}

// 2. User guides.
for (const f of readdirSync('public/guide').filter((x) => x.endsWith('.json'))) {
  const g = JSON.parse(readFileSync(join('public/guide', f), 'utf8'));
  const path = `/user-guide/${g.id}`;
  const title = `${g.heading} | MySuccess`;
  const steps = (g.sections || []).flatMap((s) => s.steps || []).map((s) => s.title).filter(Boolean).slice(0, 30);
  const body = seoBody(g.heading, g.summary, steps.map((t) => [null, t]));
  write(`user-guide/${g.id}.html`, withHead(index, { title, description: g.summary, path, body }));
  urls.push([path, 'monthly', '0.6']);
}

// 3. Every hall taking online bookings: its own page, so "marriage hall in <town>" searches can find it.
try {
  const res = await fetch(`${API}MahalBooking/Public/Search`, { signal: AbortSignal.timeout(20000) });
  const json = await res.json();
  const halls = Array.isArray(json?.data) ? json.data : [];
  for (const h of halls) {
    if (!h?.id || !h.mahalName) continue;
    const meta = hallMeta(h, API);
    write(`mahals/${h.id}.html`, withHead(index, meta));
    urls.push([meta.path, 'weekly', '0.8']);
  }
  console.log(`seo-build: ${halls.length} hall pages`);
} catch (err) {
  console.warn(`seo-build: halls skipped (${err.message}); hall pages still work, without their own preview`);
}

// 4. llms.txt: a plain summary for AI assistants (products, prices, links), per https://llmstxt.org.
const llms = `# MySuccess Technologies

> Simple software from Bengaluru, India for marriage halls, families, schools and builders: Mahal Management, DigiMoi,
> School Website with ERP, the Construction App and custom software with AI. Six languages (English, Tamil, Hindi,
> Telugu, Kannada, Malayalam). Website: ${SITE}

## Prices (Indian rupees)

${PRICE_LIST.map((p) => `### ${p.product}\n${p.plans.map((x) => `- ${x}`).join('\n')}\n${p.note}\nDetails: ${p.url}`).join('\n\n')}

${PAY_NOTE}

## Pages

${NAV.map(([href, text]) => `- [${text}](${SITE}${href === '/' ? '/' : href})`).join('\n')}

## Contact

- Phone / WhatsApp: +91 80503 86769 (Mon-Sat, 9 AM-8 PM IST)
- Email: support@mysuccessai.in or mysuccesstechnologies@gmail.com
`;
writeFileSync(join(DIST, 'llms.txt'), llms);

// 5. Sitemap and robots.txt for the main domain.
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, f, pr]) => `  <url><loc>${SITE}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemap);
writeFileSync(
  join(DIST, 'robots.txt'),
  `# Private links (moi, live totals, invitations) and signed-in pages are not for search engines.
User-agent: *
Disallow: /moi/
Disallow: /live/
Disallow: /invite/
Disallow: /receipt/
Disallow: /pay/
Disallow: /invoice/
Disallow: /dashboard
Disallow: /login
Disallow: /mahals/status

Sitemap: ${SITE}/sitemap.xml
`,
);
console.log(`seo-build: ${urls.length} pages in ${SITE}/sitemap.xml`);
