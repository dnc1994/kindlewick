// Procedural pixel art: every sprite is authored here as text, no external assets.
const PAL = {
  k: '#1a1423', K: '#3b2f4a', w: '#f4ecd8', W: '#cfc6b8', g: '#7fb860', G: '#4f8f4a', d: '#2f6b47', a: '#a8d672',
  y: '#f2c14e', o: '#e58b3a', r: '#d0483f', R: '#8c2f3a', b: '#5aa9e6', B: '#3a6ea5', n: '#8a5a3c', N: '#5e3b2e',
  t: '#d9a066', s: '#9aa0a8', S: '#6b6f7a', p: '#b58ad6', P: '#6f4a9c', c: '#9be3e8', C: '#4fb3bf', m: '#e79ac0',
  e: '#2a2438', i: '#c7d0d9', f: '#ffe9a6', u: '#e8d5a0', U: '#c9ad72', x: '#f7f7ff', X: '#cfd9ee', v: '#5b3a6e', V: '#3a2548',
  q: '#9aa0a8', Q: '#9aa0a8', z: '#d0483f', Z: '#f4ecd8'
};
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function mk(rows, swap) {
  if (typeof rows === 'string') rows = rows.split('/');
  const w = Math.max(...rows.map(r => r.length)), h = rows.length, c = cv(w, h), x = c.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < rows[j].length; i++) {
    let ch = rows[j][i]; if (ch === '.' || ch === ' ') continue;
    if (swap && swap[ch]) ch = swap[ch];
    x.fillStyle = PAL[ch] || ch; x.fillRect(i, j, 1, 1);
  }
  return c;
}
const _fl = new WeakMap(), _fp = new WeakMap(), _url = new WeakMap();
function flash(c) {
  let f = _fl.get(c); if (f) return f;
  f = cv(c.width, c.height); const x = f.getContext('2d');
  x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  _fl.set(c, f); return f;
}
function flip(c) {
  let f = _fp.get(c); if (f) return f;
  f = cv(c.width, c.height); const x = f.getContext('2d');
  x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0);
  _fp.set(c, f); return f;
}
function urlOf(c) { let u = _url.get(c); if (!u) { u = c.toDataURL(); _url.set(c, u); } return u; }

