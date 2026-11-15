export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f, a) => console.log(l, JSON.stringify(await ev(f, a)));
  await ev(() => { for (const k in ITEMS) G.inv[k] = 300; G.glow = 1e6; G.p.sp = 12; G.p.inv = 9999; });
  // skill tree
  await log('tree', () => { const r = {}; learn('chain'); r.forkEarly = !!G.p.skills.chain; learn('keen'); learn('regrow'); learn('chain'); learn('prospect'); r.chain = !!G.p.skills.chain; r.prospectBlocked = !G.p.skills.prospect; rankUp('pick'); rankUp('pick'); r.rk = G.p.rk; r.tk = tk('pick'); r.sp = G.p.sp; return r; });
  await ev(() => UI.open('skills')); await page.waitForTimeout(300); await shot('c0-skills');
  await log('respec', () => { respec(); UI.close(); return { sp: G.p.sp, n: Object.keys(G.p.skills).length }; });
  // companions
  await ev(() => { G.p.pets = { mote: 1, tuft: 1, hoot: 1 }; const p = G.p; for (let i = 0; i < 3; i++) spawnMob(G.over, 'gloomling', p.x + 30 + i * 8, p.y, {}); }); await step(2);
  await log('call', () => { const n0 = G.over.ents.filter(e => e.t === 'node').length; callPets(); return { n0, n1: G.over.ents.filter(e => e.t === 'node' && !e.dead).length, cd: G.callT > G.time, bond: G.p.bond, stun: G.over.ents.filter(e => e.stun > 0).length }; });
  await step(1); await shot('c1-pets'); await ev(() => UI.open('bag')); await page.waitForTimeout(200); await ev(() => { $('pbody').scrollTop = 9999; }); await page.waitForTimeout(200); await shot('c1b-bag'); await ev(() => UI.close());
  // env shrines
  await ev(() => { for (const pl of G.plots) if (!pl.owned) kindle(pl); for (const pl of G.plots) delete pl.rev; });
  await log('shrines', () => G.plots.filter(p => p.feat && p.feat.k === 'shrine').map(p => p.feat.type + p.feat.tier).join(' '));
  for (const ty of ['B', 'H']) { await ev((ty) => { const pl = G.plots.find(p => p.feat && p.feat.type === ty && p.feat.tier === 2); G.p.x = (pl.px * 12 + 6) * 16 + 8; G.p.y = (pl.py * 12 + 7) * 16; G.tod = .3; }, ty); await step(.5); await page.waitForTimeout(300); await shot('c2-' + ty); }
  await log('H solve', () => { const pl = G.plots.find(p => p.feat && p.feat.type === 'H'); const s = G.over.ents.find(e => e.k === 'secret' && e.plot === pl.i); breakNode(G.over, s); return { solved: pl.solved, chest: G.over.ents.some(e => e.t === 'chest' && e.plot === pl.i) }; });
  await log('B solve', () => { const m = G.over, pl = G.plots.find(p => p.feat && p.feat.type === 'B'), z = pl.i + 1, bl = m.ents.filter(e => e.t === 'block' && e.zone === z), pls = []; for (let i = 0; i < m.plate.length; i++) if (m.plate[i] === z) pls.push(i);
    bl.forEach((b, j) => { m.occ[b.ty * m.w + b.tx] = null; const i = pls[j]; b.tx = i % m.w; b.ty = (i / m.w) | 0; m.occ[i] = b; b.x = b.tx * 16 + 8; b.y = b.ty * 16 + 14; }); G._pl = pl; return { blocks: bl.length, plates: pls.length }; });
  await step(1); await log('B solved', () => G._pl.solved);
  // push a block for real
  await log('push', async () => { const m = G.over, pl = G.plots.find(p => p.feat && p.feat.type === 'B' && !p.solved), b = m.ents.find(e => e.t === 'block' && e.zone === pl.i + 1); G.p.x = (b.tx - 1) * 16 + 8; G.p.y = b.ty * 16 + 10; const x0 = b.tx; INP.k.d = 1; for (let i = 0; i < 30; i++) { G.freeze = 0; update(.05); } INP.k.d = 0; return { moved: b.tx - x0 }; });
  // graph dungeons
  for (const t of [1, 2, 3]) await log('story' + t, (t) => { let bad = 0, roles = ''; for (let i = 0; i < 30; i++) { const m = genDungeon(t); const R = m.rooms; roles = R.map(r => r.role).join(','); const W = m.w, seen = new Uint8Array(W * m.h), s = Math.floor(m.spawn.y / 16) * W + Math.floor(m.spawn.x / 16), q = [s]; seen[s] = 1; for (let h = 0; h < q.length; h++) for (const d of [1, -1, W, -W]) { const n = q[h] + d; if (!seen[n] && (m.tiles[n] === 2 || m.tiles[n] === 9)) { seen[n] = 1; q.push(n); } } if (R.some(r => !seen[r.my * W + r.mx]) || R.filter(r => r.role === 'key').length < m.need || !m.boss) bad++; } return { bad, roles }; }, t);
  await ev(() => { enterDungeon(2); }); await step(.5); await shot('c3-dun');
  await log('flow', () => { const m = G.dun, R = m.rooms, r = {}; const f = R.find(x => x.role === 'fight'); G.p.x = f.mx * 16 + 8; G.p.y = f.my * 16 + 8; for (let i = 0; i < 10; i++) { G.freeze = 0; update(.05); } r.fight = f.st; r.gates = m.ents.filter(e => e.t === 'gate' && e.lock === 'fight' && !e.dead).length; for (const e of m.ents) if (e.t === 'mob' && e.room === f.i) hitMob(m, e, 1e5); for (let i = 0; i < 10; i++) { G.freeze = 0; update(.05); } r.cleared = f.st; r.gates2 = m.ents.filter(e => e.t === 'gate' && e.lock === 'fight' && !e.dead).length;
    const g = m.ents.find(e => e.t === 'gate' && e.lock === 'key'); unlockGate(g); r.lockedStill = !g.dead; for (const c of m.ents) if (c.t === 'chest' && c.src === 'key') openChest(m, c); r.keys = m.keys; unlockGate(g); r.unlocked = !!g.dead;
    const b = R.find(x => x.role === 'blocks'); r.plateGates = m.ents.filter(e => e.t === 'gate' && e.lock === 'plate' && !e.dead).length; const z = b.i + 1, bl = m.ents.filter(e => e.t === 'block' && e.zone === z), pls = []; for (let i = 0; i < m.plate.length; i++) if (m.plate[i] === z) pls.push(i); bl.forEach((k, j) => { m.occ[k.ty * m.w + k.tx] = null; m.occ[pls[j]] = k; k.tx = pls[j] % m.w; k.ty = (pls[j] / m.w) | 0; }); for (let i = 0; i < 10; i++) { G.freeze = 0; update(.05); } r.plateGates2 = m.ents.filter(e => e.t === 'gate' && e.lock === 'plate' && !e.dead).length;
    const t = R.find(x => x.role === 'trap'); G.p.x = t.mx * 16 + 8; G.p.y = t.my * 16 + 8; return r; });
  await step(.6); await shot('c4-trap');
  await log('boss', () => { const m = G.dun; G.p.x = m.boss.x; G.p.y = m.boss.y + 30; for (let i = 0; i < 40; i++) { G.freeze = 0; update(.05); } hitMob(m, m.boss, 1e6); for (let i = 0; i < 10; i++) { G.freeze = 0; update(.05); } const c = m.ents.find(e => e.t === 'chest' && e.src === 'boss'); return { d2: G.stats.d2, chest: !!c }; });
  await ev(() => leaveDungeon());
  await log('keep', () => { enterKind('maze'); const m = G.dun; return { name: m.name, rooms: m.rooms.length, need: m.need, boss: m.boss.k }; });
  await step(.5); await shot('c5-keep');
  await log('keep clear', () => { const m = G.dun; G.p.x = m.boss.x; G.p.y = m.boss.y + 30; for (let i = 0; i < 40; i++) { G.freeze = 0; update(.05); } hitMob(m, m.boss, 1e6); for (let i = 0; i < 10; i++) { G.freeze = 0; update(.05); } const c = m.ents.find(e => e.final); openChest(m, c); return { dk: G.stats.dk_maze }; });
  await ev(() => leaveDungeon());
  // underworld
  await log('shaft', () => { G.p.x = 42 * 16 + 8; G.p.y = 47 * 16; let ok = false; for (const [x, y] of [[40, 47], [44, 47], [40, 48], [45, 44], [39, 44]]) if (canPlace('shaft', x, y)) { place('shaft', x, y); ok = true; break; } const b = G.builds.find(b => b.k === 'shaft'); if (!b) return { ok }; G.day = 3; enterUnder(b); const m = G.dun; return { ok, floor: m.tiles.filter(t => t === 2).length, nodes: m.ents.filter(e => e.t === 'node').length, mobs: m.ents.filter(e => e.t === 'mob').length, altars: m.ents.filter(e => e.kind === 'shard').length, portal: m.ents.filter(e => e.t === 'portal').length }; });
  await step(.5); await page.waitForTimeout(300); await shot('c6-under');
  await log('torch', () => { placeTorch(); placeTorch(); return { n: G.stats.utorch.length, held: G.inv.torch }; });
  await step(.3); await shot('c7-torch');
  await log('shards', () => { const m = G.dun, r = {}; const a = m.ents.find(e => e.kind === 'shard'); takeShard(a); r.dull = !G.stats['sh_' + a.id]; for (const id in WONDERS) G.stats['w_' + id] = 1; takeShard(a); r.keeper = !G.stats['sh_' + a.id]; for (const e of m.ents) if (e.keeper) hitMob(m, e, 1e6); for (const s of m.ents.filter(e => e.kind === 'shard')) takeShard(s); r.shards = G.stats.shards; G.p.x = 42 * 16 + 8; G.p.y = 42 * 16 + 8; return r; });
  await step(.5); await shot('c8-sun');
  await log('sun', () => { const m = G.dun; strikeSun(m.sun); const r = { boss: m.boss && m.boss.k, hp0: maxHP() }; for (let i = 0; i < 60; i++) { G.freeze = 0; update(.05); } hitMob(m, m.boss, 1e6); for (let i = 0; i < 20; i++) { G.freeze = 0; update(.05); } r.sunlit = G.stats.sunlit; r.hp1 = maxHP(); r.dark = m.dark; return r; });
  await step(1); await shot('c9-sunlit');
  await log('leave', () => { const m = G.dun; for (const [i, e] of m.seeded.slice(0, 3)) breakNode(m, e); const p = m.ents.find(e => e.t === 'portal'); usePortal(p); const b = G.builds.find(b => b.k === 'shaft'); const near = Math.hypot(G.p.x - b.x, G.p.y - b.y) < 40; enterUnder(b); const n = G.dun.ents.filter(e => e.t === 'node').length; leaveDungeon(); save(); return { near, nodesAfter: n, mined: Object.keys(G.umined.s).length, map: G.map === G.over }; });
  await log('gear', () => { G.p.gear.pick = 4; upgrade('pick'); upgrade('blade'); UI.open('bag'); return { g: G.p.gear, dmg: wdmg() }; });
  await page.waitForTimeout(300); await ev(() => UI.close()); await step(3);
  console.log('ERRORS', JSON.stringify(errs));
};
