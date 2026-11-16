export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(600);
  await page.waitForTimeout(600); await page.evaluate(() => { G.stats.wonders = 2; }); // lift the outer-land gate so the old plot-buying steps still reach every plot
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) update(.05); }, sec);
  const log = async (l, f) => console.log(l, JSON.stringify(await ev(f)));
  await ev(() => { for (const k in ITEMS) G.inv[k] = 200; G.glow = 1e6; G.p.sp = 20; UI.dirty = true; });
  await page.keyboard.press('b'); await page.waitForTimeout(300); await shot('10-build');
  await page.keyboard.press('k'); await page.waitForTimeout(300); await shot('11-skills');
  await ev(() => { for (const b of SKILLS) for (const s of b.s) learn(s[0]); });
  await page.keyboard.press('i'); await page.waitForTimeout(300); await shot('12-bag');
  await page.keyboard.press('Escape');
  await ev(() => { let x = 40; for (const k of ['workbench', 'kiln', 'garden', 'lamp', 'market', 'wispnest', 'delver']) { place(k, x, 44); x++; } for (let i = 40; i < 47; i++) place('path', i, 45);
    for (const b of G.builds) { const d = BUILD[b.k]; if (d.recipes) for (const r of d.recipes) queue(b, r, 3); } upgrade('pick'); upgrade('pick'); upgrade('blade'); });
  await log('builds', () => G.builds.map(b => b.k + ':' + b.q.length));
  await step(30); await page.waitForTimeout(300); await shot('13-base');
  await ev(() => { UI.open('building', G.builds.find(b => b.k === 'workbench')); }); await page.waitForTimeout(300); await shot('14-workbench'); await page.keyboard.press('Escape');
  await log('after30', () => ({ q: G.builds.map(b => b.q.length), st: Object.keys(G.stats).filter(k => k[0] === 'c').map(k => k + G.stats[k]) }));
  // buy every plot
  await ev(() => { let n = 0; while (n++ < 60) { const p = G.plots.find(p => canKindle(p)); if (!p) break; buyPlot(p); } });
  await log('plots', () => ({ owned: G.plots.filter(p => p.owned).length, ents: G.over.ents.length, cost: plotCost(), feats: G.plots.filter(p => p.feat).map(p => p.i + p.feat.k + (p.feat.type || '') + p.feat.tier) }));
  await step(120);
  await log('after120', () => ({ ents: G.over.ents.length, mobs: G.over.ents.filter(e => e.t === 'mob').map(e => e.k).join(), hp: G.p.hp, nodes: G.plots.map(p => p.n).join() }));
  const tp = async (px, py, name, extra) => { await ev(([px, py]) => { G.p.x = (px * 12 + 6) * 16; G.p.y = (py * 12 + 11) * 16; G.p.inv = 99; }, [px, py]); await page.waitForTimeout(400); await shot(name); };
  await tp(3, 0, '20-frost'); await tp(6, 3, '21-dunes'); await tp(3, 6, '22-mire'); await tp(0, 3, '23-ember');
  // night at home
  await ev(() => { G.tod = .8; G.p.x = 42 * 16; G.p.y = 46 * 16; }); await page.waitForTimeout(400); await shot('24-night');
  // shrines
  for (const ty of ['H']) {
    const pl = await ev((ty) => { const p = G.plots.find(p => p.feat && p.feat.type === ty); G.p.x = (p.px * 12 + 6) * 16 + 8; G.p.y = (p.py * 12 + 9) * 16; G.tod = .3; return p.i; }, ty);
    await page.waitForTimeout(400); await shot('30-shrine' + ty);
    await ev(([pl, ty]) => {
      const p = G.plots[pl], f = p.feat; if (ty === 'H') { breakNode(G.over, G.over.ents.find(e => e.k === 'secret' && e.plot === pl)); return; }
      if (ty === 'L') { const n = f.n; for (let mask = 0; mask < (1 << (n * n)) && !p.solved; mask++) { const g = f.grid.map(o => o.lit); for (let i = 0; i < n * n; i++) if (mask >> i & 1) for (const o of f.grid) if (Math.abs(o.gi - f.grid[i].gi) + Math.abs(o.gj - f.grid[i].gj) <= 1) g[f.grid.indexOf(o)] = !g[f.grid.indexOf(o)]; if (g.every(v => v)) { for (let i = 0; i < n * n; i++) if (mask >> i & 1) strike(f.grid[i]); } } }
      if (ty === 'S') { strike(f.ents[0]); for (let i = 0; i < 200; i++) update(.05); for (const c of f.seq.slice()) strike(f.ents[c]); }
      if (ty === 'P') { for (let n = 1; n <= f.n; n++) strike(f.ents.find(e => e.num === n)); }
      const c = f.ents.find(e => e.t === 'chest'); if (c) openChest(G.over, c);
    }, [pl, ty]);
    await log('shrine' + ty, () => ({ puzzles: G.stats.puzzles, sp: G.p.sp }));
  }
  await page.waitForTimeout(300); await shot('31-solved');
  // dungeons
  for (const t of [1, 2, 3]) {
    await ev((t) => enterDungeon(t), t); await page.waitForTimeout(500); await shot('40-dun' + t);
    await step(5);
    await ev(() => { const b = G.dun.boss; G.p.x = b.x - 30; G.p.y = b.y + 20; G.p.inv = 99; }); await step(4); await page.waitForTimeout(300); await shot('41-boss' + t);
    await ev(() => { const b = G.dun.boss; b.shield = false; hitMob(G.dun, b, 9999); const c = G.dun.ents.find(e => e.t === 'chest' && e.src === 'boss'); openChest(G.dun, c); });
    await step(2); await ev(() => leaveDungeon());
  }
  await log('relics', () => ({ r: G.p.relics, d: [G.stats.d1, G.stats.d2, G.stats.d3], quest: G.quest, lvl: G.p.lvl }));
  // save / load round trip + offline
  await ev(() => { save(); const d = loadSave(); newGame(d.seed, d); offlineProgress(7200); });
  await page.waitForTimeout(400); await shot('50-away');
  await log('loaded', () => ({ owned: G.plots.filter(p => p.owned).length, builds: G.builds.length, ents: G.over.ents.length, wood: G.inv.wood }));
  await page.keyboard.press('Escape');
  // auto mode long run
  await ev(() => { G.auto = true; G.idleT = 9; G.p.inv = 0; G.p.x = 42 * 16; G.p.y = 46 * 16; for (const k in G.inv) G.inv[k] = 0; });
  await step(300);
  await log('auto300', () => ({ inv: G.inv, hp: G.p.hp, pos: [G.p.x | 0, G.p.y | 0], lvl: G.p.lvl }));
  await page.waitForTimeout(300); await shot('51-auto');
};
