# Kindlewick: design

This repo is the source of truth for design and roadmap. See also `README.md` (how to build, source map),
`CHANGELOG.md` (what each version is) and `docs/ROADMAP.md` (what is next).

## Pitch
The Gloom swallowed the world. You are Wick, the last candle. Gather, build and kindle the land back to light,
one plot at a time, at whatever pace you like. Cozy on the surface, with teeth underground.

## Pillars
- Light is the theme and the mechanic.
- The world wakes up.
- A small map with deep doors, and each door is a different game.
- Dungeons are places, not levels.
- Puzzles are made of the world.
- Half cozy base, half action loot.
- Idle is first-class; active play is rewarded, never required.
- Death is cheap, never crushing, and there are no resets.
- Story is there if you want it.

## Working rules (from the owner's feedback; apply without being asked)
1. A dungeon must be a different game, not a different skin. Test: describe what the player's hands and head do
   minute to minute. If two get the same sentence, one is wrong.
2. Apply feedback to everything it logically covers, in the same pass, without asking.
3. Test the upgrade path and the reload path, not just a new game. Tests must also draw: the harness renders a
   frame after every scripted update, because a drawing error once blacked out the screen in play while every
   test passed.
4. Longer is not better.
5. No abstract minigames; no "you cannot see" dungeons; no timed floor spikes; no box-pushing puzzles.
6. A puzzle that looks impossible is a bad puzzle even if it is solvable.
7. Rewards and rules must be visible where the player is looking.

## What v1.0 contains
- World: a 7x7 land kindled plot by plot; six biomes; rivers and bridges; day and night; five wonders with defence trials.
- Base: gathering, crafting, building tiers and supply chains, farming, a light network, eight villagers, a museum.
- Character: weapons with levels, trinkets, companions with a shared Call, a skill tree with forks and respec.
- Night: the Gloom rises in the dark; Hearth and Lamp Post light is safe; every third night a Gloom tide ignores
  light and leaves a chest by the Hearth at dawn.
- Events: a wandering trader every other day; festivals at milestones.
- Shrines (five kinds): statue gaze, brazier relay, shrine wisp, night bloom, cold ring.
- The Underglow: a cave layer under your land via Mineshafts; planted torches; Lampeaters; sun shards; the Buried
  Sun, its boss, and the ending.
- Interface: quest tracker, pause, codex, tabs in Build and Bag, how-to-play card, save export and import, version label.

| Door | The game |
|---|---|
| Root Hollow | Fire: light dry roots and let it spread |
| Cinder Vault | A run: fire follows you down a long hall |
| The Gloom Heart | A siege: cut four veins while the shielded Heart fights back |
| The Glittering Deep | Digging through solid earth, following a hum |
| The Sliding Temple | Sliding puzzles on polished floors |
| The Clockwork Vault | A timing course; hits put you back, no hearts lost |
| The Hollow Keep | Stealth past Warders with sight cones |

The four realms (Deep, Temple, Vault, Keep) also have a resident with a relic, their own resource, a permanent
boon, and they remember what you did.

## Narrative
Loose and optional. Premise (a proposal, easy to change): the Gloom is forgetting; Wick is a candle left in a window;
the sun lay down under the house and the candle kept its place. Text lives in `STORY` (`src/48-m1.js`,
`src/55-under.js`), `FOLK` (`src/49-folk.js`) and `REALM[...].who` (`src/56-realms.js`).

## Decided against (for now)
Reset or prestige loops; multiplayer; a bigger overworld; a seasons calendar; abstract puzzle minigames;
box-pushing puzzles; "you cannot see" dungeons; timed floor spikes; dungeon cooldowns; wave-arena and endless-floor
dungeons; dungeons that differ only by theme; an in-game feedback button.

## Name
"Kindlewick" is kept for now (owner, 2026-11-15). Checked that day, not a legal clearance: two web searches found
no game by that name; a 2011 US filing for KINDLEWICK (candles) is dead and a 2019 KINDLE WICK filing covers
candles. The open question for a commercial release is that the name contains "Kindle", Amazon's mark for devices
and software. Settle it with a proper search or a lawyer before a store page.
