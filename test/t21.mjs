export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f, a) => console.log(l, JSON.stringify(await ev(f, a)));
  await ev(() => { G.glow = 1e6; G.p.gear.pick = 2; G.p.gear.blade = 3; window.run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } };
    window.reach = (m, blockRoots) => { const W = m.w, seen = new Uint8Array(W * m.h), s = Math.floor(m.spawn.y / 16) * W + Math.floor(m.spawn.x / 16), q = [s]; seen[s] = 1; for (let h = 0; h < q.length; h++) for (const d of [1, -1, W, -W]) { const n = q[h] + d, o = m.occ[n]; if (!seen[n] && m.tiles[n] === 2 && !(blockRoots && o && (o.kind === 'root' || o.k === 'slag'))) { seen[n] = 1; q.push(n); } } return seen; }; });
  // Root Hollow
  await log('roots gen', () => { const out = { open: 0, blocked: 0 }; for (let s = 0; s < 15; s++) { const m = genDungeon(1), W = m.w, b = Math.floor(m.boss.y / 16) * W + Math.floor(m.boss.x / 16); if (reach(m, false)[b]) out.open++; if (!reach(m, true)[b]) out.blocked++; out.roots = m.ents.filter(e => e.kind === 'root').length; } return out; });
  await log('fire', () => { enterDungeon(1); const m = G.dun, p = G.p, W = m.w, r0 = m.ents.filter(e => e.kind === 'root').length; let best = null, bd = 1e9; for (const e of m.ents) if (e.kind === 'root') { const d = m.dist[e.ty * W + e.tx]; if (d % 13 === 9 && d < bd) { bd = d; best = e; } } p.inv = 0; const hp = p.hp; strike(best); run(100); const r1 = m.ents.filter(e => e.kind === 'root' && !e.dead).length; return { roots: r0, afterOneSpark: r1, burnt: G.stats.burnt, hp: [hp, p.hp] }; });
  await ev(() => { const m = G.dun, e = m.ents.find(e => e.kind === 'root' && !e.dead); G.p.inv = 99; G.p.x = e.x; G.p.y = e.y + 40; strike(e); }); await step(.7); await shot('g0-roots');
  await log('roots boss', () => { const m = G.dun; G.p.x = m.boss.x; G.p.y = m.boss.y + 30; run(20); hitMob(m, m.boss, 1e6); run(10); const c = m.ents.find(e => e.t === 'chest' && e.src === 'boss'); leaveDungeon(); return { d1: G.stats.d1, chest: !!c }; });
  // Cinder Vault
  await log('run gen', () => { const m = genDungeon(2), W = m.w, b = Math.floor(m.boss.y / 16) * W + Math.floor(m.boss.x / 16); return { reach: !!reach(m, false)[b], needsBreaking: !reach(m, true)[b], len: m.dist[b], slag: m.ents.filter(e => e.k === 'slag').length, mobs: m.ents.filter(e => e.t === 'mob').length }; });
  await log('the run, standing still', () => { enterDungeon(2); const m = G.dun, p = G.p, r = {}; p.inv = 0; const hp = p.hp; p.x = 9 * 16 + 8; p.y = 6 * 16 + 10; run(2); r.started = m.fireRun; run(120); r.caught = G.stats.burned; r.hp = [hp, p.hp]; r.backInSafe = !!m.safe[Math.floor(p.y / 16) * m.w + Math.floor(p.x / 16)]; return r; });
  await log('the run, holding right + act', () => { const m = G.dun, p = G.p, c0 = G.stats.burned; p.inv = 0; p.hp = maxHP(); INP.k.d = 1; INP.k[' '] = 1; let t = 0; while (t < 1600 && !(m.safe[Math.floor(p.y / 16) * m.w + Math.floor(p.x / 16)] && p.x > 60 * 16)) { run(1); t++; if (p.hp < 3) p.hp = maxHP(); } INP.k.d = 0; INP.k[' '] = 0; return { reachedFirstSafeRoom: p.x > 60 * 16, seconds: t / 20, timesCaught: G.stats.burned - c0 }; });
  await ev(() => { const m = G.dun, p = G.p; p.inv = 99; p.x = 70 * 16; p.y = 17 * 16; for (let i = 0; i < 3; i++) { G.freeze = 0; update(.05); } p.x = 50 * 16; p.y = 18 * 16; }); await step(2.5); await shot('g1-run');
  await ev(() => leaveDungeon());
  // Gloom Heart
  await log('siege', () => { enterDungeon(3); const m = G.dun, p = G.p, b = m.boss, r = {}; p.inv = 99; p.x = b.x; p.y = b.y + 40; run(20); const h = b.hp; hitMob(m, b, 50); r.shielded = b.hp === h; r.awake = !!b.woke; const m0 = m.ents.filter(e => e.t === 'mob').length; breakNode(m, m.veins[0]); run(5); r.cut = m.cut; r.wave = m.ents.filter(e => e.t === 'mob' && !e.dead).length - m0; for (const v of m.veins) if (!v.dead) breakNode(m, v); run(5); r.bare = !b.shield; hitMob(m, b, 1e6); run(10); r.d3 = G.stats.d3; return r; });
  await ev(() => { leaveDungeon(); enterDungeon(3); G.p.inv = 99; G.p.x = 22 * 16; G.p.y = 22 * 16; }); await step(2); await shot('g2-heart');
  console.log('ERRORS', JSON.stringify(errs));
};
