export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { window.run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }; G.p.inv = 9999; G.day = 3; G.tide = 1; G.p.x = 30 * 16; G.p.y = 44 * 16; G.tod = .995; run(120); const c = G.over.ents.find(e => e.src === 'tide'); const out = { tide: G.tide, pending: G.stats.tideChest, chest: c && [c.tx, c.ty], tracker: $('quest').innerText.includes('Tide chest') }; run(20 * 200); out.stillThereAfter200s = !!G.over.ents.find(e => e.src === 'tide' && !e.dead); save(); return out; });
  console.log(JSON.stringify(r)); await page.evaluate(() => { const c = G.over.ents.find(e => e.src === 'tide'); G.p.x = c.x; G.p.y = c.y + 30; run(5); }); await page.waitForTimeout(300); await shot('t0-chest');
  await page.evaluate(() => { window.onbeforeunload = null; }); await page.reload(); await page.waitForTimeout(1200); await page.click('#tcont'); await page.waitForTimeout(1500);
  const r2 = await page.evaluate(() => { const run = n => { for (let i = 0; i < n; i++) { G.freeze = 0; update(.05); } }; run(30); const c = G.over.ents.find(e => e.src === 'tide'); const o = { afterReload: !!c }; const g = G.glow, t = (G.p.trinkets || []).length; openChest(G.over, c); G.p.x = c.x; G.p.y = c.y + 4; G.p.inv = 9999; run(40); o.glowGained = G.glow - g; o.trinkets = (G.p.trinkets || []).length - t; o.pending = G.stats.tideChest; run(40); o.respawned = !!G.over.ents.find(e => e.src === 'tide' && !e.open && !e.dead); return o; });
  console.log(JSON.stringify(r2)); console.log('ERRORS', JSON.stringify(errs));
};
