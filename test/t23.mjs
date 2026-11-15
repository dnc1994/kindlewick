export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const S = () => page.evaluate(() => ({ paused: !!G.paused, shown: getComputedStyle($('pause')).display, time: +G.time.toFixed(2), tod: +G.tod.toFixed(4), panel: UI.kind }));
  const out = {}; out.start = await S();
  await page.keyboard.press('Escape'); await page.waitForTimeout(600); const a = await S(); await page.waitForTimeout(800); const b = await S(); out.pausedByEsc = a.paused && a.shown === 'flex'; out.frozen = a.time === b.time && a.tod === b.tod;
  await page.keyboard.down('d'); await page.waitForTimeout(400); await page.keyboard.up('d'); await page.keyboard.press('b'); const c = await S(); out.keysIgnored = c.panel === null && c.paused;
  await shot('p0-paused');
  await page.keyboard.press('Escape'); await page.waitForTimeout(500); const d = await S(); out.resumedByEsc = !d.paused && d.shown === 'none' && d.time > b.time;
  await page.keyboard.press('b'); await page.waitForTimeout(200); await page.keyboard.press('Escape'); await page.waitForTimeout(200); const e = await S(); out.escClosesPanelFirst = e.panel === null && !e.paused;
  await page.click('#pauseb'); await page.waitForTimeout(200); out.buttonPauses = (await S()).paused; await page.click('#pause button'); await page.waitForTimeout(200); out.resumeButton = !(await S()).paused;
  await page.keyboard.press('p'); await page.waitForTimeout(150); out.pKey = (await S()).paused; await page.keyboard.press('p'); await page.waitForTimeout(150); out.pKeyOff = !(await S()).paused;
  console.log(JSON.stringify(out)); console.log('ERRORS', JSON.stringify(errs));
};
