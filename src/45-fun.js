// The "fun layer": Blaze momentum, dash, crits, surprise events, fishing, feats.
const MAT = { tree: 'w', pine: 'w', frostpine: 'w', ashtree: 'w', willow: 'w', rock: 's', coalrock: 's', ironrock: 's', goldrock: 's', obsidian: 's', crystal: 'c', star: 'c', bush: 'l', reeds: 'l', cactus: 'l', glowshroom: 'l', sandpile: 'd', dig: 'd' };
const MATFX = { w: [['#8a5a3c', '#5e3b2e', '#7fb860', '#d9a066'], 'chop'], s: [['#9aa0a8', '#6b6f7a', '#cfc6b8', '#f4ecd8'], 'clink'], c: [['#9be3e8', '#4fb3bf', '#ffffff', '#f2c14e'], 'ting'], l: [['#7fb860', '#4f8f4a', '#a8d672'], 'rustle'], d: [['#e8d5a0', '#c9ad72', '#8a5a3c'], 'rustle'] };
function matFx(e, n) { const f = MATFX[MAT[e.k] || 's']; burst(e.x, e.y - 8, f[0], n, 55); sfx(f[1]); }
// ---------- Blaze: momentum meter that rewards active play ----------
const blazing = () => G.blazeT > 0;
function addBlaze(n) {
  if (blazing() || G.offline) return;
  if (G.auto && G.idleT > 1) n *= .4;
  n *= 1 + tk('blaze') / 100;
  G.blaze = Math.min(100, (G.blaze || 0) + n); G.blazeIdle = 0;
  if (G.blaze >= 100) {
    const p = G.p; G.blazeT = has('emberheart') ? 15 : 10; bump('blazes'); banner('BLAZE!', 'Double loot &middot; double speed'); sfx('blaze'); G.shake = .3;
    burst(p.x, p.y - 8, ['#f2c14e', '#e58b3a', '#ffe9a6', '#d0483f'], 50, 130);
    if (st('blazes') === 1) toast('xp', 0, 'Blaze! Gathering and fighting fills the meter. Use it well.');
  }
}
// ---------- dash ----------
function tryDash(ix, iy) {
  const p = G.p; if (p.dashCd > 0 || G.placing) return;
  let dx = ix, dy = iy;
  if (!dx && !dy) { if (G.time - INP.mouseT < 2) { dx = INP.wx - p.x; dy = INP.wy - (p.y - 5); } else dx = p.face; }
  const l = Math.hypot(dx, dy) || 1; p.dx = dx / l; p.dy = dy / l; p.dashT = .16; p.hop = canHop(p); p.dashCd = .65 * (1 - Math.min(60, tk('dash')) / 100); p.dashId = (p.dashId || 0) + 1; p.inv = Math.max(p.inv, .32);
  if (Math.abs(p.dx) > .2) p.face = p.dx > 0 ? 1 : -1; sfx('dash');
}
function dashFx(m) {
  const p = G.p;
  for (let i = 0; i < 2; i++) G.fx.push({ x: p.x + rnd(-3, 3), y: p.y - rnd(2, 12), vx: -p.dx * 20, vy: -p.dy * 20, life: .3, col: pick(['#f4ecd8', '#f2c14e', '#e58b3a']), g: 0, sz: 2 });
  const dmg = wdmg() * (has('dashstrike') ? 3 : 1);
  for (const o of m.ents) if (o.t === 'mob' && !o.dead && o.dashId !== p.dashId && Math.hypot(o.x - p.x, o.y - p.y) < (o.elite || o.boss ? 18 : 12)) { o.dashId = p.dashId; hitMob(m, o, dmg); if (o.dead && has('dashstrike')) p.dashCd = 0; bump('dashHits'); addBlaze(3); }
}
function fleeAI(e, dt, dx, dy, ds) {
  const s = MOBS[e.k].spd; e.pan = (e.pan || 0) - dt;
  if (Math.hypot(e.x - (e.lx || 0), e.y - (e.ly || 0)) < s * dt * .3 && e.pan <= 0) { e.pan = .5; e.dir = rnd(6.28); }
  e.lx = e.x; e.ly = e.y;
  if (e.pan > 0) return [Math.cos(e.dir) * s, Math.sin(e.dir) * s];
  const w = Math.sin(e.tm * 4) * .5; return [(-dx / ds - dy / ds * w) * s, (-dy / ds + dx / ds * w) * s];
}
// ---------- fishing ----------
const FISH = { ember: [['cinder', 50], ['obsidian', 25], ['goldore', 25]], mire: [['fish', 45], ['slime', 25], ['glowcap', 20], ['sunfish', 10]], '': [['fish', 66], ['sunfish', 7], ['essence', 9], ['glow', 18]] };
const _wt = { t: 'water' };
function waterTarget(useMouse) {
  const p = G.p, m = G.over, tx = useMouse ? Math.floor(INP.wx / TS) : Math.floor(p.x / TS) + p.face, ty = useMouse ? Math.floor(INP.wy / TS) : Math.floor((p.y - 3) / TS);
  if (tx < 0 || ty < 0 || tx >= WORLD || ty >= WORLD || m.tiles[ty * WORLD + tx] !== T_WATER || !plotAt(tx, ty).owned) return null;
  const x = tx * TS + 8, y = ty * TS + 14; if (Math.hypot(x - p.x, y - 6 - (p.y - 5)) > 36) return null;
  _wt.x = x; _wt.y = y; _wt.tx = tx; _wt.ty = ty; return _wt;
}
function startFish(e) {
  G.fish = { x: e.x, y: e.y - 6, t: rnd(1.2, 3.4), st: 0, biome: plotAt(e.tx, e.ty).biome }; sfx('swing'); G.p.swing = .2; G.p.tool = 'pick'; G.p.sa = Math.atan2(e.y - G.p.y, e.x - G.p.x);
  if (!st('hintF')) { bump('hintF'); toast('fish', 0, 'Fishing: wait for the ! then click or press Space.'); }
}
function tickFish(dt, moved) {
  const f = G.fish, p = G.p; if (moved || G.map !== G.over) { G.fish = null; return; }
  f.t -= dt;
  if (f.st === 0) { if (INP.pressed) { G.fish = null; return; } if (f.t <= 0) { f.st = 1; f.t = .85; sfx('bite'); burst(f.x, f.y, ['#ffffff', '#9be3e8'], 6, 40); } }
  else if (INP.pressed) {
    const it = wpick(FISH[f.biome] || FISH['']), n = it === 'glow' ? rint(15, 40) : 1;
    addItem(it, n); bump('fish'); gainXP(6); addBlaze(8); sfx('chest'); G.freeze = .05;
    burst(f.x, f.y, ['#ffffff', '#9be3e8', '#5aa9e6'], 16, 80); float(p.x, p.y - 26, it === 'glow' ? 'TREASURE!' : ITEMS[it].n + '!', '#9be3e8'); G.fish = null;
  } else if (f.t <= 0) { float(f.x, f.y - 8, 'GOT AWAY', '#e0584e'); sfx('nope'); G.fish = null; }
  INP.pressed = false;
}
// ---------- surprise events ----------
function freeNear(min, max) {
  const m = G.over, p = G.p, px = Math.floor(p.x / TS), py = Math.floor(p.y / TS);
  for (let i = 0; i < 30; i++) {
    const a = rnd(6.28), r = rnd(min, max), tx = Math.round(px + Math.cos(a) * r), ty = Math.round(py + Math.sin(a) * r);
    if (!solid(m, tx, ty) && !m.path[ty * WORLD + tx]) { const pl = plotAt(tx, ty), lx = tx % PLOT, ly = ty % PLOT; if (pl.feat && lx >= 2 && lx <= 10 && ly >= 2 && ly <= 10) continue; return [tx, ty]; }
  }
  return null;
}
function tickFun(dt) {
  const p = G.p;
  if (blazing()) {
    G.blazeT -= dt; G.blaze = Math.max(0, G.blazeT * 10);
    if (Math.random() < dt * 30) G.fx.push({ x: p.x + rnd(-4, 4), y: p.y - rnd(0, 12), vx: rnd(-8, 8), vy: rnd(-40, -15), life: rnd(.3, .6), col: pick(['#f2c14e', '#e58b3a', '#ffe9a6', '#d0483f']), g: 0, sz: Math.random() < .4 ? 2 : 1 });
  } else { G.blazeIdle = (G.blazeIdle || 0) + dt; if (G.blazeIdle > 4 && G.blaze > 0 && !has('emberheart')) G.blaze = Math.max(0, G.blaze - dt * 6); }
  if (AU.lp) AU.lp.frequency.value = blazing() ? 5200 : 1500;
  G.pcT = (G.pcT || 0) - dt; if (G.pcT <= 0) G.pc = 0;
  G.stars = G.stars || [];
  for (const s of G.stars) {
    s.t -= dt;
    if (s.t <= 0) {
      const m = G.over, i = s.ty * WORLD + s.tx; s.dead = true;
      if (!m.occ[i]) put(m, { t: 'node', k: 'star', hp: NODES.star.hp, hit: 0 }, s.tx, s.ty);
      if (G.map === m) { G.shake = .45; G.freeze = .06; sfx('star'); burst(s.tx * TS + 8, s.ty * TS + 8, ['#f2c14e', '#ffe9a6', '#ffffff', '#e58b3a'], 40, 130); }
    }
  }
  if (G.stars.length && G.stars[0].dead) G.stars = G.stars.filter(s => !s.dead);
  if (G.map !== G.over) return;
  G.glintT = (G.glintT === undefined ? 70 : G.glintT) - dt;
  if (G.glintT <= 0) {
    G.glintT = rnd(90, 150); const q = freeNear(5, 8);
    if (q) { spawnMob(G.over, 'glint', q[0] * TS + 8, q[1] * TS + 12, { life: 28 }); sfx('glint'); toast('glow', 0, 'A Glint is nearby. Catch it! (Shift to dash)'); burst(q[0] * TS + 8, q[1] * TS + 6, ['#f2c14e', '#ffe9a6'], 20, 80); }
  }
  G.starT = (G.starT === undefined ? 110 : G.starT) - dt;
  if (G.starT <= 0) {
    G.starT = rnd(160, 250); const q = freeNear(3, 7);
    if (q) { G.stars.push({ tx: q[0], ty: q[1], t: 2.6 }); sfx('glint'); toast('glowstone', 0, 'A star is falling nearby!'); }
  }
}
function tickGlint(e, dt, m) { // called for every glint each frame
  e.life -= dt; if (Math.random() < dt * 14) G.fx.push({ x: e.x + rnd(-5, 5), y: e.y - rnd(2, 9), vx: 0, vy: -8, life: .5, col: pick(['#f2c14e', '#ffe9a6', '#ffffff']), g: 0, sz: 1 });
  if (e.life <= 0) { kill(m, e); burst(e.x, e.y - 5, ['#f2c14e', '#ffe9a6'], 14, 60); float(e.x, e.y - 14, 'IT SLIPPED AWAY', '#cfc6b8'); }
}
function pickSfx() { G.pc = Math.min(16, (G.pc || 0) + 1); G.pcT = .7; if (AU.ctx && !AU.mute) AU.tone(620 * Math.pow(2, G.pc / 12), .07, 'square', .04, 180); }
// ---------- feats: lots of small goals, each with a reward ----------
const FEATS = [
  ['wood1', 'Woodcutter', 'Fell 40 trees', () => [st('m_w'), 40], 50], ['wood2', 'Lumberjack', 'Fell 300 trees', () => [st('m_w'), 300], 300],
  ['stone1', 'Stonebreaker', 'Break 40 rocks', () => [st('m_s'), 40], 50], ['stone2', 'Quarrier', 'Break 300 rocks', () => [st('m_s'), 300], 300],
  ['kill1', 'Gloom Swatter', 'Defeat 10 monsters', () => [st('kills'), 10], 60], ['kill2', 'Monster Hunter', 'Defeat 100 monsters', () => [st('kills'), 100], 400, 1],
  ['crit', 'Sharp Eye', 'Land 30 critical hits', () => [st('crits'), 30], 80], ['dash', 'Comet', 'Dash through 25 monsters', () => [st('dashHits'), 25], 150],
  ['blaze1', 'First Blaze', 'Fill the Blaze meter', () => [st('blazes'), 1], 40], ['blaze2', 'Wildfire', 'Blaze 15 times', () => [st('blazes'), 15], 300, 1],
  ['gild', 'Gilded Touch', 'Break 5 gilded things', () => [st('gilds'), 5], 150], ['star', 'Stargazer', 'Crack open 3 fallen stars', () => [st('stars'), 3], 200, 1],
  ['glint1', 'Glint Catcher', 'Catch a Glint', () => [st('glints'), 1], 100], ['glint2', 'Glint Hunter', 'Catch 6 Glints', () => [st('glints'), 6], 500, 1],
  ['elite', 'Giant Slayer', 'Defeat 3 Greater monsters', () => [st('elites'), 3], 250], ['dig', 'Treasure Nose', 'Dig up 5 buried caches', () => [st('digs'), 5], 120],
  ['fish1', 'Angler', 'Land 10 catches', () => [st('fish'), 10], 80], ['fish2', 'Master Angler', 'Land 60 catches', () => [st('fish'), 60], 400, 1],
  ['build', 'Homemaker', 'Have 12 buildings standing', () => [G.builds.length - 1, 12], 150], ['shrine', 'Shrine Keeper', 'Awaken 4 shrines', () => [st('puzzles'), 4], 400, 1],
  ['rich1', 'Glowing', 'Earn 1,000 Glow', () => [st('earned'), 1000], 100], ['rich2', 'Radiant', 'Earn 20,000 Glow', () => [st('earned'), 20000], 1000, 1],
  ['won1', 'Waker', 'Awaken a wonder', () => [st('wonders'), 1], 300, 1], ['won5', 'The World Remembers', 'Awaken all 5 wonders', () => [st('wonders'), 5], 3000, 1], ['bridge', 'Bridge Builder', 'Build 8 bridges', () => [st('b_bridge'), 8], 100],
  ['dk3', 'Delver', 'Clear 3 different special dungeons', () => [dkCleared(), 3], 400, 1], ['dk5', 'Dungeon Master', 'Clear all 5 special dungeons', () => [dkCleared(), 5], 1500, 1],
  ['pit5', 'Pit Fighter', 'Survive wave 5 in the Howling Pit', () => [st('pit'), 5], 200], ['pit10', 'Champion', 'Survive wave 10 in the Howling Pit', () => [st('pit'), 10], 800, 1],
  ['well5', 'Deep Diver', 'Reach depth 5 in the Bottomless Well', () => [st('well'), 5], 300], ['well15', 'Abyss Walker', 'Reach depth 15 in the Bottomless Well', () => [st('well'), 15], 2000, 1],
  ['disc1', 'Curious', 'Discover 12 kinds of item', () => [st('disc'), 12], 80], ['disc2', 'Collector', 'Discover 28 kinds of item', () => [st('disc'), 28], 600, 1]
];
function checkFeats() {
  for (const [id, n, , fn, r, sp] of FEATS) {
    if (st('f_' + id)) continue; const [c, need] = fn(); if (c < need) continue;
    bump('f_' + id); addItem('glow', r, true); if (sp) G.p.sp++; gainXP(15); sfx('chest');
    toast('relic', 0, 'Feat: ' + n + ' (+' + r + ' Glow' + (sp ? ', +1 skill point' : '') + ')');
  }
}
function featsHTML() {
  const done = FEATS.filter(f => st('f_' + f[0])).length;
  return `<hr><b>Feats</b> <span class="dim">${done}/${FEATS.length}</span>` + FEATS.map(([id, n, d, fn, r, sp]) => { const ok = st('f_' + id), [c, need] = fn(); return `<div class="row" style="padding:3px 6px"><div class="g"><b style="color:${ok ? 'var(--green)' : 'var(--line)'}">${ok ? '&#10003; ' : ''}${n}</b> <small>${d}${ok ? '' : ` (${fmt(Math.min(c, need))}/${fmt(need)})`}</small></div><span class="cost">${img('glow', 's')}${r}${sp ? ' ' + img('tome', 's') : ''}</span></div>`; }).join('');
}
// ---------- drawing for this layer ----------
function drawFun(ox, oy, t) {
  for (const s of G.stars || []) {
    const x = s.tx * TS + 8 - ox, y = s.ty * TS + 12 - oy, k = clamp(1 - s.t / 2.6, 0, 1), sh = SPR.shadow[k > .66 ? 2 : k > .33 ? 1 : 0];
    X.drawImage(sh, Math.round(x - sh.width / 2), y - 2);
    const fx = Math.round(x + s.t * 46), fy = Math.round(y - s.t * 150); X.drawImage(SPR.star, fx - 6, fy - 10);
    G.fx.push({ x: fx + ox + rnd(-2, 2), y: fy + oy - 4, vx: 20, vy: -60, life: .35, col: pick(['#f2c14e', '#ffe9a6', '#ffffff']), g: 0, sz: 2 });
  }
  const f = G.fish;
  if (f) {
    const p = G.p, bx = Math.round(f.x - ox), by = Math.round(f.y - oy + (f.st ? Math.sin(t * 40) * 1.5 : Math.sin(t * 3))), hx = p.x - ox + p.face * 5, hy = p.y - oy - 10;
    X.fillStyle = '#f4ecd8'; for (let i = 0; i <= 10; i++) { const q = i / 10; X.fillRect(Math.round(hx + (bx - hx) * q), Math.round(hy + (by - hy) * q + Math.sin(q * Math.PI) * 5), 1, 1); }
    X.fillStyle = '#d0483f'; X.fillRect(bx - 1, by - 1, 3, 2); X.fillStyle = '#ffffff'; X.fillRect(bx - 1, by + 1, 3, 1);
    if (f.st && Math.floor(t * 12) % 2) { ptext(X, '!', bx, by - 12, '#f2c14e'); ptext(X, '!', bx + 1, by - 12, '#f2c14e'); }
  }
}
