# 2б. Приложение: все переменные сохранения и где они пишутся и читаются

Собрано `razbor.js`: каждое обращение к `S.имя` (и `S.p2.*`, `S.p3.*`, `S.ded.*`, `S.tips.*`, `S.ft.*`, `S.lp.*`, `S.last.*`, `S.ag.*`) в собранном коде. Объяснение главных переменных в `02-peremennye.md`. «Запись» это присваивание, `++` или `delete`; изменение элемента вложенного объекта (например `S.done[5] = true`) считается записью в `S.done`.

Всего имён: **233**.

### `S.ag`

- Пишется (1): extras-next.js:31 (aggAfter)
- Как: `S.ag = S.ag \|\| {}`
- Читается (6): scenes-next.js:421, scenes-next.js:461 (homeLines), extras-next.js:21 (crowdNick), extras-next.js:31 (aggAfter), extras-next.js:96 (leagueTable), fx2-next.js:95 (filmCards)

### `S.ag.buzz`

- Пишется (0): нигде, только читается
- Читается (1): scenes-next.js:421

### `S.ag.fights`

- Пишется (0): нигде, только читается
- Читается (1): scenes-next.js:461 (homeLines)

### `S.ag.goals`

- Пишется (0): нигде, только читается
- Читается (2): extras-next.js:96 (leagueTable), fx2-next.js:95 (filmCards)

### `S.air`

- Пишется (3): air-next.js:133 (airDone)
- Как: `S.air = S.air \|\| { n: 0, w: 0 }`; `S.air.n++`; `S.air.w++`
- Читается (1): air-next.js:133 (airDone)

### `S.allm`

- Пишется (0): нигде, только читается
- Читается (6): сборка:158 (matchList), base.html:176* (matchList), extras-next.js:182 (ok), season-next.js:24 (szOpen), ded-next.js:192 (dedOpen), сборка:5857

### `S.any`

- Пишется (3): fx6-next.js:163 (tsetGo), fx6-next.js:165 (tsetGo), fx6-next.js:192 (anyGo)
- Как: `S.any = 1`
- Читается (3): fx6-next.js:177 (numNeed), char-next.js:41 (chrScreen), char-next.js:53 (chrCard)

### `S.askRole`

- Пишется (2): сборка:5790 (runMatch), base.html:511*
- Как: `S.askRole = true`; `S.askRole = false`
- Читается (2): сборка:6660 (between), base.html:511*

### `S.bg`

- Пишется (1): fx2-next.js:31 (fx2Fin)
- Как: `S.bg = { q: q, id: m.id, label: g.best.label, top: g.best.top, score: g.best.score, per: g.best.per, wh: g.be…`
- Читается (7): fx2-next.js:31 (fx2Fin), fx2-next.js:93 (filmCards), fx2-next.js:103 (filmScreen)

### `S.calmN`

- Пишется (1): fx3-next.js:52 (calmEnd)
- Как: `S.calmN = (S.calmN \|\| 0) + 1`
- Читается (3): fx3-next.js:41 (calmStart), fx3-next.js:52 (calmEnd), fx3-next.js:93 (fx3Hold)

### `S.celSeen`

- Пишется (2): fx4-next.js:206 (celWin)
- Как: `S.celSeen = S.celSeen \|\| {}`; `S.celSeen[k] = 1`
- Читается (3): fx4-next.js:203 (celWin), fx4-next.js:206 (celWin)

### `S.cele`

- Пишется (3): engine-next.js:69* (pzSet), engine-next.js:729 (celeAsk), сборка:7389
- Как: `S.cele = v`; `S.cele = q[0]`; `S.cele = CELE[(ci + 1) % CELE.length][0]`
- Читается (5): fx4-next.js:204 (celWin), fx6-next.js:153 (tsetMark), fx6-next.js:161 (tsetGo), engine-next.js:60* (pzCeles), engine-next.js:727 (celeKind)

### `S.celeAsk`

- Пишется (2): engine-next.js:69* (pzSet), engine-next.js:570 (update)
- Как: `S.celeAsk = 1`
- Читается (3): fx4-next.js:204 (celWin), engine-next.js:60* (pzCeles), engine-next.js:570 (update)

### `S.chal`

- Пишется (2): daily-next.js:445 (dailyEnd)
- Как: `S.chal = S.chal \|\| { w: 0, l: 0, d: 0 }`; `S.chal[res > 0 ? 'w' : res < 0 ? 'l' : 'd']++`
- Читается (1): daily-next.js:445 (dailyEnd)

### `S.chr`

- Пишется (2): char-next.js:14 (chrAdd)
- Как: `S.chr = S.chr \|\| { c: 0, m: 0, b: 0 }`; `S.chr[k] += 1 / ks.length`
- Читается (3): char-next.js:11 (chrNow), char-next.js:14 (chrAdd), char-next.js:34 (chrScreen)

### `S.chrK`

- Пишется (1): char-next.js:17 (chrAdd)
- Как: `S.chrK = now`
- Читается (3): char-next.js:11 (chrNow)

### `S.chrNew`

- Пишется (3): char-next.js:20 (chrAdd), char-next.js:34 (chrScreen), char-next.js:50 (chrCard)
- Как: `S.chrNew = 1`; `S.chrNew = 0`
- Читается (2): char-next.js:31 (chrChip), char-next.js:34 (chrScreen)

### `S.chrSeen`

- Пишется (2): char-next.js:34 (chrScreen), char-next.js:50 (chrCard)
- Как: `S.chrSeen = 1`
- Читается (1): char-next.js:20 (chrAdd)

### `S.chrWas`

- Пишется (4): char-next.js:20 (chrAdd), char-next.js:34 (chrScreen), char-next.js:50 (chrCard)
- Как: `S.chrWas = was`; `delete S.chrWas`
- Читается (4): char-next.js:34 (chrScreen)

### `S.coldRow`

- Пишется (1): fx3-next.js:289 (fx3Fin)
- Как: `S.coldRow = r.hot === 0 ? (S.coldRow \|\| 0) + 1 : 0`
- Читается (3): fx3-next.js:289 (fx3Fin), yard-next.js:54 (ydCalm)

### `S.core`

- Пишется (11): сборка:273 (decide), base.html:200* (chose), base.html:200* (icePick), fx6-next.js:165 (tsetGo), fx6-next.js:193 (anyGo), daily-next.js:310 (dnMatchGo), engine-next.js:477 (deed), engine-next.js:514 (useCore), сборка:7024 (finish), engine-next.js:1320* (simRun), base.html:515*
- Как: `S.core = true`; `S.core = core`; `S.core = false`; `S.core = g.core`
- Читается (3): сборка:5799 (brief), engine-next.js:23* (startMatch)

### `S.cur`

- Пишется (2): fx5-next.js:31 (fx5Pre), fx5-next.js:40 (fx5Fin)
- Как: `S.cur = M.id`; `S.cur = 0`
- Читается (1): fx5-next.js:56 (fbPick)

### `S.daily`

- Пишется (6): daily-next.js:182 (dnFinish), daily-next.js:333 (dnMatchEnd), daily-next.js:334 (dnMatchEnd)
- Как: `S.daily = S.daily \|\| {}`; `S.daily[k] = { id: pl.id \|\| 0, you: mt.you \|\| 0, riv: mt.riv \|\| 0, st: mt.st \|\| 0, hot: 0, pts: tot }`; `S.daily[d.k] = { id: m.id, you: r.you, riv: r.riv, st: n, hot: r.hot, pts: 0 }`; `delete S.daily[ks.shift()]`
- Читается (14): fx5-next.js:192 (fx5Hub), daily-next.js:182 (dnFinish), daily-next.js:333 (dnMatchEnd), net-next.js:26 (netMe), net-next.js:36 (netTabHtml), сборка:9398 (hubNew), hub-next.js:162 (hubSheets)

### `S.dayLast`

- Пишется (1): daily-next.js:181 (dnFinish)
- Как: `S.dayLast = k`
- Читается (3): daily-next.js:166 (dnRowNow), daily-next.js:181 (dnFinish)

### `S.dayRow`

- Пишется (1): daily-next.js:181 (dnFinish)
- Как: `S.dayRow = S.dayLast === k ? S.dayRow \|\| 1 : (rn.row \|\| 0) + 1`
- Читается (5): daily-next.js:167 (dnRowNow), daily-next.js:181 (dnFinish), daily-next.js:184 (dnFinish), daily-next.js:185 (dnFinish)

### `S.dec`

- Пишется (5): сборка:286 (chose), extras-next.js:113 (icePick), extras-next.js:212 (chain20)
- Как: `S.dec = S.dec \|\| {}`; `S.dec[d.mid + ':' + d.key] = o.label`; `S.dec = nc`
- Читается (20): сборка:192 (fmt), сборка:286 (chose), extras-next.js:113 (icePick), extras-next.js:212 (chain20), fx2-next.js:86 (filmCards), engine-next.js:1106 (starsScreen), paths-next.js:45 (heroNick), paths-next.js:388 (dedBook), paths-next.js:823 (d), scenes23-next.js:13 (dec), scenes23-next.js:370

### `S.decP`

- Пишется (2): сборка:69 (log)
- Как: `S.decP = S.decP \|\| {}`; `S.decP[m + ':' + d.key] = 1`
- Читается (2): сборка:69 (log)

### `S.ded`

- Пишется (2): ded-next.js:199 (dedNew), ded-next.js:332 (dedAct)
- Как: `S.ded = { b: b \|\| 0, ph: 'pro', i: 0, lv: 5, ch: [], res: [], k: null, notes: [] }`; `S.ded = null`
- Читается (18): ded-next.js:199 (dedNew), ded-next.js:207 (dedIce), ded-next.js:214, ded-next.js:223, ded-next.js:224, ded-next.js:225, ded-next.js:253 (dedScreen), ded-next.js:296 (dedNext), ded-next.js:304 (dedsPick), ded-next.js:311 (dedTag), ded-next.js:313 (dedGo), ded-next.js:324 (dedsEnd), ded-next.js:332 (dedAct), ded-next.js:337 (dedAct), ded-next.js:343, ded-next.js:356

### `S.ded.live`

- Пишется (0): нигде, только читается
- Читается (1): ded-next.js:343

### `S.ded.ph`

- Пишется (0): нигде, только читается
- Читается (1): ded-next.js:332 (dedAct)

### `S.dedHist`

- Пишется (1): ded-next.js:300 (dedNext)
- Как: `S.dedHist = S.dedHist \|\| []`
- Читается (7): extras-next.js:336 (home), ded-next.js:194 (dedDone), ded-next.js:214, ded-next.js:245 (dedHubScreen), ded-next.js:300 (dedNext), hub-next.js:138 (hubHome)

### `S.dedSc`

- Пишется (1): fx3-next.js:186 (dedEnd)
- Как: `S.dedSc = g.dedRes`
- Читается (1): fx5-next.js:156 (bookScreen)

