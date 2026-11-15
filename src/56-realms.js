// Realms: the themed dungeons as small persistent worlds. A hub with a resting fire, three wings that each work
// differently, a seal at the end of each wing, waystones back to the hub, and a boss behind the three seals.
// The layout is fixed per save; doors opened, seals broken, chests taken and rooms seen all stay that way.
const REALM = {
  mine: { wings: ['rubble', 'lode', 'stones'], boss: 'lodemaw', cave: 1, dark: .62, boon: ['pick', 20, '+20% gathering power, for good'], res: 'deepgem', mobs: ['orebiter', 'orebiter', 'glowbat'],
    who: { n: 'Old Pell', relic: "Prospector's Lamp", stat: 'light', per: 14, d: '+14 lantern reach per level', say: ['Forty years down here and the rock still surprises me.', 'Bring me deep gems. I will grind you a lamp worth carrying.'] } },
  vault: { wings: ['timed', 'switch', 'gauntlet'], boss: 'warden', dark: .5, boon: ['blaze', 25, '+25% Blaze gain, for good'], res: 'cog', mobs: ['cogling', 'cogling', 'sentry'],
    who: { n: 'Tock', relic: 'Mainspring', stat: 'dash', per: 10, d: 'Dash recovers 10% faster per level', say: ['Tick. The Vault runs whether anyone is here or not. Tick.', 'Brass cogs. Bring them. I will wind you a spring.'] } },
  maze: { wings: ['keys', 'ambush', 'beacons'], boss: 'lurker', dark: .6, boon: ['dmg', 15, '+15% damage, for good'], res: 'crest', mobs: ['squire', 'squire', 'shade'],
    who: { n: 'Dame Halberd', relic: 'Keep Crest', stat: 'crit', per: 4, d: '+4% critical chance per level', say: ['I held this hall after everyone else forgot it had a name.', 'The squires still wear the crest. Bring me theirs and I will make you one of us.'] } },
  temple: { wings: ['stones', 'watchers', 'gauntlet'], boss: 'keystone', dark: .42, boon: ['hp', 2, '+2 hearts, for good'], res: 'glyph', mobs: ['idol', 'scarab', 'scarab'],
    who: { n: 'Sister Osk', relic: 'Sun Glyph', stat: 'xp', per: 12, d: '+12% experience per level', say: ['The statues were carved to watch something. They have not blinked since.', 'Bring me glyphs from the walkers. I can still read them.'] } }
};
const WING = { keys: ['fight', 'plain', 'trap'], rubble: ['plain', 'plain', 'mini'], stones: ['blocks', 'fight', 'blocks'], ambush: ['fight', 'fight', 'mini'], switch: ['plain', 'fight', 'plain'], gauntlet: ['trap', 'trap', 'fight'], lode: ['plain', 'fight', 'mini'], beacons: ['fight', 'plain', 'mini'], timed: ['trap', 'plain', 'fight'], watchers: ['watch', 'fight', 'trap'] };
const WING_N = { keys: 'the locked wing', rubble: 'the collapsed wing', stones: 'the wing of stones', ambush: 'the wing of teeth', switch: 'the wing of levers', gauntlet: 'the wing of blades', lode: 'the lode wing', beacons: 'the cold wing', timed: 'the wing of hours', watchers: 'the wing of watchers' };
const WING_HINT = { keys: 'The last door wants a key. Someone is guarding it.', rubble: 'The roof came down here. A pick will get through.', stones: 'Stones and plates. The lever puts them back.', ambush: 'It is very quiet.', switch: 'Red and blue levers move every gate of their colour.', gauntlet: 'Blades. Time your steps.', lode: 'Three lodestones hold the last door shut. Break them.', beacons: 'Three cold braziers. Light them all and the last door opens.', timed: 'A lever opens the gate, but not for long. Run.', watchers: 'The statues are all looking at the same spot.' };
const ROMAN = ['', 'I', 'II', 'III'];
Object.assign(ITEMS, { deepgem: { n: 'Deep Gem', p: 18 }, cog: { n: 'Brass Cog', p: 18 }, crest: { n: 'Keep Crest', p: 18 }, glyph: { n: 'Sun Glyph', p: 18 } });
Object.assign(ITEM_DESC, { deepgem: 'Only from the Glittering Deep. Old Pell wants them.', cog: 'Only from the Clockwork Vault. Tock wants them.', crest: 'Only from the Hollow Keep. Dame Halberd wants them.', glyph: 'Only from the Sliding Temple. Sister Osk wants them.' });
ICON.deepgem = mk(CH, { W: 'w', s: 'o', S: 'r', q: 'f' }); ICON.cog = mk(CH, { W: 'f', s: 'y', S: 'n', q: 'k' }); ICON.crest = mk(CH, { W: 'm', s: 'p', S: 'V', q: 'w' }); ICON.glyph = mk(CH, { W: 'w', s: 'f', S: 'y', q: 'o' });
const tintSpr = (s, col, al = .55) => { const c = cv(s.width, s.height), x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = al; x.fillStyle = col; x.fillRect(0, 0, s.width, s.height); return c; };
Object.assign(MOBS, {
  orebiter: { n: 'Orebiter', hp: 22, dmg: 2, spd: 20, ai: 'chase', xp: 12, sh: 1, drops: [['deepgem', 1, 1, .35], ['stone', 1, 3, 1], ['glow', 5, 9, 1]] },
  glowbat: { n: 'Glowbat', hp: 8, dmg: 1, spd: 46, ai: 'shoot', fly: 1, xp: 10, sh: 1, col: '#f2c14e', drops: [['deepgem', 1, 1, .2], ['glow', 4, 8, 1]] },
  cogling: { n: 'Cogling', hp: 9, dmg: 1, spd: 42, ai: 'chase', xp: 9, sh: 1, drops: [['cog', 1, 1, .3], ['glow', 4, 8, 1]] },
  sentry: { n: 'Sentry', hp: 18, dmg: 2, spd: 12, ai: 'shoot', xp: 13, sh: 0, col: '#9be3e8', drops: [['cog', 1, 2, .4], ['glow', 6, 10, 1]] },
  squire: { n: 'Hollow Squire', hp: 26, dmg: 2, spd: 25, ai: 'chase', xp: 14, sh: 2, drops: [['crest', 1, 1, .35], ['glow', 6, 10, 1]] },
  shade: { n: 'Hall Shade', hp: 11, dmg: 2, spd: 30, ai: 'shoot', fly: 1, xp: 12, sh: 1, col: '#b58ad6', drops: [['crest', 1, 1, .2], ['glow', 5, 9, 1]] },
  idol: { n: 'Walking Idol', hp: 34, dmg: 3, spd: 14, ai: 'chase', xp: 16, sh: 1, drops: [['glyph', 1, 1, .45], ['glow', 7, 12, 1]] },
  scarab: { n: 'Sun Scarab', hp: 8, dmg: 1, spd: 66, ai: 'hop', xp: 8, sh: 2, drops: [['glyph', 1, 1, .18], ['glow', 3, 7, 1]] }
});
SPR.orebiter = tintSpr(SPR.husk, '#8a5a3c'); SPR.glowbat = tintSpr(SPR.frostmoth, '#e58b3a'); SPR.cogling = tintSpr(SPR.gloomling, '#4fb3bf'); SPR.sentry = tintSpr(SPR.cinderimp, '#5a7890', .7);
SPR.squire = tintSpr(SPR.thornback, '#6f4a9c'); SPR.shade = tintSpr(SPR.frostmoth, '#6f4a9c', .7); SPR.idol = tintSpr(SPR.husk, '#f2c14e'); SPR.scarab = tintSpr(SPR.bogtoad, '#f2c14e');
for (const [k, col] of [['deepgem', '#e58b3a'], ['cog', '#c9a04a'], ['crest', '#b58ad6'], ['glyph', '#ffe9a6']]) { NODES['v_' + k] = { n: ITEMS[k].n + ' Vein', hp: 16, tier: 1, xp: 8, drops: [[k, 1, 2, 1]], light: 20 }; MAT['v_' + k] = 'c'; SPR['v_' + k] = tintSpr(SPR.crystal, col, .7); }
NODES.lodestone = { n: 'Lodestone', hp: 70, tier: 2, xp: 30, drops: [['deepgem', 2, 3, 1], ['goldore', 2, 4, 1]], light: 30 }; MAT.lodestone = 'c'; SPR.lodestone = tintSpr(SPR.crystal, '#e0584e', .6);
NODES.motherlode = { n: 'The Mother Lode', hp: 220, tier: 2, xp: 80, drops: [['deepgem', 6, 9, 1], ['goldore', 6, 10, 1], ['glow', 80, 120, 1]], light: 44 }; MAT.motherlode = 'c'; SPR.motherlode = big(tintSpr(SPR.crystal, '#f2c14e', .6));
// a tile set per realm
const RT = {}; { const T = (f) => { const c = cv(16, 16); f(c.getContext('2d')); return c; }, R = (x, col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  RT.mine = { floor: [0, 1].map(v => T(x => { R(x, '#4a3b33', 0, 0, 16, 16); for (let i = 0; i < 9; i++) R(x, i % 3 ? '#403129' : '#5c4a3e', (i * 7 + v * 5) % 15, (i * 11 + v * 3) % 15, 1 + i % 2, 1); })), wall: T(x => { R(x, '#7a5a40', 0, 0, 16, 16); for (const [a, b, w, h] of [[0, 0, 7, 5], [9, 2, 7, 6], [2, 8, 8, 6], [11, 10, 5, 6]]) { R(x, '#8f6b4c', a, b, w, h); R(x, '#5c432f', a, b + h - 1, w, 1); } R(x, '#2f2018', 0, 15, 16, 1); R(x, '#f2c14e', 5, 3, 1, 1); R(x, '#f2c14e', 12, 12, 1, 1); }) };
  RT.vault = { floor: [0, 1].map(v => T(x => { R(x, '#3c4756', 0, 0, 16, 16); R(x, '#2f3946', 0, 0, 16, 1); R(x, '#2f3946', 0, 0, 1, 16); R(x, '#4c5a6c', 1, 1, 15, 1); if (v) { R(x, '#6b7d92', 3, 3, 1, 1); R(x, '#6b7d92', 12, 12, 1, 1); } })), wall: T(x => { R(x, '#5a7890', 0, 0, 16, 16); R(x, '#7896ae', 0, 0, 16, 2); R(x, '#3f5568', 0, 7, 16, 1); R(x, '#3f5568', 8, 0, 1, 16); for (const [a, b] of [[2, 4], [13, 4], [2, 11], [13, 11]]) R(x, '#c9a04a', a, b, 1, 1); R(x, '#1e2a36', 0, 15, 16, 1); }) };
  RT.maze = { floor: [0, 1].map(v => T(x => { R(x, '#453a58', 0, 0, 16, 16); R(x, '#382e4a', 0, 0, 16, 1); R(x, '#382e4a', 0, 8, 16, 1); R(x, '#382e4a', v ? 4 : 10, 0, 1, 8); R(x, '#382e4a', v ? 12 : 3, 8, 1, 8); })), wall: T(x => { R(x, '#6b5a8c', 0, 0, 16, 16); R(x, '#2a2040', 0, 0, 16, 1); R(x, '#2a2040', 0, 8, 16, 1); R(x, '#2a2040', 4, 0, 1, 8); R(x, '#2a2040', 12, 8, 1, 8); R(x, '#8572aa', 5, 1, 7, 1); R(x, '#8572aa', 0, 9, 12, 1); R(x, '#1a1423', 0, 15, 16, 1); }) };
  RT.temple = { floor: [0, 1].map(v => T(x => { R(x, '#5e553f', 0, 0, 16, 16); R(x, '#4c4532', 0, 0, 16, 1); R(x, '#4c4532', 0, 0, 1, 16); R(x, '#6f6549', 2, 2, 12, 12); R(x, '#5e553f', 3, 3, 10, 10); if (v) R(x, '#857a58', 7, 7, 2, 2); })), wall: T(x => { R(x, '#a08a50', 0, 0, 16, 16); R(x, '#c2aa68', 0, 0, 16, 2); R(x, '#6f5f34', 0, 15, 16, 1); R(x, '#6f5f34', 0, 7, 16, 1); R(x, '#6f5f34', 6, 9, 4, 1); R(x, '#6f5f34', 6, 9, 1, 4); R(x, '#6f5f34', 9, 9, 1, 4); R(x, '#f2c14e', 7, 11, 2, 1); }) }; }
Object.assign(DKINDS.mine, { d: 'A cavern country of ore, rubble and stone', cd: 0 }); Object.assign(DKINDS.vault, { d: 'Levers, blades and a gate that will not wait', cd: 0 });
Object.assign(DKINDS.maze, { d: 'Keys, ambushes and three cold braziers', cd: 0 }); Object.assign(DKINDS.temple, { d: 'Stones, statues and a long hall of blades', cd: 0 });
MOBS.lodemaw = { n: 'The Lodemaw', hp: 340, dmg: 2, spd: 20, ai: 'boss', xp: 280, sh: 3, col: '#e58b3a', minion: 'husk', drops: [['glow', 200, 300, 1]] };
SPR.lodemaw = mk(BOSS, { P: 'o', V: 'N', y: 'f' }); BOSSES.lodemaw = ['slam', 'burst', 'charge', 'summon'];
NODES.rubble = { n: 'Rubble', hp: 14, tier: 1, xp: 3, drops: [['stone', 2, 3, 1], ['coal', 1, 1, .3]] }; MAT.rubble = 's'; SPR.rubble = mk(ROCK, { W: 's', q: 'S', Q: 'S' });
const SWCOL = { red: '#e0584e', blue: '#5aa9e6' };
SPR.swl = { red: tintSpr(SPR.lever, SWCOL.red), blue: tintSpr(SPR.lever, SWCOL.blue) }; SPR.gateC = { red: tintSpr(SPR.gate, SWCOL.red), blue: tintSpr(SPR.gate, SWCOL.blue), seal: tintSpr(SPR.gate, '#f2c14e'), timer: tintSpr(SPR.gate, '#8fd06a'), beacon: tintSpr(SPR.gate, '#e58b3a'), lode: tintSpr(SPR.gate, '#e0584e') }; SPR.swl.timer = tintSpr(SPR.lever, '#8fd06a'); SPR.resd = { mine: tintSpr(SPR.folk.marrow, '#8a5a3c', .35), vault: tintSpr(SPR.folk.quill, '#4fb3bf', .35), maze: tintSpr(SPR.folk.ashby, '#6f4a9c', .35), temple: tintSpr(SPR.folk.bell, '#f2c14e', .35) }; 
Object.assign(PSPR, { seal: e => SPR.shard[e.lit ? 1 : 0], sw: e => SPR.swl[e.col], fire: () => SPR.brazier, beacon: () => SPR.brazier, timer: () => SPR.swl.timer, res: e => SPR.resd[e.realm] });
const PLABEL = { lever: 'RESET', statue: 'LOOK', shard: 'TAKE', sun: 'THE BURIED SUN', seal: 'BREAK THE SEAL', sw: 'PULL', fire: 'REST', beacon: 'LIGHT', timer: 'PULL AND RUN', res: 'TALK' };
const PSTRIKE = { seal: e => strikeSeal(e), sw: e => toggleSw(e.col, e), fire: e => restFire(e), beacon: e => lightBeacon(e), timer: e => pullTimer(e), res: e => resTalk(e) };
const rs = kind => G.stats['rs2_' + kind] = G.stats['rs2_' + kind] || { seal: {}, open: {}, chest: {}, sw: {}, seen: {}, bc: {}, dug: {}, hint: {}, ls: {}, dugT: [], torch: [], pz: {}, gl: {} };
const boonBonus = stat => { let v = 0; for (const k in REALM) if (REALM[k].boon[0] === stat && st('dk_' + k)) v += REALM[k].boon[1]; for (const k in REALM) if (REALM[k].who.stat === stat) v += st('rl_' + k) * REALM[k].who.per; return v; };
const sealsOf = S => Object.keys(S.seal).length;
function genRealm(m, kind) { const r0 = Math.random; let h = 0; for (const c of kind) h = h * 31 + c.charCodeAt(0); Math.random = mulberry(G.seed + h); try { if (kind === 'mine') buildDeep(m, rs(kind)); else if (kind === 'temple') buildTemple(m, rs(kind)); else buildRealm(m, kind, REALM[kind], rs(kind)); } finally { Math.random = r0; } }
function buildRealm(m, kind, T, S) {
  const GW = 7, GH = 7, CW = 13, CH = 11, R = [], Ds = [], used = new Set([3, 10, 17, 24]), key = (x, y) => y * GW + x, tier = m.tier, W = m.w;
  Object.assign(m, { realm: kind, dark: T.dark, tint: null, ts: RT[kind], plate: new Uint8Array(W * m.h), zone: new Uint8Array(W * m.h), need: 1, rooms: R, doors: Ds, pool: T.mobs.concat([pick(POOL[tier])]), seeded: [], keys: 0, wingOf: {} });
  if (!G.umined || G.umined.day !== G.day) G.umined = { day: G.day, s: {} };
  const ores = orePool().concat(['v_' + T.res, 'v_' + T.res]);
  const room = (x, y, role, w, h) => { w = w || rint(7, 11); h = h || rint(5, 9); const r = { i: R.length, cx: x, cy: y, role, w, h, x: 1 + x * CW + ((CW - 1 - w) >> 1), y: 1 + y * CH + ((CH - 1 - h) >> 1), mx: 1 + x * CW + 6, my: 1 + y * CH + 5, doors: [], st: 0 }; if (T.cave && 'way plain fight mini key treasure lever'.includes(role)) ellipseRoom(m, r.mx, r.my, Math.min(5, (w >> 1) + 1), Math.min(4, (h >> 1) + 1)); else dcarve(m, r.x, r.y, w, h); R.push(r); used.add(key(x, y)); return r; };
  const link = (a, b) => { const D = { id: Ds.length, a, b, gates: [] }; if (a.cy === b.cy) { dcarve(m, Math.min(a.mx, b.mx), a.my, Math.abs(a.mx - b.mx) + 1, 2); const dx = Math.max(a.cx, b.cx) * CW; D.t = [[dx, a.my], [dx, a.my + 1]]; } else { dcarve(m, a.mx, Math.min(a.my, b.my), 2, Math.abs(a.my - b.my) + 1); const dy = Math.max(a.cy, b.cy) * CH; D.t = [[a.mx, dy], [a.mx + 1, dy]]; } a.doors.push(D); b.doors.push(D); Ds.push(D); return D; };
  const sized = (x, y, role) => role === 'blocks' || role === 'seal' ? room(x, y, role, 9, 7) : role === 'trap' || role === 'watch' || role === 'set' ? room(x, y, role, 11, 9) : room(x, y, role);
  const free = r => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [r.cx + d[0], r.cy + d[1]]).filter(c => c[0] >= 0 && c[1] >= 0 && c[0] < GW && c[1] < GH && !used.has(key(c[0], c[1])));
  const side = (from, role) => { for (const a of from) { const n = free(a); if (n.length) { const c = pick(n), r = sized(c[0], c[1], role); r.sd = link(a, r); return r; } } return null; };
  const shut = m.shut = (Dr, lock) => { const pt = Math.floor(G.p.y / TS) * W + Math.floor(G.p.x / TS); for (const [x, y] of Dr.t) if (!m.occ[y * W + x] && (lock !== 'sw' || G.map !== m || y * W + x !== pt)) Dr.gates.push(put(m, { t: 'gate', lock, door: Dr, col: lock === 'sw' ? Dr.sw : SPR.gateC[lock] ? lock : null }, x, y)); };
  const mobs = (r, n, ex) => { for (let i = 0; i < n; i++) { const q = dpick(m, r.x + 1, r.y + 1, r.x + r.w - 2, r.y + r.h - 2, r.mx, r.my, 1.5); if (q) dmob(m, pick(m.pool), q[0], q[1], 1, ex).room = r.i; } };
  const chest = (r, src, n, x, y) => { x = x === undefined ? r.mx : x; y = y === undefined ? r.my : y; if (!dfree(m, x, y)) return; const cid = r.i * 4 + n; put(m, { t: 'chest', tier, src, open: !!S.chest[cid], cid }, x, y); };
  const nodes = (r, n, gild) => { for (let i = 0; i < n; i++) { const q = dpick(m, r.x, r.y, r.x + r.w - 1, r.y + r.h - 1, r.mx, r.my, 2); if (!q) continue; const k = pick(ores), id = kind + ':' + (q[1] * W + q[0]), g = Math.random() < gild; if (!G.umined.s[id]) m.seeded.push([id, put(m, { t: 'node', k, hp: NODES[k].hp * (g ? 2 : 1), hit: 0, gild: g }, q[0], q[1])]); } };
  const lever = (r, col) => { const x = dfree(m, r.mx, r.my) ? r.mx : r.mx - 1; put(m, { t: 'pillar', kind: 'sw', col }, x, r.my); };
  // hub, antechamber, boss hall
  const hub = room(3, 3, 'hub', 11, 9), ante = room(3, 2, 'ante', 9, 5), hall = room(3, 1, 'boss', 11, 9), top = room(3, 0, 'boss2', 11, 7); m.hub = hub;
  const sealD = link(hub, ante); sealD.lock = 'seal'; link(ante, hall); dcarve(m, hall.x, top.y + 3, 11, hall.y - top.y);
  // three wings
  [['s', [3, 4], c => c[1] >= 4 && c[0] >= 1 && c[0] <= 5], ['w', [2, 3], c => c[0] <= 2], ['e', [4, 3], c => c[0] >= 4]].forEach(([dir, start, ok], wi) => {
    const type = T.wings[wi], done = !!S.seal[dir]; let path = [start];
    for (let t = 0; t < 200; t++) { const p = [start]; while (p.length < 5) { const [x, y] = p[p.length - 1], n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [x + d[0], y + d[1]]).filter(c => c[0] >= 0 && c[1] >= 0 && c[0] < GW && c[1] < GH && ok(c) && !used.has(key(c[0], c[1])) && !p.some(q => q[0] === c[0] && q[1] === c[1])); if (!n.length) break; p.push(pick(n)); } if (p.length > path.length) path = p; if (path.length >= 5) break; }
    const roles = ['way'].concat(WING[type].slice(0, path.length - 2), ['seal']), rr = path.map((c, i) => sized(c[0], c[1], roles[i])), dd = rr.map((r, i) => link(i ? rr[i - 1] : hub, r));
    for (const r of rr) { r.wing = dir; r.type = type; if (done && r.role === 'fight') r.st = 2; } m.wingOf[dir] = { type, rooms: rr, seal: rr[rr.length - 1] };
    const last = dd[dd.length - 1], mid = rr.slice(1, -1); last.wing = dir;
    if (type === 'lode') { last.lock = 'lode'; last.lodeN = []; for (const r of mid) r.ld = last; }
    if (type === 'beacons') { last.lock = 'beacon'; last.bcR = mid; for (const r of mid) r.beacon = 1; }
    if (type === 'timed') { const D = dd[2] || last; D.lock = 'timer'; const l = side([rr[1]], 'lever') || rr[0]; l.tl = D; l.wing = dir; }
    if (type === 'watchers') { last.lock = 'key'; }
    if (type === 'keys') { last.lock = 'key'; const k = side(rr.slice(0, 3), 'key'); (k || rr[0]).keyRoom = 1; if (k) k.wing = dir; }
    if (type === 'rubble') for (const D of [dd[1], dd[3]]) if (D) D.rub = 1;
    if (type === 'switch') { const a = dd[2] || last, b = last; a.sw = 'red'; if (b !== a) b.sw = 'blue'; const l1 = side([rr[0], rr[1]], 'lever') || rr[0]; l1.lv = 'red'; if (b !== a) { const l2 = side([rr[2], rr[3] || rr[2]], 'lever') || rr[2]; l2.lv = 'blue'; } const tr = side([rr[1], rr[0]], 'treasure'); if (tr) { tr.sd.sw = 'red'; tr.sd.inv = 1; tr.wing = dir; } }
    rr.forEach((r, i) => { if (r.role === 'blocks') r.pd = dd[i + 1]; });
    const tz = side(shuffle(rr.slice(0, 4)), 'treasure'); if (tz) tz.wing = dir;
  });
  const setR = side(shuffle(R.filter(r => r.wing && r.role !== 'seal' && r.role !== 'treasure' && r.role !== 'key' && r.role !== 'lever')), 'set'); m.setR = setR;
  // fill the rooms
  for (const r of R) {
    const corners = [[r.x, r.y], [r.x + r.w - 1, r.y], [r.x, r.y + r.h - 1], [r.x + r.w - 1, r.y + r.h - 1]]; if (r.role !== 'blocks' && r.role !== 'trap') for (const [x, y] of corners) torch(m, x, y);
    const done = r.wing && S.seal[r.wing];
    if (r.role === 'hub') { put(m, { t: 'portal', tier: 4, exit: true }, r.x + 1, r.y); put(m, { t: 'pillar', kind: 'fire', lit: true }, r.mx - 3, r.my - 2); put(m, { t: 'pillar', kind: 'res', realm: kind }, r.mx + 3, r.my - 2); m.spawn = { x: r.mx * TS + 8, y: (r.my + 1) * TS + 10 }; }
    else if (r.role === 'way' || r.role === 'plain') { mobs(r, 1 + tier); nodes(r, T.cave ? 5 : 2, .2); }
    else if (r.role === 'trap') { for (const yy of [r.y + 1, r.y + r.h - 2, r.y + 3]) m.ents.push({ t: 'saw', x: (r.x + 1 + (yy % 3) * 2) * TS + 8, y: yy * TS + 8, vx: (yy === r.y + 1 ? 1 : -1) * (55 + tier * 8), vy: 0 }); for (let x = r.x + 1; x < r.x + r.w - 1; x += 3) if (x !== r.mx && x !== r.mx + 1 && dfree(m, x, r.y)) put(m, { t: 'turret', dx: 0, dy: 1, cd: (x % 2) * .8 }, x, r.y); chest(r, 'room', 0, r.x + r.w - 1, r.y + r.h - 1); }
    else if (r.role === 'blocks') {
      const z = r.i + 1, open = r.pd && S.open[r.pd.id]; for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) m.zone[j * W + i] = z;
      for (const [bx, by, px, py] of [[2, 2, 3, 3], [7, 2, 7, 5], [2, 5, 4, 1]].slice(0, Math.min(3, 1 + tier))) { m.plate[(r.y + py) * W + r.x + px] = z; put(m, { t: 'block', zone: z, hx: r.x + bx, hy: r.y + by }, r.x + (open ? px : bx), r.y + (open ? py : by)); }
      put(m, { t: 'pillar', kind: 'lever', zone: z }, r.x, r.y); if (open) r.st = 2; else if (r.pd) shut(r.pd, 'plate');
    } else if (r.role === 'mini') { if (!done) { const q = dmob(m, pick(m.pool), r.mx, r.my, 1, {}); q.elite = true; q.hp *= 6; q.mhp = q.hp; q.room = r.i; } chest(r, 'room', 0, r.x + 1, r.y + r.h - 2); nodes(r, 2, .5); }
    else if (r.role === 'key') { mobs(r, 2 + tier); }
    else if (r.role === 'lever') { mobs(r, 1 + tier); }
    else if (r.role === 'treasure') { chest(r, 'room', 0); chest(r, 'room', 1, r.mx + 2, r.my); nodes(r, 4, 1); }
    else if (r.role === 'seal') { put(m, { t: 'pillar', kind: 'seal', dir: r.wing, room: r.i, lit: !done }, r.mx, r.my); if (!done) { mobs(r, 3, { wasHit: false }); const q = dmob(m, pick(m.pool), r.mx + 2, r.my + 1, 1, {}); q.elite = true; q.hp *= 6; q.mhp = q.hp; q.room = r.i; } else wayPair(m, r.wing); chest(r, 'room', 0, r.x, r.y + r.h - 1); }
    else if (r.role === 'boss') { if (!S.boss) bossRoom(m, T.boss, r.mx, r.my - 2, r.mx, r.my + 2); else if (!st('dk_' + kind)) put(m, { t: 'chest', tier, src: 'special', final: true, open: false }, r.mx, r.my + 2); }
    else if (r.role === 'watch') { // statues look along rows and columns; the key is buried where the gazes cross
      const sx = r.x + 2 + rint(0, 6), sy = r.y + 2 + rint(0, 4), P = (x, y, dir) => { if (dfree(m, x, y)) put(m, { t: 'pillar', kind: 'statue', dir }, x, y); };
      P(r.x, sy, [1, 0]); P(sx, r.y, [0, 1]); P(sx, r.y + r.h - 1, [0, -1]); P(r.x + r.w - 1, sy > r.my ? r.y + 1 : r.y + r.h - 2, [-1, 0]); P(sx > r.mx ? r.x + 2 : r.x + r.w - 3, r.y, [0, 1]);
      if (!S.dug[r.i] && dfree(m, sx, sy)) put(m, { t: 'node', k: 'secret', hp: 3, hit: 0, onDig: e => { S.dug[r.i] = 1; m.keys++; sfx('level'); float(e.x, e.y - 22, 'A KEY, BURIED', '#f2c14e'); burst(e.x, e.y - 6, ['#f2c14e', '#ffe9a6'], 14, 60); } }, sx, sy); mobs(r, tier);
    } else if (r.role === 'set') setPiece(m, r, kind, S, tier, chest);
    if (r.ld && !S.open[r.ld.id]) { const q = dpick(m, r.mx - 2, r.my - 2, r.mx + 2, r.my + 2); if (q) r.ld.lodeN.push(put(m, { t: 'node', k: 'lodestone', hp: NODES.lodestone.hp * tier, hit: 0 }, q[0], q[1])); }
    if (r.beacon) { const q = dpick(m, r.mx - 2, r.my - 2, r.mx + 2, r.my + 2) || [r.mx, r.my]; put(m, { t: 'pillar', kind: 'beacon', room: r.i, lit: !!S.bc[r.i] }, q[0], q[1]); }
    if (r.tl) { const x = dfree(m, r.mx, r.my) ? r.mx : r.mx - 1; put(m, { t: 'pillar', kind: 'timer', door: r.tl }, x, r.my); }
    if (r.keyRoom) chest(r, 'key', 2, r.mx + (r.role === 'key' ? 0 : -2), r.my - (r.role === 'key' ? 0 : 1));
    if (r.lv) lever(r, r.lv);
  }
  // doors
  for (const D of Ds) {
    if (D.lock === 'key' && !S.open[D.id]) shut(D, 'key'); else if (D.lock === 'seal' && sealsOf(S) < 3) shut(D, 'seal'); else if (SPR.gateC[D.lock] && D.lock !== 'seal' && !S.open[D.id]) shut(D, D.lock);
    else if (D.rub && !S.open[D.id]) D.rubN = D.t.map(([x, y]) => put(m, { t: 'node', k: 'rubble', hp: NODES.rubble.hp * tier, hit: 0 }, x, y));
    else if (D.sw && (D.inv ? S.sw[D.sw] : !S.sw[D.sw])) shut(D, 'sw');
  }
  let kc = Object.keys(S.dug).length; for (const e of m.ents) if (e.t === 'chest' && e.src === 'key' && e.open) kc++; for (const D of Ds) if (D.lock === 'key' && S.open[D.id]) kc--; m.keys = Math.max(0, kc);
  m.chk = 0; m.rt = 0; m.tick = (m, dt) => { graphTick(m, dt); for (const e of m.ents) if (e.orb) { e.oa += dt * e.os; e.x = e.ocx + Math.cos(e.oa) * e.orb; e.y = e.ocy + Math.sin(e.oa) * e.orb * .8; } realmTick(m, dt); };
}
function wayPair(m, dir) { // a waystone in the seal room and its twin in the hub
  const h = m.hub, r = m.wingOf[dir].seal, hp = { s: [h.mx + 3, h.y + h.h - 1, -1], w: [h.x, h.my - 2, 1], e: [h.x + h.w - 1, h.my - 2, 1] }[dir], sp = [r.mx + 2, r.my - 1, 1];
  const mkW = (a, b) => { if (!m.occ[a[1] * m.w + a[0]]) put(m, { t: 'portal', tier: 4, down: true, warp: { x: b[0] * TS + 8, y: (b[1] + b[2]) * TS + 8 }, wn: a === hp ? WING_N[m.wingOf[dir].type] : 'the hub' }, a[0], a[1]); }; mkW(hp, sp); mkW(sp, hp);
}
function useWarp(e) { const p = G.p; burst(p.x, p.y - 6, ['#9be3e8', '#ffffff'], 16, 70); p.x = e.warp.x; p.y = e.warp.y; p.vx = p.vy = 0; p.inv = Math.max(p.inv, .5); G.petS = {}; sfx('kindle'); burst(p.x, p.y - 6, ['#9be3e8', '#ffffff'], 16, 70); }
function strikeSeal(e) {
  const m = G.map, S = rs(m.realm); if (S.seal[e.dir]) return;
  if (m.ents.some(o => o.t === 'mob' && !o.dead && o.room === e.room)) { float(e.x, e.y - 24, 'ITS GUARDS STILL STAND', '#e0584e'); sfx('nope'); return; }
  S.seal[e.dir] = 1; e.lit = false; const n = sealsOf(S); banner('SEAL BROKEN ' + n + '/3', n >= 3 ? 'The way to the heart of this place is open' : 'A waystone wakes. It leads back to the hub'); sfx('level'); G.shake = .5; gainXP(50 * m.tier); dropItem(m, 'glow', 60 * m.tier, e.x, e.y + 8); burst(e.x, e.y - 8, ['#f2c14e', '#ffe9a6', '#ffffff'], 30, 100);
  wayPair(m, e.dir); for (const r of m.wingOf[e.dir].rooms) if (r.role === 'fight') { r.st = 2; for (const D of r.doors) openDoor(m, D, 'fight'); } bump('seals'); save();
}
function toggleSw(col, e) {
  const m = G.map, S = rs(m.realm); S.sw[col] = !S.sw[col]; sfx('tick'); note(S.sw[col] ? 5 : 2); float(e.x, e.y - 20, col.toUpperCase() + ' GATES ' + (S.sw[col] ? 'OPEN' : 'SHUT'), SWCOL[col]); G.shake = .15;
  for (const D of m.doors) if (D.sw === col) { if (D.inv ? S.sw[col] : !S.sw[col]) m.shut(D, 'sw'); else openDoor(m, D, 'sw'); }
}
function restFire(e) { const p = G.p; if (e.used) { float(e.x, e.y - 22, 'EMBERS. COME BACK LATER', '#9aa0a8'); return; } e.used = 1; e.lit = false; p.hp = maxHP(); sfx('level'); float(e.x, e.y - 22, 'RESTED', '#f2c14e'); burst(e.x, e.y - 10, ['#f2c14e', '#e58b3a'], 20, 70); }
function realmTick(m, dt) {
  m.rt -= dt; if (m.rt > 0) return; m.rt = .3; const S = rs(m.realm), p = G.p, tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
  for (const r of m.rooms) { if (!S.seen[r.i] && Math.abs(tx - r.mx) <= 6 && Math.abs(ty - r.my) <= 5) { S.seen[r.i] = 1; if (r.role === 'way' && !S.seal[r.wing]) { float(p.x, p.y - 30, WING_N[r.type].toUpperCase(), '#9be3e8'); if (!S.hint[r.type]) { S.hint[r.type] = 1; say(WING_HINT[r.type]); } } } if (r.role === 'blocks' && r.st === 2 && r.pd) S.open[r.pd.id] = 1; }
  for (const D of m.doors) { if (S.open[D.id]) continue; if (D.lock === 'key' && !D.gates.some(g => g.lock === 'key' && !g.dead)) S.open[D.id] = 1; else if (D.rubN && D.rubN.every(n => n.dead)) S.open[D.id] = 1; else if (D.lock === 'lode' && D.lodeN.length && D.lodeN.every(n => n.dead)) { S.open[D.id] = 1; openDoor(m, D, 'lode'); float(p.x, p.y - 30, 'THE LAST DOOR OPENS', '#f2c14e'); } else if (D.lock === 'beacon' && D.bcR.every(r => S.bc[r.i])) { S.open[D.id] = 1; openDoor(m, D, 'beacon'); float(p.x, p.y - 30, 'THE LAST DOOR OPENS', '#f2c14e'); } else if (D.lock === 'timer' && D.tt) { const left = D.tt - G.time; if (S.seen[D.b.i] && Math.abs(tx - D.b.mx) <= 6 && Math.abs(ty - D.b.my) <= 5) { S.open[D.id] = 1; D.tt = 0; $('boss').style.display = 'none'; float(p.x, p.y - 30, 'THROUGH. IT STAYS OPEN NOW', '#8fd06a'); sfx('level'); } else if (left <= 0) { D.tt = 0; m.shut(D, 'timer'); $('boss').style.display = 'none'; sfx('nope'); float(p.x, p.y - 30, 'THE GATE SHUTS', '#e0584e'); } else { $('boss').style.display = 'block'; $('bossn').textContent = 'The gate is closing'; $('bossf').style.width = left / D.t0 * 100 + '%'; } } else if (D.lock === 'seal' && sealsOf(S) >= 3 && D.gates.length) { openDoor(m, D, 'seal'); } }
  for (const e of m.ents) if (e.t === 'chest' && e.cid !== undefined && e.open) S.chest[e.cid] = 1;
  if (m.boss && m.boss.dead && !S.boss) S.boss = 1;
  setTick(m, S, tx, ty);
  if (!m.told && sealsOf(S) < 3) { m.told = 1; say(['Three seals hold the inner door. One lies at the end of each wing.']); }
}
function miniRooms(c) {
  const m = G.map, S = m.realm ? rs(m.realm).seen : null, k = Math.min(56 / m.w, 56 / m.h), p = G.p;
  if (m.dig) { c.fillStyle = '#8f6b4c'; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.tiles[y * m.w + x] === T_FLOOR) c.fillRect(x * k, y * k, 1, 1); }
  for (const D of m.doors || []) if (!S || (S[D.a.i] && S[D.b.i])) { c.fillStyle = '#4a3d5c'; c.fillRect(Math.min(D.a.mx, D.b.mx) * k, Math.min(D.a.my, D.b.my) * k, Math.abs(D.a.mx - D.b.mx) * k + 1, Math.abs(D.a.my - D.b.my) * k + 1); }
  for (const r of m.rooms) { if (S && !S[r.i]) continue; c.fillStyle = r.role === 'hub' ? '#f2c14e' : r.role === 'seal' ? (m.realm && rs(m.realm).seal[r.wing] ? '#4fb3bf' : '#e79ac0') : r.role.startsWith('boss') ? '#e0584e' : '#8a7aa8'; c.fillRect(Math.round(r.x * k), Math.round(r.y * k), Math.max(2, Math.round(r.w * k)), Math.max(2, Math.round(r.h * k))); }
  c.fillStyle = '#ffffff'; c.fillRect(Math.round(p.x / TS * k) - 1, Math.round(p.y / TS * k) - 1, 2, 2);
}
WING_N.slide = 'the far hall';
for (const k in REALM) { DSIZE[k] = [93, 79]; GEN[k] = m => genRealm(m, k); }
FEATS.push(['seal1', 'Sealbreaker', 'Break a seal in any realm', () => [st('seals'), 1], 100], ['seal12', 'Nothing Stays Shut', 'Break all twelve seals', () => [st('seals'), 12], 1500]);

