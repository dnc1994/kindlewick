// Milestone 3: the Underglow. A cave layer under your own land, reached by Mineshafts. Torches, deep ores,
// a sun shard under every wonder, and the Buried Sun under the Hearth.
Object.assign(ITEMS, { luminite: { n: 'Luminite', p: 30 }, amber: { n: 'Deep Amber', p: 22 }, torch: { n: 'Torch', p: 3 } });
Object.assign(ITEM_DESC, { luminite: 'Ore that holds light. Only found in the Underglow.', amber: 'Old sap from roots that reach all the way down.', torch: 'Press G in the Underglow to plant it. It stays lit for good.' });
NODES.luminite = { n: 'Luminite Vein', hp: 26, tier: 3, xp: 16, drops: [['luminite', 1, 2, 1]], light: 30 };
NODES.amber = { n: 'Amber Root', hp: 16, tier: 2, xp: 10, drops: [['amber', 1, 2, 1], ['wood', 1, 2, .5]], light: 22 };
MAT.luminite = 'c'; MAT.amber = 'w';
SPR.luminite = mk(ROCK, { W: 'c', q: 'w', Q: 'c' }); SPR.amber = mk(ROCK, { W: 'f', s: 'n', S: 'N', q: 'f', Q: 'y' });
ICON.luminite = mk(CH, { W: 'w', s: 'c', S: 'C', q: 'w' }); ICON.amber = mk(CH, { W: 'f', s: 'y', S: 'o', q: 'f' }); ICON.torch = mk('...ff.../..fyyf../..fyof../...nn.../...nn.../...nN.../...nN...');
RECIPES.torch = { in: { wood: 2, coal: 1 }, out: ['torch', 2], t: 3 }; BUILD.workbench.recipes.push('torch');
BUILD.shaft = { n: 'Mineshaft', d: 'A way down into the Underglow beneath your land. Walk up and use it to descend.', cost: { plank: 10, rope: 6, ironbar: 4 }, kind: 'shaft', light: 24 };
SPR.shaft = mk(['..kkkkkkkkkkkk..', '.knnnnnnnnnnnnk.', '.knkkkkkkkkkknk.', '.knkKKKKKKKKknk.', '.knkKkkkkkkKknk.', '.knkKkKKKKkKknk.', '.knkKkKkkKkKknk.', '.knkKkKKKKkKknk.', '.knkKkkkkkkKknk.', '.kNkKKKKKKKKkNk.', 'kSSkkkkkkkkkkSSk', 'kkkkkkkkkkkkkkkk']);
DKINDS.under = { n: 'The Underglow', d: 'The dark beneath your own land', tint: 'rgba(50,110,130,.10)' };
GEAR.pick.n.push('Dawn Pick'); GEAR.pick.val.push(12); GEAR.pick.cost.push({ luminite: 6, amber: 4, glowstone: 2 });
GEAR.blade.n.push('Dawn Blade'); GEAR.blade.val.push(18); GEAR.blade.cost.push({ luminite: 6, amber: 4, glowstone: 2 });
GEAR.lantern.n.push('Luminite Lantern'); GEAR.lantern.val.push(132); GEAR.lantern.cost.push({ luminite: 4, amber: 2, glass: 4 });
TIER_NAME.push('Dawn');
MOBS.firstdark = { n: 'The First Dark', hp: 900, dmg: 3, spd: 22, ai: 'boss', xp: 600, sh: 3, col: '#b58ad6', minion: 'husk', drops: [['glow', 400, 600, 1], ['luminite', 4, 6, 1]] };
SPR.firstdark = mk(BOSS, { P: 'k', V: 'K', y: 'w' }); BOSSES.firstdark = ['blink', 'spiral', 'slam', 'charge', 'summon', 'volley'];
STORY.under = ['Under the grass, the old dark. And something warm, a long way in.'];
STORY.shard = ['A piece of something that used to be whole.', 'It is warm the way a hand is warm.', 'Three. They lean toward the middle of the land, like filings.', 'Four. You can feel where the last one is.', 'Five. Take them home. Take them under home.'];
STORY.sun = ['It was never the lamps that went out.', 'The sun got tired, and lay down under the house, and somebody lit a candle to keep its place.', 'You kept its place.', 'Good morning.'];
SPR.shard = [0, 1].map(on => { const c = cv(12, 16), x = c.getContext('2d'); x.fillStyle = '#1a1423'; x.fillRect(4, 0, 4, 1); x.fillRect(2, 1, 8, 11); x.fillRect(4, 12, 4, 1); x.fillRect(1, 12, 10, 4); x.fillStyle = on ? '#f2c14e' : '#6b6f7a'; x.fillRect(4, 1, 4, 11); x.fillRect(3, 3, 6, 7); x.fillStyle = on ? '#ffe9a6' : '#9aa0a8'; x.fillRect(4, 2, 2, 7); x.fillStyle = on ? '#e58b3a' : '#3b2f4a'; x.fillRect(7, 5, 2, 5); x.fillStyle = '#6b6f7a'; x.fillRect(2, 13, 8, 2); return c; });
SPR.sun = [0, 1].map(on => { const c = cv(44, 26), x = c.getContext('2d'); for (let y = 0; y < 26; y++) for (let i = 0; i < 44; i++) { const d = Math.hypot(i - 21.5, (y - 25) * 1.05); if (d < 22) { x.fillStyle = d > 20.5 ? '#1a1423' : on ? (d < 9 ? '#ffffff' : d < 15 ? '#ffe9a6' : '#f2c14e') : (d < 9 ? '#6b6f7a' : d < 15 ? '#4a3d5c' : '#3b2f4a'); x.fillRect(i, y, 1, 1); } } x.fillStyle = on ? '#e58b3a' : '#2a2238'; for (const [a, b, w] of [[8, 20, 5], [30, 17, 6], [18, 9, 4], [24, 22, 7]]) x.fillRect(a, b, w, 1); return c; });
const PSPR = { menhir: () => SPR.menhir, statue: e => SPR.statueD[e.dir[0] + ',' + e.dir[1]], shard: e => SPR.shard[st('sh_' + e.id) ? 0 : 1], sun: () => SPR.sun[st('sunlit') ? 1 : 0] };
SPR.statueD = {}; for (const [d, eyes] of [['1,0', [[7, 2], [8, 2], [8, 3]]], ['-1,0', [[3, 2], [4, 2], [3, 3]]], ['0,1', [[4, 2], [7, 2], [4, 3], [7, 3]]], ['0,-1', []]]) { const c = cv(12, 13), x = c.getContext('2d'); x.drawImage(SPR.statue, 0, 0); x.fillStyle = '#9be3e8'; for (const [a, b] of eyes) x.fillRect(a, b, 1, 1); if (d === '0,-1') { x.fillStyle = '#6b6f7a'; x.fillRect(4, 2, 4, 2); } SPR.statueD[d] = c; }
// ---------- generation ----------
function genUnder() {
  const m = newMap(WORLD, WORLD, 'dun'); m.tiles.fill(T_VOID); m.dk = 'under'; m.under = true; m.name = DKINDS.under.n; m.tint = null; m.ts = RT.under; m.tick = underTick; m.tier = dtier(); m.dark = st('sunlit') ? .3 : .88; m.zones = [];
  const S = G.seed + 777, own = G.plots.filter(p => p.owned), W = WORLD;
  for (const pl of own) {
    const ox = pl.px * PLOT, oy = pl.py * PLOT, big = pl.ring === 0 || (pl.feat && pl.feat.k === 'wonder');
    for (let ly = 1; ly <= 10; ly++) for (let lx = 1; lx <= 10; lx++) if (vnoise((ox + lx) / 3.1, (oy + ly) / 3.1, S) > .5) m.tiles[(oy + ly) * W + ox + lx] = T_FLOOR;
    dcarve(m, ox + (big ? 2 : 4), oy + (big ? 2 : 4), big ? 9 : 4, big ? 8 : 4);
    const R = G.plots[pl.i + 1], D = G.plots[pl.i + GRID]; if (pl.px < GRID - 1 && R.owned) dcarve(m, ox + 6, oy + 6, 13, 2); if (D && D.owned) dcarve(m, ox + 6, oy + 6, 2, 13);
  }
  for (const b of G.builds) if (b.k === 'shaft') { const cx = Math.floor(b.tx / PLOT) * PLOT + 6, cy = Math.floor(b.ty / PLOT) * PLOT + 6; dcarve(m, b.tx - 1, b.ty - 1, 3, 3); dcarve(m, Math.min(b.tx, cx), b.ty, Math.abs(b.tx - cx) + 1, 1); dcarve(m, cx, Math.min(b.ty, cy), 1, Math.abs(b.ty - cy) + 1); }
  // drop every pocket that cannot be walked to from under the Hearth
  const seen = new Uint8Array(W * W), q = [42 * W + 42]; seen[q[0]] = 1; m.tiles[q[0]] = T_FLOOR;
  for (let h = 0; h < q.length; h++) { const c = q[h]; for (const d of [1, -1, W, -W]) { const n = c + d; if (n >= 0 && n < W * W && !seen[n] && m.tiles[n] === T_FLOOR) { seen[n] = 1; q.push(n); } } }
  for (let i = 0; i < W * W; i++) if (m.tiles[i] === T_FLOOR && !seen[i]) m.tiles[i] = T_VOID;
  wallify(m);
  // the Buried Sun, and a shard under every wonder
  const sun = put(m, { t: 'pillar', kind: 'sun', lit: st('shards') > 0 }, 42, 40); for (const dx of [-1, 1]) m.occ[40 * W + 42 + dx] = sun; m.sun = sun;
  for (const b of G.builds) if (b.k === 'shaft' && !m.occ[b.ty * W + b.tx]) put(m, { t: 'portal', tier: 4, exit: true, ret: { x: b.tx * TS + 8, y: (b.ty + 1) * TS + 8 } }, b.tx, b.ty);
  for (const pl of own) if (pl.feat && pl.feat.k === 'wonder') { const x = pl.px * PLOT + 6, y = pl.py * PLOT + 5, id = pl.feat.id; if (m.occ[y * W + x]) continue; put(m, { t: 'pillar', kind: 'shard', id, lit: !st('sh_' + id) }, x, y); if (!st('sh_' + id)) { const g = dmob(m, pick(POOL[3]), x, y + 3, 1.5, { keeper: id }); g.elite = true; g.hp *= 6; g.mhp = g.hp; } }
  for (const i of G.stats.utorch || []) torch(m, i % W, (i / W) | 0);
  // ores and monsters: seeded per plot and per day, so a plot refills overnight and not on every visit
  if (!G.umined || G.umined.day !== G.day) G.umined = { day: G.day, s: {} };
  m.seeded = [];
  for (const pl of own) {
    const r = mulberry(G.seed + pl.i * 131 + G.day * 17), ox = pl.px * PLOT, oy = pl.py * PLOT, deep = pl.ring;
    const tbl = [['amber', 3], ['glowshroom', 3], ['coalrock', 2], ['ironrock', 2], ['goldrock', 1 + deep], ['luminite', 1 + deep], ['crystal', 1], ['obsidian', deep]];
    for (let n = 0, t = 0; n < 6 && t < 60; t++) { const x = ox + 1 + Math.floor(r() * 10), y = oy + 1 + Math.floor(r() * 10), i = y * W + x; let w = r() * tbl.reduce((a, e) => a + e[1], 0), k = tbl[0][0]; for (const e of tbl) { w -= e[1]; if (w <= 0) { k = e[0]; break; } } if (!dfree(m, x, y) || Math.hypot(x - 42, y - 41) < 4) continue; n++; if (G.umined.s[i]) continue; m.seeded.push([i, put(m, { t: 'node', k, hp: NODES[k].hp, hit: 0 }, x, y)]); }
    if (pl.ring === 0) continue; const pool = BIOME_MOBS[pl.biome].map(e => Array.isArray(e) ? e[0] : e).filter(k => MOBS[k] && MOBS[k].dmg); if (!pool.length) pool.push('gloomling'); pool.push('crawler', 'crawler', 'lampeater'); underGarden(m, pl, ox, oy);
    for (let n = 0; n < 2 + (pl.ring > 1 ? 1 : 0); n++) { const q2 = dpick(m, ox + 1, oy + 1, ox + 10, oy + 10); if (q2) { const e = dmob(m, pick(pool), q2[0], q2[1], 1.4); if (Math.random() < .12) { e.elite = true; e.hp *= 6; e.mhp = e.hp; } } }
  }
  return m;
}
function enterUnder(b) {
  const p = G.p; G.ret = { x: p.x, y: p.y }; const m = genUnder(); m.spawn = { x: b.tx * TS + 8, y: (b.ty + 1) * TS + 10 };
  for (const e of m.ents) if (e.t === 'mob' && !e.keeper && Math.hypot(e.x - m.spawn.x, e.y - m.spawn.y) < 70) kill(m, e); m.ents = m.ents.filter(e => !e.dead);
  setDun(m); banner('THE UNDERGLOW', st('sunlit') ? 'Warm now' : 'The dark beneath your own land'); sfx('kindle'); if (!st('under')) say(STORY.under); bump('under'); save();
}
function underLeft(m) { for (const [i, e] of m.seeded || []) if (e.dead) G.umined.s[i] = 1; }
function placeTorch() {
  const m = G.map, p = G.p, tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS), i = ty * m.w + tx;
  if (!m.under && !m.dig) { toast('torch', 0, 'Torches only take underground: the Underglow and the Deep.'); sfx('nope'); return; }
  if (!count('torch')) { toast('torch', 0, 'No torches. A Workbench makes them from wood and coal.'); sfx('nope'); return; }
  const spot = [[0, 0], [p.face, 0], [0, -1], [0, 1], [-p.face, 0]].map(d => [tx + d[0], ty + d[1]]).find(c => c[0] !== tx || c[1] !== ty ? dfree(m, c[0], c[1]) : false); if (!spot) { sfx('nope'); return; }
  G.inv.torch--; torch(m, spot[0], spot[1]); { const L = m.dig ? rs('mine').torch : (G.stats.utorch = G.stats.utorch || []); L.push(spot[1] * m.w + spot[0]); if (L.length > 120) L.shift(); } bump('torches'); sfx('kindle'); burst(spot[0] * TS + 8, spot[1] * TS + 4, ['#f2c14e', '#e58b3a'], 8, 40); UI.dirty = true;
}
function takeShard(e) {
  const m = G.map, id = e.id; if (st('sh_' + id)) return;
  if (!st('w_' + id)) { float(e.x, e.y - 24, 'DULL. WAKE THE WONDER ABOVE', '#9aa0a8'); sfx('nope'); return; }
  if (m.ents.some(o => o.t === 'mob' && !o.dead && o.keeper === id)) { float(e.x, e.y - 24, 'ITS KEEPER STILL STANDS', '#e0584e'); sfx('nope'); return; }
  bump('sh_' + id); bump('shards'); e.lit = false; const n = st('shards'); banner('SUN SHARD ' + n + '/5', n >= 5 ? 'Carry them under the Hearth' : 'One lies under every wonder'); say(STORY.shard[Math.min(4, n - 1)]); gainXP(80); G.p.sp++; toast('tome', 1, 'Skill point'); sfx('level'); G.shake = .4; burst(e.x, e.y - 8, ['#f2c14e', '#ffe9a6', '#ffffff'], 30, 100); if (m.sun) m.sun.lit = true;
}
function strikeSun(e) {
  const m = G.map, n = st('shards');
  if (st('sunlit')) { float(e.x, e.y - 30, 'WARM', '#f2c14e'); return; }
  if (n < 5) { float(e.x, e.y - 30, n + '/5 SUN SHARDS', '#f2c14e'); if (!st('hintSun')) { bump('hintSun'); say(['Something huge and round, mostly buried. Five pieces are missing from it.', 'The wonders above are standing on them.']); } sfx('nope'); return; }
  if (m.boss && !m.boss.dead) return;
  bossRoom(m, 'firstdark', 42, 44, 42, 43); m.boss.wasHit = true; G.shake = .8; sfx('nope'); sfx('blaze'); say(['The shards fit. The dark that buried it notices.']); burst(e.x, e.y - 10, ['#6f4a9c', '#1a1423'], 40, 120);
}
function underBossDown(m, e) {
  $('boss').style.display = 'none'; m.zones = []; for (const o of m.ents) if (o.t === 'proj' || (o.t === 'mob' && !o.dead && o !== e)) kill(m, o);
  bump('sunlit'); m.dark = .3; m.sun.lit = true; G.p.hp = maxHP(); G.shake = 1; sfx('level'); banner('THE SUN RISES', '+3 hearts. Nights are gentler. The Underglow is lit.'); say(STORY.sun); giveTrinket(3);
  for (let i = 0; i < 80; i++) { const a = rnd(6.28), s = rnd(40, 220); G.fx.push({ x: m.sun.x, y: m.sun.y - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.6, 1.6), col: pick(['#ffffff', '#ffe9a6', '#f2c14e']), g: 0, sz: 2 }); }
}
QUESTS.splice(QUESTS.length - 1, 0,
  { t: 'What lies under', d: 'Build a Mineshaft (B) and go down. Bring Torches (Workbench), press G to plant them.', c: () => [st('under'), 1], r: 300 },
  { t: 'Pieces of morning', d: 'Under every awakened wonder lies a sun shard, and its keeper. Find all five.', c: () => [st('shards'), 5], r: 1500 },
  { t: 'The Buried Sun', d: 'Carry the shards to the thing under the Hearth.', c: () => [st('sunlit'), 1], r: 4000 });
FEATS.push(['under1', 'Spelunker', 'Descend into the Underglow', () => [st('under'), 1], 100], ['torch1', 'Lamplighter', 'Plant 20 torches underground', () => [st('torches'), 20], 200], ['shard5', 'Shardbearer', 'Find all five sun shards', () => [st('shards'), 5], 600], ['sunrise', 'Good Morning', 'Wake the Buried Sun', () => [st('sunlit'), 1], 2500], ['keep', 'Keymaster', 'Clear the Hollow Keep', () => [st('dk_maze'), 1], 300]);
