// Gameplay: player, combat, gathering, buildings, puzzles, idle systems.
const INP = { k: {}, mx: 0, my: 0, wx: 0, wy: 0, down: false, pressed: false, mouseT: -9 };
const maxHP = () => 5 + (st('sunlit') ? 3 : 0) + GEAR.vessel.val[G.p.gear.vessel] + (has('stout') ? 2 : 0) + (G.p.relics.root ? 2 : 0) + tk('hp') + st('wonders');
const count = id => G.inv[id] || 0;
const xpNeed = l => 14 + l * 14 + l * l * 4;
const bump = (k, n = 1) => G.stats[k] = st(k) + n;
function canAfford(cost, mult = 1) { for (const k in cost) if (count(k) < cost[k] * mult) return false; return true; }
function pay(cost, mult = 1) { for (const k in cost) G.inv[k] -= cost[k] * mult; UI.dirty = true; }
function refund(cost, mult = 1) { for (const k in cost) G.inv[k] = count(k) + cost[k] * mult; UI.dirty = true; }
function addItem(id, n, quiet) {
  if (id === 'glow') { n = Math.round(n * (has('haggle') ? 1.3 : 1) * (st('w_colossus') ? 1.5 : 1) * (1 + tk('glow') / 100)); G.glow += n; bump('earned', n); }
  else {
    if (!st('g_' + id)) { bump('disc'); if (!G.offline && G.time > 1) { toast(id, 0, 'New discovery: ' + ITEMS[id].n); G.p.xp += 5; } }
    G.inv[id] = count(id) + n; bump('g_' + id, n);
  }
  if (G.offline) G.offline[id] = (G.offline[id] || 0) + n; else if (!quiet) { toast(id, n); if (G.dun) (G.bag2 = G.bag2 || {})[id] = (G.bag2[id] || 0) + n; }
  UI.dirty = true;
}
function gainXP(n) {
  const p = G.p; p.xp += n * (has('scholar') ? 1.3 : 1) * (helped('quill') ? 1.3 : met('quill') ? 1.15 : 1) * (1 + tk('xp') / 100);
  while (p.xp >= xpNeed(p.lvl)) {
    p.xp -= xpNeed(p.lvl); p.lvl++; p.sp++; p.hp = maxHP();
    if (!G.offline) { banner('LEVEL ' + p.lvl, '+1 skill point &middot; press K'); sfx('level'); burst(p.x, p.y - 8, ['#f2c14e', '#ffe9a6', '#9be3e8'], 24, 70); }
    addItem('glow', 10 + p.lvl * 5, true);
  }
  UI.dirty = true;
}
function burst(x, y, cols, n = 6, spd = 40, g = 120) { if (G.offline) return; for (let i = 0; i < n; i++) { const a = rnd(6.28), s = rnd(spd * .3, spd); G.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * .4, life: rnd(.25, .6), col: pick(cols), g, sz: Math.random() < .3 ? 2 : 1 }); } }
function float(x, y, txt, col = '#f4ecd8') { if (!G.offline) G.floats.push({ x, y, txt, col, life: 1 }); }
function dropItem(map, item, n, x, y) {
  const per = n > 5 ? Math.ceil(n / 5) : 1;
  while (n > 0) { const c = Math.min(per, n); n -= c; const a = rnd(6.28), s = rnd(20, 50); map.ents.push({ t: 'drop', item, n: c, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7, z: 4, vz: rnd(50, 90), age: 0 }); }
}
function breakNode(map, e, byWisp) {
  const d = NODES[e.k]; kill(map, e); if (e.k === 'secret') { if (e.onDig) e.onDig(e); else solve(G.plots[e.plot]); return; }
  if (e.plot !== undefined && map === G.over) G.plots[e.plot].n--;
  const mult = (e.gild ? 3 : 1) * (!byWisp && blazing() ? 2 : 1) * (!byWisp && has('moon') && G.night ? 2 : 1);
  for (const [it, a, b, ch] of d.drops) {
    if (Math.random() > ch) continue;
    let n = (rint(a, b) + (has('bounty') && it !== 'glow' ? 1 : 0)) * mult; if (Math.random() < (has('keen') ? .25 : 0) + (byWisp ? 0 : tk('loot') / 100)) n *= 2;
    if (byWisp) { addItem(it, n, true); } else dropItem(map, it, n, e.x, e.y - 4);
  }
  if (Math.random() < .3) { if (byWisp) addItem('glow', 1, true); else dropItem(map, 'glow', rint(1, 2) * mult, e.x, e.y - 4); }
  bump('m_' + (MAT[e.k] || 's')); if (e.k === 'star') bump('stars'); if (e.k === 'dig') { bump('digs'); if (!byWisp && Math.random() < .25) givePage(); }
  if (e.gild) { bump('gilds'); const g = rint(8, 15) * (1 + (e.plot !== undefined ? G.plots[e.plot].ring : 1)); if (byWisp) addItem('glow', g, true); else { dropItem(map, 'glow', g, e.x, e.y - 4); float(e.x, e.y - 24, 'GILDED!', '#f2c14e'); sfx('coin'); addBlaze(15); } }
  gainXP(d.xp * (byWisp ? .5 : 1) * (e.gild ? 3 : 1));
  if (map === G.map) { burst(e.x, e.y - 6, MATFX[MAT[e.k] || 's'][0], e.gild ? 24 : 12, 70); sfx('break'); if (!byWisp) { G.freeze = .035; G.shake = Math.max(G.shake, .08); addBlaze(3); } }
}
function hurt(n, fx, fy) {
  const p = G.p; if (p.inv > 0) return; if (G.map.course && p.y < G.map.course) { throwBack(G.map); return; }
  if (!st('hintHeart') && G.map === G.over) { bump('hintHeart'); toast('tome', 0, 'Hearts only mend by the Hearth, or with food (F eats). Pack something before you go far.'); }
  p.hp -= n; p.inv = .9; p.regen = 0; G.shake = .25; sfx('hurt'); m2Hurt();
  const d = Math.hypot(p.x - fx, p.y - fy) || 1; p.kx = (p.x - fx) / d * 120; p.ky = (p.y - fy) / d * 120;
  burst(p.x, p.y - 6, ['#d0483f', '#f4ecd8'], 8, 60); UI.dirty = true;
  if (p.hp <= 0) {
    if (has('phoenix') && G.phoenixT <= 0) { G.phoenixT = 90; p.hp = maxHP(); p.inv = 2; banner('PHOENIX WICK', 'Reignited'); burst(p.x, p.y - 6, ['#f2c14e', '#e58b3a', '#ffe9a6'], 40, 110); sfx('level'); return; }
    const lost = G.dun ? haulLoss() : false; if (G.dun) leaveDungeon();
    p.x = 42 * TS + 8; p.y = 44 * TS + 8; p.hp = maxHP(); p.inv = 3; p.kx = p.ky = 0; G.autoTg = null; G.path = null;
    banner('SNUFFED OUT', lost ? 'Relit at the Hearth. Half of what you found down there is gone.' : 'Relit at the Hearth. Nothing was lost.'); sfx('kindle');
  }
}
function mobDie(map, e) {
  const d = MOBS[e.k]; kill(map, e); if (e.onDie) e.onDie(e);
  const mult = (e.elite ? 4 : 1) * (blazing() ? 2 : 1);
  if (!e.nodrop) for (const [it, a, b, ch] of d.drops) if (Math.random() <= ch) dropItem(map, it, rint(a, b) * mult, e.x, e.y - 4);
  if (e.k === 'glint') { bump('glints'); dropItem(map, 'glow', 6 * st('plots'), e.x, e.y - 4); float(e.x, e.y - 20, 'CAUGHT!', '#f2c14e'); sfx('chest'); addBlaze(30); }
  if (e.elite) { bump('elites'); const l = pick(CHEST_LOOT[Math.min(3, 1 + (st('plots') > 10 ? 1 : 0) + (st('plots') > 24 ? 1 : 0))]); dropItem(map, l[0], rint(l[1], l[2]), e.x, e.y - 4); float(e.x, e.y - 26, 'GREATER ' + d.n + ' DOWN', '#f2c14e'); sfx('chest'); }
  if (!e.nodrop) { gainXP(d.xp * (e.elite ? 4 : 1)); if (d.dmg) bump('kills'); bump('k_' + e.k); } burst(e.x, e.y - 5, ['#6f4a9c', '#b58ad6', '#1a1423', '#f4ecd8'], e.elite ? 30 : 16, 80); sfx('break');
  G.freeze = e.elite || e.boss ? .12 : .06; G.shake = Math.max(G.shake, e.elite ? .3 : .12); addBlaze(e.elite ? 25 : 6);
  if (e.boss && !e.nodrop) bump('bossK');
  if (e.boss && map.dk) dkBossDown(map, e);
  else if (e.boss) {
    const tier = map.tier, r = map.bossRoom; bump('d' + tier, st('d' + tier) ? 0 : 1); $('boss').style.display = 'none';
    for (const o of map.ents) if (o.t === 'mob' && !o.dead) { kill(map, o); burst(o.x, o.y - 5, ['#6f4a9c'], 8, 50); }
    put(map, { t: 'chest', tier, src: 'boss', open: false }, r.mx, r.my);
    put(map, { t: 'portal', tier: 4, exit: true }, r.mx, r.my - 2);
    banner(d.n.toUpperCase() + ' FALLS', 'Claim your reward'); say(STORY.boss[e.k][1]); sfx('level'); G.shake = .6;
  }
}
function hitMob(map, e, dmg) {
  if (e.pat) { if (!warderHit(e)) return; dmg *= 50; }
  if (e.one) dmg = 1;
  if (e.boss && BOSSHIT[e.k]) { const r = BOSSHIT[e.k](e, dmg); if (r === false) return; dmg = r; }
  if (e.shield) { if (G.time - (e.cl || 0) > .8) { e.cl = G.time; float(e.x, e.y - 34, 'SHIELDED. CUT THE VEINS', '#b58ad6'); sfx('nope'); } return; }
  const p = G.p, crit = Math.random() < .12 + tk('crit') / 100; if (blazing()) dmg *= 1.5; if (crit) { dmg *= 2; bump('crits'); sfx('crit'); G.freeze = .04; }
  e.hp -= dmg; e.hit = .15; e.wasHit = true; addBlaze(2);
  const d = Math.hypot(e.x - p.x, e.y - p.y) || 1; if (!e.boss) { e.kx = (e.x - p.x) / d * 110; e.ky = (e.y - p.y) / d * 110; }
  float(e.x, e.y - 14 - (e.elite ? 12 : 0), Math.round(dmg) + (crit ? '!' : ''), crit ? '#f2c14e' : '#ffe9a6'); burst(e.x, e.y - 5, crit ? ['#f2c14e', '#ffffff'] : ['#f4ecd8'], crit ? 10 : 4, crit ? 80 : 45);
  if (e.hp <= 0) mobDie(map, e);
}
const CHEST_LOOT = [null, [['ironbar', 2, 4], ['plank', 4, 8], ['jam', 1, 2], ['coal', 4, 8]], [['goldbar', 2, 3], ['gear', 2, 3], ['glass', 3, 5], ['cloth', 2, 3]], [['glowstone', 1, 2], ['goldbar', 3, 5], ['lens', 1, 2], ['crystal', 3, 5]]];
function openChest(map, e) {
  if (e.open) return; if (e.src === 'tide') { e.open = true; G.stats.tideChest = Math.max(0, st('tideChest') - 1); sfx('chest'); G.shake = .2; dropItem(map, 'glow', 80 + G.day * 10, e.x, e.y - 4); const l = pick(CHEST_LOOT[e.tier]); dropItem(map, l[0], rint(l[1], l[2]) * 2, e.x, e.y - 4); giveTrinket(e.tier); burst(e.x, e.y - 6, ['#9be3e8', '#f2c14e', '#ffffff'], 20, 80); setTimeout(() => { if (!e.dead) kill(map, e); }, 4000); return; }
  if (e.src === 'key') { e.open = true; map.keys = (map.keys || 0) + 1; sfx('level'); float(e.x, e.y - 22, 'KEY ' + map.keys + '/' + map.need, '#f2c14e'); burst(e.x, e.y - 6, ['#f2c14e', '#ffe9a6'], 14, 60); return; }
  e.open = true; sfx('chest'); burst(e.x, e.y - 6, ['#f2c14e', '#ffe9a6'], 20, 80);
  const m = (has('lucky') ? 1.5 : 1) * (e.src === 'room' ? .4 : 1), t = e.tier;
  dropItem(map, 'glow', Math.round([0, 40, 100, 240][t] * m), e.x, e.y);
  shuffle(CHEST_LOOT[t].slice()).slice(0, e.src === 'room' ? 1 : 2).forEach(([it, a, b]) => dropItem(map, it, Math.ceil(rint(a, b) * m), e.x, e.y));
  if (e.final) dunCleared(map, e);
  if (e.src !== 'room' && e.src !== 'cache') givePage();
  if (e.src === 'boss' && t === 1) joinFolk('ashby', e.x, e.y + 12);
  m2Chest(map, e, t);
  if (e.plot !== undefined) G.plots[e.plot].looted = true;
  if (e.src === 'shrine') { G.p.sp++; toast('tome', 1, 'Skill point'); }
  if (e.src === 'boss') {
    const r = DUNGEONS[t].relic;
    if (!G.p.relics[r]) { G.p.relics[r] = 1; G.p.hp = maxHP(); banner(t === 3 ? 'DAYBREAK' : RELICS[r].n.toUpperCase(), t === 3 ? 'The Gloom Heart is out. The land is yours to light.' : RELICS[r].d); toast('relic', 1, RELICS[r].n); if (t === 3) say(STORY.end); }
  }
  UI.dirty = true;
}
function solve(plot) {
  plot.solved = true; bump('puzzles'); const c = spawnChest(plot);
  banner('SHRINE AWAKENED', 'A chest appears'); sfx('level'); gainXP(30 * plot.feat.tier); burst(c.x, c.y - 6, ['#9be3e8', '#f4ecd8'], 24, 80);
}
function strike(e) {
  if (e.kind === 'torch' || e.kind === 'menhir') return; if (PSTRIKE[e.kind]) { PSTRIKE[e.kind](e); return; } if (e.kind === 'statue') { statueHint(e); return; } if (e.kind === 'shard') { takeShard(e); return; } if (e.kind === 'sun') { strikeSun(e); return; }
  if (e.kind === 'lever') { resetRoom(e); return; }
  const plot = G.plots[e.plot], f = plot.feat;
  if (plot.solved) return;
  if (f.type === 'R') { strikeRelay(e, plot, f); if (plot.solved) bump('relays'); return; }
  if (e.kind === 'brazier') {
    for (const o of f.grid) if (Math.abs(o.gi - e.gi) + Math.abs(o.gj - e.gj) <= 1) { o.lit = !o.lit; burst(o.x, o.y - 12, ['#e58b3a', '#f2c14e'], 4, 30); }
    note(e.lit ? 4 : 1); if (!st('hintL')) { bump('hintL'); toast('tome', 0, 'Each brazier flips its neighbours. Light them all.'); }
    if (f.grid.every(o => o.lit)) solve(plot);
  } else if (e.kind === 'chime') {
    if (f.mode === 'idle') { f.mode = 'show'; f.pos = 0; f.tm = .5; if (f.rev) float(e.x, e.y - 24, 'THEN STRIKE IT BACKWARDS', '#9be3e8'); if (!st('hintS')) { bump('hintS'); toast('tome', 0, 'Watch the stones, then strike them in the same order.'); } }
    else if (f.mode === 'input') {
      e.lit = .3; note(e.ci * 2);
      if (f.seq[f.rev ? f.seq.length - 1 - f.pos : f.pos] === e.ci) { f.pos++; if (f.pos >= f.seq.length) solve(plot); }
      else { f.mode = 'idle'; sfx('nope'); float(e.x, e.y - 20, 'AGAIN', '#e0584e'); }
    }
  } else if (e.kind === 'pip') {
    if (e.lit) return;
    if (!st('hintP')) { bump('hintP'); toast('tome', 0, 'Strike the stones in counting order.'); }
    if (e.num === f.next) { e.lit = true; f.next++; if (f.next === 2) f.tl = f.t0 = f.tier > 1 ? 36 : 26; note(e.num); if (f.next > f.n) solve(plot); }
    else { for (const o of f.ents) o.lit = false; f.next = 1; f.tl = 0; sfx('nope'); float(e.x, e.y - 20, 'AGAIN', '#e0584e'); }
  }
}
function enterDungeon(tier) {
  const p = G.p; G.ret = { x: p.x, y: p.y }; G.dun = genDungeon(tier); G.map = G.dun; p.x = G.dun.spawn.x; p.y = G.dun.spawn.y; G.autoTg = null; G.path = null;
  banner(DUNGEONS[tier].n.toUpperCase(), 'Something waits at the end'); sfx('kindle'); save();
}
function leaveDungeon() { dunLeft(G.dun); const p = G.p; G.map = G.over; p.x = G.ret.x; p.y = G.ret.y; G.ret = null; G.dun = null; G.autoTg = null; G.path = null; $('boss').style.display = 'none'; }

