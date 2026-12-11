// Проверка сюжета пути 2 (круг 6): сюжет видит лёд, слава и зеркало не спорят сами с собой. Запуск: node p2check.js [папка для снимков]
// V5 сцена 40b и гол героя, V20 «Серия взята», V98 «Прошло два года», V32 слава на пределе, V34 тусклая черта, V39 цена не отменяется сразу,
// Круг 9: V119 короткая карточка перед периодом (текст, одна строка, пауза 2,4 с).
// V69 карточка большинства, V55 пустые шкалы нового профиля, V56 упрёк раздевалки и голевые пасы, V96 похвала после поражения, V63 чьё слово на плашке
const { chromium } = require('playwright'); const D = __dirname; const SH = process.argv[2] || '';
(async () => {
  const b = await chromium.launch(); const errs = []; const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  const open = async (N, extra) => {
    const c = await b.newContext({ viewport: { width: 393, height: 739 }, hasTouch: true });
    await c.addInitScript(([N, extra]) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', values: ['Ответственность', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1 }, sc: {}, calmN: 3, life: {}, path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 }, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' } }, extra || {}))); } }, [N, extra]);
    const p = await c.newPage(); p.on('pageerror', e => { errs.push(e.message); }); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); return p; };
  const txt = p => p.evaluate(() => document.body.innerText);
  const shot = async (p, name) => { if (SH) await p.screenshot({ path: SH + '/' + name + '.png' }); };
  const opt = async (p, i) => { await p.waitForSelector('[data-act="choose"]', { timeout: 5000 }); const bs = await p.$$('[data-act="choose"]'); await bs[i].click(); await p.waitForTimeout(350); };
  const next = async p => { const x = await p.$('[data-act="decided"]'); if (x) await x.click(); await p.waitForTimeout(350); };
  // выйти на лёд матча id: карточки и решения перед матчем закрываются первым вариантом
  const ice = async (p, id, pick) => { await p.evaluate((id) => window.__scr.brief(id), id); await p.waitForTimeout(300);
    for (let i = 0; i < 90; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const go = await p.$('[data-act="go"]'); if (go) await go.click({ timeout: 800 }).catch(() => {}); else { let bs = await p.$$('button.opt'); if (!bs.length) bs = await p.$$('button.btn'); if (bs.length) await bs[Math.min(pick || 0, bs.length - 1)].click({ timeout: 800 }).catch(() => {}); } await p.waitForTimeout(160); }
    await p.evaluate(() => { const g = window.__mvp.g(); if (g) { g.pause = 0; g.pauseHold = false; g.pauseText = null; g.tipQ = []; g.tip = null; g.rate = 0; } }); await p.waitForTimeout(250); };

  // V55: пустые шкалы нового профиля не описаны как наказание; упавшая до нуля шкала описана честно
  let p = await open(21, { trust: 0, room: 0, rep: 0 });
  let r = await p.evaluate(() => window.__px.wl().join(' | '));
  ck('V55: новый профиль с пустыми шкалами не видит «тренер меняет тебя раньше» и «трибуны молчат»', !/меняет тебя раньше|молчат|запаздывает/.test(r) && /присматривается/.test(r) && /привыкают/.test(r), r);
  r = await p.evaluate(() => { const S = window.__mvp.s(); S.trust = 1; S.rep = 1; window.__px.wl(); S.trust = 0; S.rep = 0; return window.__px.wl().join(' | '); });
  ck('V55: шкала, которая была выше и упала до нуля, названа потерей', /меняет тебя раньше/.test(r) && /молчат/.test(r), r);
  // V56: упрёк «ты убегал вперёд» не звучит, если голевых пасов больше, чем перехватов
  r = await p.evaluate(() => { const S = window.__mvp.s(), m = window.__ms()[21]; S.room = 2; S.upAt = {}; const a = window.__px.wa(m, { you: 11, riv: 6, hot: 5 }, 2, { icOwn: 2, asst: 4 }).join(' | '), ra = S.room; S.room = 2; const c = window.__px.wa(m, { you: 8, riv: 6, hot: 5 }, 2, { icOwn: 2, asst: 1 }).join(' | '), rc = S.room; S.room = 2; const big = window.__px.wa(m, { you: 11, riv: 6, hot: 5 }, 2, { icOwn: 2, asst: 1 }).join(' | '); return [a, ra, c, rc, big, S.room]; });
  ck('V56: четыре голевых паса и два перехвата: раздевалка не упрекает', !/убегал/.test(r[0]) && r[1] === 2, JSON.stringify(r));
  ck('V56: перехватов больше, чем голевых пасов: упрёк остаётся', /убегал/.test(r[2]) && r[3] === 1, JSON.stringify(r));
  ck('Круг 11: после победы с разницей в пять шайб и больше раздевалка не упрекает', !/убегал/.test(r[4]) && r[5] === 2, JSON.stringify(r));
  // V96: после поражения тренер хвалит без «концовка твоя»
  r = await p.evaluate(() => { const S = window.__mvp.s(), m = window.__ms()[21]; S.trust = 1; S.upAt = {}; const a = window.__px.wa(m, { you: 10, riv: 12, hot: 0 }, 3, {}).join(' | '); S.trust = 1; S.upAt = {}; const c = window.__px.wa(m, { you: 12, riv: 10, hot: 0 }, 3, {}).join(' | '); return [a, c]; });
  ck('V96: поражение с холодной головой: доверие растёт, но слов «Концовка твоя» нет', /Доверие \+1/.test(r[0]) && /Счёт не наш/.test(r[0]) && !/Концовка твоя/.test(r[0]), r[0]);
  ck('V96: победа с холодной головой: прежняя похвала', /Концовка твоя/.test(r[1]), r[1]);
  // V69: карточка матча 22 не обещает лёгкой игры в большинстве
  r = await p.evaluate(() => window.__ms()[21].rule);
  ck('V69: карточка матча 22 говорит, что соперник в меньшинстве забивает не реже обычного', /лишний игрок/.test(r) && /контратаки/.test(r) && /не реже обычного/.test(r), r);
  await p.context().close();

  // V32: слава на пределе не получает «+2»
  const fame = async (g0) => { const q = await open(24, { pre: {}, p2: { g: g0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 } }); await q.evaluate(() => window.__ms()[24].pre(function () {})); await opt(q, 1); const t = await txt(q); if (g0 === 5) await shot(q, 'v32-slava-predel'); const g = await q.evaluate(() => window.__mvp.s().p2.g); await q.context().close(); return [t, g]; };
  r = await fame(5); ck('V32: слава 5 из 5, выбор со славой: строка «на пределе», а не «+2»', /Слава уже на пределе, 5 из 5/.test(r[0]) && !/Слава \+\d/.test(r[0]) && r[1] === 5, r[0].slice(0, 300));
  r = await fame(4); ck('V32: слава 4 из 5 и выбор «+2»: названа настоящая прибавка', /Слава \+1, теперь она на пределе/.test(r[0]) && !/Слава \+2/.test(r[0]) && r[1] === 5, r[0].slice(0, 300));
  r = await fame(1); ck('V32: слава 1 из 5: «+2» остаётся', /Слава \+2/.test(r[0]) && r[1] === 3, r[0].slice(0, 300));

  // V39: черта, потускневшая из-за ответа про Штангу, не загорается на следующем же экране; возвращается с выходом на лёд
  p = await open(38, { pre: {} }); await p.evaluate(() => window.__ms()[38].pre(function () { window.__pre39 = 1; })); await opt(p, 0); let t = await txt(p); await shot(p, 'v39-cena');
  ck('V39: ответ про Штангу: цена названа', /Цена: твоя черта «[^»]+» в зеркале тускнеет/.test(t), t.slice(0, 300));
  await next(p); await opt(p, 0); t = await txt(p); await shot(p, 'v39-pravda'); r = await p.evaluate(() => { const q = window.__mvp.s().p2; return [q.mir.join(''), q.lit39]; });
  ck('V39: правда в раздевалке сразу после этого: черта ещё не горит, игра говорит, когда вернётся', !/снова горит/.test(t) && /вернётся в зеркало с выходом на лёд/.test(t) && r[0].indexOf('0') >= 0 && r[1] === 1, t.slice(0, 300) + JSON.stringify(r));
  await next(p); await ice(p, 39); r = await p.evaluate(() => { const q = window.__mvp.s().p2; return [q.mir.join(''), q.lit39, q.gl]; });
  ck('V39: с выходом на лёд матча 39 черта снова горит, и зеркало после матча это объяснит', r[0] === '111' && !r[1] && /снова горит/.test(r[2] || ''), JSON.stringify(r));
  await p.context().close();
  p = await open(38, { pre: {} }); await p.evaluate(() => { window.__mvp.s().p2.mir = [0, 1, 1]; window.__ms()[38].pre(function () {}); }); await opt(p, 2); await next(p); await opt(p, 0); t = await txt(p);
  ck('V39: если цену про Штангу герой не платил, честный ответ зажигает старую тусклую черту сразу', /снова горит/.test(t), t.slice(0, 300)); await p.context().close();

  // V34: тусклая черта названа тусклой, а не просто «твоей»
  p = await open(38, { pxp: {} }); r = await p.evaluate(() => { window.__mvp.s().p2.mir = [0, 0, 0]; return window.__px.mir(); });
  ck('V34: зеркало объясняет, что тусклая черта остаётся твоей и работает', /Потускнело черт: 3/.test(r) && /остаётся твоей/.test(r), r);
  await p.evaluate(() => { window.__mvp.s().p2.mir = [0, 1, 1]; window.__ms()[37].post(function () {}); }); await opt(p, 0); t = await txt(p); await shot(p, 'v34-reshenie');
  ck('V34: решение по тусклой черте: «в зеркале она пока тусклая»', /Твоя черта: «Ответственность»/.test(t) && /В зеркале она пока тусклая, но всё ещё твоя/.test(t), t.slice(0, 400)); await p.context().close();
  p = await open(38, { pxp: {} }); await p.evaluate(() => { window.__ms()[37].post(function () {}); }); await opt(p, 0); t = await txt(p);
  ck('V34: решение по горящей черте: прежняя строка без оговорки', /Твоя черта: «Ответственность»/.test(t) && !/тусклая/.test(t), t.slice(0, 400)); await p.context().close();
  p = await open(24); await ice(p, 25);
  r = await p.evaluate(() => { const S = window.__mvp.s(), g = window.__mvp.g(), DD = window.__px.deeds(); S.p2.mir = [0, 0, 0]; g.core = false; g.coreUsed = false; g.deedC = 0; g.msgT = 0; let k = null; for (const x in DD) if (DD[x].some(v => S.values.indexOf(v) >= 0)) { k = x; break; } for (let i = 0; i < 6 && !g.core; i++) window.__px.deed(k); return [g.core, g.sub, g.msg, k]; });
  await p.waitForTimeout(250); await shot(p, 'v34-led');
  ck('V34: на льду «Характер готов» по тусклой черте с оговоркой «тусклая, но твоя»', r[0] === true && /ТУСКЛАЯ, НО ТВОЯ/.test(String(r[1])), JSON.stringify(r));
  // V63: плашка со словом героя не подписана именем тренера пути 2
  r = await p.evaluate(() => window.__px.who()); ck('V63: путь 2, матч 25: плашка подписана «ТВОЁ СЛОВО», а не «ШЕФ»', r === 'ТВОЁ СЛОВО', r);
  await p.evaluate(() => { const g = window.__mvp.g(); g.msgT = 0; g.bark = null; g.barkCd = 9; if (g.ls) { g.ls.hw = null; g.ls.next = g.T + 99; } g.dedSeg = -1; g.heat = 0.7; }); await p.waitForTimeout(500); r = await p.evaluate(() => window.__mvp.g().dedT > 0); await shot(p, 'v63-plashka');
  ck('V63: при горячей голове плашка со словом появляется', r === true, r); await p.context().close();
  p = await open(4, { p2: undefined }); await ice(p, 5); r = await p.evaluate(() => window.__px.who()); ck('V63: путь 1: слово по-прежнему кричит Дед', r === 'ДЕД', r); await p.context().close();

  // V20: выигранная серия отмечена своим экраном, один раз
  p = await open(37, { ser: { 37: { w: 2, l: 0, g: 2, over: true } }, last: { id: 37, d: [], seen: true } }); await p.evaluate(() => window.__px.after(37)); await p.waitForTimeout(300); t = await txt(p); await shot(p, 'v20-seriya-vzyata');
  ck('V20: после выигранной серии 2:0 экран «СЕРИЯ ВЗЯТА 2:0»', /СЕРИЯ ВЗЯТА 2:0/.test(t) && /идёт дальше/.test(t), t.slice(0, 200));
  await p.click('[data-act="after"]'); await p.waitForTimeout(400); t = await txt(p); const t2 = await p.evaluate(() => { window.__px.after(37); return document.body.innerText; });
  ck('V20: экран «Серия взята» показан один раз', !/СЕРИЯ ВЗЯТА/.test(t) && !/СЕРИЯ ВЗЯТА/.test(t2), t.slice(0, 120)); await p.context().close();
  p = await open(37, { ser: { 37: { w: 0, l: 2, g: 2, over: true } }, last: { id: 37, d: [], seen: true } }); await p.evaluate(() => { window.__mvp.s().res[37] = 0; window.__px.after(37); }); await p.waitForTimeout(300); t = await txt(p);
  ck('V20: проигранная серия экраном победы не отмечается', !/СЕРИЯ ВЗЯТА/.test(t), t.slice(0, 120)); await p.context().close();

  // V98: перед сценой «Сезон третий» заставка «Прошло два года»
  p = await open(33); await p.evaluate(() => window.__px.play('34a')); await p.waitForTimeout(300); t = await txt(p); await shot(p, 'v98-dva-goda');
  ck('V98: перед сценой 34a заставка «ПРОШЛО ДВА ГОДА»', /ПРОШЛО ДВА ГОДА/.test(t) && /два сезона/.test(t), t.slice(0, 200));
  await p.click('[data-act="pxjump"]'); await p.waitForTimeout(500); t = await txt(p); await shot(p, 'v98-scena');
  ck('V98: после заставки идёт сама сцена «Сезон третий»', /СЕЗОН ТРЕТИЙ/.test(t) && !/ПРОШЛО ДВА ГОДА/.test(t), t.slice(0, 200)); await p.context().close();
  p = await open(34); await p.evaluate(() => window.__px.play('34a')); await p.waitForTimeout(300); t = await txt(p);
  ck('V98: при пересмотре сцены из раздевалки заставки нет', !/ПРОШЛО ДВА ГОДА/.test(t), t.slice(0, 120)); await p.context().close();

  // V5: сцена 40b знает, забил ли герой сам в третьем периоде
  p = await open(40, { p2: { g: 0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0, back: 0, g40: 2 } });
  r = await p.evaluate(() => { const a = window.__px.scene('40b').map(l => l[1]).join(' '); window.__mvp.s().p2.g40 = 0; const c = window.__px.scene('40b').map(l => l[1]).join(' '); return [a, c]; });
  ck('V5: герой остался в нападении и забил: «Свой гол ты нашёл», слов «искал до сирены» нет', /Свой гол ты нашёл/.test(r[0]) && !/искал до сирены/.test(r[0]) && /пошёл за своим голом и забил/.test(r[0]), r[0].slice(0, 400));
  ck('V5: герой остался в нападении и не забил: «Свой гол ты искал до сирены»', /искал до сирены/.test(r[1]) && !/и забил/.test(r[1]), r[1].slice(0, 400)); await p.context().close();
  // V5: счёт голов героя в третьем периоде матча 40 записывается с настоящего льда
  p = await open(39, { p2: { g: 0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0, vouch: 2, told: 1 } }); await ice(p, 40);
  await p.evaluate(() => { const g = window.__mvp.g(); g.goals = 2; g.asst = 1; g.you = 2; g.rate = 0; if (g.puck.s === 'fly') g.puck.s = 'ready'; g.t = g.segLen + 1; });
  for (let i = 0; i < 120; i++) { const st = await p.evaluate(() => { const g = window.__mvp.g(); if (g && g.pause > 0 && g.seg === 2) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.1); } return g ? g.seg : -1; }); if (st === 2 && await p.$('#rink') && !(await p.$('[data-act="choose"]')) && !(await p.$('[data-act="decided"]')) && await p.evaluate(() => { const g = window.__mvp.g(); return g.pause <= 0; })) break;
    const ch = await p.$$('[data-act="choose"]'); if (ch.length) await ch[ch.length - 1].click().catch(() => {}); else { const x = (await p.$('[data-act="decided"]')) || (await p.$('[data-act="scnskip"]')) || (await p.$('button.btn')); if (x) await x.click({ timeout: 600 }).catch(() => {}); else await p.mouse.click(196, 400).catch(() => {}); } await p.waitForTimeout(170); }
  r = await p.evaluate(() => { const g = window.__mvp.g(), S = window.__mvp.s(); return [g.seg, g.px40g0, S.p2.back]; });
  ck('V5: перед третьим периодом матча 40 запомнено, сколько герой забил сам', r[0] === 2 && r[1] === 1 && r[2] === 0, JSON.stringify(r));
  await p.evaluate(() => { const g = window.__mvp.g(); g.goals = 4; g.asst = 1; g.rate = 0; if (g.puck.s === 'fly') g.puck.s = 'ready'; g.t = g.segLen + 1; });
  for (let i = 0; i < 80; i++) { if (await p.evaluate(() => window.__mvp.s().p2.g40 != null)) break; await p.evaluate(() => { const g = window.__mvp.g(); if (g && g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.1); } }); await p.waitForTimeout(170); }
  r = await p.evaluate(() => window.__mvp.s().p2.g40); ck('V5: после матча 40 записаны два гола героя в третьем периоде', r === 2, r); await p.context().close();

  // ===== Круг 8 (находки с видео): лёд показывает важное, реплики к месту, плашки решений, серии и матч 40 =====
  { const SRC = require('fs').readFileSync(D + '/check-next.js', 'utf8'); const has = (n, re) => ck(n, re.test(SRC), '');
    // V81, V95: большинство видно в шапке весь период
    p = await open(37); await ice(p, 38); await p.waitForTimeout(500); r = await p.evaluate(() => document.querySelector('.cap, #cap') ? document.querySelector('.cap, #cap').textContent : document.body.innerText);
    ck('V95: в матче 38 слово «БОЛЬШИНСТВО» стоит в шапке над льдом', /БОЛЬШИНСТВО/.test(r), String(r).slice(0, 80)); await p.context().close();
    // V84: пустые ворота соперника видны в шапке; V82: третий гол в матче 28 отмечен карточкой рекорда
    p = await open(28); await ice(p, 29); await p.evaluate(() => { const g = window.__mvp.g(); g.you = 3; g.riv = 1; }); for (let i = 0; i < 90; i++) { if (await p.evaluate(() => { const g = window.__mvp.g(); g.tipQ = []; g.tip = null; if (g.pause > 0) { g.pauseHold = false; g.pause = 0.01; return false; } if (g.seg >= 2) return true; g.t = g.segLen + 1; return false; })) break; const o = await p.$('button.opt'); if (o) await o.click({ timeout: 500 }).catch(() => {}); await p.waitForTimeout(150); } await p.waitForTimeout(400); r = await txt(p);
    ck('V84: в третьем периоде матча 29 при своём перевесе шапка говорит «ИХ ВОРОТА ПУСТЫЕ»', /ИХ ВОРОТА ПУСТЫЕ/.test(r), ''); await p.context().close();
    p = await open(27); await ice(p, 28); await p.evaluate(() => { const g = window.__mvp.g(); g.goals = 3; g.you = 3; g.recPend = 1; }); await p.waitForTimeout(500);
    r = await p.evaluate(() => { const g = window.__mvp.g(); return g.pause > 0 && g.pauseText ? g.pauseText.join(' ') : ''; }); ck('V82: третий гол в матче 28 останавливает игру карточкой «РЕКОРД КЛУБА»', /РЕКОРД КЛУБА/.test(r), r); await shot(p, 'r8-v82-rekord'); await p.context().close();
    has('V83: «туннель» рисуется под кнопками, репликами и полосой задания', /lsTunnel\(g\);\s*if \(!SIM\) \{ fxDraw\(g\)/);
    // V17, V19: номер игры и счёт серии на двери и в шапке
    p = await open(38, { ser: { 39: { w: 2, l: 3, g: 1 } }, di: { vouch: 0 } }); r = await txt(p); ck('V17: дверь перед шестой игрой финала называет игру и счёт серии', /ИГРА 6/.test(r) && /СЕРИЯ 2:3/.test(r), (r.match(/ФИНАЛ[^\n]*/) || [''])[0]);
    await ice(p, 39); await p.waitForTimeout(500); r = await txt(p); ck('V19: на льду серии в шапке стоят номер игры и счёт серии', /ИГРА 6 · СЕРИЯ 2:3/.test(r), ''); await p.context().close();
    // V4: у сюжетного поражения в матче 40 нет кнопки «ПЕРЕИГРАТЬ»; V3: при разгроме не празднуем
    has('V4: итог матча 40 объясняет, что финал остаётся в истории, вместо кнопки «ПЕРЕИГРАТЬ»', /=== 40 && m\.stepBack \? '<p class="note">Финал сыгран/);
    has('V3: при отставании в две шайбы и больше крупной надписи и празднования нет', /Отыгрываем\. Дальше\./); has('V3: победный танец не включается при разгроме', /g\.riv - g\.you < 2/);
    has('V117: после гола соперника при большом перевесе скамейка спокойна', /Ведём\. Спокойно\./); has('V110: тень объявляется один раз за матч', /shOnce/);
    has('V52: первая ступень называется «сильное звено»', /СИЛЬНОЕ ЗВЕНО · /); ck('V52: надписи «2-Е ЗВЕНО» в игре нет', SRC.indexOf("'2-Е ЗВЕНО") < 0, '');
    // V43..V46: плашки решений со словами
    p = await open(30); r = await p.evaluate(() => window.__scr.chips()); ck('V43: плашка «ГОЛОВА» со знаком и словом', /ГОЛОВА ▲ ТЕПЛЕЕ/.test(r) && /ГОЛОВА ▼ ХОЛОДНЕЕ/.test(r) && /ДАВЛЕНИЕ ▲ ВЫШЕ/.test(r), r.replace(/<[^>]+>/g, '|').slice(0, 160));
    has('V45: вариант без изменений шкал честно подписан', /chip\('mute', 'ШКАЛЫ НА МЕСТЕ'\)/); has('V44: плашки берут строки из итога решения', /pxScaleFix/);
    // V36, V38: зеркало не показывается, если ничего не изменилось; новость стоит первой
    await p.evaluate(() => { const S = window.__mvp.s(); S.pxp = { 28: 1, 27: 1, 26: 1 }; S.p2.mir = [0, 1, 1]; S.p2.gl = ''; let id = 28; while (!window.__ms()[id - 1].st) id--; S.pxm = {}; S.last = { id: id, d: [], seen: true }; window.__r8id = id; window.__px.after(id); }); await p.waitForTimeout(400); r = await txt(p);
    ck('V38: старое сохранение без отметки зеркала показывает зеркало', /КТО В ЗЕРКАЛЕ/.test(r), r.slice(0, 60));
    await p.evaluate(() => { const S = window.__mvp.s(); S.pxm = {}; S.last = { id: window.__r8id, d: [], seen: true }; window.__px.after(window.__r8id); }); await p.waitForTimeout(400); r = await txt(p);
    ck('V36: то же зеркало без перемен второй раз не показывается', !/КТО В ЗЕРКАЛЕ/.test(r), r.slice(0, 60)); await p.context().close();
    has('V16: экран «ОТВЕТ ЗАПИСАН» показывает выбранный ответ', /Твой ответ: «/); has('V121: надпись про стекло требует больше нажатий мимо', /СТЕКЛО НЕ ВИНОВАТО/);
    ck('круг 8: в текстах игры нет длинного тире в новых строках', !/(РЕКОРД КЛУБА|ИХ ВОРОТА ПУСТЫЕ|Финал сыгран)[^'\n]{0,200}—/.test(SRC), ''); }

  // ===== Круг 9 (решение владельца по V119): карточка перед периодом короткая, в одну строку, пауза прежняя (2,4 с) =====
  { // довести матч до карточки перед периодом ns со счётом you:riv; вернуть [заголовок, текст, пауза, ширина текста в точках льда]
    const card = async (p, ns, you, riv) => { for (let i = 0; i < 140; i++) { const q = await p.evaluate(([ns, you, riv]) => { const g = window.__mvp.g(); if (!g) return null; g.tipQ = []; g.tip = null; g.rate = 0; g.calm = null;
        if (g.pause > 0 && g.pauseText && g.nextSeg == null && g.seg === ns - 1 && g.t >= g.segLen && !g.r9Seen) { g.r9Seen = 1; const c = document.getElementById('rink').getContext('2d'); c.save(); c.font = '10px "Press Start 2P", monospace'; const w = c.measureText(String(g.pauseText[1] || '')).width; c.restore(); const out = [g.pauseText[0], String(g.pauseText[1] || ''), g.pause, w, !!g.pauseHold]; g.pause = 9; return out; }
        if (g.pause > 0) { g.pauseHold = false; g.pause = 0.01; return null; }
        if (g.seg >= ns) return ['ПРОПУЩЕНО', 'период ' + g.seg, 0, 0];
        g.r9Seen = 0; if (g.seg === ns - 1) { g.you = you; g.riv = riv; } if (g.puck && g.puck.s !== 'fly') g.t = g.segLen + 1; return null; }, [ns, you, riv]);
        if (q) return q; if (!(await p.$('#rink'))) { const o = (await p.$('[data-act="decided"]')) || (await p.$('button.opt')) || (await p.$('button.btn')); if (o) await o.click({ timeout: 500 }).catch(() => {}); } await p.waitForTimeout(120); } return ['НЕТ КАРТОЧКИ', '', 0, 0]; };
    const go = async (p) => { await p.evaluate(() => { const g = window.__mvp.g(); if (g) { g.pauseHold = false; g.pause = 0.01; g.r9Seen = 0; } }); await p.waitForTimeout(400); };
    // [матч, перед каким периодом (1: вторым, 2: третьим), счёт, ожидаемый текст, имя снимка]
    const CASES = [[21, 1, 1, 0, 'Второй период. Ведёшь 1:0.', 'r9-v119-vedesh'], [21, 2, 1, 2, 'Третий период. Отстаёшь 1:2.', 'r9-v119-otstaesh'], [23, 2, 1, 1, 'Третий период. Счёт 1:1.', ''], [22, 1, 1, 0, 'Второй период в большинстве.', 'r9-v119-bolshinstvo'],
      [31, 2, 2, 1, 'Третий период в меньшинстве.', ''], [26, 1, 0, 1, 'Второй период. Трибуны гудят.', ''], [29, 2, 2, 1, 'Концовка. Они сняли вратаря.', 'r9-v119-pustye-vorota'], [29, 2, 1, 2, 'Третий период. Отстаёшь 1:2.', ''], [30, 1, 1, 0, 'Второй период.', '']];
    const one = [], pau = [];
    for (const [id, ns, you, riv, want, name] of CASES) { p = await open(id - 1); await ice(p, id); if (ns === 2) { await card(p, 1, you, riv); await go(p); } r = await card(p, ns, you, riv);
      ck('V119: матч ' + id + ', перед ' + (ns === 1 ? 'вторым' : 'третьим') + ' периодом при ' + you + ':' + riv + ' карточка говорит «' + want + '»', r[0] === 'СКАМЕЙКА' && r[1] === want, r[0] + ' | ' + r[1]);
      if (!(r[3] > 0 && r[3] <= 292) || /—/.test(r[1])) one.push(id + ': «' + r[1] + '» ' + Math.round(r[3])); if (!(r[2] > 2 && r[2] <= 2.4) || r[4]) pau.push(id + ': ' + (+r[2]).toFixed(2) + (r[4] ? ' ждёт нажатия' : ''));
      if (name) { await p.waitForTimeout(600); await shot(p, name); } await p.context().close(); }
    ck('V119: текст карточки перед периодом помещается в одну строку (не шире 292 точек шрифтом 10) и без длинного тире', one.length === 0, one.join(' || '));
    ck('V119: пауза карточки перед периодом прежняя, 2,4 с, и карточка не ждёт нажатия', pau.length === 0, pau.join(' || '));
    // путь 1: учебные карточки матчей 1 и 2 прежние, пауза у них тоже прежняя (в круге 8 длинный текст держал 3,4 с)
    p = await open(20); await ice(p, 1); r = await card(p, 1, 1, 0); ck('V119: в первом матче карточка про давление соперника прежняя, пауза 2,4 с', /Красная полоса сверху/.test(r[1]) && r[2] > 2 && r[2] <= 2.4, r[1] + ' | ' + r[2]); await p.context().close();
    p = await open(20); await ice(p, 2); await card(p, 1, 1, 0); await go(p); r = await card(p, 2, 1, 0); ck('V119: во втором матче пути 1 карточка учит уезжать от оранжевого защитника, пауза 2,4 с', /Оранжевый защитник идёт на тебя: уезжай/.test(r[1]) && r[2] > 2 && r[2] <= 2.4, r[1] + ' | ' + r[2]); await p.context().close();
    const SRC9 = require('fs').readFileSync(D + '/check-next.js', 'utf8'); ck('V119: в сборке нет удлинения паузы карточки по длине текста', !/pauseText\[1\] \|\| ''\)\.length > 60\) G\.pause = 3\.4/.test(SRC9), '');
  }

  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, x] of checks) { if (!ok) { fail++; console.log('FAIL ' + n + (x != null && x !== '' ? '  [' + x + ']' : '')); } else console.log('ok   ' + n); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: сюжет пути 2 видит лёд (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
