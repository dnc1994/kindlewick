// Challenge pass (after the first full human playtest): tougher monsters, real boss fights, a rebuilt Vault,
// harder shrines, wonder trials, weapon levels, mastery, and a tighter economy.
// ---------- threat: monsters keep pace with you ----------
const wl = w => w === 'blade' ? G.p.gear.blade : (G.p.wlv || {})[w] || 0;
const wmax = () => Math.max(...Object.keys(WEAPONS).filter(owns).map(wl));
const threat = () => 1 + st('plots') / 14 + wmax() * .3;
const mdmg = d => d.dmg ? d.dmg + Math.floor(st('plots') / 18) : 0;
function chaseAI(e, dt, dx, dy, ds, d) { // walkers wind up (they flash) and lunge
  e.lt = (e.lt === undefined ? rnd(1, 3) : e.lt) - dt;
  if (e.lw > 0) { e.lw -= dt; e.hit = .05; if (e.lw <= 0) { e.ld = .28; e.lx = dx / ds; e.ly = dy / ds; } return [0, 0]; }
  if (e.ld > 0) { e.ld -= dt; return [e.lx * d.spd * 5.5, e.ly * d.spd * 5.5]; }
  if (e.lt <= 0 && ds < 60) { e.lt = rnd(2, 3.4); e.lw = .4; }
  return [dx / ds * d.spd * 1.25, dy / ds * d.spd * 1.25];
}
function mobShoot(e, ux, uy, d) {
  const n = st('plots') > 14 || G.dun ? 3 : 1; sfx('shoot');
  for (let i = 0; i < n; i++) { const a = Math.atan2(uy, ux) + (i - (n - 1) / 2) * .28; shoot(e, Math.cos(a), Math.sin(a), 70, mdmg(d), d.col); }
}
// telegraphed blast zones: a red ring that fills, then goes off
function zone(m, x, y, r, t, dmg) { (m.zones = m.zones || []).push({ x, y, r, t, t0: t, dmg }); }
function tickZones(m, dt) {
  if (!m.zones || !m.zones.length) return; const p = G.p;
  for (const z of m.zones) { z.t -= dt; if (z.t <= 0) { burst(z.x, z.y, ['#e0584e', '#f2c14e', '#f4ecd8'], 14, 90); sfx('slam'); G.shake = Math.max(G.shake, .15); if (Math.hypot(p.x - z.x, p.y - 4 - z.y) < z.r && p.inv <= 0) hurt(z.dmg, z.x, z.y); } }
  m.zones = m.zones.filter(z => z.t > 0);
}
function drawZones(m, ox, oy) { for (const z of m.zones || []) { const x = z.x - ox, y = z.y - oy; X.strokeStyle = '#e0584e'; X.lineWidth = 1; X.beginPath(); X.arc(x, y, z.r, 0, 7); X.stroke(); X.fillStyle = 'rgba(224,88,78,.3)'; X.beginPath(); X.arc(x, y, z.r * (1 - z.t / z.t0), 0, 7); X.fill(); } }
function eliteAI(e, dt, m, ds) { // Greater monsters slam the ground and call for help once
  const p = G.p, d = MOBS[e.k]; e.et = (e.et === undefined ? 2.5 : e.et) - dt;
  if (e.et <= 0 && ds < 110) { e.et = 4; zone(m, p.x, p.y - 4, 24, .9, mdmg(d) + 1); if (ds < 50) zone(m, e.x, e.y - 4, 34, 1.1, mdmg(d) + 1); }
  if (!e.called && e.hp < e.mhp * 3) { e.called = 1; float(e.x, e.y - 30, 'IT CALLS FOR HELP', '#e0584e'); for (let i = 0; i < 2; i++) spawnMob(m, e.k, e.x + rnd(-24, 24), e.y + rnd(-24, 24), { wasHit: true }); }
}
// ---------- bosses: moves, tells and three phases ----------
Object.assign(MOBS, {
  warden: { n: 'The Warden', hp: 300, dmg: 2, spd: 22, ai: 'boss', xp: 260, sh: 3, col: '#c7d0d9', minion: 'husk', drops: [['glow', 200, 300, 1]] },
  lurker: { n: 'The Lurker', hp: 340, dmg: 2, spd: 28, ai: 'boss', xp: 300, sh: 3, col: '#b58ad6', minion: 'gloomling', drops: [['glow', 240, 340, 1]] },
  keystone: { n: 'The Keystone', hp: 420, dmg: 3, spd: 16, ai: 'boss', xp: 340, sh: 3, col: '#9be3e8', minion: 'husk', drops: [['glow', 280, 380, 1]] },
  champion: { n: 'The Pit Champion', hp: 260, dmg: 2, spd: 26, ai: 'boss', xp: 220, sh: 3, col: '#e0584e', minion: 'thornback', drops: [['glow', 160, 240, 1]] }
});
SPR.warden = mk(BOSS, { P: 'S', V: 'K', y: 'c' }); SPR.lurker = mk(BOSS, { P: 'k', V: 'K', y: 'p' }); SPR.keystone = mk(BOSS, { P: 'C', V: 'B', y: 'w' }); SPR.champion = mk(BOSS, { P: 'n', V: 'N', y: 'r' });
const BOSSES = { boss1: ['slam', 'summon', 'burst', 'volley'], boss2: ['charge', 'spiral', 'burst', 'slam'], boss3: ['slam', 'charge', 'spiral', 'summon', 'volley'], warden: ['charge', 'volley', 'slam', 'spiral'], lurker: ['blink', 'slam', 'burst', 'summon'], keystone: ['slam', 'spiral', 'summon', 'burst'], champion: ['charge', 'burst', 'slam', 'volley'] };
function bossAI(e, dt, m, dx, dy, ds, d) {
  const p = G.p, mv = BOSSES[e.k] || BOSSES.boss1, frac = e.hp / e.mhp, ph = frac < .33 ? 2 : frac < .66 ? 1 : 0, rate = [1, .8, .62][ph], dm = mdmg(d), R = (a, s) => shoot(e, Math.cos(a), Math.sin(a), s, dm, d.col);
  $('bossf').style.width = clamp(frac * 100, 0, 100) + '%';
  if (ph > (e.ph || 0)) { e.ph = ph; e.st = 'roar'; e.sT = 1; G.shake = .5; sfx('nope'); sfx('blaze'); float(e.x, e.y - 34, ph === 2 ? 'ENRAGED' : 'ANGERED', '#e0584e'); for (let i = 0; i < 16; i++) R(i / 16 * 6.283, 46); }
  e.sT = (e.sT || 0) - dt;
  if (e.st === 'roar') { e.hit = .05; if (e.sT <= 0) e.st = null; return [0, 0]; }
  if (e.st === 'wind') { e.hit = .05; for (let i = 1; i < 6; i++) if (Math.random() < .5) G.fx.push({ x: e.x + e.cx * i * 16, y: e.y - 6 + e.cy * i * 16, vx: 0, vy: 0, life: .1, col: '#e0584e', g: 0, sz: 2 }); if (e.sT <= 0) { e.st = 'dash'; e.sT = .5; sfx('dash'); } return [0, 0]; }
  if (e.st === 'dash') { if (e.sT <= 0) e.st = null; G.fx.push({ x: e.x, y: e.y - 8, vx: 0, vy: 0, life: .3, col: d.col, g: 0, sz: 2 }); return [e.cx * 190, e.cy * 190]; }
  if (e.st === 'spiral') { e.sa += dt * 4.2; e.sf -= dt; if (e.sf <= 0) { e.sf = .13 * rate; R(e.sa, 56); if (ph) R(e.sa + Math.PI, 56); } if (e.sT <= 0) e.st = null; return [0, 0]; }
  e.cd -= dt;
  if (e.cd <= 0) {
    e.cd = 2.7 * rate; e.mi = ((e.mi === undefined ? -1 : e.mi) + 1) % Math.min(mv.length, 2 + ph + 1); const k = mv[e.mi], a0 = Math.atan2(dy, dx);
    if (k === 'burst') { const n = 9 + ph * 3, o = rnd(6.28); for (let i = 0; i < n; i++) R(o + i / n * 6.283, 52); sfx('shoot'); }
    else if (k === 'volley') { for (let i = -2; i <= 2; i++) R(a0 + i * .2, 78); sfx('shoot'); }
    else if (k === 'slam') { zone(m, p.x, p.y - 4, 26, .9, dm + 1); for (let i = 0; i < 2 + ph * 2; i++) zone(m, p.x + rnd(-60, 60), p.y + rnd(-50, 50), 22, 1.1 + i * .15, dm + 1); zone(m, e.x, e.y - 6, 40, 1, dm + 1); }
    else if (k === 'charge') { e.st = 'wind'; e.sT = .75 * rate; e.cx = dx / ds; e.cy = dy / ds; }
    else if (k === 'spiral') { e.st = 'spiral'; e.sT = 2.2; e.sa = a0; e.sf = 0; }
    else if (k === 'summon') { let c = 0; for (const o of m.ents) if (o.t === 'mob' && !o.boss && !o.dead) c++; if (c < 4) for (let i = 0; i < 2 + (ph > 1 ? 1 : 0); i++) { const q = spawnMob(m, d.minion, e.x + rnd(-26, 26), e.y + rnd(-26, 26), { wasHit: true }); burst(q.x, q.y - 4, ['#6f4a9c', '#3a2548'], 10, 50); } }
    else if (k === 'blink') { burst(e.x, e.y - 8, ['#6f4a9c', '#1a1423'], 20, 80); const a = rnd(6.28), nx = p.x + Math.cos(a) * 44, ny = p.y + Math.sin(a) * 34; if (!solid(m, Math.floor(nx / TS), Math.floor(ny / TS), true)) { e.x = nx; e.y = ny; } burst(e.x, e.y - 8, ['#b58ad6', '#1a1423'], 20, 80); zone(m, e.x, e.y - 6, 38, .8, dm + 1); sfx('kindle'); }
  }
  const s = d.spd * (1 + ph * .3); return [dx / ds * s, dy / ds * s];
}
function dkBossDown(m, e) {
  if (m.under) return underBossDown(m, e);
  $('boss').style.display = 'none'; banner(MOBS[e.k].n.toUpperCase() + ' FALLS', m.dk === 'well' ? 'Depth ' + m.depth : 'Claim your reward'); sfx('level'); G.shake = .6; m.zones = [];
  for (const o of m.ents) if (o.t === 'proj' || (o.t === 'mob' && !o.dead && o !== e && m.dk !== 'arena')) kill(m, o);
  if (m.dk === 'arena') { dropItem(m, 'glow', 120 * m.tier, e.x, e.y); giveTrinket(m.tier); return; }
  const c = m.bossChest || [m.cx + 2, m.cy]; put(m, { t: 'chest', tier: m.tier, src: 'special', final: m.dk !== 'well', open: false }, c[0], c[1]);
}
function bossRoom(m, k, x, y, cx, cy) { const b = dmob(m, k, x, y, 1, { boss: true }); b.mhp = b.hp; m.boss = b; m.bossChest = [cx, cy]; return b; }
// ---------- The Clockwork Vault, rebuilt: saws to weave through, dart curtains to time, then the Warden ----------
SPR.turret = mk(['.kkkkkkkkkk.', 'kSSSSSSSSSSk', 'kSskkkkkksSk', 'kSkeeeeeekSk', 'kSkerrrrekSk', 'kSkeeeeeekSk', 'kSskkkkkksSk', 'kSSSSSSSSSSk', '.kkkkkkkkkk.']);
GEN.vault = function (m) {
  dcarve(m, 3, 12, 6, 6); dcarve(m, 9, 14, 2, 2); dcarve(m, 11, 8, 17, 14); dcarve(m, 28, 14, 3, 2); dcarve(m, 31, 9, 13, 12); dcarve(m, 44, 14, 3, 2); dcarve(m, 47, 7, 9, 16);
  put(m, { t: 'portal', tier: 4, exit: true }, 3, 12); m.spawn = { x: 5 * TS + 8, y: 15 * TS + 10 }; m.spk = 1.5;
  for (const [x, y] of [[13, 10], [20, 10], [24, 12], [14, 17], [19, 19], [25, 18], [17, 14]]) dcarve(m, x, y, 2, 2, T_SPIKE);
  for (let i = 0; i < 4; i++) m.ents.push({ t: 'saw', x: (12 + i * 4) * TS + 8, y: (9 + i * 3) * TS + 8, vx: (i % 2 ? -1 : 1) * (58 + m.tier * 10), vy: 0 });
  for (let i = 0; i < 3; i++) m.ents.push({ t: 'saw', x: (14 + i * 5) * TS + 8, y: (10 + i * 4) * TS + 8, vx: 0, vy: (i % 2 ? -1 : 1) * (52 + m.tier * 10) });
  put(m, { t: 'chest', tier: m.tier, src: 'room', open: false }, 11, 8); put(m, { t: 'chest', tier: m.tier, src: 'room', open: false }, 27, 21);
  for (let i = 0; i < 5; i++) { put(m, { t: 'turret', dx: 0, dy: 1, cd: i % 2 ? .8 : 0 }, 33 + i * 2 + (i > 2 ? 1 : 0), 9); put(m, { t: 'turret', dx: 0, dy: -1, cd: i % 2 ? 0 : .8 }, 34 + i * 2, 20); }
  put(m, { t: 'chest', tier: m.tier, src: 'room', open: false }, 43, 10);
  for (const [x, y] of [[49, 9], [53, 9], [49, 20], [53, 20]]) dcarve(m, x, y, 1, 1, T_SPIKE);
  bossRoom(m, 'warden', 51, 13, 51, 15); for (const [x, y] of [[47, 7], [55, 7], [47, 22], [55, 22], [3, 17], [8, 12]]) torch(m, x, y);
};
function tickTraps(m, dt) {
  const p = G.p;
  for (const e of m.ents) {
    if (e.t === 'saw') {
      const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt, tl = m.tiles[Math.floor((ny + Math.sign(e.vy) * 6) / TS) * m.w + Math.floor((nx + Math.sign(e.vx) * 6) / TS)];
      if (tl !== T_FLOOR && tl !== T_SPIKE) { e.vx = -e.vx; e.vy = -e.vy; } else { e.x = nx; e.y = ny; }
      if (Math.hypot(p.x - e.x, p.y - 5 - e.y) < 11 && p.inv <= 0 && !(p.dashT > 0)) hurt(mdmg({ dmg: 1 }), e.x, e.y);
    } else if (e.t === 'turret') { e.cd -= dt; if (e.cd <= 0) { e.cd = 1.6; m.ents.push({ t: 'proj', x: e.x + e.dx * 10, y: e.y - 6 + e.dy * 10, vx: e.dx * 95, vy: e.dy * 95, dmg: mdmg({ dmg: 1 }), col: '#e0584e', life: 3 }); } }
  }
}
function drawSaw(e, sx, sy, t) { X.fillStyle = '#1a1423'; X.fillRect(sx - 6, sy - 6, 12, 12); X.fillStyle = '#c7d0d9'; X.fillRect(sx - 5, sy - 4, 10, 8); X.fillRect(sx - 4, sy - 5, 8, 10); X.fillStyle = '#6b6f7a'; X.fillRect(sx - 2, sy - 2, 4, 4); X.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const a = t * 14 + i * 1.571; X.fillRect(Math.round(sx + Math.cos(a) * 6) - 1, Math.round(sy + Math.sin(a) * 6) - 1, 2, 2); } }
// maze and temple now end in a boss; the arena sends its Champion every fifth wave; the mine hides a guardian
const _maze = GEN.maze, _temple = GEN.temple, _arena = GEN.arena, _mine = GEN.mine;
GEN.maze = function (m) {
  _maze(m); const c = m.ents.find(e => e.final); kill(m, c); m.ents = m.ents.filter(e => !e.dead);
  const x0 = clamp(Math.floor((c.tx - 1) / 3) - 1, 0, 10) * 3 + 1, y0 = clamp(Math.floor((c.ty - 1) / 3) - 1, 0, 6) * 3 + 1;
  for (let j = y0; j < y0 + 8; j++) for (let i = x0; i < x0 + 8; i++) { const o = m.occ[j * m.w + i]; if (o) kill(m, o); } m.ents = m.ents.filter(e => !e.dead); dcarve(m, x0, y0, 8, 8);
  bossRoom(m, 'lurker', x0 + 4, y0 + 3, x0 + 4, y0 + 5); torch(m, x0, y0); torch(m, x0 + 7, y0 + 7);
};
GEN.temple = function (m) { _temple(m); const c = m.ents.find(e => e.final); kill(m, c); m.ents = m.ents.filter(e => !e.dead); const fx = 44; dcarve(m, fx, 2, 10, 9); bossRoom(m, 'keystone', fx + 6, 6, fx + 5, 8); torch(m, fx + 9, 2); torch(m, fx + 9, 10); };
GEN.arena = function (m) {
  _arena(m); const base = m.tick;
  m.tick = (m, dt) => { const w = m.wave; base(m, dt); if (m.wave !== w && m.wave % 5 === 0) { for (const e of m.ents) if (e.t === 'mob' && !e.dead) kill(m, e); const b = dmob(m, 'champion', m.cx, m.cy - 3, 1 + m.wave * .1, { boss: true, wasHit: true }); b.mhp = b.hp; m.n = 1; banner('WAVE ' + m.wave, 'The Pit Champion'); } };
};
GEN.mine = function (m) { _mine(m); const R = m.region, [x, y] = rxy(m, R[R.length - 4]); const g = dmob(m, 'husk', x, y, 1); g.elite = true; g.hp *= 6; g.mhp = g.hp; for (let i = 5; i < 40; i += 3) { const [a, b] = rxy(m, R[R.length - i]); if (dfree(m, a, b)) put(m, { t: 'node', k: pick(orePool()), hp: 20, hit: 0, gild: true }, a, b); } };
DSIZE.temple = [57, 13];
// ---------- dungeon stakes: half of what you found on this run is lost if you fall ----------
function haulLoss() {
  const b = G.bag2 || {}; let any = false;
  for (const id in b) { const n = Math.floor(b[id] / 2); if (n <= 0) continue; any = true; if (id === 'glow') G.glow = Math.max(0, G.glow - n); else G.inv[id] = Math.max(0, count(id) - n); }
  G.bag2 = {}; return any;
}
function eatBest() { const p = G.p; if (p.hp >= maxHP()) { sfx('nope'); return; } const need = maxHP() - p.hp, foods = Object.keys(ITEMS).filter(i => ITEMS[i].heal && !ITEMS[i].buff && count(i) > 0).sort((a, b) => ITEMS[a].heal - ITEMS[b].heal); const f = foods.find(i => ITEMS[i].heal >= need) || foods[foods.length - 1]; if (f) eat(f); else { sfx('nope'); float(p.x, p.y - 26, 'NO FOOD', '#e0584e'); } }
// ---------- shrines: a relay run, plus timers and reversal on the old ones ----------
function spawnRelay(plot, f, P) {
  const pts = [[3, 3], [9, 3], [10, 6], [9, 9], [3, 9], [2, 6]].concat(f.tier > 1 ? [[6, 2], [6, 10]] : []); f.burn = f.tier > 1 ? 8.5 : 10.5;
  for (const [x, y] of pts) P({ t: 'pillar', kind: 'brazier', relay: 1, lit: plot.solved, lt: 0 }, x, y);
}
function strikeRelay(e, plot, f) {
  if (!st('hintR')) { bump('hintR'); toast('tome', 0, 'Light every brazier before the first one burns out. Run. Dash.'); }
  e.lit = true; e.lt = f.burn; note(f.ents.filter(o => o.lit).length); burst(e.x, e.y - 12, ['#e58b3a', '#f2c14e'], 8, 50);
  if (f.ents.every(o => o.kind !== 'brazier' || o.lit)) solve(plot);
}
function tickShrines(dt) {
  let bar = null;
  for (const pl of G.plots) {
    const f = pl.feat; if (!f || !pl.owned || pl.solved || f.k !== 'shrine') continue;
    if (f.type === 'R') for (const e of f.ents) if (e.lit && e.kind === 'brazier') { e.lt -= dt; if (e.lt <= 0) { e.lit = false; burst(e.x, e.y - 12, ['#6b6f7a', '#3b2f4a'], 6, 30); } }
    if (f.type === 'P' && f.tl > 0) { f.tl -= dt; bar = ['Counting stones: ' + Math.ceil(f.tl) + 's', f.tl / f.t0]; if (f.tl <= 0) { for (const o of f.ents) o.lit = false; f.next = 1; sfx('nope'); float(G.p.x, G.p.y - 26, 'TOO SLOW', '#e0584e'); } }
  }
  if (G.map === G.over && !G.trial) { if (bar) { $('boss').style.display = 'block'; $('bossn').textContent = bar[0]; $('bossf').style.width = bar[1] * 100 + '%'; G.pbar = 1; } else if (G.pbar) { G.pbar = 0; $('boss').style.display = 'none'; } }
}
// ---------- wonders must be defended while they wake ----------
Object.assign(WONDERS.elder, { cost: { wood: 60, fiber: 30, wheat: 20 }, bless: 'The land regrows twice as fast, butterflies return, and you gain a heart.' });
Object.assign(WONDERS.spire, { bless: 'Your light reaches far further, nights are gentler, an aurora returns, and you gain a heart.' });
Object.assign(WONDERS.colossus, { bless: '+50% Glow from everything, and you gain a heart.' });
Object.assign(WONDERS.forge, { bless: 'Workshops are twice as fast, lava cools so you can walk on it, and you gain a heart.' });
Object.assign(WONDERS.lily, { cost: { glowcap: 25, fiber: 50, bread: 8 }, bless: 'Gardens grow three times as fast, lily pads cover the swamp, and you gain a heart.' });
function wake(e) {
  const w = WONDERS[e.id]; if (st('w_' + e.id) || G.trial) { sfx('nope'); return; }
  if (!st('wp_' + e.id)) { if (!canAfford(w.cost)) { sfx('nope'); return; } pay(w.cost); bump('wp_' + e.id); }
  G.trial = { e, t: 45, sp: 1, big: 0 }; UI.close(); banner('THE GLOOM FIGHTS BACK', 'Stay close and hold out for 45 seconds'); sfx('nope'); sfx('blaze'); G.shake = .5;
}
function tickTrial(dt) {
  const T = G.trial; if (!T) return; const e = T.e, p = G.p, m = G.over;
  if (G.map !== m || Math.hypot(p.x - e.x, p.y - e.y) > 260) { G.trial = null; $('boss').style.display = 'none'; for (const o of m.ents) if (o.trial && !o.dead) kill(m, o); toast('tome', 0, WONDERS[e.id].n + ' dims again. Return and try once more, at no cost.'); return; }
  T.t -= dt; T.sp -= dt; $('boss').style.display = 'block'; $('bossn').textContent = WONDERS[e.id].n + ' is waking: ' + Math.ceil(T.t) + 's'; $('bossf').style.width = (1 - T.t / 45) * 100 + '%';
  if (Math.random() < dt * 20) { const a = rnd(6.28); G.fx.push({ x: e.x + Math.cos(a) * 30, y: e.y - 24 + Math.sin(a) * 30, vx: -Math.cos(a) * 30, vy: -Math.sin(a) * 30, life: .9, col: pick(['#f2c14e', '#ffe9a6', '#9be3e8']), g: 0, sz: 2 }); }
  let alive = 0; for (const o of m.ents) if (o.trial && !o.dead) alive++;
  if (T.sp <= 0 && alive < 7) {
    T.sp = 2.4; const pool = BIOME_MOBS[plotAt(e.tx, e.ty).biome].filter(k => k !== 'tuftle').concat('gloomling'), a = rnd(6.28), x = e.x + Math.cos(a) * 100, y = e.y + Math.sin(a) * 80;
    if (!solid(m, Math.floor(x / TS), Math.floor(y / TS))) { const q = spawnMob(m, pick(pool), x, y, { wasHit: true, trial: 1, guard: true }); burst(x, y - 4, ['#6f4a9c', '#3a2548'], 12, 50); if (!T.big && T.t < 20) { T.big = 1; q.elite = true; q.hp *= 6; q.mhp = q.hp; } }
  }
  if (T.t <= 0) { G.trial = null; $('boss').style.display = 'none'; for (const o of m.ents) if (o.trial && !o.dead) { kill(m, o); burst(o.x, o.y - 5, ['#6f4a9c', '#f2c14e'], 10, 60); } finishWake(e); }
}
function finishWake(e) {
  const w = WONDERS[e.id], b = plotAt(e.tx, e.ty).biome; bump('w_' + e.id); bump('wonders'); G.wakeFx = { x: e.x, y: e.y - 24, t: 0 }; G.shake = .8; G.freeze = .15; G.p.hp = maxHP();
  banner(w.n.toUpperCase() + ' AWAKENS', w.bless); say(STORY.wonder[e.id]); relight(); sfx('level'); sfx('kindle'); sfx('blaze'); gainXP(200);
  burst(e.x, e.y - 24, ['#f2c14e', '#ffe9a6', '#ffffff', '#e79ac0', '#9be3e8'], 120, 200);
  for (const pl of G.plots) if (pl.owned && pl.biome === b) pl.rev = 0; // the whole biome washes back into view
  if (e.id === 'elder') joinFolk('juniper', e.x, e.y + 14);
}
// ---------- weapon levels and mastery ----------
const WUP = {
  bow: [{ plank: 6, rope: 6 }, { ironbar: 5, rope: 8 }, { goldbar: 5, silk: 4 }, { glowstone: 3, silk: 8 }],
  hammer: [{ stone: 20, plank: 4 }, { ironbar: 8, brick: 6 }, { goldbar: 6, obsidian: 6 }, { glowstone: 3, obsidian: 12 }],
  wand: [{ crystal: 2, essence: 6 }, { crystal: 5, glass: 4 }, { goldbar: 5, lens: 2 }, { glowstone: 4, lens: 3 }]
};
function upWeapon(w) { const p = G.p, c = (WUP[w] || [])[wl(w)]; if (!c || !owns(w) || !canAfford(c)) { sfx('nope'); return; } pay(c); (p.wlv = p.wlv || {})[w] = wl(w) + 1; sfx('level'); banner(WEAPONS[w].n.toUpperCase() + ' +' + wl(w), 'Hits harder'); }
function arsenalHTML() {
  let h = '<hr><b>Arsenal</b> <small>Each weapon has its own level. Q or 1-4 to switch.</small>';
  for (const w in WEAPONS) {
    const d = WEAPONS[w], have = owns(w), cur = curW() === w, lv = wl(w), c = w === 'blade' ? null : (WUP[w] || [])[lv];
    h += `<div class="row">${img(w, 'b')}<div class="g"><b>${d.n}${have ? ' +' + lv : ''}</b> <small>${have ? 'power ' + GEAR.blade.val[lv] : ''}</small><br><small>${d.d}${w === 'blade' ? ' Upgrade it under Gear below.' : ''}</small>${have ? (c ? '<br>' + costHTML(c) : '') : '<br>' + costHTML(d.cost)}</div>`;
    h += have ? `${c ? `<button data-act="wup:${w}" ${canAfford(c) ? '' : 'disabled'}>Upgrade</button>` : ''}<button data-act="wset:${w}" ${cur ? 'disabled' : ''}>${cur ? 'Equipped' : 'Equip'}</button></div>` : `<button data-act="wbuy:${w}" ${canAfford(d.cost) ? '' : 'disabled'}>Make</button></div>`;
  }
  return h;
}
const MAST = { dmg: ['Might', '+3% damage'], pick: ['Grit', '+3% gathering power'], glow: ['Thrift', '+3% Glow'], speed: ['Stride', '+1% speed'] };
function mastery(k) { const p = G.p; if (p.sp <= 0) { sfx('nope'); return; } p.sp--; (p.mast = p.mast || {})[k] = (p.mast[k] || 0) + 1; bump('spent'); sfx('level'); }
function masteryHTML() { const m = G.p.mast || {}; return '<hr><b>Mastery</b> <small>Spend spare points here, as many times as you like.</small><div style="margin-top:6px">' + Object.keys(MAST).map(k => `<button data-act="mast:${k}" ${G.p.sp > 0 ? '' : 'disabled'} style="margin:0 6px 6px 0">${MAST[k][0]} ${m[k] || 0} <small style="display:inline">${MAST[k][1]} each</small></button>`).join('') + '</div>'; }
// ---------- companions: all of them walk with you, and you can see what they do ----------
function tickPet(dt) {
  const p = G.p, m = G.map, S = G.petS = G.petS || {}; let i = 0;
  for (const k in PETS) {
    if (!(p.pets || {})[k]) continue; const P = S[k] = S[k] || { x: p.x, y: p.y, cd: 1, t: 0 }; P.t += dt; P.cd -= dt; i++;
    const gx = p.x - p.face * (10 + i * 10), gy = p.y - (k === 'tuft' ? 0 : 12 + i * 2), d = Math.hypot(gx - P.x, gy - P.y);
    if (d > 240) { P.x = gx; P.y = gy; } else if (d > 2 && !(P.busy > 0)) { const s = Math.min(d, (44 + d * 3) * dt); P.x += (gx - P.x) / d * s; P.y += (gy - P.y) / d * s; }
    P.busy = (P.busy || 0) - dt;
    if (k === 'mote' && P.cd <= 0) {
      let best = null, bd = 90; for (const e of m.ents) if (e.t === 'mob' && !e.dead && MOBS[e.k].dmg) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; best = e; } }
      if (best) { P.cd = .8; for (let j = 0; j <= 8; j++) G.fx.push({ x: P.x + (best.x - P.x) * j / 8 + rnd(-2, 2), y: P.y + (best.y - 5 - P.y) * j / 8 + rnd(-2, 2), vx: 0, vy: 0, life: .22, col: j % 2 ? '#ffe9a6' : '#ffffff', g: 0, sz: 2 }); hitMob(m, best, wdmg() * .8); sfx('zap'); } else P.cd = .2;
    } else if (k === 'tuft') {
      for (const e of m.ents) if (e.t === 'drop' && e.age > .35) { const q = Math.hypot(p.x - e.x, p.y - e.y); if (q < 140 && q > 7) { e.vx = (p.x - e.x) / q * 190; e.vy = (p.y - 4 - e.y) / q * 190; } }
      if (P.cd <= 0) { P.cd = 22; const it = pick(['berry', 'fiber', 'berry', 'wheat', 'glow']), n = it === 'glow' ? rint(5, 15) : rint(1, 3); addItem(it, n, true); float(P.x, P.y - 12, 'TUFT FOUND ' + n + ' ' + (it === 'glow' ? 'GLOW' : ITEMS[it].n), '#8fd06a'); burst(P.x, P.y - 2, ['#8a5a3c', '#7fb860'], 8, 50); sfx('pick'); }
    } else if (k === 'hoot' && P.cd <= 0) {
      P.cd = .55; let best = null, bd = 70; const tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
      for (let b = ty - 4; b <= ty + 4; b++) for (let a = tx - 4; a <= tx + 4; a++) { const o = a < 0 || b < 0 || a >= m.w || b >= m.h ? null : m.occ[b * m.w + a]; if (o && o.t === 'node' && !o.dead && (NODES[o.k].tier || 0) <= p.gear.pick) { const q = Math.hypot(o.x - p.x, o.y - p.y); if (q < bd) { bd = q; best = o; } } }
      if (best) { best.hp -= GEAR.pick.val[p.gear.pick]; best.hitT = G.time; burst(best.x, best.y - 8, MATFX[MAT[best.k] || 's'][0], 4, 45); P.x = best.x + 7; P.y = best.y - 13; P.busy = .4; if (best.hp <= 0) breakNode(m, best); }
    }
  }
}
function drawPets(ox, oy, t) {
  for (const k in G.petS || {}) {
    const P = G.petS[k], x = Math.round(P.x - ox), y = Math.round(P.y - oy + Math.sin(t * 5 + k.length) * (k === 'tuft' ? .5 : 2));
    if (k === 'mote') { X.fillStyle = '#e58b3a'; X.fillRect(x - 3, y - 1, 7, 3); X.fillRect(x - 1, y - 3, 3, 7); X.fillRect(x - 2, y - 2, 5, 5); X.fillStyle = '#ffe9a6'; X.fillRect(x - 1, y - 1, 3, 3); X.fillStyle = '#ffffff'; X.fillRect(x, y, 1, 1); if (Math.random() < .4) G.fx.push({ x: P.x, y: P.y, vx: rnd(-4, 4), vy: 6, life: .4, col: '#f2c14e', g: 0, sz: 1 }); }
    else { let s = big(SPR.pet[k]); if (G.p.face < 0) s = flip(s); if (k === 'tuft') X.drawImage(SPR.shadow[1], x - 6, y - 2); X.drawImage(s, x - 8, y - s.height + 1); }
  }
}
function tickHard(dt) { const m = G.map; tickZones(m, dt); if (G.dun && m === G.dun) tickTraps(m, dt); tickShrines(dt); tickTrial(dt); tickEnv(dt); tickEvents(dt); }
FEATS.push(['boss5', 'Giant Killer', 'Bring down 5 dungeon bosses', () => [st('bossK'), 5], 500, 1], ['wup', 'Well Armed', 'Raise any weapon to +4', () => [G ? wmax() : 0, 4], 600, 1], ['relay', 'Fleet Flame', 'Complete a relay shrine', () => [st('relays'), 1], 250]);
