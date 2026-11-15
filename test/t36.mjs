export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(800); await page.evaluate(() => save()); await page.reload(); await page.waitForTimeout(900);
  const r = await page.evaluate(() => [...document.querySelectorAll('#title h1, #title button')].filter(e => getComputedStyle(e).display !== 'none' && e.offsetParent).map(e => { const b = e.getBoundingClientRect(); return [e.id || e.tagName, Math.round(b.top), Math.round(b.bottom)]; }));
  console.log(JSON.stringify(r), 'viewport 720'); await shot('title'); await page.click('#tcont', { timeout: 4000 }); await page.waitForTimeout(500); console.log('continued', await page.evaluate(() => !!G.p));
};
