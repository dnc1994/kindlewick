// World state, generation, plots, shrines, dungeons, save/load.
let G = null;
const SAVE_KEY = 'kindlewick_save_1';
const has = s => !!G.p.skills[s];
function newMap(w, h, kind) { return { w, h, kind, tiles: new Uint8Array(w * h), occ: new Array(w * h).fill(null), path: new Uint8Array(w * h), ents: [] }; }
const plotAt = (tx, ty) => (tx < 0 || ty < 0 || tx >= WORLD || ty >= WORLD) ? null : G.plots[G.pidx[ty * WORLD + tx]];
function biomeOf(px, py) {
  const dx = px - 3, dy = py - 3, d = Math.max(Math.abs(dx), Math.abs(dy));
  if (d === 0) return 'meadow';
  if (d === 1) return (px + py) % 2 ? 'pine' : 'meadow';
  if (Math.abs(dy) >= Math.abs(dx)) return dy < 0 ? 'frost' : 'mire';
  return dx > 0 ? 'dunes' : 'ember';
}
function solid(map, tx, ty, fly) {
  if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return true;
  const t = map.tiles[ty * map.w + tx];
  if (map.kind === 'over') { const pl = plotAt(tx, ty); if (!pl.owned) return true; if (fly) return false; if (t === T_WATER && !walkWater(pl) && !G.hop) return true; }
  else { if (t !== T_FLOOR && t !== T_SPIKE) return true; if (fly) return false; }
  return !!map.occ[ty * map.w + tx];
}
function blocked(map, x, y, r, fly) {
  const a = Math.floor((x - r) / TS), b = Math.floor((x + r) / TS), c = Math.floor((y - r) / TS), d = Math.floor((y + 1) / TS);
  return solid(map, a, c, fly) || solid(map, b, c, fly) || solid(map, a, d, fly) || solid(map, b, d, fly);
}
function moveEnt(e, dx, dy, map, r = 3, fly) {
  if (blocked(map, e.x, e.y, r, fly)) { // stuck inside something: let it walk out
    if (!solid(map, Math.floor((e.x + dx) / TS), Math.floor((e.y + dy) / TS), true)) { e.x += dx; e.y += dy; } return true;
  }
  let m = false;
  if (dx && !blocked(map, e.x + dx, e.y, r, fly)) { e.x += dx; m = true; }
  if (dy && !blocked(map, e.x, e.y + dy, r, fly)) { e.y += dy; m = true; }
  return m;
}
function put(map, e, tx, ty) { e.tx = tx; e.ty = ty; e.x = tx * TS + 8; e.y = ty * TS + 14; map.occ[ty * map.w + tx] = e; map.ents.push(e); return e; }
function kill(map, e) { e.dead = true; map.dirty = true; if (e.tx !== undefined && map.occ[e.ty * map.w + e.tx] === e) map.occ[e.ty * map.w + e.tx] = null; }
function spawnMob(map, k, x, y, extra) {
  const d = MOBS[k], m = Object.assign({ t: 'mob', k, x, y, hp: d.hp * (d.ai === 'boss' ? 1 + (threat() - 1) * .5 : d.dmg ? threat() : 1), hx: x, hy: y, kx: 0, ky: 0, tm: rnd(3), hit: 0, face: 1, cd: rnd(1, 2), dir: rnd(6.28) }, extra);
  m.mhp = m.hp; map.ents.push(m); return m;
}

