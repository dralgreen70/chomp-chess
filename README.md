# Chomp Chess

Kid-friendly chess for ages 5–10, built for the iPad. Toy army men battle silly monsters, every capture is a slapstick cartoon, and a Duolingo-style lesson path teaches one piece at a time with no reading required.

## What's in it

**Play**
- 5×5 mini board (Gardner minichess) or the full 8×8 board
- Gentle Bot with 4 levels (level 1 plays softly and leaves pieces to capture), or pass-and-play with a grown-up, with optional handicaps for the grown-up
- Army or Monsters for each side, plus a one-tap switch to classic chess pieces
- Tap-then-tap or drag-and-drop moves (illegal drops snap back), glowing legal moves, a Chomp Zone that shows pieces in danger (risky squares are striped diamonds, readable without color), unlimited undo and a hint button
- Games in progress are saved on the device; Home shows **Continue game** after a reload
- Six capture animations (swallow-and-burp, stomp, tail-whack, grenade, sword clang, cannon pop), synthesized sound effects and spoken prompts in US English
- Respects the device's Reduce Motion setting

**Lessons** (42 lessons in 12 units)
- One unit per piece: meet it, practice it, "where can it go?" tap quizzes, a review mixing earlier pieces, and a boss battle
- Then *Stay safe* (Chomp Zone thinking) and *Checkmate*, ending in a real mini game
- *Special moves*: castling (and why you can't castle through check), choosing a promotion piece, en passant
- *Openings* on the full board: grab the middle, wake up the pieces, keep the queen home, castle early, the Italian Game, the four-move checkmate trick and how to stop it, and an opening challenge against the bot
- *Tricks*: knight, pawn and queen forks, the skewer, checkmate in two
- *Endgames*: checkmate with king and queen, and with two rooks, coached by an endgame hint
- Everything is spoken; mistakes wobble and rewind instead of failing
- Adaptive help: two misses in a row bring an automatic hint; a boss lost twice plays easier; a kid who aces two lessons in a row gets shorter warm-ups
- Jump ahead: the boss at the end of the current unit can be tried early to skip the unit
- **Practice** builds a short mixed lesson from finished steps, weakest and oldest first
- **Grown-ups** page (press and hold to open): stars, time, steps that need practice, how well each piece is known, every lesson's history, recent games, unlock-all and reset

Progress is stored only in the browser on that device. Nothing is sent anywhere: no accounts, ads, analytics or network calls.

## Project layout

```
src/
  template.html   page markup and styles, with placeholders the build fills in
  engine.js       chess rules for any board size (perft-verified), rocks for lessons, the bot
  quest.js        lesson helpers: map parser, puzzle solver, boss-battle rules and solver
  lessons.js      the curriculum (all lesson content lives here)
  game.js         sprites, sound, voice, board, animations, the play mode
  learn.js        lesson path, lesson player, practice, adaptive help, grown-up stats
  main.js         buttons, start-up, offline worker registration
public/           manifest, service worker, icons for the hosted app
tools/build.js    builds dist/ (GitHub Pages) and artifact/index.html (single file)
tests/
  engine.test.js      perft move counts and bot sanity games
  lessons.check.js    every lesson step is solvable, has right/wrong answers, every chomp-all boss can be won,
                      opening lines are legal and never allow a checkmate, tactics have one clearly best move,
                      mate-in-two puzzles have no mate in one, endgames are won by following the hints
  ui.check.js         source checks for past layout/CI bugs (toolbar class clash, deploy signal, speech, motion)
  e2e/run_lessons.py  a robot that plays every lesson on the built page (Python Playwright + Chrome)
  e2e/features.py     gate, stats page, practice, jump-ahead, automatic help
  e2e/phase1.py       toolbar and Play visible on iPad/iPhone sizes, drag-and-drop, Continue game,
                      intro Next, reduced motion, color-blind marks, speech
```

## Working on it

```
npm test          # rules engine + lesson checks (Node only, no install needed)
npm run build     # writes dist/ and artifact/index.html
npm run e2e       # all browser checks in Chrome (needs: pip install playwright)
```

### Writing a lesson

Each step in `src/lessons.js` is a small board drawn as text, top row first:

| Character | Meaning |
|---|---|
| `K Q R B N P` | the kid's pieces |
| `k q r b n p` | monsters |
| `#` | rock (blocks, can't be captured; knights jump over it) |
| `*` / `F` | star / flag to collect |
| `.` | empty |

Step types: `intro`, `collect`, `chomp`, `quiz`, `pick`, `check`, `mate`, `escape`, `safe`, `safecap`, `battle`, plus for the full board `line` (an opening sequence of kid moves and scripted monster replies, written like `e2e4`), `best` (find the clearly best move, such as a fork) and `mate2` (checkmate in two). Full-board steps use `fen` or `start: true` instead of `map`. See the top of `lessons.js`. `{n}` in a voice line becomes the piece's name for the kid's team. Run `npm test` after editing: the checker rejects steps that can't be solved or have no wrong answer.

## Hosting

Pushing to `main` runs the tests and deploys `dist/` to GitHub Pages. Turn Pages on once: **Settings → Pages → Source: GitHub Actions**. The hosted version works offline after the first visit and can be added to the iPad Home Screen (Share → Add to Home Screen).

## Roadmap ideas

- Recorded voice lines instead of the device's text-to-speech
- Child profiles, so siblings keep separate progress
- Training wheels that fade in real games (Chomp Zone and hints turn off as skill grows)
- More openings (Queen's Gambit, London), pins and discovered attacks, king-and-pawn endgames
- Endless generated practice puzzles
- Native iOS port (SwiftUI + SpriteKit) once the web version settles
