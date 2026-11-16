// DOM interface: HUD, panels, toasts.
const costHTML = (cost, mult = 1) => Object.keys(cost).map(k => `<span class="cost ${count(k) < cost[k] * mult ? 'no' : ''}" data-tip="${ITEMS[k].n} (have ${count(k)})">${img(k, 's')}${cost[k] * mult}</span>`).join('');
const sprImg = (k, cls = 'b') => `<img class="ic ${cls}" src="${urlOf(SPR[k])}">`;
const UI = {
  kind: null, arg: null, dirty: true, sel: null, hudT: 0,
  open(kind, arg) {
    if (this.kind === kind && !arg) return this.close();
    this.kind = kind; this.arg = arg; G.placing = null; $('panel').style.display = 'flex'; this.render(); $('pbody').scrollTop = 0; sfx('tick');
  },
  close() { this.kind = null; $('panel').style.display = 'none'; $('tip').style.display = 'none'; },
  render() {
    const k = this.kind; if (!k) return; let h = '', title = '';
    const p = G.p;
    if (k === 'build') {
      title = 'Build'; const bt = UI.btab || 'all', bcat = d => d.kind === 'craft' ? 'make' : d.kind === 'garden' || d.kind === 'pen' ? 'farm' : d.light || d.kind === 'light' || d.kind === 'deco' || d.kind === 'path' ? 'light' : 'other';
      h += '<div style="margin-bottom:8px">' + [['all', 'All'], ['make', 'Workshops'], ['farm', 'Farm'], ['light', 'Light and paths'], ['other', 'Other']].map(([a, b]) => `<button data-act="btab:${a}" class="${bt === a ? 'on' : ''}" style="margin-right:6px">${b}</button>`).join('') + '</div>';
      for (const id in BUILD) {
        const d = BUILD[id]; if (d.fixed || (bt !== 'all' && bcat(d) !== bt)) continue; const locked = d.req && !has(d.req), ok = !locked && canAfford(d.cost);
        const sk = d.req && SKILLS.flatMap(b => b.s).find(s => s[0] === d.req)[1];
        h += `<div class="row">${sprImg(id)}<div class="g"><b>${d.n}</b><br><small>${d.d}</small><br>${locked ? `<span class="cost no">Needs skill: ${sk}</span>` : costHTML(d.cost)}</div><button data-act="place:${id}" ${ok ? '' : 'disabled'}>Place</button></div>`;
      }
      h += `<p class="dim">Click the ground to place. Esc or right-click to stop. Use a building to pack it up for a full refund.</p>`;
    } else if (k === 'bag') {
      title = 'Bag'; const gt = UI.gtab || 'items'; h += '<div style="margin-bottom:8px">' + [['items', 'Items'], ['gear', 'Gear, trinkets, companions']].map(([a, b]) => `<button data-act="gtab:${a}" class="${gt === a ? 'on' : ''}" style="margin-right:6px">${b}</button>`).join('') + '</div>'; const h0 = h.length;
      const ids = Object.keys(ITEMS).filter(i => count(i) > 0); if (!ids.includes(this.sel)) this.sel = ids[0];
      h += ids.length ? `<div class="grid">${ids.map(i => `<div class="slot ${i === this.sel ? 'sel' : ''}" data-act="sel:${i}" data-tip="${ITEMS[i].n}">${img(i)}<span>${fmt(count(i))}</span></div>`).join('')}</div>` : '<p class="dim">Empty. Go hit a tree.</p>';
      if (this.sel) {
        const it = ITEMS[this.sel], n = count(this.sel);
        h += `<hr><div class="row">${img(this.sel, 'b')}<div class="g"><b>${it.n}</b> x${n}<br><small>${ITEM_DESC[this.sel] || 'A useful material.'}</small><br><span class="cost">${img('glow', 's')}${Math.max(1, Math.floor(it.p * .6))} each</span></div>
        ${it.heal ? `<button data-act="eat:${this.sel}">Eat</button>` : ''}<button data-act="sell:${this.sel}:1">Sell 1</button><button data-act="sell:${this.sel}:10">Sell 10</button><button data-act="sell:${this.sel}:${n}">Sell all</button></div>`;
      }
      if (gt !== 'items') h = h.slice(0, h0);
      if (gt === 'gear') {
      h += m2BagHTML();
      h += `<hr><b>Gear</b><br>` + Object.keys(GEAR).map(g => `<span class="cost" data-tip="${GEAR[g].d}">${img(g === 'vessel' ? 'heart' : g, 's')} ${GEAR[g].n[p.gear[g]]}</span>`).join('');
      const rl = Object.keys(p.relics); if (rl.length) h += `<hr><b>Relics</b><br>` + rl.map(r => `<span class="cost" data-tip="${RELICS[r].d}">${img('relic', 's')} ${RELICS[r].n}</span>`).join(''); }
    } else if (k === 'skills') {
      title = `Skills <small style="font-size:16px;color:var(--cyan)">${p.sp} point${p.sp === 1 ? '' : 's'} to spend</small>`;
      h += skillsHTML();
    } else if (k === 'rush') { title = 'Proving Ground'; h += rushHTML();
    } else if (k === 'trader') { title = 'Wandering trader'; h += traderHTML();
    } else if (k === 'building') {
      const b = this.arg, d = BUILD[b.k], plot = plotAt(b.tx, b.ty); title = d.n;
      h += `<p class="dim" style="margin:0 0 6px">${d.d}</p>`;
      if (WORKS[d.kind] && b.k !== 'hearth') h += b.lit ? `<p style="margin:0 0 6px;color:var(--gold)">In lamplight: working ${Math.round((litBonus() - 1) * 100)}% faster.</p>` : `<p style="margin:0 0 6px;color:#9fa8d8">In the dark. Put a Lamp Post within 5 tiles for +50% speed.</p>`;
      if (d.kind === 'craft') {
        h += `<div id="qrow">${this.queueHTML(b)}</div>`;
        for (const rid of d.recipes) {
          const r = RECIPES[rid], o = r.out[0], nm = o === 'glow' ? r.out[1] + ' Glow' : ITEMS[o].n;
          h += `<div class="row">${img(o, 'b')}<div class="g"><b>${nm}</b> <small>${r.t}s</small><br>${costHTML(r.in)}</div><button data-act="q:${rid}:1" ${canAfford(r.in) ? '' : 'disabled'}>+1</button><button data-act="q:${rid}:5" ${canAfford(r.in, 5) ? '' : 'disabled'}>+5</button><button data-act="q:${rid}:99" ${canAfford(r.in) ? '' : 'disabled'}>Max</button>${staffed(b.k) ? `<button data-act="order:${rid}" class="${b.order === rid ? 'on' : ''}" data-tip="Standing order: keep making this whenever there is spare material (always leaves 20 of each ingredient)">&infin;</button>` : ''}</div>`;
        }
      } else if (d.kind === 'garden') { const own = GARDEN_CROP[plot.biome], cur = b.crop || own; h += `<p>Growing <b>${ITEMS[cur].n}</b>. Harvests itself.<br><small>${BIOMES[plot.biome].name} soil starts with ${ITEMS[own].n}. You can plant Wheat anywhere, and any other crop you have found.</small></p>`; }
      else if (d.kind === 'delver') h += `<p>Digging in ${BIOMES[plot.biome].name}: ` + DELVER_YIELD[plot.biome].map(e => img(e[0], 's') + ITEMS[e[0]].n).join(', ') + `.</p>`;
      else if (d.kind === 'wisp') h += `<p>${b.wisps.length} wisp${b.wisps.length === 1 ? '' : 's'} at work. They gather anything your pick could break, and keep working while you are away.</p>`;
      if (d.gear) {
        h += arsenalHTML();
        h += '<hr><b>Gear</b>';
        for (const g in GEAR) {
          const G2 = GEAR[g], lv = p.gear[g], c = G2.cost[lv];
          h += `<div class="row">${img(g === 'vessel' ? 'heart' : g, 'b')}<div class="g"><b>${G2.n[lv]}</b>${c ? ` &rarr; <b style="color:var(--gold)">${G2.n[lv + 1]}</b>` : ' <small>(best)</small>'}<br><small>${G2.d}</small><br>${c ? costHTML(c) : ''}</div>${c ? `<button data-act="up:${g}" ${canAfford(c) ? '' : 'disabled'}>Upgrade</button>` : ''}</div>`;
        }
      }
      h += m2BuildHTML(b);
      if (b.k === 'hearth' && awake().length) h += `<hr><b>Travel to</b><br><div style="margin-top:6px">${travelHTML('hearth')}</div>`;
      if (!d.fixed) h += `<p style="text-align:right"><button data-act="pack">Pack up (full refund)</button></p>`;
    } else if (k === 'npc') {
      const f = FOLK[this.arg.id]; title = `${f.n} <small style="font-size:16px;color:var(--dim)">${f.role}</small>`; h += npcHTML(this.arg) + vqHTML(this.arg.id);
    } else if (k === 'wonder') {
      title = WONDERS[this.arg.id].n; h += wonderHTML(this.arg);
    } else if (k === 'help') {
      title = 'Journal'; const tab = UI.tab || 'quests';
      h += '<div style="margin-bottom:8px">' + [['quests', 'Quests'], ['feats', 'Feats'], ['pages', 'Story'], ['folk', 'Folk'], ['codex', 'Codex'], ['keys', 'Controls']].map(([a, b]) => `<button data-act="tab:${a}" class="${tab === a ? 'on' : ''}" style="margin-right:6px">${b}</button>`).join('') + '</div>';
      if (tab === 'quests') { h += QUESTS.map((q, i) => i > G.quest ? '' : `<div class="row"><div class="g"><b style="color:${i < G.quest ? 'var(--green)' : 'var(--gold)'}">${i < G.quest ? '&#10003; ' : ''}${q.t}</b><br><small>${q.d}</small></div><span class="cost">${img('glow', 's')}${q.r}</span></div>`).reverse().join(''); }
      else if (tab === 'feats') h += featsHTML();
      else if (tab === 'pages') h += pagesHTML();
      else if (tab === 'folk') h += folkHTML();
      else if (tab === 'codex') h += codexHTML();
      else { h += `<div class="keys"><b>On a phone:</b> drag anywhere to move, hold <b>Act</b> to gather and fight, tap things to use them, tap dark land twice to kindle it.<br><b>WASD / arrows</b> move<br><b>Shift or right-click</b> dash (hurts monsters, dodges hits, hops a one-tile gap of water)<br><b>Q</b> or <b>1-4</b> switch weapon &nbsp; <b>F</b> eat something<br>In a dungeon, hearts do not regrow and falling costs half of what you found on that run.<br>Stand by water and click it to fish. Fill the Blaze meter by playing actively.<br><b>Hold click or Space</b> gather, fight, use what the brackets mark<br><b>B</b> build &nbsp; <b>I</b> bag &nbsp; <b>K</b> skills &nbsp; <b>T</b> auto-forage &nbsp; <b>M</b> sound &nbsp; <b>Esc</b> close<br>Click dark land next to yours to kindle it. If your flame goes out you simply relight at the Hearth.<br>Workshops, gardens, wisps and delvers keep working while the game is closed (up to 4 hours).</div><p style="text-align:right"><button data-act="wipe">Erase save and restart</button></p>`; }
    } else if (k === 'away') {
      const a = this.arg, m = Math.round(a.sec / 60); title = 'While you were away';
      h += `<p>Your land kept working for ${m >= 60 ? (m / 60).toFixed(1) + ' hours' : m + ' minutes'}:</p><div class="grid">` + Object.keys(a.got).map(i => `<div class="slot" data-tip="${i === 'glow' ? 'Glow' : ITEMS[i].n}">${img(i)}<span>+${fmt(a.got[i])}</span></div>`).join('') + `</div><p style="text-align:right"><button data-act="close">Lovely</button></p>`;
    } else if (k === 'wipe') {
      title = 'Erase everything?'; h += `<p>This deletes your save and starts a new world.</p><p style="text-align:right"><button data-act="wipeyes">Erase</button> <button data-act="close">Keep playing</button></p>`;
    }
    $('ptitle').innerHTML = title; $('pbody').innerHTML = h;
  },
  queueHTML(b) {
    if (!b.q.length) return '<span class="dim">Idle. Queue something below.</span>';
    return b.q.map((e, i) => { const o = RECIPES[e.r].out[0]; return `<button data-act="unq:${i}" data-tip="Click to cancel and refund">${img(o, 's')} x${e.n}</button>`; }).join(' ') + '<div class="pb"><i id="pbar"></i></div>';
  },
  hud() {
    const p = G.p, mh = maxHP(); let h = '';
    for (let i = 0; i < mh; i++) h += `<img src="${iconURL(i < p.hp ? 'heart' : 'heartE')}" class="ic">`;
    $('hearts').innerHTML = h; $('lvn').textContent = 'LV ' + p.lvl; $('xpf').style.width = (p.xp / xpNeed(p.lvl) * 100) + '%';
    $('glow').innerHTML = img('glow') + ' ' + fmt(G.glow); $('sp').textContent = p.sp ? `${p.sp} skill point${p.sp > 1 ? 's' : ''} (K)` : '';
    const q = QUESTS[G.quest];
    { const qh = questHTML(); if (qh !== UI.qh) { UI.qh = qh; $('quest').innerHTML = qh; } }
    $('wpn').innerHTML = `<kbd>Q</kbd> ${img(curW(), 's')} ${WEAPONS[curW()].n}`;
    $('autob').classList.toggle('on', G.auto); $('muteb').classList.toggle('on', !AU.mute);
    const dk = darkness(), t = G.tod; $('clock').textContent = (G.dun ? (G.dun.name || DUNGEONS[G.dun.tier].n) : 'Day ' + G.day + (dk > .4 ? ' ☾ night' : t > .55 ? ' ☼ dusk' : ' ☼'));
  }
};
const _toasts = {};
function toast(id, n, label) {
  const box = $('toasts'); let key = label ? 'L' + label : id, o = _toasts[key];
  if (!o) { o = _toasts[key] = { n: 0, el: document.createElement('div') }; o.el.className = 'toast'; box.appendChild(o.el); if (box.children.length > 7) { const f = box.firstChild; for (const k in _toasts) if (_toasts[k].el === f) { clearTimeout(_toasts[k].tm); delete _toasts[k]; } f.remove(); } }
  o.n += n; clearTimeout(o.tm);
  o.el.innerHTML = img(id, 's') + ' ' + (label ? (n ? '+' + fmt(o.n) + ' ' : '') + label : '+' + fmt(o.n) + ' ' + (id === 'glow' ? 'Glow' : ITEMS[id].n) + (id === 'glow' ? '' : ` <span class="dim">(${fmt(count(id))})</span>`));
  o.tm = setTimeout(() => { o.el.remove(); delete _toasts[key]; }, label && !n ? 6000 : 2600);
}
let _bt = 0;
function banner(a, b) { const e = $('banner'); e.innerHTML = a + (b ? `<small>${b}</small>` : ''); e.style.opacity = 1; clearTimeout(_bt); _bt = setTimeout(() => e.style.opacity = 0, 2600); }
function act(a) {
  const [cmd, x, y] = a.split(':');
  switch (cmd) {
    case 'open': UI.open(x); break; case 'pause': setPause(true); break; case 'howto': showHow(); break; case 'exportsave': save(); exportSave(true); break; case 'resume': setPause(false); break; case 'close': UI.close(); break;
    case 'auto': G.auto = !G.auto; G.idleT = 9; G.autoTg = null; sfx('tick'); if (G.auto) toast('xp', 0, 'Auto-forage on. Wick will gather on its own.'); break;
    case 'mute': AU.setMute(!AU.mute); break;
    case 'place': UI.close(); G.placing = x; break;
    case 'sel': UI.sel = x; break;
    case 'eat': eat(x); break; case 'sell': sell(x, +y); break; case 'learn': learn(x); break; case 'rank': rankUp(x); break; case 'respec': respec(); break; case 'call': callPets(); break; case 'torch': placeTorch(); break;
    case 'q': queue(UI.arg, x, +y); break; case 'unq': unqueue(UI.arg, +x); break; case 'up': upgrade(x); break; case 'pack': packUp(UI.arg); break;
    case 'teq': equipTrinket(+x); break; case 'tsalv': salvTrinket(+x); break; case 'pet': setPet(x); break; case 'tier': upTier(UI.arg); break; case 'crop': UI.arg.crop = x; UI.arg.p = 0; sfx('tick'); break; case 'oc': overclock(UI.arg); break;
    case 'wup': upWeapon(x); break; case 'mast': mastery(x); break;
    case 'tab': UI.tab = x; break; case 'btab': UI.btab = x; break; case 'gtab': UI.gtab = x; break; case 'mdon': if (museumGive(x)) sfx('level'); break; case 'mdonall': museumAll(); break; case 'tbuy': traderBuy(+x); break; case 'rush': rushStart(x); break; case 'vq': vqDone(x); break; case 'give': giveAsk(x); break; case 'order': setOrder(UI.arg, x); break; case 'buy': buyItem(x, +y); break; case 'wbuy': buyWeapon(x); break; case 'wset': setWeapon(x); break; case 'wcycle': cycleWeapon(); break;
    case 'wake': wake(UI.arg); break; case 'go': travel(x); break;
    case 'wipe': UI.open('wipe', 1); break;
    case 'wipeyes': try { localStorage.removeItem(SAVE_KEY); } catch (e) { } UI.close(); newGame((Math.random() * 1e9) | 0); break;
  }
  UI.dirty = true;
}
function initUI() {
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    e.preventDefault(); if (el.disabled || !G) return; AU.init(); act(el.dataset.act);
  });
  document.addEventListener('mouseover', e => {
    const el = e.target.closest('[data-tip]'), tip = $('tip'); if (!el) { tip.style.display = 'none'; return; }
    tip.textContent = el.dataset.tip; tip.style.display = 'block';
    const r = el.getBoundingClientRect(); tip.style.left = clamp(r.left, 4, innerWidth - 270) + 'px'; tip.style.top = (r.top > 80 ? r.top - tip.offsetHeight - 6 : r.bottom + 6) + 'px';
  });
}
function uiFrame(dt) {
  const bz = $('blzf'); bz.style.width = clamp(G.blaze || 0, 0, 100) + '%'; $('blz').className = blazing() ? 'hot' : '';
  UI.hudT -= dt;
  if (UI.dirty || UI.hudT <= 0) { UI.hud(); if (UI.dirty && UI.kind) { const s = $('pbody').scrollTop; UI.render(); $('pbody').scrollTop = s; } UI.dirty = false; UI.hudT = .3; }
  if (UI.kind === 'building') {
    const b = UI.arg; if (b.dead) return UI.close();
    const bar = $('pbar'); if (b.q.length && bar) bar.style.width = clamp(b.p / RECIPES[b.q[0].r].t * 100, 0, 100) + '%';
    const sig = b.q.map(e => e.r + e.n).join(); if (sig !== UI.qsig) { UI.qsig = sig; const q = $('qrow'); if (q) q.innerHTML = UI.queueHTML(b); }
    if (dist(b, G.p) > 60 || G.map !== G.over) UI.close();
  }
}