function genWorld() {
  const m = newMap(WORLD, WORLD, 'over'), r = mulberry(G.seed);
  G.plots = [];
  const rings = [[], [], [], []];
  for (let py = 0; py < GRID; py++) for (let px = 0; px < GRID; px++) {
    const p = { i: py * GRID + px, px, py, biome: biomeOf(px, py), owned: false, feat: null, n: 0, solved: false, looted: false, ring: Math.max(Math.abs(px - 3), Math.abs(py - 3)) };
    G.plots.push(p); rings[p.ring].push(p);
  }
  const F = [null,
    [{ k: 'shrine', type: 'C', tier: 1 }, { k: 'dungeon', tier: 1 }, { k: 'dungeon', kind: 'mine' }],
    [{ k: 'shrine', type: 'H', tier: 1 }, { k: 'shrine', type: 'R', tier: 1 }, { k: 'dungeon', tier: 2 }, { k: 'cache', tier: 2 }, { k: 'shrine', type: 'N', tier: 2 }, { k: 'dungeon', kind: 'vault' }],
    [{ k: 'dungeon', tier: 3 }, { k: 'shrine', type: 'H', tier: 2 }, { k: 'shrine', type: 'K', tier: 2 }, { k: 'dungeon', kind: 'maze' }, { k: 'dungeon', kind: 'temple' }, { k: 'shrine', type: 'R', tier: 2 }, { k: 'cache', tier: 3 }]];
  for (let d = 1; d <= 3; d++) { shuffle(rings[d], r); F[d].forEach((f, i) => rings[d][i].feat = f); }
  const r2 = mulberry(G.seed ^ 0x5eed);
  for (const b in WONDER_OF) { const c = G.plots.filter(p => p.biome === b && !p.feat && p.ring >= 1); c[Math.floor(r2() * c.length)].feat = { k: 'wonder', id: WONDER_OF[b] }; }
  assignSparks();
  // organic plot shapes: every tile belongs to the plot found at a noise-warped position
  const S = G.seed, prot = (p, lx, ly) => (p.feat && lx >= 2 && lx <= 10 && ly >= 2 && ly <= 10) || (p.ring === 0 && lx >= 1 && lx <= 10 && ly >= 1 && ly <= 10);
  G.pidx = new Uint8Array(WORLD * WORLD);
  const river = (tx, ty) => Math.abs(tx - (21 + (vnoise(ty / 9, 3, S + 20) - .5) * 11)) < 1.25 || Math.abs(tx - (62 + (vnoise(ty / 9, 8, S + 21) - .5) * 11)) < 1.25 || (Math.abs(ty - (65 + (vnoise(tx / 9, 5, S + 22) - .5) * 9)) < 1.1 && tx > 24 && tx < 60);
  for (let ty = 0; ty < WORLD; ty++) for (let tx = 0; tx < WORLD; tx++) {
    const base = G.plots[Math.floor(ty / PLOT) * GRID + Math.floor(tx / PLOT)], lx = tx % PLOT, ly = ty % PLOT, safe = prot(base, lx, ly);
    let p = base;
    if (!safe) { const wx = clamp(tx + (vnoise(tx / 10, ty / 10, S + 11) - .5) * 5.4 + (vnoise(tx / 3.7, ty / 3.7, S + 13) - .5) * 2.6, 0, WORLD - 1), wy = clamp(ty + (vnoise(tx / 10, ty / 10, S + 12) - .5) * 5.4 + (vnoise(tx / 3.7, ty / 3.7, S + 14) - .5) * 2.6, 0, WORLD - 1); p = G.plots[Math.floor(wy / PLOT) * GRID + Math.floor(wx / PLOT)]; }
    G.pidx[ty * WORLD + tx] = p.i;
    const th = p.biome === 'mire' ? .64 : p.biome === 'dunes' ? .8 : .74;
    let t = T_LAND;
    if (!safe && p.ring > 0 && (vnoise(tx / 4.5, ty / 4.5, S) > th || river(tx, ty))) t = p.biome === 'frost' ? T_ICE : p.biome === 'mire' && hash2(tx, ty, 9) < .3 ? T_PAD : T_WATER;
    else if (!safe && (p.biome === 'meadow' || p.biome === 'pine') && vnoise(tx / 3.5, ty / 3.5, S + 30) > .64) t = T_GRASS;
    m.tiles[ty * WORLD + tx] = t;
  }
  for (const p of G.plots) { p.cx = p.px * PLOT + 6; p.cy = p.py * PLOT + 6; p.rad = 9; p.sx = p.sy = p.cnt = 0; }
  for (let i = 0; i < G.pidx.length; i++) { const p = G.plots[G.pidx[i]]; p.sx += i % WORLD + .5; p.sy += Math.floor(i / WORLD) + .5; p.cnt++; }
  for (const p of G.plots) if (p.cnt) { p.cx = p.sx / p.cnt; p.cy = p.sy / p.cnt; p.rad = 1; }
  for (let i = 0; i < G.pidx.length; i++) { const p = G.plots[G.pidx[i]]; p.rad = Math.max(p.rad, Math.hypot(i % WORLD + .5 - p.cx, Math.floor(i / WORLD) + .5 - p.cy)); }
  G.over = m; G.map = m;
}
function spawnNode(plot) {
  const m = G.over, tbl = BIOME_NODES[plot.biome].map(e => [e[0], e[1] * (has('prospect') && ORE[e[0]] ? 2 : 1)]);
  const ptx = Math.floor(G.p.x / TS), pty = Math.floor(G.p.y / TS);
  for (let i = 0; i < 8; i++) {
    const lx = rint(0, PLOT - 1), ly = rint(0, PLOT - 1), tx = plot.px * PLOT + lx, ty = plot.py * PLOT + ly, idx = ty * WORLD + tx;
    if (m.tiles[idx] !== T_LAND || m.occ[idx] || m.path[idx] || plotAt(tx, ty) !== plot) continue;
    if (plot.feat && lx >= 2 && lx <= 10 && ly >= 2 && ly <= 10) continue;
    if (plot.ring === 0 && Math.abs(lx - 6) <= 1 && Math.abs(ly - 6) <= 2) continue;
    if (G.map === m && Math.abs(tx - ptx) <= 1 && Math.abs(ty - pty) <= 1) continue;
    let k = wpick(tbl); if (Math.random() < .035) k = 'dig';
    const gild = k !== 'dig' && Math.random() < .045;
    put(m, { t: 'node', k, hp: NODES[k].hp * (gild ? 2 : 1), plot: plot.i, hit: 0, gild }, tx, ty); plot.n++; return true;
  }
  return false;
}
function plotCost() { const n = st('plots'); let c = 20 + n * 30 + n * n * 9; if (has('kindler')) c *= .75; return Math.round(c / 5) * 5; }
function canKindle(p) {
  if (!p || p.owned) return false;
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const x = p.px + dx, y = p.py + dy; return x >= 0 && y >= 0 && x < GRID && y < GRID && G.plots[y * GRID + x].owned; });
}
function kindle(plot, loading) {
  plot.owned = true;
  if (!loading) { G.stats.plots = st('plots') + 1; plot.rev = 0; }
  for (let i = 0; i < (plot.ring === 0 ? 4 : 9); i++) spawnNode(plot);
  spawnFeature(plot); spawnCocoon(plot);
}
function shrineChestPos(f) { return f.type === 'L' && f.n === 5 ? [5, 5] : [6, 6]; }
function spawnChest(plot) {
  const f = plot.feat, [lx, ly] = shrineChestPos(f);
  const c = put(G.over, { t: 'chest', tier: f.tier, src: 'shrine', open: plot.looted, plot: plot.i }, plot.px * PLOT + lx, plot.py * PLOT + ly);
  f.ents.push(c); return c;
}
function spawnFeature(plot) {
  const f = plot.feat; if (!f) return;
  const m = G.over, ox = plot.px * PLOT, oy = plot.py * PLOT; f.ents = [];
  const P = (e, lx, ly) => { const en = put(m, e, ox + lx, oy + ly); en.plot = plot.i; f.ents.push(en); return en; };
  if (f.k === 'wonder') { const w = P({ t: 'wonder', id: f.id }, 6, 6); for (const dx of [-1, 1]) m.occ[(oy + 6) * WORLD + ox + 6 + dx] = w; (G.wond = G.wond || {})[f.id] = w; return; }
  if (f.k === 'dungeon') P({ t: 'portal', tier: f.tier, kind: f.kind }, 6, 6);
  else if (f.k === 'cache') {
    P({ t: 'chest', tier: f.tier, src: 'cache', open: plot.looted }, 6, 6);
    if (!plot.looted) { const pool = BIOME_MOBS[plot.biome].filter(k => k !== 'tuftle'); for (let i = 0; i < 1 + f.tier; i++) spawnMob(m, pool.length ? pick(pool) : 'gloomling', (ox + 4 + i * 2) * TS + 8, (oy + 8) * TS, { guard: true }); }
  } else if ('CNK'.includes(f.type)) { spawnEnv2(plot, f, P);
  } else if (f.type === 'H') { spawnEnv(plot, f, P);
  } else if (f.type === 'L') {
    const n = f.n = f.tier > 1 ? 5 : 4, o = 6 - (n - 1), g = new Array(n * n).fill(true);
    const press = (i, j) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < n && y < n) g[y * n + x] = !g[y * n + x]; });
    if (!plot.solved) do { for (let i = 0; i < (f.tier > 1 ? 11 : 7); i++) press(rint(0, n - 1), rint(0, n - 1)); } while (g.every(v => v));
    f.grid = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) f.grid.push(P({ t: 'pillar', kind: 'brazier', lit: g[j * n + i], gi: i, gj: j }, o + 2 * i, o + 2 * j));
  } else if (f.type === 'R') { spawnRelay(plot, f, P);
  } else if (f.type === 'S') {
    [[6, 4], [8, 6], [6, 8], [4, 6]].forEach(([x, y], i) => P({ t: 'pillar', kind: 'chime', ci: i, lit: 0 }, x, y));
    f.seq = Array.from({ length: f.tier > 1 ? 8 : 6 }, () => rint(0, 3)); f.rev = f.tier > 1; f.mode = 'idle'; f.pos = 0; f.tm = 0;
  } else if (f.type === 'P') {
    const n = f.tier > 1 ? 12 : 8, cand = [], got = [];
    for (let y = 2; y <= 10; y++) for (let x = 2; x <= 10; x++) if (!(x === 6 && y === 6)) cand.push([x, y]);
    shuffle(cand);
    for (const c of cand) { if (got.length >= n) break; if (got.every(o => Math.max(Math.abs(o[0] - c[0]), Math.abs(o[1] - c[1])) >= 2)) got.push(c); }
    got.forEach(([x, y], i) => P({ t: 'pillar', kind: 'pip', num: i + 1, lit: plot.solved }, x, y)); f.next = 1; f.n = got.length;
  }
  if (f.k === 'shrine' && plot.solved) spawnChest(plot);
}

