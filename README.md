# BrainKit — Train Your Brain in 5 Minutes a Day

**Live:** https://abhiramunni.github.io/brainkit/

Four quick brain games — memory, focus, reaction and recall — in one daily workout. Each game takes about a minute and scores out of 100. Play one game on its own, or run the whole workout in order and chase a total out of 400. Everything is saved on your device: no account, no server, nothing uploaded.

## What it does

- **Memory Match** — twelve cards, six pairs. Flip two at a time and clear the board in as few moves as you can. Score falls with extra moves and slow play (a perfect 6-move, sub-20-second board scores 100; the floor is 40).
- **Stroop Test** — the word says RED but the ink is blue. Tap the colour of the ink, not the word, for ten rounds. Each correct answer is worth 10 points; taking over 15 seconds trims the score.
- **Reaction Tap** — wait for green, then tap as fast as you can. Five rounds, false starts restart the round. 180 ms scores 100; every 4 ms slower costs a point (average human reaction to a colour change is about 250 ms).
- **Number Sequence** — watch the pads light up, then tap them back in the same order. Each cleared level adds a step, up to 9 steps. Each level is worth 15 points; clear all 7 levels for 100.
- **Today's workout** — a score ring (total out of 400) with a plain-words verdict: Not started yet, Warming up (under 160), Getting sharper (under 240), Sharp today (under 320), Razor sharp (320+). Four dots track which games are done; the workout button picks up where you left off.
- **Seven-day strip** — total score per day as a bar, out of 400. Tap any day to see the four games behind it.
- **Personal bests** — your best score in each game, ever. Beat one and the result card says so.
- **Streak** — consecutive days with a completed workout. Miss a day and it restarts.
- **Six plain-language guides** — what actually keeps a brain sharp: sleep 7–9 hours, move your body, learn something new, drink water, one thing at a time, rest is training too.
- **Copy summary / remove samples / two-tap erase-all** — the app ships with six sample days (29 Nov – 4 Dec 2026) so you can see how it looks; remove them to start clean. Everything lives in localStorage.
- **4-second cinematic intro** with tap-to-skip (quick version on return visits) and a 3-step onboarding coach.

## The facts it stands on

- **The Stroop effect** (John Ridley Stroop, 1935): naming the ink colour of a mismatched colour word is measurably slower than reading the word — the game trains the override, not the reading.
- **Working memory:** the classic "seven, plus or minus two" (George Miller, 1956) is why the sequence game tops out at 9 steps.
- **Reaction time:** about 250 ms is typical for a visual colour change in adults; under 200 ms is quick.
- **Honest limit:** brain games improve the skill you practise. The evidence that they raise general intelligence is weak — BrainKit says so in its guides and trains the specific skills, nothing more.
- **Not a medical test:** these games measure how you play today. They cannot diagnose memory problems, ADHD, or anything else.

## Files

- `index.html` — the whole app, one self-contained file (photos are the two webp files in the repo root)
- `brainkit-hero.webp` — golden-hour photo: a young man studying a chess board
- `brainkit-flatlay.webp` — flat-lay photo: wooden puzzle, cards, notebook, pocket watch, coffee
- `README.md` — this file
- `qa-test.js` — 92 headless jsdom assertions (scoring maths, full play-throughs of all four games, streak, strip, copy, remove-samples, erase-all)
- `favicon.svg`, `404.html`, `robots.txt`, `LICENSE` (MIT), `MANIFEST.txt`, `.nojekyll`

## Tech

Single HTML file, no build step, no backend. Fraunces + Inter from Google Fonts. All state in `localStorage` under `brainkit-v1`. Works offline once loaded (fonts aside).
