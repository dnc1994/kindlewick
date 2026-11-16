# Kindlewick: balance log

Balance is a horizontal concern, not a roadmap feature (owner, 2026-11-15). This file collects observations and
the knobs they point at. It is driven mostly by playtests: add an entry when someone plays, tune in batches.

## How to use
- One line per observation: who, which version, what happened, what it suggests.
- Do not tune from a single report unless it is a blocker. Look for the same thing twice.
- Every number changed since v0.9 was a first guess and has had no tuning pass.

## Observations
| Date | Who | Version | Observation | Points at |
|---|---|---|---|---|
| 2026-11-15 | owner | 1.0.0 | Finished through the Underglow with every plot unlocked in about 1h18 | Overall pacing is fast; see roadmap track 1 |
| 2026-11-15 | owner | 1.0.0 | Never ate a meal in a full run | Heart recovery is too easy without food; food has no job |
| 2026-11-15 | owner | pre-1.0 | Night with monsters attacking in lamplight was overwhelming | Fixed by making light safe; night numbers in the dark still untested by a player |
| 2026-11-14 | owner | 0.8 | Dungeons, enemies and the economy were too easy; the wand trivialised fights | Led to the challenge pass (scaling, prices); those numbers were never re-checked |

## Known guesses (no player data yet)
- 1.1.0-dev: land price is now 20 + 38n + 13n^2 (was 20 + 30n + 9n^2). Outer ring needs 2 wonders; tier 2 needs 1, tier 3 needs 3.
- 1.1.0-dev: hearts regrow only within 7.5 tiles of the Hearth. Nothing was done to food values or early food supply.
- 1.1.0-dev wonder trials: protect 50s, bark lost at 7% a second per monster at the tree; relight 45s with at least 2 of 4 lit, wraith snuffs in 1.3s, fail after 4s with none lit; duel guardian has 14x health; stoke +7 heat a blow and -3.6 a second; petals 8 in 42s.
- 1.1.0-dev bosses: damage outside each boss's opening is 8 to 12% (or none); opening lengths and tells are untested.
- 1.1.0-dev villager steps: 30 kills, 3 Greater, 8 fish, 8 meals, 6 Lamp Posts, and so on; rewards are a skill point and 150 Glow, then a keepsake (+8 to +10% of a stat, or a heart) and a trinket.
- Monster health and damage scaling with land owned and weapon level.
- Land prices, sell rate (60%), regrowth rate, chest and Glint payouts.
- Night: cap of 10 monsters, one every 2.4 seconds, in the dark only. Gloom tide: every third night.
- Reward stacking: museum, codex, realm boons, resident relics, skill ranks, wonder hearts, sunrise hearts.
- Trader prices. Tier-5 gear costs. Museum and codex thresholds.
- Cinder Vault fire speed (2.5 to 3.5 tiles a second). Clockwork Vault lane speeds. Hollow Keep: two Warders a room,
  sight 2.4 to 5.8 tiles, ranged backstabs allowed. The First Dark: 900 health.
- Deep: hard rock needs an Iron Pick; lodestone toughness. Temple: 3 to 6 slides per chamber.
