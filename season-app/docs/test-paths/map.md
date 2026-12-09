# «Сезон»: technical map for bots (paths 2, 3, «Ты теперь Дед»)

Root: `/home/user/Champs-edge/season-app`. Page under test: `test-next.html` (built by `build_next.py` from `base.html` + `engine-next.js` + `patch2.py` + `patch-next.py` + `*-next.js`). `check-next.js` = the final concatenated JS (6691 lines), the best place for line lookups. Line numbers below are for source files unless marked `check:`.

Confidence: everything marked (probe) was confirmed by running Playwright against test-next.html; the rest is from reading code.

---

## 0. Hooks and environment

| Hook | What |
|---|---|
| `__mvp.g()` | live match object G (null outside a match) |
| `__mvp.s()` | state S (live object, mutable) |
| `__mvp.log()` | event log array (`{t, m, e, ...}`) |
| `__mvp.seg(n)` | jump to period n |
| `__mvp.sim(bot,id,n,cfg)` | headless sim; bots: novice, spammer, camper, skater, ace, human, solid, panicker |
| `__mvp.pr` | pressure helper |
| `__T` | tuning; `__T.soft[id]` = per-match pressure multiplier |
| `__p3` | `{grow,on,st,shot,cold,goal,sum,about,mal}` (path 3 Meteor/Малой) |
| `__ded` | `{d,open,ids,stories}` |
| `__sz` | `{z,place,pool}` seasons |
| `__scr` | `{keys(), scene(k,i), paint, brief, life, offer, lifeAsk...}` scenes |
| `__seasonMatches`, `__seasonLimit` (=20), `__nv`, `__away(v)`, `__fight()`, `__ice()`, `__simRun` | misc |

**`navigator.webdriver === true` disables scenes, reels, life questions, easy-mode offers and Ded scenes** unless `window.__scenes = true` is set before load (`page.addInitScript(() => { window.__scenes = true })`). Alternative: override `navigator.webdriver` to false (then a blank state auto-runs match 1). For a real-player flow use `__scenes = true`.

Playwright lives in `/opt/node-tools/node_modules/playwright`. Working probe scripts: `/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/goal/probe.js`, `probe2.js`, `probe3.js`.

---

## 1. Save state: how to start at match 21 / 41 / N

### Keys
- `localStorage['ce-season-mvp-3']` = JSON of S (the whole state).
- `localStorage['ce-season-mvp-log-3']` = event log.
- `localStorage['ce-season-dev']` = device id.
- `blank()` = `{sound:true, done:{}, stars:{}, role:null, num:null, values:[], core:false, trust:0, room:0, fix:false, reset:null, life:{}, taught:false}`; loaded keys overlay blank.
- `next()` = first not-done non-pool match with id <= LIMIT; `LIMIT = S.allm ? 99 : 60` (patch-next.py, after the `NO_P23` block near line 425).

### Crafted state that works (probe: N = 20, 25, 27, 29, 40, 44, 59)
To start at match N+1, set before load:

```js
const st = {
  v20: 1, la: 1, sound: false,
  done: {}, stars: {}, res: {},          // fill 1..N: done[i]=1, stars[i]=2, res[i]=1
  role: 'F', num: '9',
  values: ['Упорство', 'Ответственность', 'Радость игры'],
  core: true, taught: true, celeAsk: 1,
  trust: 2, room: 1, rep: 1, firstTop: true,
  path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 },
  // N >= 40: path2: { cup: false, lit: 3 }
  // N >= 60: path3: { cup: true, mal: n }
};
localStorage.setItem('ce-season-mvp-3', JSON.stringify(st));
```
Then after load mark old scenes seen so they do not replay: `const S=__mvp.s(); S.sc=S.sc||{}; for (const k of __scr.keys()) if (parseInt(k) <= N) S.sc[k]=1;` (scene key = number + letter). Prefill `S.tips` (`reel1`, `reel2`, `prolog`, ...) to suppress reels; intro screens on home doors are dismissed with `[data-skip5]`.

- Start path 2: N=20 (door shows «МАТЧ 21»). Start path 3: N=40 plus `path2`.
- Optional path state: `S.p2 = {g, gift, mir:[1,1,1], anya, kep, king, sht}`, `S.p3 = {mal, cap, feed, ...}`; both are created lazily by `P2()` / `P3()` (paths-next.js:5-6).
- `S.allm = 1` (only settable by injected state) opens every match, the Ded hub, and replay of `once` matches. `S.short = true` gives the short rink (mechcheck.js base state uses `short:true, allm:true`).

### Built-in shortcut: any6 (check:2510-2523)
Settings -> `[data-act="any6"]` -> `[data-act="any6go"][data-m="N"]`: marks 1..N-1 done (res=1, no stars), sets role F / num 9 / the three values above, core, taught, `S.any=1`, `tips.prolog`, marks scenes numbered < N as seen, then `runMatch(N)`. Used by `walkcheck.js` (`node walkcheck.js win|lose FROM TO`).

