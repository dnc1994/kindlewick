export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f, a) => console.log(l, JSON.stringify(await ev(f, a)));
  await ev(() => { G.glow = 1e6; G.p.inv = 9999; G.p.gear.pick = 1; G.inv.torch = 20; window.run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }; });
  // ----- the Deep -----
  await log('deep gen', () => { enterKind('mine'); const m = G.dun, c = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < m.dkind.length; i++) if (m.tiles[i] === 3) c[m.dkind[i]]++; return { kinds: c, floor: m.tiles.filter(t => t === 2).length, lode: m.lode.length, mobs: m.ents.filter(e => e.t === 'mob').length, boss: m.boss && m.boss.k }; });
  await step(1); await shot('e0-camp');
  await log('dig by keys', () => { const m = G.dun, p = G.p, f0 = m.tiles.filter(t => t === 2).length, y0 = p.y; INP.k.s = 1; INP.k[' '] = 1; run(400); INP.k.s = 0; INP.k[' '] = 0; return { dug: m.tiles.filter(t => t === 2).length - f0, movedDown: Math.round((p.y - y0) / 16), saved: rs('mine').dugT.length, inv: Object.keys(G.inv).filter(k => G.inv[k]).join(',') }; });
  await step(.5); await shot('e1-tunnel');
  await log('hard rock', () => { const m = G.dun, i = m.dkind.findIndex((k, i) => k === 1 && m.tiles[i] === 3), e = m.dirtE[i] = { t: 'dirt', i, tx: i % m.w, ty: (i / m.w) | 0, x: 0, y: 0, hp: 18 }; digHit(e); const blocked = m.tiles[i] === 3 && e.hp === 18; G.p.gear.pick = 3; for (let n = 0; n < 30; n++) if (m.tiles[i] === 3) digHit(e); return { blocked, brokeWithBetterPick: m.tiles[i] === 2 }; });
  await log('lodestones', () => { const m = G.dun, S = rs('mine'), r = {}; const sealed = m.dkind.findIndex(k => k === 7); digHit({ t: 'dirt', i: sealed, x: 0, y: 0, hp: 1 }); r.sealedHolds = m.tiles[sealed] === 3; placeTorch(); r.torch = S.torch.length; for (const e of m.lode) breakNode(m, e); run(160); r.ls = Object.keys(S.ls).length; r.unsealed = S.unsealed; r.sealLeft = m.dkind.filter(k => k === 7).length; return r; });
  await log('deep persist+boss', () => { const n = rs('mine').dugT.length; leaveDungeon(); save(); enterKind('mine'); const m = G.dun, r = { dugKept: m.tiles.filter(t => t === 2).length > 150, n, lodeLeft: m.lode.length, torches: m.ents.filter(e => e.kind === 'torch').length }; G.p.x = m.boss.x; G.p.y = m.boss.y + 40; run(40); hitMob(m, m.boss, 1e6); run(10); openChest(m, m.ents.find(e => e.final)); r.dk = G.stats.dk_mine; r.boon = tk('pick'); return r; });
  await ev(() => { const m = G.dun; G.p.x = 32 * 16; G.p.y = 55 * 16; }); await step(.5); await shot('e2-den');
  // ----- the Temple -----
  await log('temple gen', () => { leaveDungeon(); const out = { min: 99, max: 0, bad: 0 }; for (let s = 0; s < 20; s++) { G.seed = 500 + s * 13; delete G.stats.rs2_temple; const m = makeDun('temple', 0); for (const c of m.chambers) { out.min = Math.min(out.min, c.moves); out.max = Math.max(out.max, c.moves); if (c.moves < 3 + c.lv) out.bad++; } } return out; });
  await log('slide for real', () => { G.seed = 777; delete G.stats.rs2_temple; enterKind('temple'); const m = G.dun, p = G.p, W = m.w, c = m.chambers[3], r = c.r, S = rs('temple');
    // solve chamber 3 (middle hall, first) by breadth-first search over real slide moves, then replay it with key presses
    const ox = r.x + 1, oy = r.y + 1, rock = (x, y) => solid(m, x, y), slide = (x, y, dx, dy) => { while (!rock(x + dx, y + dy)) { x += dx; y += dy; if (!m.slick[y * W + x]) break; } return [x, y]; };
    const goal = m.pad.findIndex(z => z === c.id + 1), gx = goal % W, gy = (goal / W) | 0, startT = [r.mx, r.y + 8], seen = { [startT]: [] }, q = [startT]; let sol = null;
    for (let h = 0; h < q.length && !sol; h++) { const [x, y] = q[h]; const nb = []; if (m.slick[y * W + x]) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) nb.push([slide(x, y, d[0], d[1]), d]); else for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + d[0], ny = y + d[1]; if (rock(nx, ny)) continue; nb.push([m.slick[ny * W + nx] ? slide(nx, ny, d[0], d[1]) : [nx, ny], d]); }
      for (const [t, d] of nb) { if (t[0] < r.x || t[0] > r.x + 12 || t[1] < r.y || t[1] > r.y + 8 || seen[t]) continue; seen[t] = seen[[x, y]].concat([d]); if (t[0] === gx && t[1] === gy) { sol = seen[t]; break; } q.push(t); } }
    if (!sol) return { sol: null };
    p.x = startT[0] * 16 + 8; p.y = startT[1] * 16 + 10; p.vx = p.vy = 0; run(2); const keyOf = d => d[0] > 0 ? 'd' : d[0] < 0 ? 'a' : d[1] > 0 ? 's' : 'w';
    for (const d of sol) { const k = keyOf(d), x0 = p.x, y0 = p.y; INP.k[k] = 1; for (let i = 0; i < 80; i++) { run(1); if (i > 3 && !p.sl && (m.slick[Math.floor(p.y / 16) * W + Math.floor(p.x / 16)] ? p.slRest : Math.hypot(p.x - x0, p.y - y0) > 15.5)) break; } INP.k[k] = 0; run(3); }
    return { steps: sol.length, moves: c.moves, solved: !!S.pz[c.id], gateOpen: !m.ents.some(g => g.t === 'gate' && g.door === c.D && !g.dead), slides: G.stats.slides }; });
  await step(.5); await shot('e3-slide');
  await log('temple rest', () => { const m = G.dun, S = rs('temple'), p = G.p; for (const c of m.chambers) { const i = m.pad.findIndex(z => z === c.id + 1); p.x = (i % m.w) * 16 + 8; p.y = ((i / m.w) | 0) * 16 + 10; slideLand(m, p); } const r = { pz: Object.keys(S.pz).length }; for (const s of m.ents.filter(e => e.kind === 'seal')) { for (const e of m.ents) if (e.t === 'mob' && e.room === s.room) hitMob(m, e, 1e6); strike(s); } p.x = 37 * 16 + 8; p.y = 44 * 16 + 10; run(20); r.seals = Object.keys(S.seal).length; r.inner = m.ents.filter(g => g.t === 'gate' && g.lock === 'seal' && !g.dead).length; r.ways = m.ents.filter(e => e.warp).length; leaveDungeon(); enterKind('temple'); r.gatesAfter = G.dun.ents.filter(g => g.t === 'gate').length; const b = G.dun.boss; p.x = b.x; p.y = b.y + 50; run(40); hitMob(G.dun, b, 1e6); run(10); openChest(G.dun, G.dun.ents.find(e => e.final)); r.dk = G.stats.dk_temple; return r; });
  await ev(() => { leaveDungeon(); enterKind('temple'); const c = G.dun.chambers[5].r; G.p.x = c.mx * 16 + 8; G.p.y = (c.y + 8) * 16 + 10; }); await step(.5); await shot('e4-hall');
  console.log('ERRORS', JSON.stringify(errs));
};
