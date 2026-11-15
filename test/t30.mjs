export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { for (const k in ITEMS) G.inv[k] = 99; const out = { far: [] }; const pl = G.plots.find(p => p.ring === 1 && !(p.feat)); if (pl) kindle(pl); delete (pl || {}).rev;
    for (const p of G.plots) if (p.owned) for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const tx = p.px * 12 + x, ty = p.py * 12 + y, d = Math.hypot(tx - 42, ty - 42); if (d > 10 && canPlace('workbench', tx, ty) && out.far.length < 1) { place('workbench', tx, ty); out.far.push([tx, ty, +d.toFixed(1), !!G.over.occ[ty * 84 + tx]]); } }
    out.why = { unowned: placeWhy('lamp', 2, 2), occupied: placeWhy('lamp', 42, 42) }; out.lampSafe = [nearLamp(42, 44), nearLamp(42, 52)]; G.placing = 'lamp'; G.tod = .3; return out; });
  console.log(JSON.stringify(r)); await page.mouse.move(1000, 600); await page.waitForTimeout(500); await shot('b0-place');
  console.log('ERRORS', JSON.stringify(errs));
};
