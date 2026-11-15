export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const log = async (l, f) => console.log(l, JSON.stringify(await page.evaluate(f)));
  await page.evaluate(() => { G.p.inv = 9999; window.run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }; window.nm = () => G.over.ents.filter(e => e.t === 'mob' && e.night && !e.dead); });
  await log('day', () => { G.tod = .3; run(400); return { night: nm().length, hostile: G.over.ents.filter(e => e.t === 'mob' && MOBS[e.k].dmg).length }; });
  await log('night at the hearth (in light)', () => { G.tod = .66; G.p.x = 42 * 16 + 8; G.p.y = 44 * 16; run(600); const a = nm(); const hp0 = G.p.hp; G.p.inv = 0; for (let i = 0; i < 6; i++) spawnMob(G.over, 'gloomling', G.p.x + 30 + i * 6, G.p.y + 10, { wasHit: true, night: 1 }); run(100); return { safe: G.safe, spawnedWhileSafe: a.length, forcedSixBesideMe_leftAfter5s: nm().length, hp: [hp0, G.p.hp] }; });
  await page.evaluate(() => { G.p.inv = 9999; });
  await log('night out in the dark', () => { for (const e of nm()) kill(G.over, e); let spot = null; for (let y = 36; y < 48 && !spot; y++) for (let x = 36; x < 48 && !spot; x++) if (!solid(G.over, x, y) && !nearLamp(x, y) && plotAt(x, y) && plotAt(x, y).owned) spot = [x, y]; if (!spot) { for (const pl of G.plots) if (pl.ring === 1) kindle(pl); for (let y = 24; y < 60 && !spot; y++) for (let x = 24; x < 60 && !spot; x++) if (!solid(G.over, x, y) && !nearLamp(x, y) && plotAt(x, y) && plotAt(x, y).owned) spot = [x, y]; } G.p.x = spot[0] * 16 + 8; G.p.y = spot[1] * 16 + 8; G.tod = .66; run(600); const a = nm(); return { spot, plots: G.plots.filter(p => p.owned).length, night: a.length, aggro: a.filter(e => e.wasHit).length }; });
  await shot('n0-night');
  await log('dawn', () => { G.tod = .98; let i = 0; while (G.tod > .5 && i++ < 3000) run(1); run(20); return { nightLeft: nm().length }; });
  console.log('ERRORS', JSON.stringify(errs));
};
