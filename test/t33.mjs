export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  const o = {};
  o.ver = await page.evaluate(() => $('ver').textContent.slice(0, 22)); o.icon = await page.evaluate(() => new Promise(r => setTimeout(() => r(!!document.querySelector('link[rel=icon]')), 500)));
  await page.click('#thelp'); o.helpFromTitle = await page.evaluate(() => $('howto').style.display); await shot('v0-howto'); await page.click('#howok');
  await page.evaluate(() => localStorage.removeItem('kindlewick_help_seen'));
  await page.click('#tnew'); await page.waitForTimeout(800);
  o.firstRunCard = await page.evaluate(() => ({ shown: $('howto').style.display, paused: G.paused, t: +G.time.toFixed(2) })); await page.waitForTimeout(500); o.frozen = (await page.evaluate(() => +G.time.toFixed(2))) === o.firstRunCard.t;
  await page.keyboard.press('Enter'); await page.waitForTimeout(400); o.afterEnter = await page.evaluate(() => ({ shown: $('howto').style.display, paused: !!G.paused, seen: localStorage.getItem('kindlewick_help_seen') }));
  o.codec = await page.evaluate(() => { G.glow = 4321; G.inv.wood = 77; save(); const code = saveCode(); const r = { code: code.slice(0, 8), len: code.length, bad1: importSave('hello'), bad2: importSave('KW1:!!!!'), bad3: importSave('KW1:' + btoa('{"v":2}')) }; localStorage.removeItem(SAVE_KEY); r.cleared = !loadSave(); r.err = importSave('  ' + code + '\n'); const d = loadSave(); r.back = d && [d.glow, d.inv.wood]; window.__code = code; return r; });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); o.pause = await page.evaluate(() => ({ paused: !!G.paused, ver: $('pver').textContent })); await shot('v1-pause'); await page.keyboard.press('Escape');
  // the title-screen path, as a friend would use it: paste a code on a browser with no save, press Load
  const code = await page.evaluate(() => window.__code);
  await page.evaluate(() => { G.glow = 5; G.inv.wood = 1; save(); }); await page.reload(); await page.waitForTimeout(900);
  o.beforeLoad = await page.evaluate(() => loadSave().glow); await page.click('#tsave'); await page.fill('#savetxt', code); await page.click('#sload'); await page.waitForTimeout(1800);
  o.continueAfterLoad = await page.evaluate(() => getComputedStyle($('tcont')).display); await page.click('#tcont'); await page.waitForTimeout(900); o.loaded = await page.evaluate(() => [G.glow, G.inv.wood]);
  console.log(JSON.stringify(o)); console.log('ERRORS', JSON.stringify(errs));
};
