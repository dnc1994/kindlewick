// Deepening pass 2: hearts and food, five different wonder trials, wonders that gate progress, villager questlines.
// ---------- hearts: they mend by the Hearth, or with food ----------
function inHearthLight() { const h = G.builds.find(b => b.k === 'hearth'), p = G.p; return G.map === G.over && h && Math.hypot(p.x - h.x, p.y - h.y) < 7.5 * TS; }
// ---------- wonders gate progress ----------
const wondersNear = () => G.plots.filter(p => p.feat && p.feat.k === 'wonder' && p.ring <= 2).length;
const outerNeed = () => Math.min(2, wondersNear());
function canKindle(p) {
  if (!p || p.owned) return false; if (p.ring >= 3 && st('wonders') < outerNeed()) return false;
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const x = p.px + dx, y = p.py + dy; return x >= 0 && y >= 0 && x < GRID && y < GRID && G.plots[y * GRID + x].owned; });
}
function plotCost() { const n = st('plots'); let c = 20 + n * 38 + n * n * 13; if (has('kindler')) c *= .75; return Math.round(c / 5) * 5; }
function upTier(b) { const t = (b.tier || 1) + 1, need = t === 2 ? 1 : 3; if (TIER_COST[t] && st('wonders') < need) { toast('tome', 0, 'Tier ' + t + ' needs ' + need + ' wonder' + (need > 1 ? 's' : '') + ' awake. The old crafts come back as the land remembers them.'); sfx('nope'); return; } upTier0(b); }
// ---------- five wonder trials ----------
const TRIAL_KIND = { elder: 'protect', spire: 'relight', colossus: 'duel', forge: 'stoke', lily: 'petals' };
const TRIAL_TXT = { protect: ['THE GLOOM COMES FOR THE TREE', 'They will gnaw at it. Do not let them reach the bark'], relight: ['THE LAMPS MUST HOLD', 'Wraiths will snuff the four braziers. Keep at least two lit'], duel: ['SOMETHING GUARDS IT', 'Bring down the guardian'], stoke: ['THE FORGE IS COLD', 'Strike the anvil to raise the heat. It cools fast, and you will not be left alone'], petals: ['THE BUD SCATTERS ITS LIGHT', 'Gather every petal before they fade'] };
function wake(e) {
  const w = WONDERS[e.id]; if (st('w_' + e.id) || G.trial) { sfx('nope'); return; }
  if (!st('wp_' + e.id)) { if (!canAfford(w.cost)) { sfx('nope'); return; } pay(w.cost); bump('wp_' + e.id); }
  const kind = TRIAL_KIND[e.id], m = G.over, T = G.trial = { e, kind, sp: 1, t: 50, own: [] }, free = (x, y) => { const i = y * WORLD + x, t = m.tiles[i]; return (t === T_LAND || t === T_GRASS) && !m.occ[i]; };
  if (kind === 'protect') T.hurt = 0;
  if (kind === 'relight') { T.t = 45; T.lamps = []; for (const [dx, dy] of [[-3, -2], [3, -2], [-3, 2], [3, 2], [0, 3], [0, -3]]) if (T.lamps.length < 4 && free(e.tx + dx, e.ty + dy)) { const l = put(m, { t: 'pillar', kind: 'sunlamp', lit: true }, e.tx + dx, e.ty + dy); T.lamps.push(l); T.own.push(l); } }
  if (kind === 'duel') { const pool = BIOME_MOBS[plotAt(e.tx, e.ty).biome].filter(k => MOBS[k].dmg), g = T.g = spawnMob(m, pool.length ? pick(pool) : 'gloomling', e.x, e.y + 44, { wasHit: true, trial: 1, guard: true }); g.elite = true; g.hp *= 14; g.mhp = g.hp; T.zt = 3; }
  if (kind === 'stoke') T.heat = 0;
  if (kind === 'petals') { T.t = 42; T.pet = []; for (let i = 0; i < 60 && T.pet.length < 8; i++) { const x = e.tx + rint(-5, 5), y = e.ty + rint(-5, 5); if (free(x, y) && Math.hypot(x - e.tx, y - e.ty) > 2 && plotAt(x, y) && plotAt(x, y).owned) T.pet.push({ x: x * TS + 8, y: y * TS + 8 }); } T.n = T.pet.length; }
  UI.close(); banner(TRIAL_TXT[kind][0], TRIAL_TXT[kind][1]); sfx('nope'); sfx('blaze'); G.shake = .5;
}
function endTrial(win, msg) {
  const T = G.trial, m = G.over; if (!T) return; G.trial = null; $('boss').style.display = 'none';
  for (const o of m.ents) if (o.trial && !o.dead) { kill(m, o); burst(o.x, o.y - 5, ['#6f4a9c', '#f2c14e'], 10, 60); } for (const o of T.own) if (!o.dead) kill(m, o);
  if (win) finishWake(T.e); else { toast('tome', 0, msg || (WONDERS[T.e.id].n + ' dims again. Return and try once more, at no cost.')); sfx('nope'); }
}
function tickTrial(dt) {
  const T = G.trial; if (!T) return; const e = T.e, p = G.p, m = G.over, name = WONDERS[e.id].n;
  if (G.map !== m || Math.hypot(p.x - e.x, p.y - e.y) > 260) return endTrial(false);
  const bar = (txt, f) => { $('boss').style.display = 'block'; $('bossn').textContent = txt; $('bossf').style.width = clamp(f, 0, 1) * 100 + '%'; };
  const biome = plotAt(e.tx, e.ty).biome, pool = BIOME_MOBS[biome].filter(k => MOBS[k].dmg).concat('gloomling'); let alive = 0; for (const o of m.ents) if (o.trial && !o.dead) alive++;
  const spawn = (cap, every, ex) => { T.sp -= dt; if (T.sp > 0 || alive >= cap) return null; T.sp = every; const a = rnd(6.28), x = e.x + Math.cos(a) * 110, y = e.y + Math.sin(a) * 90; if (solid(m, Math.floor(x / TS), Math.floor(y / TS))) return null; const q = spawnMob(m, pick(pool), x, y, Object.assign({ wasHit: true, trial: 1, guard: true }, ex)); burst(x, y - 4, ['#6f4a9c', '#3a2548'], 12, 50); return q; };
  if (Math.random() < dt * 14) { const a = rnd(6.28); G.fx.push({ x: e.x + Math.cos(a) * 30, y: e.y - 24 + Math.sin(a) * 30, vx: -Math.cos(a) * 30, vy: -Math.sin(a) * 30, life: .9, col: pick(['#f2c14e', '#ffe9a6', '#9be3e8']), g: 0, sz: 2 }); }
  if (T.kind === 'protect') { // they walk past you to the tree; kill them before they get there
    T.t -= dt; const q = spawn(9, 1.7, {}); if (q) q.ctl = (o, dt2) => { o.tm += dt2; o.hit -= dt2; const dx = e.x - o.x, dy = e.y - 10 - o.y, d = Math.hypot(dx, dy) || 1; if (d > 30) { moveEnt(o, dx / d * MOBS[o.k].spd * 1.15 * dt2, dy / d * MOBS[o.k].spd * 1.15 * dt2, m, 4); o.face = dx > 0 ? 1 : -1; } else { T.hurt += 7 * dt2; if (Math.random() < .2) G.fx.push({ x: o.x, y: o.y - 6, vx: rnd(-20, 20), vy: -20, life: .3, col: '#8a5a3c', g: 40, sz: 2 }); } };
    bar(name + ': bark ' + Math.max(0, Math.round(100 - T.hurt)) + '%   ' + Math.ceil(T.t) + 's', 1 - T.hurt / 100); if (T.hurt >= 100) return endTrial(false, 'They got through the bark. ' + name + ' dims. Try again, at no cost.'); if (T.t <= 0) return endTrial(true);
  } else if (T.kind === 'relight') { // wraiths ignore you and go for the lamps; relight what they snuff
    const lit = T.lamps.filter(l => l.lit).length; if (lit >= 2) T.t -= dt; const q = spawn(5, 2.6, {}); if (q) q.ctl = (o, dt2) => { o.tm += dt2; o.hit -= dt2; let best = null, bd = 1e9; for (const l of T.lamps) if (l.lit) { const d = Math.hypot(l.x - o.x, l.y - o.y); if (d < bd) { bd = d; best = l; } } if (!best) return; const dx = best.x - o.x, dy = best.y - 6 - o.y, d = Math.hypot(dx, dy) || 1; if (d > 14) { o.ch = 0; o.x += dx / d * 34 * dt2; o.y += dy / d * 34 * dt2; o.face = dx > 0 ? 1 : -1; } else if ((o.ch = (o.ch || 0) + dt2) < 1.3) { if (Math.random() < .4) G.fx.push({ x: best.x + rnd(-5, 5), y: best.y - 12, vx: (o.x - best.x) * 2, vy: (o.y - best.y) * 2, life: .3, col: '#9be3e8', g: 0, sz: 2 }); } else { o.ch = 0; best.lit = false; burst(best.x, best.y - 10, ['#1a1423', '#9be3e8'], 12, 60); sfx('nope'); } };
    bar(name + ': ' + lit + '/4 lit   ' + Math.ceil(T.t) + 's' + (!lit ? '  ALL OUT: RELIGHT ONE' : lit < 2 ? '  (stalled)' : ''), 1 - T.t / 45); T.dk = lit ? 0 : (T.dk || 0) + dt; if (T.dk > 4) return endTrial(false, 'Every brazier stayed out too long. ' + name + ' dims. Try again, at no cost.'); if (T.t <= 0) return endTrial(true);
  } else if (T.kind === 'duel') { // one guardian, far tougher than anything outside, and the ground strikes at you while you fight
    const g = T.g; if (g.dead) return endTrial(true); T.zt -= dt; if (T.zt <= 0) { T.zt = 3.2; for (let i = 0; i < 3; i++) zone(m, p.x + rnd(-30, 30), p.y - 4 + rnd(-30, 30), 22, .9 + i * .25, mdmg(2)); }
    bar('Guardian of ' + name, g.hp / g.mhp);
  } else if (T.kind === 'stoke') { // heat comes from hammering the anvil and bleeds away while you are fighting
    T.heat = Math.max(0, T.heat - 3.6 * dt); spawn(5, 2.8, {}); bar(name + ': heat ' + Math.round(T.heat) + '%', T.heat / 100); if (T.heat >= 100) return endTrial(true);
  } else if (T.kind === 'petals') { // a race across the plot with toads underfoot
    T.t -= dt; spawn(4, 3, {}); for (const q of T.pet) { if (Math.random() < .5) G.fx.push({ x: q.x + rnd(-4, 4), y: q.y - 4 + rnd(-4, 4), vx: 0, vy: -12, life: .35, col: pick(['#e79ac0', '#ffffff', '#f2c14e']), g: 0, sz: 2 }); if (Math.hypot(p.x - q.x, p.y - 4 - q.y) < 13) { q.got = 1; sfx('chest'); note(T.n - T.pet.length + 1); burst(q.x, q.y - 4, ['#e79ac0', '#ffffff'], 12, 60); } } T.pet = T.pet.filter(q => !q.got);
    bar(name + ': petals ' + (T.n - T.pet.length) + '/' + T.n + '   ' + Math.ceil(T.t) + 's', (T.n - T.pet.length) / T.n); if (!T.pet.length) return endTrial(true); if (T.t <= 0) return endTrial(false, 'The petals faded. ' + name + ' dims. Try again, at no cost.');
  }
}
function stokeForge(e) { const T = G.trial, p = G.p; p.swing = .2; p.cd = .26; p.tool = 'pick'; T.heat = Math.min(100, T.heat + 7); sfx('chop'); burst(e.x, e.y - 14, ['#f2c14e', '#e58b3a', '#ffffff'], 6, 70); G.shake = Math.max(G.shake, .08); if (T.heat >= 100) endTrial(true); }
// ---------- villager questlines: after the first favour, two more things each, and a keepsake at the end ----------
const CHAIN = {
  tallow: [['abs', 'tiers', 3, 'Raise three buildings to tier 2. I want to hear real work.'], ['give', { ironbar: 12, glass: 6 }, 'Iron and glass, for a workshop with windows.']],
  marrow: [['delta', 'meals', 8, 'Eat eight proper meals. I can tell when you have not.'], ['give', { pie: 3, stew: 3 }, 'Three pies and three stews, for a table with more than one chair.']],
  ashby: [['delta', 'kills', 30, 'Put thirty of them down. A blade wants using.'], ['delta', 'elites', 3, 'Three Greater ones. Then I will believe the edge is good.']],
  juniper: [['abs', 'wonders', 1, 'Wake one of the old wonders. The soil is waiting for it.'], ['abs', 'museum', 15, 'Fifteen things on display in a Museum, so the seeds are written down somewhere.']],
  pip: [['delta', 'trades', 2, 'Buy twice from the wandering trader. I want to know what she charges.'], ['delta', 'glints', 3, 'Catch three Glints. Do not ask why.']],
  wren: [['delta', 'fish', 8, 'Eight fish, caught not bought.'], ['delta', 'digs', 5, 'Dig up five buried caches. The river leaves things.']],
  bell: [['have', 'lamp', 6, 'Six Lamp Posts standing at once. A proper round.'], ['abs', 'tides', 1, 'See a Gloom tide through to dawn. Then you will know why I light them.']],
  quill: [['abs', 'pages', 6, 'Find six of the wax pages. I am missing the middle.'], ['abs', 'puzzles', 4, 'Solve four shrines. Somebody built them to be read.']]
};
const KEEP = { tallow: ['pick', 10, "Carpenter's Rule", '+10% gathering'], marrow: ['hp', 1, "Marrow's Ladle", '+1 heart'], ashby: ['dmg', 8, "Ashby's Whetstone", '+8% damage'], juniper: ['glow', 10, "Juniper's Seedbag", '+10% Glow'], pip: ['dash', 10, "Peddler's Boots", 'dash recovers 10% faster'], wren: ['crit', 5, "Wren's Lure", '+5% critical chance'], bell: ['light', 16, "Old Bell's Wick", '+16 lantern reach'], quill: ['xp', 10, "Quill's Primer", '+10% experience'] };
const keepBonus = stat => { let v = 0; for (const id in KEEP) if (KEEP[id][0] === stat && st('vq_' + id) >= 2) v += KEEP[id][1]; return v; };
function vqStep(id) { return helped(id) && CHAIN[id] ? CHAIN[id][st('vq_' + id)] : null; }
function vqProg(id, s) {
  if (s[0] === 'abs') return [st(s[1]), s[2]]; if (s[0] === 'have') return [G.builds.filter(b => b.k === s[1]).length, s[2]]; if (s[0] === 'give') return [canAfford(s[1]) ? 1 : 0, 1];
  const k = 'vb_' + id; if (G.stats[k] === undefined) G.stats[k] = st(s[1]); return [st(s[1]) - G.stats[k], s[2]];
}
function vqDone(id) {
  const s = vqStep(id); if (!s) return; const [c, n] = vqProg(id, s); if (c < n) { sfx('nope'); return; } if (s[0] === 'give') pay(s[1]);
  bump('vq_' + id); delete G.stats['vb_' + id]; bump('favours'); { const nx = vqStep(id); if (nx) vqProg(id, nx); } sfx('level'); gainXP(120); const f = FOLK[id];
  if (st('vq_' + id) >= 2) { banner(KEEP[id][2].toUpperCase(), f.n + "'s keepsake: " + KEEP[id][3] + ', for good'); giveTrinket(dtier()); G.p.hp = maxHP(); } else { G.p.sp++; G.glow += 150; banner(f.n.toUpperCase() + ' NODS', 'A skill point, and 150 Glow'); }
  UI.dirty = true;
}
function vqHTML(id) {
  if (!helped(id) || !CHAIN[id]) return ''; const s = vqStep(id), f = FOLK[id], k = KEEP[id];
  if (!s) return `<hr><b>${k[2]}</b> <small>${f.n}'s keepsake: ${k[3]}, for good.</small>`;
  const [c, n] = vqProg(id, s), ok = c >= n, n2 = st('vq_' + id);
  return `<hr><b>What ${f.n} wants next</b> <small>${n2 + 1} of 2</small><p><i>"${s[3]}"</i></p>` + (s[0] === 'give' ? costHTML(s[1]) : `<span class="cost ${ok ? '' : 'no'}">${Math.min(c, n)}/${n}</span>`) + ` <button data-act="vq:${id}" ${ok ? '' : 'disabled'}>${s[0] === 'give' ? 'Give' : 'Tell ' + f.n}</button><p class="dim">${n2 ? 'Reward: ' + k[2] + ' (' + k[3] + ') and a trinket' : 'Reward: a skill point and 150 Glow'}</p>`;
}
FEATS.push(['favour8', 'Good Neighbour', 'Finish a second favour for 4 villagers', () => [st('favours'), 4], 400], ['keepall', 'Kept', 'Earn all eight keepsakes', () => [Object.keys(KEEP).filter(id => st('vq_' + id) >= 2).length, 8], 3000]);
