export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f) => console.log(l, JSON.stringify(await ev(f)));
  await ev(() => { for (const k in ITEMS) G.inv[k] = 300; G.glow = 1e6; G.p.sp = 40; G.p.inv = 9999; });
  // trinkets
  await ev(() => { for (let i = 0; i < 8; i++) giveTrinket(3); G.p.trinkets.push({ n: 'Test Ring', r: 2, e: false, m: [['dmg', 50], ['hp', 1], ['speed', 10]] }); });
  await log('trinkets', () => { const b = [wdmg(), maxHP()]; equipTrinket(G.p.trinkets.length - 1); equipTrinket(0); equipTrinket(1); equipTrinket(2); return { n: G.p.trinkets.length, before: b, after: [wdmg(), maxHP()], worn: G.p.trinkets.filter(t => t.e).length, tk: tk('dmg') }; });
  await ev(() => UI.open('bag')); await page.waitForTimeout(300); await ev(() => { $('pbody').scrollTop = 260; }); await page.waitForTimeout(200); await shot('b0-bag');
  await ev(() => { salvTrinket(3); UI.close(); });
  // skills incl perks
  await ev(() => { for (const b of SKILLS) for (const s of b.s) learn(s[0]); UI.open('skills'); }); await page.waitForTimeout(300); await shot('b1-skills'); await ev(() => UI.close());
  await log('skills', () => ({ n: Object.keys(G.p.skills).length, sp: G.p.sp }));
  // pets
  await ev(() => { G.stats.digs = 3; G.stats.stars = 1; G.stats.dk_mine = 1; }); await step(3);
  await log('pets', () => ({ pets: G.p.pets, pet: G.p.pet }));
  for (const k of ['mote', 'tuft', 'hoot']) { await ev((k) => { setPet(k); const p = G.p; spawnMob(G.over, 'gloomling', p.x + 30, p.y, {}); }, k); await page.keyboard.down(' '); await step(4); await page.keyboard.up(' '); }
  await page.waitForTimeout(300); await shot('b2-pet');
  // tiers, pen, crops, chains
  await ev(() => { G.stats.v_tallow = 1; G.stats.v_ashby = 1; G.stats.v_marrow = 1; spawnFolk(); place('workbench', 41, 45); place('kiln', 43, 45); place('garden', 40, 46); place('pen', 44, 46); place('wispnest', 40, 44);
    const B = k => G.builds.find(b => b.k === k); G._B = B; upTier(B('workbench')); upTier(B('workbench')); upTier(B('wispnest')); B('garden').crop = 'wheat';
    G.inv.ironbar = 0; G.inv.gear = 0; G.inv.wheat = 0; G.inv.wool = 0; G.inv.milk = 0; setOrder(B('workbench'), 'gear'); });
  await step(120);
  await log('chain', () => ({ gear: G.inv.gear, ironbar: G.inv.ironbar, chains: G.stats.chains, wheat: G.inv.wheat, wool: G.inv.wool, milk: G.inv.milk, tier: G._B('workbench').tier, wisps: G._B('wispnest').wisps.length }));
  await ev(() => { UI.open('building', G._B('garden')); }); await page.waitForTimeout(300); await shot('b3-garden'); await ev(() => UI.close());
  await ev(() => { G.p.x = 42 * 16 + 8; G.p.y = 47 * 16; }); await page.waitForTimeout(500); await shot('b4-base');
  // meals
  await log('meal', () => { const s0 = tk('speed'); G.p.hp = maxHP(); eat('pie'); eat('feast'); return { s0, s1: tk('speed'), dmg: tk('dmg'), buffs: Object.keys(G.buffs), meals: G.stats.meals }; });
  await step(2);
  await ev(() => { save(); const d = loadSave(); newGame(d.seed, d); }); await step(3);
  await log('reload', () => ({ tr: G.p.trinkets.length, worn: G.p.trinkets.filter(t => t.e).length, pet: G.p.pet, tier: G.builds.find(b => b.k === 'workbench').tier, crop: G.builds.find(b => b.k === 'garden').crop, hp: [G.p.hp, maxHP()] }));
  await ev(() => { G.auto = true; G.idleT = 9; G.p.inv = 0; }); await step(120); await log('soak', () => ({ lvl: G.p.lvl, hp: G.p.hp }));
};
