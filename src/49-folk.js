// Villagers ("Sparks"): lost folk you free, who move in, change how the base works and have something to say.
// stats: v_<id> = 1 once they have joined, 2 once their request is done.
const FOLK = {
  tallow: { n: 'Tallow', role: 'Carpenter', c: ['#d9a066', '#8a5a3c'], home: 'workbench', perk: 'Workbenches take standing orders (the &infin; button): they keep crafting on their own.', ask: { plank: 30, rope: 10 }, perk2: 'Workbenches are 25% faster.', hint: 'Lost somewhere in the lands next to home.',
    say: ['I forgot my own name for a while. Then I saw a workbench and it came back. Funny, that.', 'Listen. Hammers. That is what a place sounds like when it is being remembered.', 'I measured the whole valley this morning. It is all still here. Imagine.'], thanks: 'Those planks will be a roof by winter. You will see.' },
  marrow: { n: 'Marrow', role: 'Cook', c: ['#e79ac0', '#b56a94'], home: 'hearth', perk: 'The Hearth takes standing orders, and food restores 1 extra heart.', ask: { berry: 30, fish: 8 }, perk2: 'Food restores twice as much.', hint: 'Lost somewhere in the lands next to home.',
    say: ['You look thin. You are a candle, I know, but still.', 'People come back for two things: light and soup. You handle the first.', 'The pot has not been empty in a week. That is how you know a place is real.'], thanks: 'Sit. Eat. No, I know you cannot. Sit anyway.' },
  ashby: { n: 'Ashby', role: 'Smith', c: ['#9aa0a8', '#6b6f7a'], home: 'kiln', perk: 'Kilns take standing orders: they keep firing on their own.', ask: { ironbar: 15, coal: 20 }, perk2: 'Kilns are 25% faster.', hint: 'Something in the Root Hollow is holding on to someone.',
    say: ['The dark down there was warm, at least. I do not recommend it.', 'A forge wants company. So do I, though I would not say so.', 'I made a nail today that I am genuinely proud of.'], thanks: 'Good iron. I will not waste it.' },
  juniper: { n: 'Juniper', role: 'Gardener', c: ['#7fb860', '#4f8f4a'], home: 'garden', perk: 'Every garden harvest gives 1 extra.', ask: { fiber: 40, glowcap: 10 }, perk2: 'Gardens grow 50% faster.', hint: 'Asleep wherever the Elderbough sleeps.',
    say: ['I slept in the roots. The tree kept me. I think it thought I was a seed.', 'Things want to grow. Mostly you just have to stop forgetting to look.', 'There are bees again. I did not order bees. I am delighted.'], thanks: 'I will plant these where the light lands in the morning.' },
  pip: { n: 'Pip', role: 'Peddler', c: ['#f2c14e', '#e58b3a'], home: 'market', perk: 'Sells goods for Glow, restocked every morning. Market Stalls take standing orders.', ask: { goldbar: 5 }, perk2: 'Prices are 20% lower and the stock is bigger.', hint: 'Lost in the middle lands.',
    say: ['I had a whole cart once. I have a pocket now. We rebuild!', 'Buy something. Or do not. But look, at least. Looking is free.', 'Business is good. I have started making up prices I can be proud of.'], thanks: 'Capital! In both senses.' },
  wren: { n: 'Wren', role: 'Fisher', c: ['#5aa9e6', '#3a6ea5'], home: 'hearth', perk: 'Catches a fish for you about once a minute.', ask: { rope: 12, plank: 10 }, perk2: 'Catches twice as often, and sometimes a Sunfish.', hint: 'Lost in the middle lands.',
    say: ['I was following the river home. Then there was no river. Then no home.', 'Fish do not forget a place. They just wait for it to come back.', 'Caught one this morning older than both of us. Put it back. Felt right.'], thanks: 'A proper line at last. Watch this.' },
  bell: { n: 'Old Bell', role: 'Lamplighter', c: ['#f4ecd8', '#cfc6b8'], home: 'lamp', perk: 'Lamp Posts reach 2 tiles further.', ask: { glass: 10, coal: 30 }, perk2: 'Lamplight speeds work by 75% instead of 50%.', hint: 'Lost in the far lands.',
    say: ['I lit every lamp on the far road for forty years. Nobody told me they had gone out.', 'A lamp is a small thing. Put enough of them together and it is called a town.', 'I can see the next lamp from each lamp again. That is all I ever wanted.'], thanks: 'Clean glass. You would be amazed what a difference it makes.' },
  quill: { n: 'Quill', role: 'Scholar', c: ['#b58ad6', '#6f4a9c'], home: 'hearth', perk: '+15% experience, and the map shows what hides in the Gloom.', ask: { essence: 20, crystal: 5 }, perk2: '+30% experience, and a skill point as thanks.', hint: 'Lost in the far lands.',
    say: ['I wrote everything down so it would not be lost. Then I lost the book. Humbling.', 'I am starting a new book. Chapter one: a candle walks into the dark.', 'The maps are filling in. I keep having to add paper.'], thanks: 'Ink! Real ink. Stand back, I have a great deal to say.' }
};
SPR.fence = mk(['.kk....kk....kk.', 'ktnk..ktnk..ktnk', 'ktnkkkktnkkkktnk', 'ktnttttnnttttnnk', 'ktnkkkktnkkkktnk', 'ktnk..ktnk..ktnk', 'ktnkkkktnkkkktnk', 'ktnttttnnttttnnk', 'ktnkkkktnkkkktnk', 'ktnk..ktnk..ktnk', '.kk....kk....kk.']);
SPR.flowers = mk(['..km...ky...', '.kmwmkkywyk.', '..kmkgkkyk..', '...kgkgkgk..', '..kkkgkgkkk.', '.knnnnnnnnnk', '.knttttttnk.', '..knttttnk..', '..knnnnnnk..', '...kkkkkk...']);
SPR.bench = mk(['kkkkkkkkkkkkkkkk', 'kttttttttttttttk', 'knnnnnnnnnnnnnnk', 'kkkkkkkkkkkkkkkk', '.kttttttttttttk.', '.kkkkkkkkkkkkkk.', '.knk........knk.', '.knk........knk.', '.kkk........kkk.']);
SPR.banner = mk(['.kk.......', 'kyykkkkkk.', 'knkrrrrrrk', 'knkrrwwrrk', 'knkrwyywrk', 'knkrrwwrrk', 'knkrrrrrrk', 'knkrrkkrrk', 'knkrk..krk', 'knkk....kk', 'knk.......', 'knk.......', 'knk.......', 'knk.......', 'knk.......', 'knk.......', 'kkk.......']);
const STAFF = { workbench: 'tallow', kiln: 'ashby', hearth: 'marrow', market: 'pip' };
const FOLK_ROWS = ['...kkkk...', '..khhhhk..', '.khhhhhhk.', '.khwwwwhk.', '.khwkwkhk.', '.khwwwwhk.', '..khhhhk..', '.kHhhhhHk.', '.kHhyfhHk.', '.kHhhhhHk.', '..kHHHHk..', '..kn..nk..', '..kk..kk..'];
SPR.folk = {}; for (const id in FOLK) SPR.folk[id] = mk(FOLK_ROWS, { h: FOLK[id].c[0], H: FOLK[id].c[1] });
SPR.cocoon = mk(FOLK_ROWS, { h: 'P', H: 'V', w: 'K', y: 'p', f: 'p', n: 'V' });
const met = id => st('v_' + id) > 0, helped = id => st('v_' + id) > 1;
const staffed = k => STAFF[k] && met(STAFF[k]);
const litBonus = () => helped('bell') ? 1.75 : 1.5;
const folkSpeed = k => (k === 'workbench' && helped('tallow')) || (k === 'kiln' && helped('ashby')) ? 1.25 : 1;
function assignSparks() { // called from genWorld, after features and wonders are placed
  const r = mulberry(G.seed ^ 0xf01c), give = (ring, ids) => { const c = shuffle(G.plots.filter(p => p.ring === ring && !p.feat && !p.spark), r); ids.forEach((id, i) => { if (c[i]) c[i].spark = id; }); };
  give(1, ['tallow', 'marrow']); give(2, ['pip', 'wren']); give(3, ['bell', 'quill']);
}
function spawnCocoon(plot) {
  if (!plot.spark || met(plot.spark)) return; const m = G.over, cx = Math.floor(plot.cx), cy = Math.floor(plot.cy);
  for (let r = 0; r < 8; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const tx = cx + i, ty = cy + j, k = ty * WORLD + tx;
    if (plotAt(tx, ty) === plot && (m.tiles[k] === T_LAND || m.tiles[k] === T_GRASS) && !m.occ[k]) { put(m, { t: 'cocoon', id: plot.spark, plot: plot.i }, tx, ty); return; }
  }
}
function folkHome(id, i) {
  const b = G.builds.find(b => b.k === FOLK[id].home) || G.builds[0], a = (i || 0) * 1.3 + 1;
  return b.k === 'hearth' ? { x: b.x + Math.cos(a) * 26, y: b.y + 18 + Math.sin(a) * 10 } : { x: b.x + 12, y: b.y + 12 };
}
function spawnNpc(id) { const i = Object.keys(FOLK).indexOf(id), h = folkHome(id, i); G.over.ents.push({ t: 'npc', id, x: h.x, y: h.y, i, tm: rnd(6), wt: 0, face: 1, gx: h.x, gy: h.y }); }
function spawnFolk() { for (const id in FOLK) if (met(id)) spawnNpc(id); }
function joinFolk(id, x, y) {
  if (met(id)) return; const f = FOLK[id]; bump('v_' + id); bump('folk');
  banner(f.n.toUpperCase() + ' JOINS YOU', f.role + ' &middot; find them near the Hearth'); say(f.n + ': “' + f.say[0] + '”'); sfx('level'); gainXP(40); relight();
  if (x !== undefined) burst(x, y - 6, ['#f2c14e', '#ffe9a6', '#b58ad6', '#ffffff'], 40, 110);
  spawnNpc(id); if (G.map === G.over && x !== undefined) { const n = G.over.ents[G.over.ents.length - 1]; n.x = x; n.y = y + 4; }
}
function freeSpark(e) { kill(G.over, e); G.shake = .3; joinFolk(e.id, e.x, e.y); }
function tickNpc(e, dt) {
  const p = G.p, m = G.over; e.tm += dt; e.wt -= dt;
  if (Math.hypot(p.x - e.x, p.y - e.y) < 30) { e.face = p.x > e.x ? 1 : -1; e.mv = 0; return; }
  if (e.wt <= 0) { e.wt = rnd(2, 6); const h = folkHome(e.id, e.i); e.gx = h.x + rnd(-16, 16); e.gy = h.y + rnd(-10, 10); if (Math.hypot(h.x - e.x, h.y - e.y) > 400) { e.x = h.x; e.y = h.y; } }
  const dx = e.gx - e.x, dy = e.gy - e.y, d = Math.hypot(dx, dy); e.mv = d > 3 ? 1 : 0;
  if (e.mv) { const s = (d > 80 ? 46 : 20) * dt; moveEnt(e, dx / d * s, dy / d * s, m, 3); if (Math.abs(dx) > 2) e.face = dx > 0 ? 1 : -1; }
}
function drawNpc(e, sx, sy, t) {
  let s = SPR.folk[e.id]; if (e.face < 0) s = flip(s); X.drawImage(SPR.shadow[1], sx - 6, sy - 2);
  X.drawImage(s, sx - 5, sy + 2 - 13 - (e.mv && Math.floor(e.tm * 8) % 2 ? 1 : 0));
  if (!helped(e.id) && canAfford(FOLK[e.id].ask) && Math.floor(t * 2) % 2) ptext(X, '!', sx, sy - 20, '#f2c14e');
}
// ---------- standing orders: a staffed workshop keeps one recipe going, leaving 20 of each ingredient ----------
function standing(b) {
  if (!b.order || !staffed(b.k)) return false; const r = RECIPES[b.order];
  for (const k in r.in) if (count(k) < r.in[k] + 20) { supply(k, b); return false; }
  pay(r.in); b.q.push({ r: b.order, n: 1 }); return true;
}
function setOrder(b, rid) { b.order = b.order === rid ? null : rid; sfx('tick'); }
// ---------- Pip's shop ----------
const SHOP_POOL = ['ironbar', 'glass', 'cloth', 'gear', 'rope', 'brick', 'coal', 'jam', 'goldbar', 'lens', 'crystal', 'essence', 'stew', 'glowstone', 'obsidian'];
function shopStock() { const r = mulberry(G.seed + G.day * 7919), n = helped('pip') ? 6 : 4, tier = st('plots') > 24 ? 15 : st('plots') > 10 ? 12 : 8; return shuffle(SHOP_POOL.slice(0, tier), r).slice(0, n); }
const shopPrice = it => Math.ceil(ITEMS[it].p * 3 * (helped('pip') ? .8 : 1));
function buyItem(it, n) { const c = shopPrice(it) * n; if (G.glow < c) { sfx('nope'); return; } G.glow -= c; addItem(it, n); sfx('coin'); }
// ---------- requests ----------
function giveAsk(id) {
  const f = FOLK[id]; if (!met(id) || helped(id) || !canAfford(f.ask)) { sfx('nope'); return; }
  pay(f.ask); G.stats['v_' + id] = 2; bump('helped'); if (id === 'quill') G.p.sp++; sfx('level'); gainXP(80); relight();
  banner(f.n.toUpperCase() + ' IS GRATEFUL', f.perk2); say(f.n + ': “' + f.thanks + '”');
}
function npcHTML(e) {
  const f = FOLK[e.id], line = helped(e.id) && Math.random() < .35 ? f.thanks : f.say[st('plots') < 10 ? 0 : st('plots') < 25 ? 1 : 2];
  let h = `<div class="row"><img class="ic" style="width:60px;height:78px" src="${urlOf(SPR.folk[e.id])}"><div class="g"><i>“${line}”</i></div></div>`;
  h += `<p><b>While ${f.n} is here:</b> ${f.perk}</p>`;
  if (helped(e.id)) h += `<p><b style="color:var(--gold)">Thanks to your help:</b> ${f.perk2}</p>`;
  else h += `<div class="row"><div class="g"><b>${f.n} asks for</b><br>${costHTML(f.ask)}<br><small>In return: ${f.perk2}</small></div><button data-act="give:${e.id}" ${canAfford(f.ask) ? '' : 'disabled'}>Give</button></div>`;
  if (e.id === 'pip') { h += `<hr><b>Today's stock</b> <small>changes each morning</small>`; for (const it of shopStock()) { const pr = shopPrice(it); h += `<div class="row">${img(it, 'b')}<div class="g"><b>${ITEMS[it].n}</b> <small>have ${count(it)}</small><br><span class="cost ${G.glow < pr ? 'no' : ''}">${img('glow', 's')}${pr}</span></div><button data-act="buy:${it}:1" ${G.glow >= pr ? '' : 'disabled'}>Buy 1</button><button data-act="buy:${it}:5" ${G.glow >= pr * 5 ? '' : 'disabled'}>Buy 5</button></div>`; } }
  return h;
}
function folkHTML() {
  const n = Object.keys(FOLK).filter(met).length; let h = `<p class="dim" style="margin:6px 0">${n}/8 have come home. Lost folk wait in the Gloom, marked ? before you kindle their land.</p>`;
  for (const id in FOLK) { const f = FOLK[id]; h += met(id) ? `<div class="row"><img class="ic" style="width:30px;height:39px" src="${urlOf(SPR.folk[id])}"><div class="g"><b>${f.n}</b> <small>${f.role}</small><br><small>${f.perk}${helped(id) ? ' ' + f.perk2 : ''}</small></div><span class="cost" style="color:${helped(id) ? 'var(--green)' : 'var(--dim)'}">${helped(id) ? '&#10003; helped' : 'has a request'}</span></div>` : `<div class="row"><img class="ic" style="width:30px;height:39px" src="${urlOf(SPR.cocoon)}"><div class="g"><b class="dim">???</b><br><small>${f.hint}</small></div></div>`; }
  return h;
}
function tickFolk(dt) {
  if (met('wren')) { G.wrenT = (G.wrenT === undefined ? 40 : G.wrenT) - dt; if (G.wrenT <= 0) { G.wrenT = helped('wren') ? 30 : 60; const it = helped('wren') && Math.random() < .06 ? 'sunfish' : 'fish'; addItem(it, 1, true); const n = G.map === G.over && G.over.ents.find(e => e.t === 'npc' && e.id === 'wren'); if (n) float(n.x, n.y - 20, '+1 ' + ITEMS[it].n, '#9be3e8'); } }
}
FEATS.push(['folk1', 'Not Alone', 'Bring a lost Spark home', () => [st('folk'), 1], 80], ['folk4', 'Neighbours', 'Bring 4 Sparks home', () => [st('folk'), 4], 300, 1], ['folk8', 'A Town', 'Bring all 8 Sparks home', () => [st('folk'), 8], 1500, 1], ['help4', 'Good Neighbour', 'Fulfil 4 requests', () => [st('helped'), 4], 400, 1]);
