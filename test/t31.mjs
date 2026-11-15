export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { for (const k in ITEMS) G.inv[k] = 999; for (const pl of G.plots) if (!pl.owned) kindle(pl); const out = {};
    for (const [name, test] of [['dungeon', p => p.feat && p.feat.k === 'dungeon'], ['cache', p => p.feat && p.feat.k === 'cache'], ['wonder', p => p.feat && p.feat.k === 'wonder'], ['shrineH', p => p.feat && p.feat.type === 'H']]) { const pl = G.plots.find(test); let ok = 0, no = 0, land = 0; for (let y = 2; y <= 10; y++) for (let x = 2; x <= 10; x++) { const tx = pl.px * 12 + x, ty = pl.py * 12 + y, t = G.over.tiles[ty * 84 + tx]; if ((t !== 0 && t !== 8) || G.over.occ[ty * 84 + tx]) continue; land++; if (canPlace('lamp', tx, ty)) ok++; else no++; } out[name] = { freeTilesInOldZone: land, nowBuildable: ok, stillBlocked: no }; }
    const d = G.plots.find(p => p.feat && p.feat.k === 'dungeon'), dx = d.px * 12 + 6, dy = d.py * 12 + 6; out.doorstep = [canPlace('lamp', dx, dy + 1), placeWhy('lamp', dx, dy + 1)]; out.twoBelow = canPlace('lamp', dx, dy + 3); return out; });
  console.log(JSON.stringify(r)); console.log('ERRORS', JSON.stringify(errs));
};