// ---------- wing rules: beacons, the timed gate ----------
function lightBeacon(e) { const m = G.map, S = rs(m.realm); if (e.lit) return; if (m.ents.some(o => o.t === 'mob' && !o.dead && o.room === e.room)) { float(e.x, e.y - 24, 'NOT WHILE THEY ARE WATCHING', '#e0584e'); sfx('nope'); return; } e.lit = true; S.bc[e.room] = 1; sfx('kindle'); note(Object.keys(S.bc).length); burst(e.x, e.y - 10, ['#f2c14e', '#e58b3a'], 16, 60); float(e.x, e.y - 24, 'LIT', '#f2c14e'); }
function pullTimer(e) { const m = G.map, D = e.door, S = rs(m.realm); if (S.open[D.id] || D.tt) return; D.t0 = 9; D.tt = G.time + D.t0; openDoor(m, D, 'timer'); G.shake = .2; float(e.x, e.y - 22, 'RUN', '#8fd06a'); }
// ---------- residents ----------
function resTalk(e) {
  const k = e.realm, T = REALM[k], w = T.who, lv = st('rl_' + k), cost = [6, 12, 20][lv], S = rs(k);
  if (!S.met) { S.met = 1; say(w.say.map(l => w.n + ': ' + l)); float(e.x, e.y - 24, w.n.toUpperCase(), '#9be3e8'); return; }
  if (lv >= 3) { say(w.n + ': That is the best I can make. Mind how you go.'); return; }
  if (count(T.res) < cost) { float(e.x, e.y - 24, w.relic.toUpperCase() + ' ' + ROMAN[lv + 1] + ': ' + count(T.res) + '/' + cost + ' ' + ITEMS[T.res].n.toUpperCase() + 'S', '#f2c14e'); sfx('nope'); return; }
  G.inv[T.res] -= cost; bump('rl_' + k); banner(w.relic.toUpperCase() + ' ' + ROMAN[lv + 1], w.d); sfx('level'); burst(e.x, e.y - 8, ['#f2c14e', '#ffe9a6'], 20, 70); UI.dirty = true;
}
// ---------- one set piece per realm ----------
function setPiece(m, r, kind, S, tier, chest) {
  const W = m.w, done = S.set; r.sp = kind;
  if (kind === 'mine') { // the Mother Lode: a great vein in a ring of gilded ore, with two keepers. It regrows overnight.
    const id = 'mine:ml'; if (!G.umined.s[id]) m.seeded.push([id, put(m, { t: 'node', k: 'motherlode', hp: NODES.motherlode.hp * tier, hit: 0 }, r.mx, r.my)]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, x = Math.round(r.mx + Math.cos(a) * 3.6), y = Math.round(r.my + Math.sin(a) * 2.8), nid = 'mine:' + (y * W + x); if (dfree(m, x, y) && x !== r.mx && x !== r.mx + 1 && !G.umined.s[nid]) m.seeded.push([nid, put(m, { t: 'node', k: i % 2 ? 'goldrock' : 'v_deepgem', hp: 24, hit: 0, gild: true }, x, y)]); }
    for (const dx of [-3, 3]) { const q = dmob(m, 'orebiter', r.mx + dx, r.my + 2, 1, {}); q.elite = true; q.hp *= 6; q.mhp = q.hp; q.room = r.i; }
  } else if (kind === 'vault') { // the Orrery: a chest inside two rings of saws turning opposite ways
    chest(r, 'special', 3); for (let i = 0; i < 3; i++) m.ents.push({ t: 'saw', x: 0, y: 0, vx: 0, vy: 0, orb: 34, oa: i * 2.094, os: 1.5, ocx: r.mx * TS + 8, ocy: r.my * TS + 8 }); for (let i = 0; i < 4; i++) m.ents.push({ t: 'saw', x: 0, y: 0, vx: 0, vy: 0, orb: 62, oa: i * 1.571, os: -1.05, ocx: r.mx * TS + 8, ocy: r.my * TS + 8 });
  } else if (kind === 'maze') { r.wave = done ? 9 : 0; if (done) chest(r, 'special', 3); // the Throne Room: three waves behind locked doors
  } else if (kind === 'temple') { // the Great Slide: a large stone room; solving it raises a chest
    const z = r.i + 1, L = TEMPLE[4]; for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) { const ch = L[y][x], tx = r.x + 1 + x, ty = r.y + 1 + y, i = ty * W + tx; m.zone[i] = z; if (ch === '#') put(m, { t: 'pillar', kind: 'menhir' }, tx, ty); else if (ch === 'P') { m.plate[i] = z; if (done) put(m, { t: 'block', zone: z, hx: tx, hy: ty }, tx, ty); } else if (ch === 'B' && !done) put(m, { t: 'block', zone: z, hx: tx, hy: ty }, tx, ty); }
    put(m, { t: 'pillar', kind: 'lever', zone: z }, r.x, r.y); if (done) { r.st = 2; chest(r, 'special', 3, r.x + r.w - 1, r.y); }
  }
}
function setTick(m, S, tx, ty) {
  const r = m.setR; if (!r || S.set) return; const inside = tx > r.x && tx < r.x + r.w - 1 && ty > r.y && ty < r.y + r.h - 1, p = G.p, tier = m.tier;
  const reward = (x, y) => { S.set = 1; put(m, { t: 'chest', tier, src: 'special', open: false, cid: r.i * 4 + 3 }, x, y); banner({ maze: 'THE THRONE ROOM', temple: 'THE GREAT SLIDE', vault: 'THE ORRERY', mine: 'THE MOTHER LODE' }[r.sp], 'A chest rises'); sfx('level'); G.shake = .4; bump('sets'); };
  if (r.sp === 'maze') {
    const alive = m.ents.some(e => e.t === 'mob' && !e.dead && e.room === r.i);
    if (r.wave === 0 && inside) { for (const D of r.doors) m.shut(D, 'fight'); r.wave = 1; float(p.x, p.y - 30, 'THE THRONE ROOM', '#e0584e'); G.shake = .3; sfx('nope'); }
    else if (r.wave > 0 && r.wave < 9 && !alive) { if (r.wave > 3) { r.wave = 9; for (const D of r.doors) openDoor(m, D, 'fight'); reward(r.mx, r.my); return; } for (let i = 0; i < 2 + r.wave + tier; i++) { const q = dpick(m, r.x + 1, r.y + 1, r.x + r.w - 2, r.y + r.h - 2, tx, ty, 2.5); if (q) { const e = dmob(m, pick(m.pool), q[0], q[1], 1, { wasHit: true }); e.room = r.i; if (r.wave === 3 && i < 2) { e.elite = true; e.hp *= 6; e.mhp = e.hp; } burst(e.x, e.y - 4, ['#6f4a9c', '#3a2548'], 10, 50); } } float(p.x, p.y - 30, 'WAVE ' + r.wave + '/3', '#e0584e'); r.wave++; }
  } else if (r.sp === 'temple') { if (platesDone(m, r.i + 1)) { r.st = 2; reward(r.x + r.w - 1, r.y); } }
  else if (r.sp === 'vault') { const c = m.ents.find(e => e.t === 'chest' && e.cid === r.i * 4 + 3); if (c && c.open) { S.set = 1; bump('sets'); } }
  else if (r.sp === 'mine') { const n = m.ents.find(e => e.k === 'motherlode'); if (!n || n.dead) { S.set = 1; bump('sets'); } }
}
{ const cut = ['pit5', 'pit10', 'well5', 'well15']; for (let i = FEATS.length - 1; i >= 0; i--) if (cut.includes(FEATS[i][0])) FEATS.splice(i, 1); SPECIALS.splice(SPECIALS.indexOf('arena'), 1); }
FEATS.push(['res1', 'Regular', 'Have a realm resident make you something', () => [st('rl_mine') + st('rl_vault') + st('rl_maze') + st('rl_temple'), 1], 150], ['res12', 'Patron', 'Finish all four residents\' work', () => [st('rl_mine') + st('rl_vault') + st('rl_maze') + st('rl_temple'), 12], 2000], ['sets', 'Sightseer', 'Finish the set piece in every realm', () => [st('sets'), 4], 1000]);
