# Kodshim Quest

A top-down, Pokémon-style browser game for learning the basic laws of
korbanos: which animals may be offered, how their age and sex are named, and
the four kinds of korban, and who brings which offering. Levels 1–3 are playable.

Play it at https://jewishai.me/kodshim-quest/

The game began in [kodshim-practice](https://github.com/matt-CMDB/kodshim-practice)
and moved here with its history.

## Run it locally

The game is a static page with no build step. Serve the folder over HTTP:

```
python3 -m http.server 8766
# then open http://localhost:8766/
```

Click a destination to walk there, or click a person, book or sign to approach and interact.
Click a dialogue box to finish the current line, then click again to advance.
Choose answers directly with the mouse. Click a wild animal peeking through the grass to approach it. The touch buttons use Z and X.

Keyboard controls: arrows / WASD walk, Z / Space / Enter talk and confirm, X cancel
(hold to run), Esc opens the menu, J opens the Lessons chapter of the Sefer even during tests.
Gold books mark unread lessons. The arrows below the map point toward the next teacher or gate.
With the Zachar seal, walk through the northern arch in the city to enter Level 3. Progress is
saved in `localStorage` under `kodshim.quest.v1`.

## Layout

- `js/content.js`: every fact, lesson and question, with Rambam and Vayikra sources.
- `js/rules.js`: the animal and korban generators that grade answers from those rules.
- `js/sprites.js`, `js/tiles.js`, `js/art.js`: all pixel art, drawn in code.
- `js/maps.js`, `js/engine.js`, `js/battle.js`, `js/sefer.js`, `js/ui.js`: world, dialogue, challenges, the Sefer and the UI frames.
- `js/audio.js`: chiptune music and sound effects, no samples.

## Reviewing the text

`GAME-TEXT.md` holds every line a player can read: dialogue, lessons, signs,
challenge questions with all their answers, the Sefer pages and the menus,
each tagged with the file and line it comes from. Regenerate it after
changing any text:

```
node tools/export-text.js
```

## Deploying

Every push to `main` publishes the game through `.github/workflows/pages.yml`.
In the repository settings, Pages must use "GitHub Actions" as its source.