const SPR = {};
// ---------- Wick, the candle ----------
const WICK_BODY = ['....kkkk....', '..kkwwwwkk..', '..kwwwwwwk..', '..kwwwwwwk..', '..kwkwwkwk..', '..kwkwwkwk..', '..kwwwwmwk..', '.krrrrrrrk..', 'krrkWwwwWk..', '.kkkWWWWWk..', '...kkkkkk...'];
SPR.wick = [mk(WICK_BODY.concat(['...nk..kn...', '...kk..kk...'])), mk(WICK_BODY.concat(['..nk...kn...', '..kk....kk..'])), mk(WICK_BODY.concat(['...nk.kn....', '...kk.kk....']))];
// ---------- resource nodes ----------
const TREE = ['......kkkk......', '....kkggggkk....', '...kgggagggGk...', '..kggaaggggGGk..', '.kggaagggggGGGk.', '.kgggggggggGGGk.', 'kggggggggGGGGGdk', 'kgggggggGGGGGGdk', 'kgGggggGGGGGGddk', 'kGGGgGGGGGGGdddk', '.kGGGGGGGGGdddk.', '.kdGGGGGGddddk..', '..kkdddddddkk...', '....kknNkkk.....', '.....knNk.......', '.....knNk.......', '....kknNkk......', '....knnNNk......', '.....kkkk.......'];
SPR.tree = mk(TREE);
SPR.ashtree = mk(TREE, { g: 'o', a: 'y', G: 'r', d: 'R', n: 'K', N: 'e' });
SPR.willow = mk(TREE, { g: 'C', a: 'c', G: 'd', d: '#24503f' });
const PINE = ['.......kk.......', '......kddk......', '.....kdGGdk.....', '....kdGGGGdk....', '...kdGGgGGGdk...', '....kkGGGGkk....', '...kdGGgGGGdk...', '..kdGGggGGGGdk..', '.kdGGGgGGGGGGdk.', '..kkkGGGGGGkkk..', '..kdGGGgGGGGdk..', '.kdGGGggGGGGGdk.', 'kdGGGGgGGGGGGGdk', '.kkkkkknNkkkkkk.', '......knNk......', '......knNk......', '.....kknNkk.....', '......kkkk......'];
SPR.pine = mk(PINE);
SPR.frostpine = mk(PINE, { g: 'x', G: 'X', d: 'b' });
SPR.cactus = mk(['......kmk.......', '.....kgagk......', '.....kgggk......', '.kk..kgagk......', 'kggk.kgggk..kk..', 'kgGk.kgagk.kggk.', 'kgGkkkgggk.kgGk.', 'kgGGGGgagkkkgGk.', '.kGGGGgggGGGGGk.', '..kkkkgagGGGGk..', '.....kgggkkkk...', '.....kgagk......', '.....kgGgk......', '.....kGGGk......', '......kkk.......']);
SPR.bush = mk(['....kkkkkkk.....', '..kkggaggggkk...', '.kggrgggggrGGk..', 'kggggggrgggGGGk.', 'kgrggggggggrGGk.', 'kgggggrgggGGGGk.', 'kGGgggggGrGGGdk.', '.kGGGGGGGGGddk..', '..kkkkkkkkkkk...']);
const ROCK = ['.....kkkkkk.....', '...kkWWWsssk....', '..kWWWsQsssSk...', '.kWWssssqsssSk..', '.kWssqsssQsSSk..', 'kWsQsssssqsSSSk.', 'kssssqsQssSSSSk.', 'ksssssssSSqSSSk.', '.kSSSSSSSSSSSk..', '..kkkkkkkkkkk...'];
SPR.rock = mk(ROCK);
SPR.coalrock = mk(ROCK, { q: 'e', Q: 'e' });
SPR.ironrock = mk(ROCK, { q: 't', Q: 'o' });
SPR.goldrock = mk(ROCK, { q: 'y', Q: 'f' });
SPR.obsidian = mk(ROCK, { W: 'p', s: 'P', S: 'V', q: 'p', Q: 'm' });
SPR.crystal = mk(['.......kk.......', '......kcck......', '..kk..kcCk..kk..', '.kcck.kwCk.kcck.', '.kcCk.kcCkkkwCk.', '.kwCkkcccCkcCCk.', '.kcCCkcwcCkcCBk.', '..kCCkcwcCCCBk..', '..kCBkcccCCBBk..', '.kkkBBcCCCBBkkk.', 'kSSkkkkBBBkkkSSk', '.kkSSSkkkkSSSkk.', '...kkk....kkk...']);
SPR.glowshroom = mk(['....kkkkkk......', '..kkccccccKk....', '.kccwcccCcCCk...', 'kccccccwcCCCCk..', 'kcCcccccCCCCCk..', '.kkkkwwWkkkkk...', '....kwwWk..kk...', '....kwwWk.kcCk..', '....kwwWk.kkWk..', '.....kkk...kk...']);
SPR.reeds = mk(['..k......k......', '.kak....kgk..k..', '.kgk.k..kgk.kak.', '.kgkkak.kgk.kgk.', '..kgkgk.kgkkgk..', '..kgkgkkgGkgGk..', '..kGkgGkgGkGk...', '...kGGGGGGGGk...', '....kkkkkkkk....']);
SPR.sandpile = mk(['......kkkk......', '....kkuuuukk....', '..kkuuuwuuuUkk..', '.kuuwuuuuuuUUUk.', 'kuuuuuuuUuUUUUUk', '.kkkkkkkkkkkkkk.']);
// ---------- buildings ----------
SPR.hearth = mk(['......nNn.......', '..kkknNNNnkkk...', '.ksWknnNnnkWsk..', 'ksWsskkkkksWsSk.', 'ksssSsWsSssSSSk.', '.kSSkSsSkSSSSk..', '..kkkkkkkkkkk...']);
SPR.workbench = mk(['..........kk....', '.........kiik...', 'kkkkkkkkkkttkkk.', 'kttttttttttttuk.', 'ktnnnnnnnnnnntk.', 'kkkkkkkkkkkkkkk.', '.kNk.......kNk..', '.kNkkkkkkkkkNk..', '.kNkNNNNNNNkNk..', '.kNk.......kNk..', '.kkk.......kkk..']);
SPR.kiln = mk(['......kkkk......', '....kkssssSkk...', '...ksWssssSSSk..', '..ksWsssssssSSk.', '..ksssskkkssSSk.', '.ksWsskeeekssSSk', '.kssskeeeeekssSk', '.kssskeeeeekSSSk', '.kSSSkkkkkkkSSSk', '..kkkkkkkkkkkkk.']);
SPR.wispnest = mk(['....kkkkkk......', '...knnnnnnk.....', '..knk....knk....', '..knk...kkkkk...', '..knk...kyyyk...', '..knk..kkcwckk..', '..knk..kcwwwck..', '..knk..kcwwcck..', '..knk..kkccckk..', '..knk...kyyyk...', '..knk...kkkkk...', '..knk...........', '..knk...........', '.kknkk..........', 'kSSnSSk.........', '.kkkkk..........']);
SPR.delver = mk(['.......kk.......', '......kiik......', '.....kikkik.....', '....kik..kik....', '...knkkiikknk...', '...knkiSSiknk...', '..knk.kiik.knk..', '..knk.kSSk.knk..', '.knk..kiik..knk.', '.knk...kk...knk.', 'knkksssSSssskknk', 'kkkSSSSSSSSSSkkk', '..kkkkkkkkkkkk..']);
SPR.garden = mk(['kkkkkkkkkkkkkkkk', 'knnnnnnnnnnnnnnk', 'knNNnNNNnNNNnNNk', 'knNNnNNNnNNNnNNk', 'knnnnnnnnnnnnnnk', 'kNNNNNNNNNNNNNNk', 'kkkkkkkkkkkkkkkk']);
SPR.lamp = mk(['.....kkkkkk.....', '....kyyfyyyk....', '....kyfffyyk....', '....kyyfyyyk....', '.....kkkkkk.....', '......kSSk......', '......kSsk......', '......kSsk......', '......kSsk......', '......kSsk......', '.....kkSskk.....', '.....kSSSSk.....', '......kkkk......']);
SPR.market = mk(['kkkkkkkkkkkkkkkk', 'krrwwrrwwrrwwrrk', 'krrwwrrwwrrwwrrk', 'kRRWWRRWWRRWWRRk', '.kkkkkkkkkkkkkk.', '.kn..........nk.', '.kn.yy.rr.gg.nk.', '.knkkkkkkkkkknk.', '.kttttttttttttk.', '.ktnnnnnnnnnntk.', '.ktnnnnnnnnnntk.', '.kkkkkkkkkkkkkk.']);
SPR.path = (() => { const c = cv(16, 16), x = c.getContext('2d'), r = mulberry(7); x.fillStyle = '#b9a98c'; x.fillRect(1, 1, 14, 14); for (let i = 0; i < 26; i++) { x.fillStyle = pick(['#a39377', '#cbbd9f', '#a39377']); x.fillRect(1 + Math.floor(r() * 13), 1 + Math.floor(r() * 13), 2, 1); } x.fillStyle = '#8d7e66'; x.fillRect(1, 14, 14, 1); return c; })();
// ---------- creatures ----------
const GLOOM = ['....kkkk....', '..kkPPPPkk..', '.kPPPPPPPPk.', '.kPyyPPyyPk.', 'kPPykPPykPPk', 'kPPPPPPPPPPk', 'kPVPPPPPPVPk', '.kVVPPPPVVk.', '..kkVkkVkk..'];
SPR.gloomling = mk(GLOOM);
SPR.husk = mk(GLOOM, { P: 'S', V: 'K', y: 'r' });
SPR.thornback = mk(['..k...k...k...', '.ktk.ktk.ktk..', '.kttkkttkkttk.', 'kttntttnttnttk', 'ktnnnnnnnnnnnk', 'kkwknnnnnnnnkk', '.kkknnNNNNNk..', '..kNkk..kkNk..', '..kk......kk..']);
SPR.frostmoth = mk(['.kk........kk.', 'kcckk....kkcck', 'kcxcck..kccxck', 'kcxxcckkccxxck', '.kcxxckkcxxck.', '..kcckwwkcck..', '..kccckkccck..', '.kcxck..kcxck.', '.kkk......kkk.']);
SPR.cinderimp = mk(['.k......k.', 'kok....kok', 'kookkkkook', '.kooooook.', '.koyooyok.', '.kokookok.', '.kooooook.', '.korrrrok.', '..kooook..', '..kok.kok.', '..kk...kk.']);
SPR.bogtoad = mk(['..kkk....kkk..', '.kywkkkkkkwyk.', '.kkkddddddkkk.', 'kddddddddddddk', 'kdGddddddddGdk', 'kddkkkkkkkkddk', '.kddddddddddk.', 'kGGkkddddkkGGk', 'kkkk.kkkk.kkkk']);
SPR.tuftle = mk(['...kkkkkk...', '.kkwwwwwwkk.', 'kwwwwwwwwwwk', 'kwwwkwwkwwwk', 'kwwwwwwwwwwk', 'kWwwwmmwwwWk', '.kWWWWWWWWk.', '..knk..knk..', '..kk....kk..']);
const BOSS = ['......k..k..k.......', '.....kyk.kyk.kyk....', '.....kyykkykkyyk....', '....kkyyyyyyyyykk...', '..kkPPPPPPPPPPPPPkk.', '.kPPPPPPPPPPPPPPPPPk', '.kPPyyyPPPPPPyyyPPPk', 'kPPPykyPPPPPPykyPPPk', 'kPPPyyyPPPPPPyyyPPPk', 'kPPPPPPPPPPPPPPPPPPk', 'kPPPPkwkwkwkwkPPPPPk', 'kPPPPPkkkkkkkPPPPPVk', 'kPVPPPPPPPPPPPPPPVVk', '.kVVPPPPPPPPPPPPVVk.', '.kVVVVPPPPPPPVVVVVk.', '..kkVVVkkVVkkVVVkk..', '....kkk..kk..kkk....'];
SPR.boss1 = mk(BOSS, { P: 'G', V: 'd', y: 'm' });
SPR.boss2 = mk(BOSS, { P: 'r', V: 'R', y: 'f' });
SPR.boss3 = mk(BOSS);
SPR.star = mk(['.....kk.....', '....kffk....', '....kfyk....', 'kkkkkfykkkkk', 'kffffwyyyyok', '.kkyywyyyok.', '..kyyyyyok..', '..kyyyoyyk..', '.kyyokkoyok.', '.kyokk.kkok.', '.kkk....kkk.']);
SPR.dig = mk(['....kkkkkk....', '..kknnnnnnkk..', '.knnrnnnnrnnk.', 'knnnnrnnrnnnNk', 'knnnnnrrnnnNNk', 'knnnnrnnrnNNNk', '.kkkkkkkkkkkk.']);
const _gd = new WeakMap(), _bg = new WeakMap();
function gild(c) { let f = _gd.get(c); if (f) return f; f = cv(c.width, c.height); const x = f.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(242,193,78,.6)'; x.fillRect(0, 0, c.width, c.height); _gd.set(c, f); return f; }
function big(c) { let f = _bg.get(c); if (f) return f; f = cv(c.width * 2, c.height * 2); const x = f.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, c.width * 2, c.height * 2); _bg.set(c, f); return f; }
SPR.glint = gild(SPR.tuftle);
// ---------- world objects ----------
SPR.brazier = mk(['kkkkkkkkkkkk', 'kSseeeeeesSk', '.kSSSSSSSSk.', '..kkSSSSkk..', '....kSSk....', '....kSSk....', '...kkSSkk...', '..kSSSSSSk..', '..kkkkkkkk..']);
const CHIME = ['...kkkkkk...', '..kWWsssSk..', '.kWsssssSSk.', '.kWskkkksSk.', '.kskzzzzkSk.', '.kskzZzzkSk.', '.kskzzzzkSk.', '.ksskkkksSk.', '.kssssssSSk.', '.kssssssSSk.', '.kSssssSSSk.', 'kkSSSSSSSSkk', 'kkkkkkkkkkkk'];
SPR.chime = [mk(CHIME, { z: 'r', Z: 'w' }), mk(CHIME, { z: 'b', Z: 'w' }), mk(CHIME, { z: 'y', Z: 'w' }), mk(CHIME, { z: 'g', Z: 'w' })];
SPR.pipstone = mk(CHIME, { z: 'e', Z: 'e' });
const CHEST = ['..kkkkkkkkkk..', '.knnnnnnnnnnk.', 'knnttttttttnnk', 'knttttttttttnk', 'kkkkkkyykkkkkk', 'knnnnkyyknnnnk', 'knNNNkkkkNNNnk', 'knNNNNNNNNNNnk', 'knNNNNNNNNNNnk', 'kkkkkkkkkkkkkk'];
SPR.chest = mk(CHEST);
SPR.chestOpen = mk(['.kkkkkkkkkkkk.', 'knttttttttttnk', 'kkkkkkkkkkkkkk', 'keeeeeeeeeeeek', 'kkkkkkkkkkkkkk', 'knnnnkeeknnnnk', 'knNNNkkkkNNNnk', 'knNNNNNNNNNNnk', 'knNNNNNNNNNNnk', 'kkkkkkkkkkkkkk']);
const ARCH = ['....kkkkkkkk....', '..kkssWWsssSkk..', '.kssWkkkkkksSSk.', '.ksWkVVVVVVkSSk.', 'ksskVVPPPPVVkSSk', 'ksskVPPppPPVkSSk', 'kWskVPppppPVkSSk', 'ksskVPPppPPVksSk', 'ksskVVPPPPVVkSSk', 'kSskVVVPPVVVkSSk', 'kSSkVVVVVVVVkSSk', 'kkkkkkkkkkkkkkkk'];
SPR.arch = [null, mk(ARCH, { P: 'd', p: 'g', V: '#1d3a2a' }), mk(ARCH, { P: 'R', p: 'o', V: '#3a1620' }), mk(ARCH), mk(ARCH, { P: 'B', p: 'c', V: '#1a2a4a' })];
SPR.sign = mk(['.kkkkkkkkkk.', 'kttttttttttk', 'ktkkttkkkttk', 'kttttttttttk', 'ktkkkttkkttk', 'kttttttttttk', '.kkkknnkkkk.', '....knnk....', '....knnk....', '....kkkk....']);
// ---------- item icons (8x8) ----------
const CH = '..kkkk../.kWWssk./kWssssSk/kssqssSk/ksssqSSk/.kSSSSk./..kkkk..';
const DUST = '......../...kk.../..kuuk../.kuwuuk./kuuuuUUk/kUUUUUUk/.kkkkkk.';
const BAR = '......../...kkkkk/..kiiiWk/.kiiiWSk/kkkkkWSk/kWWWkSk./kkkkkk..';
const CLOTH = '.kkkkkk./kmmmmmmk/kmwmmwmk/kmmmmmmk/kmwmmwmk/kmmmmmmk/.kkkkkk.';
const ICON = {
  wood: mk('..kkkk../.knnnnk./knNnnNnk/knnNnnnk/knNnnNnk/.knnnnk./..kkkk..'),
  stone: mk(CH), coal: mk(CH, { W: 'K', s: 'e', S: 'k', q: 'K' }), ironore: mk(CH, { q: 'o', W: 't' }), goldore: mk(CH, { q: 'y', W: 'f' }),
  obsidian: mk(CH, { W: 'p', s: 'P', S: 'V', q: 'm' }), chitin: mk(CH, { W: 'u', s: 't', S: 'n', q: 'n' }),
  fiber: mk('k....k../kg..kgk./.kg.kg../.kgkgk../..kggk../..kgGk../...kk...'),
  berry: mk('....kk../...kgk../.kkkk.../krrrrk../krwrrRk./krrrRRk./.kRRRk../..kkk...'),
  sand: mk(DUST), essence: mk(DUST, { u: 'p', U: 'P', w: 'm' }), cinder: mk(DUST, { u: 'o', U: 'r', w: 'f' }), slime: mk(DUST, { u: 'a', U: 'G', w: 'w' }),
  crystal: mk('...kk.../..kcck../..kcCk../.kcwCk../.kccCk../..kCBk../...kk...'),
  glowcap: mk('.kkkkkk./kccwccCk/kcccccCk/.kkwWkk./..kwWk../..kwWk../...kk...'),
  fruit: mk('...kk.../..kmmk../.kmwmmk./.kmmmRk./.kmmRRk./..kRRk../...kk...'),
  plank: mk('......../kkkkkkkk/kttttttk/ktnttntk/kttttttk/kkkkkkkk'),
  rope: mk('..kkkk../.kttttk./kttkkttk/ktk..ktk/kttkkttk/.kttttk./..kkkk..'),
  brick: mk('......../kkkkkkkk/krrkrrrk/kkkkkkkk/krrrrkrk/kkkkkkkk'),
  ironbar: mk(BAR), goldbar: mk(BAR, { i: 'y', W: 'o', S: 'n' }),
  glass: mk('.kkkkkk./kcwwcck./kcwcccCk/kcccccCk/kccccCCk/.kkkkkk.'),
  gear: mk('..k..k../.kikkik./kiiiiiik/.kik.ki./.kik.ki./kiiiiiik/.kikkik./..k..k..'),
  cloth: mk(CLOTH), silk: mk(CLOTH, { m: 'c', w: 'x' }),
  lens: mk('..kkkk../.kcwcck./kcwccCck/kccccCck/.kccCCk./..kkkkn./.....knk/......kk'),
  glowstone: mk('...kk.../..kffk../.kfwfyk./kfwffyyk/.kffyyk./..kyyk../...kk...'),
  jam: mk('..kkkk../..kttk../.kkkkkk./.krrrrk./.krwrRk./.krrRRk./.kkkkkk.'),
  stew: mk('..w..w../...w..../kkkkkkkk/koooyook/.koooRk./..kkkk..'),
  glow: mk('...kk.../..kfyk../.kfwfok./kfwffyok/kyffyook/.kyyook./..kkkk..'),
  heart: mk('.kk..kk./krrkkrrk/krwrrrrk/krrrrrRk/.krrrRk./..krRk../...kk...'),
  heartE: mk('.kk..kk./kKKkkKKk/kKKKKKKk/kKKKKKKk/.kKKKKk./..kKKk../...kk...'),
  xp: mk('...kk.../..kcck../kkkcckkk/kccccccCk/.kcccCk./.kcCkCk./kCk..kCk/kk....kk'),
  tome: mk('.kkkkkk./kPPPPPpk/kPyyPPpk/kPyyPPpk/kPPPPPpk/kPPPPPpk/kwwwwwwk/.kkkkkk.'),
  pick: mk('.kkkkk../kiiiiik./.kk.nkik/...knkk./..knk.../.knk..../knk...../kk......'),
  blade: mk('......kk/.....kik/....kik./.k.kik../.knik.../..knk.../.knkk.../kk......'),
  lantern: mk('..kkkk../.kk..kk./.kyyyyk./.kyfwyk./.kyffyk./.kyyyyk./.kkkkkk.'),
  boots: mk('.kkk..../.knk..../.knk..../.knkk.../.knnnkk./.knnnnnk/.kkkkkkk'),
  relic: mk('..kkkk../.kyyyyk./kyykkyyk/kykppkyk/kykppkyk/kyykkyyk/.kyyyyk./..kkkk..')
};
ICON.fish = mk('......../..kk...k/.kbbk.kk/kbwbbkbk/kbbbbkbk/.kbbk.kk/..kk...k'); ICON.sunfish = mk('......../..kk...k/.kyyk.kk/kywyykok/kyyyykok/.kyyk.kk/..kk...k'); ICON.roast = mk('..w...w./..kk...k/.knnk.kk/kntnnknk/knnnnknk/.knnk.kk/..kk...k');
const iconURL = id => urlOf(ICON[id] || ICON.stone);
const img = (id, cls = '') => `<img class="ic ${cls}" src="${iconURL(id)}">`;

