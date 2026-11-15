import fs from 'fs';
export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(450); await shot('80-reveal'); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f) => console.log(l, JSON.stringify(await ev(f)));
  await ev(() => { G.glow = 1e7; let n = 0; while (n++ < 60) { const p = G.plots.find(p => canKindle(p)); if (!p) break; buyPlot(p); } for (const k in ITEMS) G.inv[k] = 500; });
  await step(3);
  await log('wonders', () => G.plots.filter(p => p.feat && p.feat.k === 'wonder').map(p => p.feat.id + '@' + p.px + ',' + p.py + ' ' + p.biome));
  await log('tiles', () => { const c = {}; for (const t of G.over.tiles) c[t] = (c[t] || 0) + 1; return c; });
  // whole-map overview at 1x
  const b64 = await ev(() => { const oS = [SCALE, VW, VH]; G.p.x = 42 * 16; G.p.y = 42 * 16 + 8; SCALE = 1; VW = 1344; VH = 1344; C.width = LC.width = VW; C.height = LC.height = VH; X.imageSmoothingEnabled = false; G.cam.x = 0; G.cam.y = 0; G.tod = .3; render(1); const d = C.toDataURL().split(',')[1]; resize(); return d; });
  fs.writeFileSync('test/81-overview.png', Buffer.from(b64, 'base64'));
  const tpW = async (id, name) => { await ev((id) => { const e = G.wond[id]; G.p.x = e.x; G.p.y = e.y + 20; G.p.inv = 99; G.tod = .3; }, id); await page.waitForTimeout(500); await shot(name); };
  for (const id of ['elder', 'spire', 'colossus', 'forge', 'lily']) await tpW(id, '82-' + id);
  await ev(() => { for (const id in G.wond) finishWake(G.wond[id]); }); await step(3);
  for (const id of ['elder', 'spire', 'colossus', 'forge', 'lily']) await tpW(id, '83-' + id + '-awake');
  await ev(() => { G.tod = .8; }); await page.waitForTimeout(400); await shot('84-night-aurora');
  await ev(() => { UI.open('wonder', G.wond.lily); }); await page.waitForTimeout(300); await shot('85-panel'); await page.keyboard.press('Escape');
  await log('walk', () => ({ w: st('wonders'), lavaWalk: walkWater({ biome: 'ember' }) }));
  await ev(() => { save(); const d = loadSave(); newGame(d.seed, d); }); await step(5);
  await log('reload', () => ({ owned: G.plots.filter(p => p.owned).length, w: st('wonders'), crit: (G.crit || []).length }));
  await ev(() => { G.auto = true; G.idleT = 9; G.p.inv = 0; G.p.x = 42 * 16; G.p.y = 46 * 16; G.tod = .2; }); await step(200);
  await log('soak', () => ({ lvl: G.p.lvl, pos: [G.p.x | 0, G.p.y | 0], wood: G.inv.wood }));
};
