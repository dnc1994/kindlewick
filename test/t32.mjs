export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const sim = (label, reloadMid) => page.evaluate(() => 0).then(async () => {
    await page.evaluate(() => { window.run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }; G.p.inv = 9999; G.day = 3; G.tod = .58; G.p.x = 42 * 16 + 8; G.p.y = 44 * 16; run(400); });
    const a = await page.evaluate(() => ({ tide: G.tide, day: G.day, tod: +G.tod.toFixed(3) }));
    if (reloadMid) { await page.evaluate(() => { G.tod = .8; run(20); save(); window.onbeforeunload = null; }); await page.reload(); await page.waitForTimeout(1200); await page.click('#tcont'); await page.waitForTimeout(1200); await page.evaluate(() => { window.run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }; G.p.inv = 9999; }); }
    const b = await page.evaluate(() => { const mid = { tide: G.tide, tod: +G.tod.toFixed(3) }; G.tod = .97; let i = 0; while (G.day < 4 && i++ < 5000) run(1); run(60); const c = G.over.ents.find(e => e.src === 'tide'); return { mid, day: G.day, tide: G.tide, pending: G.stats.tideChest, chest: c ? [c.tx, c.ty] : null }; });
    console.log(label, JSON.stringify(a), JSON.stringify(b));
  });
  await sim('straight through');
  await page.evaluate(() => { const c = G.over.ents.find(e => e.src === 'tide'); if (c) openChest(G.over, c); G.day = 3; G.stats.tideLast = 0; });
  await sim('reload mid-tide', true);
  console.log('ERRORS', JSON.stringify(errs));
};
