export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { const run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }; G.p.inv = 9999; for (const k in ITEMS) G.inv[k] = 999; const m = G.over, out = {};
    // old behaviour, for the record: loose glow dropped onto a tile that holds a building
    if (canPlace('workbench', 42, 45)) place('workbench', 42, 45); out.buildingAt4245 = !!m.occ[45 * 84 + 42]; dropItem(m, 'glow', 110, 42 * 16 + 8, 45 * 16); G.p.x = 30 * 16; G.p.y = 40 * 16; run(40); out.looseDropsLanded = m.ents.filter(e => e.t === 'drop').map(d => [Math.floor(d.x / 16), Math.floor(d.y / 16), !!m.occ[Math.floor(d.y / 16) * 84 + Math.floor(d.x / 16)]]);
    // new behaviour with the whole area round the Hearth built over
    let n = 0; for (let y = 39; y <= 47; y++) for (let x = 38; x <= 46; x++) if (canPlace('path', x, y) && !(x === 46 && y === 47)) { if (canPlace('lamp', x, y)) { place('lamp', x, y); n++; } } out.built = n; G.stats.tideChest = 1; run(30); const c = m.ents.find(e => e.src === 'tide'); out.chest = c && [c.tx, c.ty]; out.onFreeTile = c && m.occ[c.ty * 84 + c.tx] === c; return out; });
  console.log(JSON.stringify(r)); await page.evaluate(() => { const c = G.over.ents.find(e => e.src === 'tide'); if (c) { G.p.x = c.x - 20; G.p.y = c.y + 10; } G.tod = .3; for (let i = 0; i < 5; i++) { G.freeze = 0; update(.05); } }); await page.waitForTimeout(300); await shot('t1-chest');
  console.log('ERRORS', JSON.stringify(errs));
};