### Normal transitions
- **20 -> 21**: `after(20)`: lastAttack decision (if `!S.la`, extras-next.js:185) -> scenes -> `pathEndNew` screen «ИТОГ ПУТИ · ПУТЬ 1» (buttons `[data-act="film"]`, ghost `[data-act="home"]`), sets `S.path1`. Home door «МАТЧ 21». `runMatch(21)`: reel1 «СЕМЬ ЛЕТ» -> scene 21a -> decision `routine` -> ice.
- **40 -> 41**: mirror screen -> `pathEnd2` «ИТОГ ПУТИ» (`data-act="home"`), sets `S.path2={cup:false, lit}` -> door 41 -> reel2 «ТРИ ГОДА» -> scene 41a -> decision `tell`.
- **60 end**: `pathEnd3`, sets `S.path3={cup:true, mal}`; the Ded button appears on home.
- Match list: `.node[data-act="match"][data-m]`; 21+ hidden until `done[20]`, 41+ until `done[40]` (unless allm).

---

## 2. Screen flow per match, selectors

### 2.1 Home
- Door: `.hdoor[data-act="match"][data-m]` (has `data-replay` when nothing is next). Clicking may show an intro screen (iFriend / iLab / iNight / deke intros): click `[data-skip5]`.
- Hotspots: `.hs[data-act=...]`: `dedhub`, `season`, `matches`, `settings`, `scnplay` (replay a new scene; character scenes from char-next.js at 24, 36, 46, 54 show up here as «НОВАЯ СЦЕНА»).
- Match list: `[data-act="matches"]` -> `.node[data-act="match"][data-m]` with classes `node--open / --done / --locked`.

### 2.2 Order inside `runMatch(id)` (check:4145)
reel (if `reelWant(id)`) -> prolog -> scene `id+'a'` only for the first match of a path (otherwise an unseen 'a' is marked seen with log `scene_late`; normally the 'a' scene plays at the end of the previous match) -> `offerAsk` (easy mode) -> `lifeAsk` -> `startMatch`.

`startMatch` (check:4230): G init; apply `S.pre[id]` (heat, breathK); series `breathK *= 1 + 0.07*games`; tired `*1.15`; startHeat; onlySO path; **pre-decision `M.pre` if `!S.pre[id]`**; `kick()` (engine-next.js:40) sets a 3.6 s pause with `G.pauseText=[M.name, M.about + pxAbout() + p3About()]` on first play, then `ruleFix()` (show2-next.js:136) may replace the about text by the lesson rule.

### 2.3 Scenes
- Canvas `#scn`; current line is in its `aria-label` as `"ИМЯ: реплика"`.
- Next `[data-act="scn"]`, skip `[data-act="scnskip"]`, back `[data-act="scnback"]`, replay `scnplay` / `scnre`.
- Cinematic scenes (key ends in 'a'): `#cine`, `#cinewho`, `#cinea`.
- Logs: `scene {k}`, `scene_read {k, s, ms[], ch[], skip}` (ms = per-line reading time: this is how to measure reading), `scene_skip`.
- Keys in paths 2/3: 21a 21b 22a 23a 24a 24c 25a 26a 26c 27a 28a 28c 29a 30a 30b 31b 32a 32c 33a 33b 34a 35a 36a 36c 37a 38b 39a 39b 40a 40b 40c 41a 41b 41c 42a 43b 44a 45a 46b 47a 48b 49a 50a 52b 53a 54a 55a 56b 57b 57c 58a 58b 59a 60a 60b 60c 60d. Variants depend on `S.p2 / S.p3 / S.di / S.dec`. Character scenes carry suffix k/m/f (chr c/m/b), filtered by `chrOk(key)`. Ded scenes: `0d{b}p`, `0d{b}s{i}`.
- Direct read without playing: `__scr.scene(k, i)`.

### 2.4 Reels
Canvas `#pro6`, text `#pro6t`, next `[data-act="pro6n"]`, skip `[data-act="pro6s"]`, replay `pro6re`. `reelWant` (paths-next.js:140): 21 (`!tips.reel1 && !done[21]`), 41 (`!tips.reel2 && !done[41]`), 60 (`!tips.reel3 && done[60]`, plays in `after(60)`). Titles СЕМЬ ЛЕТ / ТРИ ГОДА / ПОСЛЕДНЯЯ АТАКА.

### 2.5 Decisions
Screen «РЕШЕНИЕ»: options `[data-act="choose"][data-i]`, then confirm `[data-act="decided"]`. Stored `S.dec[mid+':'+key] = label`, `S.di[key] = i`; log `decision {key, choice, ms, spirit}`. Chips under options come from `chipsOf`, which dry-runs each option's apply.

