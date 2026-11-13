export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(2500); await shot('95-opening');
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f) => console.log(l, JSON.stringify(await ev(f)));
  await ev(() => { for (const k in ITEMS) G.inv[k] = 300; G.glow = 1e7; });
  // light network
  await ev(() => { place('workbench', 41, 45); place('kiln', 30, 30); G.glow = 1e7; let n = 0; while (n++ < 60) { const p = G.plots.find(p => canKindle(p)); if (!p) break; buyPlot(p); } });
  await step(2);
  await ev(() => { const src = lightSources(); let t = null; for (let y = 4; y < 80 && !t; y += 3) for (let x = 4; x < 80; x += 3) if (canPlace('kiln', x, y) && !isLit(x, y, src)) { t = [x, y]; break; } place('kiln', t[0], t[1]); G._far = G.builds[G.builds.length - 1]; queue(G._far, 'brick', 5); queue(G.builds.find(b => b.k === 'workbench'), 'plank', 5); });
  await step(2); await log('lit', () => G.builds.map(b => b.k + ':' + b.lit + ':' + (b.p || 0).toFixed(1)));
  await ev(() => { const f = G._far; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [2, 0], [0, 2]]) if (canPlace('lamp', f.tx + a, f.ty + b)) { place('lamp', f.tx + a, f.ty + b); break; } }); await step(2);
  await log('lit2', () => G.builds.map(b => b.k + ':' + b.lit));
  await ev(() => { G.placing = 'kiln'; G.p.x = 42 * 16; G.p.y = 47 * 16; }); await page.mouse.move(760, 300); await page.waitForTimeout(500); await shot('96-rings'); await ev(() => { G.placing = null; });
  // weapons
  await ev(() => { UI.open('building', G.builds.find(b => b.k === 'workbench')); }); await page.waitForTimeout(300); await ev(() => { $('pbody').scrollTop = 330; }); await page.waitForTimeout(200); await shot('97-arsenal');
  await ev(() => { buyWeapon('bow'); buyWeapon('hammer'); buyWeapon('wand'); UI.close(); G.p.gear.blade = 2; G.p.inv = 9999; });
  for (const w of ['bow', 'wand', 'hammer', 'blade']) {
    await ev((w) => { setWeapon(w); const p = G.p; G._m = []; for (let i = 0; i < 3; i++) G._m.push(spawnMob(G.over, 'husk', p.x + (w === 'hammer' || w === 'blade' ? 14 : 60) + i * 8, p.y + i * 6, {})); G._hp = G._m.reduce((a, m) => a + m.hp, 0); INP.mouseT = -9; }, w);
    await page.keyboard.down(' '); await page.waitForTimeout(w === 'bow' ? 350 : 1200); if (w === 'bow' || w === 'wand') await shot('98-' + w); await page.waitForTimeout(1500); await page.keyboard.up(' ');
    await log(w, () => ({ dealt: G._hp - G._m.reduce((a, m) => a + Math.max(0, m.dead ? 0 : m.hp), 0), dead: G._m.filter(m => m.dead).length, tool: G.p.tool }));
    await ev(() => { for (const m of G._m) if (!m.dead) kill(G.over, m); });
  }
  // hop: find a 1-tile-wide vertical strip of water with land both sides
  const hop = await ev(() => { const m = G.over, W = WORLD; G.p.inv = 9999; for (let ty = 2; ty < W - 2; ty++) for (let tx = 2; tx < W - 2; tx++) { if (m.tiles[ty * W + tx] === T_WATER && !solid(m, tx - 1, ty) && !solid(m, tx + 1, ty) && !solid(m, tx - 2, ty) && !solid(m, tx + 2, ty) && !walkWater(plotAt(tx, ty))) { G.p.x = (tx - 1) * 16 + 8; G.p.y = ty * 16 + 10; return [tx, ty]; } } return null; });
  console.log('hop tile', hop);
  if (hop) { const x0 = await ev(() => G.p.x); await page.keyboard.down('d'); await page.waitForTimeout(60); await page.keyboard.press('Shift'); await page.waitForTimeout(500); await page.keyboard.up('d'); await log('hopped', () => ({ x: G.p.x, hops: G.stats.hops })); console.log('x0', x0); }
  // pages + journal tabs
  await ev(() => { givePage(); givePage(); givePage(); UI.tab = 'pages'; UI.open('help'); }); await page.waitForTimeout(400); await shot('99-journal');
  await ev(() => { UI.close(); save(); const d = loadSave(); newGame(d.seed, d); }); await step(2);
  await log('reload', () => ({ w: G.p.weapons, cur: G.p.weapon, pages: G.stats.pages, lit: G.builds.filter(b => b.lit).length }));
};
