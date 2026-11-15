# Kindlewick: roadmap

Status: **v1.0.0 is out for friends' playtesting (2026-11-15).** A full run took the owner about 1 hour 18 minutes.

This is a **candidate list, not a plan.** Nothing is prioritised or agreed until the owner says so.
(owner) marks items raised by the owner on 2026-11-15; (carried) marks gaps already known at 1.0.

## 1. Make the existing hour good
**Playtest**
- Watch where friends get stuck, get bored, or stop, especially in the first 15 minutes.
- Decide whether to add light, opt-in play statistics, since there is no feedback button.

**Systems nobody needs yet**
- Food and cooking: the owner never ate a meal in a full run. Make it matter or cut it. (carried)
- Audit the rest the same way: fishing, trinkets, companions, the museum, the trader, standing orders, building tiers.

**Balance** (carried: no pass since the challenge update)
- Economy and land prices; monster scaling; night and tide numbers; trader prices.
- Reward stacking: museum, codex, realm boons, relics, skill ranks.
- Dungeon numbers that are guesses: Cinder Vault fire speed, Clockwork Vault lane timing, Hollow Keep patrol
  density and ranged backstabs, tier-5 gear costs.

## 2. Deepen the game
**Bosses** (owner)
- Every boss should feel significantly more unique and more challenging. Today all eight draw from one shared
  list of seven moves with different numbers, so by working rule 1 they are the same fight in different skins.

**Villagers** (owner)
- Their questlines should be more diverse and complex than handing over two resources.
- Realm residents likewise have two lines and one relic each. (carried)

**Wonders** (owner)
- Awakening one should be harder to guard. All five trials are the same 45-second defence. (carried)
- Awakening one should feel significant to progress, not just grant one buff.

**Dungeons**
- Per dungeon (carried): Deep hazards and tools; Temple a new floor rule per hall, designed not generated puzzles;
  Vault set pieces and a best time; Keep hiding places, noise, Warders that investigate; Root Hollow fire that can
  trap you; Cinder Vault branching halls; Gloom Heart veins that regrow.
- Reasons to return to a realm after its boss. (carried)
- Realm monsters are recolours with borrowed behaviours. (carried)
- Thin shrines: the wisp is easy with a ranged weapon; the night bloom is only a wait. (carried)

**Length and late game**
- A full run is about 80 minutes. Decide how long a paid version should be and where the extra comes from.
- Something to build in the Underglow. (carried) What is left to do after the ending.

**Story**
- The premise and every line of text are a first proposal. Keep, rewrite, or cut.

## 3. Polish
- Settings: volume, key rebinding, screen shake, text size. Controller support.
- A full map screen; clearer guidance on what to do next in the mid game.
- Art and animation pass. A real soundtrack and a sound pass.

## 4. Ship
**Code health**
- Remove the unused code listed in the README. (carried)
- Save format versioning and migrations with tests. Build `dist/` in CI rather than committing it by hand.
- Split the largest files; replace "later file overrides earlier function" with explicit modules.

**Selling it**
- Name and trademark decision.
- Desktop wrapper (Electron or Tauri), file saves, achievements, cloud saves, Steam Deck check.
- Store page, capsule art, trailer, a demo. Localisation, Simplified Chinese first.
- Phones: not a target for now (owner, 2026-11-15).
