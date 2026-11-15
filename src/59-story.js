// The three story dungeons, each its own game.
// Root Hollow: fire. The cave is choked with dry roots; you are a candle. Touch one and watch it spread.
// Cinder Vault: a run. A wall of fire follows you down a long hall; break through what is in the way.
// The Gloom Heart: a siege. One arena, the Heart shielded in the middle, four veins to cut while it fights back.
SPR.root = tintSpr(SPR.bush, '#b8823c', .6); NODES.slag = { n: 'Slag', hp: 7, tier: 0, xp: 2, drops: [['stone', 1, 2, .6], ['coal', 1, 1, .3]] }; MAT.slag = 's'; SPR.slag = tintSpr(SPR.rock, '#7a3020', .55);
NODES.vein = { n: 'Gloom Vein', hp: 60, tier: 1, xp: 40, drops: [['essence', 3, 5, 1], ['glow', 30, 50, 1]], light: 26 }; MAT.vein = 'c'; SPR.vein = tintSpr(SPR.crystal, '#6f4a9c', .75);
Object.assign(PSPR, { root: () => SPR.root }); PLABEL.root = 'LIGHT IT'; PSTRIKE.root = e => { if (!e.burn) { e.burn = .3; e.lit = true; sfx('kindle'); } };
function storyBase(tier, W, H) { const D = DUNGEONS[tier], m = newMap(W, H, 'dun'); m.tiles.fill(T_VOID); m.tier = tier; m.name = D.n; m.story = tier; return m; }
function bfsDist(m, s) { const W = m.w, d = new Int16Array(W * m.h).fill(-1), q = [s]; d[s] = 0; for (let h = 0; h < q.length; h++) for (const k of [1, -1, W, -W]) { const n = q[h] + k; if (d[n] < 0 && m.tiles[n] === T_FLOOR) { d[n] = d[q[h]] + 1; q.push(n); } } m.dist = d; return q; }
// ---------- Root Hollow ----------
function genRootHollow() {
  const m = storyBase(1, 50, 38), D = DUNGEONS[1], W = m.w; genCave(m); m.dark = .55; m.ts = RT.mine;
  const s = m.region[0], order = bfsDist(m, s), far = order[order.length - 1], fx = far % W, fy = (far / W) | 0, maxD = m.dist[far];
  ellipseRoom(m, fx, fy, 5, 4); ellipseRoom(m, s % W, (s / W) | 0, 3, 2); bfsDist(m, s);
  m.spawn = { x: (s % W) * TS + 8, y: ((s / W) | 0) * TS + 10 }; put(m, { t: 'portal', tier: 4, exit: true }, s % W, ((s / W) | 0) - 1);
  for (const i of order) { const d = m.dist[i], x = i % W, y = (i / W) | 0; if (d < 5 || Math.hypot(x - fx, y - fy) < 6 || m.occ[i]) continue; const band = d % 13 >= 9 && d % 13 <= 11 && d < maxD - 4; if (band || hash2(x, y, G.seed + 5) < .13) put(m, { t: 'pillar', kind: 'root', lit: false }, x, y); }
  for (let n = 0; n < 16; n++) { const i = order[rint(20, order.length - 30)], x = i % W, y = (i / W) | 0; if (m.occ[i] || m.dist[i] < 8) continue; if (n % 4 === 0) dnode(m, x, y, D.ores, .3); else dmob(m, pick(D.mobs), x, y, 1); }
  m.boss = spawnMob(m, D.boss, fx * TS + 8, fy * TS + 8, { boss: true }); m.bossRoom = { mx: fx, my: fy + 2 };
  m.tick = (m, dt) => { const p = G.p; if (!m.told) { m.told = 1; say(['Dry roots, everywhere. You are a candle.', 'Touch one. Then step back.']); }
    for (const e of m.ents) if (e.burn > 0 && !e.dead) { e.burn -= dt; if (Math.random() < .5) G.fx.push({ x: e.x + rnd(-6, 6), y: e.y - 8, vx: rnd(-8, 8), vy: -30, life: .4, col: pick(['#f2c14e', '#e58b3a', '#e0584e']), g: 0, sz: 2 }); if (e.burn > 0) continue;
      kill(m, e); burst(e.x, e.y - 6, ['#e58b3a', '#3b2f4a', '#f2c14e'], 8, 60); bump('burnt'); for (const k of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) { const o = m.occ[e.ty * W + e.tx + k]; if (o && o.kind === 'root' && !o.burn) { o.burn = .16 + Math.random() * .14; o.lit = true; } }
      for (const o of m.ents) if (o.t === 'mob' && !o.dead && !o.boss && Math.hypot(o.x - e.x, o.y - e.y) < 22) hitMob(m, o, 10); if (Math.hypot(p.x - e.x, p.y - 4 - (e.y - 6)) < 15) hurt(1, e.x, e.y); } };
  wallify(m); return m;
}
// ---------- Cinder Vault ----------
function genCinderRun() {
  const m = storyBase(2, 76, 40), D = DUNGEONS[2], W = m.w; m.dark = .5; m.safe = new Uint8Array(W * m.h); m.ts = { floor: RT.maze.floor, wall: tintSpr(RT.mine.wall, '#7a2018', .45) };
  const safe = (x, y, w, h) => { dcarve(m, x, y, w, h); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m.safe[j * W + i] = 1; for (const [a, b] of [[x, y], [x + w - 1, y]]) torch(m, a, b); };
  safe(2, 4, 6, 5); dcarve(m, 8, 4, 58, 5); safe(66, 4, 7, 11); dcarve(m, 9, 16, 57, 5); dcarve(m, 66, 15, 7, 6); for (let j = 15; j < 21; j++) for (let i = 66; i < 73; i++) m.safe[j * W + i] = 1;
  safe(2, 16, 7, 11); dcarve(m, 2, 27, 7, 6); for (let j = 27; j < 33; j++) for (let i = 2; i < 9; i++) m.safe[j * W + i] = 1; dcarve(m, 9, 28, 49, 5); safe(58, 24, 16, 13);
  m.spawn = { x: 4 * TS + 8, y: 6 * TS + 10 }; put(m, { t: 'portal', tier: 4, exit: true }, 3, 4); m.back = { x: m.spawn.x, y: m.spawn.y };
  [[4, 12, 62, 1], [16, 62, 12, -1], [28, 12, 54, 1]].forEach(([y0, xa, xb, dir], sec) => { let n = 0; for (let x = xa; dir > 0 ? x <= xb : x >= xb; x += dir * 6, n++) {
    if (n % 3 === 0) { for (let j = 0; j < 5; j++) put(m, { t: 'node', k: 'slag', hp: NODES.slag.hp * (1 + sec * .5), hit: 0 }, x, y0 + j); }
    else if (n % 3 === 1) { for (let j = 0; j < 2 + sec; j++) dmob(m, pick(D.mobs), x, y0 + 1 + j, 1, { wasHit: true }); }
    else { const up = n % 2 === 0, ay = up ? y0 - 2 : y0 + 5; dcarve(m, x, ay, 2, 2); if (dfree(m, x, up ? ay : ay + 1)) put(m, { t: 'chest', tier: 2, src: 'room', open: false }, x, up ? ay : ay + 1); for (let j = 1; j < 4; j += 2) put(m, { t: 'node', k: 'slag', hp: NODES.slag.hp, hit: 0 }, x + 3, y0 + j); } } });
  bfsDist(m, 6 * W + 4); m.fire = -9; m.fireRun = false;
  m.boss = spawnMob(m, D.boss, 67 * TS + 8, 29 * TS + 8, { boss: true }); m.bossRoom = { mx: 67, my: 32 };
  m.tileFx = (m, tx, ty, sx, sy, t) => { const d = m.dist[ty * W + tx]; if (!m.fireRun || d < 0 || d > m.fire) return; const edge = m.fire - d < 2.5, f = Math.sin(t * 9 + tx * 1.7 + ty) * .5 + .5; X.fillStyle = edge ? `rgba(255,${200 + f * 40 | 0},120,.85)` : `rgba(${200 + f * 40 | 0},70,30,.75)`; X.fillRect(sx, sy, 16, 16); X.fillStyle = edge ? '#ffffff' : '#f2c14e'; X.fillRect(sx + 3 + f * 6, sy + 4, 3, 5); X.fillRect(sx + 10 - f * 4, sy + 9, 2, 4); };
  m.tick = (m, dt) => { const p = G.p, i = Math.floor(p.y / TS) * W + Math.floor(p.x / TS), pd = m.dist[i];
    if (m.safe[i]) { if (m.fireRun) { m.fireRun = false; float(p.x, p.y - 28, 'SAFE', '#8fd06a'); sfx('level'); $('boss').style.display = 'none'; } m.back = { x: p.x, y: p.y }; return; }
    if (!m.fireRun) { m.fireRun = true; m.fire = pd - 8; m.v = 2.5; float(p.x, p.y - 28, 'RUN', '#e0584e'); sfx('nope'); G.shake = .4; if (!m.told) { m.told = 1; say(['The Vault is lit behind you. It is coming.', 'Do not stop for everything.']); } }
    m.v = Math.min(3.5, m.v + dt * .02); m.fire += dt * m.v; if (m.boss && !m.boss.woke) { $('boss').style.display = 'block'; $('bossn').textContent = 'The fire is behind you'; $('bossf').style.width = clamp(100 - (pd - m.fire) * 9, 0, 100) + '%'; }
    for (const e of m.ents) if (e.t === 'mob' && !e.dead && !e.boss) { const d = m.dist[Math.floor(e.y / TS) * W + Math.floor(e.x / TS)]; if (d >= 0 && d < m.fire) { burst(e.x, e.y - 4, ['#e58b3a', '#f2c14e'], 8, 50); kill(m, e); } }
    if (pd >= 0 && pd <= m.fire) { m.fireRun = false; p.hp = Math.max(1, p.hp - 1); burst(p.x, p.y - 6, ['#e58b3a', '#f2c14e', '#ffffff'], 24, 90); p.x = m.back.x; p.y = m.back.y; p.vx = p.vy = p.kx = p.ky = 0; p.inv = 1.5; G.petS = {}; G.shake = .5; sfx('hurt'); banner('CAUGHT BY THE FIRE', 'Back to the last safe room, one heart lighter. What you broke stays broken.'); bump('burned'); $('boss').style.display = 'none'; } };
  wallify(m); return m;
}
// ---------- The Gloom Heart ----------
function genHeartSiege() {
  const m = storyBase(3, 45, 40), D = DUNGEONS[3], W = m.w, cx = 22, cy = 16; m.dark = .6; m.ts = RT.maze;
  ellipseRoom(m, cx, cy, 15, 11); dcarve(m, cx - 1, 27, 3, 6); dcarve(m, cx - 3, 32, 7, 5); m.spawn = { x: cx * TS + 8, y: 34 * TS + 10 }; put(m, { t: 'portal', tier: 4, exit: true }, cx - 3, 32); torch(m, cx + 3, 32); torch(m, cx - 3, 36); torch(m, cx + 3, 36);
  m.veins = []; for (const [dx, dy] of [[-12, 0], [12, 0], [0, -9], [-8, -7], [8, -7]].slice(0, 4)) { const x = cx + dx, y = cy + dy; m.veins.push(put(m, { t: 'node', k: 'vein', hp: NODES.vein.hp, hit: 0 }, x, y)); for (const o of [-1, 1]) dmob(m, pick(D.mobs), x + o, y + 1, 1); torch(m, x, y - 1); }
  const b = m.boss = spawnMob(m, D.boss, cx * TS + 8, cy * TS + 8, { boss: true, shield: true }); m.bossRoom = { mx: cx, my: cy + 3 }; m.cut = 0;
  m.tick = (m, dt) => { const p = G.p; if (!m.told && p.y < 27 * TS) { m.told = 1; b.wasHit = true; say(['The Heart. It is fed by four veins.', 'It will not let you cut them quietly.']); }
    const left = m.veins.filter(v => !v.dead).length; if (4 - left > m.cut) { m.cut = 4 - left; G.shake = .5; sfx('level');
      if (left) { banner('VEIN CUT ' + m.cut + '/4', 'The Heart shudders'); for (let i = 0; i < 2 + m.cut; i++) { const a = rnd(6.28), q = spawnMob(m, pick(D.mobs), b.x + Math.cos(a) * 40, b.y + Math.sin(a) * 30, { wasHit: true }); burst(q.x, q.y - 4, ['#6f4a9c', '#3a2548'], 10, 50); } }
      else { b.shield = false; banner('THE HEART IS BARE', 'Now it can be hurt'); burst(b.x, b.y - 10, ['#b58ad6', '#ffffff'], 40, 120); } }
    if (b.shield && !b.dead && Math.random() < .3) { const a = rnd(6.28); G.fx.push({ x: b.x + Math.cos(a) * 16, y: b.y - 10 + Math.sin(a) * 14, vx: 0, vy: 0, life: .3, col: '#b58ad6', g: 0, sz: 2 }); } };
  wallify(m); return m;
}
function genDungeon(tier) { return tier === 1 ? genRootHollow() : tier === 2 ? genCinderRun() : genHeartSiege(); }
