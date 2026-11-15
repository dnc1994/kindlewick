// All tunable game content lives here.
const ITEMS = {
  wood: { n: 'Wood', p: 1 }, stone: { n: 'Stone', p: 1 }, fiber: { n: 'Fiber', p: 1 }, berry: { n: 'Berries', p: 2, heal: 1 },
  coal: { n: 'Coal', p: 3 }, ironore: { n: 'Iron Ore', p: 4 }, goldore: { n: 'Gold Ore', p: 8 }, sand: { n: 'Sand', p: 2 },
  fruit: { n: 'Dune Fruit', p: 4, heal: 2 }, crystal: { n: 'Frost Crystal', p: 12 }, glowcap: { n: 'Glowcap', p: 6 }, obsidian: { n: 'Obsidian', p: 10 },
  plank: { n: 'Plank', p: 4 }, rope: { n: 'Rope', p: 5 }, brick: { n: 'Brick', p: 4 }, ironbar: { n: 'Iron Bar', p: 16 }, goldbar: { n: 'Gold Bar', p: 30 },
  glass: { n: 'Glass', p: 10 }, gear: { n: 'Gear', p: 22 }, cloth: { n: 'Cloth', p: 14 }, lens: { n: 'Lens', p: 40 }, glowstone: { n: 'Glowstone', p: 120 },
  jam: { n: 'Berry Jam', p: 12, heal: 4 }, stew: { n: 'Glow Stew', p: 30, heal: 99 },
  fish: { n: 'Pondfish', p: 6, heal: 2 }, sunfish: { n: 'Sunfish', p: 70 }, roast: { n: 'Roast Fish', p: 22, heal: 6 },
  essence: { n: 'Gloom Essence', p: 6 }, chitin: { n: 'Chitin', p: 9 }, silk: { n: 'Frost Silk', p: 12 }, cinder: { n: 'Cinder', p: 12 }, slime: { n: 'Bog Slime', p: 9 }
};
const ITEM_DESC = {
  fish: 'Eat to restore 2 hearts, or roast it at the Hearth.', sunfish: 'A rare, shining catch. Sells very well.', roast: 'Eat to restore 6 hearts.',
  berry: 'Eat to restore 1 heart.', fruit: 'Eat to restore 2 hearts.', jam: 'Eat to restore 4 hearts.', stew: 'Eat to fully restore your flame.',
  essence: 'Left behind by Gloomlings. Wisps are drawn to it.', glowstone: 'Bottled daylight. Needed for the finest gear.'
};
// recipes: in -> out, t = seconds
const RECIPES = {
  charcoal: { in: { wood: 3 }, out: ['coal', 1], t: 5 }, roast: { in: { fish: 2 }, out: ['roast', 1], t: 6 }, jam: { in: { berry: 3 }, out: ['jam', 1], t: 6 }, stew: { in: { fruit: 2, glowcap: 1 }, out: ['stew', 1], t: 10 },
  plank: { in: { wood: 2 }, out: ['plank', 1], t: 3 }, rope: { in: { fiber: 3 }, out: ['rope', 1], t: 3 }, gear: { in: { ironbar: 1 }, out: ['gear', 1], t: 5 },
  cloth: { in: { rope: 2 }, out: ['cloth', 1], t: 6 }, lens: { in: { glass: 2, crystal: 1 }, out: ['lens', 1], t: 8 },
  brick: { in: { stone: 2 }, out: ['brick', 1], t: 4 }, ironbar: { in: { ironore: 2, coal: 1 }, out: ['ironbar', 1], t: 6 }, goldbar: { in: { goldore: 2, coal: 1 }, out: ['goldbar', 1], t: 8 },
  glass: { in: { sand: 2, coal: 1 }, out: ['glass', 1], t: 6 }, glowstone: { in: { crystal: 2, glowcap: 2, goldbar: 1 }, out: ['glowstone', 1], t: 15 },
  s_plank: { in: { plank: 10 }, out: ['glow', 60], t: 8 }, s_brick: { in: { brick: 10 }, out: ['glow', 60], t: 8 }, s_jam: { in: { jam: 5 }, out: ['glow', 95], t: 8 },
  s_bar: { in: { ironbar: 5 }, out: ['glow', 130], t: 10 }, s_cloth: { in: { cloth: 5 }, out: ['glow', 115], t: 10 }, s_gold: { in: { goldbar: 5 }, out: ['glow', 250], t: 12 }, s_glow: { in: { glowstone: 1 }, out: ['glow', 200], t: 12 }
};
const BUILD = {
  hearth: { n: 'Hearth', d: 'Your home flame. You relight here if snuffed out. Cooks simple things.', kind: 'craft', recipes: ['charcoal', 'jam', 'roast', 'stew'], light: 88, fixed: true },
  workbench: { n: 'Workbench', d: 'Shape raw materials. Upgrade your gear here.', cost: { wood: 10, stone: 4 }, kind: 'craft', recipes: ['plank', 'rope', 'gear', 'cloth', 'lens'], gear: true },
  kiln: { n: 'Kiln', d: 'Fires bricks, bars and glass.', cost: { stone: 15, wood: 5 }, kind: 'craft', recipes: ['brick', 'ironbar', 'goldbar', 'glass', 'glowstone'], light: 40 },
  garden: { n: 'Garden Bed', d: 'Grows food on its own. Starts with the land\'s own crop; you can plant something else.', cost: { wood: 4, fiber: 4 }, kind: 'garden' },
  lamp: { n: 'Lamp Post', d: 'Lights the night. Gloomlings will not appear near it.', cost: { plank: 2, coal: 2 }, kind: 'light', light: 72 },
  market: { n: 'Market Stall', d: 'Bundle goods into crates and trade them for Glow at a premium.', cost: { plank: 10, rope: 4 }, kind: 'craft', recipes: ['s_plank', 's_brick', 's_jam', 's_bar', 's_cloth', 's_gold', 's_glow'] },
  wispnest: { n: 'Wisp Nest', d: 'A wisp moves in and gathers everything within 6 tiles, forever.', cost: { plank: 6, glass: 2, essence: 4 }, kind: 'wisp', req: 'wisp', light: 48 },
  delver: { n: 'Delver', d: 'Digs on its own. Yields depend on the land beneath it.', cost: { brick: 8, gear: 2, plank: 4 }, kind: 'delver', req: 'delve' },
  bridge: { n: 'Bridge', d: 'Place on water or lava to cross it. Place again to remove.', cost: { plank: 2 }, kind: 'bridge' },
  fence: { n: 'Fence', d: 'Just a fence. Keeps nothing out, looks like home.', cost: { wood: 1 }, kind: 'deco' },
  flowers: { n: 'Flower Pot', d: 'No purpose at all. Butterflies approve.', cost: { fiber: 2, berry: 1 }, kind: 'deco' },
  bench: { n: 'Bench', d: 'For sitting, in principle.', cost: { plank: 3 }, kind: 'deco' },
  banner: { n: 'Banner', d: 'Says: someone lives here.', cost: { plank: 1, cloth: 1 }, kind: 'deco' },
  path: { n: 'Stone Path', d: 'Walk 25% faster. Nothing grows on it.', cost: { stone: 1 }, kind: 'path' }
};
const GEAR = {
  pick: { n: ['Twig Pick', 'Stone Pick', 'Iron Pick', 'Gold Pick', 'Glow Pick'], d: 'Gathers faster and breaks harder things.', val: [1, 2, 3, 5, 8], cost: [{ wood: 5, stone: 8 }, { plank: 6, ironbar: 4 }, { goldbar: 5, gear: 3 }, { glowstone: 3, obsidian: 10 }] },
  blade: { n: ['Wax Knife', 'Stone Blade', 'Iron Blade', 'Gold Blade', 'Glow Blade'], d: 'Hits monsters harder.', val: [2, 4, 6, 9, 13], cost: [{ wood: 4, stone: 6, fiber: 4 }, { plank: 4, ironbar: 5 }, { goldbar: 6, chitin: 4 }, { glowstone: 3, cinder: 6 }] },
  lantern: { n: ['Bare Flame', 'Glass Lantern', 'Lens Lantern', 'Sun Lantern'], d: 'See further in the dark.', val: [56, 72, 88, 108], cost: [{ glass: 2, ironbar: 2 }, { lens: 1, goldbar: 2 }, { glowstone: 2, silk: 4 }] },
  boots: { n: ['Bare Feet', 'Rope Sandals', 'Cloth Boots', 'Silk Striders'], d: 'Walk faster.', val: [1, 1.1, 1.2, 1.32], cost: [{ rope: 4 }, { cloth: 4, chitin: 3 }, { silk: 6, goldbar: 3 }] },
  vessel: { n: ['No Vessel', 'Wax Vessel I', 'Wax Vessel II', 'Wax Vessel III', 'Wax Vessel IV', 'Wax Vessel V'], d: '+1 heart per level.', val: [0, 1, 2, 3, 4, 5], cost: [{ jam: 2, essence: 3 }, { jam: 4, essence: 8 }, { stew: 2, slime: 4 }, { stew: 3, cinder: 6 }, { glowstone: 2, stew: 5 }] }
};
const TIER_NAME = ['Twig', 'Stone', 'Iron', 'Gold', 'Glow'];
const NODES = {
  tree: { n: 'Tree', hp: 4, xp: 2, drops: [['wood', 2, 3, 1]] }, pine: { n: 'Pine', hp: 5, xp: 3, drops: [['wood', 3, 4, 1]] },
  frostpine: { n: 'Frost Pine', hp: 6, xp: 4, drops: [['wood', 3, 4, 1]] }, ashtree: { n: 'Ash Tree', hp: 6, xp: 4, drops: [['wood', 2, 3, 1], ['coal', 1, 1, .5]] },
  willow: { n: 'Willow', hp: 5, xp: 3, drops: [['wood', 2, 3, 1], ['fiber', 1, 2, .7]] },
  rock: { n: 'Rock', hp: 5, xp: 2, drops: [['stone', 2, 3, 1], ['coal', 1, 1, .15]] }, coalrock: { n: 'Coal Seam', hp: 6, xp: 3, drops: [['coal', 2, 3, 1], ['stone', 1, 1, .6]] },
  ironrock: { n: 'Iron Vein', hp: 8, tier: 1, xp: 5, drops: [['ironore', 2, 3, 1], ['stone', 1, 1, .5]] }, goldrock: { n: 'Gold Vein', hp: 12, tier: 2, xp: 8, drops: [['goldore', 1, 2, 1]] },
  obsidian: { n: 'Obsidian', hp: 18, tier: 3, xp: 12, drops: [['obsidian', 1, 2, 1]] }, crystal: { n: 'Frost Crystal', hp: 14, tier: 2, xp: 10, drops: [['crystal', 1, 2, 1]] },
  bush: { n: 'Berry Bush', hp: 2, xp: 1, drops: [['berry', 2, 3, 1], ['fiber', 1, 1, .3]] }, reeds: { n: 'Reeds', hp: 2, xp: 1, drops: [['fiber', 2, 3, 1]] },
  cactus: { n: 'Cactus', hp: 4, xp: 3, drops: [['fiber', 1, 2, 1], ['fruit', 1, 1, .7]] }, sandpile: { n: 'Sand', hp: 3, xp: 2, drops: [['sand', 2, 4, 1]] },
  glowshroom: { n: 'Glowcap', hp: 3, xp: 3, drops: [['glowcap', 1, 2, 1]], light: 32 },
  star: { n: 'Fallen Star', hp: 8, xp: 25, drops: [['glow', 30, 60, 1], ['crystal', 1, 2, .5], ['glowstone', 1, 1, .2]], light: 48 },
  dig: { n: 'Buried Cache', hp: 3, xp: 8, drops: [['glow', 15, 40, 1], ['goldore', 1, 3, .4], ['ironbar', 1, 2, .35], ['crystal', 1, 1, .15], ['glowstone', 1, 1, .04]] }
};
const BIOME_NODES = {
  meadow: [['tree', 30], ['rock', 22], ['bush', 14], ['reeds', 14], ['coalrock', 8], ['ironrock', 6]],
  pine: [['pine', 38], ['rock', 16], ['coalrock', 14], ['ironrock', 13], ['bush', 7], ['reeds', 8], ['goldrock', 4]],
  dunes: [['cactus', 26], ['sandpile', 30], ['rock', 12], ['goldrock', 14], ['ironrock', 10], ['coalrock', 8]],
  frost: [['frostpine', 28], ['crystal', 18], ['rock', 14], ['ironrock', 14], ['goldrock', 10], ['coalrock', 10], ['bush', 6]],
  ember: [['obsidian', 20], ['coalrock', 24], ['ashtree', 18], ['goldrock', 16], ['ironrock', 18]],
  mire: [['glowshroom', 24], ['willow', 26], ['reeds', 22], ['rock', 12], ['bush', 12], ['coalrock', 4]]
};
const ORE = { coalrock: 1, ironrock: 1, goldrock: 1, crystal: 1, obsidian: 1 };
const GARDEN_CROP = { meadow: 'berry', pine: 'berry', dunes: 'fruit', frost: 'berry', ember: 'fruit', mire: 'glowcap' };
const DELVER_YIELD = {
  meadow: [['stone', 6], ['coal', 3], ['ironore', 1]], pine: [['coal', 5], ['ironore', 4], ['stone', 2]], dunes: [['sand', 6], ['goldore', 2], ['ironore', 2]],
  frost: [['ironore', 4], ['crystal', 2], ['goldore', 2]], ember: [['coal', 4], ['goldore', 3], ['obsidian', 2], ['ironore', 3]], mire: [['stone', 4], ['coal', 3], ['glowcap', 3]]
};
const MOBS = {
  gloomling: { n: 'Gloomling', hp: 6, dmg: 1, spd: 28, ai: 'chase', xp: 4, sh: 1, drops: [['essence', 1, 1, .8], ['glow', 2, 5, 1]] },
  husk: { n: 'Stoneshade', hp: 14, dmg: 1, spd: 22, ai: 'chase', xp: 8, sh: 1, drops: [['essence', 1, 2, 1], ['glow', 4, 8, 1]] },
  thornback: { n: 'Thornback', hp: 16, dmg: 2, spd: 20, ai: 'chase', xp: 9, sh: 2, drops: [['chitin', 1, 2, 1], ['glow', 4, 8, 1]] },
  frostmoth: { n: 'Frost Moth', hp: 9, dmg: 1, spd: 34, ai: 'shoot', fly: 1, xp: 9, sh: 1, col: '#9be3e8', drops: [['silk', 1, 2, 1], ['glow', 4, 8, 1]] },
  cinderimp: { n: 'Cinder Imp', hp: 12, dmg: 2, spd: 40, ai: 'shoot', xp: 12, sh: 0, col: '#e58b3a', drops: [['cinder', 1, 2, 1], ['glow', 6, 10, 1]] },
  bogtoad: { n: 'Bog Toad', hp: 18, dmg: 2, spd: 60, ai: 'hop', xp: 11, sh: 2, drops: [['slime', 1, 2, 1], ['glow', 5, 9, 1]] },
  glint: { n: 'Glint', hp: 8, dmg: 0, spd: 64, ai: 'flee', xp: 25, sh: 1, drops: [['glow', 40, 70, 1]] },
  tuftle: { n: 'Tuftle', hp: 4, dmg: 0, spd: 16, ai: 'wander', xp: 2, sh: 1, drops: [['fiber', 2, 3, 1]] },
  boss1: { n: 'The Rootmother', hp: 90, dmg: 2, spd: 16, ai: 'boss', xp: 80, sh: 3, col: '#e79ac0', minion: 'gloomling', drops: [['glow', 80, 120, 1]] },
  boss2: { n: 'The Cinder King', hp: 220, dmg: 2, spd: 20, ai: 'boss', xp: 200, sh: 3, col: '#e58b3a', minion: 'cinderimp', drops: [['glow', 250, 350, 1]] },
  boss3: { n: 'The Gloom Heart', hp: 480, dmg: 3, spd: 22, ai: 'boss', xp: 500, sh: 3, col: '#b58ad6', minion: 'husk', drops: [['glow', 800, 1000, 1]] }
};
const BIOME_MOBS = { meadow: ['tuftle'], pine: ['tuftle', 'gloomling'], dunes: ['thornback'], frost: ['frostmoth'], ember: ['cinderimp'], mire: ['bogtoad'] };
const DUNGEONS = [null,
  { n: 'Root Hollow', mobs: ['gloomling', 'gloomling', 'husk'], ores: ['coalrock', 'ironrock'], boss: 'boss1', relic: 'root' },
  { n: 'Cinder Vault', mobs: ['cinderimp', 'husk', 'gloomling'], ores: ['goldrock', 'ironrock'], boss: 'boss2', relic: 'crown' },
  { n: 'The Gloom Heart', mobs: ['husk', 'cinderimp', 'frostmoth', 'bogtoad'], ores: ['crystal', 'obsidian', 'goldrock'], boss: 'boss3', relic: 'dawn' }];
