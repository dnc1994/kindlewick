# Kindlewick

Version 1.0.0 (2026-11-15). "Kindlewick" is the working name; it has not had a trademark check.

You are Wick, the last candle. Gather, build and kindle the land back to light. A cozy gather-craft-build game with
seven dungeons that each play differently, an underworld, and an ending. A full run is a little over an hour.

Everything is generated in code: there are no image, sound or data files. The whole game builds to one HTML file.

## Play and host
- `node build.mjs` writes `dist/index.html`. Open it in a browser, or upload that one file to any static host.
- Cloudflare: `wrangler.jsonc` serves `dist/` as static assets. `dist/index.html` is committed, so there is no build step; pushes to `main` deploy, other branches get a preview (which is why the config has a `previews` block).
- Rebuild and commit `dist/index.html` whenever `src/` changes, or the site will not change.
- Saves live in the browser, per website. The title screen can copy a save out as a code, download it, and load one.
- The version is shown on the title screen and the pause screen.

## Controls
WASD move, hold click or Space to act, Shift or right-click to dash, B build, I bag, K skills, H journal,
T auto-forage, R call companions, G plant a torch underground, Esc or P pause.
Phones work (drag to move, hold Act) but are not a target for this version.

## Source map (`src/`, loaded in filename order; later files override earlier functions on purpose)
| File | What it holds |
|---|---|
| `00-util`, `10-art`, `20-data` | helpers and version; all pixel art; items, recipes, buildings, monsters, quests |
| `30-world`, `40-game`, `50-render`, `60-ui`, `70-audio`, `80-main` | world and saving; core rules; drawing; panels and HUD; sound; input, pause, how-to-play, save export |
| `45-fun`, `46-map`, `48-m1`, `49-folk`, `51-m2` | Blaze, dash, fishing, feats; terrain and wonders; story, light, weapons; villagers; trinkets, tiers, farming |
| `47-dungeons` | shared dungeon helpers |
| `52-hard` | boss moves, monster scaling, traps, wonder trials, weapon levels |
| `53-tree` | skill tree and companions |
| `54-dungeon2` | statue shrine, doors and gates shared by the Keep |
| `55-under` | the Underglow and the ending |
| `56-realms` | realm frame, residents, tile sets, realm monsters |
| `57-worlds` | the Glittering Deep (digging) and the Sliding Temple (sliding) |
| `58-vaultkeep` | the Clockwork Vault (timing) and the Hollow Keep (stealth) |
| `59-story` | Root Hollow (fire), Cinder Vault (a run), the Gloom Heart (a siege) |
| `60-m3` | codex, museum, events, night, quest tracker, shrines, placing rules |

## Tests
Needs Playwright and Chrome. `node test/shot.mjs test/<name>.mjs` runs one scripted playtest; `node test/mobile.mjs` the phone one.
Scripts check that rules hold and nothing throws. They cannot judge fun or balance, and they have missed real bugs
that only showed up in play (see CHANGELOG).

## Known leftovers
Unused code still in the tree: push-stone logic and layouts (`47`, `54`, part of `56`), the old wing rules in `56`
that no realm uses now, and small Pit and Well branches in `47` and `52`. Removing them touches shared code, so it
was left for after the first outside playtest.

## Licence
Code: MIT (`LICENSE`).

Font: Jersey 15, SIL Open Font License 1.1 (`assets/jersey-15-LICENSE.txt`).