function genDungeon(tier) {
  const W = 60, H = 44, m = newMap(W, H, 'dun'), D = DUNGEONS[tier]; m.tiles.fill(T_VOID); m.tier = tier;
  const L = 4 + tier; let cells;
  for (let t = 0; t < 200; t++) {
    cells = [[rint(0, 3), rint(0, 2)]];
    while (cells.length < L) {
      const [cx, cy] = cells[cells.length - 1];
      const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [cx + d[0], cy + d[1]]).filter(c => c[0] >= 0 && c[0] < 4 && c[1] >= 0 && c[1] < 3 && !cells.some(q => q[0] === c[0] && q[1] === c[1]));
      if (!o.length) break; cells.push(pick(o));
    }
    if (cells.length >= L) break;
  }
  const carve = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i > 0 && j > 0 && i < W - 1 && j < H - 1) m.tiles[j * W + i] = T_FLOOR; };
  const rooms = cells.map(([cx, cy], i) => {
    const last = i === cells.length - 1, w = last ? 11 : rint(7, 10), h = last ? 10 : rint(6, 9);
    const x = 2 + cx * 14 + Math.floor((13 - w) / 2), y = 2 + cy * 13 + Math.floor((12 - h) / 2);
    carve(x, y, w, h); return { x, y, w, h, mx: x + (w >> 1), my: y + (h >> 1) };
  });
  for (let i = 1; i < rooms.length; i++) {
    const a = rooms[i - 1], b = rooms[i];
    carve(Math.min(a.mx, b.mx), a.my, Math.abs(a.mx - b.mx) + 2, 2); carve(b.mx, Math.min(a.my, b.my), 2, Math.abs(a.my - b.my) + 2);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m.tiles[y * W + x] === T_VOID) {
    let f = false; for (let j = -1; j <= 1 && !f; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H && m.tiles[Y * W + X] === T_FLOOR) { f = true; break; } }
    if (f) m.tiles[y * W + x] = T_WALL;
  }
  const free = r => { for (let i = 0; i < 30; i++) { const x = rint(r.x + 1, r.x + r.w - 2), y = rint(r.y + 1, r.y + r.h - 2); if (!m.occ[y * W + x] && Math.hypot(x - r.mx, y - r.my) > 1.5) return [x, y]; } return null; };
  rooms.forEach((r, i) => {
    [[r.x, r.y], [r.x + r.w - 1, r.y], [r.x, r.y + r.h - 1], [r.x + r.w - 1, r.y + r.h - 1]].forEach(([x, y]) => put(m, { t: 'pillar', kind: 'torch', lit: true }, x, y));
    if (i === 0) { put(m, { t: 'portal', tier: 4, exit: true }, r.mx, r.my - 1); m.spawn = { x: r.mx * TS + 8, y: (r.my + 1) * TS + 8 }; return; }
    if (i === rooms.length - 1) { m.boss = spawnMob(m, D.boss, r.mx * TS + 8, r.my * TS + 8, { boss: true }); m.bossRoom = r; return; }
    for (let n = 0; n < 2 + tier; n++) { const p = free(r); if (p) spawnMob(m, pick(D.mobs), p[0] * TS + 8, p[1] * TS + 8, { guard: true }); }
    for (let n = 0; n < rint(1, 3); n++) { const p = free(r); if (p) { const k = pick(D.ores); put(m, { t: 'node', k, hp: NODES[k].hp, hit: 0 }, p[0], p[1]); } }
    if (Math.random() < .45) { const p = free(r); if (p) put(m, { t: 'chest', tier, src: 'room', open: false }, p[0], p[1]); }
  });
  return m;
}

