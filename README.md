# Kindlewick (working title)

Original cozy gather-craft-build game. No external assets: all art, sound and music are generated in code.

- `src/` game source (plain JS, loaded in filename order). `20-data.js` holds all content and balance numbers.
- `node build.mjs` writes the single-file build to `dist/index.html`. Open it in any browser.
- `node test/shot.mjs test/t2.mjs` runs the headless systems playtest (needs Playwright + Chrome).

Shipping on Steam: wrap `dist/index.html` with Electron or Tauri, add steamworks.js for achievements and cloud saves,
and move the save from localStorage to a file. Font: Jersey 15 (SIL Open Font License).
