export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(600);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { if (G.freeze > 0) G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f) => console.log(l, JSON.stringify(await ev(f)));
  // real-time chopping to see juice + blaze
  await ev(() => { const t = G.over.ents.find(e => e.k === 'tree'); G.p.x = t.x; G.p.y = t.y + 12; t.gild = true; });
  await page.keyboard.down(' '); await page.waitForTimeout(450); await shot('70-swing'); await page.waitForTimeout(2500); await page.keyboard.up(' ');
  await log('chop', () => ({ blaze: G.blaze, wood: G.inv.wood, gilds: G.stats.gilds, crits: G.stats.crits }));
  // dash
  const x0 = await ev(() => G.p.x); await page.keyboard.down('d'); await page.keyboard.press('Shift'); await page.waitForTimeout(250); await page.keyboard.up('d');
  await log('dash', () => ({ dx: G.p.x }) ); console.log('x0', x0);
  // blaze
  await ev(() => { addBlaze(200); }); await page.waitForTimeout(500); await shot('71-blaze');
  await log('blaze', () => ({ t: G.blazeT, b: G.stats.blazes }));
  // star + glint + elite
  await ev(() => { G.starT = 0; G.glintT = 0; }); await page.waitForTimeout(1200); await shot('72-star');
  await step(4); await page.waitForTimeout(300);
  await log('events', () => ({ star: G.over.ents.filter(e => e.k === 'star').length, glint: G.over.ents.filter(e => e.k === 'glint').length }));
  await ev(() => { const g = G.over.ents.find(e => e.k === 'glint'); const s = G.over.ents.find(e => e.k === 'star'); G.p.x = s.x; G.p.y = s.y + 12; const m = spawnMob(G.over, 'gloomling', G.p.x + 40, G.p.y, {}); m.elite = true; m.hp *= 4; if (g) { g.x = G.p.x - 30; g.y = G.p.y; } });
  await page.waitForTimeout(400); await shot('73-elite');
  await ev(() => { for (const e of G.over.ents.slice()) if (e.t === 'mob' && (e.elite || e.k === 'glint')) hitMob(G.over, e, 999); const s = G.over.ents.find(e => e.k === 'star'); breakNode(G.over, s); });
  await step(3);
  await log('loot', () => ({ glow: G.glow, st: ['glints', 'elites', 'stars', 'kills'].map(k => k + ':' + G.stats[k]) }));
  // fishing: buy plots until water, teleport next to water
  await ev(() => { G.glow = 1e6; let n = 0; while (n++ < 12) { const p = G.plots.find(p => canKindle(p)); if (!p) break; buyPlot(p); } G.glow = 0;
    const m = G.over; for (let ty = 0; ty < WORLD; ty++) for (let tx = 1; tx < WORLD; tx++) if (m.tiles[ty * WORLD + tx] === T_WATER && plotAt(tx, ty).owned && !solid(m, tx - 1, ty)) { G.p.x = (tx - 1) * 16 + 8; G.p.y = ty * 16 + 10; G.p.face = 1; INP.mouseT = -9; return; } });
  await page.waitForTimeout(400);
  await log('water', () => ({ tg: G.p.target && G.p.target.t }));
  await page.keyboard.press(' '); await page.waitForTimeout(300); await shot('74-fish');
  for (let i = 0; i < 60; i++) { const s = await ev(() => G.fish ? G.fish.st : -1); if (s === 1) { await page.keyboard.press(' '); break; } if (s === -1) break; await page.waitForTimeout(100); }
  await page.waitForTimeout(300);
  await log('fish', () => ({ fish: G.stats.fish, inv: G.inv }));
  await step(60);
  await page.keyboard.press('h'); await page.waitForTimeout(300); await ev(() => { $('pbody').scrollTop = 99999; }); await page.waitForTimeout(200); await shot('75-feats');
  await log('feats', () => Object.keys(G.stats).filter(k => k.startsWith('f_')));
  // long auto soak with everything on
  await page.keyboard.press('Escape');
  await ev(() => { G.auto = true; G.idleT = 9; });
  await step(400);
  await log('soak', () => ({ lvl: G.p.lvl, hp: G.p.hp, glow: G.glow, blazes: G.stats.blazes, digs: G.stats.digs, gilds: G.stats.gilds, stars: G.over.ents.filter(e => e.k === 'star').length, mobs: G.over.ents.filter(e => e.t === 'mob').map(e => e.k + (e.elite ? '*' : '')).join() }));
};