### `S.deke`

- Пишется (2): fx4-next.js:388 (fx4Act), engine-next.js:69* (pzSet)
- Как: `S.deke = LABK`; `S.deke = v`
- Читается (2): fx4-next.js:8 (dekeCur), engine-next.js:69* (pzSet)

### `S.dekeName`

- Пишется (3): fx4-next.js:388 (fx4Act), fx4-next.js:389 (fx4Act), engine-next.js:69* (pzSet)
- Как: `S.dekeName = null`; `S.dekeName = el.getAttribute('data-n')`
- Читается (0): нигде

### `S.dekes`

- Пишется (1): fx4-next.js:32 (dekeUse)
- Как: `S.dekes = (S.dekes \|\| 0) + 1`
- Читается (1): fx4-next.js:32 (dekeUse)

### `S.di`

- Пишется (2): сборка:286 (chose)
- Как: `S.di = S.di \|\| {}`; `S.di[d.key] = i`
- Читается (25): сборка:286 (chose), scenes-next.js:433 (DI), extras-next.js:225 (story912), paths-next.js:17 (pxVouchWait), paths-next.js:397 (dedBook), paths-next.js:398 (dedBook), paths-next.js:641, paths-next.js:764, paths-next.js:786 (pxHomeFix), scenes23-next.js:291, p3-next.js:15 (p3MetN), p3-next.js:68 (p3Sum)

### `S.dkSeen`

- Пишется (2): fx4-next.js:31 (dekeUse)
- Как: `S.dkSeen = S.dkSeen \|\| {}`; `S.dkSeen[k] = 1`
- Читается (1): fx4-next.js:31 (dekeUse)

### `S.dn`

- Пишется (1): daily-next.js:144 (dnDay)
- Как: `S.dn = { k: k, sl: null, qz: null, mt: null, fin: 0 }`
- Читается (9): daily-next.js:144 (dnDay), daily-next.js:330 (dnMatchEnd), daily-next.js:342 (dnMatchQuit)

### `S.dnAll`

- Пишется (1): daily-next.js:181 (dnFinish)
- Как: `S.dnAll = (S.dnAll \|\| 0) + 1`
- Читается (2): daily-next.js:181 (dnFinish), daily-next.js:219 (dailyScreen)

### `S.dnBest`

- Пишется (1): daily-next.js:181 (dnFinish)
- Как: `S.dnBest = Math.max(S.dnBest \|\| 0, tot)`
- Читается (4): daily-next.js:181 (dnFinish), daily-next.js:219 (dailyScreen), daily-next.js:386 (dnCard)

### `S.dnGhost`

- Пишется (1): daily-next.js:247 (dnSlGo)
- Как: `S.dnGhost = r.ghost`
- Читается (1): daily-next.js:244 (dnSlGo)

### `S.dnGhostOff`

- Пишется (1): daily-next.js:488 (dailyAct)
- Как: `S.dnGhostOff = S.dnGhostOff ? 0 : 1`
- Читается (3): daily-next.js:222 (dailyScreen), daily-next.js:244 (dnSlGo), daily-next.js:488 (dailyAct)

### `S.dnH`

- Пишется (3): daily-next.js:183 (dnFinish)
- Как: `S.dnH = S.dnH \|\| {}`; `S.dnH[k] = [tot, sl.pts \|\| 0, qz.pts \|\| 0, mt.pts \|\| 0]`; `delete S.dnH[ks.shift()]`
- Читается (2): daily-next.js:183 (dnFinish)

### `S.dnRest`

- Пишется (1): daily-next.js:180 (dnFinish)
- Как: `S.dnRest = k`
- Читается (0): нигде

### `S.dnSkip`

- Пишется (1): daily-next.js:180 (dnFinish)
- Как: `S.dnSkip = n - 1`
- Читается (2): daily-next.js:166 (dnRowNow)

### `S.dnSlRec`

- Пишется (1): daily-next.js:247 (dnSlGo)
- Как: `S.dnSlRec = r.dist`
- Читается (1): daily-next.js:243 (dnSlGo)

### `S.dnVs`

- Пишется (1): daily-next.js:424 (dnVsScreen)
- Как: `S.dnVs = { k: d.k, sl: v.sl, qz: v.qz, mt: v.mt, tot: v.tot }`
- Читается (3): daily-next.js:359 (dnEndScreen)

### `S.done`

- Пишется (5): fx6-next.js:165 (tsetGo), fx6-next.js:194 (anyGo), сборка:7024 (finish), engine-next.js:1320* (simRun), paths-next.js:330 (pxSkip)
- Как: `S.done[i] = true`; `S.done[m.id] = true`; `S.done = { 1: true }`; `S.done[id] = true`
- Читается (97): base.html:167* (next), сборка:158 (matchList), сборка:162 (matchList), сборка:163 (matchList), сборка:164 (matchList), scenes-next.js:455 (homeLines), scenes-next.js:458* (homeLines), scenes-next.js:459* (homeLines), scenes-next.js:507 (roomArt), scenes-next.js:703 (hub), extras-next.js:93 (leagueTable), extras-next.js:182 (ok), extras-next.js:215 (chain20), extras-next.js:321 (home), extras-next.js:368 (scenesNew), fx2-next.js:106 (filmBtn), fx4-next.js:7 (dekeOpen), fx5-next.js:159 (bookScreen), fx5-next.js:176 (introNext), fx5-next.js:177 (introNext), fx5-next.js:192 (fx5Hub), fx5-next.js:193 (fx5Hub), fx5-next.js:195 (fx5Hub), fx5-next.js:197 (fx5Hub), fx5-next.js:206 (fx5Door) …

### `S.fast1`

- Пишется (0): нигде, только читается
- Читается (2): сборка:5790 (runMatch), engine-next.js:1121* (settingsDraw)

### `S.fb`

- Пишется (1): fx5-next.js:56 (fbPick)
- Как: `S.fb = S.fb \|\| []`
- Читается (4): fx5-next.js:56 (fbPick)

### `S.firstTop`

- Пишется (1): engine-next.js:441* (shoot)
- Как: `S.firstTop = true`
- Читается (1): engine-next.js:441* (shoot)

### `S.fix`

- Пишется (2): engine-next.js:1320* (simRun), base.html:518
- Как: `S.fix = SID(id) === 3`; `S.fix = true`
- Читается (3): сборка:5803 (brief), base.html:266* (startMatch), сборка:7059 (after)

### `S.form`

- Пишется (6): extras-next.js:222 (story912), extras-next.js:224* (story912), daily-next.js:310 (dnMatchGo), engine-next.js:1187*, engine-next.js:1188*, engine-next.js:1320* (simRun)
- Как: `S.form = Math.min(3, (S.form == null ? 1 : S.form) + 1)`; `S.form = Math.max(0, (S.form == null ? 1 : S.form) - 1)`; `S.form = 1`
- Читается (12): extras-next.js:222 (story912), extras-next.js:224* (story912), extras-next.js:269* (snap), сборка:5885 (startMatch), engine-next.js:1187*, engine-next.js:1188*

### `S.fs`

- Пишется (2): engine-next.js:745 (fightStart)
- Как: `S.fs = S.fs \|\| {}`; `S.fs[M.id] = 1`
- Читается (3): engine-next.js:465 (miss), engine-next.js:745 (fightStart)

### `S.ft`

- Пишется (5): extras-next.js:162 (skills), fx5-next.js:3 (ft), daily-next.js:250 (dnSlGo), yard-next.js:193 (yardAct)
- Как: `S.ft = S.ft \|\| {}`; `S.ft[k] = 1`
- Читается (13): extras-next.js:162 (skills), extras-next.js:333 (home), fx5-next.js:3 (ft), fx5-next.js:152 (bookScreen), fx5-next.js:172 (introNext), fx5-next.js:188 (fx5Hub), daily-next.js:207 (dailyScreen), daily-next.js:243 (dnSlGo), daily-next.js:250 (dnSlGo), yard-next.js:181 (ydHubBtn), yard-next.js:193 (yardAct), hub-next.js:105 (hubNew)

### `S.ft.dailyDay`

- Пишется (1): daily-next.js:207 (dailyScreen)
- Как: `S.ft.dailyDay = k`
- Читается (1): daily-next.js:207 (dailyScreen)

### `S.ft.dnRule`

- Пишется (1): daily-next.js:250 (dnSlGo)
- Как: `S.ft.dnRule = 1`
- Читается (1): daily-next.js:243 (dnSlGo)

### `S.ft.night`

- Пишется (1): yard-next.js:193 (yardAct)
- Как: `S.ft.night = 1`
- Читается (0): нигде

### `S.ft.sk`

- Пишется (1): extras-next.js:162 (skills)
- Как: `S.ft.sk = pts`
- Читается (2): extras-next.js:162 (skills), extras-next.js:333 (home)

### `S.ft.yard`

- Пишется (1): yard-next.js:193 (yardAct)
- Как: `S.ft.yard = 1`
- Читается (1): yard-next.js:181 (ydHubBtn)

### `S.gift`

- Пишется (6): gift-next.js:88 (giftLetter), gift-next.js:99 (giftTry), gift-next.js:104 (giftAct), gift-next.js:113, сборка:7374
- Как: `S.gift.seen = 1`; `S.gift = { on: 1, puck: 1, t: Date.now() }`; `S.gift.puck = S.gift.puck === 0 ? 1 : 0`; `S.gift = gold ? { on: 1, puck: 1, seen: 1 } : null`
- Читается (9): gift-next.js:33 (giftHas), gift-next.js:34 (giftGold), gift-next.js:87 (giftLetter), gift-next.js:102 (giftAct), gift-next.js:104 (giftAct), gift-next.js:113, сборка:7374

### `S.hab`

- Пишется (2): сборка:7024 (finish)
- Как: `S.hab = S.hab \|\| {}`; `S.hab[m.id] = [+(g.hSide / g.hN).toFixed(2), +(g.hB / g.hN).toFixed(2), Math.round(g.hY / g.hN)]`
- Читается (3): extras-next.js:58 (knowSide), fx2-next.js:62 (mirStart), сборка:7024 (finish)

### `S.horn`

- Пишется (2): fx-next.js:119 (fxAct), fx-next.js:121 (fxAct)
- Как: `S.horn = (S.horn \|\| []).concat([+el.getAttribute('data-k')]).slice(0, 4)`; `S.horn = []`
- Читается (12): fx-next.js:73 (fxGoal), fx-next.js:111 (hornScreen), fx-next.js:119 (fxAct), fx-next.js:120 (fxAct), сборка:7144 (settingsDraw)

### `S.hotL`

- Пишется (3): fx3-next.js:52 (calmEnd), сборка:7024 (finish), paths-next.js:132
- Как: `S.hotL = 0`; `S.hotL = r.you < r.riv && r.hot >= 10 ? (S.hotL \|\| 0) + 1 : 0`
- Читается (2): fx3-next.js:92 (fx3Hold), сборка:7024 (finish)

