// Skill tree 2.0 (branches with free skills, either/or forks and a ranked skill) and companions with a job.
const SKD = {}; for (const b of SKILLS) for (const s of b.s) SKD[s[0]] = [s[1], s[2].replace('PERK: ', '')];
const SKT = [
  { n: 'Forage', c: '#8fd06a', free: ['keen', 'regrow', 'magnet'], pairs: [['chain', 'prospect'], ['moon', 'bounty']], rank: ['pick', 'Grit', '+6% gathering power', 6] },
  { n: 'Craft', c: '#e58b3a', free: ['quick', 'wisp', 'delve'], pairs: [['thrift', 'overclock'], ['twin', 'storm']], rank: ['blaze', 'Stoker', '+8% Blaze gain', 8] },
  { n: 'Fight', c: '#e0584e', free: ['stout', 'sharp', 'wind'], pairs: [['flare', 'dashstrike'], ['phoenix', 'thorns']], rank: ['dmg', 'Might', '+6% damage', 6] },
  { n: 'Fortune', c: '#f2c14e', free: ['haggle', 'swift', 'scholar'], pairs: [['lucky', 'jackpot'], ['kindler', 'emberheart']], rank: ['glow', 'Fortune', '+6% Glow', 6] }
];
const FORK_AT = [2, 5], RANK_MAX = 10;
const branchPts = b => b.free.concat(b.pairs[0], b.pairs[1]).filter(id => G.p.skills[id]).length + ((G.p.rk || {})[b.rank[0]] || 0);
function rankBonus(stat) { const b = SKT.find(b => b.rank[0] === stat); return b ? ((G.p.rk || {})[stat] || 0) * b.rank[3] : 0; }
function learn(id) {
  const p = G.p; if (p.sp <= 0 || p.skills[id]) { sfx('nope'); return; }
  const b = SKT.find(b => b.free.includes(id) || b.pairs.some(q => q.includes(id))); if (!b) return;
  const pi = b.pairs.findIndex(q => q.includes(id));
  if (pi >= 0 && (branchPts(b) < FORK_AT[pi] || p.skills[b.pairs[pi].find(x => x !== id)])) { sfx('nope'); return; }
  p.sp--; p.skills[id] = 1; bump('spent'); if (id === 'stout') p.hp += 2; sfx('level'); UI.dirty = true;
}
function rankUp(stat) { const p = G.p; p.rk = p.rk || {}; if (p.sp <= 0 || (p.rk[stat] || 0) >= RANK_MAX) { sfx('nope'); return; } p.sp--; p.rk[stat] = (p.rk[stat] || 0) + 1; bump('spent'); sfx('level'); }
function respec() { const p = G.p; let n = Object.keys(p.skills).length; for (const k in p.rk || {}) n += p.rk[k]; p.sp += n; p.skills = {}; p.rk = {}; p.hp = Math.min(p.hp, maxHP()); sfx('tick'); banner('SKILLS RESET', n + ' points returned'); }
function skillsHTML() {
  const p = G.p, btn = (id, ok, note) => { const own = p.skills[id], d = SKD[id]; return `<button class="skn ${own ? 'own' : ok ? '' : 'lock'}" data-act="learn:${id}" ${own || (ok && p.sp > 0) ? '' : 'disabled'}>${d[0]}<small>${d[1]}${note || ''}</small></button>`; };
  let h = '<div class="sk">';
  for (const b of SKT) {
    const pts = branchPts(b), r = (p.rk || {})[b.rank[0]] || 0; h += `<div><h3 style="color:${b.c}">${b.n} <small>${pts}</small></h3>` + b.free.map(id => btn(id, true)).join('');
    b.pairs.forEach((q, i) => { const open = pts >= FORK_AT[i], took = q.find(id => p.skills[id]); h += `<div style="text-align:center;color:var(--gold);font-size:15px;margin:2px 0 4px">&#9733; choose one${open ? '' : ' (needs ' + FORK_AT[i] + ' in ' + b.n + ')'}</div>` + q.map(id => btn(id, open && (!took || took === id))).join(''); });
    h += `<button class="skn" data-act="rank:${b.rank[0]}" ${p.sp > 0 && r < RANK_MAX ? '' : 'disabled'}>${b.rank[1]} ${r}/${RANK_MAX}<small>${b.rank[2]} per rank</small></button></div>`;
  }
  return h + '</div><p class="dim">Free skills can be taken any time. Each fork is either/or. <button data-act="respec">Reset all skills</button></p>';
}
// ---------- companions: normal size, each with a standing job, a shared Call (R), and a bond that grows ----------
const bondLv = k => Math.min(5, 1 + Math.floor(Math.sqrt(((G.p.bond || {})[k] || 0) / 12)));
function bondXp(k, n = 1) { const p = G.p; p.bond = p.bond || {}; const a = bondLv(k); p.bond[k] = (p.bond[k] || 0) + n; if (bondLv(k) > a) { banner(PETS[k].n.toUpperCase() + ' BOND ' + bondLv(k), 'Stronger, and quicker to answer your Call'); sfx('level'); } }
PETS.mote.d = 'Lights the dark around you and zaps what comes close. Call: a stunning flash.';
PETS.tuft.d = 'Gathers drops from far off and digs things up. Call: fetches everything in sight and digs.';
PETS.hoot.d = 'Works on whatever you are gathering near. Call: strikes every tree and rock around you.';
function callPets() {
  const p = G.p, m = G.map, S = G.petS || {}, have = Object.keys(S); if (!have.length) { toast('tome', 0, 'No companions yet. The Bag lists how to find them.'); return; }
  if ((G.callT || 0) > G.time) { sfx('nope'); return; } G.callT = G.time + 20; sfx('glint'); G.shake = .15;
  if (S.mote) { const lv = bondLv('mote'); for (const e of m.ents) if (e.t === 'mob' && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 90) { hitMob(m, e, wdmg() * (1.2 + lv * .3)); e.stun = 1 + lv * .3; } for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; G.fx.push({ x: p.x, y: p.y - 6, vx: Math.cos(a) * 150, vy: Math.sin(a) * 110, life: .4, col: i % 2 ? '#ffe9a6' : '#ffffff', g: 0, sz: 2 }); } bondXp('mote', 3); }
  if (S.tuft) { const lv = bondLv('tuft'); for (const e of m.ents) if (e.t === 'drop') { const q = Math.hypot(p.x - e.x, p.y - e.y) || 1; e.age = 1; e.vx = (p.x - e.x) / q * 260; e.vy = (p.y - e.y) / q * 260; } const pl = m === G.over ? plotAt(Math.floor(p.x / TS), Math.floor(p.y / TS)) : null, nd = NODES[wpick(BIOME_NODES[pl ? pl.biome : 'meadow'])]; for (let i = 0; i < 1 + lv; i++) for (const [it, a, b, ch] of nd.drops) if (Math.random() <= ch) dropItem(m, it, rint(a, b), S.tuft.x, S.tuft.y - 4); burst(S.tuft.x, S.tuft.y, ['#8a5a3c', '#7fb860'], 14, 70); bondXp('tuft', 3); }
  if (S.hoot) { const lv = bondLv('hoot'), tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS); for (let b = ty - 6; b <= ty + 6; b++) for (let a = tx - 6; a <= tx + 6; a++) { const o = a < 0 || b < 0 || a >= m.w || b >= m.h ? null : m.occ[b * m.w + a]; if (o && o.t === 'node' && !o.dead && (NODES[o.k].tier || 0) <= p.gear.pick && Math.hypot(o.x - p.x, o.y - p.y) < 100) { o.hp -= GEAR.pick.val[p.gear.pick] * (1 + lv * .5); o.hitT = G.time; burst(o.x, o.y - 8, MATFX[MAT[o.k] || 's'][0], 5, 50); if (o.hp <= 0) breakNode(m, o); } } bondXp('hoot', 3); }
}
function tickPet(dt) {
  const p = G.p, m = G.map, S = G.petS = G.petS || {}; let i = 0;
  for (const k in PETS) {
    if (!(p.pets || {})[k]) continue; const P = S[k] = S[k] || { x: p.x, y: p.y, cd: 1, t: 0 }, lv = bondLv(k); P.t += dt; P.cd -= dt; i++;
    const gx = p.x - p.face * (8 + i * 8), gy = p.y - (k === 'tuft' ? 0 : 11 + i * 2), d = Math.hypot(gx - P.x, gy - P.y);
    P.busy = (P.busy || 0) - dt; if (d > 240) { P.x = gx; P.y = gy; } else if (d > 2 && P.busy <= 0) { const s = Math.min(d, (44 + d * 3) * dt); P.x += (gx - P.x) / d * s; P.y += (gy - P.y) / d * s; }
    if (k === 'mote' && P.cd <= 0) {
      let best = null, bd = 80; for (const e of m.ents) if (e.t === 'mob' && !e.dead && MOBS[e.k].dmg) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; best = e; } }
      if (best) { P.cd = 1.3 - lv * .12; for (let j = 0; j <= 8; j++) G.fx.push({ x: P.x + (best.x - P.x) * j / 8, y: P.y + (best.y - 5 - P.y) * j / 8, vx: 0, vy: 0, life: .2, col: j % 2 ? '#ffe9a6' : '#ffffff', g: 0, sz: 1 }); hitMob(m, best, wdmg() * (.4 + lv * .1)); sfx('zap'); bondXp('mote'); } else P.cd = .2;
    } else if (k === 'tuft') {
      const R = 80 + lv * 14; for (const e of m.ents) if (e.t === 'drop' && e.age > .35) { const q = Math.hypot(p.x - e.x, p.y - e.y); if (q < R && q > 7) { e.vx = (p.x - e.x) / q * 180; e.vy = (p.y - 4 - e.y) / q * 180; } }
      if (P.cd <= 0) { P.cd = 34 - lv * 3; const it = pick(['berry', 'fiber', 'wheat', 'glow']), n = it === 'glow' ? rint(4, 10) * lv : rint(1, 2); dropItem(m, it, n, P.x, P.y - 4); burst(P.x, P.y - 2, ['#8a5a3c', '#7fb860'], 8, 50); bondXp('tuft'); }
    } else if (k === 'hoot' && P.cd <= 0) {
      P.cd = .9 - lv * .08; if (p.swing < -1.2) continue; let best = null, bd = 60; const tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
      for (let b = ty - 4; b <= ty + 4; b++) for (let a = tx - 4; a <= tx + 4; a++) { const o = a < 0 || b < 0 || a >= m.w || b >= m.h ? null : m.occ[b * m.w + a]; if (o && o.t === 'node' && !o.dead && (NODES[o.k].tier || 0) <= p.gear.pick) { const q = Math.hypot(o.x - p.x, o.y - p.y); if (q < bd) { bd = q; best = o; } } }
      if (best) { best.hp -= GEAR.pick.val[p.gear.pick] * (.5 + lv * .15); best.hitT = G.time; burst(best.x, best.y - 8, MATFX[MAT[best.k] || 's'][0], 3, 40); P.x = best.x + 6; P.y = best.y - 12; P.busy = .35; if (best.hp <= 0) { breakNode(m, best); bondXp('hoot'); } }
    }
  }
}
function drawPets(ox, oy, t) {
  for (const k in G.petS || {}) {
    const P = G.petS[k], x = Math.round(P.x - ox), y = Math.round(P.y - oy + Math.sin(t * 5 + k.length) * (k === 'tuft' ? .5 : 1.5));
    if (k === 'mote') { X.fillStyle = '#e58b3a'; X.fillRect(x - 2, y - 1, 5, 3); X.fillRect(x - 1, y - 2, 3, 5); X.fillStyle = '#ffe9a6'; X.fillRect(x - 1, y - 1, 3, 3); X.fillStyle = '#ffffff'; X.fillRect(x, y, 1, 1); if (Math.random() < .3) G.fx.push({ x: P.x, y: P.y, vx: rnd(-4, 4), vy: 6, life: .4, col: '#f2c14e', g: 0, sz: 1 }); }
    else { let s = SPR.pet[k]; if (G.p.face < 0) s = flip(s); if (k === 'tuft') X.drawImage(SPR.shadow[0], x - 4, y - 2); X.drawImage(s, x - 4, y - s.height + 1); }
  }
}
function petLights(L) { const P = (G.petS || {}).mote; if (P) L(P.x, P.y, 48 + bondLv('mote') * 8); }
function petsHTML() { const p = G.p; let h = '<hr><b>Companions</b> <small>They all walk with you. Press R (or the Call button) for their special, every 20s.</small><br>'; for (const id in PETS) { const d = PETS[id]; h += (p.pets || {})[id] ? `<div class="row" style="padding:3px 4px"><div class="g"><b>${d.n}</b> <small>bond ${bondLv(id)}/5</small><br><small>${d.d}</small></div></div>` : `<div class="row" style="padding:3px 4px"><div class="g"><b class="dim">???</b><br><small>${d.need}</small></div></div>`; } return h; }
