# Princess Poppy’s Secret Palace

A gentle, offline-ready photographic-memory adventure made for a young princess-and-animal fan who is learning English.

## Play

Open the magic doors, study each living storybook scene, and press **SNAP** when ready. There are no timers, failure screens, penalties, ads, accounts, analytics, or purchases. Every challenge can be retried, and Pippa’s fairy hints are always available.

- **24 adventures and 72 memory rounds** across four rooms, with six photographs per room and three rounds per photograph.
- **Hall of Wonders:** spot a movement, swap, size change, rotation, or disappearance.
- **Royal Atelier:** find the exact portrait of Poppy and her animal friend.
- **Treasure Gallery:** restore treasures by dragging or by tapping a treasure and then its place.
- **Moonbeam Garden:** move a magical searchlight and find the missing treasure’s place.
- **Pippa’s Word Magic:** tap treasures, Poppy, and animal friends while studying to see and hear repeatable English words. Listening never changes the remembered scene.
- **Keepsake storybook:** every two completed photographs unlock one of twelve animated, narrated English animal stories with replayable word buttons.
- **Rainbow Room:** complete all 24 adventures to open the secret finale.
- **Offline play:** the installable PWA bundles all artwork, music, sound effects, and narration locally. Progress is saved only on the child’s device.

## Run locally

```bash
npm ci
npm start
```

Open <http://127.0.0.1:8129/>. Any ordinary static HTTP server can also serve `www/` directly; do not open `index.html` through `file://`, because service workers require HTTP(S).

## Verify

Google Chrome is used by the Playwright configuration. Set `CHROME_PATH` if Chrome is installed elsewhere.

```bash
node --check www/js/main.js
node --check www/js/audio.js
npm run build:sw
npx playwright test
```

The suite covers all 24 adventures and the finale, all four mechanics, wrong-answer retries, pointer dragging and touch input, English word practice, narrated album stories, responsive phone/tablet layouts, large nine-treasure boards, persistence, cache isolation, and offline reload.

`?fast=1` shortens waits for automated testing only. `tools/capture-qa.js` captures normal-speed visual QA screenshots while a local server is running.

## Project layout

- `www/` — complete static game and the GitHub Pages deployment artifact
- `www/js/main.js` — gameplay, progression, Word Magic, stories, and celebrations
- `www/js/audio.js` — local narration, music, and synthesized sound effects
- `www/assets/` — original/reused local art and recorded English narration
- `www/sw.js` — generated offline cache; rebuild after changing deployed files
- `tests/game.spec.js` — Playwright end-to-end coverage
- `tools/build-sw.js` — service-worker generator
- `tools/narration-lines.json` and `tools/learning-narration-lines.json` — narration source scripts
- `tools/generate-audio.py` — optional narration regeneration with `edge-tts`
- `store-assets/screenshots/` — visual QA captures

## Publish to GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes only `www/`. On every push to `main`, it packages the static directory and deploys it through GitHub’s official Pages actions. No runtime build, external service, secret, or environment variable is required.

In the repository’s **Settings → Pages**, select **GitHub Actions** as the source. The expected public address for this repository is:

<https://hsn-baqshi.github.io/secret-palace/>

Secret Palace uses scoped asset URLs and only removes old caches whose names begin with `secret-palace-`. It does not modify or remove the separate Memory Garden game or its `memory-garden` caches.

## Privacy and data

Gameplay makes no third-party requests. All art and audio ship with the game. Browser storage contains progress (`poppy-secret-palace-v1`), sound preference (`poppy-sound`), and a finale-seen flag. Audio generation is a development-only step; recorded files are committed so players never contact a speech service.
