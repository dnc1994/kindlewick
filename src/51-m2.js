// Milestone 2: trinkets, companions, perk skills, building tiers and supply chains, farming, ranching, cooking buffs.
// ---------- content ----------
Object.assign(ITEMS, {
  wheat: { n: 'Wheat', p: 2 }, wool: { n: 'Tuft Wool', p: 6 }, milk: { n: 'Tuft Milk', p: 5, heal: 1 }, bread: { n: 'Bread', p: 10, heal: 3 },
  pie: { n: 'Berry Pie', p: 30, heal: 3, buff: 'swift' }, chowder: { n: 'Fish Chowder', p: 36, heal: 4, buff: 'lucky' }, feast: { n: 'Glow Feast', p: 80, heal: 99, buff: 'mighty' }
});
Object.assign(ITEM_DESC, { wheat: 'Grows in any Garden Bed. Bake it at the Hearth.', wool: 'From a Tuftle Pen. Two make a Cloth.', milk: 'From a Tuftle Pen. Restores 1 heart, better cooked.', bread: 'Eat to restore 3 hearts.', pie: 'Restores 3 hearts and makes you 20% faster for 3 minutes.', chowder: 'Restores 4 hearts and gives 25% double loot for 3 minutes.', feast: 'Fully restores you and gives +30% damage for 3 minutes.' });
Object.assign(RECIPES, {
  bread: { in: { wheat: 3 }, out: ['bread', 1], t: 6 }, pie: { in: { wheat: 2, berry: 4 }, out: ['pie', 1], t: 10 }, chowder: { in: { fish: 2, milk: 1 }, out: ['chowder', 1], t: 10 },
  feast: { in: { stew: 1, bread: 1, milk: 1 }, out: ['feast', 1], t: 14 }, woolcloth: { in: { wool: 2 }, out: ['cloth', 1], t: 5 }
});
BUILD.hearth.recipes.push('bread', 'pie', 'chowder', 'feast'); BUILD.workbench.recipes.push('woolcloth');
BUILD.pen = { n: 'Tuftle Pen', d: 'A Tuftle moves in and gives wool and milk. Works faster in lamplight.', cost: { wood: 12, fiber: 10, rope: 2 }, kind: 'pen' };
WORKS.pen = 1;
ICON.wheat = mk('..y..y../.yky.yk./.ykyykyk/..yk.yk./..gk.gk./..gk.gk./..kk.kk.'); ICON.wool = mk('..kkkk../.kwwwwk./kwwWwwwk/kwwwwWwk/kwWwwwwk/.kwwwwk./..kkkk..'); ICON.milk = mk('..kkkk../..kiik../.kkkkkk./.kwwwwk./.kwwwWk./.kwwWWk./.kkkkkk.');
ICON.bread = mk('......../.kkkkkk./ktttttnk/ktuttunk/kttttnnk/.kkkkkk.'); ICON.pie = mk('......../..kkkk../.kmrmrk./ktttttnk/knnnnnnk/.kkkkkk.'); ICON.chowder = mk('..w..w../...w..../kkkkkkkk/kwwwbwwk/.kwwwWk./..kkkk..'); ICON.feast = mk('.f.f.f../..f.f.../kkkkkkkk/kyyyfyyk/.kyyyok./..kkkk..');
ICON.tr0 = mk('..kkkk../.kiiiik./kiikkiik/kikWWkik/kikWWkik/kiikkiik/.kiiiik./..kkkk..'); ICON.tr1 = mk('..kkkk../.kcccck./kcckkcck/kckwwkck/kckwwkck/kcckkcck/.kcccck./..kkkk..'); ICON.tr2 = ICON.relic;
SPR.pen = mk(['.kk..........kk.', 'ktnk...kkkk.ktnk', 'ktnk.kkwwwwkktnk', 'ktnkkwwkwwkwktnk', 'ktnttwwwmmwwtnnk', 'ktnkkWWWWWWkktnk', 'ktnk.knkknk.ktnk', 'ktnttttnnttttnnk', 'ktnkkkktnkkkktnk', '.kk....kk....kk.']);
SPR.pet = { tuft: mk(['.kkkkkk.', 'kwwwwwwk', 'kwkwwkwk', 'kwwmmwwk', '.kWWWWk.', '..k..k..']), hoot: mk(['.k....k.', 'knkkkknk', 'knywwynk', 'knnkknnk', 'knNnnNnk', '.knNNnk.', '..kyyk..']) };
SKILLS[0].s.splice(2, 0, ['chain', 'Chain Reaction', 'PERK: breaking something cracks its neighbours']); SKILLS[0].s.push(['moon', 'Night Harvest', 'PERK: at night, everything you gather is doubled']);
SKILLS[1].s.splice(2, 0, ['overclock', 'Overclock', 'PERK: workshops get an Overclock button, triple speed for 15s']); SKILLS[1].s.push(['storm', 'Wisp Storm', 'PERK: during Blaze, wisps and delvers work 4x as fast']);
SKILLS[2].s.splice(2, 0, ['dashstrike', 'Comet Dash', 'PERK: dash hits three times as hard and recharges on a kill']); SKILLS[2].s.push(['thorns', 'Wax Shell', 'PERK: when hit, you burst and hurt everything nearby']);
SKILLS[3].s.splice(2, 0, ['jackpot', 'Jackpot', 'PERK: critical hits on trees and rocks shower Glow']); SKILLS[3].s.push(['emberheart', 'Ember Heart', 'PERK: Blaze lasts 5s longer and the meter never drains']);
// ---------- trinkets ----------
const TMODS = { dmg: ['Fierce', '% damage', 6, 14], pick: ['Sturdy', '% gathering power', 8, 18], speed: ['Fleet', '% speed', 4, 9], crit: ['Keen', '% crit chance', 3, 7], blaze: ['Smouldering', '% Blaze gain', 10, 25], glow: ['Gilded', '% Glow', 6, 14], xp: ['Wise', '% experience', 6, 14], magnet: ['Greedy', ' pickup reach', 14, 30], hp: ['Hearty', ' heart', 1, 1], dash: ['Quick', '% faster dash recharge', 10, 25], loot: ['Lucky', '% double loot', 4, 9], light: ['Bright', ' light reach', 8, 20] };
const TNOUN = ['Charm', 'Ring', 'Bell', 'Thimble', 'Button', 'Feather', 'Pebble', 'Locket', 'Acorn', 'Key'], RARITY = ['Common', 'Rare', 'Epic'], RCOL = ['#c7d0d9', '#9be3e8', '#f2c14e'];
const BUFFS = { swift: ['Swift', 'speed', 20], lucky: ['Lucky', 'loot', 25], mighty: ['Mighty', 'dmg', 30] };
function tk(stat) { // total bonus from equipped trinkets and meal buffs
  let v = 0; for (const t of G.p.trinkets || []) if (t.e) for (const [s, n] of t.m) if (s === stat) v += n;
  v += rankBonus(stat) + boonBonus(stat) + m3Bonus(stat) + keepBonus(stat);
  if (G.buffs) for (const b in G.buffs) if (BUFFS[b][1] === stat && G.buffs[b] > G.time) v += BUFFS[b][2];
  return v;
}
function rollTrinket(tier) {
  const r = Math.random(), rar = r < .07 * tier ? 2 : r < .2 + .12 * tier ? 1 : 0, keys = shuffle(Object.keys(TMODS)).slice(0, rar + 1);
  return { n: TMODS[keys[0]][0] + ' ' + pick(TNOUN), r: rar, e: false, m: keys.map(k => [k, k === 'hp' ? 1 : Math.round(rint(TMODS[k][2], TMODS[k][3]) * (1 + rar * .25))]) };
}
const tSalv = t => [40, 120, 400][t.r];
function giveTrinket(tier) {
  const p = G.p, t = rollTrinket(tier); p.trinkets = p.trinkets || []; bump('trinkets');
  if (p.trinkets.length >= 24) { addItem('glow', tSalv(t)); toast('tr' + t.r, 0, 'Trinket pouch full: ' + t.n + ' salvaged'); return; }
  p.trinkets.push(t); toast('tr' + t.r, 0, RARITY[t.r] + ' trinket: ' + t.n + ' (see Bag)'); sfx('chest'); float(p.x, p.y - 28, t.n, RCOL[t.r]);
}
function m2Chest(map, e, t) { if (e.src === 'boss' || e.src === 'special' || e.final || (e.src === 'shrine' && Math.random() < .5) || (e.src === 'room' && Math.random() < .15)) giveTrinket(t); }
function equipTrinket(i) { const p = G.p, t = p.trinkets[i]; if (!t) return; if (!t.e && p.trinkets.filter(x => x.e).length >= 3) { sfx('nope'); return; } t.e = !t.e; p.hp = Math.min(p.hp, maxHP()); sfx('tick'); }
function salvTrinket(i) { const p = G.p, t = p.trinkets[i]; if (!t) return; p.trinkets.splice(i, 1); p.hp = Math.min(p.hp, maxHP()); addItem('glow', tSalv(t)); sfx('coin'); }
const modText = t => t.m.map(([s, n]) => '+' + n + TMODS[s][1] + (s === 'hp' && n > 1 ? 's' : '')).join(', ');
// ---------- companions: found, not bought ----------
const PETS = {
  mote: { n: 'Mote', d: 'Zaps monsters that come close.', how: 'Followed you out of a special dungeon.', need: 'Clear any special dungeon.', ok: () => dkCleared() >= 1 },
  tuft: { n: 'Tuft', d: 'Pulls in drops from far away and finds the odd berry.', how: 'Was hiding in a buried cache.', need: 'Dig up 3 buried caches.', ok: () => st('digs') >= 3 },
  hoot: { n: 'Hoot', d: 'Pecks at whatever you are gathering near.', how: 'Hatched from a fallen star.', need: 'Crack open a fallen star.', ok: () => st('stars') >= 1 }
};
function setPet(id) { G.p.pet = id === 'none' ? null : id; G.pet = null; sfx('tick'); }
function tickPet(dt) {
  const p = G.p, m = G.map, k = p.pet; if (!k) return;
  const P = G.pet = G.pet || { x: p.x - 10, y: p.y, cd: 1, t: 0 }; P.t += dt; P.cd -= dt;
  const gx = p.x - p.face * 13, gy = p.y - (k === 'tuft' ? 0 : 14), d = Math.hypot(gx - P.x, gy - P.y);
  if (d > 220) { P.x = gx; P.y = gy; } else if (d > 2) { const s = Math.min(d, (40 + d * 3) * dt); P.x += (gx - P.x) / d * s; P.y += (gy - P.y) / d * s; }
  if (k === 'mote' && P.cd <= 0) {
    let best = null, bd = 74; for (const e of m.ents) if (e.t === 'mob' && !e.dead && MOBS[e.k].dmg) { const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; best = e; } }
    if (best) { P.cd = 1.3; for (let i = 0; i <= 6; i++) G.fx.push({ x: P.x + (best.x - P.x) * i / 6, y: P.y + (best.y - 5 - P.y) * i / 6, vx: 0, vy: 0, life: .18, col: '#ffe9a6', g: 0, sz: 2 }); hitMob(m, best, wdmg() * .5); sfx('zap'); } else P.cd = .25;
  } else if (k === 'tuft') {
    for (const e of m.ents) if (e.t === 'drop' && e.age > .35) { const q = Math.hypot(p.x - e.x, p.y - e.y); if (q < 110 && q > 7) { e.vx = (p.x - e.x) / q * 170; e.vy = (p.y - 4 - e.y) / q * 170; } }
    if (P.cd <= 0) { P.cd = 45; addItem(pick(['berry', 'fiber', 'berry']), 1, true); float(P.x, P.y - 10, '+1', '#8fd06a'); }
  } else if (k === 'hoot' && P.cd <= 0) {
    P.cd = .7; let best = null, bd = 56; const tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
    for (let j = ty - 3; j <= ty + 3; j++) for (let i = tx - 3; i <= tx + 3; i++) { const o = i < 0 || j < 0 || i >= m.w || j >= m.h ? null : m.occ[j * m.w + i]; if (o && o.t === 'node' && !o.dead && (NODES[o.k].tier || 0) <= p.gear.pick) { const q = Math.hypot(o.x - p.x, o.y - p.y); if (q < bd) { bd = q; best = o; } } }
    if (best && (p.swing > -.6)) { best.hp -= Math.max(1, GEAR.pick.val[p.gear.pick] * .5); best.hitT = G.time; burst(best.x, best.y - 8, MATFX[MAT[best.k] || 's'][0], 3, 40); P.x = best.x + 6; P.y = best.y - 12; if (best.hp <= 0) breakNode(m, best); }
  }
}
// ---------- perk skills ----------
function m2NodeHit(e, pw, crit) {
  const p = G.p, m = G.map;
  if (crit && has('jackpot')) dropItem(m, 'glow', rint(3, 6) * (1 + (e.plot !== undefined && m === G.over ? G.plots[e.plot].ring : 1)), e.x, e.y - 6);
  if (e.dead && has('chain')) for (let j = e.ty - 1; j <= e.ty + 1; j++) for (let i = e.tx - 1; i <= e.tx + 1; i++) { const o = i < 0 || j < 0 || i >= m.w || j >= m.h ? null : m.occ[j * m.w + i]; if (o && o.t === 'node' && !o.dead && (NODES[o.k].tier || 0) <= p.gear.pick) { o.hp -= pw; o.hitT = G.time; burst(o.x, o.y - 8, MATFX[MAT[o.k] || 's'][0], 4, 50); if (o.hp <= 0) breakNode(m, o); } }
}
function m2Hurt() {
  if (!has('thorns')) return; const p = G.p, m = G.map; p.inv = 1.8;
  for (const o of m.ents) if (o.t === 'mob' && !o.dead && Math.hypot(o.x - p.x, o.y - p.y) < 44) hitMob(m, o, wdmg() * 1.5);
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; G.fx.push({ x: p.x, y: p.y - 6, vx: Math.cos(a) * 110, vy: Math.sin(a) * 80, life: .3, col: pick(['#f4ecd8', '#f2c14e']), g: 0, sz: 2 }); }
}
// ---------- building tiers, overclock, supply chains ----------
const TIER_COST = [null, null, { brick: 10, gear: 4, cloth: 4 }, { goldbar: 8, lens: 2, glowstone: 2, bread: 6 }];
const tierable = b => WORKS[BUILD[b.k].kind] && b.k !== 'hearth';
function upTier0(b) { const t = (b.tier || 1) + 1, c = TIER_COST[t]; if (!c || !canAfford(c)) { sfx('nope'); return; } pay(c); b.tier = t; bump('tiers'); if (t === 3) bump('tier3'); sfx('level'); burst(b.x, b.y - 10, ['#f2c14e', '#ffe9a6', '#ffffff'], 24, 90); banner(BUILD[b.k].n.toUpperCase() + ' TIER ' + t, '+40% speed'); }
function overclock(b) { if (!has('overclock') || (b.ocd || 0) > G.time) { sfx('nope'); return; } b.oc = G.time + 15; b.ocd = G.time + 75; sfx('blaze'); burst(b.x, b.y - 10, ['#e58b3a', '#f2c14e'], 20, 80); }
const buildSpeed = b => (1 + .4 * ((b.tier || 1) - 1)) * ((b.oc || 0) > G.time ? 3 : 1) * (blazing() && has('storm') && (b.k === 'wispnest' || b.k === 'delver') ? 4 : 1) * ((G.festT || 0) > G.time ? 2 : 1);
function supply(k, to, depth) { // a standing order is short of k: ask another staffed, idle workshop to make it
  for (const s of G.builds) {
    if (s === to || s.q.length || !staffed(s.k)) continue; const rid = (BUILD[s.k].recipes || []).find(x => RECIPES[x].out[0] === k); if (!rid) continue;
    const r = RECIPES[rid]; let ok = true; for (const j in r.in) if (count(j) < r.in[j] + 5) { ok = false; if (!depth) supply(j, s, 1); }
    if (ok) { pay(r.in); s.q.push({ r: rid, n: 1, to: [to.x, to.y] }); bump('chains'); } return;
  }
}
function haulFx(b, to) { (G.haul = G.haul || []).push({ x: b.x, y: b.y - 10, sx: b.x, sy: b.y - 10, tx: to[0], ty: to[1] - 10, t: 0 }); }
function tickPen(b, dt, vis) { b.p += dt; if (b.p >= 40) { b.p = 0; const it = Math.random() < .55 ? 'wool' : 'milk'; addItem(it, 1, true); if (vis) float(b.x, b.y - 14, '+1 ' + ITEMS[it].n, '#8fd06a'); } }
const cropsFor = b => [GARDEN_CROP[plotAt(b.tx, b.ty).biome], 'wheat', 'berry', 'fruit', 'glowcap'].filter((c, i, a) => a.indexOf(c) === i && (i < 2 || st('g_' + c) > 0));
// ---------- meals ----------
function m2Eat(id) { const b = ITEMS[id].buff; if (!b) return; (G.buffs = G.buffs || {})[b] = G.time + 180; bump('meals'); banner(BUFFS[b][0].toUpperCase(), ITEM_DESC[id]); sfx('level'); }
// ---------- UI pieces ----------
function m2BagHTML() {
  const p = G.p, T = p.trinkets || [], eq = T.filter(t => t.e).length; let h = `<hr><b>Trinkets</b> <small>${eq}/3 worn. They drop from dungeon chests.</small>`;
  if (!T.length) h += '<br><span class="dim">None yet.</span>';
  T.forEach((t, i) => { h += `<div class="row" style="padding:3px 4px">${img('tr' + t.r)}<div class="g"><b style="color:${RCOL[t.r]}">${t.n}</b> <small>${RARITY[t.r]}</small><br><small>${modText(t)}</small></div><button data-act="teq:${i}" class="${t.e ? 'on' : ''}" ${!t.e && eq >= 3 ? 'disabled' : ''}>${t.e ? 'Worn' : 'Wear'}</button><button data-act="tsalv:${i}" data-tip="Salvage for ${tSalv(t)} Glow">${img('glow', 's')}${tSalv(t)}</button></div>`; });
  h += petsHTML() + (count('torch') ? `<hr><button data-act="torch">${img('torch', 's')} Plant a torch (G)</button> <small>${count('torch')} held</small>` : '');
  return h;
  for (const id in PETS) { const d = PETS[id], have = (p.pets || {})[id]; h += have ? `<span class="cost" data-tip="${d.how}"><b>${d.n}</b>: ${d.d}</span><br>` : `<button disabled data-tip="${d.need}" style="margin:4px 6px 0 0">??? <small>${d.need}</small></button>`; }
  return h;
}
function m2BuildHTML(b) {
  let h = ''; const d = BUILD[b.k]; if (d.kind === 'museum') return museumHTML();
  if (d.kind === 'garden') h += '<p><b>Plant:</b> ' + cropsFor(b).map(c => `<button data-act="crop:${c}" class="${(b.crop || GARDEN_CROP[plotAt(b.tx, b.ty).biome]) === c ? 'on' : ''}" style="margin-right:6px">${img(c, 's')} ${ITEMS[c].n}</button>`).join('') + '</p>';
  if (tierable(b)) { const t = b.tier || 1, c = TIER_COST[t + 1]; h += `<div class="row"><div class="g"><b>Tier ${t}</b>${c ? ' &rarr; <b style="color:var(--gold)">Tier ' + (t + 1) + '</b> <small>+40% speed' + (b.k === 'wispnest' ? ', +1 wisp' : b.k === 'garden' ? ', +1 per harvest' : '') + '</small><br>' + costHTML(c) : ' <small>(highest)</small>'}</div>${c ? `<button data-act="tier" ${canAfford(c) ? '' : 'disabled'}>Upgrade</button>` : ''}</div>`; }
  if (has('overclock') && WORKS[d.kind]) { const left = Math.ceil((b.ocd || 0) - G.time); h += `<p><button data-act="oc" ${left > 0 ? 'disabled' : ''}>Overclock${(b.oc || 0) > G.time ? ' (running)' : left > 0 ? ' (' + left + 's)' : ''}</button> <small>Triple speed for 15s.</small></p>`; }
  return h;
}
// ---------- per-frame + drawing ----------
function tickM2(dt) {
  const p = G.p; G.m2T = (G.m2T || 0) - dt;
  if (G.m2T <= 0) { G.m2T = 1; p.pets = p.pets || {}; for (const id in PETS) if (!p.pets[id] && PETS[id].ok()) { p.pets[id] = 1; bump('pets'); if (!p.pet) p.pet = id; banner(PETS[id].n.toUpperCase() + ' JOINS YOU', PETS[id].how + ' ' + PETS[id].d); sfx('level'); } $('buffs').textContent = Object.keys(G.buffs || {}).filter(b => G.buffs[b] > G.time).map(b => BUFFS[b][0] + ' ' + Math.ceil((G.buffs[b] - G.time) / 60) + 'm').join(' · '); }
  tickPet(dt);
  if (G.haul && G.haul.length) { for (const h of G.haul) { h.t += dt / 1.2; h.x = h.sx + (h.tx - h.sx) * h.t; h.y = h.sy + (h.ty - h.sy) * h.t - Math.sin(h.t * Math.PI) * 14; if (Math.random() < .5) G.fx.push({ x: h.x, y: h.y, vx: 0, vy: 4, life: .3, col: '#9be3e8', g: 0, sz: 1 }); } G.haul = G.haul.filter(h => h.t < 1); }
}
function drawM2(ox, oy, t) {
  if (G.map === G.over) {
    for (const b of G.builds) { const n = (b.tier || 1) - 1, x = Math.round(b.x - ox), y = Math.round(b.y - oy); if (x < -20 || y < -20 || x > VW + 20 || y > VH + 40) continue; for (let i = 0; i < n; i++) { X.fillStyle = '#1a1423'; X.fillRect(x - n * 2 + i * 5 - 1, y + 3, 4, 4); X.fillStyle = '#f2c14e'; X.fillRect(x - n * 2 + i * 5, y + 4, 2, 2); } if ((b.oc || 0) > G.time && Math.random() < .5) G.fx.push({ x: b.x + rnd(-6, 6), y: b.y - rnd(4, 16), vx: 0, vy: -20, life: .4, col: '#e58b3a', g: 0, sz: 2 }); }
    for (const h of G.haul || []) { const x = Math.round(h.x - ox), y = Math.round(h.y - oy); X.fillStyle = '#4fb3bf'; X.fillRect(x - 2, y - 1, 5, 3); X.fillRect(x - 1, y - 2, 3, 5); X.fillStyle = '#ffffff'; X.fillRect(x, y, 1, 1); }
  }
  const P = G.pet, k = G.p.pet; if (!P || !k) return; const x = Math.round(P.x - ox), y = Math.round(P.y - oy + Math.sin(t * 5) * (k === 'tuft' ? .5 : 2));
  if (k === 'mote') { X.fillStyle = '#e58b3a'; X.fillRect(x - 2, y - 1, 5, 3); X.fillRect(x - 1, y - 2, 3, 5); X.fillStyle = '#ffe9a6'; X.fillRect(x - 1, y - 1, 3, 3); X.fillStyle = '#ffffff'; X.fillRect(x, y, 1, 1); if (Math.random() < .3) G.fx.push({ x: P.x, y: P.y, vx: rnd(-4, 4), vy: 6, life: .4, col: '#f2c14e', g: 0, sz: 1 }); }
  else { let s = SPR.pet[k]; if (G.p.face < 0) s = flip(s); if (k === 'tuft') X.drawImage(SPR.shadow[0], x - 4, y - 2); X.drawImage(s, x - 4, y - s.height + 1); }
}
FEATS.push(['trink', 'Magpie', 'Find 5 trinkets', () => [st('trinkets'), 5], 200], ['pets', 'Good Company', 'Find all 3 companions', () => [st('pets'), 3], 600, 1], ['tier3', 'Master Builder', 'Raise a building to tier 3', () => [st('tier3'), 1], 500, 1], ['meals', 'Well Fed', 'Eat 10 cooked meals', () => [st('meals'), 10], 200], ['chain', 'Assembly Line', 'Have workshops supply each other 20 times', () => [st('chains'), 20], 300]);
