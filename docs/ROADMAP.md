# Kindlewick: roadmap

Status: **v1.0.0 is out for friends' playtesting (2026-11-15).** A full run took the owner about 1 hour 18 minutes.

Everything below is a **candidate list, not a plan.** Nothing is prioritised or agreed until the owner has
commented. Items marked (carried) were already known gaps at 1.0.

## A. Learn from the playtest
- Watch where friends get stuck, get bored, or stop, especially in the first 15 minutes.
- Decide whether to add light, opt-in play statistics (how far, how long, where they fell), since there is no feedback button.

## B. Systems nobody needs yet
- Food and cooking: the owner never ate a meal in a full run. Make it matter or cut it. (carried)
- Audit the rest the same way: fishing, trinkets, companions, the museum, the trader, standing orders, building tiers.

## C. Balance (carried: no pass since the challenge update)
- Economy and land prices; monster scaling; boss health; night and tide numbers; trader prices.
- Reward stacking: museum, codex, realm boons, relics, skill ranks.
- Dungeon numbers that are guesses: Cinder Vault fire speed, Clockwork Vault lane timing, Hollow Keep patrol
  density and ranged backstabs, The First Dark, tier-5 gear costs.

## D. More game, not longer game
- A full run is about 80 minutes. Decide how long a paid version should be and where the extra comes from.
- Reasons to return to a realm after its boss; residents with more than two lines and one relic. (carried)
- Something to build in the Underglow. (carried)
- After the ending: what, if anything, is left to do.

## E. Dungeons and trials
- The five wonder trials are all the same 45-second defence. (carried)
- Per dungeon (carried): Deep hazards and tools; Temple a new floor rule per hall, designed not generated puzzles;
  Vault set pieces and a best time; Keep hiding places, noise, Warders that investigate; Root Hollow fire that can
  trap you; Cinder Vault branching halls; Gloom Heart veins that regrow.
- Realm monsters are recolours with borrowed behaviours. (carried)
- Thin shrines: the wisp is easy with a ranged weapon; the night bloom is only a wait. (carried)

## F. Interface and comfort
- Settings: volume, key rebinding, screen shake, text size.
- Controller support.
- A full map screen; clearer guidance on what to do next in the mid game.
- More "show the rule where the player is looking" fixes as playtesters find them.

## G. Look and sound
- Art and animation pass (most creatures and all realm monsters are simple or recoloured sprites).
- A real soundtrack and a sound pass.

## H. Story
- The premise and every line of text are a first proposal. Keep, rewrite, or cut.

## I. Code health
- Remove the unused code listed in the README. (carried)
- Save format versioning and migrations with tests.
- Build `dist/` in CI rather than committing it by hand.
- Split the largest files; replace "later file overrides earlier function" with explicit modules.

## J. Selling it
- Name and trademark decision.
- Desktop wrapper (Electron or Tauri), file saves, achievements, cloud saves, Steam Deck check.
- Store page, capsule art, trailer, a demo.
- Localisation, Simplified Chinese first.
- Phones: not a target for now (owner, 2026-11-15).