function findTarget(useMouse) {
  const p = G.p, m = G.map, cx = p.x, cy = p.y - 5, R = 30; let best = null, bs = 1e9;
  const sc = (e, ex, ey) => { const d = Math.hypot(ex - cx, ey - cy); if (d > R) return; let s = useMouse ? Math.hypot(ex - INP.wx, ey - INP.wy) : d; if (e.t === 'mob') s -= 8; if (s < bs) { bs = s; best = e; } };
  const tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
  for (let j = ty - 2; j <= ty + 2; j++) for (let i = tx - 2; i <= tx + 2; i++) { if (i < 0 || j < 0 || i >= m.w || j >= m.h) continue; const o = m.occ[j * m.w + i]; if (o && !(o.t === 'pillar' && (o.kind === 'torch' || o.kind === 'menhir')) && o.t !== 'block' && !(o.t === 'gate' && o.lock !== 'key') && o.t !== 'turret') sc(o, o.x, o.y - 6); }
  for (const e of m.ents) if ((e.t === 'mob' || e.t === 'npc') && !e.dead) sc(e, e.x, e.y - (e.elite ? 10 : 5));
  if (!best && m.dig) return digTarget(useMouse);
  if (!best && m.kind === 'over' && !G.fish) return waterTarget(useMouse);
  return best;
}
function doAction(e) {
  const p = G.p, m = G.map, fresh = INP.pressed;
  if (e.x !== p.x) p.face = e.x > p.x ? 1 : -1;
  if (e.t === 'dirt') { digHit(e); return; }
  if (e.t === 'wonder' && G.trial && G.trial.e === e && G.trial.kind === 'stoke') { stokeForge(e); return; }
  if (e.t === 'node') {
    const d = NODES[e.k]; p.swing = .2; p.cd = blazing() ? .16 : .3; p.tool = 'pick'; p.sa = Math.atan2(e.y - 6 - (p.y - 5), e.x - p.x);
    if ((d.tier || 0) > p.gear.pick) { if (G.time - (e.warn || -9) > 1.2) { e.warn = G.time; float(e.x, e.y - 20, 'NEEDS ' + TIER_NAME[d.tier] + ' PICK', '#e0584e'); sfx('nope'); } return; }
    let pw = GEAR.pick.val[p.gear.pick] * (blazing() ? 2 : 1) * (1 + tk('pick') / 100); const crit = Math.random() < .12 + tk('crit') / 100;
    if (crit) { pw *= 2; bump('crits'); float(e.x, e.y - 22, 'CRIT!', '#f2c14e'); sfx('crit'); G.freeze = .04; }
    e.hp -= pw; e.hitT = G.time; matFx(e, crit ? 10 : 5); addBlaze(1);
    if (e.hp <= 0) breakNode(m, e);
    m2NodeHit(e, pw, crit);
    if (curW() === 'hammer') hammerNodes(e, pw);
  } else if (e.t === 'mob') attack(e);
  else if (!fresh) return;
  else if (e.t === 'water') startFish(e);
  else if (e.t === 'build') { if (e.k === 'shaft') enterUnder(e); else if (e.k === 'rush') UI.open('rush', e); else UI.open('building', e); }
  else if (e.t === 'gate') unlockGate(e);
  else if (e.t === 'wonder') UI.open('wonder', e);
  else if (e.t === 'npc') UI.open('npc', e);
  else if (e.t === 'cocoon') freeSpark(e);
  else if (e.t === 'pillar') { p.swing = .2; p.cd = .3; p.sa = Math.atan2(e.y - p.y, e.x - p.x); strike(e); }
  else if (e.t === 'chest') openChest(m, e);
  else if (e.t === 'portal') usePortal(e);
}
// ---------- auto-forage (idle play) ----------
let _prev = null;
function autoFind() {
  const m = G.map, p = G.p, W = m.w, sx = Math.floor(p.x / TS), sy = Math.floor(p.y / TS), tier = p.gear.pick;
  if (!_prev || _prev.length !== W * m.h) _prev = new Int32Array(W * m.h); _prev.fill(-1);
  const q = [sy * W + sx]; _prev[q[0]] = q[0];
  for (let h = 0; h < q.length; h++) {
    const c = q[h], cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= W || y >= m.h || Math.abs(x - sx) > 16 || Math.abs(y - sy) > 16) continue;
      const o = m.occ[y * W + x];
      if (o && ((o.t === 'node' && o.k !== 'secret' && (NODES[o.k].tier || 0) <= tier) || (o.t === 'chest' && !o.open))) {
        const path = []; let k = c; while (k !== q[0]) { path.unshift([k % W, (k / W) | 0]); k = _prev[k]; }
        return { tg: o, path };
      }
      const n = y * W + x; if (_prev[n] !== -1 || solid(m, x, y)) continue;
      _prev[n] = c; q.push(n);
    }
  }
  return null;
}
function autoThink(dt) {
  const p = G.p, m = G.map, r = { ix: 0, iy: 0, act: false };
  if (p.hp <= maxHP() * .4) for (const f of ['berry', 'fruit', 'jam', 'stew']) if (count(f)) { eat(f); break; }
  let foe = null, fd = 64;
  for (const e of m.ents) if (e.t === 'mob' && !e.dead && MOBS[e.k].dmg) { const d = dist(e, p); if (d < fd) { fd = d; foe = e; } }
  if (foe) { G.autoTg = foe; G.path = null; if (fd > (ranged() ? 55 : 15)) { r.ix = (foe.x - p.x) / fd; r.iy = (foe.y - p.y) / fd; } r.act = fd < (ranged() ? 95 : 24); return r; }
  let tg = G.autoTg; if (tg && (tg.dead || tg.t === 'mob' || (tg.t === 'chest' && tg.open))) tg = G.autoTg = null;
  if (!tg) { G.autoT = (G.autoT || 0) - dt; if (G.autoT <= 0) { G.autoT = .6; const f = autoFind(); if (f) { G.autoTg = f.tg; G.path = f.path; G.stuck = 0; } } return r; }
  if (G.path && G.path.length) {
    const [tx, ty] = G.path[0], gx = tx * TS + 8, gy = ty * TS + 10, d = Math.hypot(gx - p.x, gy - p.y);
    if (d < 2.5) G.path.shift(); else { r.ix = (gx - p.x) / d; r.iy = (gy - p.y) / d; }
    G.stuck += dt; if (G.stuck > 6) { G.autoTg = null; G.path = null; }
  } else if (Math.hypot(tg.x - p.x, tg.y - 6 - (p.y - 5)) < 25) { r.act = true; INP.pressed = tg.t === 'chest'; }
  else G.autoTg = null;
  return r;
}
function updatePlayer(dt) {
  const p = G.p, m = G.map, K = INP.k;
  let ix = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0), iy = (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0);
  if (INP.jx || INP.jy) { ix = INP.jx; iy = INP.jy; }
  let act = INP.down || INP.pressed || K[' '] || K.e;
  if (ix || iy || act) G.idleT = 0; else G.idleT += dt;
  const auto = G.auto && G.idleT > 1 && !G.placing;
  if (auto) { const a = autoThink(dt); ix = a.ix; iy = a.iy; act = a.act; }
  if (INP.dash && !auto) tryDash(ix, iy);
  const l = Math.hypot(ix, iy);
  if (G.fish) tickFish(dt, l > 0 || p.dashT > 0);
  let spd = 68 * GEAR.boots.val[p.gear.boots] * (has('swift') ? 1.15 : 1) * (blazing() ? 1.25 : 1) * (1 + tk('speed') / 100);
  if (m.kind === 'over' && m.path[Math.floor(p.y / TS) * m.w + Math.floor(p.x / TS)]) spd *= 1.25;
  const f = Math.pow(.0005, dt); p.kx *= f; p.ky *= f;
  if (l > 0) { ix /= l; iy /= l; p.walk += dt * 10; if (Math.abs(ix) > .2) p.face = ix > 0 ? 1 : -1; if (Math.floor(p.walk * .5) !== Math.floor((p.walk - dt * 10) * .5)) { sfx('step'); G.fx.push({ x: p.x - ix * 3, y: p.y, vx: -ix * 8 + rnd(-4, 4), vy: -6, life: .3, col: '#f4ecd880', g: 0, sz: 2 }); } } else p.walk = 0;
  p.dashCd = (p.dashCd || 0) - dt;
  if (m.slick && slideStep(p, m, dt, ix, iy)) { }
  else if (p.dashT > 0) { p.dashT -= dt; G.hop = p.hop; moveEnt(p, p.dx * 310 * dt, p.dy * 310 * dt, m, 3); G.hop = false; dashFx(m); if (p.dashT <= 0 && p.hop) landHop(); }
  else {
    const ice = m.kind === 'over' && m.tiles[Math.floor(p.y / TS) * m.w + Math.floor(p.x / TS)] === T_ICE, k = ice ? Math.min(1, dt * 1.7) : 1;
    p.vx = (p.vx || 0) + (ix * spd * (ice ? 1.25 : 1) - (p.vx || 0)) * k; p.vy = (p.vy || 0) + (iy * spd * (ice ? 1.25 : 1) - (p.vy || 0)) * k;
    moveEnt(p, (p.vx + p.kx) * dt, (p.vy + p.ky) * dt, m, 3);
  }
  p.cd -= dt; p.swing -= dt; p.inv -= dt; G.phoenixT -= dt;
  p.target = auto ? (G.autoTg && Math.hypot(G.autoTg.x - p.x, G.autoTg.y - 6 - (p.y - 5)) < 26 ? G.autoTg : null) : findTarget(G.time - INP.mouseT < 2);
  if (act && !G.placing && !G.fish) {
    const um = G.time - INP.mouseT < 2, t = p.target, rt = !ranged() ? null : auto ? (G.autoTg && G.autoTg.t === 'mob' ? G.autoTg : null) : rangedTarget(um);
    if (rt && (!t || t.t === 'mob' || t.t === 'water' || (um ? Math.hypot(INP.wx - rt.x, INP.wy - rt.y + 5) < Math.hypot(INP.wx - t.x, INP.wy - t.y + 6) : MOBS[rt.k].dmg > 0))) { if (p.cd <= 0) shootAt(rt); }
    else if (t) { if (p.cd <= 0 || (INP.pressed && t.t !== 'node' && t.t !== 'mob')) doAction(t); }
    else if (p.cd <= 0) { if (curW() === 'bow' && !auto) shootAt(null); else { p.swing = .2; p.cd = .3; p.tool = curW() === 'blade' ? 'pick' : curW(); p.sa = p.face > 0 ? 0 : Math.PI; sfx('swing'); } }
  }
  p.regen += dt; const rt = (has('wind') ? 5 : 9) * (p.relics.root ? .7 : 1);
  if (m.kind !== 'dun' && !G.trial && inHearthLight() && p.regen > rt && p.hp < maxHP()) { p.hp++; p.regen -= 2.5; UI.dirty = true; }
}
function shoot(e, dx, dy, spd, dmg, col) { G.map.ents.push({ t: 'proj', x: e.x, y: e.y - 5, vx: dx * spd, vy: dy * spd, dmg, col: col || '#b58ad6', life: 3 }); }
function updateMob(e, dt, m) {
  if (e.stun > 0) { e.stun -= dt; e.hit = .05; return; }
  if (e.ctl) { e.ctl(e, dt, m); return; }
  if (e.pat) { patrolStep(e, dt, m); return; }
  const d = MOBS[e.k], p = G.p; e.tm += dt; e.hit -= dt;
  const dx = p.x - e.x, dy = p.y - e.y, ds = Math.hypot(dx, dy) || 1; let vx = 0, vy = 0;
  const aggro = d.ai !== 'wander' && ds < (e.boss ? (e.woke ? 500 : 130) : e.wasHit ? 170 : 86) && p.inv < 1.5 && !(G.safe && m.kind === 'over' && !e.guard && !e.tide && !e.boss);
  if (!aggro) {
    e.cd -= dt;
    if (e.cd <= 0) { e.cd = rnd(1, 3); e.dir = rnd(6.28); e.still = Math.random() < .4; if (Math.hypot(e.x - e.hx, e.y - e.hy) > 44) { e.dir = Math.atan2(e.hy - e.y, e.hx - e.x); e.still = false; } }
    if (!e.still) { vx = Math.cos(e.dir) * d.spd * .4; vy = Math.sin(e.dir) * d.spd * .4; if (d.ai === 'hop') vx = vy = 0; }
  } else if (d.ai === 'flee') { [vx, vy] = fleeAI(e, dt, dx, dy, ds); }
  else if (d.ai === 'chase') { [vx, vy] = chaseAI(e, dt, dx, dy, ds, d); }
  else if (d.ai === 'hop') {
    e.cd -= dt; if (e.cd <= 0) { e.cd = 1.2; e.hv = .4; e.hdx = dx / ds; e.hdy = dy / ds; }
    if (e.hv > 0) { e.hv -= dt; vx = e.hdx * d.spd * 1.5; vy = e.hdy * d.spd * 1.5; }
  } else if (d.ai === 'shoot') {
    const s = ds > 70 ? 1 : ds < 44 ? -1 : 0, sd = Math.sin(e.tm * .7) > 0 ? 1 : -1;
    vx = (dx / ds * s - dy / ds * sd * .6) * d.spd; vy = (dy / ds * s + dx / ds * sd * .6) * d.spd;
    e.cd -= dt; if (e.cd <= 0 && ds < 120) { e.cd = 2; mobShoot(e, dx / ds, dy / ds, d); }
  } else if (d.ai === 'boss') {
    if (!e.woke) { e.woke = true; $('boss').style.display = 'block'; $('bossn').textContent = d.n; sfx('nope'); G.shake = .4; if (!m.dk && STORY.boss[e.k]) say(STORY.boss[e.k][0]); }
    [vx, vy] = bossAI(e, dt, m, dx, dy, ds, d);
  }
  const f = Math.pow(.001, dt); e.kx *= f; e.ky *= f;
  moveEnt(e, (vx + e.kx) * dt, (vy + e.ky) * dt, m, e.boss ? 6 : 3, d.fly);
  if (Math.abs(vx) > 1) e.face = vx > 0 ? 1 : -1;
  if (d.dmg && ds < (e.boss || e.elite ? 15 : 9)) hurt(mdmg(d), e.x, e.y);
  if (e.elite && aggro) eliteAI(e, dt, m, ds);
  if (e.k === 'glint') tickGlint(e, dt, m);
}
function updateEnts(dt) {
  const m = G.map, p = G.p, mag = (blazing() ? 110 : has('magnet') ? 80 : 30) + tk('magnet');
  for (const e of m.ents) {
    if (e.dead) continue;
    if (e.t === 'mob') updateMob(e, dt, m);
    else if (e.t === 'drop') {
      e.age += dt; e.vz -= 320 * dt; e.z += e.vz * dt; if (e.z < 0) { e.z = 0; e.vz *= -.4; e.vx *= .5; e.vy *= .5; }
      const d = Math.hypot(p.x - e.x, p.y - 4 - e.y);
      if (e.age > .35 && d < mag) { const s = 150 + (mag - d) * 2; e.vx = (p.x - e.x) / d * s; e.vy = (p.y - 4 - e.y) / d * s; }
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.age > .35 && d < 7) { kill(m, e); addItem(e.item, e.n); pickSfx(); addBlaze(.15); }
      else if (e.age > 180) kill(m, e);
    } else if (e.t === 'npc') { tickNpc(e, dt); } else if (e.t === 'pproj') { tickPProj(e, dt, m); } else if (e.t === 'proj') {
      e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt;
      if (Math.hypot(p.x - e.x, p.y - 5 - e.y) < 6) { hurt(e.dmg, e.x - e.vx, e.y - e.vy); kill(m, e); }
      else if (e.life <= 0 || solid(m, Math.floor(e.x / TS), Math.floor(e.y / TS), true)) { kill(m, e); burst(e.x, e.y, [e.col], 3, 30); }
    } else if (e.t === 'pillar' && e.kind === 'chime' && e.lit > 0) e.lit -= dt;
  }
  if (m.dirty) { m.ents = m.ents.filter(e => !e.dead); m.dirty = false; }
  if (m === G.over) for (const pl of G.plots) {
    const f = pl.feat; if (!f || !pl.owned || f.type !== 'S' || f.mode !== 'show') continue;
    f.tm -= dt; if (f.tm <= 0) { if (f.pos >= f.seq.length) { f.mode = 'input'; f.pos = 0; } else { const c = f.ents[f.seq[f.pos]]; c.lit = .3; note(c.ci * 2); f.pos++; f.tm = f.rev ? .42 : .5; } }
  }
}
// ---------- buildings, wisps, idle production ----------
function tickBuilds(dt0, off) {
  const p = G.p, dawn = p.relics.dawn ? 2 : 1; if (off) relight();
  for (const b of G.builds) {
    const dt = dt0 * (b.lit ? litBonus() : 1) * buildSpeed(b);
    const d = BUILD[b.k], plot = plotAt(b.tx, b.ty), vis = !off && G.map === G.over;
    if (d.kind === 'pen') { tickPen(b, dt, vis); continue; }
    if (d.kind === 'craft') {
      if (!b.q.length && !standing(b)) continue;
      const r = RECIPES[b.q[0].r]; b.p += dt * (has('quick') ? 1.35 : 1) * (b.k === 'kiln' && p.relics.crown ? 2 : 1) * (st('w_forge') ? 2 : 1) * folkSpeed(b.k);
      if (vis && b.k !== 'workbench' && b.k !== 'market' && Math.random() < dt * 6) G.fx.push({ x: b.x + rnd(-3, 3), y: b.y - 14, vx: rnd(-4, 4), vy: -14, life: .9, col: pick(['#cfc6b8', '#9aa0a8']), g: 0, sz: 2 });
      while (b.q.length && b.p >= RECIPES[b.q[0].r].t) {
        const rc = RECIPES[b.q[0].r]; b.p -= rc.t;
        const n = rc.out[1] * (has('thrift') && Math.random() < .25 ? 2 : 1);
        addItem(rc.out[0], n, true); bump('c_' + rc.out[0], n);
        if (vis) { float(b.x, b.y - 20, '+' + n + ' ' + (rc.out[0] === 'glow' ? 'GLOW' : ITEMS[rc.out[0]].n), '#8fd06a'); if (dist(b, p) < 160) sfx('done'); }
        if (b.q[0].to && vis) haulFx(b, b.q[0].to);
        if (--b.q[0].n <= 0) b.q.shift();
        if (!b.q.length) b.p = 0;
      }
      void r;
    } else if (d.kind === 'garden') {
      b.p += dt * (has('regrow') ? 1.4 : 1) * (st('w_lily') ? 3 : 1) * (helped('juniper') ? 1.5 : 1);
      if (b.p >= 45) { b.p = 0; const n = rint(1, 2) + (met('juniper') ? 1 : 0); addItem(b.crop || GARDEN_CROP[plot.biome], n + (b.tier || 1) - 1, true); if (vis) float(b.x, b.y - 12, '+' + n, '#8fd06a'); }
    } else if (d.kind === 'delver') {
      b.p += dt * dawn;
      if (b.p >= 20) { b.p = 0; const it = wpick(DELVER_YIELD[plot.biome]); addItem(it, 1, true); if (vis) { float(b.x, b.y - 18, '+1', '#8fd06a'); burst(b.x, b.y - 2, ['#9aa0a8'], 3, 30); } }
    } else if (d.kind === 'wisp') {
      const want = (has('twin') ? 2 : 1) + (b.tier || 1) - 1; while (b.wisps.length < want) b.wisps.push({ x: b.x + 4, y: b.y - 14, st: 0, t: rnd(1), tg: null, ph: rnd(6) });
      for (const w of b.wisps) {
        if (off || G.map !== G.over) { // abstract yield while away or underground
          w.t += dt * dawn; if (w.t > 20) { w.t = 0; const tbl = BIOME_NODES[plot.biome].filter(e => (NODES[e[0]].tier || 0) <= p.gear.pick); const nd = NODES[wpick(tbl)]; for (const [it, a, c, ch] of nd.drops) if (Math.random() <= ch) addItem(it, rint(a, c), true); }
          continue;
        }
        if (w.st === 0) {
          w.t -= dt; w.x += (b.x + 4 - w.x) * dt * 2; w.y += (b.y - 14 - w.y) * dt * 2;
          if (w.t <= 0) {
            w.t = 1.5; let best = null, bd = 100;
            for (let j = b.ty - 6; j <= b.ty + 6; j++) for (let i = b.tx - 6; i <= b.tx + 6; i++) { const o = (i < 0 || j < 0 || i >= WORLD || j >= WORLD) ? null : G.over.occ[j * WORLD + i]; if (o && o.t === 'node' && !o.claim && (NODES[o.k].tier || 0) <= p.gear.pick) { const dd = Math.hypot(o.x - w.x, o.y - w.y); if (dd < bd) { bd = dd; best = o; } } }
            if (best) { best.claim = w; w.tg = best; w.st = 1; }
          }
        } else {
          const tg = w.tg; if (!tg || tg.dead) { w.st = 0; w.t = .4; w.tg = null; continue; }
          const dx = tg.x - w.x, dy = tg.y - 12 - w.y, ds = Math.hypot(dx, dy);
          if (ds > 5) { const s = 44 * dawn * dt; w.x += dx / ds * Math.min(s, ds); w.y += dy / ds * Math.min(s, ds); }
          else { w.t += dt * dawn; if (w.t >= .7) { w.t = 0; tg.hp -= 1; tg.hitT = G.time; burst(tg.x, tg.y - 8, ['#9be3e8'], 2, 30); if (tg.hp <= 0) { const k = NODES[tg.k]; breakNode(G.over, tg, true); float(tg.x, tg.y - 12, '+' + k.n, '#9be3e8'); w.st = 0; w.t = .5; w.tg = null; } } }
        }
      }
    }
  }
}
function darkness() { const t = G.tod; if (G.map.kind === 'dun') return G.map.dark || .8; const n = ((G.p.relics.dawn ? .45 : .62) - (st('w_spire') ? .12 : 0)) * (st('sunlit') ? .6 : 1); return t < .6 ? 0 : t < .7 ? (t - .6) * 10 * n : t < .92 ? n : (1 - t) / .08 * n; }
function nearLamp(tx, ty) { for (const b of G.builds) if ((b.k === 'lamp' || b.k === 'hearth') && Math.abs(b.tx - tx) <= 7 && Math.abs(b.ty - ty) <= 7) return true; return false; }
function updateSpawns(dt) {
  const m = G.over, owned = G.plots.filter(p => p.owned);
  G.nodeT -= dt;
  if (G.nodeT <= 0) { G.nodeT = 2; const ch = (has('regrow') ? .09 : .06) * (st('w_elder') ? 2 : 1); for (const pl of owned) if (pl.n < (pl.feat ? 6 : 13) && Math.random() < ch) spawnNode(pl); }
  if (G.map !== m) return;
  nightTick(dt);
  G.mobT -= dt; if (G.mobT > 0) return; G.mobT = 4;
  let host = 0, tuft = 0; for (const e of m.ents) if (e.t === 'mob') { if (e.k === 'tuftle') tuft++; else if (!e.guard) host++; }
  const night = isNight(), pl = pick(owned), ox = pl.px * PLOT, oy = pl.py * PLOT;
  let k = pick(BIOME_MOBS[pl.biome]);
  if (night && Math.random() < (G.p.relics.dawn ? .3 : .6)) k = 'gloomling';
  let here = 0; for (const e of m.ents) if (e.t === 'mob' && plotAt(Math.floor(e.hx / TS), Math.floor(e.hy / TS)) === pl) here++;
  if (here >= 2) return;
  if (k === 'tuftle' ? tuft >= 4 : (host >= Math.min(12, 2 + owned.length / 3) || pl.ring === 0)) return;
  for (let i = 0; i < 6; i++) {
    const tx = ox + rint(0, 11), ty = oy + rint(0, 11);
    if (solid(m, tx, ty) || Math.hypot(tx * TS - G.p.x, ty * TS - G.p.y) < 90 || (k !== 'tuftle' && nearLamp(tx, ty))) continue;
    const mb = spawnMob(m, k, tx * TS + 8, ty * TS + 12); if (k !== 'tuftle' && Math.random() < .09) { mb.elite = true; mb.hp *= 6; mb.mhp = mb.hp; }
    if (k !== 'tuftle') burst(tx * TS + 8, ty * TS + 8, ['#6f4a9c', '#3a2548'], 10, 40); break;
  }
}
// ---------- player verbs used by the UI ----------
function eat(id) { const p = G.p, h = ITEMS[id].heal; if (!h || !count(id)) return; if (p.hp >= maxHP() && !ITEMS[id].buff) { sfx('nope'); return; } m2Eat(id); G.inv[id]--; p.hp = Math.min(maxHP(), p.hp + h + (helped('marrow') ? h : met('marrow') ? 1 : 0)); sfx('pick'); burst(p.x, p.y - 8, ['#8fd06a', '#d0483f'], 8, 50); UI.dirty = true; }
function sell(id, n) { n = Math.min(n, count(id)); if (n <= 0) return; G.inv[id] -= n; addItem('glow', Math.max(1, Math.floor(ITEMS[id].p * n * .6))); sfx('coin'); }
function queue(b, rid, n) { const r = RECIPES[rid]; n = Math.min(n, 99); while (n > 0 && !canAfford(r.in, n)) n--; if (n <= 0) { sfx('nope'); return; } pay(r.in, n); const l = b.q[b.q.length - 1]; if (l && l.r === rid) l.n += n; else b.q.push({ r: rid, n }); sfx('tick'); }
function unqueue(b, i) { const e = b.q[i]; if (!e) return; refund(RECIPES[e.r].in, e.n); b.q.splice(i, 1); if (i === 0) b.p = 0; sfx('tick'); }
function upgrade(g) { const p = G.p, c = GEAR[g].cost[p.gear[g]]; if (!c || !canAfford(c)) { sfx('nope'); return; } pay(c); p.gear[g]++; if (g === 'vessel') p.hp++; sfx('level'); banner(GEAR[g].n[p.gear[g]].toUpperCase(), GEAR[g].d); burst(p.x, p.y - 8, ['#f2c14e', '#f4ecd8'], 16, 70); }
function learn(id) { const p = G.p; if (p.sp <= 0 || p.skills[id]) return; for (const br of SKILLS) { const i = br.s.findIndex(s => s[0] === id); if (i > 0 && !p.skills[br.s[i - 1][0]]) return; } p.sp--; p.skills[id] = 1; bump('spent'); if (id === 'stout') p.hp += 2; sfx('level'); UI.dirty = true; }
function canPlace(k, tx, ty) {
  const m = G.over, pl = plotAt(tx, ty); if (G.map !== m || !pl || !pl.owned) return false;
  const i = ty * WORLD + tx, lx = tx % PLOT, ly = ty % PLOT;
  if (k === 'bridge') return !m.occ[i] && (m.tiles[i] === T_WATER || m.tiles[i] === T_BRIDGE);
  if ((m.tiles[i] !== T_LAND && m.tiles[i] !== T_GRASS) || m.occ[i]) return false;
  if (featBlocked(pl, lx, ly)) return false;
  if (k === 'path') return true;
  return !m.path[i] && !(Math.floor(G.p.x / TS) === tx && Math.floor(G.p.y / TS) === ty);
}
function place(k, tx, ty) {
  const m = G.over, i = ty * WORLD + tx, d = BUILD[k];
  if (!canPlace(k, tx, ty)) { sfx('nope'); return; }
  if (k === 'bridge') {
    if (m.tiles[i] === T_BRIDGE) { m.tiles[i] = T_WATER; refund(d.cost); sfx('tick'); return; }
    if (!canAfford(d.cost)) { sfx('nope'); G.placing = null; return; }
    pay(d.cost); m.tiles[i] = T_BRIDGE; bump('b_bridge'); sfx('build'); burst(tx * TS + 8, ty * TS + 8, ['#d9a066', '#8a5a3c', '#9be3e8'], 12, 60); if (!canAfford(d.cost)) G.placing = null; return;
  }
  if (k === 'path' && m.path[i]) { m.path[i] = 0; refund(d.cost); sfx('tick'); return; }
  if (!canAfford(d.cost)) { sfx('nope'); G.placing = null; return; }
  pay(d.cost); m.tiles[i] = T_LAND; addBuild(k, tx, ty); bump('b_' + k); m1Placed(k, tx, ty); sfx('build'); burst(tx * TS + 8, ty * TS + 10, ['#f4ecd8', '#d9a066', '#8a5a3c'], 14, 60);
  if (!canAfford(d.cost)) G.placing = null;
}
function packUp(b) { const d = BUILD[b.k]; if (d.fixed) return; while (b.q.length) unqueue(b, 0); for (const w of b.wisps) if (w.tg) w.tg.claim = null; refund(d.cost); kill(G.over, b); G.builds.splice(G.builds.indexOf(b), 1); sfx('tick'); UI.close(); }
function buyPlot(pl) {
  if (pl.ring >= 3 && st('wonders') < outerNeed()) { toast('tome', 0, 'The outer lands will not kindle until ' + outerNeed() + ' wonders are awake (' + st('wonders') + ' so far).'); sfx('nope'); return; }
  const c = plotCost(), x = (pl.px * PLOT + 6) * TS, y = (pl.py * PLOT + 6) * TS;
  if (G.glow < c) { float(INP.wx, INP.wy - 8, 'NEED ' + c + ' GLOW', '#e0584e'); sfx('nope'); return; }
  G.glow -= c; kindle(pl); sfx('kindle'); G.shake = .3; UI.dirty = true;
  for (let i = 0; i < 60; i++) G.fx.push({ x: x + rnd(-96, 96), y: y + rnd(-96, 96), vx: rnd(-10, 10), vy: rnd(-40, -10), life: rnd(.5, 1.4), col: pick(['#f2c14e', '#ffe9a6', '#e58b3a', '#3a2d55']), g: 0, sz: 2 });
  banner(BIOMES[pl.biome].name.toUpperCase(), pl.feat ? (pl.feat.k === 'wonder' ? 'A sleeping wonder stands here' : pl.feat.k === 'dungeon' ? 'A dark doorway stands here' : pl.feat.k === 'shrine' ? 'An old shrine stands here' : 'Something is guarded here') : 'New land kindled');
}
function checkQuest() {
  checkFeats();
  const q = QUESTS[G.quest]; if (!q) return; const [c, n] = q.c();
  if (c >= n) { G.quest++; addItem('glow', q.r, true); gainXP(10 + G.quest * 6); toast('glow', q.r, 'Quest: ' + q.t); sfx('done'); UI.dirty = true; }
}
function offlineProgress(sec) {
  sec = Math.min(sec, 4 * 3600); if (sec < 60) return;
  G.offline = {}; for (let t = 0; t < sec; t += 5) tickBuilds(5, true);
  const got = G.offline; G.offline = null; if (Object.keys(got).length) UI.open('away', { sec, got });
}
function update(dt) {
  G.time += dt; G.tod += dt / 420; if (G.tod >= 1) { G.tod -= 1; G.day++; }
  const wasNight = G.night; G.night = darkness() > .4;
  if (wasNight && !G.night) for (const e of G.over.ents) if (e.t === 'mob' && e.k === 'gloomling' && !e.guard) { kill(G.over, e); burst(e.x, e.y - 4, ['#6f4a9c'], 8, 40); }
  updatePlayer(dt); updateEnts(dt); tickBuilds(dt); updateSpawns(dt); tickFun(dt); tickMap(dt); tickDun(dt); tickM1(dt); tickFolk(dt); tickM2(dt); tickHard(dt);
  for (const f of G.fx) { f.life -= dt; f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
  if (G.fx.length) G.fx = G.fx.filter(f => f.life > 0);
  for (const f of G.floats) { f.life -= dt; f.y -= 14 * dt; }
  if (G.floats.length) G.floats = G.floats.filter(f => f.life > 0);
  G.qT = (G.qT || 0) - dt; if (G.qT <= 0) { G.qT = .4; checkQuest(); }
  G.saveT += dt; if (G.saveT > 20) { G.saveT = 0; save(); }
  if (Math.random() < dt * 7 && G.ox !== undefined) {
    const b = G.map.kind === 'dun' ? '' : (plotAt(Math.floor(G.p.x / TS), Math.floor(G.p.y / TS)) || {}).biome, x = G.ox + rnd(VW), y = G.oy + rnd(VH);
    if (b === 'frost') G.fx.push({ x, y: G.oy - 2, vx: rnd(-8, -2), vy: rnd(16, 28), life: 9, col: '#ffffff', g: 0, sz: 1 });
    else if (b === 'ember') G.fx.push({ x, y: G.oy + VH, vx: rnd(-5, 5), vy: rnd(-26, -12), life: 5, col: pick(['#e58b3a', '#f2c14e']), g: 0, sz: 1 });
    else if (b === 'mire') G.fx.push({ x, y, vx: rnd(-6, 6), vy: rnd(-6, 6), life: 2.5, col: pick(['#9be3e8', '#d8f08a']), g: 0, sz: 1 });
    else if (b === 'dunes') G.fx.push({ x: G.ox - 2, y, vx: rnd(50, 80), vy: rnd(-3, 3), life: 6, col: '#f7edcc', g: 0, sz: 1 });
    else if (b && G.night) G.fx.push({ x, y, vx: rnd(-6, 6), vy: rnd(-6, 6), life: 2.5, col: '#d8f08a', g: 0, sz: 1 });
  }
  G.shake = Math.max(0, G.shake - dt);
  INP.pressed = false; INP.dash = false;
}