Keys by match (pre = before ice, post = after final):
21 routine(pre) · 23 shoot(pre) · 24 look(pre), anya(post) · 25 bus(pre) · 26 anger(post) · 27 nick(pre) · 28 who(post, 2 opts) · 29 gala(pre, 2 opts) · 30 slump(pre) · 32 press(pre), king(post) · 33 down(pre) · 35 call(post) · 36 kep(post) · 38 come(pre), promise(post) · 39 vouch then truth2 (both pre, chained) · 41 tell · 43 body · 44 teach · 45 poster · 46 pace · 48 letter · 50 stand · 52 bench · 53 cover · 55 hands · 56 minute · 57 last · 58 six · 59 post = Ded notebook.

Малой trust +1 options: 43 opt3, 44 opt1, 50 opt1, 52 opt1/2, 53 opt1, 55 opt1, 56 opt1, 57 opt1/3, 58 opt3 (1-based).

### 2.6 On ice
- Canvas `#rink`, logical 320x470. Long rink (`WH()=800`) unless `S.short`.
- G fields: `px, py, gx, heat, breath, wasFull, core, noise, shield, press, clock, seg, t, segLen, T, you, riv, pause, pauseHold, pauseText, mheat, mateHot, ch, defs, play, so, fight, inner, calm, dedSc, lesson, tipQ, sit ('pp'/'pk'), empty, flashN, metT, metCd, metNo`; `g.puck.s` in `'in' | 'wait' | 'ready' | 'fly'`.
- Controls: left half = move (double tap = word / `useWord` against noise); right half drag-hold-release = shot (tap < 220 ms = slap); «Характер» button rect CB `x = W-118+EX, y = 396, 108x44` (`coreBtnOn` needs `heat >= 0.33`); pass button PB at `y = 332`; lesson button LSB on the left at `y = 342`; fight answer FB `{70,318,180,54}`; brawl taps L/C/R. Keyboard: arrows / WASD.
- Pauses with `pauseHold` need a tap (after `pauseAge > 0.9`) or hook `g.pauseHold=false; g.pause=Math.min(g.pause,0.2)`.
- Calm moment `g.calm` (modes red / stop / back): hold a finger 3 s (red when `heat >= 0.66` and `S.calmN < 3`; stop x3 when `S.hotL >= 2`).
- Inner ice only in ids {6,11,14,17,20}: not in paths 2/3.
- Shootout: `soSeq`, `soResult` (match 24 is `onlySO`, soSeq [1,1,0]).
- Fast-forward used by existing tests:
  `if (g.inner && !(g.inner.out>0)) g.inner.t=60; g.fightDone=true; if (g.lesson<9) g.lesson=9; if (g.segLen && g.t<g.segLen-1.2 && g.puck.s!=='fly') g.t=g.segLen-1.2; g.you=..; g.riv=..; g.narrow=5; g.shots=6`.
  Caveat (probe): forcing `riv = you+2` produces artifacts (locker screen in training match 59, shootout 3:0): hack effects, not game bugs.
- Real touches: `botplay.js` uses CDP `Input.dispatchTouchEvent` (env `SEASON_STATE`, `SEASON_PAGE`, `MAXM`); `bot2.js` similar.

### 2.7 Lessons (lessons-next.js)
`LS = {25:'hear', 26:'provok', 28:'tunnel', 30:'task', 32:'ghost', 47:'dirty', 48:'gesture'}`; `LSCOOL = {36,44,50}` (focus cools the mate, -0.25/s). Logs `ls_hear, ls_provok, ls_task, ls_ghost, ls_gesture, ls_dirty`. `task` hides the scoreboard; `provok` forces a fight in period >= 2 unless `S.nofight`.
Locker screen «ПЕРЕРЫВ» (path 3, once ever via `S.lk`; trailing by >= 2 at a break, or match 54 first break): `[data-act="lsl"][data-i="0..2"]` then `[data-act="lslgo"]`.

### 2.8 Final screen and `after(id)`
`finish()` (check:5126): stars s1 cooledAll, s2 narrow >= 50%, s3 `m.s3`. Screen `.final`, tag `"МАТЧ N · ПОБЕДА"` / `"ПОРАЖЕНИЕ"` plus `" · СЕРИЯ w:l"`.
- Series still open: `[data-act="go"]` «СЛЕДУЮЩАЯ ИГРА СЕРИИ».
- Otherwise: `[data-act="after"]` «ДАЛЬШЕ» + ghost `[data-act="go"]` «ПЕРЕИГРАТЬ».
- Sets `S.done, S.stars (max), S.res (first result), S.st3, S.mr, S.lp, S.lrow, S.offer`.

`after(id)` order (check:5159):
1. `pxRetry` if id > 20 and not done (screens «ЕЩЁ РАЗ» / «СЕРИЯ», `data-act="home"`).
2. `world(id)` «МЕЖДУ МАТЧАМИ» (when `S.last.d` non-empty).
3. reel 60.
4. lastAttack (match 12 only).
5. scene `id+'b'`.
6. `pxPost` (post decision, once via `S.pxp[id]`).
7. scenes 'c', 'd'.
8. if `id % 20 != 0` and `next() === id+1`: scene `(id+1)+'a'` (or 'p').
9. notes; pathEndNew (path 1).
10. `pxAfter`: mirror «ЗЕРКАЛО», then gifts «ПОДАРОК».
11. `pxEnd` -> pathEnd2 / pathEnd3.
12. home.

