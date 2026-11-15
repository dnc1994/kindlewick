// The living map: terrain art, wonders, the kindle reveal, critters, eyes in the Gloom.
const WONDERS = {
  elder: { n: 'The Elderbough', lore: 'The oldest tree in the world, asleep since the Gloom came.', cost: { wood: 60, fiber: 30, berry: 20 }, bless: 'The land regrows 50% faster, and butterflies return everywhere.' },
  spire: { n: 'The Frostspire', lore: 'A lighthouse locked in ice. Its lamp has been dark for an age.', cost: { coal: 40, glass: 8, crystal: 8 }, bless: 'Your light reaches much further, nights are gentler, and an aurora returns to the sky.' },
  colossus: { n: 'The Sand Colossus', lore: 'A stone giant buried to the chin. It hums when you come close.', cost: { sand: 60, fruit: 15, goldbar: 8 }, bless: '+25% Glow from everything.' },
  forge: { n: 'The Caldera Forge', lore: 'A cold volcano with an anvil at its heart.', cost: { ironbar: 20, obsidian: 12, cinder: 6 }, bless: 'Workshops are 50% faster, and lava cools so you can walk across it.' },
  lily: { n: 'Mother Lily', lore: 'A bud the size of a house, waiting for a reason to open.', cost: { glowcap: 25, fiber: 50, slime: 6 }, bless: 'Gardens grow twice as fast, and lily pads cover the swamp so you can cross it.' }
};
const WONDER_OF = { pine: 'elder', frost: 'spire', dunes: 'colossus', ember: 'forge', mire: 'lily' };
const walkWater = pl => (pl.biome === 'ember' && st('w_forge')) || (pl.biome === 'mire' && st('w_lily'));
const awake = () => Object.keys(WONDERS).filter(id => st('w_' + id));
const revD = (pl, tx, ty) => Math.hypot(tx + .5 - pl.cx, ty + .5 - pl.cy) / pl.rad;
function hiddenByReveal(e, t) {
  const pl = plotAt(e.tx, e.ty); if (!pl || pl.rev === undefined) return false;
  if (revD(pl, e.tx, e.ty) > pl.rev * 1.1) return true;
  if (!e.sh) { e.sh = 1; e.hitT = t; if (AU.ctx && !AU.mute && Math.random() < .6) AU.tone(420 + pl.rev * 900, .06, 'triangle', .05); }
  return false;
}
// ---------- procedural art ----------
function ell(x, cx, cy, rx, ry, col) { x.fillStyle = col; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + .01)))); x.fillRect(cx - w, cy + j, w * 2 + 1, 1); } }
function blobs(x, list, out, dark, mid, light) { // list of [cx, cy, rx, ry]; merged, shaded from the top-left
  for (const [a, b, c, d] of list) ell(x, a, b, c + 1, d + 1, out);
  for (const [a, b, c, d] of list) ell(x, a, b, c, d, dark);
  for (const [a, b, c, d] of list) ell(x, a - 1, b - 2, Math.max(1, c - 2), Math.max(1, d - 2), mid);
  for (const [a, b, c, d] of list) ell(x, a - Math.round(c * .3), b - Math.round(d * .4), Math.max(1, Math.round(c * .4)), Math.max(1, Math.round(d * .35)), light);
}
const _sh = new WeakMap();
function shade(c) { let f = _sh.get(c); if (f) return f; f = cv(c.width, c.height); const x = f.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3d3059'; x.fillRect(0, 0, c.width, c.height); _sh.set(c, f); return f; }
(function mapArt() {
  const r = mulberry(99), K = '#1a1423';
  GT.ice = [0, 1].map(v => { const c = cv(16, 16), x = c.getContext('2d'); x.fillStyle = '#c4e4f6'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const a = Math.floor(r() * 11), b = Math.floor(r() * 12); x.fillRect(a, b + 2, 1, 1); x.fillRect(a + 1, b + 1, 1, 1); x.fillRect(a + 2, b, 1, 1); } x.fillStyle = '#a9d0ec'; x.fillRect(Math.floor(r() * 10) + 2, Math.floor(r() * 12) + 2, 3, 1); return c; });
  GT.crust = (() => { const c = cv(16, 16), x = c.getContext('2d'); x.fillStyle = '#3a2548'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#4d3560'; x.fillRect(2, 3, 5, 3); x.fillRect(9, 9, 5, 4); x.fillStyle = '#e58b3a'; x.fillRect(7, 1, 1, 4); x.fillRect(4, 8, 4, 1); x.fillRect(8, 5, 1, 4); x.fillRect(12, 6, 3, 1); x.fillRect(2, 13, 1, 2); x.fillStyle = '#f2c14e'; x.fillRect(8, 6, 1, 1); return c; })();
  SPR.tgrass = [0, 1].map(f => { const c = cv(16, 16), x = c.getContext('2d'); for (const [a, b, h] of [[1, 6, 5], [4, 12, 5], [6, 4, 4], [9, 9, 6], [12, 5, 5], [14, 13, 5], [3, 15, 4], [10, 15, 4], [7, 11, 4]]) { x.fillStyle = '#3f7d43'; x.fillRect(a, b - h + 1, 1, h); x.fillStyle = '#4f8f4a'; x.fillRect(a + 1, b - h + 2, 1, h - 1); x.fillStyle = '#a8d672'; x.fillRect(a + (f ? 1 : 0), b - h, 1, 1); } return c; });
  SPR.pad = [0, 1].map(f => { const c = cv(12, 9), x = c.getContext('2d'); ell(x, 6, 4, 5, 4, '#2f6b47'); ell(x, 6, 4, 4, 3, '#4f8f4a'); ell(x, 5, 3, 2, 1, '#7fb860'); x.clearRect(6, 0, 2, 4); if (f) { x.fillStyle = '#e79ac0'; x.fillRect(7, 4, 3, 3); x.fillStyle = '#f7c6de'; x.fillRect(8, 5, 1, 1); } return c; });
  SPR.bridge = (() => { const c = cv(16, 16), x = c.getContext('2d'); x.fillStyle = K; x.fillRect(0, 1, 16, 14); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#c08a56' : '#d9a066'; x.fillRect(i * 4, 2, 3, 12); x.fillStyle = '#8a5a3c'; x.fillRect(i * 4, 12, 3, 2); } x.fillStyle = '#5e3b2e'; x.fillRect(0, 1, 16, 1); x.fillRect(0, 14, 16, 1); return c; })();
  SPR.cloud = (() => { const c = cv(150, 64), x = c.getContext('2d'); for (const [a, b, d, e] of [[60, 34, 56, 22], [100, 28, 40, 18], [34, 30, 30, 16]]) ell(x, a, b, d, e, '#1a1423'); const id = x.getImageData(0, 0, 150, 64); for (let i = 3; i < id.data.length; i += 4) if (id.data[i]) id.data[i] = 30; x.putImageData(id, 0, 0); return c; })();
  // wonders: [asleep, awake]
  const W = {};
  W.elder = [0, 1].map(on => {
    const c = cv(72, 80), x = c.getContext('2d');
    x.fillStyle = K; x.fillRect(29, 46, 14, 32); x.fillRect(24, 72, 24, 7); x.fillStyle = '#8a5a3c'; x.fillRect(30, 46, 12, 31); x.fillRect(25, 73, 22, 5); x.fillStyle = '#5e3b2e'; x.fillRect(37, 46, 5, 31); x.fillRect(40, 73, 7, 5); x.fillRect(33, 56, 2, 6); x.fillStyle = K; x.fillRect(33, 68, 6, 9); x.fillStyle = on ? '#ffe9a6' : '#2a2438'; x.fillRect(34, 69, 4, 8);
    blobs(x, [[36, 28, 24, 19], [16, 36, 13, 11], [56, 36, 13, 11], [25, 15, 14, 10], [47, 14, 13, 10]], K, on ? '#2f6b47' : '#3b2f4a', on ? '#4f8f4a' : '#54456a', on ? '#7fb860' : '#6a5a82');
    if (on) for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = r() * 18, px = Math.round(36 + Math.cos(a) * d * 1.3), py = Math.round(27 + Math.sin(a) * d * .9); x.fillStyle = i % 3 ? '#ffe9a6' : '#e79ac0'; x.fillRect(px, py, 2, 2); x.fillStyle = '#ffffff'; x.fillRect(px, py, 1, 1); }
    return c;
  });
  W.spire = [0, 1].map(on => {
    const c = cv(44, 84), x = c.getContext('2d');
    for (let y = 22; y < 76; y++) { const hw = Math.round(7 + (y - 22) / 54 * 5); x.fillStyle = K; x.fillRect(22 - hw - 1, y, hw * 2 + 2, 1); const band = Math.floor((y - 22) / 9) % 2; x.fillStyle = on ? (band ? '#d0483f' : '#f4ecd8') : (band ? '#7fa6c8' : '#b9d6ec'); x.fillRect(22 - hw, y, hw * 2, 1); x.fillStyle = on ? (band ? '#8c2f3a' : '#cfc6b8') : (band ? '#5f86a8' : '#8fb4d2'); x.fillRect(22 + hw - 4, y, 4, 1); }
    x.fillStyle = K; x.fillRect(12, 10, 20, 13); x.fillRect(10, 20, 24, 3); x.fillStyle = on ? '#ffe9a6' : '#2a2438'; x.fillRect(14, 12, 16, 9); x.fillStyle = on ? '#ffffff' : '#3b2f4a'; x.fillRect(18, 13, 8, 7); x.fillStyle = K; x.fillRect(21, 12, 1, 9);
    for (let i = 0; i < 8; i++) { x.fillStyle = K; x.fillRect(13 + i, 9 - i, 18 - i * 2, 1); x.fillStyle = on ? '#d0483f' : '#5f86a8'; if (i < 7) x.fillRect(14 + i, 9 - i, 16 - i * 2, 1); }
    x.fillStyle = K; x.fillRect(19, 66, 6, 10); x.fillStyle = '#5e3b2e'; x.fillRect(20, 67, 4, 9);
    blobs(x, [[9, 76, 8, 5], [35, 77, 8, 5], [22, 79, 12, 4]], K, '#6b6f7a', '#9aa0a8', '#cfc6b8');
    if (!on) for (const [a, b, h] of [[5, 74, 12], [38, 75, 14], [12, 78, 8], [30, 79, 9]]) for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round((h - i) / h * 3)); x.fillStyle = K; x.fillRect(a - w - 1, b - i, w * 2 + 2, 1); x.fillStyle = i % 3 ? '#9be3e8' : '#ffffff'; x.fillRect(a - w, b - i, w * 2, 1); }
    return c;
  });
  W.colossus = [0, 1].map(on => {
    const c = cv(60, 54), x = c.getContext('2d');
    blobs(x, [[30, 28, 21, 22]], K, '#6b6f7a', '#9aa0a8', '#b9bec6');
    x.fillStyle = '#6b6f7a'; x.fillRect(13, 21, 34, 2); x.fillStyle = '#b9bec6'; x.fillRect(28, 22, 4, 12); x.fillStyle = '#6b6f7a'; x.fillRect(32, 23, 2, 12); x.fillRect(26, 34, 8, 1); x.fillStyle = K; x.fillRect(23, 39, 14, 1);
    if (on) { x.fillStyle = K; x.fillRect(15, 24, 10, 6); x.fillRect(35, 24, 10, 6); x.fillStyle = '#9be3e8'; x.fillRect(16, 25, 8, 4); x.fillRect(36, 25, 8, 4); x.fillStyle = '#ffffff'; x.fillRect(18, 26, 3, 2); x.fillRect(38, 26, 3, 2); x.fillStyle = K; x.fillRect(11, 8, 38, 6); x.fillStyle = '#f2c14e'; x.fillRect(12, 9, 36, 4); x.fillStyle = '#ffe9a6'; x.fillRect(12, 9, 36, 1); for (let i = 0; i < 5; i++) { x.fillStyle = K; x.fillRect(13 + i * 8, 3, 4, 6); x.fillStyle = '#f2c14e'; x.fillRect(14 + i * 8, 4, 2, 5); } x.fillStyle = '#d0483f'; x.fillRect(29, 10, 2, 2); }
    else { x.fillStyle = K; x.fillRect(16, 27, 8, 1); x.fillRect(36, 27, 8, 1); x.fillStyle = '#4f8f4a'; x.fillRect(12, 12, 5, 2); x.fillRect(40, 15, 6, 2); x.fillRect(22, 8, 4, 2); }
    blobs(x, [[30, 49, 28, 5], [10, 47, 9, 4], [50, 47, 9, 4]], K, '#c9ad72', '#e8d5a0', '#f3e6bd');
    return c;
  });
  W.forge = [0, 1].map(on => {
    const c = cv(72, 56), x = c.getContext('2d');
    for (let y = 10; y < 54; y++) { const hw = Math.round(9 + (y - 10) * .58 + Math.sin(y * 1.3) * 1.2); x.fillStyle = K; x.fillRect(36 - hw - 1, y, hw * 2 + 2, 1); x.fillStyle = '#3a2548'; x.fillRect(36 - hw, y, hw * 2, 1); x.fillStyle = '#5b3a6e'; x.fillRect(36 - hw, y, Math.round(hw * .7), 1); x.fillStyle = '#6f4a9c'; if (y % 5 < 2) x.fillRect(36 - hw + 2, y, 3, 1); }
    x.fillStyle = K; x.fillRect(26, 9, 20, 1); ell(x, 36, 11, 9, 3, K); ell(x, 36, 11, 8, 2, on ? '#f2c14e' : '#2a2438');
    if (on) { x.fillStyle = '#e58b3a'; let a = 30, b = 42; for (let y = 13; y < 52; y++) { if (y % 4 === 0) { a -= 1 + (y % 3 ? 1 : 0); b += 1 + (y % 5 ? 1 : 0); } x.fillRect(a, y, 2, 1); x.fillRect(b, y, 2, 1); if (y > 24) x.fillRect(36 + ((y >> 2) % 2), y - 10, 2, 1); } x.fillStyle = '#f2c14e'; x.fillRect(31, 13, 1, 8); x.fillRect(42, 13, 1, 8); }
    x.fillStyle = K; x.fillRect(30, 40, 12, 14); x.fillRect(31, 39, 10, 1); x.fillStyle = on ? '#e58b3a' : '#2a2438'; x.fillRect(31, 41, 10, 13); if (on) { x.fillStyle = '#ffe9a6'; x.fillRect(33, 45, 6, 9); } x.fillStyle = K; x.fillRect(33, 48, 6, 2); x.fillRect(35, 50, 2, 4);
    return c;
  });
  W.lily = [0, 1].map(on => {
    const c = cv(64, 50), x = c.getContext('2d');
    blobs(x, [[32, 41, 29, 7]], K, '#2f6b47', '#4f8f4a', '#7fb860'); x.fillStyle = '#2f6b47'; x.fillRect(31, 36, 2, 10);
    if (on) { const pet = []; for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; pet.push([Math.round(32 + Math.cos(a) * 17), Math.round(27 + Math.sin(a) * 13), 9, 7]); } blobs(x, pet, K, '#b56a94', '#e79ac0', '#f7c6de'); blobs(x, [[22, 30, 9, 7], [42, 30, 9, 7], [32, 33, 10, 7]], K, '#b56a94', '#e79ac0', '#f7c6de'); ell(x, 32, 26, 7, 5, K); ell(x, 32, 26, 6, 4, '#f2c14e'); ell(x, 31, 25, 3, 2, '#ffffff'); }
    else { blobs(x, [[32, 22, 11, 16]], K, '#7a4a6e', '#a8648e', '#c88aae'); x.fillStyle = '#7a4a6e'; x.fillRect(31, 8, 1, 26); x.fillRect(26, 14, 1, 18); x.fillRect(37, 14, 1, 18); blobs(x, [[24, 35, 6, 5], [40, 35, 6, 5]], K, '#2f6b47', '#4f8f4a', '#7fb860'); }
    return c;
  });
  SPR.wonder = W;
})();
// ---------- wonders ----------
function wake(e) {
  const w = WONDERS[e.id]; if (st('w_' + e.id) || !canAfford(w.cost)) { sfx('nope'); return; }
  pay(w.cost); bump('w_' + e.id); bump('wonders'); G.wakeFx = { x: e.x, y: e.y - 24, t: 0 }; G.shake = .7; G.freeze = .12;
  banner(w.n.toUpperCase() + ' AWAKENS', w.bless); say(STORY.wonder[e.id]); relight(); if (e.id === 'elder') joinFolk('juniper', e.x, e.y + 14); sfx('level'); sfx('kindle'); sfx('blaze'); gainXP(120); UI.close();
  burst(e.x, e.y - 24, ['#f2c14e', '#ffe9a6', '#ffffff', '#e79ac0', '#9be3e8'], 90, 180);
}
function travel(id) {
  const p = G.p, e = id === 'hearth' ? { x: 42 * TS + 8, y: 43 * TS + 8 } : G.wond && G.wond[id]; if (!e || G.map !== G.over) return;
  burst(p.x, p.y - 8, ['#9be3e8', '#ffffff'], 24, 90); p.x = e.x; p.y = e.y + 16; p.kx = p.ky = p.vx = p.vy = 0; G.autoTg = null; G.path = null;
  burst(p.x, p.y - 8, ['#9be3e8', '#ffffff', '#f2c14e'], 30, 100); sfx('kindle'); UI.close();
}
const travelHTML = skip => ['hearth'].concat(awake()).filter(id => id !== skip).map(id => `<button data-act="go:${id}" style="margin:0 6px 6px 0">${id === 'hearth' ? 'The Hearth' : WONDERS[id].n}</button>`).join('');
function wonderHTML(e) {
  const w = WONDERS[e.id], on = st('w_' + e.id); let h = `<p class="dim" style="margin:0 0 8px">${w.lore}</p>`;
  if (!on) h += `<div class="row"><img class="ic" style="width:96px;height:auto" src="${urlOf(SPR.wonder[e.id][0])}"><div class="g"><b>Offering</b><br>${costHTML(w.cost)}<br><small>The Gloom will fight to keep it asleep. When it wakes: ${w.bless}</small></div><button data-act="wake" ${canAfford(w.cost) || st('wp_' + e.id) ? '' : 'disabled'}>${st('wp_' + e.id) ? 'Try again' : 'Awaken'}</button></div>`;
  else h += `<p><b style="color:var(--gold)">Awake.</b> ${w.bless}</p><hr><b>Travel to</b><br><div style="margin-top:6px">${travelHTML(e.id)}</div>`;
  return h + `<p class="dim">${awake().length}/5 wonders awake. Awake wonders and the Hearth are linked: use any of them to travel.</p>`;
}
// ---------- per-frame map life ----------
function addCrit(k, x, y, extra) { (G.crit = G.crit || []).push(Object.assign({ k, x, y, ph: rnd(6.28), life: rnd(8, 16), col: pick(['#f4ecd8', '#f2c14e', '#e79ac0', '#9be3e8', '#e58b3a']) }, extra)); }
function tickMap(dt) {
  const p = G.p, m = G.map, t = G.time;
  for (const pl of G.plots) if (pl.rev !== undefined) {
    pl.rev += dt / 1.3; const cx = pl.cx * TS, cy = pl.cy * TS, r = pl.rev * 1.1 * pl.rad * TS;
    for (let i = 0; i < 10; i++) { const a = rnd(6.28), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (plotAt(Math.floor(x / TS), Math.floor(y / TS)) === pl) G.fx.push({ x, y, vx: Math.cos(a) * 20, vy: Math.sin(a) * 20 - 20, life: rnd(.3, .7), col: pick(['#f2c14e', '#ffe9a6', '#ffffff', '#e58b3a']), g: 0, sz: 2 }); }
    if (pl.rev >= 1) delete pl.rev;
  }
  if (G.wakeFx) { const w = G.wakeFx; w.t += dt; for (let i = 0; i < 16; i++) { const a = rnd(6.28), r = w.t * 150; G.fx.push({ x: w.x + Math.cos(a) * r, y: w.y + Math.sin(a) * r * .7, vx: Math.cos(a) * 30, vy: -20, life: .5, col: pick(['#f2c14e', '#ffffff', '#e79ac0', '#9be3e8']), g: 0, sz: 2 }); } if (w.t > 1.6) G.wakeFx = null; }
  if (m !== G.over) return;
  const ptx = Math.floor(p.x / TS), pty = Math.floor(p.y / TS), ti = pty * WORLD + ptx, tl = m.tiles[ti];
  if (ti !== G.lastTi) {
    G.lastTi = ti;
    if (tl === T_GRASS) { burst(p.x, p.y - 2, ['#7fb860', '#4f8f4a', '#a8d672'], 5, 35); sfx('rustle'); const r = Math.random(); if (r < .05) dropItem(m, pick(['fiber', 'fiber', 'berry', 'glow']), 1, p.x, p.y - 4); else if (r < .13) addCrit('b', p.x, p.y - 8); }
    else if (tl === T_PAD || tl === T_WATER) { burst(p.x, p.y, ['#9be3e8', '#ffffff'], 5, 30); sfx('step'); }
    else if (tl === T_BRIDGE) sfx('chop');
  }
  if (tl === T_ICE && Math.hypot(p.vx || 0, p.vy || 0) > 25 && Math.random() < dt * 20) G.fx.push({ x: p.x + rnd(-3, 3), y: p.y, vx: 0, vy: -5, life: .4, col: '#ffffff', g: 0, sz: 1 });
  // critters
  const C = G.crit = G.crit || []; G.critT = (G.critT || 0) - dt;
  if (G.critT <= 0 && G.ox !== undefined) {
    G.critT = .5; const day = !G.night, nb = C.filter(c => c.k === 'b').length, nd = C.filter(c => c.k === 'd').length;
    if (day && nb < (st('w_elder') ? 12 : 4)) { const x = G.ox + rnd(VW), y = G.oy + rnd(VH), pl = plotAt(Math.floor(x / TS), Math.floor(y / TS)); if (pl && pl.owned && (st('w_elder') || pl.biome === 'meadow' || pl.biome === 'pine')) addCrit('b', x, y); }
    if (day && nd < 5) for (let i = 0; i < 8; i++) { const e = m.ents[Math.floor(Math.random() * m.ents.length)]; if (e && e.t === 'node' && MAT[e.k] === 'w' && !e.bird && !e.dead && Math.abs(e.x - p.x) < VW / 2 + 20 && Math.abs(e.y - p.y) < VH / 2 + 20 && dist(e, p) > 60) { e.bird = 1; addCrit('d', e.x + rnd(-4, 4), e.y - SPR[e.k].height + 5, { n: e, col: pick(['#d0483f', '#5aa9e6', '#f2c14e']), life: 99 }); break; } }
  }
  for (const c of C) {
    if (c.k === 'b') { c.life -= dt; c.x += Math.cos(t * 1.3 + c.ph) * 16 * dt; c.y += Math.sin(t * 1.9 + c.ph * 2) * 13 * dt; }
    else if (!c.fly) { if (c.n.dead || Math.hypot(c.x - p.x, c.n.y - p.y) < 42) { c.fly = 1; c.vx = (c.x >= p.x ? 1 : -1) * rnd(45, 75); c.vy = -rnd(25, 45); c.n.bird = 0; if (AU.ctx && !AU.mute) { AU.tone(2600, .05, 'sine', .04, 600); AU.tone(3000, .05, 'sine', .04, 400, .07); } } else if (Math.abs(c.x - p.x) > 420) { c.life = 0; c.n.bird = 0; } }
    else { c.x += c.vx * dt; c.y += c.vy * dt; if (Math.abs(c.x - p.x) > 320) c.life = 0; }
  }
  if (C.some(c => c.life <= 0)) G.crit = C.filter(c => c.life > 0);
  // eyes in the Gloom
  const E = G.eyes = G.eyes || [];
  if (E.length < 6 && Math.random() < dt * 1.2 && G.ox !== undefined) { const x = G.ox + rnd(VW), y = G.oy + rnd(VH), pl = plotAt(Math.floor(x / TS), Math.floor(y / TS)); if ((!pl || !pl.owned) && Math.hypot(x - p.x, y - p.y) > 70) E.push({ x, y, life: rnd(2, 6), t: rnd(3) }); }
  for (const e of E) { e.life -= dt; e.t += dt; if (Math.hypot(e.x - p.x, e.y - p.y) < 60) e.life = Math.min(e.life, .12); const pl = plotAt(Math.floor(e.x / TS), Math.floor(e.y / TS)); if (pl && pl.owned) e.life = 0; }
  if (E.some(e => e.life <= 0)) G.eyes = E.filter(e => e.life > 0);
}
function drawMapUnder(ox, oy, t) { // after tiles, before entities
  for (const pl of G.plots) if (!pl.owned && pl.feat && pl.feat.k === 'wonder') { const s = shade(SPR.wonder[pl.feat.id][0]), x = (pl.px * PLOT + 6) * TS + 8 - ox, y = (pl.py * PLOT + 6) * TS + 16 - oy; if (x > -60 && y > -20 && x < VW + 60 && y < VH + 100) { X.globalAlpha = .5 + Math.sin(t * 1.5) * .12; X.drawImage(s, Math.round(x - s.width / 2), y - s.height); X.globalAlpha = 1; } }
  if (!G.night) for (let i = 0; i < 4; i++) { const x = mod(t * (5 + i) + i * 397, WORLD * TS + 300) - 150 - ox, y = mod(i * 353 + t * 1.5, WORLD * TS) - oy; if (x > -160 && x < VW + 10 && y > -70 && y < VH + 10) X.drawImage(SPR.cloud, Math.round(x), Math.round(y)); }
}
function drawMapOver(ox, oy, t) { // after entities
  const p = G.p;
  if (G.map.tiles[Math.floor(p.y / TS) * G.map.w + Math.floor(p.x / TS)] === T_GRASS && G.map === G.over) { const x = Math.round(p.x - ox), y = Math.round(p.y - oy); for (const [a, h] of [[-5, 5], [-2, 4], [1, 5], [4, 4]]) { X.fillStyle = '#3f7d43'; X.fillRect(x + a, y - h + 2, 1, h); X.fillStyle = '#a8d672'; X.fillRect(x + a, y - h + 1, 1, 1); } }
  for (const c of G.crit || []) {
    const x = Math.round(c.x - ox), y = Math.round(c.y - oy), f = Math.floor(t * (c.k === 'b' ? 9 : 12) + c.ph) & 1;
    if (c.k === 'b') { X.fillStyle = c.col; X.fillRect(x - (f ? 2 : 1), y - (f ? 1 : 0), f ? 2 : 1, 2); X.fillRect(x + 1, y - (f ? 1 : 0), f ? 2 : 1, 2); X.fillStyle = '#1a1423'; X.fillRect(x, y, 1, 2); }
    else if (!c.fly) { X.fillStyle = '#1a1423'; X.fillRect(x - 2, y - 1, 5, 4); X.fillStyle = c.col; X.fillRect(x - 1, y, 3, 2); X.fillRect(x + 1, y - 1, 1, 1); X.fillStyle = '#f2c14e'; X.fillRect(x + 2, y, 1, 1); }
    else { X.fillStyle = '#1a1423'; X.fillRect(x - 1, y, 3, 2); X.fillStyle = c.col; X.fillRect(x - 3, y + (f ? -2 : 1), 2, 1); X.fillRect(x + 2, y + (f ? -2 : 1), 2, 1); X.fillRect(x, y, 1, 1); }
  }
  for (const e of G.map.ents) if (e.t === 'wonder' && st('w_' + e.id)) {
    const x = e.x - ox, y = e.y - oy; if (x < -60 || x > VW + 60 || y < -20 || y > VH + 100) continue;
    if (e.id === 'forge') { drawFlame(X, Math.round(x), Math.round(y - 44), 3, t, 5); if (Math.random() < .3) G.fx.push({ x: e.x + rnd(-4, 4), y: e.y - 52, vx: rnd(-5, 5), vy: -18, life: 1.4, col: pick(['#6b6f7a', '#9aa0a8', '#e58b3a']), g: 0, sz: 2 }); }
    else if (Math.random() < .25) G.fx.push({ x: e.x + rnd(-24, 24), y: e.y - rnd(10, 60), vx: rnd(-4, 4), vy: -10, life: 1, col: pick(e.id === 'elder' ? ['#ffe9a6', '#e79ac0'] : e.id === 'spire' ? ['#ffe9a6', '#ffffff'] : e.id === 'lily' ? ['#f7c6de', '#f2c14e'] : ['#9be3e8', '#f2c14e']), g: 0, sz: 1 });
  }
}
function drawMapTop(ox, oy, t) { // after lighting
  for (const e of G.eyes || []) { if (e.t % 2.7 < .14 || e.life < .1) continue; const x = Math.round(e.x - ox), y = Math.round(e.y - oy); X.fillStyle = '#f2c14e'; X.fillRect(x, y, 2, 2); X.fillRect(x + 5, y, 2, 2); X.fillStyle = '#1a1423'; const lk = G.p.x > e.x ? 1 : 0; X.fillRect(x + lk, y + 1, 1, 1); X.fillRect(x + 5 + lk, y + 1, 1, 1); }
  if (G.map === G.over && st('w_spire') && darkness() > .3) {
    const cols = ['rgba(143,208,106,.16)', 'rgba(155,227,232,.16)', 'rgba(231,154,192,.13)'];
    for (let k = 0; k < 3; k++) { X.fillStyle = cols[k]; for (let x = 0; x < VW; x += 2) { const y = 10 + k * 13 + Math.sin(x * .025 + t * .5 + k * 2) * 9 + Math.sin(x * .061 - t * .3) * 4; X.fillRect(x, Math.round(y), 2, 12 + Math.round(Math.sin(x * .09 + t + k) * 5)); } }
  }
}
