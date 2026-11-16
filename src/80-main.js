// Boot, input, main loop.
function startGame(d) {
  $('title').style.display = 'none';
  newGame(d ? d.seed : (Math.random() * 1e9) | 0, d);
  AU.init(); UI.dirty = true;
  if (d && d.last) offlineProgress((Date.now() - d.last) / 1000);
  else { toast('tome', 0, document.body.classList.contains('touch') ? 'Drag to walk up to a tree or rock, then hold Act.' : 'Walk up to a tree or rock and hold click or Space.'); say(STORY.open); }
  save();
}
function mouseAt(e) { INP.mx = e.clientX; INP.my = e.clientY; if (G) { INP.wx = (G.ox || 0) + INP.mx / SCALE; INP.wy = (G.oy || 0) + INP.my / SCALE; INP.mouseT = G.time; } }
function setPause(on) { G.paused = on; $('pause').style.display = on ? 'flex' : 'none'; INP.k = {}; INP.down = false; if (on) $('tip').style.display = 'none'; sfx('tick'); }
function hotkey(k) {
  if (G.paused) { if (k === 'escape' || k === 'p') setPause(false); return; }
  if (k === 'p') { setPause(true); return; }
  if (k === 'escape') { if (G.placing) G.placing = null; else if (UI.kind) UI.close(); else setPause(true); }
  else if (k === 'b') act('open:build'); else if (k === 'i' || k === 'tab') act('open:bag'); else if (k === 'k') act('open:skills');
  else if (k === 'h' || k === 'j') act('open:help'); else if (k === 'q') act('wcycle'); else if (k === 'f') eatBest(); else if ('1234'.includes(k) && k.length === 1) act('wset:' + Object.keys(WEAPONS)[+k - 1]);
  else if (k === 'r') act('call'); else if (k === 'g') act('torch'); else if (k === 't') act('auto'); else if (k === 'm') act('mute');
}
window.addEventListener('load', () => {
  C = $('game'); X = C.getContext('2d'); LC = cv(1, 1); LX = LC.getContext('2d');
  genTerrain(); resize(); initUI();
  try { AU.mute = !!localStorage.getItem('kindlewick_mute'); } catch (e) { }
  window.addEventListener('resize', resize);
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab', 'escape'].includes(k)) { e.preventDefault(); if (k === 'escape') e.stopPropagation(); }
    if (!G) return; AU.init();
    if (!e.repeat) { if (k === ' ' || k === 'e') INP.pressed = true; if (k === 'shift') INP.dash = true; hotkey(k); }
    INP.k[k] = true;
  });
  window.addEventListener('keyup', e => { INP.k[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { INP.k = {}; INP.down = false; });
  // some hosts move keyboard focus away on Esc: take it back as soon as the pointer moves or a key is released
  const refocus = () => { if (!document.hasFocus()) { try { window.focus(); C.focus({ preventScroll: true }); } catch (e) { } } };
  C.tabIndex = -1; C.style.outline = 'none'; window.addEventListener('pointermove', refocus); window.addEventListener('keyup', e => { if (e.key === 'Escape') setTimeout(refocus, 0); });
  // one world click (mouse) or tap (touch) at the current INP.wx/wy
  const worldClick = () => {
    if (G.placing) { place(G.placing, Math.floor(INP.wx / TS), Math.floor(INP.wy / TS)); return true; }
    const hp = G.map === G.over ? plotAt(Math.floor(INP.wx / TS), Math.floor(INP.wy / TS)) : null;
    if (hp && canKindle(hp)) { if (G.glow < plotCost() || (G.armPlot === hp && G.time - G.armT < 4)) { buyPlot(hp); G.armPlot = null; } else { G.armPlot = hp; G.armT = G.time; sfx('tick'); } return true; }
    return false;
  };
  const touches = {}; let joyId = null;
  const joy = (on, x, y, kx, ky) => { const b = $('joy'), k = $('joyk'); b.style.display = k.style.display = on ? 'block' : 'none'; if (on) { b.style.left = x - 44 + 'px'; b.style.top = y - 44 + 'px'; k.style.left = kx - 20 + 'px'; k.style.top = ky - 20 + 'px'; } };
  C.addEventListener('pointerdown', e => {
    if (!G) return; AU.init();
    if (e.pointerType === 'touch') { document.body.classList.add('touch'); if (UI.kind) { UI.close(); return; } touches[e.pointerId] = { x: e.clientX, y: e.clientY, t: performance.now(), joy: false }; return; }
    mouseAt(e);
    if (e.button === 2) { if (G.placing) G.placing = null; else INP.dash = true; return; }
    if (UI.kind) { UI.close(); return; }
    if (worldClick()) { G.dragPlace = !!G.placing; return; }
    INP.down = true; INP.pressed = true;
  });
  const touchEnd = e => {
    const T = touches[e.pointerId]; if (!T) return; delete touches[e.pointerId];
    if (T.joy) { joyId = null; INP.jx = INP.jy = 0; joy(false); }
    else if (G && e.type === 'pointerup' && performance.now() - T.t < 400) { mouseAt(e); G.hoverPlot = null; if (!worldClick()) INP.pressed = true; }
  };
  window.addEventListener('pointerup', e => { if (e.pointerType === 'touch') { touchEnd(e); return; } INP.down = false; if (G) G.dragPlace = false; });
  window.addEventListener('pointercancel', touchEnd);
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') {
      const T = touches[e.pointerId]; if (!T) return; const dx = e.clientX - T.x, dy = e.clientY - T.y, d = Math.hypot(dx, dy);
      if (!T.joy && d > 12 && joyId === null) { T.joy = true; joyId = e.pointerId; }
      if (T.joy) { const m = Math.min(d, 44) / (d || 1); INP.jx = d > 10 ? dx / d : 0; INP.jy = d > 10 ? dy / d : 0; joy(true, T.x, T.y, T.x + dx * m, T.y + dy * m); }
      return;
    }
    mouseAt(e);
    if (G && (G.placing === 'path' || G.placing === 'bridge') && G.dragPlace) { const tx = Math.floor(INP.wx / TS), ty = Math.floor(INP.wy / TS), i = ty * WORLD + tx; if (canPlace(G.placing, tx, ty) && !G.over.path[i] && G.over.tiles[i] !== T_BRIDGE) place(G.placing, tx, ty); }
  });
  // on-screen buttons
  let actId = null;
  const hold = (id, down, up) => { const el = $(id); el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!G) return; AU.init(); down(e); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, e => { if (up) up(e); }); };
  hold('tact', e => { if (G.placing) { G.placing = null; return; } actId = e.pointerId; INP.down = true; INP.pressed = true; INP.mouseT = -9; }, e => { if (e.pointerId === actId) { INP.down = false; actId = null; } });
  hold('tdash', () => { INP.dash = true; INP.mouseT = -9; });
  if (window.matchMedia && matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  C.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => {
    if (!G) return;
    if (document.hidden) { G.hiddenAt = Date.now(); save(); }
    else if (G.hiddenAt) { offlineProgress((Date.now() - G.hiddenAt) / 1000); G.hiddenAt = 0; }
  });
  window.addEventListener('beforeunload', save);
  const sv = loadSave();
  if (sv) { $('tcont').style.display = ''; $('tcont').onclick = () => startGame(sv); }
  $('tnew').onclick = () => startGame(null);
  const tc = $('tcan').getContext('2d');
  let last = performance.now(), miniT = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!G) {
      const t = now / 1000; tc.clearRect(0, 0, 64, 64); tc.drawImage(lightSpr(32), 0, 0); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = '#e58b3a55'; tc.fillRect(0, 0, 64, 64); tc.globalCompositeOperation = 'source-over';
      tc.save(); tc.translate(32, 40); tc.scale(2, 2); tc.drawImage(SPR.wick[0], -6, -11); drawFlame(tc, 0, -11, 1, t); tc.restore();
    } else {
      INP.wx = (G.ox || 0) + INP.mx / SCALE; INP.wy = (G.oy || 0) + INP.my / SCALE;
      const hp = G.map === G.over && !UI.kind && !G.placing && G.time - INP.mouseT < 4 && !document.body.classList.contains('touch') ? plotAt(Math.floor(INP.wx / TS), Math.floor(INP.wy / TS)) : null;
      G.hoverPlot = hp && canKindle(hp) ? hp : null;
      C.style.cursor = G.hoverPlot ? 'pointer' : 'crosshair';
      try { if (G.paused) { } else if (G.freeze > 0) G.freeze -= dt; else update(dt); } catch (err) { console.error(err); if (!G.errT || performance.now() - G.errT > 5000) { G.errT = performance.now(); toast('tome', 0, 'Something went wrong (' + String(err.message).slice(0, 60) + '). The game carried on.'); } if (G.map !== G.over && !G.dun) { G.map = G.over; } }
      try { render(dt); uiFrame(dt); } catch (err) { console.error(err); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; if (G && (!G.errT2 || performance.now() - G.errT2 > 5000)) { G.errT2 = performance.now(); try { toast('tome', 0, 'A drawing error (' + String(err.message).slice(0, 60) + '). The game carried on.'); } catch (e2) { } } }
      miniT -= dt; if (miniT <= 0) { miniT = .3; drawMini(); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
});
// ---------- v1.0: version label, how-to-play card, save export and import ----------
const HOWTO = [
  ['Move and act', '<b>WASD</b> or arrows to move. <b>Hold click or Space</b> to gather, fight and use whatever is in front of you. <b>Shift</b> or right-click to dash.'],
  ['Light the land', 'The dark around you is the Gloom. Earn <b>Glow</b>, then click a dark plot next to your land to <b>kindle</b> it. New land brings new resources, villagers, shrines and doors.'],
  ['Build', '<b>B</b> opens the build menu. Workbenches, kilns and gardens turn what you gather into what you need. Buildings in lamplight work faster.'],
  ['Night', 'After dark the Gloom comes for whatever is not in the light. Stay near the <b>Hearth</b> or a <b>Lamp Post</b> and nothing will touch you. Every third night a Gloom tide ignores the light.'],
  ['Hearts', 'Hearts mend only by the Hearth, or when you eat (<b>F</b>). Berries will do at first; cooked meals do far more. Pack food before you go far.'],
  ['Doors', 'Every door leads to a place with its own rules: one is about fire, one about digging, one about not being seen. Falling in one costs half of what you found on that visit, nothing more.'],
  ['Good to know', '<b>Esc</b> pauses. <b>H</b> is your journal, <b>I</b> your bag, <b>K</b> your skills, <b>T</b> gathers on its own. The game saves by itself; the title screen can copy your save out.']];
