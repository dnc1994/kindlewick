// Boot, input, main loop.
function startGame(d) {
  $('title').style.display = 'none';
  newGame(d ? d.seed : (Math.random() * 1e9) | 0, d);
  AU.init(); UI.dirty = true;
  if (d && d.last) offlineProgress((Date.now() - d.last) / 1000);
  else { toast('tome', 0, 'Walk up to a tree or rock and hold click or Space.'); say(STORY.open); }
  save();
}
function mouseAt(e) { INP.mx = e.clientX; INP.my = e.clientY; if (G) { INP.wx = (G.ox || 0) + INP.mx / SCALE; INP.wy = (G.oy || 0) + INP.my / SCALE; INP.mouseT = G.time; } }
function hotkey(k) {
  if (k === 'escape') { if (G.placing) G.placing = null; else UI.close(); }
  else if (k === 'b') act('open:build'); else if (k === 'i' || k === 'tab') act('open:bag'); else if (k === 'k') act('open:skills');
  else if (k === 'h' || k === 'j') act('open:help'); else if (k === 'q') act('wcycle'); else if ('1234'.includes(k) && k.length === 1) act('wset:' + Object.keys(WEAPONS)[+k - 1]);
  else if (k === 't') act('auto'); else if (k === 'm') act('mute');
}
window.addEventListener('load', () => {
  C = $('game'); X = C.getContext('2d'); LC = cv(1, 1); LX = LC.getContext('2d');
  genTerrain(); resize(); initUI();
  try { AU.mute = !!localStorage.getItem('kindlewick_mute'); } catch (e) { }
  window.addEventListener('resize', resize);
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase(); if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) e.preventDefault();
    if (!G) return; AU.init();
    if (!e.repeat) { if (k === ' ' || k === 'e') INP.pressed = true; if (k === 'shift') INP.dash = true; hotkey(k); }
    INP.k[k] = true;
  });
  window.addEventListener('keyup', e => { INP.k[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { INP.k = {}; INP.down = false; });
  C.addEventListener('pointerdown', e => {
    if (!G) return; AU.init(); mouseAt(e);
    if (e.button === 2) { if (G.placing) G.placing = null; else INP.dash = true; return; }
    if (UI.kind) { UI.close(); return; }
    if (G.placing) { place(G.placing, Math.floor(INP.wx / TS), Math.floor(INP.wy / TS)); G.dragPlace = true; return; }
    if (G.hoverPlot) { const h = G.hoverPlot; if (G.glow < plotCost() || (G.armPlot === h && G.time - G.armT < 4)) { buyPlot(h); G.armPlot = null; } else { G.armPlot = h; G.armT = G.time; sfx('tick'); } return; }
    INP.down = true; INP.pressed = true;
  });
  window.addEventListener('pointerup', () => { INP.down = false; if (G) G.dragPlace = false; });
  window.addEventListener('pointermove', e => {
    mouseAt(e);
    if (G && (G.placing === 'path' || G.placing === 'bridge') && G.dragPlace) { const tx = Math.floor(INP.wx / TS), ty = Math.floor(INP.wy / TS), i = ty * WORLD + tx; if (canPlace(G.placing, tx, ty) && !G.over.path[i] && G.over.tiles[i] !== T_BRIDGE) place(G.placing, tx, ty); }
  });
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
      const hp = G.map === G.over && !UI.kind && !G.placing && G.time - INP.mouseT < 4 ? plotAt(Math.floor(INP.wx / TS), Math.floor(INP.wy / TS)) : null;
      G.hoverPlot = hp && canKindle(hp) ? hp : null;
      C.style.cursor = G.hoverPlot ? 'pointer' : 'crosshair';
      if (G.freeze > 0) G.freeze -= dt; else update(dt);
      render(dt); uiFrame(dt);
      miniT -= dt; if (miniT <= 0) { miniT = .3; drawMini(); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
});
