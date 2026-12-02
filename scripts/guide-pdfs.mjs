// Makes public/guide/<id>.pdf from the print layout of each user guide (/user-guide/<id>?print=1).
// Run against a local preview of the built site: `npm run build && npx vite preview --port 4173`, then
// `node scripts/guide-pdfs.mjs`. Used by .github/workflows/guide-pdfs.yml whenever a guide changes.
import { chromium } from 'playwright';

const BASE = process.env.GUIDE_BASE_URL || 'http://localhost:4173';
const IDS = (process.env.GUIDE_IDS || 'moitech,mahal,school,construction').split(',');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 1400 } });
for (const id of IDS) {
  await page.goto(`${BASE}/user-guide/${id}?print=1`, { waitUntil: 'networkidle' });
  // Wait for every screenshot to finish loading so none is blank in the PDF.
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 60000 });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: `public/guide/${id}.pdf`, format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '10mm', right: '10mm' } });
  console.log(`public/guide/${id}.pdf`);
}
await browser.close();
