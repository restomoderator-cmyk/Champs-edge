# Sandbox 2: story match with the camera dive when aiming starts (unchecked claims, no permissions). Started 24 Dec 2026 ~22:20 MSK

Ask (user's own messages, main chat, 24 Dec 22:18 MSK): one more sandbox with the same trick, but for the standard story match: everything as in the story, and the dive starts as soon as aiming starts. Limits: separate sandbox, game and its repo untouched; no paid PixelLab generations without asking. First sandbox stays as it is.

## What I found in the code (repo restomoderator-cmyk/champs-edge, branch claude/retro-game-style-site-do0xje, commit 38bea7d, read-only clone in /home/claude/...)
- Story match = season-app/engine-next.js + many patches; build: `SEASON_OUT=<scratch> python3 build_next.py` gives season-next.html (13.8 MB, all art inside). I build into /home/user/work/gamebuild, never into the repo.
- View: canvas 320(+side extension) x 470, top-down, long rink 800 with camera following the hero. Two fingers: left moves, right = hold (exhale) + drag sideways (aim mark in the net) + release (shot). Quick tap under 220 ms = slap shot without aim. Keyboard arrows/WASD move; mouse works as the right finger.
- Aiming starts when the right finger is held over 200 ms or moved 10 px: aim().armed. That is the dive trigger.
- The game page itself uses window.claude.use('db'/'room'...) (it is published as an artifact with cloud saves and tester logs). In the sandbox copy these calls are switched off and storage keys renamed, so nothing reaches the game's data.
- No real browser here: Playwright has no browser and its download is switched off on purpose. Tests: jsdom + @napi-rs/canvas + headless-gl under xvfb, packages in /home/user/gltest (reinstall: npm install jsdom canvas gl @napi-rs/canvas). Page load in jsdom takes ~50 s.

## Plan (my choices)
- Sandbox page = full built game copy + patches: own menu instead of the game's home, match starts with startMatch(id) (same as "ПЕРЕИГРАТЬ"), after the result back to the sandbox menu.
- Dive is visual only: rules, timing, controls untouched. 3D layer in WebGL 1: ice = rink art, players/goalie/net/crowd = the game's own sprites standing up as cards ("pop-up book" unfold while the camera goes down), own hands with stick from the first-person task kit.
- Return of the camera: after release the shot is seen from first person until the puck stops, then camera goes up (longer hold on a goal); if aiming breaks (steal, siren, pause) camera goes up at once.

## Files
- Sources will live in this folder (build.py, dive3d2.js, tests/). Scratch: /home/user/work/sb.

## Built and handed over, 24 Dec 2026 ~23:00 MSK
- Page: new private artifact «Сезон»: песочница «Сюжетный матч с нырком» (slug bdabf025-dbf6-4382-9e02-0d4b2b50875d, version 1798142418-fd04; link is in the thread report). First sandbox not touched. Copy: project folder «Сюжетный матч с нырком/Песочница «Сюжетный матч с нырком» (24.12.2026).html» (13.9 MB) + filmstrip picture next to it.
- Sources in this folder: build.py (16 checked patches to the game's main script), dive3d2.js (3D layer), sandbox.js (menu, recorder, split of drawing), tests/ (harness.js, t3 dive walk, t4 spots, t5 bot match, t6 filmstrip). Rebuild: clone repo read-only, `SEASON_GEO=0 SEASON_OUT=<scratch> python3 build_next.py` (no weather/geolocation call), then in a dir with src/ and out/: `python3 build.py <scratch>/season-next.html out/index.html`.
- Repo untouched (git status clean). 0 PixelLab generations. No sign-ins.

## How it works (my choices, said in the report)
- Trigger: aim().armed with the right finger down and the puck ready (hold over 0.2 s or 10 px move). Quick tap (slap shot) gives no dive.
- Camera: 0.34 s down into the head behind the stick, looks between net centre and aim mark; after release stays down while the puck flies + 0.42 s (0.6 s on a goal), then 0.36 s up. Steal, siren, pause card, fight, celebration: up at once.
- Rules untouched: update() not patched; only draw(), storage keys (all 'ce-…' renamed to 'dive2-…'), cloud calls (window.claude.use switched off), boot/home/after (sandbox menu).
- Scene = the game's own art: rink_long as ground, crowd strip redrawn by the game's crowd() into a spare canvas, net cut from the rink art, goalie and skaters = the exact frames the game drew this frame (hook on drawImage inside skater() and at the goalie draw), standing up like a pop-up book while the camera goes down. Hands with stick = tube kit from the first-person task, sleeve in the hero kit colour.
- The game's own labels and buttons (ХАРАКТЕР, ПАС, ФИНТ, messages, cards) are drawn on a canvas above the 3D layer during the dive. Labels over the hero («ТЫ», «ГОЛОВА КИПИТ») are hidden in the dive; head and shot-clock bars move to the bottom left.
- Menu: 20 matches of path 1, match 3 marked as the one to start with; switches: dive on/off, frame counter. State seeded: all matches done (match starts like «ПЕРЕИГРАТЬ»), so match 3 still shows its «ПЕРЕД ИГРОЙ» decision.
- Dive is off where the rink is not the standard art rink (yard, night) and without WebGL.

## Checks actually run (jsdom + @napi-rs/canvas + headless-gl under xvfb; not a real browser)
- Bot with real pointer events played to the result screen: match 3 (5:7, 14 dives), 2 (4:7, 13), 8 (1:12, 17), 6 (0:12, 11); match 3 without WebGL (3:7, 0 dives). «ДАЛЬШЕ» returns to the sandbox menu. 0 page errors. The bot is weak; scores say nothing about balance.
- 3D layer with gl.finish on software GL: 6.4–7.0 ms average, worst 38–49 ms (first dive frame builds the ground texture). ~2 200 triangles in the dive.
- Publish warnings: page has ~1 290 embedded images, so it cannot be opened by people outside the user's organization if shared; db/downloads/room capabilities are referenced but not declared (on purpose: those calls are switched off).

## Not verified / weak spots
- Real desktop browser and phone: not opened by me. Risks: overlay alignment over the canvas border, shader compile on real GPUs, fonts, sound.
- A defender right in front of the camera fills the view (he is a flat card). Players are flat cards, seen from the side they were drawn.
- From beyond the blue line the net is small in first person.
- Game effects drawn after the ice (some flashes, rings) still use top-down positions during the dive.
- A republish reloads the page mid-match.

## Next step if he likes it
His verdict from playing. Possible tuning: dive speed, hold after the shot, field of view (zoom on far shots), hiding close defenders, dive only on full focus.
