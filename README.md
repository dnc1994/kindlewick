# Kindlewick (working title)

Original cozy gather-craft-build game. No external assets: all art, sound and music are generated in code.

- Controls: WASD move, hold click/Space to act, Shift or right-click to dash, B build, I bag, K skills, H journal, T auto-forage.
- Phones: drag anywhere to move, hold Act, tap things to use them, tap dark land twice to kindle. `node test/mobile.mjs` runs the phone playtest.
- `src/` game source (plain JS, loaded in filename order). `20-data.js` holds all content and balance numbers; `45-fun.js` holds Blaze, dash, events, fishing and feats; `46-map.js` holds terrain art, wonders, the kindle reveal and map life; `47-dungeons.js` holds the special dungeons; `48-m1.js` story, light and weapons; `49-folk.js` villagers; `51-m2.js` trinkets, companions, perks, tiers, farming and meals; `52-hard.js` the challenge pass (threat scaling, boss moves, Vault traps, shrine and wonder trials, weapon levels, mastery).
- `node test/sokoban.mjs` proves every Sliding Temple puzzle room is solvable.
- `node build.mjs` writes the single-file build to `dist/index.html`. Open it in any browser.
- `node test/shot.mjs test/t2.mjs` runs the headless systems playtest (needs Playwright + Chrome).

Shipping on Steam: wrap `dist/index.html` with Electron or Tauri, add steamworks.js for achievements and cloud saves,
and move the save from localStorage to a file. Font: Jersey 15 (SIL Open Font License).
