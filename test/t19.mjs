export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { for (const k of ['mine', 'temple', 'vault', 'maze']) G.stats['rs3_' + k] = { seal: {} }; const out = {}; for (const k of ['mine', 'temple', 'vault', 'maze']) { try { enterKind(k); for (let i = 0; i < 20; i++) { G.freeze = 0; update(.05); } out[k] = 'ok'; leaveDungeon(); } catch (e) { out[k] = String(e); } } return out; });
  console.log(JSON.stringify(r)); console.log('ERRORS', JSON.stringify(errs));
};