### `S.inner`

- Пишется (2): fx3-next.js:123 (innerEnd)
- Как: `S.inner = S.inner \|\| {}`; `S.inner[sid] = g.innerRes`
- Читается (3): fx3-next.js:90 (fx3Hold), fx3-next.js:123 (innerEnd)

### `S.inv`

- Пишется (4): engine-next.js:325 (invGive), engine-next.js:327 (invGive), engine-next.js:328 (invWear)
- Как: `S.inv = S.inv \|\| {}`; `S.inv[k] = { left: ITLIFE, on: false }`; `S.inv[k].left--`; `S.inv[k].on = false`
- Читается (15): scenes-next.js:509* (roomArt), extras-next.js:143 (invHtml), extras-next.js:159 (invTgl), fx5-next.js:152 (bookScreen), engine-next.js:324 (IT), engine-next.js:325 (invGive), engine-next.js:327 (invGive), engine-next.js:328 (invWear)

### `S.invNew`

- Пишется (2): extras-next.js:143 (invHtml), engine-next.js:327 (invGive)
- Как: `S.invNew = false`; `S.invNew = true`
- Читается (5): extras-next.js:330 (home), extras-next.js:352 (lockTop), hub-next.js:107 (hubNew), hub-next.js:133 (hubHome)

### `S.jd`

- Пишется (1): fx-next.js:86 (judgeEnd)
- Как: `S.jd = { c: cool ? 1 : 0, r: rg, h: Math.round(g.judge.hot) }`
- Читается (5): scenes-next.js:330, fx-next.js:86 (judgeEnd)

### `S.judge`

- Пишется (1): fx-next.js:79 (judgeCall)
- Как: `S.judge = 1`
- Читается (1): fx-next.js:72 (fxGoal)

### `S.keep`

- Пишется (3): engine-next.js:1018 (finish), сборка:7423, сборка:7424
- Как: `S.keep = null`; `S.keep = 1`
- Читается (3): extras-next.js:299* (keepNote), engine-next.js:1017 (finish), engine-next.js:1018 (finish)

### `S.keepEnd`

- Пишется (2): engine-next.js:1018 (finish)
- Как: `S.keepEnd = 0`; `S.keepEnd = 1`
- Читается (1): extras-next.js:299* (keepNote)

### `S.la`

- Пишется (1): extras-next.js:234 (lastAttack)
- Как: `S.la = 1`
- Читается (1): сборка:7052 (after)

### `S.lang`

- Пишется (6): сборка:1430 (home), fx6-next.js:160 (tsetGo), en-next.js:136 (enInit), en-next.js:138, сборка:7400
- Как: `S.lang = enAuto()`; `S.lang = lang`; `S.lang = q[1]`; `S.lang = l`
- Читается (30): сборка:809 (roomArt), сборка:1430 (home), fx-next.js:75* (fxGoal), fx6-next.js:160 (tsetGo), сборка:3814 (dayName), daily-next.js:36 (dnL), daily-next.js:244 (dnSlGo), daily-next.js:267 (dnQzGo), yard-next.js:21 (ydL), yard-next.js:90 (ydGo), yard-next.js:99 (ydGame), yard-next.js:138 (ydAlbumList), gift-next.js:13 (gfL), gift-next.js:87 (giftLetter), engine-next.js:104 (rebuildMatchDom), en-next.js:83 (tr), en-next.js:115 (enWatch), en-next.js:121 (enApply), en-next.js:125, en-next.js:126, en-next.js:136 (enInit), en-next.js:137 (enLangBtn), en-next.js:138, patch-next.py:412* (oneTxt), сборка:7400 …

### `S.last`

- Пишется (2): сборка:7105 (worldAfter), paths-next.js:205
- Как: `S.last = { id: m.id, d: d, seen: false }`; `S.last = { id: m.id, d: [], seen: true }`
- Читается (7): base.html:176* (matchList), scenes-next.js:454 (homeLines), engine-next.js:1040 (after), engine-next.js:1093 (world), paths-next.js:798, r12-next.js:115 (r12Fin), r12c-next.js:29 (r12cAfter)

### `S.last.d`

- Пишется (1): r12c-next.js:30 (r12cAfter)
- Как: `S.last.d = S.last.d \|\| []`
- Читается (4): engine-next.js:1040 (after), engine-next.js:1093 (world), paths-next.js:798, r12c-next.js:30 (r12cAfter)

### `S.last.id`

- Пишется (0): нигде, только читается
- Читается (5): base.html:176* (matchList), scenes-next.js:454 (homeLines), engine-next.js:1040 (after), r12-next.js:115 (r12Fin), r12c-next.js:29 (r12cAfter)

### `S.last.seen`

- Пишется (2): engine-next.js:1040 (after), r12-next.js:115 (r12Fin)
- Как: `S.last.seen = true`
- Читается (1): engine-next.js:1040 (after)

### `S.lefty`

- Пишется (1): fx6-next.js:160 (tsetGo)
- Как: `S.lefty = lefty`
- Читается (20): fx4-next.js:4, fx6-next.js:160 (tsetGo), show-next.js:79 (showDraw), lessons-next.js:59, yard-next.js:111 (ydGame), engine-next.js:104 (rebuildMatchDom), engine-next.js:229* (hands), engine-next.js:369 (playTap), engine-next.js:507, engine-next.js:957 (draw), engine-next.js:1057 (bind), сборка:7079 (bind), engine-next.js:1125 (settingsDraw), p3-next.js:24 (p3Btn), p3-next.js:63 (p3About), r12-next.js:77 (r12Tick), r13-next.js:17 (r13CardLines)

### `S.lf`

- Пишется (4): сборка:1423 (lifeAns), сборка:7427
- Как: `S.lf = S.lf \|\| {}`; `S.lf[id] = v`; `S.lf[+el.getAttribute('data-m')] = 'yes'`
- Читается (8): extras-next.js:309 (lifeDue), сборка:1423 (lifeAns), extras-next.js:356 (notesHtml), сборка:7427

### `S.life`

- Пишется (2): extras-next.js:350 (noteAdd), base.html:520*
- Как: `S.life[id] = true`; `S.life[m] = a === 'lifeyes' ? 'yes' : 'later'`
- Читается (6): extras-next.js:353 (noteWill), сборка:7054 (after), сборка:7060 (after), сборка:7061 (after), base.html:520*

### `S.lk`

- Пишется (1): lessons-next.js:127 (lsLocker)
- Как: `S.lk = 1`
- Читается (1): lessons-next.js:126 (lsLocker)

### `S.lm`

- Пишется (1): fx5-next.js:31 (fx5Pre)
- Как: `S.lm = M.id`
- Читается (1): fx5-next.js:56 (fbPick)

### `S.lp`

- Пишется (2): сборка:7024 (finish), paths-next.js:330 (pxSkip)
- Как: `S.lp = { id: m.id, win: (se ? se.w >= (m.seriesW \|\| m.series) : r.you > r.riv) ? 1 : 0, tr: m.record ? 1 : 0 }`; `S.lp = { id: id, win: 0 }`
- Читается (10): base.html:176* (matchList), scenes-next.js:454 (homeLines), сборка:751 (homeLines), extras-next.js:60 (extrasHtml), extras-next.js:182 (replayId), сборка:7423, paths-next.js:822 (pxTalk2), paths-next.js:865 (pxHub)

### `S.lp.id`

- Пишется (0): нигде, только читается
- Читается (6): base.html:176* (matchList), scenes-next.js:454 (homeLines), extras-next.js:60 (extrasHtml), extras-next.js:182 (replayId), сборка:7423

### `S.lp.tr`

- Пишется (0): нигде, только читается
- Читается (2): сборка:751 (homeLines), paths-next.js:865 (pxHub)

### `S.lp.win`

- Пишется (0): нигде, только читается
- Читается (3): scenes-next.js:454 (homeLines), paths-next.js:822 (pxTalk2), paths-next.js:865 (pxHub)

### `S.lrow`

- Пишется (3): сборка:7024 (finish), paths-next.js:132, paths-next.js:330 (pxSkip)
- Как: `S.lrow = r.you > r.riv ? 0 : (S.lrow \|\| 0) + 1`; `S.lrow = 0`
- Читается (3): сборка:7024 (finish), paths-next.js:128

### `S.mem1`

- Пишется (1): сборка:7024 (finish)
- Как: `S.mem1 = { w: r.you > r.riv ? 1 : r.you < r.riv ? -1 : 0, tops: r.tops \|\| 0, foc: r.shots > 0 && r.narrow / r…`
- Читается (1): scenes-next.js:216

### `S.mic`

- Пишется (5): fx3-next.js:25 (fx3Start), fx3-next.js:302 (micAsk), fx3-next.js:308 (fx3Act), fx3-next.js:309 (fx3Act)
- Как: `S.mic = false`; `S.mic = !!ok`
- Читается (6): fx3-next.js:25 (fx3Start), fx3-next.js:30 (fx3Pre), fx3-next.js:298 (fx3Result), fx3-next.js:309 (fx3Act), fx3-next.js:316 (micBtn)

### `S.mirTaught`

- Пишется (1): engine-next.js:651* (update)
- Как: `S.mirTaught = true`
- Читается (1): engine-next.js:651* (update)

### `S.mode`

- Пишется (6): daily-next.js:310 (dnMatchGo), engine-next.js:1011* (finish), engine-next.js:1017 (finish), engine-next.js:1018 (finish), сборка:7423, сборка:7424
- Как: `S.mode = null`; `S.mode = { id: nxo, k: 'hard', lv: 2 }`; `S.mode = { id: pick.of.id, k: pick.of.k, lv: pick.of.lv \|\| 1 }`
- Читается (6): engine-next.js:341 (modeOf), engine-next.js:342 (modeLv), сборка:7423

### `S.modeLvWas`

- Пишется (1): engine-next.js:1011* (finish)
- Как: `S.modeLvWas = lv0`
- Читается (6): extras-next.js:301 (modeNote0), сборка:7024 (finish), engine-next.js:1018 (finish)

### `S.modeWas`

- Пишется (1): engine-next.js:1011* (finish)
- Как: `S.modeWas = mk0`
- Читается (4): extras-next.js:301 (modeNote0), сборка:7024 (finish), engine-next.js:1018 (finish), paths-next.js:140

### `S.mr`

- Пишется (2): сборка:7024 (finish)
- Как: `S.mr = S.mr \|\| {}`; `S.mr[m.id] = { w: r.you > r.riv ? 1 : r.you < r.riv ? -1 : 0, tops: r.tops \|\| 0, foc: r.shots > 0 && r.narrow…`
- Читается (11): scenes-next.js:350, scenes-next.js:432 (MR), fx2-next.js:62 (mirStart), fx2-next.js:86 (filmCards), сборка:7024 (finish), paths-next.js:357 (pxStat), paths-next.js:789 (px32Txt)

### `S.music`