function showHow() { $('howtxt').innerHTML = HOWTO.map(([a, b]) => `<p><b>${a}.</b> ${b}</p>`).join(''); $('howto').style.display = 'flex'; if (G && G.p && !G.paused) { G.paused = true; G.howP = 1; INP.k = {}; INP.down = false; } }
function hideHow() { $('howto').style.display = 'none'; try { localStorage.setItem('kindlewick_help_seen', '1'); } catch (e) { } if (G && G.howP) { G.howP = 0; G.paused = false; } }
function saveCode() { const raw = localStorage.getItem(SAVE_KEY); return raw ? 'KW1:' + btoa(unescape(encodeURIComponent(raw))) : ''; }
function exportSave(download) {
  const code = saveCode(); if (!code) return ''; try { navigator.clipboard && navigator.clipboard.writeText(code).catch(() => { }); } catch (e) { }
  if (download) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = 'kindlewick-save.txt'; document.body.appendChild(a); a.click(); a.remove(); if (typeof toast === 'function' && G && G.p) toast('tome', 0, 'Save exported: downloaded, and copied if your browser allows it.'); }
  return code;
}
function importSave(code) { // returns an error message, or '' on success
  try { code = String(code).trim(); if (!code.startsWith('KW1:')) return 'That is not a Kindlewick save code.'; const raw = decodeURIComponent(escape(atob(code.slice(4)))), d = JSON.parse(raw); if (!d || d.v !== 1 || typeof d.seed !== 'number' || !d.p) return 'That save code is damaged or from another game.'; localStorage.setItem(SAVE_KEY, raw); return ''; } catch (e) { return 'That save code could not be read.'; }
}
window.addEventListener('load', () => {
  const v = 'v' + VERSION + ' (' + BUILD_DATE + ')'; $('ver').innerHTML = v + ' &middot; Font: Jersey 15 (SIL Open Font License) &middot; made with Claude'; $('pver').textContent = 'Kindlewick ' + v;
  $('howok').onclick = hideHow; window.addEventListener('keydown', e => { if ($('howto').style.display === 'flex' && (e.key === 'Escape' || e.key === 'Enter')) { e.stopImmediatePropagation(); e.preventDefault(); hideHow(); } }, true);
  $('thelp').onclick = showHow; $('tsave').onclick = () => { const b = $('savebox'); b.style.display = b.style.display === 'none' ? '' : 'none'; };
  $('scopy').onclick = () => { const c = exportSave(false); $('savetxt').value = c; $('savemsg').textContent = c ? 'Save code shown above' + (navigator.clipboard ? ' and copied.' : '. Select it and copy.') : 'No save on this browser yet.'; if (c) $('savetxt').select(); };
  $('sdown').onclick = () => { $('savemsg').textContent = exportSave(true) ? 'Downloaded kindlewick-save.txt' : 'No save on this browser yet.'; };
  $('sload').onclick = () => { const err = importSave($('savetxt').value); $('savemsg').textContent = err || 'Loaded. Starting...'; if (!err) setTimeout(() => location.reload(), 400); };
  $('tnew').addEventListener('click', () => { let seen = 0; try { seen = localStorage.getItem('kindlewick_help_seen'); } catch (e) { } if (!seen) showHow(); });
  try { const l = document.createElement('link'); l.rel = 'icon'; l.href = $('tcan').toDataURL(); setTimeout(() => { l.href = $('tcan').toDataURL(); document.head.appendChild(l); }, 300); } catch (e) { }
});
