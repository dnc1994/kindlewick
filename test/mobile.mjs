// Phone playtest: node test/mobile.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errs = [];
for (const [name, vp] of [['portrait', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]]) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage(); page.on('pageerror', e => errs.push(name + ' PAGEERROR ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(name + ' ' + m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem('kindlewick_help_seen', '1'); } catch (e) { } }); await page.goto('file://' + root + '/dist/index.html'); await page.waitForTimeout(400);
  await page.screenshot({ path: `${root}/test/m-${name}-title.png` });
  await page.tap('#tnew'); await page.waitForTimeout(2200);
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
  const cx = vp.width / 2, cy = vp.height / 2;
  const p0 = await page.evaluate(() => [G.p.x, G.p.y]);
  await touch('touchStart', [[cx - 80, cy + 80]]); for (let i = 1; i <= 6; i++) await touch('touchMove', [[cx - 80 + i * 8, cy + 80]]);
  await page.waitForTimeout(900); await page.screenshot({ path: `${root}/test/m-${name}-play.png` });
  await touch('touchEnd', []);
  const p1 = await page.evaluate(() => [G.p.x, G.p.y, document.body.classList.contains('touch'), INP.jx]);
  console.log(name, 'joystick moved x by', (p1[0] - p0[0]).toFixed(0), 'touch class', p1[2], 'released jx', p1[3]);
  // hold Act next to a tree while dragging
  await page.evaluate(() => { const t = G.over.ents.find(e => e.k === 'tree'); G.p.x = t.x; G.p.y = t.y + 12; });
  const a = await page.$eval('#tact', el => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await touch('touchStart', [a]); await page.waitForTimeout(3500); await touch('touchEnd', []); await page.waitForTimeout(1200);
  console.log(name, 'act button wood', await page.evaluate(() => [G.inv.wood, INP.down]));
  // tap a tree to hit it once; tap fog twice to kindle
  await page.evaluate(() => { G.glow = 500; G.p.x = 47 * 16; G.p.y = 42 * 16; }); await page.waitForTimeout(500);
  const fog = await page.evaluate(() => { const pl = G.plots[25]; return [(pl.cx * 16 - G.ox) * SCALE, (pl.cy * 16 - G.oy) * SCALE]; });
  const fx = Math.min(vp.width - 20, Math.max(20, fog[0])), fy = Math.min(vp.height - 200, Math.max(120, fog[1]));
  const before = await page.evaluate(() => G.stats.plots);
  await page.touchscreen.tap(fx, fy); await page.waitForTimeout(300); await page.screenshot({ path: `${root}/test/m-${name}-armed.png` }); await page.touchscreen.tap(fx, fy); await page.waitForTimeout(600);
  console.log(name, 'kindle by double tap', before, '->', await page.evaluate(() => G.stats.plots), 'tapped plot', await page.evaluate(([x, y]) => { const p = plotAt(Math.floor((G.ox + x / SCALE) / 16), Math.floor((G.oy + y / SCALE) / 16)); return p && p.i; }, [fx, fy]));
  // panels
  await page.tap('[data-act="open:build"]'); await page.waitForTimeout(300); await page.screenshot({ path: `${root}/test/m-${name}-build.png` });
  await page.tap('[data-act="close"]'); await page.tap('[data-act="open:skills"]'); await page.waitForTimeout(300); await page.screenshot({ path: `${root}/test/m-${name}-skills.png` }); await page.tap('[data-act="close"]');
  const d0 = await page.evaluate(() => G.p.x); await page.tap('#tdash'); await page.waitForTimeout(400); console.log(name, 'dash moved', (await page.evaluate(() => G.p.x) - d0).toFixed(0), 'scale', await page.evaluate(() => [SCALE, VW, VH]));
  await ctx.close();
}
console.log(errs.length ? [...new Set(errs)].join('\n') : 'no page errors');
await browser.close();
