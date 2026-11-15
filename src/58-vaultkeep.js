// The Clockwork Vault: a timing course. Nothing to fight, nothing to solve; read the machine and move through it.
// The Hollow Keep: stealth. Warders cannot be beaten from the front; stay out of sight, snuff the lamps, get behind them.
// ---------- the Vault ----------
function buildVault(m, S) {
  const W = m.w, tier = m.tier, R = [], Ds = [];
  Object.assign(m, { realm: 'vault', dark: .45, tint: null, ts: RT.vault, rooms: R, doors: Ds, seeded: [], pool: REALM.vault.mobs, wingOf: {}, need: 1, keys: 0, cps: [], course: 40 * TS }); m.tiles.fill(T_VOID); m.shut = () => { };
  const room = (x, y, w, h, role, ex) => { const r = Object.assign({ i: R.length, x, y, w, h, mx: x + (w >> 1), my: y + (h >> 1), role, doors: [], st: 0 }, ex); dcarve(m, x, y, w, h); R.push(r); return r; };
  const hub = m.hub = room(31, 41, 13, 7, 'hub'); put(m, { t: 'portal', tier: 4, exit: true }, 32, 41); put(m, { t: 'pillar', kind: 'fire', lit: true }, 34, 42); put(m, { t: 'pillar', kind: 'res', realm: 'vault' }, 40, 42); m.spawn = { x: 37 * TS + 8, y: 44 * TS + 10 }; m.cp = { x: m.spawn.x, y: m.spawn.y };
  for (const [x, y] of [[31, 41], [43, 41], [31, 47], [43, 47]]) torch(m, x, y);
  const saw = (x, y, vx, vy) => m.ents.push({ t: 'saw', x: x * TS + 8, y: y * TS + 8, vx, vy }), orb = (x, y, r, a, s) => m.ents.push({ t: 'saw', x: 0, y: 0, vx: 0, vy: 0, orb: r, oa: a, os: s, ocx: x * TS + 8, ocy: y * TS + 8 });
  [['w', 13, 'pendulum'], ['s', 37, 'orbit'], ['e', 61, 'darts']].forEach(([dir, cx, kind]) => {
    if (dir === 's') dcarve(m, 37, 37, 2, 4); else if (dir === 'w') { dcarve(m, 13, 44, 19, 2); dcarve(m, 13, 37, 2, 9); } else { dcarve(m, 43, 44, 20, 2); dcarve(m, 61, 37, 2, 9); }
    const hall = room(cx - 6, 10, 13, 27, 'course', { wing: dir, type: 'course' }); for (let j = 10; j < 37; j++) for (let i = cx - 6; i <= cx + 6; i++) m.tiles[j * W + i] = T_VOID;
    for (let k = 0; k < 5; k++) {
      const y0 = 34 - k * 6, xk = k % 2 === 0 ? cx + 4 : cx - 6, sp = 38 + tier * 6 + k * 5, step = k > 2 ? 2 : 3; dcarve(m, cx - 6, y0, 13, 3);
      if (k < 4) { dcarve(m, xk, y0 - 3, 3, 3); m.cps.push({ tx: xk + 1, ty: y0 - 2 }); } else dcarve(m, cx, 6, 2, 4);
      let n = 0; for (let x = cx - 5; x <= cx + 5; x += step, n++) { if (k === 0 && Math.abs(x - cx) < 2) continue; if (Math.abs(x - (xk + 1)) < 2 && k < 4) continue; if (k > 0 && Math.abs(x - ((k - 1) % 2 === 0 ? cx + 5 : cx - 5)) < 2) continue;
        if (kind === 'pendulum') saw(x, y0 + n % 3, 0, (n % 2 ? 1 : -1) * sp); else if (kind === 'orbit') { if (n % 2 === 0 || k > 2) orb(x, y0 + 1, 17, n * 1.3, (n % 2 ? 1 : -1) * (1.6 + k * .18)); } else if (dfree(m, x, y0)) put(m, { t: 'turret', dx: 0, dy: 1, cd: (n * .45 + k * .2) % 1.6 }, x, y0); }
      if (kind === 'darts') saw(cx - 5, y0 + 2, 46 + k * 6, 0); if (kind === 'pendulum' && k > 1) saw(cx + 5, y0 + 1, -(40 + k * 6), 0);
    }
    const sr = room(cx - 4, 1, 9, 5, 'seal', { wing: dir, type: 'course' }), done = !!S.seal[dir]; m.wingOf[dir] = { type: 'course', rooms: [], seal: sr };
    put(m, { t: 'pillar', kind: 'seal', dir, room: sr.i, lit: !done }, sr.mx, sr.my); if (done) wayPair(m, dir); put(m, { t: 'chest', tier, src: 'room', open: !!S.chest[800 + R.length], cid: 800 + R.length }, sr.x, sr.y);
    for (const dx of [-3, 3]) { const id = 'vault:' + dir + dx; if (!G.umined || G.umined.day !== G.day) G.umined = { day: G.day, s: {} }; if (!G.umined.s[id]) m.seeded.push([id, put(m, { t: 'node', k: 'v_cog', hp: 16, hit: 0, gild: true }, sr.mx + dx, sr.y + 4)]); }
  });
  dcarve(m, 37, 48, 2, 2); const bh = room(29, 50, 17, 9, 'boss'), D = { id: 0, a: hub, b: bh, gates: [], t: [[37, 48], [38, 48]], lock: 'seal' }; Ds.push(D); if (sealsOf(S) < 3) for (const [x, y] of D.t) D.gates.push(put(m, { t: 'gate', lock: 'seal', door: D, col: 'seal' }, x, y));
  if (!S.boss) bossRoom(m, 'warden', 37, 53, 37, 57); else if (!st('dk_vault')) put(m, { t: 'chest', tier, src: 'special', final: true, open: false }, 37, 57);
  m.rt = 0; m.tick = (m, dt) => { for (const e of m.ents) if (e.orb) { e.oa += dt * e.os; e.x = e.ocx + Math.cos(e.oa) * e.orb; e.y = e.ocy + Math.sin(e.oa) * e.orb * .8; }
    const p = G.p, tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS); if (ty >= 41 && ty <= 47) m.cp = { x: m.spawn.x, y: m.spawn.y }; for (const c of m.cps) if (c.tx === tx && c.ty === ty && m.cpT !== c) { m.cpT = c; m.cp = { x: tx * TS + 8, y: ty * TS + 10 }; float(p.x, p.y - 26, 'CHECKPOINT', '#8fd06a'); note(4); }
    if (!S.hintC && ty < 40) { S.hintC = 1; say(['The Vault does not hurt you. It puts you back.', 'Watch the machine. Dash passes straight through a blade.']); } realmTick(m, dt); };
}
function throwBack(m) { const p = G.p; burst(p.x, p.y - 6, ['#9be3e8', '#ffffff'], 14, 70); p.x = m.cp.x; p.y = m.cp.y; p.vx = p.vy = p.kx = p.ky = 0; p.dashT = 0; p.inv = 1; G.petS = {}; G.shake = .25; sfx('hurt'); bump('throws'); float(p.x, p.y - 26, 'PUT BACK', '#9be3e8'); }
// ---------- the Keep ----------
MOBS.warder = { n: 'Warder', hp: 30, dmg: 0, spd: 26, ai: 'wander', xp: 20, sh: 2, drops: [['crest', 1, 2, 1], ['glow', 10, 16, 1]] }; SPR.warder = tintSpr(SPR.thornback, '#c7d0d9', .7);
WING.sneak = ['patrol', 'patrol', 'patrol']; WING_N.sneak = 'a guarded wing'; WING_N.course = 'the far end'; WING_HINT.sneak = 'Warders. They cannot be hurt from the front. Stay out of their sight, snuff the lamps, or get behind them.';
Object.assign(REALM.maze, { wings: ['sneak', 'sneak', 'sneak'], stealth: 1 }); Object.assign(PSPR, { lamp: () => SPR.brazier }); PLABEL.lamp = 'SNUFF'; PSTRIKE.lamp = e => { if (!e.lit) return; e.lit = false; e.relit = 30; sfx('tick'); burst(e.x, e.y - 12, ['#6b6f7a', '#3b2f4a'], 8, 40); float(e.x, e.y - 22, 'SNUFFED', '#9aa0a8'); };
Object.assign(DKINDS.maze, { d: 'Do not be seen' }); Object.assign(DKINDS.vault, { d: 'Read the machine. It will not wait' });
function sentinels(m, r, n) {
  const P = [[r.x + 1, r.y + 1], [r.x + r.w - 2, r.y + 1], [r.x + r.w - 2, r.y + r.h - 2], [r.x + 1, r.y + r.h - 2]].map(([x, y]) => [x * TS + 8, y * TS + 10]);
  for (let i = 0; i < n; i++) { const pts = i % 2 ? P.slice().reverse() : P.slice(), s = (i * 2 + (r.i % 4)) % 4, e = spawnMob(m, 'warder', pts[s][0], pts[s][1], { guard: true, room: r.i, pat: { pts, i: (s + 1) % 4, wait: rnd(1) }, fa: 0 }); e.hp *= 1 + m.tier * .3; e.mhp = e.hp; }
}
function warderSees(e, m) { // range grows with every lamp still burning in the room; walls block the view
  const p = G.p, dx = p.x - e.x, dy = p.y - 5 - (e.y - 6), d = Math.hypot(dx, dy), R = e.vr * TS; if (d > R || p.inv > 2) return false; let a = Math.atan2(dy, dx) - e.fa; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > .62) return false;
  for (let s = 8; s < d; s += 8) { const t = m.tiles[Math.floor((e.y - 6 + dy / d * s) / TS) * m.w + Math.floor((e.x + dx / d * s) / TS)]; if (t !== T_FLOOR) return false; } return true;
}
function patrolStep(e, dt, m) {
  const pt = e.pat, [gx, gy] = pt.pts[pt.i], dx = gx - e.x, dy = gy - e.y, d = Math.hypot(dx, dy); e.tm += dt; e.hit -= dt;
  if (pt.wait > 0) { pt.wait -= dt; e.fa += Math.sin(e.tm * 2.2) * dt * 1.4; } else if (d < 2) { pt.i = (pt.i + 1) % pt.pts.length; pt.wait = 1.1; } else { const s = MOBS.warder.spd * (G.alarm > 0 ? 1.6 : 1) * dt; e.x += dx / d * Math.min(s, d); e.y += dy / d * Math.min(s, d); const ta = Math.atan2(dy, dx); let da = ta - e.fa; da = Math.atan2(Math.sin(da), Math.cos(da)); e.fa += da * Math.min(1, dt * 6); e.face = dx > 0 ? 1 : -1; }
  e.sees = warderSees(e, m);
}
function stealthTick(m, dt) {
  const p = G.p; let seen = false, lit = {}; G.alarm = Math.max(0, (G.alarm || 0) - dt);
  for (const e of m.ents) if (e.t === 'pillar' && e.kind === 'lamp') { if (e.lit) lit[e.room] = (lit[e.room] || 0) + 1; else { e.relit -= dt; if (e.relit <= 0) e.lit = true; } }
  for (const e of m.ents) if (e.pat && !e.dead) { e.vr = 2.4 + .85 * (lit[e.room] || 0); if (e.sees) seen = true; }
  m.alert = clamp((m.alert || 0) + (seen ? dt * 1.5 : -dt * .5), 0, 1);
  if (m.alert > 0) { $('boss').style.display = 'block'; $('bossn').textContent = seen ? 'Seen!' : 'They are looking for you'; $('bossf').style.width = m.alert * 100 + '%'; m.ab = 1; } else if (m.ab) { m.ab = 0; if (!(m.boss && m.boss.woke && !m.boss.dead)) $('boss').style.display = 'none'; }
  if (seen && G.time - (m.seenT || 0) > .6) { m.seenT = G.time; sfx('nope'); }
  if (m.alert >= 1) { m.alert = 0; G.alarm = 12; p.hp = Math.max(1, p.hp - 1); burst(p.x, p.y - 6, ['#e0584e', '#1a1423'], 20, 80); p.x = m.spawn.x; p.y = m.spawn.y; p.vx = p.vy = 0; p.inv = 1.5; G.petS = {}; G.shake = .5; sfx('hurt'); banner('CAUGHT', 'Thrown back to the gatehouse, one heart lighter. The Warders are stirred up.'); bump('caught'); }
}
function warderHit(e) { // true if the blow lands: only from behind
  const p = G.p, a = Math.atan2(p.y - e.y, p.x - e.x) - e.fa, front = Math.cos(a) > -.25;
  if (front) { if (G.time - (e.cl || 0) > .5) { e.cl = G.time; float(e.x, e.y - 24, 'ARMOURED. GET BEHIND IT', '#c7d0d9'); sfx('nope'); } e.fa += Math.atan2(Math.sin(a), Math.cos(a)) * .5; if (G.map.alert !== undefined) G.map.alert = Math.min(1, G.map.alert + .2); return false; }
  float(e.x, e.y - 26, 'BACKSTAB', '#f2c14e'); bump('stabs'); G.freeze = .06; return true;
}
function drawCones(m, ox, oy) {
  for (const e of m.ents) if ((e.pat || e.cone) && !e.dead && e.vr) { const x = e.x - ox, y = e.y - 6 - oy, R = e.vr * TS; X.fillStyle = e.sees ? 'rgba(224,88,78,.30)' : 'rgba(242,193,78,.2)'; X.beginPath(); X.moveTo(x, y); for (let i = 0; i <= 8; i++) { const a = e.fa - .62 + i * .155; let r = R; for (let s = 8; s < R; s += 8) { const t = m.tiles[Math.floor((e.y - 6 + Math.sin(a) * s) / TS) * m.w + Math.floor((e.x + Math.cos(a) * s) / TS)]; if (t !== T_FLOOR) { r = s; break; } } X.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } X.closePath(); X.fill(); }
}