All these intermediate screens continue with `[data-act="after"][data-m]` (or `scn` inside scenes). A generic bot loop: click whichever of `scn`, `choose`+`decided`, `after`, `pro6n`, `home`, `[data-skip5]` is present.

Confirmed flows (probe):
- 23: final -> scene 24a -> mirror -> gifts x N -> home.
- 24: final -> post decision (anya) -> 24c -> 25a -> mirror -> gift.
- 39 lost: «ЕЩЁ РАЗ», series restarts at 1:3.
- 59: final -> world -> «БЛОКНОТ ДЕДА» -> 60a -> home.
- 60 won: final -> world -> reel3 -> 60b -> 60c -> 60d -> «ИТОГ ПУТИ» -> home.
- 60 lost twice: `S.offer = {id:60, k:'easy'}`.

### 2.9 Mirror, gifts, Ded notebook
- Mirror (paths-next.js:61-72): once per `st` match of path 2 (`S.pxm[id]`); runs `m.fin2`; glory panel hidden for low matches (33..38) and id >= 39; button `[data-act="after"][data-m]`. Text from `gloryLine` / `mirLine` (:25-26).
- Gifts: shown while `!pxLow(id) && id < 36 && p2.gift < p2.g`; 5 gifts in GIFTS (:15-19); log `gift {n}`.
- Ded notebook `dedBook()` (:99-116): post of match 59; log `ded_book`; button «ЗАКРЫТЬ БЛОКНОТ» `[data-act="after"][data-m="59"]`.

### 2.10 Series and mustWin
- `S.ser[id] = {w, l, g, over}`; over when `w >= (seriesW || series)` or `l >= series`.
- 37: series 2. 55: series 2. 39: series 4, `seriesW` 3, starts at [1,3], mustWin (one loss ends it; retry restarts at 1:3).
- mustWin (39, 58, 60): failing leaves the match not done (`mwF`), and `pxRetry` shows «ЕЩЁ РАЗ». 40 is not mustWin (it is designed to be lost).
- Easy offer: on `end`, if mustWin not done and `S.lrow >= 2` then `S.offer = {id, k:'easy'}`; the offer screen uses `[data-act="offer"][data-v="yes|no|keep"]` and only appears with scenes enabled.

### 2.11 Dispatcher act list (check:5521)
home, match, go, after, choose, decided, scn, scnback, scnskip, scnplay, scnre, offer, back, quitno, quityes, settings, tgl, any6, any6go, tset6, tset6y, tset6a, tset6pe, pro6n, pro6s, pro6re, lsl, lslgo, lifeyes, lifeno, lifeans, lifeansgo, trystep, trydone, matches, stars, table, roomtap, skills, chr, meteor, ded, dedend, dedhub, dedlist, dedstory, dednext, dedpick, dedgo, dednote, season, szgo, sznew, friend, lab, daily, week, wipe, wipeask, keepoff, film.

---

## 3. Mechanics added by paths 2 and 3

### Path 2 (21-40), state `S.p2` (paths-next.js:5)
`{g, gift, mir:[1,1,1], anya, kep, king, sht, gw, gl, kepOut, kepSaid, met, mic, vouch, told}`

| Mechanic | Rule | Where | Declared to player |
|---|---|---|---|
| Glory `g` 0..5 | `gloryAdd` clamps, logs `glory {v, why}` unless SIM | :20 | mirror screen, gifts |
| Glory cost | non-low match with glory: `breathK *= 1 + 0.04*g`, `heat >= 0.05*g` at start | :28-38 | mirror line only |
| Big win | `st` match, id < 33, margin >= 3: glory +1, max 2 (`gw`) | :42-51 | «крупная победа» |
| Mirror traits `mir` | `mirDim` dims the first lit trait, `mirLit` relights the last dim | :21-23 | mirror screen |
| Dim traits | `pxDim()` = number of dim traits, added to deeds needed to recharge «Характер» | :23 | mirror only, not in chips |
| Low league 33-38 | `pxLow(id)`; team Маяк; ДЕД -> Батя; glory panel hidden; no gifts | :7, :13 | scenes |
| Voices | `pxWho`: ДЕД -> Шеф (path 2 top), Батя (low, path 3); Штанга -> Принц (path 2 top) | :13 | |
| Match 35 fin2 | `mirLit` | | |
| Match 36 fin2 | `g = 0` + `mirLit` | | |
| Match 40 | `stepBack` (role F -> D via `S.roleTmp`), `lastOnly` (`setSeg(2)`), startScore [1,5], startHeat .5; a trait relights on `core / hold_after_rival_goal / charge / play_pass` («ЧЕРТА ВЕРНУЛАСЬ») | :28-51 | about text |
| Nick | МАЛОЙ / НОВИЧОК / МЕТЕОР (gift >= 5 and g > 0) / СТАРШИЙ > 40 / КАПИТАН > 48 | :498-499 | home |
| Pressure ladder | `LAD` into `T.soft` | :496 | playoff line in `pxAbout` for [39,55,56,57,58,60] |

