// Rendering: tiles, entities, lighting, minimap.
let C, X, LC, LX, VW = 400, VH = 225, SCALE = 3, fogPat = null;
function resize() {
  SCALE = Math.max(2, Math.floor(Math.min(innerWidth / 400, innerHeight / 225)));
  VW = Math.ceil(innerWidth / SCALE); VH = Math.ceil(innerHeight / SCALE);
  C.width = LC.width = VW; C.height = LC.height = VH; C.style.width = VW * SCALE + 'px'; C.style.height = VH * SCALE + 'px';
  X.imageSmoothingEnabled = false; fogPat = X.createPattern(SPR.fog, 'repeat');
}
const mod = (a, n) => ((a % n) + n) % n;
function sprBase(e) { // sprite + whether it is "lit"
  switch (e.t) {
    case 'node': return SPR[e.k];
    case 'water': return null;
    case 'npc': return SPR.folk[e.id];
    case 'cocoon': return SPR.cocoon;
    case 'wonder': return SPR.wonder[e.id][st('w_' + e.id) ? 1 : 0];
    case 'build': return SPR[e.k];
    case 'chest': return e.open ? SPR.chestOpen : SPR.chest;
    case 'portal': return e.down ? SPR.archK.down : e.kind ? SPR.archK[e.kind] : SPR.arch[e.tier];
    case 'block': return SPR.block;
    case 'gate': return e.col ? SPR.gateC[e.col] : SPR.gate;
    case 'turret': return SPR.turret;
    case 'pillar': return PSPR[e.kind] ? PSPR[e.kind](e) : e.kind === 'lever' ? SPR.lever : e.kind === 'chime' ? SPR.chime[e.ci] : e.kind === 'pip' ? SPR.pipstone : SPR.brazier;
  }
}
function drawEnt(e, ox, oy, t) {
  if (e.hide) return;
  const sx = Math.round(e.x - ox), sy = Math.round(e.y - oy);
  if (e.t === 'mob') {
    const d = MOBS[e.k]; let s = SPR[e.k]; if (e.face > 0 && e.k === 'thornback') s = flip(s); if (e.elite) s = big(s);
    let z = d.fly ? 7 + Math.sin(e.tm * 5) * 2 : e.hv > 0 ? Math.sin((1 - e.hv / .4) * Math.PI) * 7 : 0;
    const sh = SPR.shadow[e.elite ? 3 : d.sh]; X.drawImage(sh, sx - (sh.width >> 1), sy - 2);
    const b = Math.round(Math.sin(e.tm * 7) * (e.boss ? 1.5 : 1)), w = s.width, h = s.height;
    X.drawImage(e.hit > 0 ? flash(s) : s, sx - (w >> 1), Math.round(sy + 1 - h - z) - (b > 0 ? b : 0), w, h + (b > 0 ? b : 0));
    return;
  }
  if (e.t === 'drop') {
    const ic = ICON[e.item]; X.drawImage(SPR.shadow[0], sx - 4, sy - 2);
    X.drawImage(ic, sx - 4, Math.round(sy - 8 - e.z - (e.z === 0 ? Math.sin(t * 5 + e.x) * 1.2 : 0))); return;
  }
  if (e.t === 'pproj') { drawPProj(e, sx, sy); return; }
  if (e.t === 'npc') { drawNpc(e, sx, sy, t); return; }
  if (e.t === 'saw') { drawSaw(e, sx, sy, t); return; }
  if (e.t === 'proj') { X.fillStyle = e.col; X.fillRect(sx - 2, sy - 2, 4, 4); X.fillStyle = '#fff'; X.fillRect(sx - 1, sy - 1, 2, 2); return; }
  if (e === G.p) {
    const p = e; if (p.inv > 0 && Math.floor(t * 14) % 2) return;
    X.drawImage(SPR.shadow[1], sx - 6, sy - 2);
    let s = SPR.wick[p.walk ? [1, 0, 2, 0][Math.floor(p.walk) % 4] : 0]; if (p.face < 0) s = flip(s);
    const bob = p.walk ? 0 : Math.round(Math.sin(t * 3) * .6);
    X.drawImage(s, sx - 6, sy + 2 - 13 + bob); drawFlame(X, sx, sy - 11 + bob, blazing() ? 2 : 1, t);
    if (p.swing > 0) {
      const pr = 1 - p.swing / .2, ta = p.sa - 1.1 + pr * 2.2;
      X.save(); X.translate(sx, sy - 6); X.rotate(ta + Math.PI / 4); X.drawImage(ICON[p.tool || 'pick'], 3, -11); X.restore();
      for (let i = 0; i < 6; i++) { const a = p.sa - 1 + pr * 2 - i * .2; X.fillStyle = i < 2 ? '#fff' : i < 4 ? '#f4ecd8' : '#cfc6b8'; const s2 = i < 3 ? 2 : 1; X.fillRect(Math.round(sx + Math.cos(a) * 12), Math.round(sy - 6 + Math.sin(a) * 11), s2, s2); }
    }
    return;
  }
  const s = sprBase(e); if (!s) return;
  const w = s.width, h = s.height, hitA = t - (e.hitT || -9), dx = hitA < .12 ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
  if (e.t === 'node' || e.t === 'chest') { const sh = SPR.shadow[w > 14 ? 2 : 1]; X.drawImage(sh, sx - (sh.width >> 1), sy - 2); }
  const lit = e.t === 'pillar' && e.kind === 'chime' && e.lit > 0;
  const im = hitA < .05 || lit ? flash(s) : e.gild ? gild(s) : s;
  if (e.t === 'node' && hitA < .14) { const q = 1 - hitA / .14, ww = Math.round(w * (1 + .24 * q)), hh = Math.round(h * (1 - .2 * q)); X.drawImage(im, sx - (ww >> 1), sy + 2 - hh, ww, hh); }
  else X.drawImage(im, sx - (w >> 1) + (e.t === 'node' ? 0 : dx), sy + 2 - h);
  if (e.gild && Math.random() < .12) G.fx.push({ x: e.x + rnd(-7, 7), y: e.y - rnd(0, h), vx: 0, vy: -6, life: .5, col: pick(['#ffffff', '#ffe9a6', '#f2c14e']), g: 0, sz: 1 });
  if (e.t === 'build') {
    if (WORKS[BUILD[e.k].kind] && e.lit === false && e.k !== 'hearth') { X.fillStyle = '#1a1423'; X.fillRect(sx + 5, sy - h - 1, 5, 5); X.fillStyle = '#7f8fc8'; X.fillRect(sx + 6, sy - h, 3, 3); X.fillStyle = '#1a1423'; X.fillRect(sx + 7, sy - h, 2, 2); }
    if (e.k === 'hearth') drawFlame(X, sx, sy - 2, 3, t);
    else if (e.k === 'kiln' && e.q.length) { X.fillStyle = '#e58b3a'; X.fillRect(sx - 1, sy - 3, 5, 3); drawFlame(X, sx + 1, sy, 1, t, 3); }
    else if (e.k === 'garden') {
      const st = Math.min(3, Math.floor(e.p / 45 * 4)), crop = e.crop || GARDEN_CROP[plotAt(e.tx, e.ty).biome], cc = crop === 'wheat' ? '#f2c14e' : crop === 'berry' ? '#d0483f' : crop === 'fruit' ? '#e79ac0' : '#9be3e8';
      for (let i = 0; i < 4; i++) { const gx = sx - 6 + i * 4, gy = sy - 2; if (st > 0) { X.fillStyle = '#7fb860'; X.fillRect(gx, gy - st, 1, st + 1); X.fillRect(gx + 1, gy - st + 1, 1, 1); } if (st === 3) { X.fillStyle = cc; X.fillRect(gx - 1, gy - 3, 2, 2); } }
    } else if (e.k === 'delver') { const a = Math.floor(t * 4) % 2; X.fillStyle = '#c7d0d9'; X.fillRect(sx - 1, sy - 3 + a, 2, 3); }
    if (e.q.length) { const r = RECIPES[e.q[0].r]; X.fillStyle = '#1a1423'; const bh = Math.max(h, 16); X.fillRect(sx - 7, sy - bh - 3, 14, 3); X.fillStyle = '#e58b3a'; X.fillRect(sx - 6, sy - bh - 2, Math.round(12 * clamp(e.p / r.t, 0, 1)), 1); }
  } else if (e.t === 'pillar') {
    if ((e.kind === 'brazier' || e.kind === 'torch' || e.kind === 'fire' || e.kind === 'beacon' || e.kind === 'lamp' || e.kind === 'root' || e.kind === 'sunlamp') && e.lit) drawFlame(X, sx, sy - 6, 2, t, e.tx);
    if (e.kind === 'pip') ptext(X, e.num, sx, sy - 8, e.lit ? '#9be3e8' : '#ffffff', true, null);
  } else if (e.t === 'portal' && Math.random() < .1) G.fx.push({ x: e.x + rnd(-3, 3), y: e.y - 4, vx: rnd(-3, 3), vy: -12, life: .7, col: e.exit ? '#9be3e8' : '#b58ad6', g: 0, sz: 1 });
}
const LABEL = { gate: 'LOCKED', cocoon: 'SOMEONE IS IN THERE', wonder: 'WONDER', water: 'FISH', build: 'USE', chest: 'OPEN', portal: 'ENTER', pillar: 'STRIKE' };
function render(dt) {
  const p = G.p, m = G.map, t = G.time, over = m.kind === 'over';
  const cx = p.x - VW / 2, cy = p.y - 8 - VH / 2;
  if (Math.abs(cx - G.cam.x) + Math.abs(cy - G.cam.y) > 300) { G.cam.x = cx; G.cam.y = cy; }
  const k = Math.min(1, dt * 7); G.cam.x += (cx - G.cam.x) * k; G.cam.y += (cy - G.cam.y) * k;
  const ox = Math.round(G.cam.x + (G.shake > 0 ? rnd(-2, 2) : 0)), oy = Math.round(G.cam.y + (G.shake > 0 ? rnd(-2, 2) : 0));
  G.ox = ox; G.oy = oy;
  if (over) { X.save(); X.translate(-mod(ox + t * 5, 64), -mod(oy + t * 2, 64)); X.fillStyle = fogPat; X.fillRect(0, 0, VW + 64, VH + 64); X.restore(); }
  else { X.fillStyle = '#0d0a14'; X.fillRect(0, 0, VW, VH); }
  const x0 = Math.floor(ox / TS), y0 = Math.floor(oy / TS), x1 = Math.floor((ox + VW) / TS), y1 = Math.floor((oy + VH) / TS), wf = Math.floor(t * 1.6);
  const own = (tx, ty) => { const q = plotAt(tx, ty); return q && q.owned; };
  const MW = m.w, wetT = v => v === T_WATER || (v >= T_ICE && v <= T_BRIDGE), wet = (x, y) => x >= 0 && y >= 0 && x < MW && y < m.h && wetT(m.tiles[y * MW + x]);
  const corner = (x, y, dx, dy) => { X.fillRect(dx > 0 ? x : x - 3, y, 4, 1); X.fillRect(dx > 0 ? x : x - 1, y + dy, 2, 1); X.fillRect(x, y + 2 * dy, 1, 2); if (dy < 0) X.fillRect(x, y - 3, 1, 1); };
  const lava = [];
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) continue;
    const sx = tx * TS - ox, sy = ty * TS - oy, tile = m.tiles[ty * m.w + tx];
    if (over) {
      const pl = plotAt(tx, ty); if (!pl.owned) continue;
      let front = false;
      if (pl.rev !== undefined) { const d = revD(pl, tx, ty); if (d > pl.rev * 1.1) continue; front = d > pl.rev * 1.1 - .14; }
      const h = hash2(tx, ty, 3), B = BIOMES[pl.biome];
      if (wetT(tile)) {
        const walk = tile === T_WATER && walkWater(pl);
        if (tile === T_ICE) X.drawImage(GT.ice[h > .5 ? 1 : 0], sx, sy);
        else if (walk && pl.biome === 'ember') X.drawImage(GT.crust, sx, sy);
        else { X.drawImage(WT[pl.biome][(wf + (h > .5 ? 1 : 0)) % 2], sx, sy); if (pl.biome === 'ember' && h > .55) lava.push(tx, ty); }
        const n = !wet(tx, ty - 1), s = !wet(tx, ty + 1), w = !wet(tx - 1, ty), e = !wet(tx + 1, ty), top = n ? 3 : 0;
        if (n) { X.fillStyle = 'rgba(20,14,35,.3)'; X.fillRect(sx, sy, 16, 3); }
        X.fillStyle = pl.biome === 'ember' ? 'rgba(255,233,166,.5)' : 'rgba(255,255,255,.4)';
        if (s) X.fillRect(sx, sy + 15, 16, 1); if (w) X.fillRect(sx, sy + top, 1, 16 - top); if (e) X.fillRect(sx + 15, sy + top, 1, 16 - top);
        X.fillStyle = B.base;
        if (n && w) corner(sx, sy, 1, 1); if (n && e) corner(sx + 15, sy, -1, 1); if (s && w) corner(sx, sy + 15, 1, -1); if (s && e) corner(sx + 15, sy + 15, -1, -1);
        if (tile === T_PAD || (walk && pl.biome === 'mire')) X.drawImage(SPR.pad[h > .75 ? 1 : 0], sx + 1 + (Math.floor(h * 40) % 3), sy + 3 + Math.round(Math.sin(t * 1.5 + tx) * .6));
        else if (tile === T_BRIDGE) X.drawImage(SPR.bridge, sx, sy);
      } else {
        X.drawImage(GT[pl.biome][h < .12 ? 3 : Math.floor(h * 30) % 3], sx, sy);
        if (tile === T_GRASS) X.drawImage(SPR.tgrass[Math.floor(t * 1.4 + tx * .7 + ty * .4) & 1], sx, sy);
        if (m.path[ty * m.w + tx]) X.drawImage(SPR.path, sx, sy);
        const a = plotAt(tx - 1, ty), b = plotAt(tx, ty - 1);
        if (a && a.owned && a.biome !== pl.biome && !wet(tx - 1, ty)) { X.fillStyle = BIOMES[a.biome].base; for (let j = 0; j < 16; j += 2) X.fillRect(sx, sy + j, [5, 1, 3, 2][(j / 2 + ty) & 3], 2); }
        if (b && b.owned && b.biome !== pl.biome && !wet(tx, ty - 1)) { X.fillStyle = BIOMES[b.biome].base; for (let i = 0; i < 16; i += 2) X.fillRect(sx + i, sy, 2, [5, 1, 3, 2][(i / 2 + tx) & 3]); }
      }
      if (!own(tx, ty - 1)) X.drawImage(SPR.fringe[0], sx, sy);
      if (!own(tx, ty + 1)) X.drawImage(SPR.fringe[2], sx, sy);
      if (!own(tx - 1, ty)) X.drawImage(SPR.fringe[3], sx, sy);
      if (!own(tx + 1, ty)) X.drawImage(SPR.fringe[1], sx, sy);
      if (front) { X.fillStyle = 'rgba(255,233,166,.6)'; X.fillRect(sx, sy, 16, 16); }
    } else if (tile === T_FLOOR || tile === T_SPIKE) { X.drawImage((m.ts ? m.ts.floor : GT.dfloor)[hash2(tx, ty, 1) > .7 ? 0 : 1], sx, sy); if (m.dk || m.plate) dunTile(m, tx, ty, sx, sy, tile, t); if (m.slick) drawSlick(m, tx, ty, sx, sy, t); if (m.tileFx) m.tileFx(m, tx, ty, sx, sy, t); }
    else if (tile === T_WALL) { X.drawImage(m.ts ? m.ts.wall : GT.dwall, sx, sy); if (m.dig) drawDirt(m, tx, ty, sx, sy); if (m.tint) { X.fillStyle = m.wtint || m.tint; X.fillRect(sx, sy, 16, 16); } }
  }
  if (over) { drawMapUnder(ox, oy, t); if (m.plate) drawPlates(m, ox, oy); }
  drawZones(m, ox, oy);
  // entities, y-sorted
  const list = [p];
  for (const e of m.ents) { if (!(e.x > ox - 44 && e.x < ox + VW + 44 && e.y > oy - 8 && e.y < oy + VH + 90)) continue; if (over && e.tx !== undefined && hiddenByReveal(e, t)) continue; list.push(e); }
  list.sort((a, b) => a.y - b.y);
  for (const e of list) drawEnt(e, ox, oy, t);
  if (over) for (const b of G.builds) for (const w of b.wisps) {
    const wx = Math.round(w.x - ox + Math.sin(t * 3 + w.ph) * 2), wy = Math.round(w.y - oy + Math.cos(t * 4 + w.ph) * 2);
    X.fillStyle = '#4fb3bf'; X.fillRect(wx - 2, wy - 1, 5, 3); X.fillRect(wx - 1, wy - 2, 3, 5); X.fillStyle = '#9be3e8'; X.fillRect(wx - 1, wy - 1, 3, 3); X.fillStyle = '#fff'; X.fillRect(wx, wy, 1, 1);
    if (Math.random() < .2) G.fx.push({ x: w.x, y: w.y, vx: rnd(-5, 5), vy: rnd(2, 8), life: .5, col: '#9be3e8', g: 0, sz: 1 });
  }
  drawMapOver(ox, oy, t); drawM2(ox, oy, t); if (m.stealth) drawCones(m, ox, oy); drawPets(ox, oy, t);
  // target brackets
  const tg = p.target;
  if (tg && !tg.dead && !G.placing) {
    const s = tg.t === 'mob' ? SPR[tg.k] : sprBase(tg), w = Math.max(12, s ? s.width : 12), h = Math.max(10, s ? s.height : 12), bx = Math.round(tg.x - ox - w / 2) - 2, by = Math.round(tg.y - oy + 2 - h) - 2, bw = w + 3, bh = h + 3;
    X.fillStyle = '#f4ecd8';
    for (const [ax, ay, dx, dy] of [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]]) { X.fillRect(ax, ay, dx * 3 + (dx < 0 ? 1 : 0), 1); X.fillRect(ax, ay, 1, dy * 3 + (dy < 0 ? 1 : 0)); }
  }
  if (G.placing) {
    const tx = Math.floor(INP.wx / TS), ty = Math.floor(INP.wy / TS), ok = canPlace(G.placing, tx, ty), s = SPR[G.placing];
    X.globalAlpha = .65; X.drawImage(s, tx * TS - ox + 8 - (s.width >> 1), ty * TS - oy + 16 - s.height); X.globalAlpha = 1;
    X.strokeStyle = ok ? '#8fd06a' : '#e0584e'; X.lineWidth = 1; X.strokeRect(tx * TS - ox + .5, ty * TS - oy + .5, 15, 15); drawLightRings(ox, oy, tx, ty); if (!ok) ptext(X, placeWhy(G.placing, tx, ty), tx * TS + 8 - ox, ty * TS + 20 - oy, '#e0584e');
  }
  drawFun(ox, oy, t);
  for (const f of G.fx) { X.fillStyle = f.col; X.fillRect(Math.round(f.x - ox), Math.round(f.y - oy), f.sz, f.sz); }
  // lighting
  const dk = darkness();
  if (dk > .02) {
    LX.globalCompositeOperation = 'source-over'; LX.clearRect(0, 0, VW, VH); LX.fillStyle = over ? `rgba(14,10,46,${dk})` : `rgba(6,4,14,${dk})`; LX.fillRect(0, 0, VW, VH);
    LX.globalCompositeOperation = 'destination-out';
    const L = (x, y, r) => { const s = lightSpr(r); LX.drawImage(s, Math.round(x - ox - s.width / 2), Math.round(y - oy - s.height / 2)); };
    L(p.x, p.y - 8, GEAR.lantern.val[p.gear.lantern] + (over ? 0 : 8) + (blazing() ? 24 : 0) + (st('w_spire') ? 40 : 0) + (m.light || 0) + tk('light'));
    petLights(L); if (m.sun && m.sun.lit) L(m.sun.x, m.sun.y - 10, st('sunlit') ? 200 : 40 + st('shards') * 14);
    for (let i = 0; i < lava.length; i += 2) L(lava[i] * TS + 8, lava[i + 1] * TS + 8, 24);
    for (const e of list) {
      if (e.t === 'build') { const r = BUILD[e.k].light; if (r) L(e.x, e.y - 8, r); if (e.k === 'wispnest') for (const w of e.wisps) L(w.x, w.y, 24); }
      else if (e.t === 'node') { const r = NODES[e.k].light; if (r) L(e.x, e.y - 6, r); }
      else if (e.t === 'pillar') { if (e.lit && e.kind !== 'pip') L(e.x, e.y - 8, e.kind === 'torch' ? 48 : 40); }
      else if (e.t === 'portal') L(e.x, e.y - 6, 32); else if (e.t === 'proj') L(e.x, e.y, 16); else if (e.t === 'drop' && e.item === 'glow') L(e.x, e.y - 4, 16);
      else if (e.t === 'mob' && e.boss) L(e.x, e.y - 8, 40);
      else if (e.t === 'wonder' && st('w_' + e.id)) L(e.x, e.y - 30, 120);
      else if (e.t === 'npc') L(e.x, e.y - 6, 32); else if (e.t === 'cocoon') L(e.x, e.y - 6, 16);
    }
    X.drawImage(LC, 0, 0);
  }
  if (blazing()) { X.fillStyle = 'rgba(229,139,58,.07)'; X.fillRect(0, 0, VW, VH); }
  drawMapTop(ox, oy, t);
  // overlays drawn above the dark
  for (const f of G.floats) ptext(X, f.txt, f.x - ox, f.y - oy, f.col);
  if (tg && !tg.dead && LABEL[tg.t] && !G.placing && !(tg.t === 'chest' && tg.open)) ptext(X, tg.t === 'build' ? BUILD[tg.k].n : tg.t === 'wonder' ? WONDERS[tg.id].n : tg.t === 'npc' ? FOLK[tg.id].n : tg.t === 'portal' ? portalLabel(tg) : tg.t === 'gate' ? gateLabel(tg) : tg.t === 'build' && tg.k === 'shaft' ? 'DESCEND' : tg.t === 'build' && tg.k === 'rush' ? 'STEP IN' : tg.t === 'pillar' ? PLABEL[tg.kind] || LABEL.pillar : LABEL[tg.t], tg.x - ox, tg.y - oy - ((sprBase(tg) || { height: 6 }).height + 8), '#f2c14e');
  if (over) {
    const cost = plotCost();
    for (const pl of G.plots) {
      if (pl.owned || !canKindle(pl)) continue;
      const px = Math.round(pl.cx * TS - ox), py = Math.round(pl.cy * TS - oy); if (px < -100 || py < -100 || px > VW + 100 || py > VH + 100) continue;
      const armed = G.armPlot === pl && t - G.armT < 4, hov = G.hoverPlot === pl || armed, bob = Math.round(Math.sin(t * 2 + pl.i) * 2);
      if (hov) { X.fillStyle = G.glow >= cost ? '#f2c14e' : '#e0584e'; for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { if (plotAt(tx, ty) !== pl) continue; const sx = tx * TS - ox, sy = ty * TS - oy; if (plotAt(tx, ty - 1) !== pl) X.fillRect(sx, sy, 16, 1); if (plotAt(tx, ty + 1) !== pl) X.fillRect(sx, sy + 15, 16, 1); if (plotAt(tx - 1, ty) !== pl) X.fillRect(sx, sy, 1, 16); if (plotAt(tx + 1, ty) !== pl) X.fillRect(sx + 15, sy, 1, 16); } ptext(X, armed ? 'AGAIN TO KINDLE' : 'CLICK TO KINDLE', px, py - 22 + bob, '#f4ecd8'); }
      X.drawImage(ICON.glow, px - 4 - (('' + cost).length * 2 + 3), py - 6 + bob); ptext(X, cost, px + 5, py - 4 + bob, G.glow >= cost ? '#f2c14e' : '#e0584e');
      if (pl.feat || (pl.spark && !met(pl.spark))) ptext(X, '?', px, py - 14 + bob, Math.floor(t * 2) % 2 ? '#9be3e8' : '#f4ecd8');
      X.fillStyle = '#b58ad6'; X.fillRect(px - 10, py + 6 + bob, 20, 1); ptext(X, BIOMES[pl.biome].name, px, py + 10 + bob, '#b58ad6');
    }
  }
}
let miniT = 0;
function drawMini() {
  const c = $('mini').getContext('2d'); c.fillStyle = '#120e1b'; c.fillRect(0, 0, 56, 56);
  if (G.map.kind !== 'over' && G.map.rooms) { miniRooms(c); return; }
  if (G.map.kind !== 'over') { c.fillStyle = '#6f4a9c'; c.fillRect(20, 20, 16, 16); c.fillStyle = '#1a1423'; c.fillRect(24, 26, 8, 10); return; }
  for (const pl of G.plots) {
    const x = pl.px * 8, y = pl.py * 8;
    if (pl.owned) { c.fillStyle = BIOMES[pl.biome].map; c.fillRect(x, y, 8, 8); const f = pl.feat; if (f) { c.fillStyle = f.k === 'wonder' ? (st('w_' + f.id) ? '#f2c14e' : '#e79ac0') : f.k === 'dungeon' ? '#6f4a9c' : f.k === 'shrine' ? (pl.solved ? '#4fb3bf' : '#fff') : (pl.looted ? '#8a5a3c' : '#f2c14e'); c.fillRect(x + 3, y + 3, 2, 2); } }
    else if (canKindle(pl)) { c.fillStyle = '#3a2d55'; c.fillRect(x + 1, y + 1, 6, 6); if (pl.feat || (pl.spark && !met(pl.spark))) { c.fillStyle = '#9be3e8'; c.fillRect(x + 3, y + 3, 2, 2); } }
    else if (met('quill') && (pl.feat || (pl.spark && !met(pl.spark)))) { c.fillStyle = '#6f4a9c'; c.fillRect(x + 3, y + 3, 2, 2); }
  }
  if (Math.floor(G.time * 3) % 2) { c.fillStyle = '#fff'; c.fillRect(Math.floor(G.p.x / TS / PLOT * 8) - 1, Math.floor(G.p.y / TS / PLOT * 8) - 1, 2, 2); }
}
