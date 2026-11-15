# Kindlewick: roadmap

Status: **v1.0.0 is out for friends' playtesting (2026-11-15).** A full run took the owner about 1 hour 18 minutes.

Three tracks, in order of attention. **Track 1 is where most of the work goes** (owner, 2026-11-15).
Balance is not a track: it cuts across everything and is logged in `docs/BALANCE.md`, driven mostly by playtests.
(owner) marks items raised by the owner; (carried) marks gaps already known at 1.0.

## 1. Deepen the game
**Slower progression, more to do on the way** (owner)
- Progress is too fast for the systems to be needed. Slow it down and fill the time with the content below, so
  that cooking, farming and the other side systems become useful instead of optional.
- Food and hearts (owner's idea, to design): make recovering hearts much harder, or impossible, without eating.
  Constraint: it must not become high stakes. Death stays cheap.
- Check the other systems once pacing changes: fishing, trinkets, companions, the museum, the trader, standing
  orders, building tiers. Anything still unneeded gets a purpose or gets cut.

**Bosses** (owner)
- Every boss should feel significantly more unique and more challenging. Today all eight draw from one shared
  list of seven moves with different numbers, so by working rule 1 they are the same fight in different skins.

**Villagers** (owner)
- Questlines that are more diverse and complex than handing over two resources.
- Realm residents likewise have two lines and one relic each. (carried)

**Wonders** (owner)
- Harder to guard. All five trials are the same 45-second defence. (carried)
- Awakening one should feel significant to progress, not just grant one buff.

**Dungeons**
- Per dungeon (carried): Deep hazards and tools; Temple a new floor rule per hall, designed not generated puzzles;
  Vault set pieces and a best time; Keep hiding places, noise, Warders that investigate; Root Hollow fire that can
  trap you; Cinder Vault branching halls; Gloom Heart veins that regrow.
- Reasons to return to a realm after its boss. (carried)
- Realm monsters are recolours with borrowed behaviours. (carried)
- Thin shrines: the wisp is easy with a ranged weapon; the night bloom is only a wait. (carried)

**Length and late game**
- A full run is about 80 minutes. Decide how long a paid version should be; most of the extra should come from
  the items above, not from stretching what exists (working rule 4).
- Something to build in the Underglow. (carried) What is left to do after the ending.

**Story**
- The premise and every line of text are a first proposal. Keep, rewrite, or cut.

## 2. Polish
- A full map screen; clearer guidance on what to do next in the mid game.
- Art and animation pass. A real soundtrack and a sound pass.

## 3. Ship
**Player-facing**
- Settings: volume, key rebinding, screen shake, text size. Controller support.
- Desktop wrapper (Electron or Tauri), file saves, achievements, cloud saves, Steam Deck check.
- Name and trademark decision. Store page, capsule art, trailer, a demo. Localisation, Simplified Chinese first.
- Phones: not a target for now (owner, 2026-11-15).

**Code health**
- Remove the unused code listed in the README. (carried)
- Save format versioning and migrations with tests. Build `dist/` in CI rather than committing it by hand.
- Split the largest files; replace "later file overrides earlier function" with explicit modules.