### Path 3 (41-60), state `S.p3` (paths-next.js:6) and p3-next.js
`{mal, cap, tell, met, cover, po, own, stood, feed}`

| Mechanic | Rule | Where |
|---|---|---|
| Stamina | `breathK *= 1.08` in every path 3 match | paths-next.js:28-38 |
| Малой trust `mal` | `malLv` capped at 5; `pxMateK = 1 - 0.08*malLv` in mateHead matches (mate heats slower); `pxAbout` adds «Малой тебе верит...» | :9-11 |
| Feed | assist to Малой: `feed++`, log `mal_feed {feed, grow}`; `p3Grow() = min(5, floor(feed/2))` | p3-next.js |
| Meteor | `p3MetOn()`: path 3, id >= 45, id != 60, not SIM. Button `#metbtn[data-act="meteor"]`, caption `#metcap` («САМ» / «БРОСАЙ» / «N С»). Press: `p.met++`, `feed -= 2`, `g.metT = T+6`, `g.metCd = T+45`, `g.metNo = T+40`, in mateHead `mheat += 0.3`, log `meteor {n, all}`. `p3Shot`: 85% sure goal inside the window | p3-next.js |
| Малой scores | playoffs (`P3PO = [55,56,57,58,60]`): chance `0.1*grow` (`g.malSelf`) | p3-next.js |
| Match 55 | `g.mheat` from cover (2 -> 0.2, 0 -> 0.5, else 0.35) plus po (2 -> -0.15, 0 -> +0.15), clamp 0.05..0.7 | paths-next.js:28-38 |
| Match 60 | `flash`: `pxFlash` lines on log events `core / hold_after_rival_goal / charge` via `say('ДЕД', ...)`; `p3Cold`: with `heat >= 0.33` the goalie always saves (also in SIM); startHeat .8; Meteor off | paths-next.js:40-41, p3-next.js |
| Path end | `p3Sum` in pathEnd3 | paths-next.js:89-97 |

World values from path 1 (`trust / room / rep / form`: passK, longEnd / shortEnd, crowd) still apply; `worldAfter` (engine-next.js:961) runs on first completion.

Declared-vs-hidden summary: startHeat, tired, noise, pp/pk are written in `M.about` but the about text is replaced by the lesson rule in lesson matches (see 7.3). Glory cost and trait dimming are only visible on the mirror screen. Meteor cost (`feed -= 2`, 45 s cooldown) is only on the button caption.

---

## 4. «Ты теперь Дед» (ded-next.js, 301 lines)

- Open: `dedOpen() = MATCHES.length > 40 && (S.path3 || S.allm)`. Entry: home hotspot `[data-act="dedhub"]`.
- Stories `DSTORY` x3: b=0 Тихий №31 «СТРАХ ОШИБКИ», b=1 Порох №8 «ЗЛОСТЬ», b=2 Трибуна №17 «ОГЛЯДКА НА ТРИБУНУ». `dedCan(b)`: b = 0 or previous story in `S.dedHist`.
- Matches per story `dedIds(b)`: [7,9,12,15,17,19] / [9,12,15,17,19,7] / [12,15,17,19,7,9] (path 1 matches replayed with the boy).
- 6 steps per story, 3 options each: `[text, lvDelta (+1 / -1 / 0), mod | null, result]`. Mods: BRE `{breath: 0.92}`, PAS `{pass: 0.9}`, PRS `{press: 0.05}`.
- State `S.ded = {b, ph, i, lv:5, ch:[], res:[], k:null, notes:[]}`.

Phases and selectors:

| Phase | Screen | Selector |
|---|---|---|
| list | story list | `[data-act="dedstory"][data-b]`, back `home` |
| pro | prologue scene `0d{b}p` | `scn` |
| rule | «КАК ЭТО ИГРАЕТСЯ» | `[data-act="dednext"]` |
| scene | step scene `0d{b}s{i}`, then pick screen | `[data-act="dedpick"][data-i="0..2"]` |
| told | result text | `[data-act="dedgo"]` |
| ice | match on `#rink` | as normal |
| after | «ИТОГ» | `[data-act="dednext"]` |
| (x6) | | |
| fin | ending (variant `lv <= 1` / `< 5` / else) | `[data-act="dednext"]` «ОТКРЫТЬ БЛОКНОТ» |
| book | pick exactly 3 notes | `[data-act="dednote"][data-i="0..5"]`, then `[data-act="dednext"]` «ЗАПИСАТЬ» |
| end | | `[data-act="dedlist"]` |

