// Eight bosses, eight fights. Each has one rule of its own that decides when and how it can be hurt,
// on top of (or instead of) the shared moves in 52-hard.js.
//   BOSSX[k](e, dt, m, c) runs every frame; return a velocity [vx, vy] to take over that frame, or nothing to fall through.
//   BOSSHIT[k](e, dmg) runs on every hit; return false to refuse it, or a number to change the damage.
const BOSSX = {}, BOSSHIT = {};
const bsay = (e, t, col) => { if (G.time - (e.sayT || 0) > 1.1) { e.sayT = G.time; float(e.x, e.y - 36, t, col || '#c7d0d9'); sfx('nope'); } };
const freeAt = (m, x, y) => m.tiles[y * m.w + x] === T_FLOOR && !m.occ[y * m.w + x];
// 1. The Rootmother: rooted to the spot and armoured in bark. She keeps growing roots; burning the ones around her is what hurts.
BOSSX.boss1 = (e, dt, m, c) => {
  const p = G.p; e.rt = (e.rt === undefined ? 2 : e.rt) - dt; e.at = (e.at || 2) - dt;
  if (e.rt <= 0) { e.rt = 8 * c.rate; const tx = Math.floor(e.x / TS), ty = Math.floor(e.y / TS); let n = 0; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, x = tx + Math.round(Math.cos(a) * 3), y = ty + Math.round(Math.sin(a) * 3); if (freeAt(m, x, y) && Math.hypot(x * TS + 8 - p.x, y * TS + 8 - p.y) > 18) { put(m, { t: 'pillar', kind: 'root', lit: false }, x, y); burst(x * TS + 8, y * TS + 8, ['#6b4a2c', '#8fd06a'], 5, 40); n++; } } if (n) { float(e.x, e.y - 36, 'ROOTS RISE', '#8fd06a'); sfx('chop'); } }
  for (const o of m.ents) if (o.kind === 'root' && o.burn > 0 && !o.bh && Math.hypot(o.x - e.x, o.y - e.y) < 70) { o.bh = 1; e.fire = 1; hitMob(m, e, e.mhp * .034); e.fire = 0; if (e.dead) return [0, 0]; }
  if (e.at <= 0) { e.at = 2.4 * c.rate; e.ai2 = !e.ai2; const a0 = Math.atan2(c.dy, c.dx); if (e.ai2) { for (let i = -2; i <= 2; i++) c.R(a0 + i * .22, 70); sfx('shoot'); } else for (let i = 1; i <= 4 + c.ph; i++) zone(m, e.x + Math.cos(a0) * i * 26, e.y - 6 + Math.sin(a0) * i * 26, 16, .5 + i * .14, c.dm + 1); }
  return [0, 0];
};
BOSSHIT.boss1 = (e, dmg) => { if (e.fire) return dmg; bsay(e, 'BARK. BURN THE ROOTS AROUND HER', '#8fd06a'); return dmg * .12; };
// 2. The Cinder King: too hot to hurt while he is moving. He charges and leaves fire; make him hit a wall and he is stunned.
BOSSX.boss2 = (e, dt, m, c) => {
  const p = G.p; m.burns = (m.burns || []).filter(b => (b.t -= dt) > 0);
  for (const b of m.burns) { if (Math.random() < .25) G.fx.push({ x: b.x + rnd(-5, 5), y: b.y, vx: 0, vy: -24, life: .35, col: pick(['#f2c14e', '#e58b3a', '#e0584e']), g: 0, sz: 2 }); if (Math.hypot(p.x - b.x, p.y - 4 - b.y) < 11) hurt(c.dm, b.x, b.y); }
  e.ct = (e.ct === undefined ? 1.5 : e.ct) - dt;
  if (e.cs === 'stun') { e.hit = .05; if (e.ct <= 0) { e.cs = null; e.ct = 1.2 * c.rate; } return [0, 0]; }
  if (e.cs === 'aim') { e.hit = .05; for (let i = 1; i < 9; i++) if (Math.random() < .5) G.fx.push({ x: e.x + e.cx * i * 16, y: e.y - 6 + e.cy * i * 16, vx: 0, vy: 0, life: .1, col: '#e0584e', g: 0, sz: 2 }); if (e.ct <= 0) { e.cs = 'run'; e.ct = 2.5; e.px = e.x - 9; e.py = e.y; sfx('dash'); } return [0, 0]; }
  if (e.cs === 'run') { const moved = Math.hypot(e.x - e.px, e.y - e.py); e.bt = (e.bt || 0) - dt; if (e.bt <= 0) { e.bt = .09; m.burns.push({ x: e.x, y: e.y - 4, t: 5 + c.ph * 2 }); }
    if ((moved < 190 * dt * .35 && e.ct < 2.4) || e.ct <= 0) { e.cs = 'stun'; e.ct = 3 - c.ph * .5; G.shake = .5; sfx('level'); float(e.x, e.y - 36, 'STUNNED', '#f2c14e'); burst(e.x, e.y - 8, ['#c7d0d9', '#f2c14e'], 20, 90); for (let i = 0; i < 8 + c.ph * 4; i++) c.R(i / (8 + c.ph * 4) * 6.283, 48); return [0, 0]; }
    e.px = e.x; e.py = e.y; return [e.cx * 215, e.cy * 215]; }
  if (e.ct <= 0) { e.cs = 'aim'; e.ct = .8 * c.rate; e.cx = c.dx / c.ds; e.cy = c.dy / c.ds; return [0, 0]; }
  return [c.dx / c.ds * 14, c.dy / c.ds * 14];
};
BOSSHIT.boss2 = (e, dmg) => { if (e.cs === 'stun') return dmg * 1.5; bsay(e, 'TOO HOT. MAKE HIM HIT A WALL', '#e58b3a'); return dmg * .1; };
// 3. The Gloom Heart: bare only while every vein is cut, and the veins grow back.
BOSSX.boss3 = (e, dt, m, c) => {
  if (e.shield || !m.veins) { e.vt = 0; return; } e.vt = (e.vt || 0) + dt;
  if (e.vt > 15 - c.ph * 3) { e.vt = 0; const i = m.veins.findIndex(v => v.dead); if (i >= 0) { const v = m.veins[i]; if (!m.occ[v.ty * m.w + v.tx]) { m.veins[i] = put(m, { t: 'node', k: 'vein', hp: NODES.vein.hp * .6, hit: 0 }, v.tx, v.ty); m.cut = 3; e.shield = true; banner('A VEIN GROWS BACK', 'The Heart is shielded again. Cut it'); burst(v.x, v.y - 8, ['#6f4a9c', '#b58ad6'], 20, 80); sfx('nope'); } } }
};
// 4. The Lodemaw: lives in the rock. It can only be hurt in the few seconds after it surfaces.
BOSSX.lodemaw = (e, dt, m, c) => {
  const p = G.p; e.lt = (e.lt === undefined ? 3 : e.lt) - dt;
  if (e.ls === 'under') { e.hide = true; const s = 95; if (Math.random() < .6) G.fx.push({ x: e.x + rnd(-8, 8), y: e.y + rnd(-4, 4), vx: rnd(-20, 20), vy: -30, life: .4, col: pick(['#7a5a40', '#5c432f', '#8f6b4c']), g: 60, sz: 2 });
    if (e.lt <= .9 && !e.lz) { e.lz = 1; e.ex = p.x; e.ey = p.y; zone(m, p.x, p.y - 4, 30, .9, c.dm + 1); sfx('nope'); }
    if (e.lt <= 0) { e.ls = 'up'; e.lt = 3.4 - c.ph * .5; e.lz = 0; e.hide = false; e.x = e.ex; e.y = e.ey; G.shake = .5; burst(e.x, e.y - 6, ['#7a5a40', '#8f6b4c', '#f2c14e'], 26, 110); for (let i = 0; i < 8 + c.ph * 4; i++) c.R(i / (8 + c.ph * 4) * 6.283, 54); return [0, 0]; }
    return e.lz ? [0, 0] : [c.dx / c.ds * s, c.dy / c.ds * s]; }
  if (e.lt <= 0) { e.ls = 'under'; e.lt = 2.6 * c.rate + .9; burst(e.x, e.y - 6, ['#7a5a40', '#5c432f'], 20, 80); float(e.x, e.y - 30, 'IT DIGS', '#e58b3a'); sfx('chop'); return [0, 0]; }
  if (e.lt < 2 && !e.lb) { e.lb = 1; for (let i = -2; i <= 2; i++) c.R(Math.atan2(c.dy, c.dx) + i * .25, 70); } if (e.lt > 2) e.lb = 0;
  return [c.dx / c.ds * 12, c.dy / c.ds * 12];
};
BOSSHIT.lodemaw = (e, dmg) => e.hide ? false : dmg;
// 5. The Keystone: a great stone on a polished floor. It launches itself in straight lines; only a stopped stone can be cracked.
BOSSX.keystone = (e, dt, m, c) => {
  if (!e.ki) { e.ki = 1; const r = m.rooms && m.rooms.find(r => r.role === 'boss'); if (r && m.slick) for (let y = r.y + 1; y < r.y + r.h - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++) m.slick[y * m.w + x] = 1; }
  e.kt = (e.kt === undefined ? 1.6 : e.kt) - dt;
  if (e.ks === 'aim') { e.hit = .05; for (let i = 1; i < 10; i++) if (Math.random() < .5) G.fx.push({ x: e.x + e.cx * i * 16, y: e.y - 6 + e.cy * i * 16, vx: 0, vy: 0, life: .1, col: '#f2c14e', g: 0, sz: 2 }); if (e.kt <= 0) { e.ks = 'go'; e.kt = 3; e.kb = c.ph; e.px = e.x - 9; e.py = e.y; sfx('dash'); } return [0, 0]; }
  if (e.ks === 'go') { const moved = Math.hypot(e.x - e.px, e.y - e.py), hitWall = moved < 230 * dt * .35 && e.kt < 2.9; e.px = e.x; e.py = e.y;
    if (hitWall || e.kt <= 0) { G.shake = .35; sfx('chop'); burst(e.x, e.y - 8, ['#c2aa68', '#f4ecd8'], 16, 90); for (let i = 0; i < 6 + c.ph * 3; i++) c.R(i / (6 + c.ph * 3) * 6.283 + rnd(.3), 50);
      if (e.kb > 0 && hitWall) { e.kb--; const a = Math.atan2(c.dy, c.dx); e.cx = Math.cos(a); e.cy = Math.sin(a); e.kt = 3; e.px = e.x - 9; return [0, 0]; }
      e.ks = 'rest'; e.kt = 2.6 - c.ph * .4; float(e.x, e.y - 36, 'STOPPED', '#f2c14e'); return [0, 0]; }
    return [e.cx * 230, e.cy * 230]; }
  if (e.ks === 'rest') { if (e.kt <= 0) e.ks = null, e.kt = .5; return [0, 0]; }
  if (e.kt <= 0) { e.ks = 'aim'; e.kt = .85 * c.rate; e.cx = c.dx / c.ds; e.cy = c.dy / c.ds; } return [0, 0];
};
BOSSHIT.keystone = (e, dmg) => { if (e.ks === 'rest') return dmg * 1.3; bsay(e, 'SOLID. WAIT FOR IT TO STOP', '#c2aa68'); return dmg * .1; };
// 6. The Warden: a clockwork core that never moves, inside turning arms of blades. Get in between sweeps; the arms speed up and reverse.
BOSSX.warden = (e, dt, m, c) => {
  if (!e.wi) { e.wi = 1; e.arms = []; for (let a = 0; a < 2; a++) for (const r of [30, 52, 74]) { const s = { t: 'saw', x: e.x, y: e.y, vx: 0, vy: 0, orb: r, oa: a * Math.PI, os: .9, ocx: e.x, ocy: e.y - 6 }; m.ents.push(s); e.arms.push(s); } e.onDie = () => { for (const s of e.arms) s.dead = true; m.ents = m.ents.filter(o => !o.dead || o === e); }; e.wd = 1; e.wt = 7; }
  e.wt -= dt; const sp = (.9 + c.ph * .35) * e.wd; for (const s of e.arms) s.os += (sp - s.os) * Math.min(1, dt * 2);
  if (e.wt <= 1 && !e.ww) { e.ww = 1; float(e.x, e.y - 40, 'THE ARMS REVERSE', '#9be3e8'); sfx('tick'); } if (e.wt <= 0) { e.wt = 7 - c.ph * 1.5; e.wd = -e.wd; e.ww = 0; }
  e.at = (e.at || 2) - dt; if (e.at <= 0) { e.at = 2.2 * c.rate; const n = 6 + c.ph * 2, o = rnd(6.28); for (let i = 0; i < n; i++) c.R(o + i / n * 6.283, 46); sfx('shoot'); }
  return [0, 0];
};
// 7. The Lurker: it always turns to face you and cannot be hurt from the front. Snuff the hall's lamps and it loses you.
BOSSX.lurker = (e, dt, m, c) => {
  if (!e.li) { e.li = 1; e.fa = Math.PI / 2; e.cone = 1; e.vr = 5; e.lamps = []; const tx = Math.floor(e.x / TS), ty = Math.floor(e.y / TS); for (const [dx, dy] of [[-4, -1], [4, -1], [-4, 4], [4, 4]]) if (freeAt(m, tx + dx, ty + dy)) e.lamps.push(put(m, { t: 'pillar', kind: 'lamp', lit: true, room: -9 }, tx + dx, ty + dy)); }
  const lit = e.lamps.filter(l => l.lit).length, blind = lit <= 1; for (const l of e.lamps) if (!l.lit && l.relit > 9) l.relit = 9;
  e.sees = !blind; e.vr = 2 + lit; if (blind) { if (!e.wasBlind) { e.wasBlind = 1; float(e.x, e.y - 36, 'IT HAS LOST YOU', '#f2c14e'); sfx('level'); } e.fa += Math.sin(G.time * 5) * dt * 2; e.at = (e.at || 1) - dt; if (e.at <= 0) { e.at = 1.3; for (let i = 0; i < 7; i++) c.R(rnd(6.28), 50); } return [0, 0]; }
  e.wasBlind = 0; let da = Math.atan2(c.dy, c.dx) - e.fa; da = Math.atan2(Math.sin(da), Math.cos(da)); e.fa += clamp(da, -1, 1) * Math.min(1, dt * (2.2 + c.ph * .8));
};
BOSSHIT.lurker = (e, dmg) => { const p = G.p, a = Math.atan2(p.y - e.y, p.x - e.x) - e.fa; if (Math.cos(a) > -.2) { bsay(e, 'IT SEES YOU COMING. SNUFF THE LAMPS', '#b58ad6'); return dmg * .08; } return dmg * 2; };
// 8. The First Dark: only real in the light. Keep the four sun lamps burning; it keeps blowing them out.
Object.assign(PSPR, { sunlamp: () => SPR.brazier }); PLABEL.sunlamp = 'LIGHT'; PSTRIKE.sunlamp = e => { if (e.lit) return; e.lit = true; sfx('kindle'); burst(e.x, e.y - 10, ['#f2c14e', '#ffe9a6'], 14, 60); };
BOSSX.firstdark = (e, dt, m, c) => {
  if (!e.fi) { e.fi = 1; e.lamps = []; const tx = Math.floor(e.x / TS), ty = Math.floor(e.y / TS); for (const [dx, dy] of [[-4, -2], [4, -2], [-4, 2], [4, 2]]) if (freeAt(m, tx + dx, ty + dy)) e.lamps.push(put(m, { t: 'pillar', kind: 'sunlamp', lit: true }, tx + dx, ty + dy)); e.bt = 6; }
  e.inLight = e.lamps.some(l => l.lit && Math.hypot(l.x - e.x, l.y - e.y) < 78); e.bt -= dt;
  if (e.bt <= 1 && !e.bw) { const l = e.lamps.filter(l => l.lit).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; e.bw = l || 1; if (l) { float(l.x, l.y - 26, 'IT DRAWS BREATH', '#b58ad6'); sfx('nope'); } }
  if (e.bt <= 0) { if (e.bw && e.bw !== 1 && e.bw.lit) { e.bw.lit = false; burst(e.bw.x, e.bw.y - 10, ['#1a1423', '#6f4a9c'], 16, 70); } e.bw = 0; e.bt = 7 * c.rate; }
  if (!e.inLight && Math.random() < .4) G.fx.push({ x: e.x + rnd(-12, 12), y: e.y - rnd(20), vx: 0, vy: -10, life: .4, col: '#1a1423', g: 0, sz: 3 });
};
BOSSHIT.firstdark = (e, dmg) => { if (e.inLight) return dmg; bsay(e, 'ONLY REAL IN THE LIGHT. KEEP THE LAMPS LIT', '#f2c14e'); return false; };