- Пишется (1): engine-next.js:57 (pzTgl)
- Как: `S.music = S.music === false`
- Читается (7): сборка:121 (musicTick), daily-next.js:243 (dnSlGo), engine-next.js:56 (pzSnd), engine-next.js:57 (pzTgl), engine-next.js:257 (musicFile), engine-next.js:1021 (finish), engine-next.js:1120* (settingsDraw)

### `S.myCode`

- Пишется (1): fx4-next.js:375 (duelDone)
- Как: `S.myCode = code`
- Читается (3): fx4-next.js:304 (friendScreen), fx5-next.js:163 (bookScreen)

### `S.name`

- Пишется (1): base.html:511*
- Как: `S.name = pick.name ? String(pick.name).slice(0, 12) : (S.name \|\| '')`
- Читается (5): сборка:1039 (text), extras-next.js:96 (leagueTable), сборка:5816 (pre1a), base.html:511*

### `S.night`

- Пишется (1): fx3-next.js:289 (fx3Fin)
- Как: `S.night = 1`
- Читается (5): fx3-next.js:289 (fx3Fin), fx5-next.js:175 (introNext), yard-next.js:54 (ydCalm), yard-next.js:193 (yardAct), hub-next.js:110 (hubNew)

### `S.nightN`

- Пишется (2): fx3-next.js:220 (nightEnd), week-next.js:56 (yardEnd)
- Как: `S.nightN = n + 1`; `S.nightN = (S.nightN \|\| 0) + 1`
- Читается (2): fx3-next.js:220 (nightEnd), week-next.js:56 (yardEnd)

### `S.nightSolo`

- Пишется (1): fx3-next.js:214 (nightGo)
- Как: `S.nightSolo = solo ? 1 : 0`
- Читается (0): нигде

### `S.nofight`

- Пишется (0): нигде, только читается
- Читается (3): lessons-next.js:81 (lsTick), engine-next.js:465 (miss), engine-next.js:1123 (settingsDraw)

### `S.note`

- Пишется (2): extras-next.js:350 (noteAdd), сборка:7422
- Как: `S.note = S.note \|\| []`
- Читается (11): extras-next.js:213 (chain20), extras-next.js:309 (lifeDue), extras-next.js:350 (noteAdd), extras-next.js:353 (noteWill), extras-next.js:355 (notesHtml), week-next.js:19 (wkLife), сборка:7422

### `S.noteNew`

- Пишется (3): extras-next.js:350 (noteAdd), extras-next.js:355 (notesHtml), сборка:7422
- Как: `S.noteNew = id`; `S.noteNew = false`; `S.noteNew = true`
- Читается (6): extras-next.js:330 (home), extras-next.js:352 (lockTop), extras-next.js:355 (notesHtml), hub-next.js:107 (hubNew), hub-next.js:133 (hubHome)

### `S.num`

- Пишется (9): fx6-next.js:165 (tsetGo), fx6-next.js:183 (numOk), fx6-next.js:193 (anyGo), ded-next.js:217, ded-next.js:224, сборка:5790 (runMatch), engine-next.js:1320* (simRun), base.html:511*
- Как: `S.num = S.num \|\| '9'`; `S.num = String(n)`; `S.num = fix`; `S.num = dedSt(S.ded).num`
- Читается (24): fx6-next.js:49* (roomArt), scenes-next.js:706 (hub), scenes-next.js:739 (hub), extras-next.js:96 (leagueTable), extras-next.js:99* (leagueTable), extras-next.js:327* (home), fx-next.js:75* (fxGoal), сборка:1583 (fxBanners), fx-next.js:162 (paperMake), fx2-next.js:108 (fx2Act), fx6-next.js:165 (tsetGo), fx6-next.js:178 (numAsk), fx6-next.js:193 (anyGo), ded-next.js:214, ded-next.js:217, ded-next.js:224, net-next.js:8 (netNick), gift-next.js:39 (giftResLine), gift-next.js:78 (giftScreen), base.html:511*, hub-next.js:123* (hubHud), pl2-next.js:54 (pl2GrowNum)

### `S.numOk`

- Пишется (1): fx6-next.js:183 (numOk)
- Как: `S.numOk = 1`
- Читается (1): fx6-next.js:177 (numNeed)

### `S.offer`

- Пишется (11): daily-next.js:310 (dnMatchGo), сборка:5787 (runMatch), сборка:7024 (finish), engine-next.js:1018 (finish), paths-next.js:128, paths-next.js:132, paths-next.js:134, paths-next.js:330 (pxSkip)
- Как: `S.offer = null`; `S.offer = { id: nxo, k: 'hard', lv: S.modeWas === 'hard' ? (S.modeLvWas >= 2 ? 3 : 2) : 1, again: S.modeLvWas…`; `S.offer = { id: nxo, k: 'easy' }`; `S.offer = of3`
- Читается (12): сборка:5787 (runMatch), engine-next.js:1018 (finish), paths-next.js:132, paths-next.js:134

### `S.one`

- Пишется (0): нигде, только читается
- Читается (11): lessons-next.js:57 (lsBtnOn), lessons-next.js:118 (lsDraw), ui3-next.js:25 (u3Zones), engine-next.js:229* (hands), сборка:6959 (draw), сборка:6960 (draw), сборка:7079 (bind), сборка:7083 (bind), сборка:7149 (settingsDraw)

### `S.oneTaught`

- Пишется (1): engine-next.js:609 (update)
- Как: `S.oneTaught = true`
- Читается (1): engine-next.js:609 (update)

### `S.p2`

- Пишется (1): paths-next.js:5 (P2)
- Как: `S.p2 = { g: 0, gift: 0, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 }`
- Читается (21): extras-next.js:269* (snap), char-next.js:218, engine-next.js:326 (invGive), paths-next.js:5 (P2), paths-next.js:28 (pxAbout), paths-next.js:74 (pxGiftRows), paths-next.js:84 (pxGloryLog), paths-next.js:93 (pxDimV), paths-next.js:102 (pxStart), paths-next.js:105 (pxStart), paths-next.js:151 (px40Fwd), paths-next.js:173 (px40End), paths-next.js:212 (pxFinFix), paths-next.js:781 (pxDownWhy), paths-next.js:866 (pxHub), paths-next.js:871 (pxHub), scenes23-next.js:11 (p2)

### `S.p2.anya`

- Пишется (5): paths-next.js:529, paths-next.js:566, paths-next.js:605, paths-next.js:623, paths-next.js:627
- Как: `P2().anya = 1`; `P2().anya++`
- Читается (4): scenes23-next.js:245, scenes23-next.js:551, paths-next.js:363 (pathEnd2)

### `S.p2.back`

- Пишется (2): paths-next.js:165 (ask), paths-next.js:166 (ask)
- Как: `P2().back = 1`; `P2().back = 0`
- Читается (6): paths-next.js:151 (px40Fwd), paths-next.js:163 (ask), paths-next.js:366 (pathEnd2), paths-next.js:394 (dedBook), scenes23-next.js:234

### `S.p2.dw`

- Пишется (1): paths-next.js:781 (pxDownWhy)
- Как: `p.dw = r`
- Читается (2): paths-next.js:781 (pxDownWhy)

### `S.p2.f26`

- Пишется (1): paths-next.js:137
- Как: `P2().f26 = G.fought ? 1 : 0`
- Читается (5): paths-next.js:543, paths-next.js:843 (pxTalk2), paths-next.js:844 (pxTalk2)

### `S.p2.g`

- Пишется (2): paths-next.js:77 (gloryAdd), paths-next.js:615
- Как: `p.g = Math.max(0, Math.min(5, p.g + v))`; `p.g = 0`
- Читается (26): extras-next.js:269* (snap), paths-next.js:28 (pxAbout), paths-next.js:83, paths-next.js:96 (gloryLine), paths-next.js:105 (pxStart), paths-next.js:799 (pxFameTxt), paths-next.js:871 (pxHub), paths-next.js:77 (gloryAdd), paths-next.js:84 (pxGloryLog), paths-next.js:339 (pxAfter), paths-next.js:343 (pxAfter), paths-next.js:345 (pxAfter), paths-next.js:391 (dedBook), paths-next.js:781 (pxDownWhy), paths-next.js:805 (pxFameRow)

### `S.p2.g40`

- Пишется (1): paths-next.js:139
- Как: `P2().g40 = Math.max(0, (G.goals \|\| 0) - (G.asst \|\| 0) - (G.px40g0 \|\| 0))`
- Читается (1): scenes23-next.js:234

### `S.p2.gift`

- Пишется (1): paths-next.js:345 (pxAfter)
- Как: `p.gift++`
- Читается (7): paths-next.js:74 (pxGiftRows), paths-next.js:345 (pxAfter), paths-next.js:346 (pxAfter), paths-next.js:347 (pxAfter)

### `S.p2.giftAt`

- Пишется (1): paths-next.js:345 (pxAfter)
- Как: `p.giftAt = id`
- Читается (1): paths-next.js:345 (pxAfter)

### `S.p2.gl`

- Пишется (4): paths-next.js:102 (pxStart), paths-next.js:655, paths-next.js:344 (pxAfter), paths-next.js:615
- Как: `S.p2.gl = 'Перед пятой игрой ты сказал раздевалке правду и вышел с ней на лёд. Потускневшая черта снова горит…`; `P2().gl = ''`; `p.gl = ''`; `p.gl = 'Золотая клюшка сломалась внизу, на первом же щелчке. Штанга протянул свою, с обмоткой ещё с «Северног…`
- Читается (5): paths-next.js:339 (pxAfter), paths-next.js:341 (pxAfter), paths-next.js:343 (pxAfter)

### `S.p2.gy`

- Пишется (1): paths-next.js:77 (gloryAdd)
- Как: `p.gy = why \|\| ''`
- Читается (1): paths-next.js:84 (pxGloryLog)

### `S.p2.gz`

- Пишется (3): paths-next.js:77 (gloryAdd), paths-next.js:84 (pxGloryLog), paths-next.js:615
- Как: `p.gz = o`; `p.gz = p.g`; `p.gz = 0`
- Читается (3): paths-next.js:77 (gloryAdd), paths-next.js:84 (pxGloryLog)

### `S.p2.kep`

- Пишется (2): paths-next.js:558, paths-next.js:559
- Как: `P2().kep = 'out'`; `P2().kep = 'tried'`
- Читается (5): paths-next.js:611, scenes23-next.js:108, scenes23-next.js:177, paths-next.js:392 (dedBook), paths-next.js:848 (pxTalk2)

### `S.p2.kepOut`

- Пишется (2): paths-next.js:558, paths-next.js:559
- Как: `P2().kepOut = 1`
- Читается (4): engine-next.js:326 (invGive), paths-next.js:347 (pxAfter), paths-next.js:866 (pxHub), paths-next.js:822 (pxTalk2)

### `S.p2.kepSaid`

