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
(hold to run), Esc opens the menu, B (Book) opens the Sefer even during tests.
About one in five grass encounters features a chicken, duck, deer or gazelle. These have one fitness question and earn bonus Sefer pages outside the gate count.
Gold arrows mark everyone with a new lesson, or the next step, and the line below the map says what to do. Before Rivka's lesson only animals that cannot be korbanos appear; after it, any animal can. A miss on an animal whose lesson is unheard makes its teacher call the player over.
Lessons come in short parts, each with one quick check.
In the pasture, only animals from lessons already heard come out of the grass.
With the Zachar seal, walk through the northern arch in the city to enter Level 3. In a wild encounter the Sefer opens the corresponding lesson, which stays hidden until its teacher is heard. The Cases tab collects the six Level 3 stories as you learn them.
In Level 3, hear the stories, then choose the right offerings for three pilgrims from picture cards before taking the test.
A pilgrim's challenge allows one miss, and starts only after you have heard the lessons behind it. Every test goes back over what you missed.
Every correct answer earns one point, including retries. The menu tracks correct and total answers.

The title offers three local save slots. New Game uses a free slot or asks before replacing
an occupied one. The Save button below the map saves at any time, and the game also saves by itself. When the hearts run out, the player continues from the last save or rests at Elazar's house, keeping all progress. Save & Exit returns to the title. Loading resumes on the map, so an
unfinished conversation or test starts over. Saves use localStorage keys `kodshim.quest.v1`,
`kodshim.quest.v1.2` and `kodshim.quest.v1.3`. Older saves use slot 1 and begin at zero points.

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