function addBuild(k, tx, ty, data) {
  const m = G.over;
  if (k === 'path') { m.path[ty * WORLD + tx] = 1; return null; }
  const b = put(m, Object.assign({ t: 'build', k, q: [], p: 0, wisps: [] }, data), tx, ty);
  G.builds.push(b); return b;
}
function newGame(seed, d) {
  G = {
    seed, tod: .28, day: 1, glow: 0, inv: {}, stats: { plots: 0 }, quest: 0, builds: [], fx: [], floats: [], cam: { x: 0, y: 0 }, shake: 0, auto: false, time: 0, dun: null, ret: null, mobT: 2, nodeT: 0, saveT: 0, idleT: 0, phoenixT: 0,
    p: { x: 42 * TS + 8, y: 44 * TS + 8, hp: 5, lvl: 1, xp: 0, sp: 0, skills: {}, gear: { pick: 0, blade: 0, lantern: 0, boots: 0, vessel: 0 }, relics: {}, face: 1, swing: 0, cd: 0, inv: 0, walk: 0, kx: 0, ky: 0, regen: 0 }
  };
  genWorld();
  if (d) {
    Object.assign(G, { tod: d.tod, day: d.day, glow: d.glow, inv: d.inv, stats: d.stats, quest: d.quest, auto: !!d.auto });
    Object.assign(G.p, d.p); if (d.buffs) { G.buffs = {}; for (const k in d.buffs) G.buffs[k] = (G.time || 0) + d.buffs[k]; } if (G.p.mast) { let n = 0; for (const k in G.p.mast) n += G.p.mast[k]; G.p.sp += n; delete G.p.mast; } { const p = G.p; for (const b of SKT) for (const q of b.pairs) if (p.skills[q[0]] && p.skills[q[1]]) { delete p.skills[q[1]]; p.sp++; } }
    d.plots.forEach((f, i) => { G.plots[i].solved = !!(f & 2); G.plots[i].looted = !!(f & 4); });
    d.plots.forEach((f, i) => { if (f & 1) kindle(G.plots[i], true); });
    for (const i of d.bridges || []) G.over.tiles[i] = T_BRIDGE;
    for (const i of d.paths || []) if (G.over.tiles[i] === T_LAND || G.over.tiles[i] === T_GRASS) { G.over.path[i] = 1; G.over.tiles[i] = T_LAND; }
    for (const b of d.builds) { const o = G.over.occ[b.ty * WORLD + b.tx]; if (o) kill(G.over, o); G.over.tiles[b.ty * WORLD + b.tx] = T_LAND; addBuild(b.k, b.tx, b.ty, { q: b.q || [], p: b.p || 0, order: b.order || null, tier: b.tier || 1, crop: b.crop || null }); }
    G.over.ents = G.over.ents.filter(e => !e.dead); spawnFolk();
  } else {
    addBuild('hearth', 42, 42);
    [['tree', 38, 39], ['tree', 39, 38], ['tree', 46, 40], ['tree', 47, 45], ['tree', 37, 45], ['rock', 45, 38], ['rock', 39, 46], ['rock', 46, 46], ['bush', 44, 46], ['reeds', 38, 42]].forEach(([k, x, y]) => { put(G.over, { t: 'node', k, hp: NODES[k].hp, plot: 24, hit: 0 }, x, y); G.plots[24].n++; });
    kindle(G.plots[24]);
  }
}
function save() {
  if (!G) return;
  const m = G.over, paths = []; for (let i = 0; i < m.path.length; i++) if (m.path[i]) paths.push(i);
  const pos = G.ret || { x: G.p.x, y: G.p.y }, p = G.p, bridges = []; for (let i = 0; i < m.tiles.length; i++) if (m.tiles[i] === T_BRIDGE) bridges.push(i);
  const d = {
    v: 1, buffs: G.buffs ? Object.fromEntries(Object.entries(G.buffs).map(([k, v]) => [k, v - G.time]).filter(e => e[1] > 0)) : {}, seed: G.seed, tod: G.tod, day: G.day, glow: G.glow, inv: G.inv, stats: G.stats, quest: G.quest, auto: G.auto, last: Date.now(),
    plots: G.plots.map(q => (q.owned ? 1 : 0) | (q.solved ? 2 : 0) | (q.looted ? 4 : 0)), paths, bridges,
    builds: G.builds.map(b => ({ k: b.k, tx: b.tx, ty: b.ty, q: b.q, p: b.p, order: b.order, tier: b.tier, crop: b.crop })),
    p: { x: pos.x, y: pos.y, hp: p.hp, lvl: p.lvl, xp: p.xp, sp: p.sp, skills: p.skills, gear: p.gear, relics: p.relics, weapons: p.weapons, weapon: p.weapon, wlv: p.wlv, rk: p.rk, bond: p.bond, trinkets: p.trinkets, pets: p.pets, pet: p.pet }
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) { }
}
function loadSave() { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); return d && d.v === 1 ? d : null; } catch (e) { return null; } }