- Пишется (1): paths-next.js:612
- Как: `P2().kepSaid = 1`
- Читается (2): paths-next.js:832 (pxTalk2), scenes23-next.js:242

### `S.p2.king`

- Пишется (1): paths-next.js:586
- Как: `P2().king = 1`
- Читается (8): paths-next.js:173 (px40End), scenes23-next.js:158, scenes23-next.js:509, scenes23-next.js:546, paths-next.js:393 (dedBook), scenes23-next.js:236, scenes23-next.js:237

### `S.p2.left29`

- Пишется (1): paths-next.js:566
- Как: `P2().left29 = 1`
- Читается (3): paths-next.js:622, scenes23-next.js:129, paths-next.js:849 (pxTalk2)

### `S.p2.lit39`

- Пишется (2): paths-next.js:102 (pxStart), paths-next.js:631
- Как: `S.p2.lit39 = 0`; `P2().lit39 = 1`
- Читается (1): paths-next.js:102 (pxStart)

### `S.p2.m40`

- Пишется (1): paths-next.js:158 (px40Mid)
- Как: `P2().m40 = [a, g.riv, n]`
- Читается (2): paths-next.js:212 (pxFinFix), scenes23-next.js:220

### `S.p2.met`

- Пишется (1): paths-next.js:529
- Как: `P2().met = 1`
- Читается (3): scenes23-next.js:67, scenes23-next.js:73, scenes23-next.js:79

### `S.p2.mic`

- Пишется (3): paths-next.js:582, paths-next.js:583, paths-next.js:584
- Как: `P2().mic = 0`; `P2().mic = 2`; `P2().mic = 1`
- Читается (2): scenes23-next.js:169, paths-next.js:781 (pxDownWhy)

### `S.p2.mir`

- Пишется (1): paths-next.js:124
- Как: `P2().mir[di] = 1`
- Читается (25): extras-next.js:269* (snap), paths-next.js:90 (dimL), paths-next.js:91 (litL), paths-next.js:93 (pxDimV), paths-next.js:94 (pxDim), paths-next.js:124, paths-next.js:631, paths-next.js:796 (pxMirN), scenes23-next.js:17 (litN), paths-next.js:85 (mirDim), paths-next.js:86 (mirLit), paths-next.js:97 (mirLine), paths-next.js:339 (pxAfter), paths-next.js:342 (pxAfter), paths-next.js:363 (pathEnd2), paths-next.js:804 (pxFameRow)

### `S.p2.mk`

- Пишется (1): paths-next.js:339 (pxAfter)
- Как: `p.mk = mk`
- Читается (1): paths-next.js:339 (pxAfter)

### `S.p2.mw`

- Пишется (1): paths-next.js:85 (mirDim)
- Как: `p.mw = why \|\| ''`
- Читается (2): paths-next.js:97 (mirLine)

### `S.p2.sht`

- Пишется (1): paths-next.js:594
- Как: `P2().sht = 1`
- Читается (0): нигде

### `S.p2.so`

- Пишется (1): paths-next.js:136
- Как: `P2().so = [G.so.you, G.so.riv, G.breathGoals \|\| 0]`
- Читается (3): char-next.js:218, paths-next.js:528, scenes23-next.js:66

### `S.p2.told`

- Пишется (1): paths-next.js:631
- Как: `P2().told = 1`
- Читается (3): scenes23-next.js:216, scenes23-next.js:240, scenes23-next.js:242

### `S.p2.vouch`

- Пишется (3): paths-next.js:646 (px39Vouch), paths-next.js:647 (px39Vouch), paths-next.js:648 (px39Vouch)
- Как: `P2().vouch = -1`; `P2().vouch = 0`; `P2().vouch = 2`
- Читается (6): paths-next.js:631, scenes23-next.js:497, paths-next.js:365 (pathEnd2), paths-next.js:395 (dedBook)

### `S.p3`

- Пишется (1): paths-next.js:6 (P3)
- Как: `S.p3 = { mal: 0, cap: 0 }`
- Читается (18): extras-next.js:269* (snap), extras-next.js:270 (chipsOf), paths-next.js:6 (P3), paths-next.js:9 (malLv), paths-next.js:29 (pxAbout), paths-next.js:108 (pxStart), paths-next.js:112 (pxStart), scenes23-next.js:328, scenes23-next.js:403, scenes23-next.js:423, scenes23-next.js:564, scenes23-next.js:570, p3-next.js:12 (p3Grow), p3-next.js:15 (p3MetN), p3-next.js:68 (p3Sum), p3-next.js:156

### `S.p3.blkTip`

- Пишется (1): r12-next.js:123 (r12About)
- Как: `q.blkTip = 1`
- Читается (1): r12-next.js:123 (r12About)

### `S.p3.cap`

- Пишется (1): paths-next.js:704
- Как: `P3().cap = 1`
- Читается (5): paths-next.js:715, paths-next.js:717, paths-next.js:764, paths-next.js:382 (pathEnd3)

### `S.p3.cover`

- Пишется (3): paths-next.js:732, paths-next.js:733, paths-next.js:734
- Как: `P3().cover = 2`; `P3().cover = 1`; `P3().cover = 0`
- Читается (2): paths-next.js:112 (pxStart), scenes23-next.js:403

### `S.p3.feed`

- Пишется (2): p3-next.js:35 (p3Meteor), p3-next.js:46 (p3GoalSay)
- Как: `p.feed = Math.max(0, (p.feed \|\| 0) - 2)`; `q.feed = (q.feed \|\| 0) + 1`
- Читается (5): p3-next.js:12 (p3Grow), p3-next.js:34 (p3Meteor), p3-next.js:35 (p3Meteor), p3-next.js:46 (p3GoalSay), p3-next.js:49 (p3GoalSay)

### `S.p3.fin`

- Пишется (1): p3-next.js:112 (laGoal)
- Как: `P3().fin = q.self ? 'self' : 'pass'`
- Читается (2): scenes23-next.js:564, scenes23-next.js:570

### `S.p3.m43`

- Пишется (3): extras-next.js:270 (chipsOf), paths-next.js:673, paths-next.js:11 (m43L)
- Как: `S.p3.m43 = 0`; `P3().m43 = 1`; `q.m43 = 0`
- Читается (3): extras-next.js:270 (chipsOf), paths-next.js:9 (malLv), paths-next.js:11 (m43L)

### `S.p3.mal`

- Пишется (12): paths-next.js:679, paths-next.js:715, paths-next.js:725, paths-next.js:727, paths-next.js:732, paths-next.js:734, paths-next.js:742, paths-next.js:749, paths-next.js:756, paths-next.js:758, paths-next.js:766, paths-next.js:11 (m43L)
- Как: `P3().mal++`; `P3().mal = Math.max(0, (P3().mal \|\| 0) - 1)`; `q.mal++`
- Читается (5): extras-next.js:269* (snap), paths-next.js:727, paths-next.js:734, paths-next.js:9 (malLv)

### `S.p3.met`

- Пишется (0): нигде, только читается
- Читается (1): p3-next.js:15 (p3MetN)

### `S.p3.metN`

- Пишется (1): p3-next.js:35 (p3Meteor)
- Как: `p.metN = p3MetN() + 1`
- Читается (3): p3-next.js:15 (p3MetN), p3-next.js:40 (p3Meteor)

### `S.p3.metTip`

- Пишется (1): r12-next.js:122 (r12About)
- Как: `q.metTip = 1`
- Читается (1): r12-next.js:122 (r12About)

### `S.p3.mhTip`

- Пишется (1): r12-next.js:125 (r12About)
- Как: `q.mhTip = 1`
- Читается (1): r12-next.js:125 (r12About)

### `S.p3.mvA`

- Пишется (1): r12-next.js:124 (r12About)
- Как: `q.mvA = lv`
- Читается (1): r12-next.js:124 (r12About)

### `S.p3.mvL`

- Пишется (1): paths-next.js:108 (pxStart)
- Как: `S.p3.mvL = malLv()`
- Читается (1): paths-next.js:29 (pxAbout)

### `S.p3.own`

- Пишется (3): paths-next.js:749, paths-next.js:750, paths-next.js:751
- Как: `P3().own = 0`; `P3().own = 1`; `P3().own = 2`
- Читается (1): scenes23-next.js:423

### `S.p3.po`

- Пишется (3): paths-next.js:742, paths-next.js:743, paths-next.js:744
- Как: `P3().po = 2`; `P3().po = 1`; `P3().po = 0`
- Читается (1): paths-next.js:112 (pxStart)

### `S.p3.post`

- Пишется (3): paths-next.js:686, paths-next.js:687, paths-next.js:688
- Как: `P3().post = 0`; `P3().post = 1`; `P3().post = 2`
- Читается (2): p3-next.js:68 (p3Sum)

### `S.p3.stood`

- Пишется (1): paths-next.js:715
- Как: `P3().stood = 1`
- Читается (2): paths-next.js:382 (pathEnd3), paths-next.js:399 (dedBook)

### `S.p3.tell`

- Пишется (3): paths-next.js:661, paths-next.js:662, paths-next.js:663
- Как: `P3().tell = 0`; `P3().tell = 1`; `P3().tell = 2`
- Читается (1): scenes23-next.js:328

### `S.paper`

- Пишется (2): fx-next.js:162 (paperMake), patch-next.py:495 (uiPlanQuiet)
- Как: `S.paper = { id: m.id, h: h, sub: sub, ph: ph, sc: r.you + ' : ' + r.riv, t: tm + ' · ' + rv, s: '№ ' + (S.num…`; `S.paper.h = S.paper.h.replace(/УСТУПИЛ: .*$/, 'УСТУПИЛ, НО БИЛСЯ ДО СИРЕНЫ')`
- Читается (17): fx-next.js:122 (fxAct), fx-next.js:131 (fxResult), fx-next.js:212 (paperImg), fx-next.js:233 (paperScreen), fx-next.js:234 (paperScreen), fx-next.js:236 (paperScreen), fx-next.js:238 (paperBtn), fx5-next.js:158 (bookScreen), ded-next.js:216, patch-next.py:495 (uiPlanQuiet)

### `S.path1`

- Пишется (3): extras-next.js:215 (chain20), extras-next.js:240 (pathEndNew), engine-next.js:1263 (pathEnd)
- Как: `S.path1 = null`; `S.path1 = { o: 'ПУТЬ ПРОЙДЕН', sc: st }`; `S.path1 = { o: o[0], sc: Math.round(sc) }`
- Читается (3): extras-next.js:215 (chain20), fx6-next.js:174 (tsetAns), engine-next.js:1045* (after)

### `S.path2`

- Пишется (1): paths-next.js:364 (pathEnd2)
- Как: `S.path2 = { cup: false, lit: lit }`
- Читается (1): paths-next.js:352 (pxEnd)

### `S.path3`

- Пишется (1): paths-next.js:376 (pathEnd3)
- Как: `S.path3 = { cup: true, mal: ml }`
- Читается (2): ded-next.js:192 (dedOpen), paths-next.js:353 (pxEnd)

