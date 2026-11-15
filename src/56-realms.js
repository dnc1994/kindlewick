// Realms: the themed dungeons as small persistent worlds. A hub with a resting fire, three wings that each work
// differently, a seal at the end of each wing, waystones back to the hub, and a boss behind the three seals.
// The layout is fixed per save; doors opened, seals broken, chests taken and rooms seen all stay that way.
const REALM = {
  mine: { wings: ['rubble', 'ambush', 'stones'], boss: 'lodemaw', cave: 1, tint: 'rgba(229,139,58,.10)', wall: 'rgba(150,90,40,.32)', dark: .62, boon: ['pick', 20, '+20% gathering power, for good'] },
  vault: { wings: ['gauntlet', 'switch', 'keys'], boss: 'warden', tint: 'rgba(155,227,232,.08)', wall: 'rgba(60,120,140,.32)', dark: .5, boon: ['blaze', 25, '+25% Blaze gain, for good'] },
  maze: { wings: ['keys', 'ambush', 'switch'], boss: 'lurker', tint: 'rgba(111,74,156,.14)', wall: 'rgba(80,40,120,.32)', dark: .6, boon: ['dmg', 15, '+15% damage, for good'] },
  temple: { wings: ['stones', 'switch', 'gauntlet'], boss: 'keystone', tint: 'rgba(242,193,78,.08)', wall: 'rgba(160,140,60,.30)', dark: .42, boon: ['hp', 2, '+2 hearts, for good'] }
};
const WING = { keys: ['fight', 'plain', 'trap'], rubble: ['plain', 'plain', 'mini'], stones: ['blocks', 'fight', 'blocks'], ambush: ['fight', 'fight', 'mini'], switch: ['plain', 'fight', 'plain'], gauntlet: ['trap', 'trap', 'fight'] };
const WING_N = { keys: 'the locked wing', rubble: 'the collapsed wing', stones: 'the wing of stones', ambush: 'the wing of teeth', switch: 'the wing of levers', gauntlet: 'the wing of blades' };
Object.assign(DKINDS.mine, { d: 'A cavern country of ore, rubble and stone', cd: 0 }); Object.assign(DKINDS.vault, { d: 'Levers, blades and locked doors', cd: 0 });
Object.assign(DKINDS.maze, { d: 'Keys, ambushes and coloured gates', cd: 0 }); Object.assign(DKINDS.temple, { d: 'Stones, levers and a long hall of blades', cd: 0 });
MOBS.lodemaw = { n: 'The Lodemaw', hp: 340, dmg: 2, spd: 20, ai: 'boss', xp: 280, sh: 3, col: '#e58b3a', minion: 'husk', drops: [['glow', 200, 300, 1]] };
SPR.lodemaw = mk(BOSS, { P: 'o', V: 'N', y: 'f' }); BOSSES.lodemaw = ['slam', 'burst', 'charge', 'summon'];
NODES.rubble = { n: 'Rubble', hp: 14, tier: 1, xp: 3, drops: [['stone', 2, 3, 1], ['coal', 1, 1, .3]] }; MAT.rubble = 's'; SPR.rubble = mk(ROCK, { W: 's', q: 'S', Q: 'S' });
const SWCOL = { red: '#e0584e', blue: '#5aa9e6' };
const tintSpr = (s, col) => { const c = cv(s.width, s.height), x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .55; x.fillStyle = col; x.fillRect(0, 0, s.width, s.height); return c; };
SPR.gateC = { red: tintSpr(SPR.gate, SWCOL.red), blue: tintSpr(SPR.gate, SWCOL.blue), seal: tintSpr(SPR.gate, '#f2c14e') }; SPR.swl = { red: tintSpr(SPR.lever, SWCOL.red), blue: tintSpr(SPR.lever, SWCOL.blue) };
Object.assign(PSPR, { seal: e => SPR.shard[e.lit ? 1 : 0], sw: e => SPR.swl[e.col], fire: () => SPR.brazier });
const PLABEL = { lever: 'RESET', statue: 'LOOK', shard: 'TAKE', sun: 'THE BURIED SUN', seal: 'BREAK THE SEAL', sw: 'PULL', fire: 'REST' };
const PSTRIKE = { seal: e => strikeSeal(e), sw: e => toggleSw(e.col, e), fire: e => restFire(e) };
const rs = kind => G.stats['rs_' + kind] = G.stats['rs_' + kind] || { seal: {}, open: {}, chest: {}, sw: {}, seen: {} };
const boonBonus = stat => { let v = 0; for (const k in REALM) if (REALM[k].boon[0] === stat && st('dk_' + k)) v += REALM[k].boon[1]; return v; };
const sealsOf = S => Object.keys(S.seal).length;
function genRealm(m, kind) { const r0 = Math.random; let h = 0; for (const c of kind) h = h * 31 + c.charCodeAt(0); Math.random = mulberry(G.seed + h); try { buildRealm(m, kind, REALM[kind], rs(kind)); } finally { Math.random = r0; } }
function buildRealm(m, kind, T, S) {
  const GW = 7, GH = 7, CW = 13, CH = 11, R = [], Ds = [], used = new Set([3, 10, 17, 24]), key = (x, y) => y * GW + x, tier = m.tier, W = m.w;
  Object.assign(m, { realm: kind, dark: T.dark, tint: T.tint, wtint: T.wall, plate: new Uint8Array(W * m.h), zone: new Uint8Array(W * m.h), need: 1, rooms: R, doors: Ds, pool: POOL[tier].concat(T.cave ? ['husk'] : []), seeded: [], keys: 0, wingOf: {} });
  if (!G.umined || G.umined.day !== G.day) G.umined = { day: G.day, s: {} };
  const ores = orePool();
  const room = (x, y, role, w, h) => { w = w || rint(7, 11); h = h || rint(5, 9); const r = { i: R.length, cx: x, cy: y, role, w, h, x: 1 + x * CW + ((CW - 1 - w) >> 1), y: 1 + y * CH + ((CH - 1 - h) >> 1), mx: 1 + x * CW + 6, my: 1 + y * CH + 5, doors: [], st: 0 }; if (T.cave && 'way plain fight mini key treasure lever'.includes(role)) ellipseRoom(m, r.mx, r.my, Math.min(5, (w >> 1) + 1), Math.min(4, (h >> 1) + 1)); else dcarve(m, r.x, r.y, w, h); R.push(r); used.add(key(x, y)); return r; };
  const link = (a, b) => { const D = { id: Ds.length, a, b, gates: [] }; if (a.cy === b.cy) { dcarve(m, Math.min(a.mx, b.mx), a.my, Math.abs(a.mx - b.mx) + 1, 2); const dx = Math.max(a.cx, b.cx) * CW; D.t = [[dx, a.my], [dx, a.my + 1]]; } else { dcarve(m, a.mx, Math.min(a.my, b.my), 2, Math.abs(a.my - b.my) + 1); const dy = Math.max(a.cy, b.cy) * CH; D.t = [[a.mx, dy], [a.mx + 1, dy]]; } a.doors.push(D); b.doors.push(D); Ds.push(D); return D; };
  const sized = (x, y, role) => role === 'blocks' || role === 'seal' ? room(x, y, role, 9, 7) : role === 'trap' ? room(x, y, role, 11, 9) : room(x, y, role);
  const free = r => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [r.cx + d[0], r.cy + d[1]]).filter(c => c[0] >= 0 && c[1] >= 0 && c[0] < GW && c[1] < GH && !used.has(key(c[0], c[1])));
  const side = (from, role) => { for (const a of from) { const n = free(a); if (n.length) { const c = pick(n), r = sized(c[0], c[1], role); r.sd = link(a, r); return r; } } return null; };
  const shut = m.shut = (Dr, lock) => { const pt = Math.floor(G.p.y / TS) * W + Math.floor(G.p.x / TS); for (const [x, y] of Dr.t) if (!m.occ[y * W + x] && (lock !== 'sw' || G.map !== m || y * W + x !== pt)) Dr.gates.push(put(m, { t: 'gate', lock, door: Dr, col: lock === 'sw' ? Dr.sw : lock === 'seal' ? 'seal' : null }, x, y)); };
  const mobs = (r, n, ex) => { for (let i = 0; i < n; i++) { const q = dpick(m, r.x + 1, r.y + 1, r.x + r.w - 2, r.y + r.h - 2, r.mx, r.my, 1.5); if (q) dmob(m, pick(m.pool), q[0], q[1], 1, ex).room = r.i; } };
  const chest = (r, src, n, x, y) => { x = x === undefined ? r.mx : x; y = y === undefined ? r.my : y; if (!dfree(m, x, y)) return; const cid = r.i * 4 + n; put(m, { t: 'chest', tier, src, open: !!S.chest[cid], cid }, x, y); };
  const nodes = (r, n, gild) => { for (let i = 0; i < n; i++) { const q = dpick(m, r.x, r.y, r.x + r.w - 1, r.y + r.h - 1, r.mx, r.my, 2); if (!q) continue; const k = pick(ores), id = kind + ':' + (q[1] * W + q[0]), g = Math.random() < gild; if (!G.umined.s[id]) m.seeded.push([id, put(m, { t: 'node', k, hp: NODES[k].hp * (g ? 2 : 1), hit: 0, gild: g }, q[0], q[1])]); } };
  const lever = (r, col) => { const x = dfree(m, r.mx, r.my) ? r.mx : r.mx - 1; put(m, { t: 'pillar', kind: 'sw', col }, x, r.my); };
  // hub, antechamber, boss hall
  const hub = room(3, 3, 'hub', 11, 9), ante = room(3, 2, 'ante', 9, 5), hall = room(3, 1, 'boss', 11, 9), top = room(3, 0, 'boss2', 11, 7); m.hub = hub;
  const sealD = link(hub, ante); sealD.lock = 'seal'; link(ante, hall); dcarve(m, hall.x, top.y + 3, 11, hall.y - top.y);
  // three wings
  [['s', [3, 4], c => c[1] >= 4 && c[0] >= 1 && c[0] <= 5], ['w', [2, 3], c => c[0] <= 2], ['e', [4, 3], c => c[0] >= 4]].forEach(([dir, start, ok], wi) => {
    const type = T.wings[wi], done = !!S.seal[dir]; let path = [start];
    for (let t = 0; t < 200; t++) { const p = [start]; while (p.length < 5) { const [x, y] = p[p.length - 1], n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [x + d[0], y + d[1]]).filter(c => c[0] >= 0 && c[1] >= 0 && c[0] < GW && c[1] < GH && ok(c) && !used.has(key(c[0], c[1])) && !p.some(q => q[0] === c[0] && q[1] === c[1])); if (!n.length) break; p.push(pick(n)); } if (p.length > path.length) path = p; if (path.length >= 5) break; }
    const roles = ['way'].concat(WING[type].slice(0, path.length - 2), ['seal']), rr = path.map((c, i) => sized(c[0], c[1], roles[i])), dd = rr.map((r, i) => link(i ? rr[i - 1] : hub, r));
    for (const r of rr) { r.wing = dir; r.type = type; if (done && r.role === 'fight') r.st = 2; } m.wingOf[dir] = { type, rooms: rr, seal: rr[rr.length - 1] };
    const last = dd[dd.length - 1];
    if (type === 'keys') { last.lock = 'key'; const k = side(rr.slice(0, 3), 'key'); (k || rr[0]).keyRoom = 1; if (k) k.wing = dir; }
    if (type === 'rubble') for (const D of [dd[1], dd[3]]) if (D) D.rub = 1;
    if (type === 'switch') { const a = dd[2] || last, b = last; a.sw = 'red'; if (b !== a) b.sw = 'blue'; const l1 = side([rr[0], rr[1]], 'lever') || rr[0]; l1.lv = 'red'; if (b !== a) { const l2 = side([rr[2], rr[3] || rr[2]], 'lever') || rr[2]; l2.lv = 'blue'; } const tr = side([rr[1], rr[0]], 'treasure'); if (tr) { tr.sd.sw = 'red'; tr.sd.inv = 1; tr.wing = dir; } }
    rr.forEach((r, i) => { if (r.role === 'blocks') r.pd = dd[i + 1]; });
    const tz = side(shuffle(rr.slice(0, 4)), 'treasure'); if (tz) tz.wing = dir;
  });
  // fill the rooms
  for (const r of R) {
    const corners = [[r.x, r.y], [r.x + r.w - 1, r.y], [r.x, r.y + r.h - 1], [r.x + r.w - 1, r.y + r.h - 1]]; if (r.role !== 'blocks' && r.role !== 'trap') for (const [x, y] of corners) torch(m, x, y);
    const done = r.wing && S.seal[r.wing];
    if (r.role === 'hub') { put(m, { t: 'portal', tier: 4, exit: true }, r.x + 1, r.y); put(m, { t: 'pillar', kind: 'fire', lit: true }, r.mx - 3, r.my - 2); m.spawn = { x: r.mx * TS + 8, y: (r.my + 1) * TS + 10 }; }
    else if (r.role === 'way' || r.role === 'plain') { mobs(r, 1 + tier); nodes(r, T.cave ? 5 : 2, .2); }
    else if (r.role === 'trap') { for (const yy of [r.y + 1, r.y + r.h - 2, r.y + 3]) m.ents.push({ t: 'saw', x: (r.x + 1 + (yy % 3) * 2) * TS + 8, y: yy * TS + 8, vx: (yy === r.y + 1 ? 1 : -1) * (55 + tier * 8), vy: 0 }); for (let x = r.x + 1; x < r.x + r.w - 1; x += 3) if (x !== r.mx && x !== r.mx + 1 && dfree(m, x, r.y)) put(m, { t: 'turret', dx: 0, dy: 1, cd: (x % 2) * .8 }, x, r.y); chest(r, 'room', 0, r.x + r.w - 1, r.y + r.h - 1); }
    else if (r.role === 'blocks') {
      const z = r.i + 1, open = r.pd && S.open[r.pd.id]; for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) m.zone[j * W + i] = z;
      for (const [bx, by, px, py] of [[2, 2, 3, 3], [7, 2, 7, 5], [2, 5, 4, 1]].slice(0, Math.min(3, 1 + tier))) { m.plate[(r.y + py) * W + r.x + px] = z; put(m, { t: 'block', zone: z, hx: r.x + bx, hy: r.y + by }, r.x + (open ? px : bx), r.y + (open ? py : by)); }
      put(m, { t: 'pillar', kind: 'lever', zone: z }, r.x, r.y); if (open) r.st = 2; else if (r.pd) shut(r.pd, 'plate');
    } else if (r.role === 'mini') { if (!done) { const q = dmob(m, pick(m.pool), r.mx, r.my, 1, {}); q.elite = true; q.hp *= 6; q.mhp = q.hp; q.room = r.i; } chest(r, 'room', 0, r.x + 1, r.y + r.h - 2); nodes(r, 2, .5); }
    else if (r.role === 'key') { mobs(r, 2 + tier); }
    else if (r.role === 'lever') { mobs(r, 1 + tier); }
    else if (r.role === 'treasure') { chest(r, 'room', 0); chest(r, 'room', 1, r.mx + 2, r.my); nodes(r, 4, 1); }
    else if (r.role === 'seal') { put(m, { t: 'pillar', kind: 'seal', dir: r.wing, room: r.i, lit: !done }, r.mx, r.my); if (!done) { mobs(r, 3, { wasHit: false }); const q = dmob(m, pick(m.pool), r.mx + 2, r.my + 1, 1, {}); q.elite = true; q.hp *= 6; q.mhp = q.hp; q.room = r.i; } else wayPair(m, r.wing); chest(r, 'room', 0, r.x, r.y + r.h - 1); }
    else if (r.role === 'boss') { if (!S.boss) bossRoom(m, T.boss, r.mx, r.my - 2, r.mx, r.my + 2); else if (!st('dk_' + kind)) put(m, { t: 'chest', tier, src: 'special', final: true, open: false }, r.mx, r.my + 2); }
    if (r.keyRoom) chest(r, 'key', 2, r.mx + (r.role === 'key' ? 0 : -2), r.my - (r.role === 'key' ? 0 : 1));
    if (r.lv) lever(r, r.lv);
  }
  // doors
  for (const D of Ds) {
    if (D.lock === 'key' && !S.open[D.id]) shut(D, 'key'); else if (D.lock === 'seal' && sealsOf(S) < 3) shut(D, 'seal');
    else if (D.rub && !S.open[D.id]) D.rubN = D.t.map(([x, y]) => put(m, { t: 'node', k: 'rubble', hp: NODES.rubble.hp * tier, hit: 0 }, x, y));
    else if (D.sw && (D.inv ? S.sw[D.sw] : !S.sw[D.sw])) shut(D, 'sw');
  }
  let kc = 0; for (const e of m.ents) if (e.t === 'chest' && e.src === 'key' && e.open) kc++; for (const D of Ds) if (D.lock === 'key' && S.open[D.id]) kc--; m.keys = Math.max(0, kc);
  m.chk = 0; m.rt = 0; m.tick = (m, dt) => { graphTick(m, dt); realmTick(m, dt); };
}
function wayPair(m, dir) { // a waystone in the seal room and its twin in the hub
  const h = m.hub, r = m.wingOf[dir].seal, hp = { s: [h.mx + 3, h.y + h.h - 1, -1], w: [h.x, h.my - 2, 1], e: [h.x + h.w - 1, h.my - 2, 1] }[dir], sp = [r.mx + 2, r.my - 1, 1];
  const mkW = (a, b) => { if (!m.occ[a[1] * m.w + a[0]]) put(m, { t: 'portal', tier: 4, down: true, warp: { x: b[0] * TS + 8, y: (b[1] + b[2]) * TS + 8 }, wn: a === hp ? WING_N[m.wingOf[dir].type] : 'the hub' }, a[0], a[1]); }; mkW(hp, sp); mkW(sp, hp);
}
function useWarp(e) { const p = G.p; burst(p.x, p.y - 6, ['#9be3e8', '#ffffff'], 16, 70); p.x = e.warp.x; p.y = e.warp.y; p.vx = p.vy = 0; p.inv = Math.max(p.inv, .5); G.petS = {}; sfx('kindle'); burst(p.x, p.y - 6, ['#9be3e8', '#ffffff'], 16, 70); }
function strikeSeal(e) {
  const m = G.map, S = rs(m.realm); if (S.seal[e.dir]) return;
  if (m.ents.some(o => o.t === 'mob' && !o.dead && o.room === e.room)) { float(e.x, e.y - 24, 'ITS GUARDS STILL STAND', '#e0584e'); sfx('nope'); return; }
  S.seal[e.dir] = 1; e.lit = false; const n = sealsOf(S); banner('SEAL BROKEN ' + n + '/3', n >= 3 ? 'The way to the heart of this place is open' : 'A waystone wakes. It leads back to the hub'); sfx('level'); G.shake = .5; gainXP(50 * m.tier); dropItem(m, 'glow', 60 * m.tier, e.x, e.y + 8); burst(e.x, e.y - 8, ['#f2c14e', '#ffe9a6', '#ffffff'], 30, 100);
  wayPair(m, e.dir); for (const r of m.wingOf[e.dir].rooms) if (r.role === 'fight') { r.st = 2; for (const D of r.doors) openDoor(m, D, 'fight'); } bump('seals'); save();
}
function toggleSw(col, e) {
  const m = G.map, S = rs(m.realm); S.sw[col] = !S.sw[col]; sfx('tick'); note(S.sw[col] ? 5 : 2); float(e.x, e.y - 20, col.toUpperCase() + ' GATES ' + (S.sw[col] ? 'OPEN' : 'SHUT'), SWCOL[col]); G.shake = .15;
  for (const D of m.doors) if (D.sw === col) { if (D.inv ? S.sw[col] : !S.sw[col]) m.shut(D, 'sw'); else openDoor(m, D, 'sw'); }
}
function restFire(e) { const p = G.p; if (e.used) { float(e.x, e.y - 22, 'EMBERS. COME BACK LATER', '#9aa0a8'); return; } e.used = 1; e.lit = false; p.hp = maxHP(); sfx('level'); float(e.x, e.y - 22, 'RESTED', '#f2c14e'); burst(e.x, e.y - 10, ['#f2c14e', '#e58b3a'], 20, 70); }
function realmTick(m, dt) {
  m.rt -= dt; if (m.rt > 0) return; m.rt = .3; const S = rs(m.realm), p = G.p, tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
  for (const r of m.rooms) { if (!S.seen[r.i] && Math.abs(tx - r.mx) <= 6 && Math.abs(ty - r.my) <= 5) { S.seen[r.i] = 1; if (r.role === 'way' && !S.seal[r.wing]) float(p.x, p.y - 30, WING_N[r.type].toUpperCase(), '#9be3e8'); } if (r.role === 'blocks' && r.st === 2 && r.pd) S.open[r.pd.id] = 1; }
  for (const D of m.doors) { if (S.open[D.id]) continue; if (D.lock === 'key' && !D.gates.some(g => g.lock === 'key' && !g.dead)) S.open[D.id] = 1; else if (D.rubN && D.rubN.every(n => n.dead)) S.open[D.id] = 1; else if (D.lock === 'seal' && sealsOf(S) >= 3 && D.gates.length) { openDoor(m, D, 'seal'); } }
  for (const e of m.ents) if (e.t === 'chest' && e.cid !== undefined && e.open) S.chest[e.cid] = 1;
  if (m.boss && m.boss.dead && !S.boss) S.boss = 1;
  if (!m.told && sealsOf(S) < 3) { m.told = 1; say(['Three seals hold the inner door. One lies at the end of each wing.']); }
}
function miniRooms(c) {
  const m = G.map, S = m.realm ? rs(m.realm).seen : null, k = Math.min(56 / m.w, 56 / m.h), p = G.p;
  for (const D of m.doors || []) if (!S || (S[D.a.i] && S[D.b.i])) { c.fillStyle = '#4a3d5c'; c.fillRect(Math.min(D.a.mx, D.b.mx) * k, Math.min(D.a.my, D.b.my) * k, Math.abs(D.a.mx - D.b.mx) * k + 1, Math.abs(D.a.my - D.b.my) * k + 1); }
  for (const r of m.rooms) { if (S && !S[r.i]) continue; c.fillStyle = r.role === 'hub' ? '#f2c14e' : r.role === 'seal' ? (m.realm && rs(m.realm).seal[r.wing] ? '#4fb3bf' : '#e79ac0') : r.role.startsWith('boss') ? '#e0584e' : '#8a7aa8'; c.fillRect(Math.round(r.x * k), Math.round(r.y * k), Math.max(2, Math.round(r.w * k)), Math.max(2, Math.round(r.h * k))); }
  c.fillStyle = '#ffffff'; c.fillRect(Math.round(p.x / TS * k) - 1, Math.round(p.y / TS * k) - 1, 2, 2);
}
for (const k in REALM) { DSIZE[k] = [93, 79]; GEN[k] = m => genRealm(m, k); }
FEATS.push(['seal1', 'Sealbreaker', 'Break a seal in any realm', () => [st('seals'), 1], 100], ['seal12', 'Nothing Stays Shut', 'Break all twelve seals', () => [st('seals'), 12], 1500]);
