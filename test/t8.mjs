export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f) => console.log(l, JSON.stringify(await ev(f)));
  await ev(() => { G.glow = 1e7; let n = 0; while (n++ < 60) { const p = G.plots.find(p => canKindle(p)); if (!p) break; buyPlot(p); } G.p.gear.pick = 2; G.p.gear.blade = 3; }); await step(3);
  await log('doors', () => G.plots.filter(p => p.feat && p.feat.k === 'dungeon').map(p => (p.feat.kind || 'story' + p.feat.tier) + '@' + p.px + ',' + p.py));
  // overworld door + label
  await ev(() => { const e = G.over.ents.find(e => e.t === 'portal' && e.kind === 'mine'); G.p.x = e.x; G.p.y = e.y + 14; G.p.inv = 99; }); await page.waitForTimeout(500); await shot('90-door');
  for (const k of ['mine', 'arena', 'vault', 'maze', 'temple', 'well']) {
    await ev((k) => { if (G.dun) leaveDungeon(); G.stats['cd_' + k] = 0; enterKind(k); G.p.inv = 99; }, k);
    await page.waitForTimeout(400); await step(k === 'arena' ? 5 : 1); await page.waitForTimeout(400); await shot('91-' + k);
    await log(k, () => ({ w: G.dun.w, ents: G.dun.ents.length, mobs: G.dun.ents.filter(e => e.t === 'mob').length, chests: G.dun.ents.filter(e => e.t === 'chest').length, name: G.dun.name }));
  }
  // arena: clear 6 waves
  await ev(() => { leaveDungeon(); G.stats.cd_arena = 0; enterKind('arena'); G.p.inv = 9999; });
  for (let w = 0; w < 6; w++) { await step(5); await ev(() => { for (const e of G.dun.ents.slice()) if (e.t === 'mob' && !e.dead) hitMob(G.dun, e, 9999); }); await step(1); }
  await log('arena', () => ({ wave: G.dun.wave, pit: G.stats.pit, dk: G.stats.dk_arena }));
  // vault: spikes hurt, final chest clears
  await ev(() => { leaveDungeon(); G.stats.cd_vault = 0; enterKind('vault'); G.p.inv = 0; G.p.hp = 5; const m = G.dun; for (let i = 0; i < m.tiles.length; i++) if (m.tiles[i] === T_SPIKE) { G.p.x = (i % m.w) * 16 + 8; G.p.y = Math.floor(i / m.w) * 16 + 10; break; } });
  await step(4); await log('spiked', () => ({ hp: G.p.hp, inDun: !!G.dun }));
  await ev(() => { if (!G.dun) { G.stats.cd_vault = 0; enterKind('vault'); } G.p.inv = 9999; hitMob(G.dun, G.dun.boss, 1e9); const c = G.dun.ents.find(e => e.final); G.p.x = c.x; G.p.y = c.y + 14; openChest(G.dun, c); }); await step(1); await page.waitForTimeout(300); await shot('92-vault-end');
  await log('vault', () => ({ dk: G.stats.dk_vault, exits: G.dun.ents.filter(e => e.t === 'portal').length }));
  // temple: real keyboard push on room 0 block
  await ev(() => { leaveDungeon(); G.stats.cd_temple = 0; enterKind('temple'); const b = G.dun.ents.find(e => e.t === 'block' && e.room === 0 && e.tx === 7); G.p.x = b.x - 14; G.p.y = b.y - 4; G._b = b; });
  const bx0 = await ev(() => G._b.tx); await page.keyboard.down('d'); await page.waitForTimeout(1500); await page.keyboard.up('d');
  await log('push', () => ({ from: 7, to: G._b.tx, room: G._b.room })); console.log('bx0', bx0);
  await ev(() => { const m = G.dun; for (let r = 0; r < 3; r++) { const pl = []; for (let i = 0; i < m.plate.length; i++) if (m.plate[i] === r + 1) pl.push(i); const bs = m.ents.filter(e => e.t === 'block' && e.room === r); bs.forEach(b => m.occ[b.ty * m.w + b.tx] = null); pl.forEach((i, n) => { const b = bs[n]; b.tx = i % m.w; b.ty = (i / m.w) | 0; b.x = b.tx * 16 + 8; b.y = b.ty * 16 + 14; m.occ[i] = b; }); } });
  await step(1); await page.waitForTimeout(300); await shot('93-temple-open');
  await log('temple', () => ({ open: G.dun.open, gates: G.dun.ents.filter(e => e.t === 'gate').length }));
  // well: descend 6 floors
  await ev(() => { leaveDungeon(); enterKind('well'); G.p.inv = 9999; });
  for (let d = 0; d < 6; d++) { await ev(() => { for (const e of G.dun.ents.slice()) if (e.t === 'mob' && !e.dead) hitMob(G.dun, e, 99999); }); await step(1); if (d === 4) { await page.waitForTimeout(300); await shot('94-well-boss'); } await ev(() => { const s = G.dun.ents.find(e => e.down); if (s) nextFloor(); else console.error('no stairs depth ' + G.dun.depth); }); await step(1); }
  await log('well', () => ({ depth: G.dun.depth, best: G.stats.well, dk: dkCleared() }));
  await ev(() => leaveDungeon()); await step(2);
  // mine timeout
  await ev(() => { G.stats.cd_mine = 0; enterKind('mine'); G.auto = true; G.idleT = 9; G.p.inv = 0; }); await step(85);
  await log('mine', () => ({ inDun: !!G.dun, cd: cdLeft('mine'), dk: G.stats.dk_mine, inv: Object.keys(G.inv).filter(k => G.inv[k] > 0).map(k => k + G.inv[k]).join() }));
  await ev(() => { save(); const d = loadSave(); newGame(d.seed, d); }); await step(3); await log('reload', () => ({ ok: G.plots.filter(p => p.owned).length }));
};
