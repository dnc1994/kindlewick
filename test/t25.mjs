export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const ev = (f, a) => page.evaluate(f, a);
  const log = async (l, f, a) => console.log(l, JSON.stringify(await ev(f, a)));
  await ev(() => { for (const k in ITEMS) G.inv[k] = 99; G.p.inv = 9999; window.run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }; for (const pl of G.plots) if (!pl.owned) kindle(pl); for (const pl of G.plots) delete pl.rev; });
  await log('types', () => ({ shrines: G.plots.filter(p => p.feat && p.feat.k === 'shrine').map(p => p.feat.type + p.feat.tier).join(' '), blocks: G.over.ents.filter(e => e.t === 'block').length, plates: G.over.plate ? G.over.plate.some(v => v) : false }));
  await log('wisp', () => { const pl = G.plots.find(p => p.feat && p.feat.type === 'C'), m = G.over, w = m.ents.find(e => e.wisp === pl.i); G.p.x = w.x + 20; G.p.y = w.y; const x0 = w.x, y0 = w.y; run(40); const fled = Math.hypot(w.x - x0, w.y - y0) > 20; w.x = x0 + 16 * 9; run(15); const tethered = Math.hypot(w.x - x0, w.y - y0) < 16 * 6; hitMob(m, w, 999); const oneHit = !w.dead; hitMob(m, w, 999); hitMob(m, w, 999); return { fled, tethered, oneHitNotEnough: oneHit, solved: pl.solved, chest: m.ents.some(e => e.t === 'chest' && e.plot === pl.i) }; });
  await log('night bloom', () => { const pl = G.plots.find(p => p.feat && p.feat.type === 'N'), b = G.over.ents.find(e => e.kind === 'moonbud' && e.plot === pl.i); G.tod = .3; strike(b); const day = pl.solved; G.tod = .8; strike(b); return { solvedByDay: !!day, solvedAtNight: pl.solved, dark: +darkness().toFixed(2) }; });
  await log('cold ring', () => { const pl = G.plots.find(p => p.feat && p.feat.type === 'K'), cx = pl.px * 12 + 6, cy = pl.py * 12 + 6; G.tod = .3; G.p.x = cx * 16; G.p.y = (cy + 4) * 16; run(15); const before = pl.solved; let placed = null; for (const k of ['lamp', 'campfire', 'torchpost']) if (BUILD[k] && BUILD[k].light) { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [1, 1]]) if (!placed && canPlace(k, cx + dx, cy + dy)) { place(k, cx + dx, cy + dy); placed = k; } if (placed) break; } run(20); return { before: !!before, placed, solved: pl.solved, lights: Object.keys(BUILD).filter(k => BUILD[k].light).join(',') }; });
  await ev(() => { const pl = G.plots.find(p => p.feat && p.feat.type === 'N'); G.p.x = (pl.px * 12 + 6) * 16; G.p.y = (pl.py * 12 + 8) * 16; G.tod = .3; }); await ev(() => run(10)); await shot('s0-bloom');
  console.log('ERRORS', JSON.stringify(errs));
};
