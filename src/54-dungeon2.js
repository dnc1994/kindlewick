// Structured dungeons (keys, locked rooms, ambushes, trap and block rooms, a mini-boss, then the boss)
// and environmental shrines (push stones, follow the statues' gaze, the relay run).
function inputDir() { const K = INP.k, jx = INP.jx || 0, jy = INP.jy || 0, jd = Math.abs(jx) > Math.abs(jy) * 1.6 ? [Math.sign(jx), 0] : Math.abs(jy) > Math.abs(jx) * 1.6 ? [0, Math.sign(jy)] : [0, 0]; return [(K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0) || jd[0], (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0) || jd[1]]; }
function pushTick(m, dt) { // walk into a stone to push it; stones stay inside their own zone
  if (!m.zone) return; const p = G.p, [ix, iy] = inputDir(); let pushing = false;
  if ((ix !== 0) !== (iy !== 0)) {
    const bx = Math.floor((p.x + ix * 10) / TS), by = Math.floor((p.y - 1 + iy * 10) / TS), o = m.occ[by * m.w + bx];
    if (o && o.t === 'block' && o.zone) {
      pushing = true; m.push = (m.push || 0) + dt;
      if (m.push > .2) {
        m.push = 0; const nx = bx + ix, ny = by + iy, ni = ny * m.w + nx, tl = m.tiles[ni];
        if ((tl === T_FLOOR || tl === T_LAND || tl === T_GRASS) && !m.occ[ni] && m.zone[ni] === o.zone) { m.occ[by * m.w + bx] = null; m.occ[ni] = o; o.tx = nx; o.ty = ny; o.x = nx * TS + 8; o.y = ny * TS + 14; o.hitT = G.time; sfx('chop'); burst(o.x, o.y, ['#9aa0a8', '#6b6f7a'], 5, 30); if (m.plate[ni]) note(5); }
        else sfx('nope');
      }
    }
  }
  if (!pushing) m.push = 0;
}
const platesDone = (m, z) => { let any = false; for (let i = 0; i < m.plate.length; i++) if (m.plate[i] === z) { any = true; const o = m.occ[i]; if (!o || o.t !== 'block') return false; } return any; };
// ---------- the room-graph generator ----------
function genGraph(m, tier, bossK, o) {
  const GW = 5, GH = 4, CW = 13, CH = 11, L = 5 + tier, used = new Set(), R = [], key = (x, y) => y * GW + x;
  m.plate = new Uint8Array(m.w * m.h); m.zone = new Uint8Array(m.w * m.h); m.keys = 0; m.need = tier > 1 ? 2 : 1; m.rooms = R;
  let path;
  for (let t = 0; t < 300; t++) { path = [[rint(0, GW - 1), rint(0, GH - 1)]]; while (path.length < L) { const [x, y] = path[path.length - 1], n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [x + d[0], y + d[1]]).filter(c => c[0] >= 0 && c[1] >= 0 && c[0] < GW && c[1] < GH && !path.some(q => q[0] === c[0] && q[1] === c[1])); if (!n.length) break; path.push(pick(n)); } if (path.length >= L) break; }
  const room = (x, y, role, w, h) => { w = w || rint(7, 11); h = h || rint(5, 9); const r = { i: R.length, cx: x, cy: y, role, w, h, x: 1 + x * CW + ((CW - 1 - w) >> 1), y: 1 + y * CH + ((CH - 1 - h) >> 1), mx: 1 + x * CW + 6, my: 1 + y * CH + 5, doors: [], st: 0 }; dcarve(m, r.x, r.y, w, h); R.push(r); used.add(key(x, y)); return r; };
  const link = (a, b) => { const D = { a, b, gates: [] }; if (a.cy === b.cy) { const x0 = Math.min(a.mx, b.mx); dcarve(m, x0, a.my, Math.abs(a.mx - b.mx) + 1, 2); const dx = 1 + Math.max(a.cx, b.cx) * CW - 1; D.t = [[dx, a.my], [dx, a.my + 1]]; } else { const y0 = Math.min(a.my, b.my); dcarve(m, a.mx, y0, 2, Math.abs(a.my - b.my) + 1); const dy = 1 + Math.max(a.cy, b.cy) * CH - 1; D.t = [[a.mx, dy], [a.mx + 1, dy]]; } a.doors.push(D); b.doors.push(D); return D; };
  const mids = [['plain', 'fight', 'blocks'], ['fight', 'trap', 'blocks', 'fight'], ['fight', 'trap', 'blocks', 'fight', 'trap']][tier - 1], roles = ['start'].concat(mids, ['mini', 'boss']);
  const main = path.map(([x, y], i) => roles[i] === 'boss' ? room(x, y, 'boss', 11, 9) : roles[i] === 'blocks' ? room(x, y, 'blocks', 9, 7) : roles[i] === 'trap' ? room(x, y, 'trap', 11, 9) : room(x, y, roles[i]));
  const D = []; for (let i = 1; i < main.length; i++) D.push(link(main[i - 1], main[i]));
  const side = ['key'].concat(tier > 1 ? ['key'] : [], ['treasure']);
  for (const role of side) for (let t = 0; t < 60; t++) { const i = rint(0, L - 3), a = main[i], n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [a.cx + d[0], a.cy + d[1]]).filter(c => c[0] >= 0 && c[1] >= 0 && c[0] < GW && c[1] < GH && !used.has(key(c[0], c[1]))); if (n.length) { const c = pick(n); link(a, room(c[0], c[1], role)); break; } }
  if (R.filter(r => r.role === 'key').length < m.need) m.need = R.filter(r => r.role === 'key').length;
  const pool = m.pool = o.pool, ores = o.ores, mobs = (r, n, ex) => { for (let i = 0; i < n; i++) { const q = dpick(m, r.x + 1, r.y + 1, r.x + r.w - 2, r.y + r.h - 2); if (q) { const e = dmob(m, pick(pool), q[0], q[1], 1, ex); e.room = r.i; } } };
  const chest = (r, src, x, y) => { x = x === undefined ? r.mx : x; y = y === undefined ? r.my : y; if (dfree(m, x, y)) put(m, { t: 'chest', tier, src, open: false }, x, y); };
  const shut = (Dr, lock) => { for (const [x, y] of Dr.t) if (!m.occ[y * m.w + x]) Dr.gates.push(put(m, { t: 'gate', lock, door: Dr }, x, y)); };
  m.shut = shut;
  for (const r of R) {
    for (const [x, y] of [[r.x, r.y], [r.x + r.w - 1, r.y], [r.x, r.y + r.h - 1], [r.x + r.w - 1, r.y + r.h - 1]]) if (r.role !== 'blocks' && r.role !== 'trap') torch(m, x, y);
    if (r.role === 'start') { put(m, { t: 'portal', tier: 4, exit: true }, r.mx, r.y); m.spawn = { x: r.mx * TS + 8, y: (r.my + 1) * TS + 10 }; }
    else if (r.role === 'plain') { mobs(r, 2 + tier); for (let i = 0; i < 3; i++) { const q = dpick(m, r.x, r.y, r.x + r.w - 1, r.y + r.h - 1, r.mx, r.my, 2); if (q) dnode(m, q[0], q[1], ores, .15); } }
    else if (r.role === 'trap') {
      for (const yy of [r.y + 1, r.y + r.h - 2]) m.ents.push({ t: 'saw', x: (r.x + 1) * TS + 8, y: yy * TS + 8, vx: (yy === r.y + 1 ? 1 : -1) * (55 + tier * 8), vy: 0 });
      for (let x = r.x + 1; x < r.x + r.w - 1; x += 3) if (x !== r.mx && x !== r.mx + 1 && dfree(m, x, r.y)) put(m, { t: 'turret', dx: 0, dy: 1, cd: (x % 2) * .8 }, x, r.y);
      m.ents.push({ t: 'saw', x: (r.x + 4) * TS + 8, y: (r.y + 3) * TS + 8, vx: -(50 + tier * 8), vy: 0 }); chest(r, 'room', r.x + r.w - 1, r.y + r.h - 1);
    } else if (r.role === 'blocks') {
      const z = r.i + 1; for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) m.zone[j * m.w + i] = z;
      for (const [bx, by, px, py] of [[2, 2, 3, 3], [7, 2, 7, 5], [2, 5, 4, 1]].slice(0, 1 + tier > 3 ? 3 : 1 + tier)) { put(m, { t: 'block', zone: z, hx: r.x + bx, hy: r.y + by }, r.x + bx, r.y + by); m.plate[(r.y + py) * m.w + r.x + px] = z; }
      put(m, { t: 'pillar', kind: 'lever', zone: z }, r.x, r.y); const nx = D[r.i]; if (nx) { shut(nx, 'plate'); r.pd = nx; }
    } else if (r.role === 'mini') { const q = dmob(m, pick(pool), r.mx, r.my, 1, {}); q.elite = true; q.hp *= 6; q.mhp = q.hp; q.room = r.i; chest(r, 'room', r.x, r.y + r.h - 1); }
    else if (r.role === 'key') { chest(r, 'key'); mobs(r, 2 + tier); }
    else if (r.role === 'treasure') { chest(r, 'room'); chest(r, 'room', r.mx + 2, r.my); for (let i = 0; i < 4; i++) { const q = dpick(m, r.x, r.y, r.x + r.w - 1, r.y + r.h - 1, r.mx, r.my, 2); if (q) dnode(m, q[0], q[1], ores, 1); } }
    else if (r.role === 'boss') { if (o.dk) bossRoom(m, bossK, r.mx, r.my - 1, r.mx, r.my + 2); else { m.boss = spawnMob(m, bossK, r.mx * TS + 8, (r.my - 1) * TS + 8, { boss: true }); m.bossRoom = { mx: r.mx, my: r.my + 1 }; } shut(D[D.length - 1], 'key'); }
  }
  m.chk = 0; m.tick = graphTick;
}
function openDoor(m, Dr, lock) { let any = false; for (const g of Dr.gates) if (!g.dead && (!lock || g.lock === lock)) { kill(m, g); burst(g.x, g.y - 6, ['#c7d0d9', '#9be3e8'], 10, 60); any = true; } Dr.gates = Dr.gates.filter(g => !g.dead); if (any) sfx('level'); }
function graphTick(m, dt) {
  pushTick(m, dt); m.chk -= dt; if (m.chk > 0) return; m.chk = .15;
  const p = G.p, tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
  for (const r of m.rooms) {
    if (r.role === 'fight') {
      if (r.st === 0 && tx > r.x && tx < r.x + r.w - 1 && ty > r.y && ty < r.y + r.h - 1) { r.st = 1; for (const Dr of r.doors) m.shut(Dr, 'fight'); for (let i = 0; i < 3 + m.tier; i++) { const q = dpick(m, r.x + 1, r.y + 1, r.x + r.w - 2, r.y + r.h - 2, tx, ty, 2.5); if (q) { const e = dmob(m, pick(m.pool), q[0], q[1], 1, { wasHit: true }); e.room = r.i; burst(e.x, e.y - 4, ['#6f4a9c', '#3a2548'], 10, 50); } } float(p.x, p.y - 28, 'AMBUSH!', '#e0584e'); sfx('nope'); G.shake = .3; }
      else if (r.st === 1 && !m.ents.some(e => e.t === 'mob' && !e.dead && e.room === r.i)) { r.st = 2; for (const Dr of r.doors) openDoor(m, Dr, 'fight'); dropItem(m, 'glow', 25 * m.tier, r.mx * TS + 8, r.my * TS + 8); const l = pick(CHEST_LOOT[m.tier]); dropItem(m, l[0], rint(l[1], l[2]), r.mx * TS + 8, r.my * TS + 8); }
    } else if (r.role === 'blocks' && r.st === 0 && platesDone(m, r.i + 1)) { r.st = 2; if (r.pd) openDoor(m, r.pd, 'plate'); gainXP(20); }
  }
}
function unlockGate(e) { const m = G.map; if (e.lock !== 'key') return; if ((m.keys || 0) >= m.need) { m.keys -= m.need; openDoor(m, e.door); G.shake = .3; float(e.x, e.y - 22, 'UNLOCKED', '#f2c14e'); } else { sfx('nope'); float(e.x, e.y - 22, 'NEEDS ' + m.need + (m.need > 1 ? ' KEYS' : ' KEY') + ' (' + (m.keys || 0) + ')', '#e0584e'); } }
const gateLabel = e => 'LOCKED ' + (G.map.keys || 0) + '/' + G.map.need + ' KEYS';
function genDungeon(tier) { const D = DUNGEONS[tier], m = newMap(67, 46, 'dun'); m.tiles.fill(T_VOID); m.tier = tier; m.name = D.n; genGraph(m, tier, D.boss, { pool: D.mobs, ores: D.ores }); wallify(m); return m; }
Object.assign(DKINDS.maze, { n: 'The Hollow Keep', d: 'Find the keys. Some rooms lock behind you', tint: 'rgba(111,74,156,.16)' });
DSIZE.maze = [67, 46]; GEN.maze = function (m) { m.dark = .68; genGraph(m, m.tier, 'lurker', { pool: POOL[m.tier], ores: orePool(), dk: true }); };
// ---------- environmental shrines ----------
SPR.menhir = mk(['...kkkkk....', '..kWWsssk...', '.kWsssssSk..', '.kWssssSSk..', '.kssssssSk..', '.ksssSssSk..', '.kssssssSSk.', '.kssSsssSSk.', '.kssssssSSk.', 'kkSsssssSSkk', 'kkkkkkkkkkkk']);
SPR.statue = mk(['...kkkkkk...', '..kWWWsssk..', '..kWssssSk..', '..kWssssSk..', '..kksssskk..', '.kWWssssSSk.', '.kWsssssSSk.', '.kWsssssSSk.', '.ksssssssSk.', '..kssssSSk..', '.kkSSSSSSkk.', 'kSSSSSSSSSSk', 'kkkkkkkkkkkk']);
SPR.secret = (() => { const c = cv(14, 8), x = c.getContext('2d'); x.fillStyle = 'rgba(40,25,15,.09)'; x.fillRect(2, 2, 10, 5); x.fillRect(1, 3, 12, 3); x.fillStyle = 'rgba(40,25,15,.14)'; x.fillRect(4, 3, 2, 1); x.fillRect(8, 5, 2, 1); return c; })();
NODES.secret = { n: 'Soft Earth', hp: 3, xp: 12, drops: [['glow', 15, 30, 1]] }; MAT.secret = 'd';
function shrineChestPos(f) { return f.type === 'K' ? [6, 10] : f.type === 'N' ? [6, 7] : f.type === 'H' ? [f.tx, f.ty] : [6, 6]; }
function spawnEnv(plot, f, P) {
  const m = G.over, ox = plot.px * PLOT, oy = plot.py * PLOT, z = plot.i + 1;
  m.plate = m.plate || new Uint8Array(WORLD * WORLD); m.zone = m.zone || new Uint8Array(WORLD * WORLD);
  if (f.type === 'B') { // stones onto plates, among standing stones; the lever puts them back
    const L = TEMPLE[f.tier > 1 ? [1, 3, 4][plot.i % 3] : [0, 2][plot.i % 2]];
    for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) { const ch = L[y][x], tx = ox + 2 + x, ty = oy + 3 + y, i = ty * WORLD + tx; if (m.tiles[i] !== T_LAND) m.tiles[i] = T_LAND; m.zone[i] = z; m.plate[i] = 0; if (ch === '#') P({ t: 'pillar', kind: 'menhir' }, 2 + x, 3 + y); else if (ch === 'B' && !plot.solved) { const b = P({ t: 'block', zone: z }, 2 + x, 3 + y); b.hx = tx; b.hy = ty; } else if (ch === 'P') { m.plate[i] = z; if (plot.solved) { const b = P({ t: 'block', zone: z }, 2 + x, 3 + y); b.hx = tx; b.hy = ty; } } }
    P({ t: 'pillar', kind: 'lever', env: 1, zone: z }, 2, 2);
  } else { // three statues stare at one spot; something is buried where their gazes meet
    const r = mulberry(G.seed + plot.i * 31), tx = 4 + Math.floor(r() * 5), ty = 4 + Math.floor(r() * 5); f.tx = tx; f.ty = ty;
    P({ t: 'pillar', kind: 'statue', dir: [1, 0] }, 2, ty); P({ t: 'pillar', kind: 'statue', dir: [0, 1] }, tx, 2); P({ t: 'pillar', kind: 'statue', dir: [0, -1] }, tx, 10);
    if (f.tier > 1) { const dx = tx > 6 ? 3 : 9, dy = ty > 6 ? 3 : 9; P({ t: 'pillar', kind: 'statue', dir: [-1, 0] }, 10, dy); P({ t: 'pillar', kind: 'statue', dir: [0, 1] }, dx, 2); }
    if (!plot.solved) { const s = P({ t: 'node', k: 'secret', hp: 3, hit: 0 }, tx, ty); plot.n++; }
  }
}
function resetRoom(e) {
  const m = G.map, z = e.zone, mine = b => b.t === 'block' && !b.dead && (z ? b.zone === z : b.room === e.room);
  if (z ? (e.env ? G.plots[e.plot].solved : m.rooms[z - 1].st === 2) : m.open[e.room]) return;
  for (const b of m.ents) if (mine(b)) m.occ[b.ty * m.w + b.tx] = null;
  for (const b of m.ents) if (mine(b)) { b.tx = b.hx; b.ty = b.hy; b.x = b.hx * TS + 8; b.y = b.hy * TS + 14; m.occ[b.hy * m.w + b.hx] = b; b.hitT = G.time; }
  sfx('tick'); float(e.x, e.y - 18, 'RESET', '#cfc6b8');
}
function statueHint(e) { if (!st('hintH')) bump('hintH'); toast('tome', 0, 'The statue stares fixedly ahead. So do the others. Something lies where their gazes meet.'); note(2); }
function drawPlates(m, ox, oy) {
  for (const pl of G.plots) { const f = pl.feat; if (!f || !pl.owned || f.type !== 'B' || pl.rev !== undefined) continue; for (let y = 3; y < 10; y++) for (let x = 2; x < 11; x++) { const tx = pl.px * PLOT + x, ty = pl.py * PLOT + y, i = ty * WORLD + tx; if (!m.plate[i]) continue; const sx = tx * TS - ox, sy = ty * TS - oy, on = m.occ[i] && m.occ[i].t === 'block'; X.fillStyle = '#1a1423'; X.fillRect(sx + 2, sy + 2, 12, 12); X.fillStyle = on ? '#9be3e8' : '#f2c14e'; X.fillRect(sx + 3, sy + 3, 10, 10); X.fillStyle = on ? '#4fb3bf' : '#e58b3a'; X.fillRect(sx + 5, sy + 5, 6, 6); } }
}
function tickEnv(dt) {
  const m = G.over; if (G.map !== m || !m.zone) return; pushTick(m, dt);
  G.envT = (G.envT || 0) - dt; if (G.envT > 0) return; G.envT = .25;
  for (const pl of G.plots) { const f = pl.feat; if (f && pl.owned && !pl.solved && f.type === 'B' && platesDone(m, pl.i + 1)) { if (!st('hintB2')) bump('hintB2'); solve(pl); } }
}