### `S.pd`

- Пишется (2): fx4-next.js:291 (pdSave), fx4-next.js:391 (fx4Act)
- Как: `S.pd = PD.pts.map(function (p) { return [p[0] - 20, Math.round(150 + p[1] * 0.875) - 20]; })`; `S.pd = null`
- Читается (9): fx4-next.js:216 (fx4Post), fx4-next.js:217 (fx4Post), fx4-next.js:252 (labScreen), fx4-next.js:291 (pdSave), fx5-next.js:162 (bookScreen), сборка:5912 (pzRows)

### `S.pdName`

- Пишется (1): fx4-next.js:291 (pdSave)
- Как: `S.pdName = PD.name`
- Читается (6): fx4-next.js:225 (fx4Draw), fx4-next.js:239 (fx4Result), fx4-next.js:252 (labScreen), fx4-next.js:280 (pdScreen), fx5-next.js:162 (bookScreen), сборка:5912 (pzRows)

### `S.pre`

- Пишется (8): daily-next.js:310 (dnMatchGo), ded-next.js:314 (dedGo), engine-next.js:1172 (preSet), engine-next.js:1320* (simRun), paths-next.js:786 (pxHomeFix)
- Как: `S.pre = {}`; `S.pre[id] = { dn: 1 }`; `S.pre = S.pre \|\| {}`; `S.pre[id] = 1`
- Читается (23): extras-next.js:269* (snap), ded-next.js:314 (dedGo), engine-next.js:33 (startMatch), engine-next.js:39 (startMatch), engine-next.js:43 (kick), engine-next.js:46 (startMatch), engine-next.js:1172 (preSet), engine-next.js:1225*, paths-next.js:311, paths-next.js:786 (pxHomeFix)

### `S.pt`

- Пишется (1): fx5-next.js:27 (fx5Pre)
- Как: `S.pt = (S.pt \|\| 0) + Math.min(dt \|\| 0, 0.1)`
- Читается (1): fx5-next.js:27 (fx5Pre)

### `S.pvk`

- Пишется (1): lessons-next.js:63 (lsFight)
- Как: `S.pvk = { id: M.id, r: kind !== 'walk' ? 'fought' : G.provHeld ? 'held' : 'none' }`
- Читается (3): lessons-next.js:33 (lsWhy)

### `S.pxf`

- Пишется (2): paths-next.js:128
- Как: `S.pxf = S.pxf \|\| {}`; `S.pxf[m] = (S.pxf[m] \|\| 0) + 1`
- Читается (8): paths-next.js:128, paths-next.js:319 (pxRetry), paths-next.js:329 (pxSkip), paths-next.js:330 (pxSkip)

### `S.pxh`

- Пишется (1): paths-next.js:890 (pxHub)
- Как: `S.pxh = [nx, L[k0][1]]`
- Читается (1): paths-next.js:889 (pxHub)

### `S.pxl`

- Пишется (2): paths-next.js:235 (pxLost)
- Как: `S.pxl = S.pxl \|\| {}`; `S.pxl[id] = 1`
- Читается (4): paths-next.js:131, paths-next.js:235 (pxLost)

### `S.pxm`

- Пишется (2): paths-next.js:336 (pxAfter), paths-next.js:337 (pxAfter)
- Как: `S.pxm = S.pxm \|\| {}`; `S.pxm[id] = 1`
- Читается (2): paths-next.js:336 (pxAfter), paths-next.js:337 (pxAfter)

### `S.pxp`

- Пишется (2): paths-next.js:333 (pxPost)
- Как: `S.pxp = S.pxp \|\| {}`; `S.pxp[id] = 1`
- Читается (2): paths-next.js:333 (pxPost)

### `S.pxs`

- Пишется (2): paths-next.js:330 (pxSkip)
- Как: `S.pxs = S.pxs \|\| {}`; `S.pxs[id] = 1`
- Читается (8): paths-next.js:289 (pxWon), paths-next.js:330 (pxSkip), paths-next.js:357 (pxStat), paths-next.js:363 (pathEnd2), paths-next.js:376 (pathEnd3), scenes23-next.js:16 (skip)

### `S.pxt`

- Пишется (1): paths-next.js:861 (pxTalkAt)
- Как: `S.pxt = [key, i]`
- Читается (1): paths-next.js:860 (pxTalkAt)

### `S.pxw`

- Пишется (2): paths-next.js:290 (pxWon)
- Как: `S.pxw = S.pxw \|\| {}`; `S.pxw[id] = 1`
- Читается (2): paths-next.js:290 (pxWon)

### `S.rec`

- Пишется (3): extras-next.js:179 (skUp), engine-next.js:310 (skAfter), сборка:7439
- Как: `S.rec.used = true`; `S.rec = pick ? { k: pick[0], why: pick[1], used: false } : null`; `S.rec = null`
- Читается (9): extras-next.js:162 (skills), extras-next.js:179 (skUp), сборка:7439

### `S.rep`

- Пишется (4): daily-next.js:310 (dnMatchGo), engine-next.js:1011* (finish), engine-next.js:1071 (worldAfter), engine-next.js:1320* (simRun)
- Как: `S.rep = 0`; `S.rep = Math.min(3, (S.rep \|\| 0) + 1)`
- Читается (18): scenes-next.js:460 (homeLines), extras-next.js:269* (snap), extras-next.js:327* (home), fx-next.js:91 (arenaFill), сборка:5885 (startMatch), engine-next.js:325 (invGive), engine-next.js:1011* (finish), engine-next.js:1071 (worldAfter), сборка:7111 (worldLines), engine-next.js:1096 (world), engine-next.js:1258 (pathEnd), engine-next.js:1266 (pathEnd), paths-next.js:83, hub-next.js:129 (hubHome)

### `S.res`

- Пишется (9): fx6-next.js:165 (tsetGo), fx6-next.js:194 (anyGo), сборка:7024 (finish), paths-next.js:131, paths-next.js:330 (pxSkip)
- Как: `S.res = S.res \|\| {}`; `S.res[i] = 1`; `S.res[m.id] = (se ? se.w >= (m.seriesW \|\| m.series) : r.you > r.riv) ? 1 : 0`; `S.res[m] = 1`
- Читается (51): scenes-next.js:350, scenes-next.js:454 (homeLines), extras-next.js:93 (leagueTable), extras-next.js:239 (pathEndNew), fx2-next.js:88 (filmCards), fx5-next.js:152 (bookScreen), fx5-next.js:161 (bookScreen), fx6-next.js:165 (tsetGo), fx6-next.js:194 (anyGo), char-next.js:185, char-next.js:218, сборка:7024 (finish), engine-next.js:1231*, engine-next.js:1257 (pathEnd), engine-next.js:1258 (pathEnd), paths-next.js:27 (pxAbout), paths-next.js:131, paths-next.js:235 (pxLost), paths-next.js:237 (pxLostN), paths-next.js:289 (pxWon), paths-next.js:330 (pxSkip), paths-next.js:357 (pxStat), paths-next.js:528, paths-next.js:822 (pxTalk2), scenes23-next.js:14 (lost) …

### `S.reset`

- Пишется (2): engine-next.js:1320* (simRun), base.html:520*
- Как: `S.reset = { g: 'x', w: 'Здесь' }`; `S.reset = { g: pick.gest, w: pick.word }`
- Читается (20): scenes-next.js:249, scenes-next.js:259, extras-next.js:304 (lifeTry), extras-next.js:356 (notesHtml), show2-next.js:28, show2-next.js:128 (stripDraw), engine-next.js:505 (useWord), engine-next.js:980* (draw)

### `S.ritual`

- Пишется (2): daily-next.js:310 (dnMatchGo), engine-next.js:1205* (opt)
- Как: `S.ritual = false`; `S.ritual = label`
- Читается (3): сборка:5801 (brief), сборка:5884 (startMatch)

### `S.role`

- Пишется (9): fx6-next.js:165 (tsetGo), fx6-next.js:193 (anyGo), сборка:5790 (runMatch), engine-next.js:1320* (simRun), base.html:511*, paths-next.js:100 (pxStart), paths-next.js:125, paths-next.js:153 (px40Role), paths-next.js:785 (pxRoleBack)
- Как: `S.role = 'F'`; `S.role = pick.role`; `S.role = S.roleTmp`; `S.role = 'D'`
- Читается (33): extras-next.js:72 (extrasRun), extras-next.js:321 (home), extras-next.js:327* (home), fx2-next.js:80 (fx2Draw), fx6-next.js:149 (tsetMark2), fx6-next.js:165 (tsetGo), fx6-next.js:177 (numNeed), fx6-next.js:178 (numAsk), fx6-next.js:193 (anyGo), net-next.js:8 (netNick), ui3-next.js:35 (u4IsD), сборка:5790 (runMatch), сборка:5792 (runMatch), engine-next.js:425 (topW), engine-next.js:434 (spreadA), engine-next.js:439 (shoot), engine-next.js:576 (update), base.html:372* (update), сборка:6800 (fightDraw), engine-next.js:942 (draw), base.html:511*, paths-next.js:153 (px40Role), paths-next.js:160 (go), paths-next.js:163 (ask), paths-next.js:173 (px40End) …

### `S.roleTmp`

- Пишется (4): paths-next.js:100 (pxStart), paths-next.js:125, paths-next.js:153 (px40Role), paths-next.js:785 (pxRoleBack)
- Как: `S.roleTmp = null`; `S.roleTmp = 'F'`
- Читается (7): paths-next.js:100 (pxStart), paths-next.js:125, paths-next.js:785 (pxRoleBack), scenes23-next.js:220

### `S.room`

- Пишется (30): extras-next.js:226 (story912), extras-next.js:235 (lastAttack), extras-next.js:261 (story58), extras-next.js:263 (story58), lessons-next.js:131 (lsLockerPick), daily-next.js:310 (dnMatchGo), engine-next.js:75 (benchFirst), engine-next.js:77* (benchFirst), engine-next.js:675 (between), engine-next.js:760 (fightEnd), engine-next.js:1195, engine-next.js:1196, engine-next.js:1220, engine-next.js:1221, engine-next.js:1320* (simRun), paths-next.js:583, paths-next.js:594, paths-next.js:595, paths-next.js:631, paths-next.js:633, paths-next.js:686, paths-next.js:704, paths-next.js:715, paths-next.js:717, paths-next.js:727 …
- Как: `S.room = Math.min(3, (S.room \|\| 0) + 1)`; `S.room = Math.max(0, (S.room \|\| 0) - 1)`; `S.room = 1`; `S.room = Math.max(0, S.room - 1)`
- Читается (42): scenes-next.js:459* (homeLines), extras-next.js:226 (story912), extras-next.js:235 (lastAttack), extras-next.js:261 (story58), extras-next.js:263 (story58), extras-next.js:269* (snap), extras-next.js:327* (home), lessons-next.js:131 (lsLockerPick), сборка:5885 (startMatch), engine-next.js:75 (benchFirst), engine-next.js:77* (benchFirst), engine-next.js:79 (benchFirst), engine-next.js:325 (invGive), engine-next.js:675 (between), engine-next.js:760 (fightEnd), engine-next.js:1088* (worldLines), engine-next.js:1096 (world), engine-next.js:1195, engine-next.js:1196, engine-next.js:1220, engine-next.js:1221, paths-next.js:83, paths-next.js:583, paths-next.js:594, paths-next.js:595 …