Scale `lv` (0..6, start 5): pick delta applies immediately; match start heat `max(heat, 0.05*lv)`; after the game `df = stars >= 3 ? -1 : hot >= 10 ? +1 : 0`; clamp 0..6.

`dedGo` (around :263): `DSNAP = JSON.stringify(S)` (memory only), SZFIX swaps team names, `S.pre[id] = 1`, `S.num` = boy's number, `G.daily = {ded:1}`, pause 2.6. `dedsEnd` restores via `szUnfix` + `dSnapBack`, stores `d.res[i] = {you, riv, st, hot, df}`. Logs: `ded_pick, ded_start, ded_match, ded_end`. History: `S.dedHist.push({b: nick, lv, w})`.

### Match-18 insert (fx3-next.js:82-88, 160-184)
Not part of the Ded path, but the same idea inside path 1. Trigger: `M.id === 18 && g.seg === 1 && g.t > 3.6` and the puck is free. `g.dedSc = {r, heat: 0.8, ...}`; overlay `#fx3ov` with 3 rounds of `[data-act="ded"][data-i]`; cooling answers: round 1 i=1, round 2 i=0, round 3 i=2 (each -0.3); then `[data-act="dedend"]`. Result `g.dedRes = {h, c}`: `c = 1` if heat < 0.45 (`g.you++`, «ГОЛ НОВЕНЬКОГО»), `c = -1` if heat >= 0.75 (`press + 0.3`). Sets `S.dedSc`, `g.dedDone`; logs `ded_on`, `ded_off`. Check script: `ded18check.js`.

---

## 5. Balance targets and sims

`node simcheck23.js [N=240] [page]`: win % targets for bot `solid`, tolerance 13 points (+8 if N < 80):

| id | % | id | % | id | % | id | % |
|---|---|---|---|---|---|---|---|
| 21 | 55 | 31 | 44 | 42 | 50 | 52 | 42 |
| 22 | 52 | 32 | 42 | 43 | 50 | 53 | 40 |
| 23 | 52 | 33 | 55 | 44 | 48 | 54 | 40 |
| 25 | 50 | 34 | 55 | 45 | 48 | 55 | 36 |
| 26 | 50 | 36 | 52 | 46 | 46 | 56 | 33 |
| 27 | 48 | 37 | 50 | 47 | 46 | 57 | 30 |
| 28 | 46 | 38 | 48 | 48 | 44 | 58 | 28 |
| 29 | 46 | 39 | 36 | 49 | 44 | 60 | 26 |
| 30 | 44 | 41 | 52 | 50 | 42 | | |
| | | | | 51 | 42 | | |

Extra assertions: 39 at least 6 points harder than regular path 2; path 3 playoffs at least 8 points harder than its regular season; match 40 <= 5% wins for every bot; 35 and 59 >= 99%; human >= solid - 6; ace >= human - 6; human wins 60 >= 60% (with retries); rival scores >= 0.5 goals vs ace.

Other runners: `node sim23.js [N] [from] [to]` (4 bots), `sim23all.js` (11 bot configs), `simdiff23.js`, `p3check.js`, `dedcheck.js`, `ded18check.js`, `seasoncheck.js`, `mechcheck.js`. Sim uses a blank S (role F, trust/room/form 1) through `__mvp.sim` / `__simRun`; Meteor is off in SIM, `p3Cold` is on.

---

## 6. MATCHES 21-60 (paths-next.js:228-493)

Columns: id | name | opponent | goalie | st = story match | special | `T.soft`.

My team: Северная Звезда 21-32, Маяк 33-38, Северная Звезда 39-40, Сталевары 41-60.

