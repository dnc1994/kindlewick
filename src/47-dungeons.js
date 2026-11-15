// Special dungeons: each plays by different rules. Story dungeons (bosses + relics) stay in 30-world.js.
const DKINDS = {
  mine: { n: 'The Glittering Deep', d: 'Grab all you can before the Gloom rises', cd: 150, tint: 'rgba(138,90,60,.22)' },
  arena: { n: 'The Howling Pit', d: 'Wave after wave. Leave whenever you like', cd: 120, tint: 'rgba(208,72,63,.16)' },
  vault: { n: 'The Clockwork Vault', d: 'Mind the blades', cd: 180, tint: 'rgba(90,169,230,.14)' },
  maze: { n: 'The Lightless Maze', d: 'Your wax marks where you have been', cd: 180, tint: 'rgba(20,10,40,.3)' },
  temple: { n: 'The Sliding Temple', d: 'Push the stones onto the plates', cd: 240, tint: 'rgba(79,179,191,.16)' },
  well: { n: 'The Bottomless Well', d: 'How deep can you go?', cd: 0, tint: 'rgba(58,110,165,.2)' }
};
const SPECIALS = ['mine', 'arena', 'vault', 'maze', 'temple'];
const POOL = [null, ['gloomling', 'gloomling', 'husk'], ['gloomling', 'husk', 'cinderimp', 'thornback'], ['husk', 'cinderimp', 'frostmoth', 'bogtoad', 'thornback']];
const dtier = () => clamp(1 + Math.floor(st('plots') / 14), 1, 3);
const dkCleared = () => SPECIALS.filter(k => st('dk_' + k)).length;
SPR.archK = { mine: mk(ARCH, { P: 'o', p: 'f', V: 'N' }), arena: mk(ARCH, { P: 'r', p: 'm', V: '#3a1620' }), vault: mk(ARCH, { P: 'S', p: 'i', V: 'K' }), maze: mk(ARCH, { P: 'k', p: 'K', V: 'k' }), temple: mk(ARCH, { P: 'C', p: 'w', V: 'd' }), well: mk(ARCH, { P: 'B', p: 'b', V: 'k' }), down: mk(ARCH, { P: 'k', p: 'c', V: 'K' }) };
SPR.block = mk(['.kkkkkkkkkkkk.', 'kWWWWWWWWWWWsk', 'kWssssssssssSk', 'kWssskkkksssSk', 'kWsskccccksSSk', 'kWsskcwcckssSk', 'kWsskccccksSSk', 'kWssskkkksssSk', 'kWssssssssssSk', 'kWsSSSSSSSSSSk', 'ksSSSSSSSSSSSk', 'kkkkkkkkkkkkkk', '.kKKKKKKKKKKk.']);
SPR.gate = mk(['kkkkkkkkkkkkkkkk', 'kSSkSSkSSkSSkSSk', 'kiSkiSkiSkiSkiSk', 'kiSkiSkiSkiSkiSk', 'kkkkkkkkkkkkkkkk', 'kiSkiSkiSkiSkiSk', 'kiSkiSkiSkiSkiSk', 'kiSkiSkiSkiSkiSk', 'kiSkiSkiSkiSkiSk', 'kkkkkkkkkkkkkkkk', 'kiSkiSkiSkiSkiSk', 'kiSkiSkiSkiSkiSk', 'kiSkiSkiSkiSkiSk', 'kSSkSSkSSkSSkSSk', 'kkkkkkkkkkkkkkkk']);
SPR.lever = mk(['......kk..', '.....krrk.', '.....krrk.', '....knk...', '....knk...', '...knk....', '...knk....', '.kkkkkkkk.', 'kSssssssSk', 'kSSSSSSSSk', 'kkkkkkkkkk']);
// ---------- shared helpers ----------
function dmap(W, H, dk) { const m = newMap(W, H, 'dun'); m.tiles.fill(T_VOID); m.dk = dk; m.name = DKINDS[dk].n; m.tint = DKINDS[dk].tint; m.dark = { mine: .6, arena: .58, vault: .5, temple: .42, well: .68 }[dk]; m.tier = dtier(); return m; }
function dcarve(m, x, y, w, h, t = T_FLOOR) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i > 0 && j > 0 && i < m.w - 1 && j < m.h - 1) m.tiles[j * m.w + i] = t; }
function wallify(m) {
  const W = m.w, H = m.h;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m.tiles[y * W + x] === T_VOID) {
    let f = false; for (let j = -1; j <= 1 && !f; j++) for (let i = -1; i <= 1; i++) { const X2 = x + i, Y2 = y + j; if (X2 >= 0 && Y2 >= 0 && X2 < W && Y2 < H) { const t = m.tiles[Y2 * W + X2]; if (t === T_FLOOR || t === T_SPIKE) { f = true; break; } } }
    if (f) m.tiles[y * W + x] = T_WALL;
  }
}
const dfree = (m, x, y) => x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1 && m.tiles[y * m.w + x] === T_FLOOR && !m.occ[y * m.w + x];
function dpick(m, x0, y0, x1, y1, ax, ay, ar = 0) { for (let i = 0; i < 80; i++) { const x = rint(x0, x1), y = rint(y0, y1); if (dfree(m, x, y) && (!ar || Math.hypot(x - ax, y - ay) > ar)) return [x, y]; } return null; }
function torch(m, x, y) { if (dfree(m, x, y)) put(m, { t: 'pillar', kind: 'torch', lit: true }, x, y); }
function dmob(m, k, x, y, scale = 1, extra) { const e = spawnMob(m, k, x * TS + 8, y * TS + 10, Object.assign({ guard: true }, extra)); e.hp *= scale; e.mhp = e.hp; return e; }
function dnode(m, x, y, pool, gildCh = .2) { const k = pick(pool), g = Math.random() < gildCh; put(m, { t: 'node', k, hp: NODES[k].hp * (g ? 2 : 1), hit: 0, gild: g }, x, y); }
const orePool = () => ['rock', 'coalrock', 'ironrock', 'goldrock', 'crystal', 'obsidian'].filter(k => (NODES[k].tier || 0) <= G.p.gear.pick);
function ellipseRoom(m, cx, cy, rx, ry) { for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) if (((x - cx) / (rx + .3)) ** 2 + ((y - cy) / (ry + .3)) ** 2 < 1) dcarve(m, x, y, 1, 1); }
function genCave(m) { // cellular-automata cave; m.region = floor tiles in walking order from the spawn
  const W = m.w, H = m.h;
  for (let tries = 0; tries < 40; tries++) {
    let g = new Uint8Array(W * H);
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) g[y * W + x] = Math.random() < .47 ? 1 : 0;
    for (let it = 0; it < 4; it++) { const n = new Uint8Array(W * H); for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { let c = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) c += g[(y + j) * W + x + i]; n[y * W + x] = c >= 5 ? 1 : 0; } g = n; }
    let s = -1; for (let r = 0; r < 12 && s < 0; r++) for (let i = -r; i <= r && s < 0; i++) { const k = (H >> 1) * W + (W >> 1) + i + r * W; if (g[k]) s = k; }
    if (s < 0) continue;
    const q = [s], seen = new Uint8Array(W * H); seen[s] = 1;
    for (let h = 0; h < q.length; h++) for (const d of [1, -1, W, -W]) { const n = q[h] + d; if (g[n] && !seen[n]) { seen[n] = 1; q.push(n); } }
    if (q.length < W * H * .22) continue;
    for (const k of q) m.tiles[k] = T_FLOOR; m.region = q; return;
  }
  dcarve(m, 4, 4, W - 8, H - 8); m.region = []; for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) m.region.push(y * W + x);
}
const rxy = (m, k) => [k % m.w, (k / m.w) | 0];
function spikeLane(m, x0, x1, y, h) { for (let x = x0; x < x1;) { const w = rint(1, 3); for (let i = 0; i < w && x + i < x1; i++) dcarve(m, x + i, y, 1, h, T_SPIKE); x += w + rint(2, 4); } }
const spikeUp = (tx, ty, t) => { const c = (G.dun && G.dun.spk) || 2.4; return ((t + tx * .33 + ty * .11) % c) < c * .4; };
// ---------- generators ----------
const GEN = {
  mine(m) {
    genCave(m); const R = m.region, [sx, sy] = rxy(m, R[0]), pool = orePool();
    m.spawn = { x: sx * TS + 8, y: sy * TS + 10 }; for (let i = 1; i < 12; i++) { const [x, y] = rxy(m, R[i]); if (Math.hypot(x - sx, y - sy) >= 1.5 && dfree(m, x, y)) { put(m, { t: 'portal', tier: 4, exit: true }, x, y); break; } }
    for (let i = 0; i < 70; i++) { const [x, y] = rxy(m, R[rint(14, R.length - 1)]); if (dfree(m, x, y)) dnode(m, x, y, pool, .22); }
    for (let i = 0; i < 9; i++) { const [x, y] = rxy(m, R[rint(14, R.length - 1)]); if (dfree(m, x, y)) put(m, { t: 'node', k: 'glowshroom', hp: 3, hit: 0 }, x, y); }
    for (let i = 0; i < 2 + m.tier; i++) { const [x, y] = rxy(m, R[rint(R.length >> 1, R.length - 1)]); dmob(m, 'husk', x, y); }
    m.timer = m.t0 = 80; m.tick = (m, dt) => {
      m.timer -= dt; $('boss').style.display = 'block'; $('bossn').textContent = 'The Gloom rises in ' + Math.ceil(m.timer) + 's'; $('bossf').style.width = clamp(m.timer / m.t0 * 100, 0, 100) + '%';
      if (m.timer <= 0) { bump('dk_mine'); leaveDungeon(); banner('THE DEEP CLOSES', 'You kept everything you carried'); sfx('kindle'); }
    };
  },
  arena(m) {
    const cx = 16, cy = 14; ellipseRoom(m, cx, cy, 10, 8); m.cx = cx; m.cy = cy;
    for (let i = 0; i < 6; i++) torch(m, Math.round(cx + Math.cos(i / 6 * 6.28 + .5) * 8.5), Math.round(cy + Math.sin(i / 6 * 6.28 + .5) * 6.6));
    put(m, { t: 'portal', tier: 4, exit: true }, cx, cy - 7); m.spawn = { x: cx * TS + 8, y: (cy + 1) * TS + 10 }; m.wave = 0; m.wt = 3; m.n = 1;
    m.tick = (m, dt) => {
      let alive = 0; for (const e of m.ents) if (e.t === 'mob' && !e.dead) alive++;
      if (!alive) {
        if (m.wave > 0 && !m.paid) {
          m.paid = 1; G.stats.pit = Math.max(st('pit'), m.wave); if (m.wave >= 5) G.stats.dk_arena = 1;
          dropItem(m, 'glow', 14 * m.wave * m.tier, cx * TS + 8, cy * TS + 8); sfx('done');
          if (m.wave % 3 === 0) { const l = pick(CHEST_LOOT[m.tier]); dropItem(m, l[0], rint(l[1], l[2]) + Math.floor(m.wave / 3), cx * TS + 8, cy * TS + 8); float(cx * TS + 8, cy * TS - 10, 'BONUS!', '#f2c14e'); sfx('chest'); if (Math.random() < .4) giveTrinket(m.tier); }
        }
        m.wt -= dt;
        if (m.wt <= 0) {
          m.wave++; m.paid = 0; m.wt = 3.5; banner('WAVE ' + m.wave, m.wave % 3 === 0 ? 'Something big is coming' : ''); sfx('nope');
          m.n = Math.min(9, 2 + Math.floor(m.wave * .8));
          for (let i = 0; i < m.n; i++) { const a = rnd(6.28), e = dmob(m, pick(POOL[m.tier]), Math.round(cx + Math.cos(a) * 7), Math.round(cy + Math.sin(a) * 5.5), 1 + m.wave * .12, { wasHit: true }); if (m.wave % 3 === 0 && i === 0) { e.elite = true; e.hp *= 3; } burst(e.x, e.y - 4, ['#6f4a9c', '#3a2548'], 10, 50); }
        }
      }
      $('boss').style.display = 'block'; $('bossn').textContent = m.wave ? 'Wave ' + m.wave + (alive ? '' : ' cleared') : 'Get ready'; $('bossf').style.width = (alive ? alive / m.n : 1 - m.wt / 3.5) * 100 + '%';
    };
  },
  vault(m) {
    for (const y of [3, 12, 21]) dcarve(m, 3, y, 52, 4);
    dcarve(m, 51, 3, 4, 13); dcarve(m, 3, 12, 4, 13); dcarve(m, 47, 19, 9, 8);
    for (const y of [3, 12, 21]) spikeLane(m, 9, 46, y, 4);
    for (const y0 of [3, 12]) for (const ax of [rint(12, 24), rint(30, 42)]) { dcarve(m, ax, y0 + 4, 3, 3); dcarve(m, ax, y0 + 4, 3, 1, T_SPIKE); put(m, { t: 'chest', tier: m.tier, src: 'room', open: false }, ax + 1, y0 + 6); }
    put(m, { t: 'chest', tier: m.tier, src: 'special', final: true, open: false }, 52, 23);
    for (const [x, y] of [[3, 3], [3, 6], [54, 3], [54, 15], [3, 24], [47, 19], [55, 19], [47, 26], [55, 26]]) torch(m, x, y);
    put(m, { t: 'portal', tier: 4, exit: true }, 5, 3); m.spawn = { x: 5 * TS + 8, y: 5 * TS + 10 };
    if (m.tier > 1) for (let i = 0; i < m.tier; i++) dmob(m, 'frostmoth', rint(14, 44), pick([4, 13, 22]));
  },
  maze(m) {
    const CW = 13, CH = 9, seen = new Uint8Array(CW * CH), dep = new Int16Array(CW * CH), deg = new Uint8Array(CW * CH), st2 = [0]; seen[0] = 1;
    const cell = (c) => [1 + (c % CW) * 3, 1 + ((c / CW) | 0) * 3]; dcarve(m, 1, 1, 2, 2);
    while (st2.length) {
      const c = st2[st2.length - 1], cx = c % CW, cy = (c / CW) | 0;
      const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [cx + a, cy + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < CW && b < CH && !seen[b * CW + a]);
      if (!o.length) { st2.pop(); continue; }
      const [nx, ny] = pick(o), n = ny * CW + nx; seen[n] = 1; dep[n] = dep[c] + 1; deg[c]++; deg[n]++; st2.push(n);
      dcarve(m, 1 + nx * 3, 1 + ny * 3, 2, 2);
      if (nx !== cx) dcarve(m, 1 + Math.min(cx, nx) * 3 + 2, 1 + cy * 3, 1, 2); else dcarve(m, 1 + cx * 3, 1 + Math.min(cy, ny) * 3 + 2, 2, 1);
    }
    let goal = 0; for (let i = 0; i < CW * CH; i++) if (dep[i] > dep[goal]) goal = i;
    const [gx, gy] = cell(goal); put(m, { t: 'chest', tier: m.tier, src: 'special', final: true, open: false }, gx, gy); torch(m, gx + 1, gy);
    const ends = shuffle([...Array(CW * CH).keys()].filter(i => deg[i] === 1 && i !== 0 && i !== goal && dep[i] > 5)).slice(0, 4);
    for (const e of ends) { const [x, y] = cell(e); put(m, { t: 'chest', tier: m.tier, src: 'room', open: false }, x, y); }
    for (let i = 0; i < 3 + m.tier; i++) { const c = rint(CW, CW * CH - 1), [x, y] = cell(c); if (dep[c] > 4 && dfree(m, x + 1, y + 1)) dmob(m, pick(POOL[m.tier]), x + 1, y + 1); }
    put(m, { t: 'portal', tier: 4, exit: true }, 1, 1); m.spawn = { x: 2 * TS + 8, y: 2 * TS + 10 }; m.dark = .94; m.light = -14; m.crumb = true;
  },
  temple(m) {
    const picks = shuffle([1, 2, 3, 4]).slice(0, 2).sort((a, b) => a - b); picks.unshift(0);
    m.plate = new Uint8Array(m.w * m.h); m.zone = new Uint8Array(m.w * m.h); m.open = [];
    dcarve(m, 1, 4, 3, 3); dcarve(m, 4, 5, 1, 1); put(m, { t: 'portal', tier: 4, exit: true }, 1, 4); m.spawn = { x: 2 * TS + 8, y: 5 * TS + 10 };
    picks.forEach((li, r) => {
      const ox = 5 + r * 13, oy = 2, L = TEMPLE[li];
      for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) {
        const ch = L[y][x], tx = ox + x, ty = oy + y, i = ty * m.w + tx; if (ch === '#') continue;
        m.tiles[i] = T_FLOOR; m.zone[i] = r + 1;
        if (ch === 'B') put(m, { t: 'block', room: r, hx: tx, hy: ty }, tx, ty); else if (ch === 'P') m.plate[i] = r + 1;
      }
      put(m, { t: 'pillar', kind: 'lever', room: r }, ox, oy); m.zone[oy * m.w + ox] = 0;
      dcarve(m, ox + 9, oy + 3, 4, 1); put(m, { t: 'gate', room: r }, ox + 10, oy + 3);
      torch(m, ox + 8, oy); torch(m, ox + 8, oy + 6);
    });
    const fx = 5 + 3 * 13; dcarve(m, fx, 3, 5, 5); put(m, { t: 'chest', tier: m.tier, src: 'special', final: true, open: false }, fx + 2, 5); torch(m, fx, 3); torch(m, fx + 4, 3);
    m.chk = 0; m.tick = templeTick;
  },
  well(m, depth) {
    m.depth = depth; m.name = 'The Well, depth ' + depth; m.tier = clamp(1 + Math.floor(depth / 4), 1, 3);
    const sc = 1 + depth * .18, kind = depth % 5 === 0 ? 'boss' : pick(['cave', 'cave', 'spikes', 'ring']), stairs = (x, y) => put(m, { t: 'portal', tier: 4, down: true }, x, y);
    if (kind === 'cave') {
      genCave(m); const R = m.region, [sx, sy] = rxy(m, R[0]); m.spawn = { x: sx * TS + 8, y: sy * TS + 10 };
      for (let i = 1; i < 12; i++) { const [x, y] = rxy(m, R[i]); if (Math.hypot(x - sx, y - sy) >= 1.5 && dfree(m, x, y)) { put(m, { t: 'portal', tier: 4, exit: true }, x, y); break; } }
      for (let i = R.length - 1; i > 0; i--) { const [x, y] = rxy(m, R[i]); if (dfree(m, x, y)) { stairs(x, y); break; } }
      for (let i = 0; i < Math.min(10, 3 + (depth >> 1)); i++) { const [x, y] = rxy(m, R[rint(R.length >> 2, R.length - 1)]); dmob(m, pick(POOL[m.tier]), x, y, sc); }
      for (let i = 0; i < 10; i++) { const [x, y] = rxy(m, R[rint(14, R.length - 1)]); if (dfree(m, x, y)) dnode(m, x, y, orePool(), .15); }
      const [cx2, cy2] = rxy(m, R[R.length >> 1]); if (dfree(m, cx2, cy2)) put(m, { t: 'chest', tier: m.tier, src: 'room', open: false }, cx2, cy2);
    } else if (kind === 'spikes') {
      dcarve(m, 3, 4, 32, 4); dcarve(m, 3, 12, 32, 4); dcarve(m, 32, 4, 3, 12); spikeLane(m, 8, 30, 4, 4); spikeLane(m, 8, 30, 12, 4);
      put(m, { t: 'portal', tier: 4, exit: true }, 3, 4); m.spawn = { x: 4 * TS + 8, y: 6 * TS + 10 }; stairs(3, 13); put(m, { t: 'chest', tier: m.tier, src: 'room', open: false }, 33, 10);
      for (let i = 0; i < 1 + (depth >> 2); i++) dmob(m, 'frostmoth', rint(12, 28), pick([5, 13]), sc); torch(m, 3, 7); torch(m, 34, 4); torch(m, 3, 15);
    } else {
      const cx = 16, cy = 13; ellipseRoom(m, cx, cy, 9, 7); m.cx = cx; m.cy = cy; put(m, { t: 'portal', tier: 4, exit: true }, cx, cy - 6); m.spawn = { x: cx * TS + 8, y: (cy + 4) * TS + 10 };
      for (let i = 0; i < 4; i++) torch(m, Math.round(cx + Math.cos(i * 1.57 + .8) * 7.5), Math.round(cy + Math.sin(i * 1.57 + .8) * 5.5));
      if (kind === 'boss') { const b = dmob(m, ['boss1', 'boss2', 'boss3'][(depth / 5 - 1) % 3], cx, cy - 2, 1 + depth * .08, { boss: true }); m.boss = b; }
      else for (let i = 0; i < Math.min(10, 4 + (depth >> 1)); i++) { const a = rnd(6.28); dmob(m, pick(POOL[m.tier]), Math.round(cx + Math.cos(a) * 6), Math.round(cy + Math.sin(a) * 4), sc, { wasHit: true }); }
      m.tick = (m) => { if (m.done) return; for (const e of m.ents) if (e.t === 'mob' && !e.dead) return; m.done = 1; put(m, { t: 'portal', tier: 4, down: true }, cx, cy - 1); if (kind !== 'boss') put(m, { t: 'chest', tier: m.tier, src: 'room', open: false }, cx + 2, cy); sfx('done'); float(cx * TS + 8, cy * TS - 20, 'THE WAY DOWN OPENS', '#9be3e8'); };
    }
  }
};
const DSIZE = { mine: [46, 36], arena: [32, 28], vault: [58, 30], maze: [41, 29], temple: [51, 13], well: [38, 28] };
// push-block rooms: 9x7, entry at the left middle, exit at the right middle. Each one is solver-checked in test/sokoban.mjs
const TEMPLE = [
  ['.........', '.........', '..B...P..', '.........', '..P...B..', '.........', '.........'],
  ['....#....', '.B..#..P.', '....#....', '.........', '....#....', '.P..#..B.', '....#....'],
  ['.........', '.##...##.', '.#P.B.P#.', '.........', '.#..B..#.', '.##...##.', '.........'],
  ['..P......', '.........', '..B.#.B..', '....#....', '..B.#.P..', '.........', '..P......'],
  ['...#.....', '.B.#..P..', '...#.....', '.........', '...#.....', '.B.#..P..', '...#.....']
];
function templeTick(m, dt) {
  const p = G.p, K = INP.k, jx = INP.jx || 0, jy = INP.jy || 0, jd = Math.abs(jx) > Math.abs(jy) * 1.6 ? [Math.sign(jx), 0] : Math.abs(jy) > Math.abs(jx) * 1.6 ? [0, Math.sign(jy)] : [0, 0];
  const ix = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0) || jd[0], iy = (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0) || jd[1];
  let pushing = false;
  if ((ix !== 0) !== (iy !== 0)) {
    const bx = Math.floor((p.x + ix * 10) / TS), by = Math.floor((p.y - 1 + iy * 10) / TS), o = m.occ[by * m.w + bx];
    if (o && o.t === 'block') {
      pushing = true; m.push = (m.push || 0) + dt;
      if (m.push > .2) {
        m.push = 0; const nx = bx + ix, ny = by + iy, ni = ny * m.w + nx;
        if (m.tiles[ni] === T_FLOOR && !m.occ[ni] && m.zone[ni] === o.room + 1) { m.occ[by * m.w + bx] = null; m.occ[ni] = o; o.tx = nx; o.ty = ny; o.x = nx * TS + 8; o.y = ny * TS + 14; o.hitT = G.time; sfx('chop'); burst(o.x, o.y, ['#9aa0a8', '#6b6f7a'], 5, 30); if (m.plate[ni]) note(5); }
        else sfx('nope');
      }
    }
  }
  if (!pushing) m.push = 0;
  m.chk -= dt; if (m.chk > 0) return; m.chk = .2;
  for (let r = 0; r < 3; r++) {
    if (m.open[r]) continue; let ok = true, any = false;
    for (let i = 0; i < m.plate.length; i++) if (m.plate[i] === r + 1) { any = true; const o = m.occ[i]; if (!o || o.t !== 'block') { ok = false; break; } }
    if (ok && any) { m.open[r] = 1; for (const e of m.ents) if (e.t === 'gate' && e.room === r) { kill(m, e); burst(e.x, e.y - 6, ['#c7d0d9', '#9be3e8'], 16, 70); float(e.x, e.y - 22, 'OPEN', '#9be3e8'); } sfx('level'); gainXP(20); }
  }
}
function resetRoom(e) {
  const m = G.map; if (m.open[e.room]) return;
  for (const b of m.ents) if (b.t === 'block' && b.room === e.room) m.occ[b.ty * m.w + b.tx] = null;
  for (const b of m.ents) if (b.t === 'block' && b.room === e.room) { b.tx = b.hx; b.ty = b.hy; b.x = b.hx * TS + 8; b.y = b.hy * TS + 14; m.occ[b.hy * m.w + b.hx] = b; b.hitT = G.time; }
  sfx('tick'); float(e.x, e.y - 18, 'RESET', '#cfc6b8');
}
// ---------- entering, leaving, floors ----------
function setDun(m) { const p = G.p; p.sl = null; p.slRest = false; G.alarm = 0; for (let i = 0; i < m.tiles.length; i++) if (m.tiles[i] === T_SPIKE) m.tiles[i] = T_FLOOR; G.dun = G.map = m; p.x = m.spawn.x; p.y = m.spawn.y; p.vx = p.vy = p.kx = p.ky = 0; G.autoTg = null; G.path = null; G.fish = null; $('boss').style.display = 'none'; }
function makeDun(kind, depth) { const [W, H] = DSIZE[kind], m = dmap(W, H, kind); GEN[kind](m, depth); wallify(m); return m; }
function cdLeft(kind) { return Math.max(0, Math.ceil((st('cd_' + kind) - Date.now()) / 1000)); }
function enterKind(kind) {
  const k = DKINDS[kind], left = cdLeft(kind), p = G.p;
  if (left > 0) { float(p.x, p.y - 26, 'RESETTLING ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2), '#e0584e'); sfx('nope'); return; }
  G.ret = { x: p.x, y: p.y }; const depth = kind === 'well' ? 1 + 5 * Math.floor(Math.max(0, st('well') - 1) / 5) : 0;
  setDun(makeDun(kind, depth)); banner(kind === 'well' ? 'DEPTH ' + depth : k.n.toUpperCase(), k.d); sfx('kindle'); save();
}
function nextFloor() { const d = G.dun.depth + 1; G.stats.well = Math.max(st('well'), d); if (d >= 5) G.stats.dk_well = 1; setDun(makeDun('well', d)); banner('DEPTH ' + d, d % 5 === 0 ? 'Something guards this floor' : ''); sfx('kindle'); gainXP(10 + d * 2); }
function dunLeft(m) { G.bag2 = {}; if (m && m.seeded) underLeft(m); if (m) m.zones = []; if (m && m.dk && DKINDS[m.dk].cd) G.stats['cd_' + m.dk] = Date.now() + DKINDS[m.dk].cd * 1000; }
function usePortal(e) { if (e.warp) { useWarp(e); return; } if (e.exit) { if (e.ret) G.ret = e.ret; leaveDungeon(); sfx('kindle'); } else if (e.down) nextFloor(); else if (e.kind) enterKind(e.kind); else enterDungeon(e.tier); }
function portalLabel(e) {
  if (e.warp) return 'WAYSTONE TO ' + e.wn.toUpperCase(); if (e.exit) return 'LEAVE'; if (e.down) return 'DESCEND'; if (!e.kind) return DUNGEONS[e.tier].n;
  const l = cdLeft(e.kind); return l ? 'RESETTLING ' + Math.floor(l / 60) + ':' + ('0' + l % 60).slice(-2) : DKINDS[e.kind].n + (e.kind === 'well' && st('well') ? ' (BEST ' + st('well') + ')' : e.kind === 'arena' && st('pit') ? ' (BEST WAVE ' + st('pit') + ')' : '');
}
function dunCleared(m, e) { // the final chest of a special dungeon was opened
  bump('dk_' + m.dk); dropItem(m, 'glow', 80 * m.tier * m.tier, e.x, e.y); gainXP(60 * m.tier); banner(m.name.toUpperCase(), REALM[m.dk] ? 'Cleared. ' + REALM[m.dk].boon[2] : 'Cleared'); sfx('level');
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) if (dfree(m, e.tx + a, e.ty + b)) { put(m, { t: 'portal', tier: 4, exit: true }, e.tx + a, e.ty + b); break; }
}
function dkBossDown(m, e) { $('boss').style.display = 'none'; put(m, { t: 'chest', tier: m.tier, src: 'special', open: false }, m.cx + 2, m.cy); banner(MOBS[e.k].n.toUpperCase() + ' FALLS', 'Depth ' + m.depth); sfx('level'); G.shake = .6; }
function tickDun(dt) {
  const m = G.dun, p = G.p; if (!m || G.map !== m) return;
  const ti = Math.floor(p.y / TS) * m.w + Math.floor(p.x / TS);
  if (m.tiles[ti] === T_SPIKE && spikeUp(ti % m.w, (ti / m.w) | 0, G.time) && p.inv <= 0 && !(p.dashT > 0)) hurt(1, p.x - (p.vx || 0) * .1 + rnd(-1, 1), p.y - (p.vy || 0) * .1);
  if (m.crumb) m.path[ti] = 1;
  if (m.tick) m.tick(m, dt);
}
function dunTile(m, tx, ty, sx, sy, tile, t) {
  if (m.tint) { X.fillStyle = m.tint; X.fillRect(sx, sy, 16, 16); }
  const i = ty * m.w + tx;
  if (tile === T_SPIKE) {
    const up = spikeUp(tx, ty, t), warn = !up && spikeUp(tx, ty, t + .35);
    for (const [a, b] of [[2, 3], [9, 3], [5, 9], [12, 9]]) { if (up) { X.fillStyle = '#1a1423'; X.fillRect(sx + a - 1, sy + b + 2, 5, 3); X.fillStyle = '#c7d0d9'; X.fillRect(sx + a, sy + b, 3, 4); X.fillStyle = '#ffffff'; X.fillRect(sx + a + 1, sy + b - 2, 1, 3); } else { X.fillStyle = '#1a1423'; X.fillRect(sx + a, sy + b + 2, 3, 2); if (warn) { X.fillStyle = '#c7d0d9'; X.fillRect(sx + a + 1, sy + b + 2, 1, 1); } } }
  }
  if (m.plate && m.plate[i]) { const on = m.occ[i] && m.occ[i].t === 'block'; X.fillStyle = '#1a1423'; X.fillRect(sx + 2, sy + 2, 12, 12); X.fillStyle = on ? '#9be3e8' : '#f2c14e'; X.fillRect(sx + 3, sy + 3, 10, 10); X.fillStyle = on ? '#4fb3bf' : '#e58b3a'; X.fillRect(sx + 5, sy + 5, 6, 6); }
  if (m.crumb && m.path[i]) { X.fillStyle = '#f4ecd8'; X.fillRect(sx + 7, sy + 8, 2, 2); X.fillStyle = '#cfc6b8'; X.fillRect(sx + 7, sy + 10, 2, 1); }
}
