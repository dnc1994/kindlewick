export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(1500);
  await page.evaluate(() => { const p = G.p; for (const b of SKILLS) for (const s of b.s) p.skills[s[0]] = 1; p.mast = { dmg: 2, speed: 1 }; p.sp = 0; const d = JSON.parse(JSON.stringify({})); save(); const raw = JSON.parse(localStorage.getItem(SAVE_KEY)); raw.p.mast = p.mast; localStorage.setItem(SAVE_KEY, JSON.stringify(raw)); window.onbeforeunload = null; G = null; });
  await page.reload(); await page.waitForTimeout(1200);
  const id = await page.evaluate(() => [...document.querySelectorAll('#title button')].map(b => b.id + ':' + b.textContent));
  console.log(id.join(' | ')); await page.click('#tcont').catch(e => console.log('nocont')); await page.waitForTimeout(1500);
  console.log(JSON.stringify(await page.evaluate(() => ({ sp: G.p.sp, n: Object.keys(G.p.skills).length, mast: G.p.mast, hp: maxHP() }))));
  await page.evaluate(() => { for (let i = 0; i < 100; i++) { G.freeze = 0; update(.05); } UI.open('skills'); }); await page.waitForTimeout(300);
};