| id | name | opp | goalie | st | special | soft |
|---|---|---|---|---|---|---|
| 21 | ДЕБЮТ | Сталевары | Ветеран | st | | 0.93 |
| 22 | БОЛЬШИНСТВО ПРОТИВ ВЕТЕРАНА | Горняки | Ветеран | | pp all | 0.92 |
| 23 | ЗОЛОТАЯ КЛЮШКА | Буровики | Часы | st | | 1.09 |
| 24 | БУЛЛИТ | Туман | Часы | st | onlySO, soSeq [1,1,0] | |
| 25 | ЧУЖОЙ ЛЁД | Утёс | Зеркало | | noise [1,0,1]; lesson hear | 1.07 |
| 26 | ЗЛОСТЬ | Горняки | Провокатор | st | startHeat .3, noise [0,1,1]; lesson provok | 1.03 |
| 27 | ВТОРОЙ ДЕНЬ | Туман | Горячий | | tired, noise all | 0.97 |
| 28 | РЕКОРД | Буровики | Стена | st | pk in 3rd period; lesson tunnel | |
| 29 | ШЕСТОЙ ПОЛЕВОЙ | Айсберг | Горячий | | emptyNet | 0.95 |
| 30 | ДЕСЯТЬ ИГР БЕЗ ГОЛА | Ледокол | Зеркало | st | startHeat .25; lesson task | 1.18 |
| 31 | ВЧЕТВЕРОМ | Полюс | Стена | | pk all | 1.06 |
| 32 | МИКРОФОН | Сталевары | Ветеран | st | startHeat .3; lesson ghost | 1.11 |
| 33 | ВНИЗ | Туман | Горячий | st | | 1.04 |
| 34 | АВТОБУС | Кедры | Провокатор | | tired, noise | 0.96 |
| 35 | ТИШИНА | Свои | Никого | st | training, record | |
| 36 | БЕЗ БУКВЫ | Вьюга | Стена | st | mateHead; LSCOOL | 1.02 |
| 37 | СЕРИЯ ВНИЗУ | Прибой | Часы | | series 2 | 1.09 |
| 38 | ТРИ ПОСТУПКА | Кометы | Стена | st | pp / pk / even | |
| 39 | СЕРИЯ 1:3 | Сталевары | Зеркало | st | series 4, seriesW 3, start [1,3], mustWin, mateHead | 1.38 |
| 40 | СЕДЬМОЙ МАТЧ | Сталевары | Легенда | st | pathEnd 2, stepBack, lastOnly, startScore [1,5], startHeat .5 | |
| 41 | ПРЕДЛОЖЕНИЕ | Горняки | Ветеран | st | | 1.02 |
| 42 | ХОККЕЙНЫЙ ГОРОД | Буровики | Горячий | | noise | 0.97 |
| 43 | ТЕЛО УЖЕ ДРУГОЕ | Туман | Часы | st | tired | |
| 44 | МАЛОЙ | Полюс | Стена | st | mateHead; LSCOOL | 1.06 |
| 45 | ЛИШНИЙ ИГРОК | Кедры | Горячий | | pp all; Meteor from here | 0.92 |
| 46 | ЗАПАС НА ТРИ ПЕРИОДА | Айсберг | Ветеран | st | tired | 0.97 |
| 47 | ВЧЕТВЕРОМ | Утёс | Стена | | pk all; lesson dirty | 0.97 |
| 48 | КАПИТАН | Ледокол | Зеркало | st | mateHead, noise; lesson gesture | 1.10 |
| 49 | ШЕСТОЙ ПОЛЕВОЙ | Вьюга | Горячий | | emptyNet | 1.03 |
| 50 | НА ТВОЁ МЕСТО | Прибой | Провокатор | st | startHeat .3, mateHead; LSCOOL | 1.11 |
| 51 | ШТРАФНОЙ ДЕНЬ | Кометы | Стена | | pp / pk / even | 0.97 |
| 52 | СКАМЕЙКА НАОБОРОТ | Горняки | Часы | st | mateHead | 1.06 |
| 53 | ВТОРОЙ ВЫЕЗД | Туман | Зеркало | | tired, noise | 1.06 |
| 54 | ПОСЛЕДНИЙ ТУР | Буровики | Ветеран | | startHeat .3; locker screen at first break | 1.09 |
| 55 | ПЕРВЫЙ РАУНД | Полюс | Стена | st | series 2, mateHead, mheat from decisions | 1.14 |
| 56 | ВТОРОЙ РАУНД | Айсберг | Горячий | | emptyNet, noise | 1.06 |
| 57 | ПОЛУФИНАЛ | Ледокол | Легенда | st | mateHead | 1.34 |
| 58 | ШЕСТАЯ ИГРА | Северная Звезда | Ветеран | st | mustWin, mateHead | 1.25 |
| 59 | ЗАТОЧКА | Северный Ветер | Никого | st | training; post = Ded notebook | |
| 60 | СЕДЬМОЙ МАТЧ | Северная Звезда | Легенда | st | mustWin, flash, pathEnd 3, startHeat .8, mateHead, p3Cold, no Meteor | 1.31 |

Empty cell in `soft` = no entry in the ladder (pressure 1.0). The "my team" row for 39-40 is inferred from the story (back in the top league against Сталевары): verify on the scoreboard if a bot asserts it.

---

## 7. Suspicious / inconsistent things

Ordered by how likely a player (or bot) notices.

