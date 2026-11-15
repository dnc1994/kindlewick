// Two realms that play nothing like each other.
// The Glittering Deep: no rooms. Solid earth you tunnel through with your pick; what you dig stays dug.
// The Sliding Temple: no fighting in the halls. Polished floors carry you until something stops you.
// ---------- the Deep: digging ----------
const DIRT = [ // name, toughness, pick tier needed, drop, colour of the flecks
  ['Earth', 3, 0, ['stone', .25]], ['Hard rock', 18, 2, ['stone', 1]], ['Coal seam', 6, 0, ['coal', 1]], ['Iron seam', 8, 1, ['ironore', 1]], ['Gold seam', 11, 2, ['goldore', 1]], ['Gem seam', 10, 1, ['deepgem', 1]], ['Bedrock', 0, 9, null], ['Sealed rock', 0, 9, null], ['Earth', 3, 0, ['stone', .25]]];
const DIRT_COL = [null, null, ['#1a1423', '#3b2f4a'], ['#c7d0d9', '#9aa0a8'], ['#f2c14e', '#ffe9a6'], ['#e58b3a', '#ffe9a6']];
function buildDeep(m, S) {
  const W = m.w, H = m.h, tier = m.tier, K = m.dkind = new Uint8Array(W * H), sd = G.seed + 91;
  Object.assign(m, { realm: 'mine', dig: true, dark: .78, tint: null, ts: RT.mine, rooms: [], doors: [], seeded: [], told: 1, pool: REALM.mine.mobs, dirtE: {} }); m.tiles.fill(T_WALL);
  if (!G.umined || G.umined.day !== G.day) G.umined = { day: G.day, s: {} };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = y / H, h = hash2(x, y, sd); let k = 0;
    if (x < 2 || y < 2 || x > W - 3 || y > H - 3) k = 6; else if (vnoise(x / 4.2, y / 4.2, sd) > .72 - d * .12) k = 1; else if (h < .05) k = 2; else if (h < .05 + .03 + d * .03) k = 3; else if (h < .08 + d * .03 + d * .05) k = 4; else if (h < .105 + d * .11) k = 5; else if (h > .985) k = 8;
    K[i] = k; }
  const cave = (cx, cy, rx, ry, keep) => { for (let y = cy - ry - 1; y <= cy + ry + 1; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) { const q = ((x - cx) / (rx + .3)) ** 2 + ((y - cy) / (ry + .3)) ** 2, i = y * W + x; if (q < 1) { m.tiles[i] = T_FLOOR; K[i] = 0; } else if (keep && q < 2.4) K[i] = keep; else if (K[i] === 1 && q < 1.9) K[i] = 0; } };
  cave(32, 6, 5, 3); put(m, { t: 'portal', tier: 4, exit: true }, 29, 4); put(m, { t: 'pillar', kind: 'fire', lit: true }, 35, 4); put(m, { t: 'pillar', kind: 'res', realm: 'mine' }, 34, 7); m.spawn = { x: 32 * TS + 8, y: 6 * TS + 10 }; torch(m, 28, 6); torch(m, 36, 6);
  m.lode = []; const spots = [[10 + rint(0, 6), 24 + rint(0, 8)], [48 + rint(0, 6), 26 + rint(0, 8)], [24 + rint(0, 14), 40 + rint(0, 4)]];
  spots.forEach(([x, y], n) => { cave(x, y, 3, 2); if (!S.ls[n]) { const e = put(m, { t: 'node', k: 'lodestone', hp: NODES.lodestone.hp * tier, hit: 0, ls: n }, x, y); m.lode.push(e); for (const dx of [-2, 2]) dmob(m, 'orebiter', x + dx, y + 1, 1, {}); } else torch(m, x, y); });
  for (let n = 0; n < 9; n++) { const x = 6 + rint(0, W - 13), y = 14 + rint(0, H - 30); if (Math.abs(x - 32) < 10 && y > 46) continue; cave(x, y, 2, 1 + (n % 2)); if (n % 3 === 0) { if (dfree(m, x, y)) put(m, { t: 'chest', tier, src: 'room', open: !!S.chest[900 + n], cid: 900 + n }, x, y); } else if (n % 3 === 1) { for (const dx of [-1, 1]) dmob(m, 'glowbat', x + dx, y, 1, {}); } else { const id = 'mine:' + n; if (!G.umined.s[id] && dfree(m, x, y)) m.seeded.push([id, put(m, { t: 'node', k: 'v_deepgem', hp: 16, hit: 0, gild: true }, x, y)]); } }
  const mx = 6 + rint(0, 12) + (rint(0, 1) ? 34 : 0), my = 44 + rint(0, 8); cave(mx, my, 3, 2); if (!G.umined.s['mine:ml']) m.seeded.push(['mine:ml', put(m, { t: 'node', k: 'motherlode', hp: NODES.motherlode.hp * tier, hit: 0 }, mx, my)]);
  cave(32, 55, 7, 4, S.unsealed ? 0 : 7); if (!S.boss) bossRoom(m, 'lodemaw', 32, 53, 32, 57); else if (!st('dk_mine')) put(m, { t: 'chest', tier, src: 'special', final: true, open: false }, 32, 57); for (const dx of [-5, 5]) torch(m, 32 + dx, 55);
  for (const i of S.dugT) if (K[i] < 6) { m.tiles[i] = T_FLOOR; } for (const i of S.torch || []) torch(m, i % W, (i / W) | 0);
  m.hum = 3; m.tick = deepTick;
}
function digTarget(useMouse) {
  const m = G.map, p = G.p, W = m.w, tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS); let [dx, dy] = inputDir();
  if (useMouse) { const ax = INP.wx - p.x, ay = INP.wy - (p.y - 5); if (Math.abs(ax) > Math.abs(ay)) { dx = Math.sign(ax); dy = 0; } else { dx = 0; dy = Math.sign(ay); } }
  else if (dx && dy) dy = 0; if (!dx && !dy) { dx = m.ldx || 0; dy = m.ldy === undefined ? 1 : m.ldy; } m.ldx = dx; m.ldy = dy;
  const x = tx + dx, y = ty + dy, i = y * W + x; if (m.tiles[i] !== T_WALL) return null;
  return m.dirtE[i] = m.dirtE[i] || { t: 'dirt', i, tx: x, ty: y, x: x * TS + 8, y: y * TS + 14, hp: DIRT[m.dkind[i]][1] };
}
function digHit(e) {
  const m = G.map, p = G.p, k = m.dkind[e.i], d = DIRT[k], S = rs('mine'); p.swing = .2; p.cd = blazing() ? .13 : .22; p.tool = 'pick'; p.sa = Math.atan2(e.y - 8 - (p.y - 5), e.x - p.x);
  if (d[2] > p.gear.pick) { if (G.time - (e.warn || -9) > 1.2) { e.warn = G.time; float(e.x, e.y - 18, k === 7 ? 'SEALED. BREAK THE THREE LODESTONES' : k === 6 ? 'BEDROCK' : 'NEEDS ' + TIER_NAME[d[2]] + ' PICK', '#e0584e'); sfx('nope'); } return; }
  e.hp -= GEAR.pick.val[p.gear.pick] * (blazing() ? 2 : 1) * (1 + tk('pick') / 100); burst(e.x, e.y - 8, DIRT_COL[k] || ['#7a5a40', '#5c432f'], 4, 50); sfx('chop'); addBlaze(.6);
  if (e.hp > 0) return;
  m.tiles[e.i] = T_FLOOR; delete m.dirtE[e.i]; S.dugT.push(e.i); bump('dug'); burst(e.x, e.y - 8, ['#7a5a40', '#8f6b4c', '#5c432f'], 10, 70); gainXP(k > 1 ? 3 : .4);
  if (d[3] && Math.random() <= d[3][1]) dropItem(m, d[3][0], k > 1 ? rint(1, 2) + (has('keen') && Math.random() < .25 ? 1 : 0) : 1, e.x, e.y - 6);
  if (k === 8) { const q = spawnMob(m, 'orebiter', e.x, e.y - 4, { wasHit: true }); float(e.x, e.y - 22, 'SOMETHING WAS SLEEPING HERE', '#e0584e'); sfx('nope'); burst(q.x, q.y, ['#8a5a3c', '#3a2548'], 12, 60); }
}
function deepTick(m, dt) {
  realmTick(m, dt); m.hum -= dt; if (m.hum > 0) return; m.hum = 7; const S = rs('mine'), p = G.p;
  if (!S.set && G.umined.s['mine:ml'] === undefined && m.seeded.some(([id, e]) => id === 'mine:ml' && e.dead)) { S.set = 1; bump('sets'); }
  if (!S.hintD) { S.hintD = 1; say(['No halls down here. Only earth. Face it and dig.', 'Three lodestones hum somewhere in the rock. Follow the hum.']); }
  for (const e of m.lode) if (e.dead && !S.ls[e.ls]) { S.ls[e.ls] = 1; const n = Object.keys(S.ls).length; banner('LODESTONE ' + n + '/3', n >= 3 ? 'Far below, sealed rock cracks open' : 'The hum shifts'); bump('seals'); sfx('level'); G.shake = .5; }
  if (Object.keys(S.ls).length >= 3 && !S.unsealed) { S.unsealed = 1; for (let i = 0; i < m.dkind.length; i++) if (m.dkind[i] === 7) m.dkind[i] = 0; }
  let best = null, bd = 1e9; for (const e of m.lode) if (!e.dead) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } }
  const tgt = best || (S.boss ? null : { x: 32 * TS, y: 55 * TS }); if (!tgt) return; const a = Math.atan2(tgt.y - p.y, tgt.x - p.x), dir = ['EAST', 'SOUTH-EAST', 'SOUTH', 'SOUTH-WEST', 'WEST', 'NORTH-WEST', 'NORTH', 'NORTH-EAST'][Math.round(a / (Math.PI / 4) + 8) % 8];
  if (Math.hypot(tgt.x - p.x, tgt.y - p.y) > 90) float(p.x, p.y - 30, (best ? 'THE ROCK HUMS TO THE ' : 'SOMETHING STIRS TO THE ') + dir, best ? '#e58b3a' : '#e0584e');
}
function drawDirt(m, tx, ty, sx, sy) {
  const i = ty * m.w + tx, k = m.dkind[i], e = m.dirtE[i];
  if (k === 1) { X.fillStyle = 'rgba(60,62,74,.75)'; X.fillRect(sx, sy, 16, 16); X.fillStyle = '#8a8d98'; X.fillRect(sx + 2, sy + 2, 6, 4); X.fillRect(sx + 9, sy + 8, 5, 5); X.fillStyle = '#3b3d48'; X.fillRect(sx + 2, sy + 6, 6, 1); X.fillRect(sx + 9, sy + 13, 5, 1); }
  else if (k === 6) { X.fillStyle = 'rgba(10,8,16,.8)'; X.fillRect(sx, sy, 16, 16); }
  else if (k === 7) { X.fillStyle = 'rgba(90,20,30,.55)'; X.fillRect(sx, sy, 16, 16); X.fillStyle = '#e0584e'; X.fillRect(sx + 3, sy + 4, 1, 6); X.fillRect(sx + 4, sy + 9, 5, 1); X.fillRect(sx + 11, sy + 3, 1, 5); }
  else if (DIRT_COL[k]) { const c = DIRT_COL[k]; X.fillStyle = c[0]; for (const [a, b] of [[3, 3], [10, 5], [6, 10], [12, 12]]) X.fillRect(sx + a, sy + b, 2, 2); X.fillStyle = c[1]; X.fillRect(sx + 3, sy + 3, 1, 1); X.fillRect(sx + 10, sy + 5, 1, 1); X.fillRect(sx + 12, sy + 12, 1, 1); }
  if (e && e.hp < DIRT[k][1]) { const f = 1 - e.hp / DIRT[k][1]; X.fillStyle = '#1a1423'; X.fillRect(sx + 7, sy + 2, 1, 4 + f * 8); X.fillRect(sx + 4, sy + 7, 3 + f * 6, 1); if (f > .5) X.fillRect(sx + 10, sy + 9, 1, 5); }
}
// ---------- the Temple: sliding ----------
function slideStep(p, m, dt, ix, iy) {
  const tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS), i = ty * m.w + tx;
  const start = (dx, dy) => { let x = tx, y = ty; while (!solid(m, x + dx, y + dy)) { x += dx; y += dy; if (!m.slick[y * m.w + x]) break; } if (x === tx && y === ty) { if (G.time - (p.slB || 0) > .3) { p.slB = G.time; sfx('nope'); } p.slRest = true; return; } p.sl = { x: x * TS + 8, y: y * TS + 10, dx, dy }; p.x = tx * TS + 8 + (dx ? p.x - (tx * TS + 8) : 0); p.y = ty * TS + 10 + (dy ? p.y - (ty * TS + 10) : 0); p.slRest = false; sfx('dash'); bump('slides'); if (dx) p.face = dx; };
  if (p.sl) { const s = p.sl, step = 200 * dt, d = Math.hypot(s.x - p.x, s.y - p.y); p.dashT = 0; p.vx = p.vy = 0; p.walk = 0;
    if (d <= step) { p.x = s.x; p.y = s.y; p.sl = null; p.slRest = !!m.slick[Math.floor(p.y / TS) * m.w + Math.floor(p.x / TS)]; sfx('step'); burst(p.x + s.dx * 6, p.y - 4 + s.dy * 6, ['#f4ecd8', '#c2aa68'], 5, 40); slideLand(m, p); }
    else { p.x += (s.x - p.x) / d * step; p.y += (s.y - p.y) / d * step; if (Math.random() < .5) G.fx.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .25, col: '#f4ecd880', g: 0, sz: 2 }); } return true; }
  if (!m.slick[i]) { p.slRest = false; return false; }
  if (!p.slRest) { const vx = p.dashT > 0 ? p.dx : p.vx || 0, vy = p.dashT > 0 ? p.dy : p.vy || 0; p.dashT = 0; p.vx = p.vy = 0; if (Math.abs(vx) < .1 && Math.abs(vy) < .1) { p.slRest = true; return true; } if (Math.abs(vx) > Math.abs(vy)) start(Math.sign(vx), 0); else start(0, Math.sign(vy)); return true; }
  p.dashT = 0; p.vx = p.vy = 0;
  if (Math.abs(ix) > .4 || Math.abs(iy) > .4) { if (Math.abs(ix) > Math.abs(iy)) start(Math.sign(ix), 0); else start(0, Math.sign(iy)); }
  return true;
}
function slideLand(m, p) { const i = Math.floor(p.y / TS) * m.w + Math.floor(p.x / TS), z = m.pad ? m.pad[i] : 0, S = rs('temple'); if (!z) return;
  if (z < 100) { const c = m.chambers[z - 1]; if (S.pz[c.id]) return; S.pz[c.id] = 1; openDoor(m, c.D); banner('THE WAY OPENS', ['A first step', 'Further in', 'The seal lies ahead'][c.lv]); sfx('level'); G.shake = .3; gainXP(40 + c.lv * 30); burst(p.x, p.y - 6, ['#f2c14e', '#ffe9a6'], 24, 80); }
  else if (!S.gl[z]) { S.gl[z] = 1; dropItem(m, 'glyph', 3, p.x, p.y - 6); dropItem(m, 'glow', 60, p.x, p.y - 6); float(p.x, p.y - 26, 'A HIDDEN GLYPH', '#ffe9a6'); sfx('chest'); if (Object.keys(S.gl).length >= 6) { S.set = 1; bump('sets'); banner('EVERY GLYPH FOUND', 'The floors have no more secrets'); } }
}
function slidePuzzle(lv, wantSecret) { // random rocks on an 11x7 polished floor; a breadth-first search proves the pad can be reached, and how many slides it takes
  const PW = 11, PH = 7, N = PW * PH, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let best = null;
  for (let t = 0; t < 1500; t++) {
    const rock = new Uint8Array(N); for (let n = 0; n < 9 + lv * 3; n++) rock[rint(0, N - 1)] = 1;
    const slide = (x, y, dx, dy) => { for (;;) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= PW || ny >= PH) return -1; if (rock[ny * PW + nx]) return y * PW + x; x = nx; y = ny; } };
    const dist = new Int16Array(N).fill(-1), q = [];
    const enter = (x, y, dx, dy) => { if (rock[y * PW + x]) return; const s = slide(x, y, dx, dy); if (s >= 0 && dist[s] < 0) { dist[s] = 1; q.push(s); } };
    for (let y = 0; y < PH; y++) { enter(0, y, 1, 0); enter(PW - 1, y, -1, 0); } for (let x = 0; x < PW; x++) { enter(x, 0, 0, 1); enter(x, PH - 1, 0, -1); }
    for (let h = 0; h < q.length; h++) { const c = q[h]; for (const [dx, dy] of D4) { const s = slide(c % PW, (c / PW) | 0, dx, dy); if (s >= 0 && s !== c && dist[s] < 0) { dist[s] = dist[c] + 1; q.push(s); } } }
    let g = -1, gd = 0, s2 = -1; for (let c = 0; c < N; c++) if (dist[c] > gd) { gd = dist[c]; g = c; } if (g < 0) continue;
    for (let c = 0; c < N; c++) if (c !== g && dist[c] >= Math.max(2, gd - 1) && (s2 < 0 || Math.random() < .3)) s2 = c;
    if (!best || gd > best.moves) best = { rock, goal: g, moves: gd, secret: wantSecret ? s2 : -1 }; if (gd >= 3 + lv) break;
  }
  return best;
}
function buildTemple(m, S) {
  const W = m.w, tier = m.tier, R = [], Ds = [];
  Object.assign(m, { realm: 'temple', dark: .38, tint: null, ts: RT.temple, rooms: R, doors: Ds, seeded: [], pool: REALM.temple.mobs, slick: new Uint8Array(W * m.h), pad: new Uint8Array(W * m.h), chambers: [], wingOf: {}, need: 1, keys: 0 }); m.tiles.fill(T_VOID);
  const room = (x, y, w, h, role, ex) => { const r = Object.assign({ i: R.length, x, y, w, h, mx: x + (w >> 1), my: y + (h >> 1), role, doors: [], st: 0 }, ex); dcarve(m, x, y, w, h); R.push(r); return r; };
  const door = (a, b, t, lock, open) => { const D = { id: Ds.length, a, b, gates: [], t, lock }; Ds.push(D); if (!open) for (const [x, y] of t) D.gates.push(put(m, { t: 'gate', lock, door: D, col: lock === 'seal' ? 'seal' : null }, x, y)); return D; };
  m.shut = () => { };
  const hub = m.hub = room(31, 41, 13, 7, 'hub'); put(m, { t: 'portal', tier: 4, exit: true }, 32, 41); put(m, { t: 'pillar', kind: 'fire', lit: true }, 34, 42); put(m, { t: 'pillar', kind: 'res', realm: 'temple' }, 40, 42); m.spawn = { x: 37 * TS + 8, y: 44 * TS + 10 };
  for (const [x, y] of [[31, 41], [43, 41], [31, 47], [43, 47]]) torch(m, x, y);
  [['w', 13], ['s', 37], ['e', 61]].forEach(([dir, cx], hi) => {
    if (dir === 's') dcarve(m, 37, 39, 2, 2); else if (dir === 'w') { dcarve(m, 13, 44, 19, 2); dcarve(m, 13, 39, 2, 7); } else { dcarve(m, 43, 44, 20, 2); dcarve(m, 61, 39, 2, 7); }
    let prev = hub; const done = !!S.seal[dir];
    [30, 19, 8].forEach((y0, lv) => {
      const id = hi * 3 + lv, r = room(cx - 6, y0, 13, 9, 'slide', { wing: dir, type: 'slide' }), z = id + 1, pz = slidePuzzle(lv, lv > 0), ox = cx - 5, oy = y0 + 1;
      for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++) { const i = (oy + y) * W + ox + x; m.slick[i] = 1; if (pz.rock[y * 11 + x]) put(m, { t: 'pillar', kind: 'menhir' }, ox + x, oy + y); }
      m.pad[(oy + ((pz.goal / 11) | 0)) * W + ox + pz.goal % 11] = z; if (pz.secret >= 0) m.pad[(oy + ((pz.secret / 11) | 0)) * W + ox + pz.secret % 11] = 100 + id;
      dcarve(m, cx, y0 - 2, 2, 2); const D = door(r, null, [[cx, y0 - 1], [cx + 1, y0 - 1]], 'plate', !!S.pz[id]); m.chambers[id] = { id, lv, D, r, moves: pz.moves }; if (prev !== hub) prev.c.D.b = r; r.c = m.chambers[id]; prev = r;
      for (const [x, y] of [[cx - 6, y0], [cx + 6, y0], [cx - 6, y0 + 8], [cx + 6, y0 + 8]]) torch(m, x, y);
    });
    const sr = room(cx - 4, 1, 9, 5, 'seal', { wing: dir, type: 'slide' }); prev.c.D.b = sr; m.wingOf[dir] = { type: 'slide', rooms: [], seal: sr };
    put(m, { t: 'pillar', kind: 'seal', dir, room: sr.i, lit: !done }, sr.mx, sr.my); if (!done) { for (const dx of [-3, 3]) dmob(m, 'idol', sr.mx + dx, sr.my, 1, {}).room = sr.i; const q = dmob(m, 'scarab', sr.mx, sr.my + 1, 1, {}); q.elite = true; q.hp *= 6; q.mhp = q.hp; q.room = sr.i; } else wayPair(m, dir);
    put(m, { t: 'chest', tier, src: 'room', open: !!S.chest[800 + hi], cid: 800 + hi }, sr.x, sr.y);
  });
  for (const D of Ds) if (!D.b) D.b = D.a;
  dcarve(m, 37, 48, 2, 2); const hall = room(29, 50, 17, 9, 'boss'); door(hub, hall, [[37, 48], [38, 48]], 'seal', sealsOf(S) >= 3);
  for (const [x, y] of [[31, 52], [40, 52], [35, 55]]) for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) m.slick[(y + j) * W + x + i] = 1;
  if (!S.boss) bossRoom(m, 'keystone', 37, 53, 37, 57); else if (!st('dk_temple')) put(m, { t: 'chest', tier, src: 'special', final: true, open: false }, 37, 57);
  for (const [x, y] of [[20, 44], [52, 45], [14, 41], [62, 41]]) dmob(m, 'scarab', x, y, 1, {});
  m.rt = 0; m.tick = (m, dt) => { realmTick(m, dt); if (!S.hintSl && m.slick[Math.floor(G.p.y / TS) * W + Math.floor(G.p.x / TS)]) { S.hintSl = 1; say(['The floor is polished like glass. You will not stop until something stops you.', 'Come to rest on the golden tile. The dark arrow on it shows which way you must be moving to stop there.']); } };
}
function drawSlick(m, tx, ty, sx, sy, t) {
  const i = ty * m.w + tx; if (!m.slick[i]) return; X.fillStyle = 'rgba(190,225,235,.20)'; X.fillRect(sx, sy, 16, 16); X.fillStyle = 'rgba(255,255,255,.35)'; const o = (tx * 5 + ty * 3) % 9; X.fillRect(sx + 2 + o, sy + 3, 3, 1); X.fillRect(sx + 1 + o, sy + 4, 1, 1); X.fillRect(sx + 9 - o % 5, sy + 11, 4, 1);
  const z = m.pad ? m.pad[i] : 0; if (z && z < 100) { const on = rs('temple').pz[z - 1], g = .6 + Math.sin(t * 4) * .2; X.fillStyle = on ? '#4fb3bf' : `rgba(242,193,78,${g})`; X.fillRect(sx + 2, sy + 2, 12, 12); X.fillStyle = on ? '#9be3e8' : '#ffe9a6'; X.fillRect(sx + 5, sy + 5, 6, 6); if (!on) { X.fillStyle = '#7a4a10'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (solid(m, tx + dx, ty + dy)) { X.fillRect(sx + 7 - dx * 3, sy + 7 - dy * 3, 2, 2); X.fillRect(sx + 7, sy + 7, 2, 2); X.fillRect(sx + 6 + dx * 4 - Math.abs(dy), sy + 6 + dy * 4 - Math.abs(dx), 2 + Math.abs(dy) * 2, 2 + Math.abs(dx) * 2); } } }
}
// ---------- wiring ----------
Object.assign(DKINDS.mine, { d: 'Solid earth. Dig your own way down' }); Object.assign(DKINDS.temple, { d: 'Polished floors. You stop when something stops you' });
DSIZE.mine = [64, 64]; DSIZE.temple = [75, 61];
