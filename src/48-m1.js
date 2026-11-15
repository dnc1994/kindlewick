// Milestone 1 systems: story captions and wax pages, the light network, weapon types, water hop.
// ---------- story (loose and optional: nothing here gates play) ----------
const STORY = {
  open: ['Someone lit you and set you in a window.', 'They said: so I can find my way back.', 'That was a long time ago. You are still burning.'],
  pages: [
    'First the lamps on the far road went out. Nobody had walked it in years, so nobody minded.',
    'The Gloom is not a storm. It does not arrive. It is what is left of a place when no one thinks of it.',
    'We stopped visiting the old tree. Then one spring we could not agree on where it had stood.',
    'My mother kept the lighthouse. She said a light is a promise that somebody is still looking.',
    'The stone giant in the sand was built to remember a king. I do not know which one. That is rather the point.',
    'They let the forge go cold to save coal. A cold forge forgets the shape of everything it made.',
    'The great lily opens for visitors. It has been shut since before I was born.',
    'The things in the dark are not cruel. They are what grief grows into when it is left alone.',
    'I am leaving a candle in the window. It is a small thing. Small things are easier to keep.',
    'If you are reading this by its light, then it held. I am sorry it took me so long.',
    'A land that is walked on, worked on and argued over cannot be forgotten. Make a mess. Stay.',
    'I can see a light from the road. I think I know the way now.'
  ],
  wonder: {
    elder: 'It remembers children climbing it. It remembers their names, all of them.', spire: 'It remembers every ship it brought home, and the one it did not.',
    colossus: 'It remembers being carved. It never did learn whose face it has.', forge: 'It remembers the first hammer blow, and that the smith was laughing.', lily: 'It remembers that someone always came, in the end.'
  },
  boss: { boss1: ['Something that was once only sorrow turns to look at you.', 'It lets go. The roots loosen.'], boss2: ['It burned for attention until there was nothing left to burn.', 'The crown cools. Good.'], boss3: ['Here is where the forgetting began.', 'The hollow closes.'] },
  end: ['Far off, on a road you have never seen, someone stops walking and turns around.']
};
const _capQ = []; let _capT = 0;
function say(lines) { if (G && G.offline) return; for (const l of [].concat(lines)) _capQ.push(l); }
function givePage() {
  const n = st('pages'); if (n >= STORY.pages.length) return false;
  bump('pages'); toast('tome', 0, 'Wax page ' + (n + 1) + ' of ' + STORY.pages.length + ' found (see Journal)'); say('“' + STORY.pages[n] + '”'); gainXP(15); return true;
}
function pagesHTML() {
  const n = st('pages'); let h = `<p class="dim" style="margin:6px 0">Wax pages ${n}/${STORY.pages.length}. They turn up in shrine chests, at the end of dungeons, and sometimes in buried caches. You never need them.</p>`;
  for (let i = 0; i < n; i++) h += `<div class="row"><b style="color:var(--gold)">${i + 1}</b><div class="g"><i>${STORY.pages[i]}</i></div></div>`;
  const aw = awake(); if (aw.length) h += '<hr><b>What the wonders remember</b>' + aw.map(id => `<div class="row"><div class="g"><b>${WONDERS[id].n}</b><br><i>${STORY.wonder[id]}</i></div></div>`).join('');
  return h;
}
// ---------- light network: production buildings in lamplight work 50% faster ----------
const LIGHT_R = { hearth: 7, lamp: 5 }, WORKS = { craft: 1, garden: 1, delver: 1, wisp: 1 };
function lightSources() { const s = []; for (const b of G.builds) { const r = LIGHT_R[b.k]; if (r) s.push([b.tx, b.ty, r + (b.k === 'lamp' && met('bell') ? 2 : 0)]); } for (const id of awake()) { const e = G.wond && G.wond[id]; if (e) s.push([e.tx, e.ty, 9]); } return s; }
function isLit(tx, ty, src) { for (const [x, y, r] of src || lightSources()) if (Math.hypot(tx - x, ty - y) <= r + .5) return true; return false; }
function relight() { const s = lightSources(); for (const b of G.builds) b.lit = isLit(b.tx, b.ty, s); }
function m1Placed(k, tx, ty) { relight(); if (WORKS[BUILD[k].kind] && !isLit(tx, ty) && !st('hintLit')) { bump('hintLit'); toast('lantern', 0, 'Buildings in lamplight work 50% faster. Place a Lamp Post nearby.'); } }
function drawLightRings(ox, oy, gtx, gty) { // while placing: show where the light reaches
  const src = lightSources(); if (G.placing === 'lamp') src.push([gtx, gty, met('bell') ? 7 : 5]);
  X.fillStyle = '#f2c14e';
  for (const [x, y, r] of src) { ptext(X, 'LIGHT', x * TS + 8 - ox, (y - r) * TS - 4 - oy, '#f2c14e'); const cx = x * TS + 8 - ox, cy = y * TS + 8 - oy, R = (r + .5) * TS; if (cx < -R || cy < -R || cx > VW + R || cy > VH + R) continue; const n = Math.round(R * 1.5); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + G.time * .1; X.fillRect(Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), 2, 1); } }
  if (WORKS[BUILD[G.placing].kind]) { const lit = isLit(gtx, gty, src); ptext(X, lit ? 'LIT +50%' : 'DARK', gtx * TS + 8 - ox, gty * TS - 8 - oy, lit ? '#f2c14e' : '#a79fb4'); }
}
// ---------- weapons: sidegrades that share the blade's power tier ----------
const WEAPONS = {
  blade: { n: 'Blade', d: 'Fast and close.' },
  bow: { n: 'Bow', d: 'Shoots far. Aim with the mouse.', cost: { plank: 8, rope: 6 } },
  hammer: { n: 'Hammer', d: 'Slow. Hits everything nearby, monsters and rocks alike.', cost: { ironbar: 6, plank: 4 } },
  wand: { n: 'Spark Wand', d: 'Quick sparks that leap between monsters.', cost: { crystal: 4, goldbar: 2, essence: 6 } }
};
ICON.bow = mk('..kkkk../.knnnwk./knk..wk./kn..wk../kn.wk.../knwk..../.kk.....'); ICON.hammer = mk('....kkkk/...kiiik/...kiSSk/..knkSSk/.knk.kk./knk...../kk......'); ICON.wand = mk('.....kck/....kcwc/....kkck/...knk../..knk.../.knk..../kk......');
const owns = w => w === 'blade' || !!(G.p.weapons || {})[w];
const curW = () => G.p.weapon || 'blade';
const ranged = () => curW() === 'bow' || curW() === 'wand';
const wdmg = () => GEAR.blade.val[wl(curW())] * (has('sharp') ? 1.3 : 1) * (G.p.relics.crown ? 1.3 : 1) * (1 + tk('dmg') / 100);
function setWeapon(w) { if (!owns(w)) return; G.p.weapon = w; sfx('tick'); UI.dirty = true; }
function cycleWeapon() { const l = Object.keys(WEAPONS).filter(owns); setWeapon(l[(l.indexOf(curW()) + 1) % l.length]); if (l.length < 2) toast('blade', 0, 'Make more weapons at a Workbench.'); }
function buyWeapon(w) { const c = WEAPONS[w].cost; if (owns(w) || !canAfford(c)) { sfx('nope'); return; } pay(c); (G.p.weapons = G.p.weapons || {})[w] = 1; G.p.weapon = w; bump('weapons'); sfx('level'); banner(WEAPONS[w].n.toUpperCase(), WEAPONS[w].d + ' Q to switch'); }
function arsenalHTML() {
  let h = '<hr><b>Arsenal</b> <small>All weapons share your Blade power. Press Q to switch.</small>';
  for (const w in WEAPONS) { const d = WEAPONS[w], have = owns(w), cur = curW() === w; h += `<div class="row">${img(w, 'b')}<div class="g"><b>${d.n}</b><br><small>${d.d}</small>${have ? '' : '<br>' + costHTML(d.cost)}</div>${have ? `<button data-act="wset:${w}" ${cur ? 'disabled' : ''}>${cur ? 'Equipped' : 'Equip'}</button>` : `<button data-act="wbuy:${w}" ${canAfford(d.cost) ? '' : 'disabled'}>Make</button>`}</div>`; }
  return h;
}
function attack(e) { // a monster within arm's reach
  const p = G.p, m = G.map, w = curW(), bz = blazing();
  if (w === 'hammer') {
    p.swing = .25; p.cd = bz ? .4 : .7; p.tool = 'hammer'; p.sa = Math.atan2(e.y - p.y, e.x - p.x); sfx('slam'); G.shake = Math.max(G.shake, .18);
    for (const o of m.ents) if (o.t === 'mob' && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 30) { hitMob(m, o, wdmg() * 1.7); o.kx *= 1.8; o.ky *= 1.8; }
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; G.fx.push({ x: e.x + Math.cos(a) * 8, y: e.y - 3 + Math.sin(a) * 5, vx: Math.cos(a) * 70, vy: Math.sin(a) * 45, life: .3, col: '#f4ecd8', g: 0, sz: 2 }); }
  } else if (w !== 'blade') shootAt(e);
  else {
    p.swing = .2; p.cd = bz ? .16 : .3; p.tool = 'blade'; p.sa = Math.atan2(e.y - p.y, e.x - p.x); sfx('swing');
    if (has('flare')) { for (const o of m.ents) if (o.t === 'mob' && !o.dead && Math.hypot(o.x - p.x, o.y - p.y) < 30) hitMob(m, o, wdmg()); } else hitMob(m, e, wdmg());
  }
}
function hammerNodes(e, pw) { // the hammer also cracks every node around the one you hit
  const p = G.p, m = G.map; p.cd = blazing() ? .28 : .5; p.tool = 'hammer'; G.shake = Math.max(G.shake, .1);
  for (let j = e.ty - 1; j <= e.ty + 1; j++) for (let i = e.tx - 1; i <= e.tx + 1; i++) { const o = i < 0 || j < 0 || i >= m.w || j >= m.h ? null : m.occ[j * m.w + i]; if (o && o !== e && o.t === 'node' && !o.dead && (NODES[o.k].tier || 0) <= p.gear.pick) { o.hp -= pw; o.hitT = G.time; burst(o.x, o.y - 8, MATFX[MAT[o.k] || 's'][0], 4, 50); if (o.hp <= 0) breakNode(m, o); } }
}
function shootAt(e) { // e may be null: fire where the mouse points
  const p = G.p, w = curW(), bz = blazing(), a = e ? Math.atan2(e.y - 5 - (p.y - 6), e.x - p.x) : G.time - INP.mouseT < 2 ? Math.atan2(INP.wy - (p.y - 6), INP.wx - p.x) : (p.face > 0 ? 0 : Math.PI);
  p.sa = a; p.tool = w; p.swing = .12; if (Math.abs(Math.cos(a)) > .2) p.face = Math.cos(a) > 0 ? 1 : -1;
  if (w === 'bow') { p.cd = bz ? .2 : .38; sfx('bow'); G.map.ents.push({ t: 'pproj', k: 'arrow', x: p.x, y: p.y - 6, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, dmg: wdmg() * .8, life: .6 }); }
  else { p.cd = bz ? .16 : .3; sfx('zap'); G.map.ents.push({ t: 'pproj', k: 'spark', x: p.x, y: p.y - 8, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, dmg: wdmg() * .42, life: .65, home: e, chain: 1, seen: [] }); }
}
function rangedTarget(useMouse) {
  const p = G.p, R = curW() === 'bow' ? 135 : 100; let best = null, bs = 1e9;
  for (const e of G.map.ents) if (e.t === 'mob' && !e.dead) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d > R) continue; const s = useMouse ? Math.hypot(e.x - INP.wx, e.y - 5 - INP.wy) : d + (MOBS[e.k].dmg ? 0 : 200); if (s < bs) { bs = s; best = e; } }
  return best;
}
function tickPProj(e, dt, m) {
  if (e.home && !e.home.dead) { const dx = e.home.x - e.x, dy = e.home.y - 5 - e.y, d = Math.hypot(dx, dy) || 1, s = Math.hypot(e.vx, e.vy); e.vx += (dx / d * s - e.vx) * Math.min(1, dt * 9); e.vy += (dy / d * s - e.vy) * Math.min(1, dt * 9); }
  e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt;
  if (e.k === 'spark' && Math.random() < .5) G.fx.push({ x: e.x, y: e.y, vx: 0, vy: 0, life: .2, col: '#9be3e8', g: 0, sz: 1 });
  for (const o of m.ents) {
    if (o.t !== 'mob' || o.dead || (e.seen && e.seen.includes(o)) || Math.hypot(o.x - e.x, o.y - 5 - e.y) > (o.elite || o.boss ? 16 : 9)) continue;
    hitMob(m, o, e.dmg); kill(m, e);
    if (e.chain > 0) { const seen = e.seen.concat(o); let nx = null, nd = 64; for (const q of m.ents) if (q.t === 'mob' && !q.dead && !seen.includes(q)) { const d = Math.hypot(q.x - o.x, q.y - o.y); if (d < nd) { nd = d; nx = q; } } if (nx) { const a = Math.atan2(nx.y - o.y, nx.x - o.x); m.ents.push({ t: 'pproj', k: 'spark', x: o.x, y: o.y - 5, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, dmg: e.dmg * .8, life: .5, home: nx, chain: e.chain - 1, seen }); } }
    return;
  }
  if (e.life <= 0 || solid(m, Math.floor(e.x / TS), Math.floor(e.y / TS), true)) { kill(m, e); burst(e.x, e.y, [e.k === 'spark' ? '#9be3e8' : '#d9a066'], 3, 30); }
}
function drawPProj(e, sx, sy) {
  if (e.k === 'spark') { X.fillStyle = '#4fb3bf'; X.fillRect(sx - 2, sy - 2, 4, 4); X.fillStyle = '#ffffff'; X.fillRect(sx - 1, sy - 1, 2, 2); return; }
  const l = Math.hypot(e.vx, e.vy), ux = e.vx / l, uy = e.vy / l; X.fillStyle = '#5e3b2e'; for (let i = 0; i < 6; i++) X.fillRect(Math.round(sx - ux * i), Math.round(sy - uy * i), 1, 1); X.fillStyle = '#f4ecd8'; X.fillRect(Math.round(sx + ux), Math.round(sy + uy), 2, 2);
}
// ---------- dash can hop a one-tile gap of water ----------
function canHop(p) {
  const m = G.map; if (m.kind !== 'over') return false; let run = 0, max = 0;
  for (let s = 2; s <= 54; s += 2) { const tx = Math.floor((p.x + p.dx * s) / TS), ty = Math.floor((p.y - 1 + p.dy * s) / TS), pl = plotAt(tx, ty), w = pl && pl.owned && m.tiles[ty * m.w + tx] === T_WATER && !walkWater(pl); run = w ? run + 2 : 0; if (run > max) max = run; }
  p.hx0 = p.x; p.hy0 = p.y; return max > 0 && max <= 24;
}
function landHop() {
  const p = G.p, m = G.map; p.hop = false;
  if (blocked(m, p.x, p.y, 3)) { burst(p.x, p.y, ['#9be3e8', '#ffffff', '#5aa9e6'], 16, 80); float(p.x, p.y - 18, 'SPLASH!', '#9be3e8'); sfx('rustle'); p.x = p.hx0; p.y = p.hy0; p.vx = p.vy = 0; }
  else if (Math.hypot(p.x - p.hx0, p.y - p.hy0) > 30) bump('hops');
}
// ---------- per-frame ----------
function tickM1(dt) {
  const el = $('cap'); _capT -= dt;
  if (_capT <= 0) { if (_capQ.length) { el.textContent = _capQ.shift(); el.style.opacity = 1; _capT = Math.max(3.4, el.textContent.length * .07); } else el.style.opacity = 0; }
  else if (_capT < .35 && _capQ.length) el.style.opacity = 0;
  G.litT = (G.litT || 0) - dt; if (G.litT <= 0) { G.litT = 1; relight(); }
  if (!st('hintW') && G.map === G.over && st('plots') > 1) {
    const p = G.p, tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const pl = plotAt(tx + a, ty + b); if (pl && pl.owned && G.over.tiles[(ty + b) * WORLD + tx + a] === T_WATER && !walkWater(pl)) { bump('hintW'); toast('plank', 0, 'Water in the way? Build a Bridge (B). A dash can hop a one-tile gap.'); break; } }
  }
}
FEATS.push(['arsenal', 'Armoury', 'Own all four weapons', () => [st('weapons') + 1, 4], 300, 1], ['pages', 'Reader', 'Find 6 wax pages', () => [st('pages'), 6], 200], ['pages2', 'The Whole Letter', 'Find all 12 wax pages', () => [st('pages'), 12], 1000, 1], ['hop', 'Puddle Jumper', 'Dash across water 10 times', () => [st('hops'), 10], 80]);