// ---------- terrain ----------
const BIOMES = {
  meadow: { name: 'Meadow', base: '#7fb860', dark: '#6aa552', light: '#96cc74', fl: ['#f4ecd8', '#f2c14e', '#e79ac0'], water: ['#4b8fd6', '#6aa9e6'], map: '#7fb860' },
  pine: { name: 'Pinewood', base: '#5d9a56', dark: '#4f8a4c', light: '#6fae62', fl: ['#d0483f'], water: ['#3f7fc0', '#5a97d6'], map: '#4f8a4c' },
  dunes: { name: 'Dunes', base: '#e8d5a0', dark: '#d6bf85', light: '#f3e6bd', fl: ['#c9ad72'], water: ['#3fb3bf', '#7fd6d8'], map: '#e8d5a0' },
  frost: { name: 'Frostfell', base: '#e9f0fa', dark: '#d2def0', light: '#ffffff', fl: ['#9be3e8'], water: ['#7fb2e0', '#a9d0f0'], map: '#e9f0fa' },
  ember: { name: 'Emberrock', base: '#5b4a5e', dark: '#4a3b4e', light: '#6d5b70', fl: ['#e58b3a'], water: ['#e5673a', '#f2c14e'], map: '#8c4a4e' },
  mire: { name: 'Mire', base: '#55785f', dark: '#456650', light: '#6b8d6e', fl: ['#9be3e8', '#b58ad6'], water: ['#3a6658', '#4f8070'], map: '#456650' }
};
const GT = {}, WT = {};
function genTerrain() {
  for (const k in BIOMES) {
    const b = BIOMES[k]; GT[k] = []; WT[k] = [];
    for (let v = 0; v < 4; v++) {
      const c = cv(16, 16), x = c.getContext('2d'), r = mulberry(v * 31 + k.length * 7 + k.charCodeAt(0));
      x.fillStyle = b.base; x.fillRect(0, 0, 16, 16);
      for (let i = 0; i < 7; i++) { x.fillStyle = r() < .6 ? b.dark : b.light; const px = Math.floor(r() * 15), py = Math.floor(r() * 15); x.fillRect(px, py, 1, 2); if (r() < .5) x.fillRect(px + 1, py + 1, 1, 1); }
      if (v === 3) { x.fillStyle = b.fl[Math.floor(r() * b.fl.length)]; const px = 3 + Math.floor(r() * 9), py = 3 + Math.floor(r() * 9); x.fillRect(px, py, 1, 1); x.fillRect(px + 3, py + 2, 1, 1); }
      GT[k].push(c);
    }
    for (let f = 0; f < 2; f++) {
      const c = cv(16, 16), x = c.getContext('2d');
      x.fillStyle = b.water[0]; x.fillRect(0, 0, 16, 16); x.fillStyle = b.water[1];
      const o = f * 4; x.fillRect((2 + o) % 16, 3, 4, 1); x.fillRect((10 + o) % 16, 7, 3, 1); x.fillRect((5 + o) % 16, 12, 4, 1);
      WT[k].push(c);
    }
  }
  const mkD = (base, d, l, wall) => { const c = cv(16, 16), x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 16, 16); x.fillStyle = d; if (wall) { x.fillRect(0, 0, 16, 1); x.fillRect(0, 8, 16, 1); x.fillRect(4, 0, 1, 8); x.fillRect(12, 8, 1, 8); x.fillStyle = l; x.fillRect(0, 15, 16, 1); } else { x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); x.fillStyle = l; x.fillRect(5, 6, 2, 1); x.fillRect(11, 12, 1, 1); } return c; };
  GT.dfloor = [mkD('#4a4458', '#403a4e', '#565068'), mkD('#4a4458', '#403a4e', '#4a4458')];
  GT.dwall = mkD('#6f6584', '#2a2438', '#1a1423', true);
  // gloom (fog) pattern
  const f = cv(64, 64), fx = f.getContext('2d');
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const n = vnoise((x % 64) / 10.667, (y % 64) / 10.667, 5), n2 = vnoise(((x + 32) % 64) / 10.667, ((y + 32) % 64) / 10.667, 5);
    const wx = Math.abs(x - 32) / 32, wy = Math.abs(y - 32) / 32, m = n * (1 - Math.max(wx, wy)) + n2 * Math.max(wx, wy);
    const dth = ((x + y) & 1) * .06;
    fx.fillStyle = m + dth > .62 ? '#2f2548' : m + dth > .46 ? '#261e3b' : '#1d1830'; fx.fillRect(x, y, 1, 1);
  }
  SPR.fog = f;
  // dithered fringe of gloom creeping over lit land (4 directions: 0=N edge,1=E,2=S,3=W)
  SPR.fringe = [0, 1, 2, 3].map(d => {
    const c = cv(16, 16), x = c.getContext('2d');
    for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) {
      const on = j < 2 ? true : j < 4 ? ((i + j) & 1) === 0 : (i % 4 === 0 && j === 4) || (i % 4 === 2 && j === 5);
      if (!on) continue; x.fillStyle = j < 1 ? '#1d1830' : '#2a2140';
      if (d === 0) x.fillRect(i, j, 1, 1); else if (d === 2) x.fillRect(i, 15 - j, 1, 1); else if (d === 3) x.fillRect(j, i, 1, 1); else x.fillRect(15 - j, i, 1, 1);
    }
    return c;
  });
  SPR.shadow = [8, 12, 16, 22].map(w => { const c = cv(w, 5), x = c.getContext('2d'); x.fillStyle = 'rgba(20,14,35,.32)'; x.fillRect(2, 0, w - 4, 5); x.fillRect(1, 1, w - 2, 3); x.fillRect(0, 2, w, 1); return c; });
}
const _lights = {};
function lightSpr(r) {
  r = Math.round(r / 8) * 8; if (_lights[r]) return _lights[r];
  const c = cv(r * 2, r * 2), x = c.getContext('2d'), id = x.createImageData(r * 2, r * 2);
  for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) {
    const d = Math.hypot(i - r + .5, j - r + .5) / r, dz = (((i >> 1) + (j >> 1)) & 1) * .06;
    const a = d + dz < .55 ? 255 : d + dz < .78 ? 170 : d + dz < 1 ? 80 : 0;
    id.data[(j * r * 2 + i) * 4 + 3] = a;
  }
  x.putImageData(id, 0, 0); return _lights[r] = c;
}
// ---------- 3x5 bitmap font ----------
const FONT = { '0': '75557', '1': '26227', '2': '71747', '3': '71717', '4': '55711', '5': '74717', '6': '74757', '7': '71122', '8': '75757', '9': '75717', A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57555', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55575', X: '55255', Y: '55222', Z: '71247', '+': '02720', '-': '00700', '!': '22202', '.': '00002', ':': '02020', '/': '11244', '?': '61202', '%': '51245', ',': '00024', "'": '22000' };
function ptext(ctx, str, x, y, col = '#f4ecd8', center = true, outline = '#1a1423') {
  str = ('' + str).toUpperCase(); const w = str.length * 4 - 1; if (center) x -= w >> 1; x = Math.round(x); y = Math.round(y);
  const pass = (ox, oy, c) => { ctx.fillStyle = c; for (let i = 0; i < str.length; i++) { const g = FONT[str[i]]; if (!g) continue; for (let r = 0; r < 5; r++) { const b = +g[r]; if (b & 4) ctx.fillRect(x + i * 4 + ox, y + r + oy, 1, 1); if (b & 2) ctx.fillRect(x + i * 4 + 1 + ox, y + r + oy, 1, 1); if (b & 1) ctx.fillRect(x + i * 4 + 2 + ox, y + r + oy, 1, 1); } } };
  if (outline) { pass(1, 0, outline); pass(-1, 0, outline); pass(0, 1, outline); pass(0, -1, outline); pass(1, 1, outline); }
  pass(0, 0, col);
}
function drawFlame(ctx, x, y, s, t, seed = 0) { // s: 1 small, 2 medium, 3 large
  const fl = Math.floor(t * 9 + seed * 7), j = (fl * 7 + seed) % 3 - 1, h = s * 3 + (fl % 2);
  ctx.fillStyle = '#e58b3a'; ctx.fillRect(x - s, y - h + 1, s * 2, h - 1); ctx.fillRect(x - s + 1 + (j > 0 ? 1 : 0), y - h - s + 1, Math.max(1, s * 2 - 2), s);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - s + 1, y - h + 2 + (fl % 2), Math.max(1, s * 2 - 2), h - 2);
  ctx.fillStyle = '#ffe9a6'; ctx.fillRect(x - (s > 1 ? 1 : 0), y - Math.max(2, h - 3), s > 1 ? 2 : 1, Math.max(1, h - 4));
}
