export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const lines = () => page.evaluate(() => [...document.querySelectorAll('#quest>div')].map(d => d.innerText.replace(/\n/g, ' | ')));
  await page.evaluate(() => { G.p.inv = 9999; G.stats.v_tallow = 1; G.stats.v_wren = 1; G.inv.plank = 12; G.inv.rope = 30; }); await page.waitForTimeout(700);
  console.log('over', JSON.stringify(await lines())); await shot('q0-over');
  for (const [k, f] of [['temple', () => enterKind('temple')], ['mine', () => { leaveDungeon(); enterKind('mine'); }], ['heart', () => { leaveDungeon(); enterDungeon(3); }], ['cinder', () => { leaveDungeon(); enterDungeon(2); }]]) { await page.evaluate(f); await page.waitForTimeout(700); console.log(k, JSON.stringify((await lines())[1])); }
  await shot('q1-dun');
  console.log('ERRORS', JSON.stringify(errs));
};