const RELICS = {
  root: { n: 'Rootheart', d: '+2 hearts. Your flame regrows faster.' }, crown: { n: 'Cinder Crown', d: '+30% damage. Kilns work twice as fast.' },
  dawn: { n: 'Shard of Dawn', d: 'Wisps and Delvers work twice as fast. The night is gentler.' }
};
const SKILLS = [
  { n: 'Forage', c: '#8fd06a', s: [['keen', 'Keen Hands', '25% chance to double what you gather'], ['regrow', 'Green Thumb', 'The land regrows 40% faster'], ['magnet', 'Magnet Wax', 'Pull in drops from much further'], ['prospect', 'Prospector', 'Ore veins appear twice as often'], ['bounty', 'Bounty', '+1 of everything a node drops']] },
  { n: 'Craft', c: '#e58b3a', s: [['quick', 'Quick Hands', 'Workshops are 35% faster'], ['wisp', 'Wispcalling', 'Unlocks the Wisp Nest (idle gathering)'], ['thrift', 'Thrift', '25% chance of a free extra craft'], ['delve', 'Delving', 'Unlocks the Delver (idle mining)'], ['twin', 'Twin Wisps', 'Every Wisp Nest hosts 2 wisps']] },
  { n: 'Fight', c: '#e0584e', s: [['stout', 'Stout Flame', '+2 hearts'], ['sharp', 'Sharp Edge', '+30% damage'], ['wind', 'Second Wind', 'Hearts regrow twice as fast'], ['flare', 'Flare', 'Swings hit every nearby monster'], ['phoenix', 'Phoenix Wick', 'Once every 90s, reignite on the spot']] },
  { n: 'Fortune', c: '#f2c14e', s: [['haggle', 'Haggler', '+30% Glow from everything'], ['swift', 'Swift Wick', '+15% move speed'], ['lucky', 'Lucky Find', 'Chests hold 50% more'], ['scholar', 'Scholar', '+30% experience'], ['kindler', 'Kindler', 'New land costs 25% less']] }
];
const st = k => G.stats[k] || 0;
const QUESTS = [
  { t: 'First sparks', d: 'Hold click or Space near trees and rocks. Gather 6 Wood and 6 Stone.', c: () => [Math.min(st('g_wood'), 6) + Math.min(st('g_stone'), 6), 12], r: 15 },
  { t: 'A place to work', d: 'Press B and build a Workbench.', c: () => [st('b_workbench'), 1], r: 15 },
  { t: 'Straight lines', d: 'Walk up to the Workbench, use it, and craft 4 Planks.', c: () => [st('c_plank'), 4], r: 20 },
  { t: 'Better tools', d: 'At the Workbench, upgrade to the Stone Pick.', c: () => [G.p.gear.pick, 1], r: 25 },
  { t: 'Push back the Gloom', d: 'Click the dark land beside yours to kindle a new plot.', c: () => [st('plots') - 1, 1], r: 30 },
  { t: 'Not alone', d: 'Someone is lost in the Gloom near home. Kindle a plot marked ? and free whoever is there.', c: () => [st('folk'), 1], r: 60 },
  { t: 'Fire and clay', d: 'Build a Kiln.', c: () => [st('b_kiln'), 1], r: 30 },
  { t: 'Learn something', d: 'Level up, then press K and spend a skill point.', c: () => [st('spent'), 1], r: 30 },
  { t: 'Hot metal', d: 'Smelt 3 Iron Bars in the Kiln (Iron Ore + Coal). Iron veins need a Stone Pick.', c: () => [st('c_ironbar'), 3], r: 50 },
  { t: 'Grow your own', d: 'Build a Garden Bed.', c: () => [st('b_garden'), 1], r: 40 },
  { t: 'Old stones', d: 'Find and solve a shrine puzzle. Look for the glints in the Gloom.', c: () => [st('puzzles'), 1], r: 80 },
  { t: 'Into the dark', d: 'Find the Root Hollow and defeat what lives there.', c: () => [st('d1'), 1], r: 150 },
  { t: 'Many hands', d: 'Learn Wispcalling and build a Wisp Nest.', c: () => [st('b_wispnest'), 1], r: 100 },
  { t: 'A lit land', d: 'Own 12 plots.', c: () => [st('plots'), 12], r: 200 },
  { t: 'The burning throne', d: 'Clear the Cinder Vault.', c: () => [st('d2'), 1], r: 400 },
  { t: 'Daybreak', d: 'Find the Gloom Heart in the far lands and put it out.', c: () => [st('d3'), 1], r: 1500 },
  { t: 'Side doors', d: 'Strange doorways dot the land, each with its own rules. Clear any one of them.', c: () => [dkCleared(), 1], r: 300 },
  { t: 'Sleeping giants', d: 'Shapes loom in the Gloom of the far lands. Find a wonder and awaken it.', c: () => [st('wonders'), 1], r: 400 },
  { t: 'The long light', d: 'Kindle every plot. No rush.', c: () => [st('plots'), 49], r: 5000 }
];