### `S.s4`

- Пишется (2): engine-next.js:1011* (finish)
- Как: `S.s4 = S.s4 \|\| {}`; `S.s4[m.id] = 1`
- Читается (9): scenes-next.js:377, extras-next.js:301 (modeNote0), engine-next.js:282 (skEarned), engine-next.js:1011* (finish), paths-next.js:140

### `S.sc`

- Пишется (9): scenes-next.js:804 (scnEnd), extras-next.js:211 (chain20), fx6-next.js:166 (tsetGo), fx6-next.js:196 (anyGo), сборка:5786 (runMatch)
- Как: `S.sc = S.sc \|\| {}`; `S.sc[SC.key] = 1`; `S.sc = ns`; `S.sc[sk] = 1`
- Читается (19): scenes-next.js:748 (scnWant), scenes-next.js:804 (scnEnd), extras-next.js:211 (chain20), extras-next.js:247 (storyHtml), extras-next.js:368 (scenesNew), fx6-next.js:166 (tsetGo), fx6-next.js:196 (anyGo), char-next.js:37 (chrScreen), ded-next.js:227, ded-next.js:228, сборка:5786 (runMatch), paths-next.js:297 (pxYears)

### `S.scr`

- Пишется (3): fx5-next.js:31 (fx5Pre), fx5-next.js:57 (fbPick), fx5-next.js:120 (testScreen)
- Как: `S.scr = scr5()`
- Читается (0): нигде

### `S.ser`

- Пишется (5): engine-next.js:34 (startMatch), engine-next.js:1014* (finish), paths-next.js:330 (pxSkip)
- Как: `S.ser = S.ser \|\| {}`; `S.ser[id] = { w: (M.seriesStart \|\| [0, 0])[0], l: (M.seriesStart \|\| [0, 0])[1], g: 0 }`; `S.ser[m.id] = se`; `S.ser[id].over = true`
- Читается (25): engine-next.js:34 (startMatch), engine-next.js:1014* (finish), engine-next.js:1037 (skHint), engine-next.js:1091* (worldBrief), paths-next.js:35 (pxSerNow), paths-next.js:131, paths-next.js:210 (pxFinFix), paths-next.js:289 (pxWon), paths-next.js:319 (pxRetry), paths-next.js:330 (pxSkip), paths-next.js:831 (pxTalk2)

### `S.short`

- Пишется (0): нигде, только читается
- Читается (3): ui3-next.js:37 (u4Zone), engine-next.js:8 (WH), engine-next.js:1124 (settingsDraw)

### `S.sk`

- Пишется (5): extras-next.js:176 (skUp), engine-next.js:291 (skHurt), engine-next.js:294 (skMigrate), engine-next.js:297 (skMigrate)
- Как: `S.sk = S.sk \|\| {}`; `S.sk[k] = lv + 1`; `S.sk[k] -= n`; `S.sk = {}`
- Читается (30): extras-next.js:162 (skills), extras-next.js:171 (skills), extras-next.js:176 (skUp), extras-next.js:177 (skUp), extras-next.js:178 (skUp), extras-next.js:180 (skUp), engine-next.js:279 (SK), engine-next.js:287 (skSpent), engine-next.js:288 (skFixCost), engine-next.js:290 (skHurt), engine-next.js:291 (skHurt), engine-next.js:292 (skHurt), engine-next.js:294 (skMigrate), engine-next.js:297 (skMigrate), engine-next.js:298 (skSpentOld), engine-next.js:310 (skAfter), r12-next.js:11 (r12Share)

### `S.skBack`

- Пишется (2): extras-next.js:162 (skills), engine-next.js:294 (skMigrate)
- Как: `S.skBack = false`; `S.skBack = true`
- Читается (1): extras-next.js:162 (skills)

### `S.skD`

- Пишется (4): extras-next.js:177 (skUp), engine-next.js:291 (skHurt)
- Как: `S.skD[k].n--`; `delete S.skD[k]`; `S.skD = S.skD \|\| {}`; `S.skD[k] = { n: skDmg(k) + n, why: why }`
- Читается (8): extras-next.js:172* (skills), extras-next.js:177 (skUp), engine-next.js:285 (skDmg), engine-next.js:286 (skDmgAll), engine-next.js:287 (skSpent), engine-next.js:291 (skHurt)

### `S.skDec`

- Пишется (1): сборка:69 (log)
- Как: `S.skDec = (S.skDec \|\| 0) + 1`
- Читается (2): сборка:69 (log), engine-next.js:282 (skEarned)

### `S.skFix`

- Пишется (1): extras-next.js:177 (skUp)
- Как: `S.skFix = (S.skFix \|\| 0) + c`
- Читается (2): extras-next.js:177 (skUp), engine-next.js:287 (skSpent)

### `S.skG2`

- Пишется (1): engine-next.js:296 (skMigrate)
- Как: `S.skG2 = 1`
- Читается (1): engine-next.js:296 (skMigrate)

### `S.skG3`

- Пишется (1): engine-next.js:297 (skMigrate)
- Как: `S.skG3 = 1`
- Читается (1): engine-next.js:297 (skMigrate)

### `S.skNews`

- Пишется (4): extras-next.js:166 (skills), engine-next.js:291 (skHurt), engine-next.js:296 (skMigrate), engine-next.js:297 (skMigrate)
- Как: `S.skNews = ''`; `S.skNews = 'hurt'`; `S.skNews = 'grow'`; `S.skNews = 'vet'`
- Читается (3): extras-next.js:162 (skills), extras-next.js:333 (home), hub-next.js:106 (hubNew)

### `S.skOnce`

- Пишется (2): engine-next.js:290 (skHurt), engine-next.js:291 (skHurt)
- Как: `S.skOnce = S.skOnce \|\| {}`; `S.skOnce[key] = 1`
- Читается (3): engine-next.js:290 (skHurt), r12c-next.js:36 (r12cAfter)

### `S.skRec`

- Пишется (0): нигде, только читается
- Читается (1): engine-next.js:282 (skEarned)

### `S.skV`

- Пишется (1): engine-next.js:294 (skMigrate)
- Как: `S.skV = 2`
- Читается (1): engine-next.js:294 (skMigrate)

### `S.skVetN`

- Пишется (1): engine-next.js:297 (skMigrate)
- Как: `S.skVetN = n`
- Читается (2): extras-next.js:165 (skills)

### `S.sound`

- Пишется (4): fx6-next.js:160 (tsetGo), engine-next.js:57 (pzTgl), engine-next.js:1320* (simRun), base.html:501
- Как: `S.sound = snd`; `S.sound = !S.sound`; `S.sound = false`
- Читается (26): base.html:114 (beep), base.html:122 (noise), base.html:136 (buzz), сборка:121 (musicTick), сборка:132 (hud), fx-next.js:25 (zoneK), fx-next.js:73 (fxGoal), fx-next.js:74 (fxGoal), fx6-next.js:160 (tsetGo), daily-next.js:243 (dnSlGo), daily-next.js:267 (dnQzGo), yard-next.js:56 (ydSound), engine-next.js:56 (pzSnd), engine-next.js:57 (pzTgl), engine-next.js:244, engine-next.js:249, engine-next.js:257 (musicFile), engine-next.js:1021 (finish), engine-next.js:1120* (settingsDraw), base.html:501, сборка:7400, r13-next.js:46 (r13SndWake), hub-next.js:124 (hubHud)

### `S.st3`

- Пишется (2): engine-next.js:1012 (finish)
- Как: `S.st3 = S.st3 \|\| {}`; `S.st3[m.id] = [o3[0] \|\| (s1 ? 1 : 0), o3[1] \|\| (s2 ? 1 : 0), o3[2] \|\| (s3 ? 1 : 0)]`
- Читается (8): engine-next.js:1012 (finish), engine-next.js:1106 (starsScreen), paths-next.js:558, paths-next.js:851 (pxTalk2)

### `S.stars`

- Пишется (1): сборка:7024 (finish)
- Как: `S.stars[m.id] = Math.max(S.stars[m.id] \|\| 0, n)`
- Читается (12): сборка:164 (matchList), extras-next.js:239 (pathEndNew), fx2-next.js:88 (filmCards), engine-next.js:282 (skEarned), сборка:7024 (finish), engine-next.js:1106 (starsScreen), engine-next.js:1257 (pathEnd), paths-next.js:357 (pxStat)

### `S.sz`

- Пишется (3): season-next.js:30 (szNew), season-next.js:53 (szEvent), season-next.js:97 (seasonAct)
- Как: `S.sz = { n: n, lg: lg, i: 0, me: { p: 0, g: 0 }, teams: teams, ord: ord, ids: ids, st: 0, ev: 0, mod: null, p…`; `S.sz.mod = { left: 3, k: o[3], t: o[4] }`; `S.sz = null`
- Читается (11): season-next.js:10 (szMe), season-next.js:30 (szNew), season-next.js:42* (seasonScreen), season-next.js:53 (szEvent), season-next.js:56 (szGo), season-next.js:59 (szStart), season-next.js:71 (seasonEnd), season-next.js:100

### `S.szCups`

- Пишется (1): season-next.js:91 (szFinish)
- Как: `S.szCups = (S.szCups \|\| 0) + 1`
- Читается (1): season-next.js:91 (szFinish)

### `S.szHist`

- Пишется (1): season-next.js:90 (szFinish)
- Как: `S.szHist = S.szHist \|\| []`
- Читается (5): season-next.js:49 (szHall), season-next.js:90 (szFinish)

### `S.szLg`

- Пишется (1): season-next.js:91 (szFinish)
- Как: `S.szLg = champ ? Math.min(SZL.length - 1, z.lg + 1) : z.lg`
- Читается (2): season-next.js:42* (seasonScreen), season-next.js:97 (seasonAct)

### `S.szN`

- Пишется (1): season-next.js:91 (szFinish)
- Как: `S.szN = z.n`
- Читается (2): season-next.js:42* (seasonScreen), season-next.js:97 (seasonAct)

### `S.taught`

- Пишется (5): fx6-next.js:165 (tsetGo), fx6-next.js:193 (anyGo), engine-next.js:458 (shoot), engine-next.js:660* (update), engine-next.js:1320* (simRun)
- Как: `S.taught = true`
- Читается (1): base.html:266* (startMatch)

### `S.tips`

