// Screenshots of the public pages for review (used by .github/workflows/site-preview.yml).
// Expects the built site on http://localhost:8080 (node dist/server.js). Writes shots/*.png and shots/console.txt.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.BASE || 'http://localhost:8080';
const PAGES = (process.env.PAGES || '/').split(',');
const SIZES = [
  ['desktop', { width: 1440, height: 900 }],
  ['phone', { width: 390, height: 844 }],
];
mkdirSync('shots', { recursive: true });
const log = [];
const browser = await chromium.launch();

for (const lang of ['en', 'ta']) {
  for (const [name, viewport] of SIZES) {
    if (lang === 'ta' && name === 'desktop') continue;
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    if (lang !== 'en') await ctx.addInitScript((l) => localStorage.setItem('appLanguage', l), lang);
    const page = await ctx.newPage();
    page.on('console', (m) => m.type() === 'error' && log.push(`[${lang} ${name}] console: ${m.text()}`));
    page.on('pageerror', (e) => log.push(`[${lang} ${name}] pageerror: ${e.message}`));
    for (const path of PAGES) {
      const slug = path === '/' ? 'home' : path.replace(/^\//, '').replace(/[/?=&]/g, '_');
      const t0 = Date.now();
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      log.push(`[${lang} ${name}] ${path} loaded in ${Date.now() - t0} ms, title: ${await page.title()}`);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `shots/${slug}-${name}-${lang}-top.jpg`, type: 'jpeg', quality: 72 });
      await page.evaluate(() => document.querySelectorAll('.reveal, .steps').forEach((e) => e.classList.add('in-view')));
      await page.waitForTimeout(1000);
      await page.screenshot({ path: `shots/${slug}-${name}-${lang}-full.jpg`, type: 'jpeg', quality: 72, fullPage: true });
    }
    await ctx.close();
  }
}
// The Try Demo menu and the chat, on desktop.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.locator('.site-header .btn-gold').first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'shots/menu-demo.jpg', type: 'jpeg', quality: 72 });
  await page.keyboard.press('Escape');
  await page.locator('.ask-btn').click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'shots/chat.jpg', type: 'jpeg', quality: 72 });
  await ctx.close();
}
await browser.close();
writeFileSync('shots/console.txt', log.join('\n') + '\n');
console.log(log.join('\n'));