1. **`S.p3.met` has two meanings.** paths-next.js:404-406 stores the poster choice (0/1/2) of match 45 in `p.met`; p3-next.js:18 increments the same field on each Meteor press and p3-next.js:48 prints it in `p3Sum` («Метеором ты выходил N раз»). The count is off by the poster choice, and the poster choice is lost after the first press.
2. **Spurious `glory` log entries.** `chipsOf` (check: ~1228) dry-runs every option's `apply()`; `gloryAdd` (paths-next.js:20) logs inside apply. Confirmed by probe: 2 extra `glory` events when the decision screen of match 21 opens, duplicates at 23. Bots must not count glory from the log; read `S.p2.g`.
3. **Declared rules are never shown in lesson matches.** `ruleFix` (show2-next.js:136) replaces `M.about` by the lesson rule in 25, 26, 28, 30, 32, 47, 48, 36, 44, 50, so «третий период в меньшинстве» (28), startHeat, mirror goalie and noise are not announced. `brief()` (check:4159) and `worldBrief` (patch-next.py:14, :81) are dead code, so series info and «Нужны победы подряд» (patch-next.py:442) are never displayed.
4. **Match 39 chained decision can be lost.** paths-next.js:361-366: quitting between `vouch` and `truth2` leaves `S.pre[39]` set, so `truth2` is never asked.
5. **Winning match 40 changes nothing.** paths-next.js:80-88 plus scene 40b: «Кубка нет» / «Мы проиграли» and `cup:false` even on a win (sim target is <= 5% wins, but a fast-forward bot or a strong player can win).
6. **Playoff losses do not stop the run.** Series 37 and 55 and matches 56, 57 are not mustWin (paths-next.js:338, 456, 463, 470): losing a round still opens the next round and the final.
7. **Easy-mode promise vs behaviour.** Retry note «После двух неудач подряд... лёгкий режим» (paths-next.js:56), but `S.lrow` (engine-next.js:908, patch-next.py:231) resets on any won game, including a won series game, so in 39 the offer may never come. The offer also needs scenes enabled.
8. **Ded speaks in paths 2/3 where he should not.** engine-next.js:435 sets `g.bark = {who:'ДЕД', ...}` on «Характер», bypassing `pxWho`; engine-next.js:457 `bark('БАТЯ')` is not remapped in path 2 top team; fx3-next.js:60 «ДЕД: СТОП»; fx-next.js:86 «ДЕД ВИДЕЛ»; extras-next.js:121 «ДЕД СОВЕТУЕТ», :251 lifeAsk speaker 'ДЕД'; offer notes «Дед говорит вслух».
9. **Empty net number mismatch.** engine-next.js:80 `rate *= 1.6` vs text «в полтора раза» (paths-next.js:285, 426, 464).
10. **Match 60 flash text mismatch.** Text says «каждый раз, когда держишь фокус»; flashes fire only on core, first focus after a rival goal, and charge (paths-next.js:41, 491).
11. **Snapshot only in memory.** ded-next.js:263 and season-next.js:58: reloading mid Ded or season match after any `save()` persists the boy's `S.num` and `S.pre[id] = 1` into the real story.
12. **Match 40 quit leaves role D.** `S.role = 'D'` plus `S.roleTmp` stay until the next match start (paths-next.js:29, 34).
13. **Dead duplicate code.** Two `function pathEnd2` (check:5448 old story2, check:5672 new); old story2 / pool2 matches 22-31 are built and then cut by `MATCHES.length = 20`.
14. **Trust line after solo trainings.** `worldAfter` gives «Доверие +1 · Батя: «...Концовка твоя»» after 35 and 59.
15. **Hidden costs in decisions.** `mirDim` and glory cost are not in decision chips or result lines; visible only on the mirror.
16. **Minor.** Reel log uses match id 1 for the `prolog` event; `pxRetry` «СЕРИЯ» screen is practically unreachable; ded-next.js:176-177 (Трибуна final step) casts 'ded mal' but the lines address Батя; mechcheck.js base state lacks `v20` (harmless when 1..20 are done).

---

## 8. Seasons, replay, tester sets

### Seasons (season-next.js, 98 lines)
- Open: `szOpen = S.done[20] || S.allm`. Entry: home hotspot `[data-act="season"]`.
- Leagues `SZL` with pressure x1 / 1.1 / 1.2 / 1.3. Match pool [5,6,7,8,9,11,12,13,14,15,16,17,18,19].
- State `S.sz = {n, lg, i, me, teams(7), ord, ids(16), st, ev, mod, po, fin}`; history `S.szHist`, counters `szN, szLg, szCups`.
- 14 regular games, top 4 go to playoffs (semi + final, single games, pressure x1.08). Event decision before game 6: `decide(0, 'sz'+n, ...)`, mod lasts 3 games.
- Acts: `season` (table), `szgo` (play next), `sznew` (new season). End screen: `[data-act="season"].btn` «К ТАБЛИЦЕ».
- Snapshot / restore around each game so the story state is unchanged (see 7.11). Check: `seasoncheck.js`.

### Replay
- Home door has `data-replay` when nothing is next; match list nodes with `node--done` restart a match. `once` matches replay only with `S.allm`.
- Final screen ghost `[data-act="go"]` «ПЕРЕИГРАТЬ». `S.res` keeps the first result, `S.stars` the max. Post decisions and mirror do not repeat (`S.pxp`, `S.pxm`), pre decisions do not repeat (`S.pre`).

### Tester sets (check:2510-2523)
`TSETS`: new (1-3), mid (7-9), fin (19-20). `[data-act="tset6"][data-s]` -> confirm `tset6y`; stored in `S.tset`; question screen `tset6a` once `done[to]`; `tset6pe` -> `pathEndNew`. No tester set covers paths 2/3: use the crafted state or any6go.
