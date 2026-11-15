export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f, a) => console.log(l, JSON.stringify(await ev(f, a)));
  await ev(() => { for (const k in ITEMS) G.inv[k] = 300; G.glow = 1e6; G.p.inv = 9999; G.p.gear.pick = 3; window.reach = (m, lockedToo) => { const W = m.w, seen = new Uint8Array(W * m.h), s = Math.floor(m.spawn.y / 16) * W + Math.floor(m.spawn.x / 16), q = [s]; seen[s] = 1; for (let h = 0; h < q.length; h++) for (const d of [1, -1, W, -W]) { const n = q[h] + d, o = m.occ[n]; if (!seen[n] && m.tiles[n] === 2 && (lockedToo || !(o && (o.t === 'gate' || o.k === 'rubble')))) { seen[n] = 1; q.push(n); } } return seen; }; });
  for (const k of ['mine', 'vault', 'maze', 'temple']) {
    await log(k, (k) => { const out = { bad: 0, stuck: 0 }; for (let s = 0; s < 25; s++) { G.seed = 1000 + s * 7; delete G.stats['rs2_' + k]; G.umined = null; const m = makeDun(k, 0), W = m.w, R = m.rooms;
      const blockT = o => o && (o.t === 'gate' || o.k === 'rubble'), near = (seen, e) => [1, -1, W, -W].some(d => seen[e.ty * W + e.tx + d]);
      let keys = 0; const got = new Set();
      for (let it = 0; it < 40; it++) { const seen = new Uint8Array(W * m.h), st0 = Math.floor(m.spawn.y / 16) * W + Math.floor(m.spawn.x / 16), q = [st0]; seen[st0] = 1; for (let h = 0; h < q.length; h++) for (const d of [1, -1, W, -W]) { const n = q[h] + d; if (!seen[n] && m.tiles[n] === 2 && !blockT(m.occ[n])) { seen[n] = 1; q.push(n); } }
        let ch = false; const open = (D, lock) => { for (const g of m.ents) if (g.t === 'gate' && g.door === D && !g.dead && (!lock || g.lock === lock)) { kill(m, g); ch = true; } };
        for (const e of m.ents) { if (e.dead || got.has(e)) continue; const nr = e.tx !== undefined && near(seen, e);
          if (e.t === 'chest' && e.src === 'key' && nr) { got.add(e); keys++; ch = true; } else if (e.k === 'secret' && nr) { got.add(e); keys++; ch = true; } else if (e.k === 'rubble' && nr) { kill(m, e); ch = true; }
          else if (e.kind === 'sw' && nr) { got.add(e); for (const D of m.doors) if (D.sw === e.col && !D.inv) open(D, 'sw'); ch = true; } else if (e.kind === 'timer' && nr) { got.add(e); open(e.door, 'timer'); }
          else if (e.t === 'gate' && e.lock === 'key' && nr && keys > 0) { keys--; open(e.door, 'key'); } }
        for (const r of R) if (r.role === 'blocks' && r.pd && seen[r.my * W + r.mx]) open(r.pd, 'plate');
        for (const D of m.doors) { if (D.lock === 'lode' && D.lodeN.length && D.lodeN.every(n => near(seen, n))) open(D, 'lode'); if (D.lock === 'beacon' && D.bcR.every(r => m.ents.some(e => e.kind === 'beacon' && e.room === r.i && near(seen, e)))) open(D, 'beacon'); }
        if (!ch) { if (!Object.values(m.wingOf).every(w => seen[(w.seal.my + 1) * W + w.seal.mx])) out.stuck++; if (!m.setR || !seen[(m.setR.my + 2) * W + m.setR.mx - 2]) out.noset = (out.noset || 0) + 1; break; } }
      const w = Object.values(m.wingOf); if (w.some(x => x.rooms.length < 5)) out.short = (out.short || 0) + 1; if (s === 0) { out.rooms = R.length; out.wings = w.map(x => x.type).join(' '); out.mobs = m.ents.filter(e => e.t === 'mob').length; } } return out; }, k);
  }
  // determinism + a full playthrough of one realm by script
  await log('same', () => { G.seed = 4242; delete G.stats.rs2_maze; G.umined = null; const a = makeDun('maze', 0), b = makeDun('maze', 0); return a.rooms.map(r => r.cx + ',' + r.cy + r.role).join('|') === b.rooms.map(r => r.cx + ',' + r.cy + r.role).join('|'); });
  await ev(() => { enterKind('maze'); }); await step(1); await page.waitForTimeout(300); await shot('d0-hub');
  await log('play', () => { const m = G.dun, S = rs('maze'), r = {}, go = (x, y, n = 6) => { G.p.x = x * 16 + 8; G.p.y = y * 16 + 10; for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }, killRoom = i => { for (const e of m.ents) if (e.t === 'mob' && !e.dead && e.room === i) hitMob(m, e, 1e6); };
    r.sealGate = m.ents.filter(e => e.t === 'gate' && e.lock === 'seal').length;
    for (const dir of ['s', 'w', 'e']) { const w = m.wingOf[dir];
      for (const c of m.ents) if (c.t === 'chest' && c.src === 'key') openChest(m, c);
      for (const l of m.ents.filter(e => e.kind === 'sw')) if (!S.sw[l.col]) strike(l); for (const b of m.ents.filter(e => e.kind === 'beacon')) { killRoom(b.room); strike(b); }
      for (const rm of w.rooms) { go(rm.mx, rm.my, 8); killRoom(rm.i); go(rm.mx, rm.my, 8); }
      for (const g of m.ents.filter(e => e.t === 'gate' && e.lock === 'key' && !e.dead)) unlockGate(g);
      const s = m.ents.find(e => e.kind === 'seal' && e.dir === dir); strike(s); r[dir + 'guard'] = !S.seal[dir]; killRoom(s.room); strike(s); }
    go(m.hub.mx, m.hub.my, 10); r.seals = Object.keys(S.seal).length; r.sealGate2 = m.ents.filter(e => e.t === 'gate' && e.lock === 'seal' && !e.dead).length; r.ways = m.ents.filter(e => e.warp).length; r.seen = Object.keys(S.seen).length; r.bc = Object.keys(S.bc).length; strike(m.ents.find(e => e.kind === 'res')); strike(m.ents.find(e => e.kind === 'res')); G.inv.crest = 50; strike(m.ents.find(e => e.kind === 'res')); r.relic = G.stats.rl_maze; r.crit = tk('crit'); const sr = m.setR; go(sr.mx, sr.my, 8); for (let w = 0; w < 5; w++) { killRoom(sr.i); go(sr.mx, sr.my, 8); } r.set = S.set; r.open = Object.keys(S.open).length;
    const wy = m.ents.find(e => e.warp && e.wn !== 'the hub'); usePortal(wy); r.warped = Math.hypot(G.p.x - m.hub.mx * 16, G.p.y - m.hub.my * 16) > 100; return r; });
  await step(.5); await shot('d1-seal');
  await log('persist', () => { leaveDungeon(); save(); enterKind('maze'); const m = G.dun; return { ways: m.ents.filter(e => e.warp).length, sealGate: m.ents.filter(e => e.t === 'gate' && e.lock === 'seal').length, keyGates: m.ents.filter(e => e.t === 'gate' && e.lock === 'key').length, keys: m.keys, openChests: m.ents.filter(e => e.t === 'chest' && e.open).length }; });
  await log('boss', () => { const m = G.dun, b = m.boss; G.p.x = b.x; G.p.y = b.y + 40; for (let i = 0; i < 40; i++) { G.freeze = 0; update(.05); } const d0 = tk('dmg'); hitMob(m, b, 1e6); for (let i = 0; i < 10; i++) { G.freeze = 0; update(.05); } openChest(m, m.ents.find(e => e.final)); return { dk: G.stats.dk_maze, boon: tk('dmg') - d0, boss: rs('maze').boss }; });
  await step(1); await shot('d2-bosshall');
  await ev(() => { leaveDungeon(); enterKind('mine'); const m = G.dun, w = m.wingOf.s; G.p.x = w.rooms[0].mx * 16 + 8; G.p.y = w.rooms[0].my * 16 + 10; }); await step(1); await page.waitForTimeout(200); await shot('d3-mine');
  await ev(() => { leaveDungeon(); enterKind('temple'); const m = G.dun, r = m.rooms.find(r => r.role === 'watch'); G.p.x = r.mx * 16 + 8; G.p.y = (r.my + 1) * 16 + 10; }); await step(1); await shot('d4-temple');
  await ev(() => { leaveDungeon(); enterKind('vault'); const m = G.dun, r = m.setR; G.p.x = r.mx * 16 + 8; G.p.y = (r.my + 1) * 16 + 10; }); await step(1); await shot('d5-vault');
  await log('timed', () => { const m = G.dun, S = rs('vault'), t = m.ents.find(e => e.kind === 'timer'), D = t.door, r = {}; strike(t); r.open = !m.ents.some(g => g.t === 'gate' && g.door === D && !g.dead); for (let i = 0; i < 200; i++) { G.freeze = 0; update(.05); } r.reshut = m.ents.some(g => g.t === 'gate' && g.door === D && !g.dead); strike(t); G.p.x = D.b.mx * 16 + 8; G.p.y = D.b.my * 16 + 10; for (let i = 0; i < 20; i++) { G.freeze = 0; update(.05); } r.kept = !!S.open[D.id]; return r; });
  await log('cut', () => ({ arena: G.plots.filter(p => p.feat && (p.feat.kind === 'arena' || p.feat.kind === 'well')).length, feats: FEATS.length }));
  console.log('ERRORS', JSON.stringify(errs));
};
