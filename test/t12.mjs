export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a);
  await ev(() => { for (const k in ITEMS) G.inv[k] = 300; G.inv.wool = 0; G.inv.milk = 0; let t = null; for (let y = 38; y < 47 && !t; y++) for (let x = 38; x < 47; x++) if (canPlace('pen', x, y)) { t = [x, y]; break; } place('pen', t[0], t[1]); G._pen = G.builds[G.builds.length - 1]; for (let i = 0; i < 2400; i++) { G.freeze = 0; update(.05); } });
  console.log('pen', JSON.stringify(await ev(() => ({ k: G._pen.k, lit: G._pen.lit, wool: G.inv.wool, milk: G.inv.milk }))));
  await ev(() => { G.p.x = G._pen.x - 20; G.p.y = G._pen.y + 8; UI.open('building', G._pen); }); await page.waitForTimeout(400); await shot('b5-pen');
};
