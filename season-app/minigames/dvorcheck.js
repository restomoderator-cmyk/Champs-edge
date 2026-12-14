// Проверка и снимки живого двора (песочница minigames/dvor.html). Запуск из season-app: node minigames/dvorcheck.js <папка для снимков> [ширина] [высота]
// Снимает утро, день, вечер, ночь, с ёлкой и без, вызов дня, собаку с кличкой, английский. Проверяет:
//   нет ошибок и запросов в сеть; зоны нажатия не меньше 44 px; подписи не вылезают и не налезают; места открываются по правилам;
//   одна компания ребят (без Белки и Кнопки), у всех фраз есть перевод; собака: кличка с фильтром, погладить, покормить, принести, память по дням;
//   снежки: в снег, в ребят (отвечают), в ветку, в окно соседки; снеговик лепится и тает по дате; события по датам и ёлка с 20 декабря по 10 января;
//   вызов дня ведёт в игру и даёт наклейку; ночью на улице 1–2 ребят, остальные в окнах;
//   кличка: фильтр плохих слов и смена; мысли собаки; пасхалка с лужей (ключ ce_dog_puddle) и примирение; много целей для снежка;
//   наклейки вещей и экран «Шкафчик» с героем из спрайта художника; праздники, ночные события, редкие гости (от снежка перебегают, но остаются);
//   погода дня: пять видов, ключ ce_weather_today, геолокация (округление до 0.1, запрос только в open-meteo.com, координаты нигде не хранятся), отказ и нет сети.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const SH = process.argv[2] || '/tmp/dvor-shots', VW = +process.argv[3] || 390, VH = +process.argv[4] || 844; fs.mkdirSync(SH, { recursive: true });
const URL = 'file://' + path.join(__dirname, 'dvor.html'); const bad = []; const fail = m => { bad.push(m); console.log('  ПЛОХО', m); }; const ok = (c, m, extra) => { if (c) console.log('ок:', m, extra === undefined ? '' : extra); else fail(m + (extra === undefined ? '' : ' ' + extra)); };
const WANT = [[], ['air', 'quiz'], ['air', 'quiz', 'slalom'], ['rekord', 'r3', 'air', 'quiz', 'slalom']];
const KIDS = ['sht', 'val', 'push', 'rik', 'yula'], D0 = '2026-12-14', DT = '2026-12-25';
const COMMON = ['valenok', 'puck', 'lamp', 'dog', 'snowman', 'stick', 'skates', 'mitten', 'can', 'thermos', 'whistle', 'sled'], RARE = ['snegir', 'ezh', 'horse', 'moroz'], WX = ['clear', 'snow', 'blizzard', 'frost', 'thaw'];
const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
(async () => {
  for (const f of ['dvor-next.js', 'dvor.html', 'dvorcheck.js']) { const s = fs.readFileSync(path.join(__dirname, f), 'utf8'); if (s.includes(String.fromCharCode(0x2014))) fail(f + ': длинное тире'); if (f !== 'dvorcheck.js' && /Белк|БЕЛК|КНОПКА|'bel'|'knp'/.test(s)) fail(f + ': остались Белка или Кнопка'); }
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true });
  const p = await c.newPage(); p.on('pageerror', e => fail('ошибка страницы: ' + e.message)); let netOff = false;   // пока проверка сама рвёт связь со службой погоды, браузер пишет в консоль про несостоявшийся запрос: это не ошибка двора
  p.on('console', m => { if (m.type() === 'error' && /dvor\.html/.test(p.url()) && !(netOff && /Failed to load resource: net::ERR_FAILED/.test(m.text()))) fail('консоль: ' + m.text()); });
  let netOk = false; const net = [];   // в сеть можно только в проверке погоды и только в open-meteo.com
  p.on('request', r => { const u = r.url(); if (/^(file|data|about|blob):/.test(u)) return; net.push(u); if (!(netOk && /^https:\/\/api\.open-meteo\.com\//.test(u))) fail('запрос в сеть: ' + u); });
  // погода по умолчанию задана (wx=snow), чтобы вопрос про геолокацию не мешал остальным проверкам; wx=auto: погода дня
  const open = async q => { await p.goto(URL + '?stay=1&' + (/(^|&)wx=/.test(q) ? '' : 'wx=snow&') + q); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(450); };
  const st = () => p.evaluate(() => window.__sandbox.run.state());
  const sv = () => p.evaluate(() => JSON.parse(localStorage.getItem('ce-dvor-save') || '{}'));
  const setSave = v => p.evaluate(v => localStorage.setItem('ce-dvor-save', JSON.stringify(v)), v);
  const say = () => p.evaluate(() => { const e = document.querySelector('.dv-say'), g = e.getBoundingClientRect(), r = document.querySelector('.dv').getBoundingClientRect(); return { hidden: e.hidden, name: e.firstChild ? e.firstChild.textContent : '', text: e.childNodes[1] ? e.childNodes[1].textContent : '', inside: g.left >= r.left - 0.5 && g.right <= r.right + 0.5 && g.top >= r.top - 0.5 && g.bottom <= r.bottom + 0.5 }; });
  const dom = sel => p.evaluate(s => document.querySelector(s).click(), sel);
  // нажатие по точке двора в его единицах (320 на 480); free: первая из точек, где под пальцем холст, а не кнопка
  const xy = (x, y) => p.evaluate(a => { const r = document.querySelector('.dv').getBoundingClientRect(); return [r.left + a[0] / 320 * r.width, r.top + a[1] / 480 * r.height]; }, [x, y]);
  const tap = async (x, y) => { const q = await xy(x, y); await p.mouse.click(q[0], q[1]); };
  const free = async list => { for (const q of list) { const a = await xy(q[0], q[1]); if (await p.evaluate(a => document.elementFromPoint(a[0], a[1]).tagName === 'CANVAS', a)) return q; } return null; };
  const SNOW = [[226, 300], [236, 290], [280, 366], [200, 352]];
  const ls = k => p.evaluate(k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, k);
  const pan = () => p.evaluate(() => { const e = document.querySelector('.dv-pan'); return e ? e.textContent : ''; });
  // снежок в точку двора: взять снежок кнопкой и кинуть (так он долетает и до мест под кнопками)
  const ball = async (x, y) => { await p.click('[data-snowball]'); await tap(x, y); await p.waitForTimeout(650); return (await st()).lastHit; };
  const dogIn = () => p.waitForFunction(() => { const d = window.__sandbox.run.state().dog; return d.x > 40 && d.x < 280; }, null, { timeout: 20000 });
  const geom = () => p.evaluate(() => { const q = e => { const g = e.getBoundingClientRect(); return [g.left, g.top, g.right, g.bottom].map(v => Math.round(v * 10) / 10); }; const de = document.documentElement, vis = e => !e.hidden && e.getBoundingClientRect().width > 0;
    const nm = e => e.getAttribute('data-place') || e.getAttribute('data-kid') || e.getAttribute('data-ev') || e.getAttribute('data-act') || e.getAttribute('data-st') || (e.hasAttribute('data-locker') ? 'шкафчик' : e.hasAttribute('data-wx') ? 'погода' : null) || (e.hasAttribute('data-home') ? 'окно ' + e.getAttribute('data-home') : e.hasAttribute('data-dog') ? 'собака' : e.hasAttribute('data-snowman') ? 'снеговик' : e.hasAttribute('data-snowball') ? 'снежок' : e.textContent.slice(0, 12));
    return { sw: de.scrollWidth, sh: de.scrollHeight, iw: innerWidth, ih: innerHeight, root: q(document.querySelector('.dv')),
      hit: [...document.querySelectorAll('.dv button, .dv input')].filter(vis).map(e => [nm(e), q(e)]),
      lb: [...document.querySelectorAll('.dv-lb')].map(e => [e.parentNode.getAttribute('data-place'), q(e)]), ctl: [...document.querySelectorAll('.grid button, #lang')].filter(vis).map(e => [e.textContent.slice(0, 12), q(e)]) }; });
  const check = async n => { const g = await geom(); const R = g.root;
    if (g.sw > g.iw) fail(n + ': горизонтальная прокрутка'); if (g.sh > g.ih && g.ih >= 800) fail(n + ': страница выше экрана ' + g.sh + '>' + g.ih);
    g.hit.concat(g.ctl).forEach(h => { const w = h[1][2] - h[1][0], hh = h[1][3] - h[1][1]; if (w < 43.9 || hh < 43.9) fail(n + ': мало для пальца ' + h[0] + ' ' + w.toFixed(0) + 'x' + hh.toFixed(0)); });
    g.lb.forEach(l => { if (l[1][0] < R[0] - 0.5 || l[1][2] > R[2] + 0.5 || l[1][1] < R[1] || l[1][3] > R[3]) fail(n + ': подпись за краем ' + l[0] + ' ' + l[1]); });
    for (let i = 0; i < g.lb.length; i++) for (let j = i + 1; j < g.lb.length; j++) { const a = g.lb[i][1], q = g.lb[j][1]; if (a[0] < q[2] && q[0] < a[2] && a[1] < q[3] && q[1] < a[3]) fail(n + ': подписи налезли ' + g.lb[i][0] + ' и ' + g.lb[j][0]); }
    return g; };
  const shot = async n => { await check(n); await p.screenshot({ path: SH + '/' + n + '-' + VW + 'x' + VH + '.png' }); console.log('снимок', n); };

  // 1. Таблицы без браузера: события по датам, ёлка, переводы
  await open('fresh=1&tod=day&prog=3&date=' + D0);
  const tbl = await p.evaluate(() => { const D = window.__dvor, DAYP = ['janitor', 'truck', 'cat', 'crow'], NIGHT = D.events.filter(e => e.night).map(e => e.id), GUEST = D.events.filter(e => e.guest).map(e => e.id), out = { tree: [], cnt: {}, badN: [], same: true, miss: [], ids: D.kids.map(k => k.id), evs: D.events.map(e => e.id), salut: [], blini: [], bday: [], night: {}, guest: {}, guestBad: [], wx: {} };
    const weeks = {};
    for (let i = 0; i < 400; i++) { const d = new Date(Date.UTC(2026, 6, 1) + i * 864e5).toISOString().slice(0, 10), e = D.eventsFor(d), dayp = e.filter(x => DAYP.includes(x)), ni = e.filter(x => NIGHT.includes(x)), gu = e.filter(x => GUEST.includes(x)), hol = D.holidays(d); if (e.indexOf('tree') >= 0) out.tree.push(d);
      ['salut', 'blini', 'bday'].forEach(h => { if (e.includes(h)) out[h].push(d); });
      if (dayp.length < 1 || dayp.length > 2 || (hol.length && dayp.length !== 1) || ni.length !== 1 || gu.length > 1 || new Set(e).size !== e.length) out.badN.push(d + ':' + e); if (D.eventsFor(d).join() !== e.join()) out.same = false; dayp.forEach(x => out.cnt[x] = (out.cnt[x] || 0) + 1);
      out.night[ni[0]] = (out.night[ni[0]] || 0) + 1; out.wx[D.weatherByDate(d)] = (out.wx[D.weatherByDate(d)] || 0) + 1; if (D.weatherByDate(d) !== D.weatherByDate(d)) out.same = false;
      const wk = Math.floor((Math.round(Date.parse(d + 'T00:00:00Z') / 864e5) + 3) / 7); if (gu.length) { out.guest[gu[0]] = (out.guest[gu[0]] || 0) + 1; weeks[wk] = (weeks[wk] || 0) + 1; if ((gu[0] === 'moroz') !== D.inRange(d, [12, 15], [1, 14])) out.guestBad.push(d + ':' + gu[0]); } }
    out.weekMax = Math.max.apply(null, Object.keys(weeks).map(k => weeks[k])); out.weeks = Object.keys(weeks).length;
    out.masl = [D.masl('2026-02-15'), D.masl('2026-02-16'), D.masl('2026-02-22'), D.masl('2026-02-23'), D.masl('2027-03-08'), D.masl('2027-03-14'), D.masl('2027-03-15')].join();
    out.meteo = [[{ temperature_2m: -3, weather_code: 73, wind_speed_10m: 10 }, 'snow'], [{ temperature_2m: -3, weather_code: 73, wind_speed_10m: 40 }, 'blizzard'], [{ temperature_2m: -8, weather_code: 86, wind_speed_10m: 5 }, 'blizzard'], [{ temperature_2m: -22, weather_code: 0, wind_speed_10m: 3 }, 'frost'],
      [{ temperature_2m: 3, weather_code: 3, wind_speed_10m: 3 }, 'thaw'], [{ temperature_2m: -1, weather_code: 61, wind_speed_10m: 3 }, 'thaw'], [{ temperature_2m: -5, weather_code: 1, wind_speed_10m: 3 }, 'clear'], [{ temperature_2m: -5, weather_code: 3, wind_speed_10m: 3 }, 'snow'], [{}, ''], [null, '']].filter(q => D.weatherFromMeteo(q[0]) !== q[1]).map(q => JSON.stringify(q));
    out.good = ['Шарик', 'Бобик', 'Рекс', 'Дружок', 'Барбос', 'Тузик', 'Пушок', 'Мухтар', 'Жучка', 'Хлебушек', 'Мудрый', 'Себастьян', 'Шерхан', 'Мандарин', 'Rex', 'Buddy', 'Lassie', 'Bobik', 'Max', 'Snoopy', 'Санта', 'Сосиска', 'Страх'].filter(D.badName);
    out.bad = ['Хуй', 'хУууй', 'xyй', 'Пизда', 'сука', 'Сучка', 'Жопа', 'Говно', 'fuck', 'FuCk', 'sh1t', 'Bitch', 'Дебил', 'pizda', 'Хер', 'п1зда', 'ass', 'Гитлер', 'mudak', 'х-у-й', 'x u y'].filter(x => !D.badName(x));
    out.st = D.stickers.map(q => q.id + (q.rare ? '*' : '')).join(); out.sht = [D.kids[0].coat, D.kids[0].coat2, D.kids[0].pants].join();
    const need = []; D.kids.forEach(k => { const s = k.say; need.push(k.name, s.morning, s.day, s.evening, s.night, s.lock, s.snow, s.home); s.gen.forEach(x => need.push(x)); });
    D.events.forEach(e => { need.push(e.name); (e.say || []).forEach(x => need.push(x)); if (e.thanks) need.push(e.thanks); if (e.hitSay) need.push(e.hitSay); });
    D.stickers.forEach(q => need.push(q.name)); ['morning', 'day', 'evening', 'night', 'lv', 'sulk'].forEach(k => D.think[k].forEach(x => need.push(x))); Object.keys(D.think.wx).forEach(k => need.push(D.think.wx[k])); Object.keys(D.weatherNames).forEach(k => need.push(D.weatherNames[k]));
    Object.keys(D.cht).forEach(k => need.push(D.cht[k])); D.sos.say.forEach(x => need.push(x)); need.push(D.sos.other, D.bdaySay, D.guestHit);
    ['КЛИЧКА', 'НОВАЯ КЛИЧКА', 'ШКАФЧИК', '← ДВОР', 'Пустое место', 'РЕДКАЯ НАКЛЕЙКА', 'Эта наклейка уже на шкафчике.', 'ПОГОДА', 'ПОГОДА ВО ДВОРЕ', 'Сегодня во дворе: ', 'РАЗРЕШИТЬ', 'НЕ НАДО', 'Как за окном: ', 'Погода не ответила. Сегодня она по календарю двора: ', 'С днём рождения, ',
      'Разрешить телефону узнать, где ты, чтобы погода во дворе была как у тебя за окном?', 'Место не сохраняется. В службу погоды уходит только округлённая точка.', 'Обычная наклейка. Дают ребята за вызов дня.', 'Редкая наклейка от гостя двора.', 'Пусто. Выиграй вызов дня у ребят.', 'Пусто. Редкий гость заходит раз в неделю. Успей нажать.',
      'СОСУЛЬКА', 'ВОРОБЬИ', 'ТАБЛИЧКА', 'ФОНАРЬ', 'ТЕЛЕВИЗОР', 'ОКНО', 'МИШЕНЬ', 'ГАРАЖ', 'Дзынь! Вдребезги.', 'Чирик! Разлетелись.', 'Дзынь! Дом номер пять звенит.', 'Дзынь! Закачался.', 'Пш-ш-ш! Помехи.', 'Эй! Самый момент был!', 'В яблочко! Дзынь!', 'Штангу сбили! Ставь на место.', 'Бум-м-м! Железо гудит.', 'Мяу! Я за гараж.',
      'Желание загадано! Никому не говори.', 'Желание уже летит. Жди.', 'Бзз. Контакт отходит. Стукни ещё.', 'Щёлк! Горит ровно.'].forEach(x => need.push(x)); D.chal.forEach(q => need.push(q.ask)); Object.keys(D.snow.say).forEach(k => need.push(D.snow.say[k]));
    ['bark', 'greet'].forEach(k => D.dog[k].forEach(x => x && need.push(x))); ['attn', 'pet', 'feed', 'full', 'puck', 'ball', 'escort', 'snow', 'named', 'cat', 'name', 'bad', 'warn', 'offend', 'puddle', 'sulkHit', 'peace'].forEach(k => need.push(D.dog[k]));
    need.forEach(x => { if (!D.en[x]) out.miss.push(x); }); Object.keys(D.en).forEach(k => { if (/[А-Яа-яЁё]/.test(D.en[k])) out.miss.push('кириллица в переводе: ' + k); }); return out; });
  ok(tbl.ids.join() === KIDS.join(), 'одна компания ребят:', tbl.ids.join());
  ok(['janitor', 'truck', 'cat', 'crow', 'tree', 'salut', 'blini', 'bday', 'stars', 'aurora', 'flicker', 'neighbor', 'snegir', 'ezh', 'horse', 'moroz'].every(e => tbl.evs.includes(e)), 'таблица событий:', tbl.evs.join());
  ok(tbl.tree.length === 22 && tbl.tree[0] === '2026-12-20' && tbl.tree[21] === '2027-01-10', 'ёлка стоит с 20 декабря по 10 января:', tbl.tree[0] + ' .. ' + tbl.tree[tbl.tree.length - 1] + ', дней ' + tbl.tree.length);
  ok(!tbl.badN.length && tbl.same, 'каждый день одно или два дневных события (в праздник одно), одно ночное и не больше одного гостя; по дате одинаково', tbl.badN.slice(0, 3).join(' '));
  ok(tbl.salut.join() === '2026-12-31,2027-01-01,2027-01-02', 'салют с 31 декабря по 2 января:', tbl.salut.join());
  ok(tbl.blini.join() === '2027-03-08,2027-03-09,2027-03-10,2027-03-11,2027-03-12,2027-03-13,2027-03-14' && tbl.masl === 'false,true,true,false,true,true,false', 'Масленица: неделя перед Прощёным воскресеньем (2026: 16–22 февраля, 2027: 8–14 марта):', tbl.blini[0] + ' .. ' + tbl.blini[6]);
  ok(tbl.bday.length === 6 || tbl.bday.length === 5, 'дни рождения ребят в календаре:', tbl.bday.join(' '));
  ok(['stars', 'aurora', 'flicker', 'neighbor'].every(e => tbl.night[e] > 30), 'ночные события выпадают все:', JSON.stringify(tbl.night));
  ok(tbl.weekMax === 1 && tbl.weeks >= 50 && !tbl.guestBad.length && RARE.every(g => tbl.guest[g] > 0), 'редкий гость раз в неделю, Дед Мороз только с 15 декабря по 14 января:', JSON.stringify(tbl.guest) + ' недель ' + tbl.weeks + ' ' + tbl.guestBad.join());
  ok(WX.every(w => tbl.wx[w] > 20), 'погода по дате: все пять видов выпадают:', JSON.stringify(tbl.wx));
  ok(!tbl.meteo.length, 'ответ службы погоды переводится в вид погоды двора', tbl.meteo.join(' '));
  ok(!tbl.good.length && !tbl.bad.length, 'фильтр клички: плохие слова RU и EN не проходят, обычные клички проходят', 'зря закрыты: ' + tbl.good.join() + '; прошли: ' + tbl.bad.join());
  ok(tbl.st === COMMON.concat(RARE.map(x => x + '*')).join(), 'наклейки: 12 обычных и 4 редких:', tbl.st);
  ok(tbl.sht === '#2ce8f5,#1d979f,#3a4466', 'куртка Штанги в цветах спрайта художника ch_barbell_stand.png:', tbl.sht);
  ok(/c1 = '#181425', c2 = '#3a4466'/.test(fs.readFileSync(path.join(__dirname, 'dvor-next.js'), 'utf8')), 'кот чёрный');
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
  await p.goto(URL + '?fresh=1&wx=snow&tod=day&prog=3&date=' + D0); await p.waitForTimeout(300); await p.click('[data-place="quiz"]', { position: { x: 40, y: 20 } }).catch(() => {}); await p.waitForTimeout(500); ok(/quiz\.html$/.test(p.url()), 'переход по ссылке:', p.url().split('/').pop());

  // 4. Ребята: у каждого фразы; тот, кто спорит, открывает вызов
  await open('fresh=1&tod=day&prog=3&ev=none&date=' + D0); let S = await st(); const who = S.challenge && S.challenge.kid; ok(!!who && ['slalom', 'air', 'rekord'].includes(S.challenge.game), 'вызов дня есть:', JSON.stringify(S.challenge));
  await p.waitForFunction(() => !window.__sandbox.run.state().kids.some(k => k.walking), null, { timeout: 15000 }); await check('ребята на местах');
  for (const k of KIDS) { if (k === who) continue; await dom('[data-kid="' + k + '"]'); await p.waitForTimeout(150); s = await say(); ok(!s.hidden && s.inside && s.text.length > 3, 'фраза ' + k + ' (' + s.name + '):', s.text); if (k === 'push' || k === 'yula') await shot('5-fraza-' + k); }
  // 5. Вызов дня
  await p.click('[data-kid="' + who + '"]'); await p.waitForTimeout(150); let pn = await pan(); ok(/Спорим/.test(pn), 'вызов дня:', pn); await shot('6-vyzov');
  await p.click('.dv-row .dv-b2'); ok(!(await st()).panel && (await st()).challenge.st === 'new', '«Потом» закрывает вызов, он остаётся на день');
  await p.click('[data-kid="' + who + '"]'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(900); L = await p.evaluate(() => window.__last); S = await st();
  const hrefOf = { slalom: 'slalom.html', air: 'air2.html', rekord: 'rekord.html' }; ok(L && L.open && L.challenge === S.challenge.game && L.href === hrefOf[S.challenge.game] && S.challenge.st === 'taken', 'вызов ведёт в свою игру:', L.href + ' (' + L.challenge + ')');
  await p.click('[data-kid="' + who + '"]'); await p.waitForTimeout(150); pn = await pan(); ok(/получилось/.test(pn) && !(await sv()).stickers.length, 'без результата наклейки нет:', pn); await p.click('.dv-row .dv-b2');
  await dom('#days [data-d="win"]'); await p.waitForTimeout(150); ok((await st()).challenge.result === 'win', 'переключатель песочницы отмечает победу');
  await p.click('[data-kid="' + who + '"]'); await p.waitForTimeout(200); pn = await pan(); S = await st(); const V = await sv();
  ok(/^НАКЛЕЙКА: /.test(pn) && S.challenge.st === 'won' && V.stickers.length === 1 && COMMON.includes(V.stickers[0]) && V.chal.st === 'won' && await p.evaluate(() => !!document.querySelector('.dv-pan canvas')), 'победа даёт наклейку с вещью двора:', V.stickers.join() + ' | ' + pn); await check('наклейка'); await shot('6-nakleyka'); await p.click('.dv-row button');
  await dom('[data-kid="' + who + '"]'); s = await say(); ok(!s.hidden && !(await st()).panel, 'после победы тот же ребёнок снова просто говорит:', s.text);
  await dom('#days [data-d="win"]'); await open('tod=day&prog=3&ev=none&date=' + plus(D0, 1)); S = await st(); ok(S.challenge && S.challenge.st === 'new' && S.stickers.length === 1, 'на другой день новый вызов, наклейка осталась:', JSON.stringify(S.challenge));

  // 6. Собака: кличка, погладить, покормить, принести, память
  await open('fresh=1&tod=day&prog=3&ev=none&date=' + D0); await dogIn(); await check('собака без клички'); await p.click('[data-dog]', { force: true }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !!document.querySelector('.dv-pan input')), 'первая встреча: поле для клички'); await check('поле клички'); await shot('7-klichka-pole');
  ok(await p.evaluate(() => document.querySelector('.dv-row button').disabled), 'пустую кличку сохранить нельзя');
  await p.fill('.dv-pan input', '<b>Шарик!!!@#$ самый лучший пёс</b>'); let v = await p.inputValue('.dv-pan input'); ok(v.length <= 10 && !/[<>!@#$]/.test(v), 'фильтр клички (длина и знаки):', JSON.stringify(v));
  await p.fill('.dv-pan input', 'Ш'); ok(await p.evaluate(() => document.querySelector('.dv-row button').disabled), 'одна буква: мало');
  await p.fill('.dv-pan input', 'Шарик'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(200); s = await say(); S = await st();
  ok(S.dog.name === 'Шарик' && (await sv()).dog.name === 'Шарик' && s.name === 'ШАРИК', 'кличка сохранена и стоит в облачке:', s.name + ': ' + s.text); await check('собака с кличкой'); await shot('7-sobaka-klichka');
  await p.waitForTimeout(3400); await dogIn(); await p.click('[data-dog]', { force: true }); await p.waitForTimeout(200); S = await st(); ok(S.dog.acts, 'нажал на собаку: появились «погладить» и «покормить»'); await check('кнопки собаки'); await shot('7-sobaka-knopki');
  const b0 = S.dog.bond; await p.click('[data-act="pet"]'); await p.waitForTimeout(150); s = await say(); ok(/за ухом/.test(s.text) && (await st()).dog.bond === b0 + 1, 'погладить:', s.text);
  for (let i = 0; i < 4; i++) { await p.click('[data-act="feed"]'); await p.waitForTimeout(120); } s = await say(); S = await st(); ok(S.dog.fed === 3 && /не влезет/.test(s.text), 'покормить: три раза в день, потом сыта:', s.text);
  let q = await free(SNOW); await tap(q[0], q[1]); await p.waitForFunction(() => window.__sandbox.run.state().dog.carry === 'puck', null, { timeout: 8000 }).then(() => console.log('ок: собака несёт шайбу')).catch(() => fail('собака не понесла шайбу'));
  await p.waitForFunction(() => { const d = window.__sandbox.run.state().dog; return !d.carry && d.acts; }, null, { timeout: 8000 }).catch(() => fail('собака не вернулась с шайбой')); s = await say(); ok(/Вот шайба/.test(s.text), 'принесла:', s.text); await shot('7-sobaka-prinesla');
  q = await free(SNOW); await tap(q[0], q[1]); await p.waitForFunction(() => /рассыпался/.test(document.querySelector('.dv-say').textContent), null, { timeout: 8000 }).then(() => console.log('ок: второй раз летит снежок, он рассыпается')).catch(() => fail('снежок для собаки не сработал'));
  S = await st(); ok(S.dog.bond <= 2 + 5, 'за день дружба растёт не больше чем на 5 от возни:', S.dog.bond);
  // память: чем больше дней и игр, тем выше уровень и радостнее встреча
  const lv = []; for (const bond of [0, 4, 12, 30]) { await setSave({ dog: { name: 'Шарик', bond: bond, visits: bond, day: D0 } }); await open('tod=day&prog=3&ev=none&date=' + D0); await p.waitForTimeout(2600); S = await st(); s = await say(); lv.push(S.dog.level + (s.hidden ? '' : ' ' + s.text)); if (bond === 30) await shot('7-sobaka-vstrechaet'); }
  ok(/^0$/.test(lv[0]) && /^1 О, ты пришёл/.test(lv[1]) && /^2 Ура, ты пришёл/.test(lv[2]) && /^3 Мой человек/.test(lv[3]), 'собака помнит игрока:', lv.join(' | '));
  await setSave({ dog: { name: 'Шарик', bond: 3, visits: 2, day: D0 } }); await open('tod=day&prog=3&ev=none&date=' + plus(D0, 1)); S = await st(); ok(S.dog.visits === 3 && S.dog.bond === 5 && S.dog.level === 1, 'новый день: заход засчитан, дружба выросла:', JSON.stringify([S.dog.visits, S.dog.bond, S.dog.level]));
  await p.click('[data-place="slalom"]', { position: { x: 150, y: 60 } }); await p.waitForTimeout(250); s = await say(); L = await p.evaluate(() => window.__last); ok(/За мной/.test(s.text), 'собака провожает к игре:', s.text); await p.waitForTimeout(600); L = await p.evaluate(() => window.__last); ok(L && L.id === 'slalom' && L.open && (await st()).dog.plays === 1, 'и игра открывается следом');

  // 7. Снежки
  await open('fresh=1&tod=day&prog=3&ev=none&date=' + D0); await p.waitForFunction(() => !window.__sandbox.run.state().kids.some(k => k.walking), null, { timeout: 15000 });
  q = await free(SNOW); await tap(q[0], q[1]); await p.waitForTimeout(120); ok((await st()).shots === 1, 'тап по снегу: снежок летит'); await p.waitForTimeout(500); ok((await st()).lastHit === 'snow', 'снежок упал в снег под пальцем');
  await tap(296, 300); await p.waitForTimeout(650); ok((await st()).lastHit === 'branch', 'в ветку: сыплется снег'); await p.screenshot({ path: SH + '/8-vetka-' + VW + 'x' + VH + '.png' });
  await tap(227, 84); await p.waitForTimeout(650); s = await say(); S = await st(); ok(S.sosedka && S.lastHit === 'sos' && s.name === 'СОСЕДКА' && s.inside, 'в окно соседки: ругается:', s.text); await shot('8-sosedka');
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
  if (S.challenge) { await p.waitForTimeout(300); await dom('[data-kid="' + S.challenge.kid + '"]'); en.push(await pan()); await shot('12-en-vyzov'); await p.click('.dv-row .dv-b2'); }
  await dom('[data-dog]'); en.push(await p.evaluate(() => document.querySelector('.dv-pan').textContent + ' ' + document.querySelector('.dv-pan input').placeholder)); await shot('12-en-klichka');
  en.push(await p.evaluate(() => [...document.querySelectorAll('.dv button')].map(e => (e.getAttribute('aria-label') || '') + ' ' + e.textContent).join(' ')));
  ok(!en.some(x => /[А-Яа-яЁё]/.test(x)), 'английский без кириллицы:', en.filter(x => /[А-Яа-яЁё]/.test(x)).join(' | ') || en.slice(0, 4).join(' | '));

  // 12. Кличка: плохое слово не проходит («Дед такую кличку не одобрит»), кличку можно сменить
  await open('fresh=1&tod=day&prog=3&ev=none&date=' + D0); await dogIn(); await p.click('[data-dog]', { force: true }); await p.waitForTimeout(150);
  for (const w of ['Сучка', 'FUCK', 'xyй']) { await p.fill('.dv-pan input', w); await p.click('.dv-row button:first-child'); await p.waitForTimeout(120); pn = await pan(); if (!/Дед такую кличку не одобрит/.test(pn) || (await sv()).dog.name) fail('плохая кличка прошла: ' + w); }
  ok(/Дед такую кличку не одобрит/.test(pn) && await p.evaluate(() => document.querySelector('.dv-pan small').className === 'dv-bad' && document.querySelector('.dv-pan input').value === ''), 'плохая кличка: отказ и пустое поле:', pn); await check('отказ клички'); await shot('13-klichka-otkaz');
  await p.fill('.dv-pan input', 'Бублик'); ok(await p.evaluate(() => document.querySelector('.dv-pan small').className === ''), 'начал вводить заново: подсказка вернулась'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(200); ok((await sv()).dog.name === 'Бублик', 'хорошая кличка после отказа сохраняется');
  await p.waitForTimeout(3400); await dogIn(); await p.click('[data-dog]', { force: true }); await p.waitForTimeout(200); await check('три кнопки собаки'); ok(await p.evaluate(() => !document.querySelector('[data-act="name"]').hidden), 'у собаки есть кнопка «КЛИЧКА»'); await shot('13-sobaka-tri-knopki');
  await p.click('[data-act="name"]'); await p.waitForTimeout(150); pn = await pan(); ok(/НОВАЯ КЛИЧКА/.test(pn) && await p.inputValue('.dv-pan input') === 'Бублик', 'смена клички: окно с прежней кличкой'); await p.fill('.dv-pan input', 'Жопа'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(120); ok((await sv()).dog.name === 'Бублик', 'при смене фильтр тоже работает');
  await p.fill('.dv-pan input', 'Гром'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(200); s = await say(); ok((await sv()).dog.name === 'Гром' && s.name === 'ГРОМ', 'кличка сменена:', s.name + ': ' + s.text);
  ok(Object.keys(await p.evaluate(() => Object.assign({}, localStorage))).every(k => /^ce[-_]/.test(k)), 'кличка лежит только в localStorage устройства', Object.keys(await p.evaluate(() => Object.assign({}, localStorage))).join());

  // 13. Мысли собаки: короткие пузыри по уровню дружбы, времени суток и погоде
  const pools = await p.evaluate(() => { const T = window.__dvor.think; return { morning: T.morning, night: T.night, lv: T.lv, wx: T.wx }; });
  for (const [tod, wx, bond] of [['morning', 'frost', 0], ['night', 'thaw', 30]]) {
    await setSave({ dog: { name: 'Гром', bond: bond, visits: 3, day: D0 } }); await open('tod=' + tod + '&prog=3&ev=none&wx=' + wx + '&date=' + D0); const seen = [];
    for (let i = 0; i < 3; i++) { await p.waitForFunction(seen => { const e = document.querySelector('.dv-say'); return !e.hidden && e.firstChild.textContent === 'ГРОМ' && !seen.includes(e.childNodes[1].textContent) && !/пришёл/.test(e.childNodes[1].textContent); }, seen, { timeout: 40000 }).catch(() => fail('собака молчит (' + tod + ')')); s = await say(); seen.push(s.text); if (i === 0) await shot('14-mysl-' + tod); }
    const pool = pools[tod].concat([pools.lv[bond ? 3 : 0], pools.wx[wx]]); ok(seen.length === 3 && seen.every(x => pool.includes(x)) && s.inside, 'мысли собаки (' + tod + ', ' + wx + ', уровень ' + (bond ? 3 : 0) + '):', seen.join(' | '));
  }

  // 14. Пасхалка: три снежка в собаку за день, обида, лужа на пруду (ключ ce_dog_puddle), сидит спиной; погладить или покормить: мир
  await setSave({ dog: { name: 'Гром', bond: 3, visits: 2, day: D0 } }); await open('tod=day&prog=3&ev=none&date=' + D0); await dogIn(); ok((await ls('ce_dog_puddle')) === null && !(await st()).puddle, 'сначала лужи нет');
  const hits = []; for (let i = 0; i < 3; i++) { await dogIn(); await p.click('[data-snowball]'); await p.click('[data-dog]', { force: true }); await p.waitForFunction(n => window.__sandbox.run.state().dog.hits === n || window.__sandbox.run.state().dog.sulk, i + 1, { timeout: 4000 }).catch(() => fail('снежок не попал в собаку ' + (i + 1))); s = await say(); hits.push(s.text); await p.waitForTimeout(i < 2 ? 2900 : 0); }
  S = await st(); ok(S.dog.sulk && S.lastHit === 'dog' && /Снежок мой/.test(hits[0]) && /обида/.test(hits[1]) && /Обида/.test(hits[2]), 'три снежка в собаку: обиделась:', hits.join(' | '));
  await p.waitForFunction(() => window.__sandbox.run.state().puddle, null, { timeout: 15000 }).catch(() => fail('лужа не появилась')); let pud = await ls('ce_dog_puddle'); s = await say();
  ok(pud && pud.active === true && typeof pud.at === 'number' && Math.abs(pud.at - Date.now()) < 60000 && Object.keys(pud).sort().join() === 'active,at,dog' && pud.dog === 'Гром', 'лужа записана для слалома вместе с кличкой: ce_dog_puddle =', JSON.stringify(pud) + ' | ' + s.text); await p.screenshot({ path: SH + '/15-luzha-' + VW + 'x' + VH + '.png' });
  await p.waitForFunction(() => { const d = window.__sandbox.run.state().dog; return d.back && !d.busy; }, null, { timeout: 15000 }).catch(() => fail('собака не отвернулась')); await check('собака обижена'); await shot('15-obida-spinoy');
  await p.click('[data-dog]', { force: true }); await p.waitForTimeout(200); S = await st(); s = await say(); ok(S.dog.acts && S.dog.sulk && S.dog.back, 'обиженную можно гладить и кормить, она пока спиной:', s.text);
  await p.click('[data-act="pet"]'); await p.waitForTimeout(250); S = await st(); s = await say(); pud = await ls('ce_dog_puddle'); ok(!S.dog.sulk && !S.dog.back && /Мир/.test(s.text) && !(await sv()).dog.sulk && pud && pud.active, 'погладил: обида снята, лужа остаётся слалому:', s.text); await shot('15-mir');
  await setSave({ dog: { name: 'Гром', bond: 3, visits: 2, day: D0, sulk: 1 } }); await open('tod=evening&prog=3&ev=none&date=' + plus(D0, 1)); await p.waitForTimeout(400); S = await st(); ok(S.dog.sulk && S.dog.back && S.puddle, 'обида и лужа переживают перезагрузку и ночь');
  await p.click('[data-place="slalom"]', { position: { x: 150, y: 60 } }); await p.waitForTimeout(300); L = await p.evaluate(() => window.__last); ok(L && L.id === 'slalom' && L.open && !/За мной/.test((await say()).text || ''), 'обиженная собака к игре не провожает');
  await p.click('[data-dog]', { force: true }); await p.waitForTimeout(200); await p.click('[data-act="feed"]'); await p.waitForTimeout(250); S = await st(); ok(!S.dog.sulk && !S.dog.back, 'покормил: тоже мир');
  await p.evaluate(() => localStorage.setItem('ce_dog_puddle', JSON.stringify({ at: 1, active: false }))); await open('tod=day&prog=3&ev=none&date=' + plus(D0, 1)); ok(!(await st()).puddle, 'слалом погасил лужу (active: false): во дворе её больше нет'); await p.evaluate(() => localStorage.removeItem('ce_dog_puddle'));
  // собака без клички: в ключе лужи поля dog нет
  await setSave({ dog: { bond: 3, visits: 2, day: D0 } }); await open('tod=day&prog=3&ev=none&date=' + D0); await dogIn();
  for (let i = 0; i < 3; i++) { await dogIn(); await p.click('[data-snowball]'); await p.click('[data-dog]', { force: true }); await p.waitForFunction(n => window.__sandbox.run.state().dog.hits === n || window.__sandbox.run.state().dog.sulk, i + 1, { timeout: 4000 }).catch(() => fail('снежок не попал в собаку без клички ' + (i + 1))); await p.waitForTimeout(i < 2 ? 2900 : 0); }
  await p.waitForFunction(() => window.__sandbox.run.state().puddle, null, { timeout: 15000 }).catch(() => fail('лужа собаки без клички не появилась')); pud = await ls('ce_dog_puddle');
  ok(pud && pud.active === true && Object.keys(pud).sort().join() === 'active,at', 'собака без клички: лужа без поля dog:', JSON.stringify(pud)); await p.evaluate(() => localStorage.removeItem('ce_dog_puddle'));

  // 15. Снежки: много целей и реакций
  await setSave({ snow: { n: 3, day: D0 } }); await open('tod=day&prog=3&ev=cat&date=' + D0); await p.waitForFunction(() => !window.__sandbox.run.state().kids.some(k => k.walking), null, { timeout: 15000 });
  const T15 = [['lamp', 250, 306, 'ФОНАРЬ'], ['ice', 231, 102, 'СОСУЛЬКА'], ['birds', 158, 52, 'ВОРОБЬИ'], ['plate', 204, 147, 'ТАБЛИЧКА'], ['garage', 60, 200, 'ГАРАЖ'], ['target', 23, 210, 'МИШЕНЬ'], ['tv', 265, 205, 'РИКОШЕТ'], ['win', 261, 126, 'ОКНО'], ['boot', 24, 295, 'ВАЛЕНОК'], ['snowman', 172, 322, 'СНЕГОВИК'], ['ice', 207, 198, 'СОСУЛЬКА']];
  const ice0 = (await st()).ice; const got = [];
  for (const q of T15) { const h = await ball(q[1], q[2]); s = await say(); got.push(h + ':' + s.name); if (h !== q[0] || s.hidden || s.name !== q[3] || !s.inside) fail('снежок в цель ' + q[0] + ': ' + h + ' ' + s.name + ' ' + s.text); if (q[0] === 'lamp' || q[0] === 'plate' || q[0] === 'snowman') await p.screenshot({ path: SH + '/16-cel-' + q[0] + '-' + VW + 'x' + VH + '.png' }); }
  S = await st(); ok(got.length === 11 && S.ice === ice0 - 2 && !S.birds && !S.nose, 'снежок: фонарь качается, сосульки падают, воробьи взлетают, табличка и гараж звенят, телевизор шипит, в окне свет, снеговик теряет нос:', got.join(' '));
  await p.click('[data-snowman]'); await p.waitForTimeout(150); s = await say(); ok((await st()).nose && /Нос на месте/.test(s.text), 'нажал на снеговика: морковка на месте:', s.text);
  S = await st(); const cat = S.ev.find(e => e.id === 'cat'); const hc = await ball(cat.at[0], cat.at[1]); s = await say(); S = await st(); ok(hc === 'cat' && S.ev.find(e => e.id === 'cat').at === null && /за гараж/.test(s.text), 'снежок в кота: чёрный кот убегает за гараж:', s.text); await p.screenshot({ path: SH + '/16-cel-kot-' + VW + 'x' + VH + '.png' });
  await open('fresh=1&tod=day&prog=3&ev=janitor&date=' + D0); await p.waitForTimeout(500); S = await st(); await ball(S.ev[0].at[0], S.ev[0].at[1]); s = await say(); ok(/не мишень/.test(s.text), 'снежок в дворника:', s.text);

  // 16. Наклейки и экран «Шкафчик»
  await setSave({ stickers: ['puck', 'dog', 'st-sht', 'ezh'] }); await open('tod=day&prog=3&ev=none&date=' + D0); ok((await sv()).stickers.join() === 'puck,dog,ezh', 'старые наклейки с лицами ребят из сохранения убраны, вещи остались');
  await check('двор с кнопкой шкафчика'); await p.click('[data-locker]'); await p.waitForTimeout(500); S = await st();
  const lk = await p.evaluate(() => { const q = s => [...document.querySelectorAll(s)], im = document.querySelector('.dv-hero'), r = document.querySelector('.dv').getBoundingClientRect(), g = e => e.getBoundingClientRect();
    return { slots: q('.dv-slot').length, own: q('.dv-slot:not(.dv-none)').map(e => e.getAttribute('data-st')).join(), empty: q('.dv-slot.dv-none').length, rare: q('.dv-slot.dv-rare').length, icons: q('.dv-slot canvas').length, hero: im ? [im.getAttribute('src'), im.naturalWidth, im.naturalHeight, im.hidden].join() : '', cap: document.querySelector('.dv-cap').textContent, back: document.querySelector('.dv-back').textContent,
      inside: q('.dv-slot, .dv-back, .dv-hero, .dv-cap, .dv-lt').every(e => g(e).left >= r.left - 0.5 && g(e).right <= r.right + 0.5 && g(e).top >= r.top - 0.5 && g(e).bottom <= r.bottom + 0.5), over: q('.dv-slot').some((a, i, all) => all.some((b, j) => j > i && g(a).left < g(b).right - 0.5 && g(b).left < g(a).right - 0.5 && g(a).top < g(b).bottom - 0.5 && g(b).top < g(a).bottom - 0.5)) }; });
  ok(S.locker && lk.slots === 16 && lk.own === 'puck,dog,ezh' && lk.empty === 13 && lk.rare === 4 && lk.icons === 3 && lk.inside && !lk.over && /3 из 16/.test(lk.cap), 'шкафчик: 16 мест, наклейки и пустые места:', JSON.stringify([lk.own, lk.empty, lk.cap]));
  ok(lk.hero === '../art/designer-block2/ch_hero_stand.png,40,84,false', 'герой у шкафчика: спрайт художника ch_hero_stand.png:', lk.hero); ok(/ДВОР/.test(lk.back), 'кнопка возврата во двор:', lk.back);
  await p.screenshot({ path: SH + '/17-shkafchik-' + VW + 'x' + VH + '.png' }); await check('шкафчик');
  const caps = []; for (const id of ['puck', 'ezh', 'sled', 'moroz']) { await p.click('[data-st="' + id + '"]'); caps.push(await p.evaluate(() => document.querySelector('.dv-cap').textContent)); }
  ok(/^ШАЙБА\. Обычная/.test(caps[0]) && /^ЁЖ\. Редкая/.test(caps[1]) && /^Пусто\. Выиграй/.test(caps[2]) && /^Пусто\. Редкий гость/.test(caps[3]), 'подписи наклеек и пустых мест:', caps.join(' | '));
  await p.click('.dv-back'); await p.waitForTimeout(150); ok(!(await st()).locker && await p.evaluate(() => !document.querySelector('.dv-lock')), '«← ДВОР» возвращает во двор');
  await setSave({ stickers: COMMON.concat(RARE) }); await open('tod=day&prog=3&ev=none&lang=en&date=' + D0); await p.click('[data-locker]'); await p.waitForTimeout(400); const lkEn = await p.evaluate(() => document.querySelector('.dv-lock').textContent + [...document.querySelectorAll('.dv-lock button')].map(e => e.getAttribute('aria-label') || '').join(' '));
  for (const id of ['puck', 'moroz']) await p.click('[data-st="' + id + '"]'); ok(!/[А-Яа-яЁё]/.test(lkEn + await p.evaluate(() => document.querySelector('.dv-cap').textContent)) && await p.evaluate(() => document.querySelectorAll('.dv-slot canvas').length) === 16, 'шкафчик по-английски, все 16 наклеек нарисованы'); await p.screenshot({ path: SH + '/17-shkafchik-en-polnyy-' + VW + 'x' + VH + '.png' }); await check('шкафчик полный');
  // все обычные собраны: вызов выигран, новой наклейки нет, но спор засчитан
  await setSave({ stickers: COMMON.slice() }); await open('tod=day&prog=3&ev=none&win=1&date=' + D0); S = await st(); await p.evaluate(() => { const r = window.__sandbox.run, c = r.state().challenge; r.challenge(); }); await p.waitForTimeout(150); await p.click('.dv-row button:first-child'); await p.waitForTimeout(900); await p.evaluate(() => window.__sandbox.run.challenge()); await p.waitForTimeout(200); pn = await pan();
  ok(/уже все/.test(pn) && (await sv()).stickers.length === 12 && (await st()).challenge.st === 'won', 'все обычные наклейки собраны: спор засчитан без повтора:', pn); await dom('#days [data-d="win"]');

  // 17. Праздники, ночные события, редкие гости
  const EVT = [['salut', 'night', '2026-12-31'], ['blini', 'day', '2027-03-10'], ['bday', 'day', '2027-02-03'], ['stars', 'night', D0], ['aurora', 'night', D0], ['flicker', 'evening', D0], ['neighbor', 'night', D0]];
  for (const [e, tod, d] of EVT) {
    await open('fresh=1&tod=' + tod + '&prog=3&wx=clear&ev=' + e + '&date=' + d); await p.waitForFunction(e => { const q = window.__sandbox.run.state().ev[0]; return q && q.at; }, e, { timeout: 9000 }).catch(() => fail('событие не вышло: ' + e)); await p.waitForTimeout(e === 'neighbor' ? 2500 : 700); await check('событие ' + e);
    await dom('[data-ev="' + e + '"]'); await p.waitForTimeout(150); s = await say(); ok(!s.hidden && s.inside && s.text.length > 2, 'событие ' + e + ' (' + s.name + '):', s.text); await shot('18-sobytie-' + e);
    if (e === 'stars') { S = await st(); ok(/загадано/.test(s.text) && S.wish === d && (await sv()).wish === d, 'звездопад: тап, желание загадано'); await dom('[data-ev="stars"]'); s = await say(); ok(/уже летит/.test(s.text), 'второе желание за ночь не загадать:', s.text); }
    if (e === 'flicker') { ok(/Контакт/.test(s.text) && (await st()).ev[0].st === 'bad', 'фонарь мигает'); await dom('[data-ev="flicker"]'); s = await say(); ok(/ровно/.test(s.text) && (await st()).ev[0].st === 'ok', 'стукнул второй раз: горит ровно:', s.text); }
    if (e === 'bday') { ok(/С днём рождения, ШТАНГА!/.test(s.text), '3 февраля день рождения Штанги'); await dom('[data-kid="sht"]'); s = await say(); if (!(await st()).panel) ok(/день рождения/.test(s.text), 'именинник говорит про торт:', s.text); }
  }
  await open('fresh=1&tod=day&prog=3&date=2027-03-10'); ok((await st()).events.includes('blini'), 'на Масленицу блины стоят сами (по дате):', (await st()).events.join());
  await open('fresh=1&tod=night&prog=3&date=2026-12-31'); S = await st(); ok(S.events.includes('salut') && S.events.includes('tree'), 'в новогоднюю ночь ёлка и салют:', S.events.join());
  await open('fresh=1&tod=day&prog=3&date=' + D0); S = await st(); ok(!S.events.some(e => ['stars', 'aurora', 'flicker', 'neighbor'].includes(e)), 'днём ночных событий нет:', S.events.join());
  await open('fresh=1&tod=night&prog=3&date=' + D0); S = await st(); ok(S.events.filter(e => ['stars', 'aurora', 'flicker', 'neighbor'].includes(e)).length === 1, 'ночью одно ночное событие:', S.events.join());
  const here = e => p.waitForFunction(e => { const q = window.__sandbox.run.state().ev[0]; return q && q.at && q.here; }, e, { timeout: 12000 }).catch(() => fail('гость не пришёл: ' + e));
  for (const g of RARE) {
    await open('fresh=1&tod=evening&prog=3&ev=' + g + '&date=' + D0); await here(g); await p.waitForTimeout(g === 'horse' ? 1500 : g === 'ezh' ? 2500 : 300); await check('гость ' + g); await p.screenshot({ path: SH + '/19-gost-' + g + '-' + VW + 'x' + VH + '.png' });
    await dom('[data-ev="' + g + '"]'); await p.waitForTimeout(200); pn = await pan(); S = await st(); ok(/^РЕДКАЯ НАКЛЕЙКА: /.test(pn) && (await sv()).stickers.join() === g && S.ev[0].st === 'caught', 'успел нажать на гостя ' + g + ': редкая наклейка:', pn); if (g === 'snegir') { await check('редкая наклейка'); await shot('19-redkaya-nakleyka'); }
    await p.click('.dv-row button:first-child'); if (g === 'moroz' || g === 'ezh') { await p.waitForTimeout(200); await here(g); await dom('[data-ev="' + g + '"]'); await p.waitForTimeout(150); s = await say(); ok(/уже на шкафчике/.test(s.text) && (await sv()).stickers.length === 1 && !(await st()).panel, 'второй раз наклейку не дают (' + g + '):', s.text); }
  }
  // снежком в гостя: пугается и перебегает в другое место двора, но остаётся; наклейку можно получить
  for (const g of RARE) {
    await open('fresh=1&tod=day&prog=3&ev=' + g + '&date=' + D0); await here(g); await p.waitForTimeout(g === 'horse' ? 1500 : g === 'ezh' ? 2500 : 300); S = await st(); const a0 = S.ev[0].at.slice();
    const hg = await ball(a0[0], a0[1]); s = await say(); S = await st(); ok(hg === g && S.ev[0].dodged === 1 && !(await sv()).stickers.length && !S.panel, 'снежком в гостя ' + g + ': испугался, наклейки нет:', s.text);
    const moved = await p.waitForFunction(a0 => { const q = window.__sandbox.run.state().ev[0]; return q && q.at && q.here && Math.hypot(q.at[0] - a0[0], q.at[1] - a0[1]) > 50 ? q.at : false; }, a0, { timeout: 12000 }).then(h => h.jsonValue()).catch(() => null);
    ok(!!moved, 'гость ' + g + ' перебежал в другое место двора и остался:', JSON.stringify([a0.map(Math.round), moved && moved.map(Math.round)]));
    if (g === 'snegir' || g === 'moroz') { await check('гость перебежал ' + g); await p.screenshot({ path: SH + '/19-gost-perebezhal-' + g + '-' + VW + 'x' + VH + '.png' }); }
    if (moved) { await dom('[data-ev="' + g + '"]'); await p.waitForTimeout(200); pn = await pan(); ok(/^РЕДКАЯ НАКЛЕЙКА: /.test(pn) && (await sv()).stickers.join() === g, 'после снежка наклейку гостя ' + g + ' всё равно можно получить:', pn); await p.click('.dv-row button:first-child'); }
  }
  const gd = await p.evaluate(() => { const D = window.__dvor; for (let i = 0; i < 30; i++) { const d = new Date(Date.UTC(2027, 1, 1) + i * 864e5).toISOString().slice(0, 10); if (D.guestFor(d)) return [d, D.guestFor(d)]; } return null; });
  await open('fresh=1&tod=day&prog=3&date=' + gd[0]); S = await st(); ok(S.events.includes(gd[1]), 'в день гостя он в списке событий сам (' + gd[0] + '):', S.events.join());

  // 18. Погода дня
  for (const w of WX) { await open('fresh=1&tod=' + (w === 'frost' ? 'morning' : w === 'blizzard' ? 'evening' : 'day') + '&prog=3&wx=' + w + '&date=' + D0); await dogIn(); S = await st(); const k = await ls('ce_weather_today'); ok(S.weather.kind === w && k && k.date === D0 && k.kind === w, 'погода ' + w + ': ключ ce_weather_today =', JSON.stringify(k)); await shot('20-pogoda-' + w); }
  await dom('[data-wx]'); s = await say(); ok(!s.hidden && s.inside && /оттепель/.test(s.text) && !(await st()).panel, 'значок погоды говорит, какая она:', s.text);
  // кнопки песочницы
  await open('fresh=1&tod=day&prog=3&wx=snow&date=' + D0); await p.click('#tabs [data-tab="wx"]'); await check('вкладка погоды'); await p.click('#wx [data-w="blizzard"]'); await p.waitForTimeout(200); S = await st(); ok(S.weather.kind === 'blizzard' && S.weather.src === 'test' && (await ls('ce_weather_today')).kind === 'blizzard', 'кнопка песочницы меняет погоду, она же уходит слалому'); await shot('20-pesochnica-pogoda');
  await p.click('#tabs [data-tab="evs"]'); await check('вкладка событий'); await p.click('#evs [data-g="guest"]'); await p.waitForTimeout(200); ok((await st()).events.join() === 'snegir', 'кнопка песочницы зовёт гостя:', (await st()).events.join()); await p.click('#evs [data-g="night"]'); await p.waitForTimeout(200); S = await st(); ok(S.events.join() === 'stars' && S.tod === 'night', 'ночное событие само включает ночь:', S.events.join() + ' ' + S.tod); await shot('20-pesochnica-sobytiya');
  await p.click('#evs [data-g=""]'); for (const t of ['tods', 'prog', 'days']) { await p.click('#tabs [data-tab="' + t + '"]'); await check('вкладка ' + t); }
  // первый вход: вопрос про геолокацию понятным текстом; «не надо»: погода по дате, в сеть ничего не уходит
  const byDate = d => p.evaluate(d => window.__dvor.weatherByDate(d), d);
  await open('fresh=1&tod=day&prog=3&ev=none&wx=auto&date=' + D0); S = await st(); ok(!S.panel && S.weather.src === 'date' && S.weather.kind === await byDate(D0), 'до ответа погода по дате:', S.weather.kind); await p.waitForFunction(() => window.__sandbox.run.state().panel, null, { timeout: 5000 }).catch(() => fail('нет вопроса про геолокацию')); pn = await pan();
  ok(/чтобы погода во дворе была как у тебя за окном/.test(pn) && /не сохраняется/.test(pn) && /РАЗРЕШИТЬ/.test(pn) && /НЕ НАДО/.test(pn), 'первый вход: вопрос про геолокацию:', pn); await check('вопрос про погоду'); await shot('21-pogoda-vopros');
  await p.click('.dv-row .dv-b2'); await p.waitForTimeout(300); S = await st(); let wk = await ls('ce_weather_today'); ok(!S.panel && S.weather.geo === 'no' && S.weather.src === 'date' && wk.date === D0 && wk.kind === await byDate(D0) && !net.length, 'отказ: случайная погода дня по дате, запросов нет:', JSON.stringify(wk));
  await open('tod=day&prog=3&ev=none&wx=auto&date=' + D0); await p.waitForTimeout(2600); ok(!(await st()).panel, 'второй раз не спрашивает');
  await dom('[data-wx]'); await p.waitForTimeout(150); ok(/за окном/.test(await pan()), 'значок погоды даёт передумать'); await p.click('.dv-row .dv-b2');
  // разрешил: координаты округлены до одной десятой, запрос один и только в open-meteo.com, координаты нигде не лежат
  netOk = true; await c.grantPermissions(['geolocation']); await c.setGeolocation({ latitude: 55.7558, longitude: 37.6173 }); let mode = 'ok';
  await p.route('https://api.open-meteo.com/**', r => mode === 'ok' ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ current: { temperature_2m: -21.4, weather_code: 0, wind_speed_10m: 4 } }) }) : r.abort());
  await open('fresh=1&tod=day&prog=3&ev=none&wx=auto&date=' + D0); await p.waitForFunction(() => window.__sandbox.run.state().panel, null, { timeout: 5000 }); await p.click('.dv-row button:first-child');
  await p.waitForFunction(() => window.__sandbox.run.state().weather.src === 'geo', null, { timeout: 8000 }).catch(() => fail('погода по геолокации не пришла')); S = await st(); wk = await ls('ce_weather_today'); s = await say(); const u = net.length ? new (require('url').URL)(net[0]) : null;
  ok(net.length === 1 && u.hostname === 'api.open-meteo.com' && u.searchParams.get('latitude') === '55.8' && u.searchParams.get('longitude') === '37.6' && !/apikey|key=/.test(net[0]), 'запрос один, только в open-meteo.com, координаты округлены до 0.1, без ключа:', net[0]);
  ok(S.weather.kind === 'frost' && wk.kind === 'frost' && wk.date === D0 && wk.src === 'geo' && /сильный мороз/.test(s.text), 'погода как за окном (−21 и ясно: сильный мороз):', JSON.stringify(wk) + ' | ' + s.text); await shot('21-pogoda-geo');
  const dump = await p.evaluate(() => JSON.stringify(Object.assign({}, localStorage)) + JSON.stringify(Object.assign({}, sessionStorage)) + document.cookie); ok(!/55\.7|55\.8|37\.6|latitude|longitude/.test(dump) && /"geo":"yes"/.test(dump.replace(/\\/g, '')), 'координаты нигде не хранятся, в сохранении только ответ «можно»');
  await open('tod=day&prog=3&ev=none&wx=auto&date=' + D0); await p.waitForTimeout(1200); ok(net.length === 1 && (await st()).weather.src === 'geo', 'в тот же день второй раз службу погоды не спрашивает: итог дня хранится');
  // нет сети на следующий день: случайная погода по дате
  mode = 'off'; netOff = true; const D1 = plus(D0, 1); await open('tod=day&prog=3&ev=none&wx=auto&date=' + D1); await p.waitForFunction(() => !window.__sandbox.run.state().weather.busy, null, { timeout: 9000 }); await p.waitForTimeout(300); S = await st(); wk = await ls('ce_weather_today');
  ok(net.length === 2 && S.weather.src === 'date' && wk.date === D1 && wk.kind === await byDate(D1) && !S.panel, 'нет сети: погода дня по дате:', JSON.stringify(wk));
  // телефон отказал в геолокации: тоже по дате, больше не спрашиваем сами
  netOff = false; await c.clearPermissions(); mode = 'ok'; await open('fresh=1&tod=day&prog=3&ev=none&wx=auto&date=' + D0); await p.waitForFunction(() => window.__sandbox.run.state().panel, null, { timeout: 5000 }); await p.click('.dv-row button:first-child');
  await p.waitForFunction(() => window.__sandbox.run.state().weather.geo === 'no', null, { timeout: 12000 }).catch(() => fail('отказ телефона не обработан')); await p.waitForTimeout(200); S = await st(); s = await say(); ok(net.length === 2 && S.weather.src === 'date' && S.weather.kind === await byDate(D0) && /по календарю/.test(s.text), 'телефон не дал геолокацию: погода по дате, запросов нет:', s.text);
  await p.unroute('https://api.open-meteo.com/**'); netOk = false;
  // сброс песочницы стирает лужу и погоду дня
  await p.evaluate(() => localStorage.setItem('ce_dog_puddle', JSON.stringify({ at: 1, active: true }))); await dom('#days [data-d="reset"]'); await p.waitForTimeout(200); ok((await ls('ce_dog_puddle')) === null && (await sv()).stickers.length === 0, 'сброс песочницы стирает сохранение и лужу');
  // английский: погода, события, гости
  await open('fresh=1&tod=night&prog=3&lang=en&wx=auto&ev=stars,neighbor,moroz&date=' + D0); await p.waitForFunction(() => window.__sandbox.run.state().panel, null, { timeout: 5000 }); const en2 = [await pan()]; await shot('22-en-pogoda'); await p.click('.dv-row .dv-b2'); await p.waitForTimeout(3200);
  for (const e of ['stars', 'neighbor']) { await dom('[data-ev="' + e + '"]'); en2.push((await say()).name + ': ' + (await say()).text); } await dom('[data-wx]'); en2.push(await pan()); await p.click('.dv-row .dv-b2'); await dom('[data-ev="moroz"]'); await p.waitForTimeout(150); en2.push(await pan()); await shot('22-en-gost');
  en2.push(await p.evaluate(() => [...document.querySelectorAll('.dv button')].map(e => (e.getAttribute('aria-label') || '') + ' ' + e.textContent).join(' ')));
  ok(en2.length === 6 && en2[0].length > 40 && /RARE STICKER/.test(en2[4]) && !en2.some(x => /[А-Яа-яЁё]/.test(x)), 'английский без кириллицы (погода, события, гость):', en2.filter(x => /[А-Яа-яЁё]/.test(x)).join(' | ') || en2.slice(0, 3).join(' | '));

  await b.close(); console.log(bad.length ? 'ИТОГ: ПЛОХО ' + bad.length : 'ИТОГ: ВСЁ ХОРОШО'); process.exit(bad.length ? 1 : 0);
})();
