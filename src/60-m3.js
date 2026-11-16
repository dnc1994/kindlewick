// Milestone 3, the rest: codex and museum, events (Gloom tides, a wandering trader, festivals), Underglow second pass.
// ---------- codex ----------
const CODEX_MOBS = () => Object.keys(MOBS).filter(k => k !== 'tuftle');
const codexN = () => CODEX_MOBS().filter(k => st('k_' + k)).length, museumN = () => Object.keys(ITEMS).filter(i => st('mu_' + i)).length;
const CODEX_R = [[8, 'dmg', 5, '+5% damage'], [16, 'dmg', 5, '+5% damage'], [24, 'crit', 4, '+4% critical chance']], MUSEUM_R = [[10, 'hp', 1, '+1 heart'], [25, 'glow', 10, '+10% Glow'], [40, 'xp', 10, '+10% experience'], [55, 'hp', 2, '+2 hearts']];
function m3Bonus(stat) { let v = 0; const c = codexN(), mu = st('museum'); for (const [n, s, a] of CODEX_R) if (s === stat && c >= n) v += a; for (const [n, s, a] of MUSEUM_R) if (s === stat && mu >= n) v += a; return v; }
function codexHTML() {
  const c = codexN(), all = CODEX_MOBS(); let h = `<b>Creatures</b> <small>${c}/${all.length} met and beaten</small><div class="grid" style="margin:6px 0">` + all.map(k => st('k_' + k) ? `<div class="slot" data-tip="${MOBS[k].n}: ${st('k_' + k)} beaten"><img src="${urlOf(SPR[k])}" style="width:28px;image-rendering:pixelated"><span>${fmt(st('k_' + k))}</span></div>` : '<div class="slot dim">?</div>').join('') + '</div>';
  h += CODEX_R.map(([n, , , t]) => `<span class="cost ${c >= n ? '' : 'no'}">${c >= n ? '&#10003;' : n + ' kinds:'} ${t}</span>`).join(' ');
  const f = Object.keys(ITEMS).filter(i => st('g_' + i)).length; h += `<hr><b>Finds</b> <small>${f}/${Object.keys(ITEMS).length} things found. Build a Museum to put them on display.</small>`;
  return h + `<hr><b>Places</b><br>` + Object.keys(REALM).map(k => `<span class="cost ${st('dk_' + k) ? '' : 'no'}">${st('dk_' + k) ? '&#10003; ' : ''}${DKINDS[k].n}</span>`).join(' ') + [1, 2, 3].map(t => `<span class="cost ${st('d' + t) ? '' : 'no'}">${st('d' + t) ? '&#10003; ' : ''}${DUNGEONS[t].n}</span>`).join(' ');
}
// ---------- museum ----------
BUILD.museum = { n: 'Museum', d: 'Put one of everything you find on display. The collection pays you back, for good.', cost: { plank: 12, brick: 8, glass: 4 }, kind: 'museum', light: 40 };
SPR.museum = mk(['......kkkk......', '....kkyyyykk....', '..kkWWWWWWWWkk..', '.kWWWWWWWWWWWWk.', 'kkkkkkkkkkkkkkkk', '.kWkWWkWWkWWkWk.', '.kWkWWkccWWWkWk.', '.kWkWWkccWWWkWk.', '.kWkWWkWWkWWkWk.', '.kWkWWkWWkWWkWk.', 'kSSSSSSSSSSSSSSk', 'kkkkkkkkkkkkkkkk']);
function museumGive(id) { if (st('mu_' + id) || count(id) < 1) return false; G.inv[id]--; bump('mu_' + id); bump('museum'); const n = st('museum'); for (const [need, , , t] of MUSEUM_R) if (n === need) { banner('THE COLLECTION GROWS', t + ', for good'); G.p.hp = Math.min(maxHP(), G.p.hp + 1); } return true; }
function museumAll() { let n = 0; for (const i in ITEMS) if (museumGive(i)) n++; if (n) { sfx('level'); toast('tome', 0, n + ' new exhibit' + (n > 1 ? 's' : '') + ' on display'); } else sfx('nope'); UI.dirty = true; }
function museumHTML() {
  const n = st('museum'), ids = Object.keys(ITEMS), can = ids.filter(i => !st('mu_' + i) && count(i) > 0).length;
  let h = `<p><b>${n}/${ids.length}</b> exhibits. <button data-act="mdonall" ${can ? '' : 'disabled'}>Display everything new (${can})</button></p><p>` + MUSEUM_R.map(([need, , , t]) => `<span class="cost ${n >= need ? '' : 'no'}">${n >= need ? '&#10003;' : need + ':'} ${t}</span>`).join(' ') + '</p><div class="grid">';
  for (const i of ids) h += st('mu_' + i) ? `<div class="slot" data-tip="${ITEMS[i].n}">${img(i)}</div>` : count(i) > 0 ? `<div class="slot sel" data-act="mdon:${i}" data-tip="Display ${ITEMS[i].n} (uses one)">${img(i)}<span>+</span></div>` : `<div class="slot dim" data-tip="${st('g_' + i) ? ITEMS[i].n + ' (none in the bag)' : 'Not found yet'}">?</div>`;
  return h + '</div>';
}
// ---------- events ----------
const TRADE_POOL = [['luminite', 2, 260], ['amber', 2, 200], ['deepgem', 2, 220], ['cog', 2, 220], ['crest', 2, 220], ['glyph', 2, 220], ['glowstone', 1, 300], ['torch', 6, 90], ['feast', 1, 240], ['ironbar', 4, 120], ['goldbar', 2, 200]];
SPR.trader = tintSpr(SPR.folk.pip, '#4fb3bf', .4); Object.assign(PSPR, { trader: () => SPR.trader }); PLABEL.trader = 'TRADE'; PSTRIKE.trader = () => UI.open('trader');
function traderStock() { const r = mulberry(G.seed + G.day * 53), a = TRADE_POOL.slice(); shuffle(a, r); return a.slice(0, 4); }
function traderHTML() { const sold = G.sold || {}; return '<p><i>"I walk where the light is. Yours carries a long way."</i></p>' + traderStock().map(([id, n, pr], i) => `<div class="row">${img(id)}<div class="g"><b>${ITEMS[id].n}</b> x${n}<br><small>${ITEM_DESC[id] || ''}</small></div><span class="cost ${G.glow >= pr ? '' : 'no'}">${img('glow', 's')}${pr}</span><button data-act="tbuy:${i}" ${G.glow >= pr && !sold[i] ? '' : 'disabled'}>${sold[i] ? 'Sold' : 'Buy'}</button></div>`).join('') + '<p class="dim">Gone at dusk. Back the day after tomorrow with something else.</p>'; }
function traderBuy(i) { const [id, n, pr] = traderStock()[i]; G.sold = G.sold || {}; if (G.sold[i] || G.glow < pr) { sfx('nope'); return; } G.glow -= pr; G.sold[i] = 1; addItem(id, n); bump('trades'); sfx('chest'); UI.dirty = true; }
const FESTS = [['plots', 10, 'Ten plots lit'], ['plots', 25, 'Half the land lit'], ['plots', 49, 'The whole land lit'], ['wonders', 5, 'Every wonder awake'], ['sunlit', 1, 'The sun is up'], ['seals', 6, 'Six seals broken']];
function tickEvents(dt) {
  const m = G.over, p = G.p, t = G.tod, pt = G.ptod === undefined ? t : G.ptod; G.ptod = t; G.evT = (G.evT || 0) - dt;
  if (pt < .6 && t >= .6 && G.trader) { kill(m, G.trader); G.trader = null; if (G.map === m) toast('tome', 0, 'The trader packs up and walks on.'); }
  // A tide is remembered in the save by the day it began, so reloading mid-tide or a jump in the clock cannot lose it or its reward.
  if (t >= .6 && G.day >= 3 && G.day % 3 === 0 && st('tideLast') !== G.day) { G.stats.tideLast = G.day; G.stats.tideDay = G.day; banner('GLOOM TIDE', 'They come in numbers tonight, light or no light. Hold until dawn'); sfx('nope'); G.shake = .4; }
  if (st('tideDay') && G.day > st('tideDay')) { G.stats.tideDay = 0; bump('tides'); bump('tideChest'); banner('THE TIDE EBBS', 'Dawn. A chest has washed up beside the Hearth'); sfx('level'); }
  G.tide = st('tideDay') ? 1 : 0;
  if (G.tide && G.map === m && darkness() > .3) { G.tideT = (G.tideT || 0) - dt; if (G.tideT <= 0) { G.tideT = 2.6; const a = rnd(6.28), x = p.x + Math.cos(a) * 110, y = p.y + Math.sin(a) * 90, pl = plotAt(Math.floor(x / TS), Math.floor(y / TS)); if (pl && pl.owned && !solid(m, Math.floor(x / TS), Math.floor(y / TS)) && m.ents.filter(e => e.t === 'mob' && e.tide && !e.dead).length < 10) { const pool = BIOME_MOBS[pl.biome].filter(k => MOBS[k].dmg), q = spawnMob(m, pool.length ? pick(pool) : 'gloomling', x, y, { wasHit: true, tide: 1 }); if (Math.random() < .12) { q.elite = true; q.hp *= 6; q.mhp = q.hp; } burst(x, y - 4, ['#6f4a9c', '#3a2548'], 12, 50); } } }
  if (G.evT > 0) return; G.evT = .5; envTick2();
  if (st('tideChest') > 0 && !m.ents.some(e => e.src === 'tide' && !e.dead && !e.open)) { const h = G.builds.find(b => b.k === 'hearth') || { tx: 42, ty: 42 }; let best = null, bd = 1e9; for (let y = h.ty - 9; y <= h.ty + 9; y++) for (let x = h.tx - 9; x <= h.tx + 9; x++) { const i = y * WORLD + x, t = m.tiles[i], d = Math.hypot(x - h.tx, y - (h.ty + 1.5)); if ((t === T_LAND || t === T_GRASS) && !m.occ[i] && d >= 1.4 && d < bd && plotAt(x, y) && plotAt(x, y).owned) { bd = d; best = [x, y]; } } if (best) { put(m, { t: 'chest', tier: dtier(), src: 'tide', open: false }, best[0], best[1]); burst(best[0] * TS + 8, best[1] * TS + 4, ['#9be3e8', '#f2c14e'], 16, 60); } }
  const tb = $('torchb'); if (tb) tb.style.display = (G.map.under || G.map.dig) && count('torch') ? '' : 'none';
  if (!G.trader && t > .02 && t < .55 && G.day % 2 === 1 && G.day > 1) { for (const [x, y] of [[45, 44], [46, 44], [45, 46], [39, 44], [38, 45], [46, 47]]) if (m.tiles[y * WORLD + x] === T_LAND && !m.occ[y * WORLD + x]) { G.trader = put(m, { t: 'pillar', kind: 'trader' }, x, y); G.sold = {}; if (G.map === m) toast('tome', 0, 'A wandering trader has set up by the Hearth.'); break; } }
  const fm = st('fest'); FESTS.forEach(([k, n, why], i) => { if (!(fm >> i & 1) && st(k) >= n) { G.stats.fest = st('fest') | 1 << i; G.festT = G.time + 180; banner('FESTIVAL', why + '. Every workshop runs at double speed for three minutes'); sfx('level'); } });
  if ((G.festT || 0) > G.time && G.map === m) for (let i = 0; i < 2; i++) { const x = (38 + rnd(9)) * TS, y = (40 + rnd(6)) * TS, c = pick(['#f2c14e', '#e79ac0', '#9be3e8', '#8fd06a']); for (let j = 0; j < 14; j++) { const a = j / 14 * 6.28; G.fx.push({ x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, life: .7, col: c, g: 40, sz: 2 }); } }
}
// ---------- Underglow second pass: cave tiles, creatures of its own, crystal gardens ----------
RT.under = { floor: RT.mine.floor.map(c => tintSpr(c, '#16343c', .5)), wall: tintSpr(RT.mine.wall, '#2a6470', .55) };
MOBS.crawler = { n: 'Pale Crawler', hp: 18, dmg: 2, spd: 44, ai: 'chase', xp: 12, sh: 1, drops: [['amber', 1, 1, .25], ['glow', 5, 9, 1]] }; SPR.crawler = tintSpr(SPR.gloomling, '#d8e6e8', .7);
MOBS.lampeater = { n: 'Lampeater', hp: 30, dmg: 2, spd: 18, ai: 'chase', xp: 18, sh: 2, drops: [['luminite', 1, 1, .3], ['glow', 8, 14, 1]] }; SPR.lampeater = tintSpr(SPR.bogtoad, '#1a1423', .65);
function underGarden(m, pl, ox, oy) { if (pl.ring === 0 || (pl.feat && pl.feat.k === 'wonder') || (pl.i * 7 + G.seed) % 4) return; const W = m.w; for (const [dx, dy, k] of [[0, 0, 'luminite'], [-1, 0, 'glowshroom'], [1, 0, 'glowshroom'], [0, -1, 'luminite'], [0, 1, 'amber'], [-1, 1, 'glowshroom'], [1, -1, 'amber']]) { const x = ox + 5 + dx, y = oy + 5 + dy, i = y * W + x; if (dfree(m, x, y) && !G.umined.s[i]) m.seeded.push([i, put(m, { t: 'node', k, hp: NODES[k].hp, hit: 0, gild: k !== 'glowshroom' }, x, y)]); } const q = dpick(m, ox + 3, oy + 6, ox + 8, oy + 8); if (q) { const e = dmob(m, 'lampeater', q[0], q[1], 1.4); e.elite = true; e.hp *= 6; e.mhp = e.hp; } }
function underTick(m, dt) {
  const p = G.p, L = G.stats.utorch || []; if (!L.length) return;
  for (const e of m.ents) if (e.k === 'lampeater' && !e.dead && Math.hypot(p.x - e.x, p.y - e.y) > 90) { e.lt = (e.lt || 0) - dt; if (e.lt <= 0) { e.lt = 1; e.tg = null; let bd = 170; for (const o of m.ents) if (o.kind === 'torch' && !o.dead && L.includes(o.ty * m.w + o.tx)) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; e.tg = o; } } }
    const o = e.tg; if (!o || o.dead) continue; const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 20) { kill(m, o); const i = L.indexOf(o.ty * m.w + o.tx); if (i >= 0) L.splice(i, 1); e.hp = Math.min(e.mhp, e.hp + 10); e.tg = null; burst(o.x, o.y - 8, ['#1a1423', '#f2c14e'], 12, 50); if (Math.hypot(p.x - o.x, p.y - o.y) < 260) { float(p.x, p.y - 28, 'A LAMPEATER ATE A TORCH', '#e0584e'); sfx('nope'); } } else moveEnt(e, dx / d * 26 * dt, dy / d * 26 * dt, m, 3); }
}
FEATS.push(['codex', 'Naturalist', 'Meet and beat 20 kinds of creature', () => [codexN(), 20], 600], ['museum', 'Curator', 'Put 40 things on display', () => [st('museum'), 40], 1200], ['tide', 'Breakwater', 'See a Gloom tide through to dawn', () => [st('tides'), 1], 300], ['trade', 'Good Customer', 'Buy from the wandering trader 5 times', () => [st('trades'), 5], 200]);
// ---------- quest tracker: the main quest, what this place wants, and what the villagers are asking for ----------
function questHTML() {
  const q = QUESTS[G.quest], m = G.map, L = [];
  if (q) { const [c, n] = q.c(); L.push(`<div><b>${q.t}</b> <span class="dim">${Math.min(c, n)}/${n}</span><small>${q.d}</small></div>`); } else L.push('<div><b>The land is lit.</b><small>Thank you for playing.</small></div>');
  let o = null;
  if (m.dig) { const S = rs('mine'), n = Object.keys(S.ls).length; o = S.boss ? null : n < 3 ? ['Lodestones', n, 3, 'Follow the hum and break them'] : ['The Lodemaw', 0, 1, 'Its den at the bottom is open']; }
  else if (m.realm) { const S = rs(m.realm), n = sealsOf(S); o = S.boss ? null : n < 3 ? ['Seals', n, 3, { temple: 'Rest on the gold tile in each chamber', vault: 'One at the top of each hall', maze: 'One at the end of each wing. Stay unseen' }[m.realm]] : [MOBS[REALM[m.realm].boss].n, 0, 1, 'The inner door is open']; }
  else if (m.under) o = st('sunlit') ? null : st('shards') < 5 ? ['Sun shards', st('shards'), 5, 'One under every awakened wonder'] : ['The Buried Sun', 0, 1, 'Under the Hearth'];
  else if (m.story === 3 && m.boss && !m.boss.dead) o = m.boss.shield ? ['Veins cut', m.cut || 0, 4, 'The Heart is shielded until all four are cut'] : ['The Gloom Heart', 0, 1, 'It can be hurt now'];
  else if (m.story && m.boss && !m.boss.dead) o = [MOBS[m.boss.k].n, 0, 1, m.story === 1 ? 'Burn a way through the roots' : 'Outrun the fire to the last hall'];
  if (o) L.push(`<div><b style="color:var(--cyan,#9be3e8)">${m.name || 'Here'}</b><br>${o[0]} <span class="dim">${o[1]}/${o[2]}</span><small>${o[3]}</small></div>`);
  if (G.tide) L.push('<div><b style="color:#e0584e">Gloom tide</b><small>Hold until dawn</small></div>');
  if (st('tideChest') > 0) L.push('<div><b style="color:#9be3e8">Tide chest</b><small>Washed up beside the Hearth. Go and open it.</small></div>');
  if (G.trial) L.push('<div><b style="color:#e0584e">Wonder trial</b><small>Stay close and hold them off</small></div>');
  if (st('wonders') < outerNeed() && st('plots') >= 6) L.push(`<div><b style="color:#f2c14e">The outer lands</b> <span class="dim">${st('wonders')}/${outerNeed()}</span><small>They will not kindle until that many wonders are awake.</small></div>`);
  let n = 0; for (const id in FOLK) { const s = n < 3 && vqStep(id); if (s) { const [c, q] = vqProg(id, s); n++; L.push(`<div><b style="color:${c >= q ? 'var(--green,#8fd06a)' : '#e79ac0'}">${FOLK[id].n}</b> <span class="dim">${Math.min(c, q)}/${q}</span><small>${s[3]}</small></div>`); } }
  for (const id in FOLK) if (met(id) && !helped(id) && n < 3) { n++; const a = FOLK[id].ask, ok = canAfford(a); L.push(`<div><b style="color:${ok ? 'var(--green,#8fd06a)' : '#e79ac0'}">${FOLK[id].n} asks</b>${ok ? ' <span class="dim">ready to give</span>' : ''}<br>` + Object.keys(a).map(i => `${img(i, 's')}<span class="${count(i) >= a[i] ? '' : 'dim'}">${Math.min(count(i), a[i])}/${a[i]}</span>`).join(' ') + '</div>'); }
  return L.join('');
}
// ---------- overworld shrines that replace the push-stone ones: catch the wisp, the night bloom, the cold ring ----------
MOBS.shrinewisp = { n: 'Shrine Wisp', hp: 3, dmg: 0, spd: 70, ai: 'flee', xp: 20, sh: 1, drops: [['glow', 20, 30, 1]] }; SPR.shrinewisp = tintSpr(SPR.glint, '#9be3e8', .6);
SPR.moonbud = [tintSpr(SPR.glowshroom, '#3b2f4a', .7), tintSpr(SPR.glowshroom, '#ffffff', .45)];
Object.assign(PSPR, { moonbud: () => SPR.moonbud[darkness() > .4 ? 1 : 0], hintstone: () => SPR.menhir }); PLABEL.moonbud = 'TOUCH'; PLABEL.hintstone = 'READ';
PSTRIKE.moonbud = e => { const pl = G.plots[e.plot]; if (pl.solved) return; if (darkness() > .4) { burst(e.x, e.y - 8, ['#ffffff', '#9be3e8', '#b58ad6'], 24, 80); e.lit = true; solve(pl); } else { float(e.x, e.y - 22, 'CLOSED TIGHT. IT WAITS FOR NIGHT', '#b58ad6'); sfx('nope'); } };
PSTRIKE.hintstone = e => { toast('tome', 0, 'A ring of cold stones. It wants a light built inside it: a Lamp Post, a Kiln, anything that gives light.'); note(2); };
function spawnEnv2(plot, f, P) {
  const cx = plot.px * PLOT + 6, cy = plot.py * PLOT + 6;
  if (f.type === 'C') { for (const [x, y] of [[3, 3], [9, 3], [3, 9], [9, 9]]) P({ t: 'pillar', kind: 'menhir' }, x, y); if (!plot.solved) { const e = spawnMob(G.over, 'shrinewisp', cx * TS + 8, cy * TS + 8, { guard: true, one: true, wisp: plot.i, onDie: () => { if (!plot.solved) solve(plot); } }); e.hp = e.mhp = f.tier > 1 ? 5 : 3; } }
  else if (f.type === 'N') { for (const [x, y] of [[4, 4], [8, 4], [4, 8], [8, 8], [6, 3], [6, 9]]) P({ t: 'pillar', kind: 'menhir' }, x, y); P({ t: 'pillar', kind: 'moonbud', lit: !!plot.solved }, 6, 5); }
  else { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; P({ t: 'pillar', kind: i === 6 ? 'hintstone' : 'menhir' }, 6 + Math.round(Math.cos(a) * 3), 6 + Math.round(Math.sin(a) * 3)); } }
}
function envTick2() {
  const m = G.over;
  for (const pl of G.plots) { const f = pl.feat; if (!f || f.k !== 'shrine' || !pl.owned || pl.solved) continue; const cx = (pl.px * PLOT + 6) * TS + 8, cy = (pl.py * PLOT + 6) * TS + 8;
    if (f.type === 'K') { if (G.builds.some(b => BUILD[b.k].light && Math.abs(b.tx - (pl.px * PLOT + 6)) <= 2 && Math.abs(b.ty - (pl.py * PLOT + 6)) <= 2)) solve(pl); }
    else if (f.type === 'C') { const w = m.ents.find(e => e.wisp === pl.i && !e.dead); if (w && Math.hypot(w.x - cx, w.y - cy) > 5.5 * TS) { burst(w.x, w.y - 4, ['#9be3e8', '#ffffff'], 10, 50); w.x = cx; w.y = cy; burst(cx, cy - 4, ['#9be3e8', '#ffffff'], 10, 50); } } }
}
// ---------- night: the Gloom comes for whatever is not in the light ----------
const isNight = () => G.tod > .64 && G.tod < .94;
function nightSpawn(m, owned) {
  const p = G.p, alive = m.ents.filter(e => e.t === 'mob' && e.night && !e.dead).length; if (G.safe || alive >= Math.min(10, 3 + owned.length / 3 + G.day * .3)) return;
  for (let i = 0; i < 8; i++) { const a = rnd(6.28), d = rnd(105, 175), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * .8, tx = Math.floor(x / TS), ty = Math.floor(y / TS), pl = plotAt(tx, ty);
    if (!pl || !pl.owned || solid(m, tx, ty) || nearLamp(tx, ty)) continue; const pool = BIOME_MOBS[pl.biome].filter(k => MOBS[k].dmg), k = Math.random() < (G.p.relics.dawn ? .4 : .65) || !pool.length ? 'gloomling' : pick(pool);
    const q = spawnMob(m, k, x, y, { night: 1, wasHit: !nearLamp(Math.floor(p.x / TS), Math.floor(p.y / TS)) }); if (Math.random() < .06) { q.elite = true; q.hp *= 6; q.mhp = q.hp; } burst(x, y - 4, ['#6f4a9c', '#3a2548'], 10, 40); return; }
}
function nightTick(dt) {
  const m = G.over, p = G.p; if (G.map !== m) { G.safe = false; return; }
  { const was = G.safe; G.safe = isNight() && nearLamp(Math.floor(p.x / TS), Math.floor(p.y / TS)); if (isNight() && G.nightOn && was !== G.safe) float(p.x, p.y - 30, G.safe ? 'IN THE LIGHT. SAFE' : 'OUT OF THE LIGHT', G.safe ? '#f2c14e' : '#b58ad6'); }
  if (isNight()) { G.burnT = (G.burnT || 0) - dt; if (G.burnT <= 0) { G.burnT = .3; for (const e of m.ents) if (e.t === 'mob' && !e.dead && MOBS[e.k].dmg && !e.guard && !e.tide && !e.boss && nearLamp(Math.floor(e.x / TS), Math.floor(e.y / TS))) { e.hp -= e.mhp * .34; e.hit = .1; burst(e.x, e.y - 5, ['#f2c14e', '#ffe9a6'], 4, 40); if (e.hp <= 0) { burst(e.x, e.y - 5, ['#f2c14e', '#ffe9a6', '#6f4a9c'], 12, 60); kill(m, e); } } }
    if (!G.nightOn) { G.nightOn = 1; toast('tome', 0, 'Night. The Gloom comes for whatever is not in the light. By the Hearth or a Lamp Post, nothing will touch you.'); } G.nightT = (G.nightT || 0) - dt; if (G.nightT <= 0) { G.nightT = G.tide ? 3.5 : 2.4; nightSpawn(m, G.plots.filter(p => p.owned)); } }
  else if (G.nightOn && G.tod < .6) { G.nightOn = 0; let n = 0; for (const e of m.ents) if (e.t === 'mob' && e.night && !e.dead) { burst(e.x, e.y - 5, ['#f2c14e', '#ffe9a6', '#6f4a9c'], 12, 60); kill(m, e); n++; } if (n) toast('tome', 0, 'Dawn. What is left of the night burns off.'); }
}
// ---------- placing: say why a spot is refused; one definition of "in the light" ----------
function placeWhy(k, tx, ty) {
  const m = G.over, pl = plotAt(tx, ty), i = ty * WORLD + tx, lx = tx % PLOT, ly = ty % PLOT;
  if (!pl || !pl.owned) return 'NOT YOUR LAND YET'; if (k === 'bridge') return 'BRIDGES GO ON WATER';
  if (m.tiles[i] === T_WATER || m.tiles[i] === T_ICE || m.tiles[i] === T_PAD) return 'WATER'; if (m.tiles[i] !== T_LAND && m.tiles[i] !== T_GRASS) return 'NOT SOLID GROUND';
  if (m.occ[i]) return 'SOMETHING IS HERE'; if (featBlocked(pl, lx, ly)) return pl.feat.k === 'dungeon' ? 'TOO CLOSE TO THE DOOR' : pl.feat.k === 'shrine' && !pl.solved ? 'SHRINE GROUND. SOLVE IT FIRST' : 'TOO CLOSE';
  if (Math.floor(G.p.x / TS) === tx && Math.floor(G.p.y / TS) === ty) return 'YOU ARE STANDING HERE'; return 'CANNOT BUILD HERE';
}
function nearLamp(tx, ty) { if (G.lsT !== G.time) { G.lsT = G.time; G.lsS = lightSources(); } return isLit(tx, ty, G.lsS); }
// How much ground a feature really needs kept clear. A door or a cache needs its doorstep, not the whole plot.
function featBlocked(pl, lx, ly) {
  const f = pl.feat; if (!f) return false; const dx = lx - 6, dy = ly - 6, d = Math.hypot(dx, dy);
  if (f.k === 'dungeon') return Math.abs(dx) <= 1 && dy >= -1 && dy <= 2;
  if (f.k === 'cache') return d <= 1.5; if (f.k === 'wonder') return d <= 3.5;
  if (f.k === 'shrine') return f.type === 'K' ? false : pl.solved ? d <= 1.5 : lx >= 2 && lx <= 10 && ly >= 2 && ly <= 10;
  return lx >= 2 && lx <= 10 && ly >= 2 && ly <= 10;
}
