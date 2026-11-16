# Changelog

## Unreleased (branch `next`, 1.1.0-dev)
- Hearts mend only by the Hearth or by eating.
- Five different, harder wonder trials (protect, relight, duel, stoke, gather). Wonders now gate the outer ring of land and building tiers.
- Land costs more.
- Villager questlines: two further steps each and eight keepsakes.
- Fixed: fighting the Keystone in the Proving Ground blacked out the screen (a drawing error on the polished floor). A drawing error can no longer stop the game, and the test harness now draws a frame on every step.
- Proving Ground: a cheap building (8 stone, 8 wood) that lets you fight any single boss or all eight in order. Bosses there give no drops, experience or feat credit, and falling costs nothing. Also the quick route to a boss during development.
- Bosses: each of the eight now has its own rule for when it can be hurt (see `src/61-bosses.js` and the roadmap). Scripted checks only.

## 1.0.0 (2026-11-15): first version for outside playtesting
What the game is at this point:
- A 7x7 land kindled plot by plot out of the Gloom; six biomes; day and night; gathering, crafting, building tiers,
  farming, a light network, eight villagers, trinkets, companions, weapons, a skill tree with forks.
- Seven dungeons that are seven different games: Root Hollow (fire), Cinder Vault (a run), the Gloom Heart (a siege),
  the Glittering Deep (digging), the Sliding Temple (sliding), the Clockwork Vault (timing), the Hollow Keep (stealth).
- Five kinds of overworld shrine, five wonders with defence trials, the Underglow, and the Buried Sun ending.
- Codex, museum, Gloom tides, a wandering trader, festivals. Night is dangerous in the dark and safe in the light.
- Pause, a quest tracker, a how-to-play card on first run, save export and import, a version label.

Added for 1.0.0 itself:
- Version label on the title and pause screens.
- Save code: copy, download and load from the title screen; export from the pause screen.
- How-to-play card, shown once on a first new game and available from the title and pause screens.
- Page description, link-preview tags, icon, font credit.
- Removed the old dungeon generators (about 170 lines) that nothing could reach any more.

Bugs found by the owner's playthrough that scripted tests had missed:
- Entering a realm with progress saved by an earlier build froze the game.
- Monsters attacked in lamplight at night.
- The Gloom tide reward landed under buildings, and a tide was lost if the page reloaded during it.
- A dungeon door blocked building across the whole middle of its plot.
- The Garden Bed panel named the wrong crop.

Confirmed by the owner in play: the Esc and keyboard-focus problem is gone.
Not verified: reloading a saved meal buff. Balance has had no pass since the challenge update.
