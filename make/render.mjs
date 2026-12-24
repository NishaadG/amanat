// Draws the claim files as A4 page pictures: node render.mjs [case ids]. Pages go to ../cases/raw/<id>/NN-paper.png
import { withBrowser } from '../../../sim-studio/scripts/browser.js';
import { cases } from './cases.mjs';
import fs from 'node:fs';
const want = process.argv.slice(2), css = fs.readFileSync(new URL('papers.css', import.meta.url), 'utf8'), js = fs.readFileSync(new URL('papers.js', import.meta.url), 'utf8');
await withBrowser(async (page) => {
  const ctx = await page.context().browser().newContext({ deviceScaleFactor: 1.6, viewport: { width: 794, height: 1123 } }), p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERROR', String(e)));
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><body></body>`); await p.addScriptTag({ content: js });
  for (const c of cases.filter((x) => !want.length || want.includes(x.id))) {
    const out = `../cases/raw/${c.id}`; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
    const r = await p.evaluate((x) => window.drawCase(x), c); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    const names = c.papers.flatMap((k) => (k === 'claim' ? ['claim1', 'claim2'] : [k])); let i = 0;
    for (const s of await p.locator('.page').all()) { await s.screenshot({ path: `${out}/${String(i + 1).padStart(2, '0')}-${names[i]}.png` }); i++; }
    console.log(c.id, r.pages, 'pages', r.over.length ? `TOO FULL ${JSON.stringify(r.over)}` : 'ok');
  }
});
