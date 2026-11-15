export default async (page, shot) => {
  await page.click('#tnew'); await page.waitForTimeout(1800);
  const ev = (f, a) => page.evaluate(f, a);
  const step = (sec) => ev((sec) => { for (let i = 0; i < sec * 20; i++) { G.freeze = 0; update(.05); } }, sec);
  const log = async (l, f) => console.log(l, JSON.stringify(await ev(f)));
  await log('early', () => ({ threat: threat().toFixed(2), cost: plotCost(), gloomHP: spawnMob(G.over, 'gloomling', 100, 100, {}).hp }));
  await ev(() => { for (const k in ITEMS) G.inv[k] = 500; G.glow = 1e8; let n = 0; while (n++ < 60) { const p = G.plots.find(p => canKindle(p)); if (!p) break; buyPlot(p); } G.p.gear.pick = 4; G.p.gear.blade = 3; G.p.sp = 9; }); await step(3);
  await log('late', () => ({ threat: threat().toFixed(2), gloomHP: spawnMob(G.over, 'gloomling', 100, 100, {}).hp, dmg: mdmg(MOBS.gloomling), shrines: G.plots.filter(p => p.feat && p.feat.k === 'shrine').map(p => p.feat.type + p.feat.tier).join() }));
  // weapons + mastery
  await log('weapons', () => { buyWeapon('bow'); buyWeapon('wand'); const a = wdmg(); upWeapon('wand'); upWeapon('wand'); const b = wdmg(); mastery('dmg'); mastery('dmg'); return { wand0: a, wand2: b, mast: wdmg(), lv: G.p.wlv, sp: G.p.sp }; });
  // elite + lunge in the overworld, player takes real damage
  await ev(() => { const p = G.p; p.x = 42 * 16; p.y = 46 * 16; p.hp = maxHP(); p.inv = 0; const e = spawnMob(G.over, 'gloomling', p.x + 40, p.y, { wasHit: true }); e.elite = true; e.hp *= 6; e.mhp = e.hp; G._e = e; });
  await step(8); await page.waitForTimeout(300); await shot('c0-elite');
  await log('elite', () => ({ hp: G.p.hp + '/' + maxHP(), eliteHp: Math.round(G._e.hp) + '/' + Math.round(G._e.mhp), zones: (G.over.zones || []).length }));
  await ev(() => { kill(G.over, G._e); G.p.inv = 9999; });
  // every boss: run its AI for a while, count what it throws, then kill it
  for (const [kind, enter] of [['story1', () => enterDungeon(1)], ['story3', () => enterDungeon(3)], ['vault', () => enterKind('vault')], ['maze', () => enterKind('maze')], ['temple', () => enterKind('temple')]]) {
    await ev(([k, f]) => { if (G.dun) leaveDungeon(); G.stats['cd_' + k] = 0; eval('(' + f + ')()'); const b = G.dun.boss; G.p.x = b.x - 40; G.p.y = b.y + 30; G.p.inv = 9999; G._moves = {}; }, [kind, enter.toString()]);
    let seen = { proj: 0, zones: 0, st: {} };
    for (let i = 0; i < 12; i++) { await step(2); const r = await ev(() => ({ proj: G.dun.ents.filter(e => e.t === 'proj').length, zones: (G.dun.zones || []).length, st: G.dun.boss.st, ph: G.dun.boss.ph || 0 })); seen.proj = Math.max(seen.proj, r.proj); seen.zones = Math.max(seen.zones, r.zones); if (r.st) seen.st[r.st] = 1; if (i === 4) await ev(() => { G.dun.boss.hp = G.dun.boss.mhp * .5; }); if (i === 8) await ev(() => { G.dun.boss.hp = G.dun.boss.mhp * .2; }); if (i === 9 && kind !== 'story1') { await page.waitForTimeout(250); await shot('c1-' + kind); } }
    await ev(() => { hitMob(G.dun, G.dun.boss, 1e9); }); await step(1);
    await log(kind, () => ({ chest: !!G.dun.ents.find(e => e.t === 'chest' && (e.src === 'boss' || e.final)), bossK: G.stats.bossK }));
    console.log('   saw', JSON.stringify(seen));
  }
  // vault traps hurt, haul is halved on death
  await ev(() => { leaveDungeon(); G.stats.cd_vault = 0; enterKind('vault'); G.p.inv = 0; G.p.hp = 3; const s = G.dun.ents.find(e => e.t === 'saw'); G.p.x = s.x; G.p.y = s.y + 5; G.inv.coal = 100; addItem('coal', 40); });
  await page.waitForTimeout(300); await shot('c2-vault'); await step(6);
  await log('died in vault', () => ({ inDun: !!G.dun, coal: G.inv.coal, hp: G.p.hp }));
  // arena champion at wave 5
  await ev(() => { G.stats.cd_arena = 0; enterKind('arena'); G.p.inv = 9999; });
  for (let w = 0; w < 5; w++) { await step(5); if (w < 4) await ev(() => { for (const e of G.dun.ents.slice()) if (e.t === 'mob' && !e.dead) hitMob(G.dun, e, 1e9); }); await step(1); }
  await log('arena', () => ({ wave: G.dun.wave, boss: G.dun.ents.filter(e => e.t === 'mob' && !e.dead).map(e => e.k).join() }));
  await ev(() => leaveDungeon());
  // shrines
  await log('relay', () => { const pl = G.plots.find(p => p.feat && p.feat.type === 'R' && p.feat.tier === 1), f = pl.feat; for (const e of f.ents.filter(e => e.kind === 'brazier').slice(0, 3)) strike(e); return { lit: f.ents.filter(e => e.lit).length, burn: f.burn }; });
  await step(12);
  await log('relay burns out', () => { const pl = G.plots.find(p => p.feat && p.feat.type === 'R' && p.feat.tier === 1), f = pl.feat; const lit = f.ents.filter(e => e.lit).length; for (const e of f.ents.filter(e => e.kind === 'brazier')) strike(e); return { litAfter12s: lit, solved: pl.solved, relays: G.stats.relays }; });
  await ev(() => { const pl = G.plots.find(p => p.feat && p.feat.type === 'L' && p.feat.tier === 2); G.p.x = (pl.px * 12 + 6) * 16 + 8; G.p.y = (pl.py * 12 + 6) * 16; G.tod = .3; }); await page.waitForTimeout(500); await shot('c3-lights5');
  await log('pips', () => { const pl = G.plots.find(p => p.feat && p.feat.type === 'P'), f = pl.feat; strike(f.ents.find(e => e.num === 1)); return { n: f.n, tl: f.tl }; });
  // wonder trial
  await ev(() => { const e = G.wond.forge; G.p.x = e.x; G.p.y = e.y + 24; G.p.inv = 9999; wake(e); }); await step(20); await page.waitForTimeout(300); await shot('c4-trial');
  await log('trial mid', () => ({ t: G.trial && Math.round(G.trial.t), mobs: G.over.ents.filter(e => e.trial && !e.dead).length, awake: st('w_forge') }));
  await step(30); await page.waitForTimeout(600); await shot('c5-woke');
  await log('trial end', () => ({ awake: st('w_forge'), hp: maxHP(), trial: !!G.trial }));
  // companions all active
  await ev(() => { G.stats.digs = 3; G.stats.stars = 1; G.stats.dk_mine = 1; G.p.x = 42 * 16; G.p.y = 46 * 16; }); await step(30); await page.waitForTimeout(300); await shot('c6-pets');
  await log('pets', () => ({ pets: Object.keys(G.petS || {}), wood: G.inv.wood }));
  await ev(() => { save(); const d = loadSave(); newGame(d.seed, d); }); await step(3);
  await log('reload', () => ({ wlv: G.p.wlv, mast: G.p.mast, w: st('w_forge'), hp: maxHP() }));
};
