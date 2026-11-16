# Kindlewick: roadmap

Status: **v1.0.0 is out for friends' playtesting (2026-11-15)** and is what `main` serves. A full run took the owner about 1 hour 18 minutes.
New work happens on branch **`next`** (version label 1.1.0-dev) and is merged to `main` only when the owner says to release.

Three tracks, in order of attention. **Track 1 is where most of the work goes** (owner, 2026-11-15).
Balance is not a track: it cuts across everything and is logged in `docs/BALANCE.md`, driven mostly by playtests.
(owner) marks items raised by the owner; (carried) marks gaps already known at 1.0.

## 1. Deepen the game
**Built on `next` and waiting for one consolidated playtest** (2026-11-15; scripted checks only):
- Bosses: eight different fights, plus the Proving Ground to reach them.
- Hearts and food: hearts mend only in the Hearth's light, or by eating. Death is as cheap as before.
- Wonders, harder and all different: the Elderbough must be protected from monsters that go for the tree, the
  Frostspire's braziers must be kept lit against wraiths, the Colossus has a guardian to duel, the Forge must be
  hammered hot while you are attacked, Mother Lily's petals must be gathered against a clock.
- Wonders gate progress: the outer ring of land needs two wonders awake; building tier 2 needs one and tier 3
  needs three.
- Slower progression: land costs more (see `docs/BALANCE.md`).
- Villagers: after the first favour each has two more steps of different kinds (build, fight, fish, explore,
  trade, give) and a named keepsake with a permanent bonus at the end.

Everything below is the original list; the items above are first versions of the matching entries, not the last word.

**Slower progression, more to do on the way** (owner)
- Progress is too fast for the systems to be needed. Slow it down and fill the time with the content below, so
  that cooking, farming and the other side systems become useful instead of optional.
- Food and hearts (owner's idea, to design): make recovering hearts much harder, or impossible, without eating.
  Constraint: it must not become high stakes. Death stays cheap.
- Check the other systems once pacing changes: fishing, trinkets, companions, the museum, the trader, standing
  orders, building tiers. Anything still unneeded gets a purpose or gets cut.

**Bosses** (owner): first pass built on branch `next` (2026-11-15), not yet played by a person
- Each boss now has one rule of its own that decides when it can be hurt (`src/61-bosses.js`):
  Rootmother (rooted and armoured; burn the roots she grows), Cinder King (charges and leaves fire; only hurt
  after he hits a wall), Gloom Heart (veins grow back and restore the shield), Lodemaw (burrows; only hurt just
  after it surfaces), Keystone (launches itself across a polished hall; only hurt when stopped), Warden (a fixed
  core inside turning, reversing arms of blades), Lurker (cannot be hurt from the front; snuff the lamps to blind
  it), The First Dark (only real in lamplight, and it blows the lamps out).
- The **Proving Ground** building (8 stone, 8 wood) opens any boss, or all eight in order, with nothing won or
  lost. Use it to play and tune the fights.
- Still to do: play them; tune; give each its own look and tells; decide whether the shared moves underneath
  (burst, volley, slam) should go entirely.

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
