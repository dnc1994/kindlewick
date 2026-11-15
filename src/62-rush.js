// The Proving Ground: a building that lets you fight any boss, or all eight in order. Nothing is won or lost there.
// It doubles as the quick way to reach a boss during development.
const RUSH = ['boss1', 'boss2', 'boss3', 'lodemaw', 'keystone', 'warden', 'lurker', 'firstdark'];
BUILD.rush = { n: 'Proving Ground', d: 'Step in to fight any boss, or all of them one after another. Nothing is won or lost here.', cost: { stone: 8, wood: 8 }, kind: 'rush', light: 24 };
SPR.rush = tintSpr(SPR.shaft, '#e0584e', .45);
DKINDS.rush = { n: 'The Proving Ground', d: 'Every boss, one by one', tint: 'rgba(224,88,78,.06)', cd: 0 }; DSIZE.rush = [35, 28];
GEN.rush = m => { m.dark = .3; m.rush = true; dcarve(m, 3, 3, 29, 19); dcarve(m, 16, 22, 3, 4); put(m, { t: 'portal', tier: 4, exit: true }, 16, 25); m.spawn = { x: 17 * TS + 8, y: 23 * TS + 10 }; for (const [x, y] of [[3, 3], [31, 3], [3, 21], [31, 21]]) torch(m, x, y); m.rq = (G.rushQ || RUSH).slice(); m.rn = m.rq.length; m.rw = 1.5; m.tick = rushTick; };
function rushHTML() { return '<p>Pick a fight. Bosses here drop nothing, and falling costs nothing.</p><p><button data-act="rush:all">All eight, in order</button></p>' + RUSH.map(k => `<div class="row"><img src="${urlOf(SPR[k])}" style="width:32px;image-rendering:pixelated"><div class="g"><b>${MOBS[k].n}</b></div><button data-act="rush:${k}">Fight</button></div>`).join(''); }
function rushStart(x) { G.rushQ = x === 'all' ? RUSH.slice() : [x]; UI.close(); enterKind('rush'); }
function rushClean(m) {
  for (const e of m.ents.slice()) { if (e.dead) continue; if ((e.t === 'pillar' && (e.kind === 'root' || e.kind === 'lamp' || e.kind === 'sunlamp')) || (e.t === 'node' && e.k === 'vein')) kill(m, e); else if (e.t === 'saw' || e.t === 'proj' || (e.t === 'mob' && !e.boss) || e.t === 'drop') e.dead = true; }
  m.ents = m.ents.filter(e => !e.dead); m.zones = []; m.burns = []; m.slick = null; m.stealth = 0; m.veins = null; G.p.sl = null; G.p.slRest = false;
}
function rushNext(m) {
  rushClean(m); const k = m.rq.shift(), cx = 17, cy = 11, p = G.p, b = dmob(m, k, cx, cy - 2, 1, { boss: true, nodrop: true, wasHit: true }); b.mhp = b.hp; m.boss = b; m.bossChest = [cx, cy + 3]; p.hp = maxHP();
  if (k === 'boss3') { b.shield = true; m.cut = 0; m.veins = [[-11, 0], [11, 0], [0, -6], [-8, 6]].map(([dx, dy]) => put(m, { t: 'node', k: 'vein', hp: NODES.vein.hp, hit: 0 }, cx + dx, cy + dy)); }
  if (k === 'keystone') { b.ki = 1; m.slick = new Uint8Array(m.w * m.h); for (let y = 4; y <= 20; y++) for (let x = 4; x <= 30; x++) m.slick[y * m.w + x] = 1; }
  if (k === 'lurker') { m.stealth = 1; m.alert = 0; }
  banner(MOBS[k].n.toUpperCase(), 'Fight ' + (m.rn - m.rq.length) + ' of ' + m.rn); sfx('nope'); G.shake = .3;
}
function rushBossDown(m, e) {
  $('boss').style.display = 'none'; m.zones = []; for (const o of m.ents) if (o.t === 'proj' || (o.t === 'mob' && !o.dead && o !== e)) o.dead = true; m.rw = 3; sfx('level'); G.shake = .5;
  if (m.rq.length) banner(MOBS[e.k].n.toUpperCase() + ' FALLS', 'Next: ' + MOBS[m.rq[0]].n); else { banner('THE PROVING GROUND IS QUIET', m.rn > 1 ? 'All ' + m.rn + ' beaten' : 'Step out when you are ready'); if (m.rn === RUSH.length) bump('rushes'); m.done = 1; }
}
function burnTick(m, dt) { // the same fire as Root Hollow, for roots grown anywhere
  const p = G.p, W = m.w; for (const e of m.ents) if (e.burn > 0 && !e.dead) { e.burn -= dt; if (Math.random() < .5) G.fx.push({ x: e.x + rnd(-6, 6), y: e.y - 8, vx: rnd(-8, 8), vy: -30, life: .4, col: pick(['#f2c14e', '#e58b3a', '#e0584e']), g: 0, sz: 2 }); if (e.burn > 0) continue;
    kill(m, e); burst(e.x, e.y - 6, ['#e58b3a', '#3b2f4a', '#f2c14e'], 8, 60); for (const k of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) { const o = m.occ[e.ty * W + e.tx + k]; if (o && o.kind === 'root' && !o.burn) { o.burn = .16 + Math.random() * .14; o.lit = true; } } if (Math.hypot(p.x - e.x, p.y - 4 - (e.y - 6)) < 15) hurt(1, e.x, e.y); }
}
function rushTick(m, dt) {
  const b = m.boss; for (const e of m.ents) if (e.orb) { e.oa += dt * e.os; e.x = e.ocx + Math.cos(e.oa) * e.orb; e.y = e.ocy + Math.sin(e.oa) * e.orb * .8; }
  burnTick(m, dt); if (m.stealth) stealthTick(m, dt);
  if (!b || b.dead) { if (m.done) return; m.rw -= dt; if (m.rw <= 0 && m.rq.length) rushNext(m); return; }
  if (m.veins && b.k === 'boss3') { const left = m.veins.filter(v => !v.dead).length; if (4 - left > m.cut) { m.cut = 4 - left; G.shake = .4; sfx('level'); if (left) { banner('VEIN CUT ' + m.cut + '/4', 'The Heart shudders'); for (let i = 0; i < 2; i++) { const a = rnd(6.28), q = spawnMob(m, pick(POOL[3]), b.x + Math.cos(a) * 40, b.y + Math.sin(a) * 30, { wasHit: true, nodrop: true }); burst(q.x, q.y - 4, ['#6f4a9c', '#3a2548'], 10, 50); } } else { b.shield = false; banner('THE HEART IS BARE', 'Now it can be hurt'); } } }
}
