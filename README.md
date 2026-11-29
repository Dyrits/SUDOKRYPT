# SUDOKRYPT

**Nine seals, three hearts, thirty seconds a glyph.**

A Sudoku roguelike: you are the Glyphsage, descending nine floors of the Number Crypt. Fill true glyphs to wound each floor's Warden before the turn glass runs out, pick a relic between floors, and try to break the Ninth Seal before your hearts are gone.

## Play

Open `index.html` from any static host (this repo is deployed with GitHub Pages).

- Tap a hollow square, then inscribe a glyph with the digit pad or keyboard (1-9).
- **The turn glass is always falling.** Any inscribe, true or false, turns it over. Let it run out and a heart pays the toll.
- A wrong glyph costs a heart. Lose them all and the crypt keeps you.
- **Pause** hides the board under a veil and stops the sand (also automatic when the tab loses focus).
- After every floor, choose one of three relics.
- A peddler appears after Seals 3 and 6: essence minted on the delve buys mending, wards and reveals, for that delve only.
- Fog floors hide some givens; inscribe beside them to wake them. Curse floors burn a placed glyph on a mistake. Thorn floors lock a missed cell for a few breaths.

Floors: 1-2 are 4x4, 3-5 are 6x6, 6-9 are 9x9. Runs are not saved; each delve starts fresh.

## Tech

Vanilla JavaScript ES modules, no build step and no dependencies:

- `main.js` mounts the game
- `game.js` runs the delve (floors, turn glass, hearts, relics, peddler, coach)
- `generator.js` generates seeded 4x4 / 6x6 / 9x9 Sudoku puzzles
- `style.css` holds all game styles (prefixed `sk-`)

The same game also ships as an [Instinct File](https://files.instinct.com/ux9u2c5b4q8h-sudokrypt-a-sudoku-roguelike) with a React shell.
