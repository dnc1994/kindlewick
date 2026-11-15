export default async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.click('#tnew'); await page.waitForTimeout(1500);
  const log = async (l, f) => console.log(l, JSON.stringify(await page.evaluate(f)));
  await page.evaluate(() => { window.run = n => { for (let i = 0; i < n; i++) { G.p.inv = 0; G.p.hp = 99; G.freeze = 0; update(.05); } }; G.inv.stone = 20; G.inv.wood = 20; G.p.gear.blade = 3; });
  await log('build + panel', () => { let ok = false; out: for (let y = 38; y < 47; y++) for (let x = 37; x < 47; x++) if (canPlace('rush', x, y)) { place('rush', x, y); ok = true; break out; } const b = G.builds.find(b => b.k === 'rush'); G.p.x = b.x; G.p.y = b.y + 14; INP.pressed = true; doAction(b); INP.pressed = false; return { ok, panel: UI.kind, shown: $('panel').style.display, cost: BUILD.rush.cost }; });
  await page.waitForTimeout(300); await shot('r0-panel');
  await log('single: lurker', () => { act('rush:lurker'); const m = G.dun; run(40); const b = m.boss; return { map: m.name, boss: b && b.k, queue: m.rq.length, stealth: m.stealth }; });
  await log('single ends', () => { const m = G.dun, g = G.glow; mobDie(m, m.boss); run(80); const r = { done: m.done, noNewBoss: m.boss.dead, drops: m.ents.filter(e => e.t === 'drop').length, glowSame: G.glow === g, lampsLeft: m.ents.filter(e => e.kind === 'lamp').length }; leaveDungeon(); return r; });
  await log('all eight', () => { act('rush:all'); const m = G.dun, seen = [], notes = {}; for (let n = 0; n < 8; n++) { let t = 0; while ((!m.boss || m.boss.dead) && t++ < 200) run(1); const b = m.boss; seen.push(b.k); G.p.x = b.x; G.p.y = b.y + 40; run(60);
      if (b.k === 'boss1') notes.roots = m.ents.filter(e => e.kind === 'root').length; if (b.k === 'boss3') { notes.shield = b.shield; for (const v of m.veins) breakNode(m, v); run(5); notes.bare = !b.shield; } if (b.k === 'keystone') notes.slick = !!m.slick; if (b.k === 'warden') notes.arms = (b.arms || []).length; if (b.k === 'lurker') notes.lamps = (b.lamps || []).length; if (b.k === 'firstdark') notes.sunlamps = (b.lamps || []).length;
      b.shield = false; mobDie(m, b); run(5); } run(100); const left = { roots: m.ents.filter(e => e.kind === 'root').length, saws: m.ents.filter(e => e.t === 'saw').length, slick: !!m.slick }; return { seen: seen.join(','), notes, done: m.done, rushes: G.stats.rushes, leftAfter: left }; });
  await log('leave', () => { const m = G.dun; usePortal(m.ents.find(e => e.t === 'portal')); return { over: G.map === G.over, bar: $('boss').style.display }; });
  console.log('ERRORS', JSON.stringify(errs));
};
