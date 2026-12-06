# SUDOKRYPT

**Twelve seals, three hearts, thirty seconds a glyph.**

## About The Project

Sudokrypt is a Sudoku roguelike. You are the Glyphsage, descending twelve floors of the Number Crypt. Fill true glyphs to wound each floor's Warden before the turn glass runs out, pick a relic between floors, spend essence at the peddler, and try to break the Twelfth Seal before your hearts are gone.

- Floors 1-2 are 4x4, floors 3-5 are 6x6, floors 6-9 are 9x9, floors 10-12 are 12x12 (glyphs 1-9 then square, triangle, circle).
- The turn glass is always falling: any inscribe, true or false, turns it over. Let it run out and a heart pays the toll.
- A wrong glyph costs a heart. Lose them all and the crypt keeps you.
- After every floor, choose one of three relics.
- A peddler appears after Seals 2, 5 and 9, just before the grid grows: essence minted on the delve buys mending, wards, reveals and Candleflashes, for that delve only.
- Bonuses: the Candleflash reveals the whole true grid for a couple of seconds (a memory challenge), and sequence relics reward patterns in the true glyphs you inscribe: Twin Echo (two equal in a row), The Downbeat (three descending), The Ladder (four ascending, earns a Candleflash) and The Sandbank (leftover sand carries into the next turn and stacks), The Last Word (the glyph that breaks a seal adds +Xs to every turn, stacking across seals) and the Phoenix Plume (rise once with one heart when your last heart gutters out). The Warp and The Weft are very rare major relics: finish a column to flash the row crossing your final glyph, or finish a row to flash its crossing column.
- Floor modifiers: fog hides some givens (inscribe beside them to wake them), curses burn a placed glyph on a mistake, thorns lock a missed cell for a few breaths. On the advanced seals (6, 8 and 9 and all three twelve-wide vaults) the Warden issues an edict: each inscribe must land in the marked row, column or region, and obedience pays half again. An edict is only issued while its marked line still holds a glyph a player can deduce from the visible clues; when no line can be fairly read, the edict lifts.
- Pause hides the board under a veil and stops the sand, including automatically when the tab loses focus.

Runs are not saved; each delve starts fresh.

### Built With

- Vanilla JavaScript (ES modules), no build step, no dependencies
- HTML5 + CSS3
- Deployed with GitHub Pages

## Getting Started

No installation. Open the deployed site, or serve the folder with any static file server:

```sh
npx serve .
```

Then open the printed URL.

## Usage

- Select a hollow square, then inscribe a glyph with the digit pad or the keyboard (1-9, and S, T, C for square, triangle and circle on the twelve-wide seals).
- Watch the turn glass above the board: inscribe before it empties.
- Use Pause whenever you must; the board sleeps under a veil.
- Break all twelve seals to empty the Number Crypt.
- Twin Serpents: some 9x9 seals also bind both diagonals (tinted, with a diamond marker). Each diagonal holds every glyph once.
- Fog: hidden givens wake when you inscribe beside them. Fog floors open with a three-second preview and clear gradually as you play.
- The Chronicle (title screen) keeps your records and unlocks Mementos: Candleglow (win once), The Second Peddler (flawless win), Edict Appeal relic (3 wins). Stored in this browser only.
- The mistake counter counts every error and run-out glass, even when a Warding Sigil saves the heart. Turns last 30s on 4x4/6x6, 42s on 9x9 and 55s on 12x12.

## Roadmap

- [ ] Balance pass on essence prices at the peddler
- [x] Saved records per delve (Chronicle)
- [ ] More Mementos and Warden variations

## Contributing

This is a personal project, but suggestions are welcome: open an issue to propose a change.

## License

No license file yet; all rights reserved.
