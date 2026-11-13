import fs from 'fs';
export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(500); await shot('80-reveal'); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f) => console.log(l, JSON.stringify(await ev(f)));
  // hover a plot with the mouse, then buy it and capture mid-reveal
  await ev(() => { G.glow = 500; G.p.x = 47 * 16; G.p.y = 42 * 16; }); await page.waitForTimeout(500);
  const pos = await ev(() => { const pl = G.plots[25]; return { x: (pl.cx * 16 - G.ox) * SCALE, y: (pl.cy * 16 - G.oy) * SCALE }; });
  await page.mouse.move(pos.x, pos.y); await page.waitForTimeout(300); await shot('86-hover');
  await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(550); await shot('87-midreveal');
  await ev(() => { G.glow = 1e7; let n = 0; while (n++ < 60) { const p = G.plots.find(p => canKindle(p)); if (!p) break; buyPlot(p); } }); await step(3);
  await log('plots', () => ({ cnt: G.plots.map(p => p.cnt).join(), reach: (() => { const m = G.over, W = WORLD, seen = new Uint8Array(W * W), q = [42 * W + 44]; seen[q[0]] = 1; for (let h = 0; h < q.length; h++) { const c = q[h]; for (const d of [1, -1, W, -W]) { const n = c + d; if (n < 0 || n >= W * W || seen[n]) continue; const t = m.tiles[n]; if (t === T_WATER) continue; seen[n] = 1; q.push(n); } } const un = []; for (const p of G.plots) if (p.feat) { const i = (p.py * 12 + 7) * W + p.px * 12 + 6; if (!seen[i] && !seen[i + W] ) un.push(p.i + p.feat.k); } return un; })() }));
  const b64 = await ev(() => { G.p.x = 42 * 16; G.p.y = 42 * 16 + 8; SCALE = 1; VW = 1344; VH = 1344; C.width = LC.width = VW; C.height = LC.height = VH; X.imageSmoothingEnabled = false; G.cam.x = 0; G.cam.y = 0; G.tod = .3; render(1); const d = C.toDataURL().split(',')[1]; resize(); return d; });
  fs.writeFileSync('test/81-overview.png', Buffer.from(b64, 'base64'));
  await ev(() => { const m = G.over; for (let i = 0; i < m.tiles.length; i++) if (m.tiles[i] === T_ICE && m.tiles[i + 1] === T_ICE && m.tiles[i + WORLD] === T_ICE) { G.p.x = (i % WORLD) * 16 + 8; G.p.y = Math.floor(i / WORLD) * 16 + 10; break; } G.p.inv = 99; });
  await page.waitForTimeout(400); await shot('88-ice');
};
