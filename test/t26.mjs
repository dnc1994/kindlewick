export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const txt = () => page.evaluate(() => $('pbody').innerText.split('\n').slice(0, 6).join(' | '));
  await page.evaluate(() => { for (const k in ITEMS) G.inv[k] = 99; out: for (let y = 38; y < 47; y++) for (let x = 37; x < 47; x++) if (canPlace('garden', x, y)) { place('garden', x, y); G.p.x = x * 16 + 8; G.p.y = (y + 1) * 16 + 8; break out; } UI.open('building', G.builds.find(b => b.k === 'garden')); }); await page.waitForTimeout(300);
  console.log('default:', await txt());
  await page.click('[data-act="crop:wheat"]'); await page.waitForTimeout(300); console.log('after wheat:', await txt()); await shot('g-garden');
  console.log('ERRORS', JSON.stringify(errs));
};
