// Проверка и снимки живого двора (песочница minigames/dvor.html). Запуск из season-app: node minigames/dvorcheck.js <папка для снимков> [ширина] [высота]
// Снимает утро, день, вечер, ночь, с ёлкой и без, вызов дня, собаку с кличкой, английский. Проверяет:
//   нет ошибок и запросов в сеть; зоны нажатия не меньше 44 px; подписи не вылезают и не налезают; места открываются по правилам;
//   одна компания ребят (без Белки и Кнопки), у всех фраз есть перевод; собака: кличка с фильтром, погладить, покормить, принести, память по дням;
//   снежки: в снег, в ребят (отвечают), в ветку, в окно соседки; снеговик лепится и тает по дате; события по датам и ёлка с 20 декабря по 10 января;
//   вызов дня ведёт в игру и даёт наклейку; ночью на улице 1–2 ребят, остальные в окнах.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const SH = process.argv[2] || '/tmp/dvor-shots', VW = +process.argv[3] || 390, VH = +process.argv[4] || 844; fs.mkdirSync(SH, { recursive: true });
const URL = 'file://' + path.join(__dirname, 'dvor.html'); const bad = []; const fail = m => { bad.push(m); console.log('  ПЛОХО', m); }; const ok = (c, m, extra) => { if (c) console.log('ок:', m, extra === undefined ? '' : extra); else fail(m + (extra === undefined ? '' : ' ' + extra)); };
const WANT = [[], ['air', 'quiz'], ['air', 'quiz', 'slalom'], ['rekord', 'r3', 'air', 'quiz', 'slalom']];
const KIDS = ['sht', 'val', 'push', 'rik', 'yula'], D0 = '2026-12-14', DT = '2026-12-25';
const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
(async () => {
  for (const f of ['dvor-next.js', 'dvor.html', 'dvorcheck.js']) { const s = fs.readFileSync(path.join(__dirname, f), 'utf8'); if (s.includes(String.fromCharCode(0x2014))) fail(f + ': длинное тире'); if (f !== 'dvorcheck.js' && /Белк|БЕЛК|КНОПКА|'bel'|'knp'/.test(s)) fail(f + ': остались Белка или Кнопка'); }
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true });
  const p = await c.newPage(); p.on('pageerror', e => fail('ошибка страницы: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && /dvor\.html/.test(p.url())) fail('консоль: ' + m.text()); });
  p.on('request', r => { if (!/^(file|data|about|blob):/.test(r.url())) fail('запрос в сеть: ' + r.url()); });
  const open = async q => { await p.goto(URL + '?stay=1&' + q); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(450); };
  const st = () => p.evaluate(() => window.__sandbox.run.state());
  const sv = () => p.evaluate(() => JSON.parse(localStorage.getItem('ce-dvor-save') || '{}'));
  const setSave = v => p.evaluate(v => localStorage.setItem('ce-dvor-save', JSON.stringify(v)), v);
  const say = () => p.evaluate(() => { const e = document.querySelector('.dv-say'), g = e.getBoundingClientRect(), r = document.querySelector('.dv').getBoundingClientRect(); return { hidden: e.hidden, name: e.firstChild ? e.firstChild.textContent : '', text: e.childNodes[1] ? e.childNodes[1].textContent : '', inside: g.left >= r.left - 0.5 && g.right <= r.right + 0.5 && g.top >= r.top - 0.5 && g.bottom <= r.bottom + 0.5 }; });
  const dom = sel => p.evaluate(s => document.querySelector(s).click(), sel);
  // нажатие по точке двора в его единицах (320 на 480); free: первая из точек, где под пальцем холст, а не кнопка
  const xy = (x, y) => p.evaluate(a => { const r = document.querySelector('.dv').getBoundingClientRect(); return [r.left + a[0] / 320 * r.width, r.top + a[1] / 480 * r.height]; }, [x, y]);
  const tap = async (x, y) => { const q = await xy(x, y); await p.mouse.click(q[0], q[1]); };
  const free = async list => { for (const q of list) { const a = await xy(q[0], q[1]); if (await p.evaluate(a => document.elementFromPoint(a[0], a[1]).tagName === 'CANVAS', a)) return q; } return null; };
  const SNOW = [[262, 346], [226, 300], [246, 284], [280, 362], [200, 352]];
  const dogIn = () => p.waitForFunction(() => { const d = window.__sandbox.run.state().dog; return d.x > 40 && d.x < 280; }, null, { timeout: 20000 });
  const geom = () => p.evaluate(() => { const q = e => { const g = e.getBoundingClientRect(); return [g.left, g.top, g.right, g.bottom].map(v => Math.round(v * 10) / 10); }; const de = document.documentElement, vis = e => !e.hidden && e.getBoundingClientRect().width > 0;
    const nm = e => e.getAttribute('data-place') || e.getAttribute('data-kid') || e.getAttribute('data-ev') || e.getAttribute('data-act') || (e.hasAttribute('data-home') ? 'окно ' + e.getAttribute('data-home') : e.hasAttribute('data-dog') ? 'собака' : e.hasAttribute('data-snowman') ? 'снеговик' : e.hasAttribute('data-snowball') ? 'снежок' : e.textContent.slice(0, 12));
    return { sw: de.scrollWidth, sh: de.scrollHeight, iw: innerWidth, ih: innerHeight, root: q(document.querySelector('.dv')),
      hit: [...document.querySelectorAll('.dv button, .dv input')].filter(vis).map(e => [nm(e), q(e)]),
      lb: [...document.querySelectorAll('.dv-lb')].map(e => [e.parentNode.getAttribute('data-place'), q(e)]), ctl: [...document.querySelectorAll('.grid button, #lang')].map(e => [e.textContent.slice(0, 12), q(e)]) }; });
  const check = async n => { const g = await geom(); const R = g.root;
    if (g.sw > g.iw) fail(n + ': горизонтальная прокрутка'); if (g.sh > g.ih && g.ih >= 800) fail(n + ': страница выше экрана ' + g.sh + '>' + g.ih);
    g.hit.concat(g.ctl).forEach(h => { const w = h[1][2] - h[1][0], hh = h[1][3] - h[1][1]; if (w < 43.9 || hh < 43.9) fail(n + ': мало для пальца ' + h[0] + ' ' + w.toFixed(0) + 'x' + hh.toFixed(0)); });
    g.lb.forEach(l => { if (l[1][0] < R[0] - 0.5 || l[1][2] > R[2] + 0.5 || l[1][1] < R[1] || l[1][3] > R[3]) fail(n + ': подпись за краем ' + l[0] + ' ' + l[1]); });
    for (let i = 0; i < g.lb.length; i++) for (let j = i + 1; j < g.lb.length; j++) { const a = g.lb[i][1], q = g.lb[j][1]; if (a[0] < q[2] && q[0] < a[2] && a[1] < q[3] && q[1] < a[3]) fail(n + ': подписи налезли ' + g.lb[i][0] + ' и ' + g.lb[j][0]); }
    return g; };
  const shot = async n => { await check(n); await p.screenshot({ path: SH + '/' + n + '-' + VW + 'x' + VH + '.png' }); console.log('снимок', n); };

  // 1. Таблицы без браузера: события по датам, ёлка, переводы
  await open('fresh=1&tod=day&prog=3&date=' + D0);
  const tbl = await p.evaluate(() => { const D = window.__dvor, out = { tree: [], cnt: {}, badN: [], same: true, miss: [], ids: D.kids.map(k => k.id), evs: D.events.map(e => e.id) };
    for (let i = 0; i < 400; i++) { const d = new Date(Date.UTC(2026, 6, 1) + i * 864e5).toISOString().slice(0, 10), e = D.eventsFor(d), rest = e.filter(x => x !== 'tree'); if (e.indexOf('tree') >= 0) out.tree.push(d);
      if (e.length < 1 || e.length > 2 || new Set(e).size !== e.length) out.badN.push(d + ':' + e); if (D.eventsFor(d).join() !== e.join()) out.same = false; rest.forEach(x => out.cnt[x] = (out.cnt[x] || 0) + 1); }
    const need = []; D.kids.forEach(k => { const s = k.say; need.push(k.name, s.morning, s.day, s.evening, s.night, s.lock, s.snow, s.home); s.gen.forEach(x => need.push(x)); });
    D.events.forEach(e => { need.push(e.name); (e.say || []).forEach(x => need.push(x)); if (e.thanks) need.push(e.thanks); }); D.chal.forEach(q => need.push(q.ask)); Object.keys(D.snow.say).forEach(k => need.push(D.snow.say[k]));
    ['bark', 'greet'].forEach(k => D.dog[k].forEach(x => x && need.push(x))); ['attn', 'pet', 'feed', 'full', 'puck', 'ball', 'escort', 'snow', 'named', 'cat', 'name'].forEach(k => need.push(D.dog[k]));
    need.forEach(x => { if (!D.en[x]) out.miss.push(x); }); Object.keys(D.en).forEach(k => { if (/[А-Яа-яЁё]/.test(D.en[k])) out.miss.push('кириллица в переводе: ' + k); }); return out; });
  ok(tbl.ids.join() === KIDS.join(), 'одна компания ребят:', tbl.ids.join());
  ok(['janitor', 'truck', 'cat', 'crow', 'tree'].every(e => tbl.evs.includes(e)), 'таблица событий:', tbl.evs.join());
  ok(tbl.tree.length === 22 && tbl.tree[0] === '2026-12-20' && tbl.tree[21] === '2027-01-10', 'ёлка стоит с 20 декабря по 10 января:', tbl.tree[0] + ' .. ' + tbl.tree[tbl.tree.length - 1] + ', дней ' + tbl.tree.length);
  ok(!tbl.badN.length && tbl.same, 'каждый день одно или два события, по дате одинаково', tbl.badN.slice(0, 3).join(' '));
  ok(['janitor', 'truck', 'cat', 'crow'].every(e => tbl.cnt[e] > 60), 'все события выпадают:', JSON.stringify(tbl.cnt));
  ok(!tbl.miss.length, 'у всех фраз есть английский', tbl.miss.slice(0, 5).join(' | '));

  // 2. Снимки: время суток, без ёлки и с ёлкой
  for (const t of ['morning', 'day', 'evening', 'night']) { await open('fresh=1&tod=' + t + '&prog=2&date=' + D0); await dogIn(); await shot('1-' + t); }
  ok(!(await st()).events.includes('tree'), '14 декабря ёлки нет:', (await st()).events.join());
  for (const t of ['morning', 'night']) { await open('fresh=1&tod=' + t + '&prog=3&date=' + DT); await dogIn(); ok((await st()).events.includes('tree'), '25 декабря ёлка стоит (' + t + '):', (await st()).events.join()); await shot('2-elka-' + t); }
  await dom('[data-ev="tree"]'); let s = await say(); ok(!s.hidden && /Нового года дней: 7/.test(s.text) && s.inside, 'ёлка считает дни:', s.text); await shot('2-elka-fraza');
  await open('fresh=1&tod=day&prog=0&date=' + D0); await shot('3-vse-zakryto'); ok((await st()).challenge === null, 'пока всё закрыто, вызова дня нет');
  await open('fresh=1&tod=evening&prog=3&lang=en&date=' + D0); await shot('3-en-vecher-otkryto'); await open('fresh=1&tod=day&prog=0&lang=en&date=' + D0); await shot('3-en-zakryto');

  // 3. Открытие мест и нажатия
  for (let i = 0; i < 4; i++) { await open('fresh=1&tod=day&prog=' + i + '&date=' + D0); const o = (await st()).open.sort().join(); ok(o === WANT[i].slice().sort().join(), 'открытие ' + i + ':', o || 'ничего'); }
  await open('fresh=1&tod=day&prog=1&date=' + D0);
  await p.click('[data-place="slalom"]', { position: { x: 150, y: 60 } }); let L = await p.evaluate(() => window.__last); s = await say();
  ok(!L.open && !s.hidden && /Пруд/.test(s.text) && s.name === 'ЮЛА', 'закрытый слалом, говорит Юла:', s.text); await shot('4-fraza-zamok');
  await p.click('[data-place="air"]', { position: { x: 60, y: 60 } }); L = await p.evaluate(() => window.__last); ok(L && L.open && L.href === 'air2.html', 'открытое место ведёт на', L.href);
  const hrefs = await p.evaluate(() => window.__dvor.places.map(q => q.id + ' -> ' + q.href)); ok(hrefs.join() === 'rekord -> rekord.html,r3 -> 3na3.html,air -> air2.html,quiz -> quiz.html,slalom -> slalom.html', 'ссылки мест:', hrefs.join(', '));
  await p.goto(URL + '?fresh=1&tod=day&prog=3&date=' + D0); await p.waitForTimeout(300); await p.click('[data-place="quiz"]', { position: { x: 40, y: 20 } }).catch(() => {}); await p.waitForTimeout(500); ok(/quiz\.html$/.test(p.url()), 'переход по ссылке:', p.url().split('/').pop());

  // 4. Ребята: у каждого фразы; тот, кто спорит, открывает вызов
  await open('fresh=1&tod=day&prog=3&ev=none&date=' + D0); let S = await st(); const who = S.challenge && S.challenge.kid; ok(!!who && ['slalom', 'air', 'rekord'].includes(S.challenge.game), 'вызов дня есть:', JSON.stringify(S.challenge));
  await p.waitForFunction(() => !window.__sandbox.run.state().kids.some(k => k.walking), null, { timeout: 15000 }); await check('ребята на местах');
  for (const k of KIDS) { if (k === who) continue; await dom('[data-kid="' + k + '"]'); await p.waitForTimeout(150); s = await say(); ok(!s.hidden && s.inside && s.text.length > 3, 'фраза ' + k + ' (' + s.name + '):', s.text); if (k === 'push' || k === 'yula') await shot('5-fraza-' + k); }
  // 5. Вызов дня
  await p.click('[data-kid="' + who + '"]'); await p.waitForTimeout(150); let pan = await p.evaluate(() => { const e = document.querySelector('.dv-pan'); return e ? e.textContent : ''; }); ok(/Спорим/.test(pan), 'вызов дня:', pan); await shot('6-vyzov');
  await p.click('.dv-row .dv-b2'); ok(!(await st()).panel && (await st()).challenge.st === 'new', '«Потом» закрывает вызов, он остаётся на день');
  await p.click('[data-kid="' + who + '"]'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(900); L = await p.evaluate(() => window.__last); S = await st();
  const hrefOf = { slalom: 'slalom.html', air: 'air2.html', rekord: 'rekord.html' }; ok(L && L.open && L.challenge === S.challenge.game && L.href === hrefOf[S.challenge.game] && S.challenge.st === 'taken', 'вызов ведёт в свою игру:', L.href + ' (' + L.challenge + ')');
  await p.click('[data-kid="' + who + '"]'); await p.waitForTimeout(150); pan = await p.evaluate(() => document.querySelector('.dv-pan').textContent); ok(/получилось/.test(pan) && !(await sv()).stickers.length, 'без результата наклейки нет:', pan); await p.click('.dv-row .dv-b2');
  await p.click('#days [data-d="win"]'); await p.waitForTimeout(150); ok((await st()).challenge.result === 'win', 'переключатель песочницы отмечает победу');
  await p.click('[data-kid="' + who + '"]'); await p.waitForTimeout(200); pan = await p.evaluate(() => document.querySelector('.dv-pan').textContent); S = await st(); const V = await sv();
  ok(/НАКЛЕЙКА/.test(pan) && S.challenge.st === 'won' && V.stickers.join() === 'st-' + who && V.chal.st === 'won', 'победа даёт наклейку:', V.stickers.join() + ' | ' + pan); await shot('6-nakleyka'); await p.click('.dv-row button');
  await dom('[data-kid="' + who + '"]'); s = await say(); ok(!s.hidden && !(await st()).panel, 'после победы тот же ребёнок снова просто говорит:', s.text);
  await p.click('#days [data-d="win"]'); await open('tod=day&prog=3&ev=none&date=' + plus(D0, 1)); S = await st(); ok(S.challenge && S.challenge.st === 'new' && S.stickers.length === 1, 'на другой день новый вызов, наклейка осталась:', JSON.stringify(S.challenge));

  // 6. Собака: кличка, погладить, покормить, принести, память
  await open('fresh=1&tod=day&prog=3&ev=none&date=' + D0); await dogIn(); await check('собака без клички'); await p.click('[data-dog]', { force: true }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !!document.querySelector('.dv-pan input')), 'первая встреча: поле для клички'); await check('поле клички'); await shot('7-klichka-pole');
  ok(await p.evaluate(() => document.querySelector('.dv-row button').disabled), 'пустую кличку сохранить нельзя');
  await p.fill('.dv-pan input', '<b>Шарик!!!@#$ самый лучший пёс</b>'); let v = await p.inputValue('.dv-pan input'); ok(v.length <= 10 && !/[<>!@#$]/.test(v), 'фильтр клички (длина и знаки):', JSON.stringify(v));
  await p.fill('.dv-pan input', 'Ш'); ok(await p.evaluate(() => document.querySelector('.dv-row button').disabled), 'одна буква: мало');
  await p.fill('.dv-pan input', 'Шарик'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(200); s = await say(); S = await st();
  ok(S.dog.name === 'Шарик' && (await sv()).dog.name === 'Шарик' && s.name === 'ШАРИК', 'кличка сохранена и стоит в облачке:', s.name + ': ' + s.text); await check('собака с кличкой'); await shot('7-sobaka-klichka');
  await p.waitForTimeout(3400); await dogIn(); await p.click('[data-dog]', { force: true }); await p.waitForTimeout(200); S = await st(); ok(S.dog.acts, 'нажал на собаку: появились «погладить» и «покормить»'); await check('кнопки собаки'); await shot('7-sobaka-knopki');
  const b0 = S.dog.bond; await p.click('[data-act="pet"]'); await p.waitForTimeout(150); s = await say(); ok(/пропеллер/.test(s.text) && (await st()).dog.bond === b0 + 1, 'погладить:', s.text);
  for (let i = 0; i < 4; i++) { await p.click('[data-act="feed"]'); await p.waitForTimeout(120); } s = await say(); S = await st(); ok(S.dog.fed === 3 && /не влезет/.test(s.text), 'покормить: три раза в день, потом сыта:', s.text);
  let q = await free(SNOW); await tap(q[0], q[1]); await p.waitForFunction(() => window.__sandbox.run.state().dog.carry === 'puck', null, { timeout: 8000 }).then(() => console.log('ок: собака несёт шайбу')).catch(() => fail('собака не понесла шайбу'));
  await p.waitForFunction(() => { const d = window.__sandbox.run.state().dog; return !d.carry && d.acts; }, null, { timeout: 8000 }).catch(() => fail('собака не вернулась с шайбой')); s = await say(); ok(/шайба у твоих ног/.test(s.text), 'принесла:', s.text); await shot('7-sobaka-prinesla');
  q = await free(SNOW); await tap(q[0], q[1]); await p.waitForFunction(() => /рассыпался/.test(document.querySelector('.dv-say').textContent), null, { timeout: 8000 }).then(() => console.log('ок: второй раз летит снежок, он рассыпается')).catch(() => fail('снежок для собаки не сработал'));
  S = await st(); ok(S.dog.bond <= 2 + 5, 'за день дружба растёт не больше чем на 5 от возни:', S.dog.bond);
  // память: чем больше дней и игр, тем выше уровень и радостнее встреча
  const lv = []; for (const bond of [0, 4, 12, 30]) { await setSave({ dog: { name: 'Шарик', bond: bond, visits: bond, day: D0 } }); await open('tod=day&prog=3&ev=none&date=' + D0); await p.waitForTimeout(2600); S = await st(); s = await say(); lv.push(S.dog.level + (s.hidden ? '' : ' ' + s.text)); if (bond === 30) await shot('7-sobaka-vstrechaet'); }
  ok(/^0$/.test(lv[0]) && /^1 .*узнаёт/.test(lv[1]) && /^2 .*скачет/.test(lv[2]) && /^3 .*ни на шаг/.test(lv[3]), 'собака помнит игрока:', lv.join(' | '));
  await setSave({ dog: { name: 'Шарик', bond: 3, visits: 2, day: D0 } }); await open('tod=day&prog=3&ev=none&date=' + plus(D0, 1)); S = await st(); ok(S.dog.visits === 3 && S.dog.bond === 5 && S.dog.level === 1, 'новый день: заход засчитан, дружба выросла:', JSON.stringify([S.dog.visits, S.dog.bond, S.dog.level]));
  await p.click('[data-place="slalom"]', { position: { x: 150, y: 60 } }); await p.waitForTimeout(250); s = await say(); L = await p.evaluate(() => window.__last); ok(/бежит впереди/.test(s.text), 'собака провожает к игре:', s.text); await p.waitForTimeout(600); L = await p.evaluate(() => window.__last); ok(L && L.id === 'slalom' && L.open && (await st()).dog.plays === 1, 'и игра открывается следом');

  // 7. Снежки
  await open('fresh=1&tod=day&prog=3&ev=none&date=' + D0); await p.waitForFunction(() => !window.__sandbox.run.state().kids.some(k => k.walking), null, { timeout: 15000 });
  q = await free(SNOW); await tap(q[0], q[1]); await p.waitForTimeout(120); ok((await st()).shots === 1, 'тап по снегу: снежок летит'); await p.waitForTimeout(500); ok((await st()).lastHit === 'snow', 'снежок упал в снег под пальцем');
  await tap(296, 300); await p.waitForTimeout(650); ok((await st()).lastHit === 'branch', 'в ветку: сыплется снег'); await p.screenshot({ path: SH + '/8-vetka-' + VW + 'x' + VH + '.png' });
  await tap(227, 84); await p.waitForTimeout(650); s = await say(); S = await st(); ok(S.sosedka && s.name === 'СОСЕДКА' && s.inside, 'в окно соседки: ругается:', s.text); await shot('8-sosedka');
  S = await st(); const tgt = S.kids.find(k => k.id !== (S.challenge && S.challenge.kid) && k.id === 'val') || S.kids.find(k => k.id !== (S.challenge && S.challenge.kid));
  await p.click('[data-snowball]'); ok((await st()).armed, 'кнопка «снежок»: снежок в руке'); await check('снежок в руке');
  await p.click('[data-kid="' + tgt.id + '"]'); await p.waitForTimeout(600); s = await say(); S = await st(); ok(S.lastHit === tgt.id && !S.armed && !s.hidden, 'снежок в ребёнка (' + tgt.id + '):', s.text);
  await p.waitForFunction(() => window.__sandbox.run.state().splat, null, { timeout: 4000 }).then(() => console.log('ок: ребёнок ответил снежком')).catch(() => fail('ребёнок не ответил снежком')); await p.screenshot({ path: SH + '/8-otvet-snezhkom-' + VW + 'x' + VH + '.png' });
  await p.click('[data-snowball]'); await p.click('[data-place="quiz"]', { position: { x: 40, y: 20 } }); await p.waitForTimeout(200); L = await p.evaluate(() => window.__last || null); ok(!L, 'со снежком в руке тап по месту кидает снежок, а не уводит в игру');

  // 8. Снеговик: лепится тремя нажатиями, стоит три дня, два дня тает, потом пропадает
  await open('fresh=1&tod=day&prog=3&ev=none&date=' + D0); await check('сугроб'); for (let i = 0; i < 3; i++) { await p.click('[data-snowman]'); await p.waitForTimeout(150); if (i === 0) await shot('9-snegovik-kom'); }
  S = await st(); s = await say(); ok(S.snowman.st === 'full' && (await sv()).snow.day === D0, 'снеговик слеплен:', s.text); await shot('9-snegovik-gotov');
  const stages = []; for (let d = 1; d <= 6; d++) { await open('tod=day&prog=3&ev=none&date=' + plus(D0, d)); S = await st(); stages.push(S.snowman.st); if (d === 3 || d === 4) await shot('9-snegovik-den-' + (d + 1)); }
  ok(stages.join() === 'full,full,melt1,melt2,build,build', 'снеговик тает по дате:', stages.join(' ')); ok((await sv()).snow === null, 'растаял: можно лепить снова');

  // 9. События: каждое рисуется, нажимается и говорит
  for (const e of ['janitor', 'truck', 'cat', 'crow']) {
    await open('fresh=1&tod=day&prog=3&ev=' + e + '&date=' + D0); await p.waitForTimeout(e === 'truck' ? 4200 : 600); await check('событие ' + e); await dom('[data-ev="' + e + '"]'); await p.waitForTimeout(150); s = await say(); ok(!s.hidden && s.inside && s.text.length > 2, 'событие ' + e + ' (' + s.name + '):', s.text); await shot('10-sobytie-' + e);
  }
  await open('fresh=1&tod=day&prog=3&ev=crow&date=' + D0); S = await st(); ok(S.kids.find(k => k.id === 'sht').lost === 1, 'ворона утащила варежку Штанги'); await tap(296, 300);
  await p.waitForFunction(() => window.__sandbox.run.state().kids.find(k => k.id === 'sht').lost === 0, null, { timeout: 9000 }).then(() => console.log('ок: снежок в ветку, ворона бросила варежку, Штанга её забрал')).catch(() => fail('варежка не вернулась'));
  await open('tod=day&prog=3&ev=crow&date=' + D0); S = await st(); ok(S.ev[0].st === 'gone' && S.kids.find(k => k.id === 'sht').lost === 0, 'в этот день ворона больше не прилетает');
  await open('fresh=1&tod=night&prog=3&ev=janitor,truck,crow,cat&date=' + D0); ok((await st()).events.join() === 'cat', 'ночью дворник, машина и ворона не выходят, кот остаётся:', (await st()).events.join());

  // 10. Ночь: на улице 1–2 ребят и собака, остальные дома в окнах, один машет
  const nights = []; for (let d = 0; d < 12; d++) { await open('fresh=1&tod=night&prog=3&date=' + plus(D0, d)); S = await st(); nights.push(S.out.length); if (S.out.length < 1 || S.out.length > 2 || S.out.length + S.home.length !== 5 || !S.home.includes(S.waver)) fail('ночь ' + plus(D0, d) + ': ' + JSON.stringify([S.out, S.home, S.waver])); if (S.challenge && !S.out.includes(S.challenge.kid)) fail('ночь: тот, кто спорит, не на улице'); await check('ночь ' + d); }
  ok(nights.includes(1) && nights.includes(2), 'ночью на улице то один, то двое:', nights.join(''));
  S = await st(); ok(await p.evaluate(() => [...document.querySelectorAll('[data-kid]')].filter(e => !e.hidden).length) === S.out.length, 'кнопки есть только у тех, кто на улице');
  await p.click('[data-home="' + S.waver + '"]'); await p.waitForTimeout(150); s = await say(); ok(!s.hidden && s.inside && /дома/.test(s.text), 'из окна (' + s.name + '):', s.text); await shot('11-noch-okno');
  await open('fresh=1&tod=day&prog=3&date=' + D0); S = await st(); ok(S.out.length === 5 && !S.home.length, 'днём все пятеро во дворе');

  // 11. Английский: в облачках и окошках нет кириллицы
  await open('fresh=1&tod=night&prog=3&lang=en&date=' + DT); S = await st(); const en = [];
  for (const k of S.out) if (!S.challenge || S.challenge.kid !== k) { await dom('[data-kid="' + k + '"]'); en.push((await say()).name + ': ' + (await say()).text); }
  await dom('[data-home="' + S.waver + '"]'); en.push((await say()).text); await dom('[data-ev="tree"]'); en.push((await say()).text); await dom('[data-snowman]'); en.push((await say()).text);
  if (S.challenge) { await p.waitForTimeout(300); await dom('[data-kid="' + S.challenge.kid + '"]'); en.push(await p.evaluate(() => document.querySelector('.dv-pan').textContent)); await shot('12-en-vyzov'); await p.click('.dv-row .dv-b2'); }
  await dom('[data-dog]'); en.push(await p.evaluate(() => document.querySelector('.dv-pan').textContent + ' ' + document.querySelector('.dv-pan input').placeholder)); await shot('12-en-klichka');
  en.push(await p.evaluate(() => [...document.querySelectorAll('.dv button')].map(e => (e.getAttribute('aria-label') || '') + ' ' + e.textContent).join(' ')));
  ok(!en.some(x => /[А-Яа-яЁё]/.test(x)), 'английский без кириллицы:', en.filter(x => /[А-Яа-яЁё]/.test(x)).join(' | ') || en.slice(0, 4).join(' | '));

  await b.close(); console.log(bad.length ? 'ИТОГ: ПЛОХО ' + bad.length : 'ИТОГ: ВСЁ ХОРОШО'); process.exit(bad.length ? 1 : 0);
})();