- Пишется (25): scenes-next.js:804 (scnEnd), fx3-next.js:103 (innerStart), fx5-next.js:4 (tip5), fx5-next.js:44 (fx5Result), fx5-next.js:172 (introNext), fx5-next.js:182 (introShow), fx5-next.js:202 (duelIntro), fx6-next.js:109 (proEnd), fx6-next.js:165 (tsetGo), fx6-next.js:192 (anyGo), air-next.js:8 (airIntro), engine-next.js:337 (playTip), engine-next.js:499 (tipOnce), сборка:6490 (p1Grad), сборка:6491 (matchTips), paths-next.js:804 (pxFameRow), paths-next.js:812 (pxFameSeen), r13-next.js:24 (r13PreCard)
- Как: `S.tips = S.tips \|\| {}`; `S.tips[scnToneK()] = 1`; `S.tips[k] = 1`; `S.tips[r.k] = 1`
- Читается (34): scenes-next.js:771 (scnTone), scenes-next.js:804 (scnEnd), extras-next.js:248* (storyHtml), сборка:1360 (storyHtml), fx3-next.js:103 (innerStart), fx5-next.js:4 (tip5), fx5-next.js:36 (fx5Pre), fx5-next.js:44 (fx5Result), fx5-next.js:172 (introNext), fx5-next.js:202 (duelIntro), fx5-next.js:218 (fx5Act), fx5-next.js:219 (fx5Act), fx6-next.js:9 (proWant), fx6-next.js:109 (proEnd), fx6-next.js:165 (tsetGo), fx6-next.js:192 (anyGo), air-next.js:8 (airIntro), air-next.js:145 (airAct), engine-next.js:337 (playTip), engine-next.js:499 (tipOnce), сборка:6490 (p1Grad), сборка:6491 (matchTips), paths-next.js:427 (reelWant), paths-next.js:804 (pxFameRow), paths-next.js:812 (pxFameSeen) …

### `S.tips.air`

- Пишется (1): air-next.js:8 (airIntro)
- Как: `S.tips.air = 1`
- Читается (1): air-next.js:145 (airAct)

### `S.tips.deke5`

- Пишется (0): нигде, только читается
- Читается (1): fx5-next.js:36 (fx5Pre)

### `S.tips.duel5`

- Пишется (1): fx5-next.js:202 (duelIntro)
- Как: `S.tips.duel5 = 1`
- Читается (2): fx5-next.js:218 (fx5Act), fx5-next.js:219 (fx5Act)

### `S.tips.inner1`

- Пишется (1): fx3-next.js:103 (innerStart)
- Как: `S.tips.inner1 = 1`
- Читается (1): fx3-next.js:103 (innerStart)

### `S.tips.met3`

- Пишется (1): r13-next.js:24 (r13PreCard)
- Как: `S.tips.met3 = 1`
- Читается (0): нигде

### `S.tips.metCard`

- Пишется (1): r13-next.js:24 (r13PreCard)
- Как: `S.tips.metCard = 1`
- Читается (1): r13-next.js:23 (r13PreCard)

### `S.tips.prolog`

- Пишется (2): fx6-next.js:165 (tsetGo), fx6-next.js:192 (anyGo)
- Как: `S.tips.prolog = 1`
- Читается (2): extras-next.js:248* (storyHtml), fx6-next.js:9 (proWant)

### `S.tips.rewBtn`

- Пишется (1): fx5-next.js:44 (fx5Result)
- Как: `S.tips.rewBtn = 1`
- Читается (1): fx5-next.js:44 (fx5Result)

### `S.trec`

- Пишется (2): сборка:7024 (finish), сборка:7439
- Как: `S.trec = Math.max(S.trec \|\| 0, r.tops)`; `S.trec = S.rec \|\| 0`
- Читается (6): сборка:162 (matchList), fx5-next.js:162 (bookScreen), сборка:7024 (finish), engine-next.js:1026* (finish)

### `S.trust`

- Пишется (12): extras-next.js:179 (skUp), extras-next.js:223* (story912), fx-next.js:87 (judgeEnd), daily-next.js:310 (dnMatchGo), engine-next.js:75 (benchFirst), engine-next.js:759 (fightEnd), engine-next.js:760 (fightEnd), engine-next.js:1189*, engine-next.js:1320* (simRun), paths-next.js:566, paths-next.js:582, paths-next.js:696
- Как: `S.trust = Math.min(3, (S.trust \|\| 0) + 1)`; `S.trust = 1`; `S.trust = Math.min(3, S.trust + 1)`; `S.trust = Math.max(0, (S.trust \|\| 0) - 1)`
- Читается (27): scenes-next.js:458* (homeLines), extras-next.js:179 (skUp), extras-next.js:223* (story912), extras-next.js:269* (snap), extras-next.js:327* (home), fx-next.js:87 (judgeEnd), fx2-next.js:96 (filmCards), сборка:5885 (startMatch), engine-next.js:75 (benchFirst), engine-next.js:79 (benchFirst), engine-next.js:325 (invGive), engine-next.js:759 (fightEnd), engine-next.js:760 (fightEnd), engine-next.js:1087* (worldLines), engine-next.js:1096 (world), engine-next.js:1189*, engine-next.js:1258 (pathEnd), engine-next.js:1266 (pathEnd), paths-next.js:83, paths-next.js:566, paths-next.js:582, paths-next.js:696, hub-next.js:129 (hubHome)

### `S.ts`

- Пишется (1): patch-next.py:44 (save)
- Как: `S.ts = Date.now()`
- Читается (5): сборка:62, patch-next.py:46* (cloudFlush), net-next.js:17*, fx5-next.js:76 (shValid), fx5-next.js:80 (shMake)

### `S.tset`

- Пишется (6): fx6-next.js:159 (tsetGo), fx6-next.js:161 (tsetGo), fx6-next.js:162 (tsetGo), fx6-next.js:174 (tsetAns)
- Как: `S.tset = { k: 'new' }`; `S.tset = o`; `S.tset = { k: k, from: q[3], to: q[4], c0: was ? was.c0 : S.cele \|\| 'knee', ck: was ? was.ck \|\| {} : {} }`; `S.tset.d0 = was ? !!was.d0 : !!S.done[q[4]]`
- Читается (16): fx6-next.js:153 (tsetMark), fx6-next.js:154 (tsetList), fx6-next.js:156 (tsetPanel), fx6-next.js:159 (tsetGo), fx6-next.js:161 (tsetGo), fx6-next.js:167 (tsetGo), fx6-next.js:169 (tsetDue), fx6-next.js:170 (tsetAsk), fx6-next.js:174 (tsetAns)

### `S.tt`

- Пишется (4): fx5-next.js:31 (fx5Pre), fx5-next.js:39 (fx5Fin)
- Как: `S.tt = S.tt \|\| {}`; `S.tt[M.id] = S.tt[M.id] \|\| [0, 0, 0, 0, 0]`; `S.tt[m.id] = S.tt[m.id] \|\| [1, 0, 0, 0, 0]`
- Читается (4): fx5-next.js:31 (fx5Pre), fx5-next.js:39 (fx5Fin)

### `S.upAt`

- Пишется (2): engine-next.js:1071 (worldAfter), сборка:7094 (ch)
- Как: `S.upAt = S.upAt \|\| {}`; `S.upAt[k] = m.id`
- Читается (2): engine-next.js:1071 (worldAfter), сборка:7094 (ch)

### `S.v`

- Пишется (3): fx5-next.js:31 (fx5Pre), fx5-next.js:57 (fbPick), fx5-next.js:120 (testScreen)
- Как: `S.v = VER5`
- Читается (0): нигде

### `S.v20`

- Пишется (1): extras-next.js:215 (chain20)
- Как: `S.v20 = 1`
- Читается (1): extras-next.js:208 (chain20)

### `S.values`

- Пишется (4): fx6-next.js:165 (tsetGo), fx6-next.js:193 (anyGo), engine-next.js:1320* (simRun), base.html:515*
- Как: `S.values = ['Упорство', 'Ответственность', 'Радость игры']`; `S.values = pick.vals.slice()`
- Читается (34): сборка:281 (mineOf), base.html:199* (chose), base.html:200* (chose), scenes-next.js:216, scenes-next.js:238, extras-next.js:39 (chrTask), extras-next.js:44 (chrStrip), extras-next.js:111 (icePick), base.html:200* (icePick), fx6-next.js:165 (tsetGo), fx6-next.js:193 (anyGo), show2-next.js:136 (deedPanel), ui3-next.js:65 (u3Begin), ui3-next.js:69 (u3Begin), сборка:5791 (runMatch), сборка:5799 (brief), сборка:5800 (brief), сборка:5837 (life), сборка:6464 (deed), engine-next.js:508* (coreBtnOn), сборка:6499 (useCore), сборка:6967 (draw), ui3-next.js:65* (draw), base.html:515*, paths-next.js:89 (mirNm) …

### `S.voice`

- Пишется (0): нигде, только читается
- Читается (2): fx-next.js:74 (fxGoal), сборка:7144 (settingsDraw)

### `S.wk`

- Пишется (1): week-next.js:11 (wkGet)
- Как: `S.wk = { k: k, m: 0, hot: 0, life: null }`
- Читается (1): week-next.js:6 (wkGet)

### `S.wkPrev`

- Пишется (1): week-next.js:9 (wkGet)
- Как: `S.wkPrev = { k: w.k, m: w.m \|\| 0, hot: w.hot \|\| 0, life: w.life && w.life.done ? 1 : 0, was: old && old.m ? o…`
- Читается (4): week-next.js:8 (wkGet), week-next.js:16 (weekNew), week-next.js:31 (weekScreen)

### `S.wkRow`

- Пишется (1): week-next.js:10 (wkGet)
- Как: `S.wkRow = near && w.m > 0 ? (S.wkRow \|\| 0) + 1 : 0`
- Читается (2): week-next.js:10 (wkGet), week-next.js:31 (weekScreen)

### `S.wkSeen`

- Пишется (2): week-next.js:10 (wkGet), week-next.js:32 (weekScreen)
- Как: `S.wkSeen = 0`; `S.wkSeen = 1`
- Читается (1): week-next.js:16 (weekNew)

### `S.wmx`

- Пишется (1): сборка:7107 (worldNew)
- Как: `S.wmx = {}`
- Читается (1): сборка:7107 (worldNew)

### `S.yard`

- Пишется (1): yard-next.js:26 (ydS)
- Как: `S.yard = {}`
- Читается (1): yard-next.js:25 (ydS)

### `S.yardRec`

- Пишется (1): week-next.js:56 (yardEnd)
- Как: `S.yardRec = q.best`
- Читается (2): week-next.js:50 (yardHud), week-next.js:56 (yardEnd)

### `S.zoneSeen`

- Пишется (2): fx-next.js:26 (zoneK), сборка:6490 (p1Grad)
- Как: `S.zoneSeen = 1`
- Читается (2): fx-next.js:26 (zoneK), сборка:6490 (p1Grad)

