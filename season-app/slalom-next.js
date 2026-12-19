  /* ---------- Слалом по пруду. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Камера со спины, герой едет к горизонту по речке с плавными изгибами. Сверху 30% экрана пейзаж: 7 видов по дням недели.
     Сияние (чт), рассвет (пн) и закат (вс) всегда в своём времени суток, у остальных дней свет по часам телефона.
     Палец ведёт героя влево и вправо, короткий тап без сдвига пальца даёт прыжок. Три жизни, заезд идёт до потери всех трёх.
     Прыжком берутся ветки, трещины и санки. Сугробы, полыньи, собаку и рыбака надо объезжать. Трещину во всю ширину берёт только прыжок.
     Второе нажатие в прыжке (тап-тап) делает маленький трюк. Трамплин даёт длинный прыжок: в нём тап-тап делает большой трюк, очков больше.
     Трюки разные и выпадают случайно (таблицы SLTRICKS и SLMINIS), увиденные запоминаются: в итоге строка «трюков увидено N из M».
     Зелёные стрелки над тем, что берётся прыжком, видны только в первых трёх заездах.
     После приземления с трамплина пара секунд чистого льда без помех.
     Участки: широкий пруд, узкая протока под мостиком, развилка на два рукава (в одном шайбы и прыжки, другой пустой и тихий).
     Усиления: термос (жизнь), ускорение (сносит помехи), магнит (тянет шайбы), щит (один удар). Погоня: собака или дворник с метлой.
     Комбо за шайбы подряд, одно задание на заезд (таблица SLTASKS), призрак лучшего заезда, музыка синтезом (растёт со скоростью).

     Вход один: slalomRun(opts) -> { stop(), state() }. Всё нужное приходит в opts, итог уходит в opts.onDone(result):
       mount   элемент, в который встаёт холст (обязателен)
       hero    картинка героя ch_hero_stand.png (Image). Нет картинки: герой рисуется простыми фигурами
       colors  { shirt, hair }: цвета героя из игры (шапка, шарф и варежки берут shirt)
       rec     текущий рекорд дальности в метрах (хранит тот, кто вызывает)
       rule    true: перед заездом показать правило
       sound   true/false или функция, которая отвечает, включён ли звук
       sfx     свои звуки { coin, jump, hit, bark, start, end, ... }: в игре сюда ставятся звуки игры
       music   false: без музыки. Объект { tick(k, on), stop() }: своя музыка (готовый трек), k это скорость от 1 и выше
       day     0..6 (0 воскресенье), tod 'morning' | 'day' | 'evening' | 'night': если не заданы, берутся из часов телефона
       seed    число: трасса собирается из него (для Матча дня у всех одна)
       limit   секунды: заезд с финишем (в запасе, сейчас нигде не задаётся)
       daily   true: заезд Матча дня, в итоге есть строка про «холодную голову» (дальность больше avg)
       avg     средняя дальность, с которой сравнивается заезд (нет: SLAVG, медиана среднего бота)
       task    id задания из SLTASKS, false: без задания. Не задано: задание выбирается по seed из ещё не взятых (badges)
       badges  список id уже взятых значков
       ghost   призрак: строка-код из прошлого result.ghost (свой лучший заезд или код друга), ghostName: подпись над ним.
               Включатель: ghost: false или ghostOn: false убирают призрака с трассы (код при этом можно передавать дальше). По умолчанию включён
       hints   true/false: показывать ли зелёные стрелки над помехами под прыжок. Не задано: только в первых трёх заездах (счётчик в localStorage)
       puddle  0..4 или true (3-4, решает seed): сколько луж обиженной собаки на льду. Не задано: читается ключ двора ce_dog_puddle (см. ниже)
       dog     кличка собаки для надписи «Привет от <кличка>!» при наезде на лужу. Не задано: поле dog ключа ce_dog_puddle; нет клички: «Привет от собаки!»
       wx      погода на весь заезд: 'blizzard' | 'thaw' | 'frost' | 'clear' | 'snow', false: своя случайная. Не задано: ключ двора ce_weather_today
       tr      функция перевода надписей
       onDone  function (result), onExit function ()
     result: { score, dist, coins, coinPts, hits, clean, cleanParts, bonus, tricks, trickPts, trickIds, tricksSeen, tricksAll, combo, extra, escapes, task: { id, done, badge },
               coldHead, ghost, sec, rec, finished }

     Связь с живым двором через localStorage (чтение в try/catch, без ключей всё как обычно):
       ce_dog_puddle = {"at": мс, "active": true, "dog": "кличка"}: в этом заезде на льду 3-4 жёлтые лужи по всему заезду, в начале подпись про собаку.
                       Лужа жизнь не отнимает: секунду скользко, герой плохо слушается, всплывает «Привет от <кличка>!» (кличка только текстом,
                       без служебных знаков, не длиннее 12 букв). Прыжком перелетается. После заезда слалом ставит active = false
       ce_weather_today = {"date": "ГГГГ-ММ-ДД", "kind": "blizzard|thaw|frost|clear|snow"}: если дата сегодняшняя, эта погода стоит весь заезд

     Подключить во двор потом одной строкой, например:
       slalomRun({ mount: el, hero: img('ch_hero_stand.png'), colors: YOU, rec: S.slalomRec || 0, ghost: S.slalomGhost, badges: S.slalomBadges, rule: !(S.tips && S.tips.slalom),
                   sound: function () { return S.sound; }, tr: tr, onDone: function (r) { if (r.rec) { S.slalomRec = r.dist; S.slalomGhost = r.ghost; } save(); ... } }); */
  var SLW = 320, SLRW = 138, SLD = 10, SLZF = 90, SLV0 = 13, SLJD = 0.7, SLRJ = 1.5, SLTR = 0.6, SLTR2 = 0.36, SLCALM = 2.2, SLHW = 0.12, SLLAT = 2.6, SLPART = 100, SLAVG = 1950;
  var SLDAYS = ['ЗАКАТ', 'ГОРЫ НА РАССВЕТЕ', 'СОСНОВЫЙ ЛЕС', 'ДЕРЕВНЯ', 'СЕВЕРНОЕ СИЯНИЕ', 'ОГНИ ГОРОДА', 'МЕТЕЛЬ'];
  var SLTODS = ['morning', 'day', 'evening', 'night'];
  // виды, которые всегда в своём времени суток: закат (вс), рассвет (пн), сияние (чт)
  var SLFIX = { 0: 'evening', 1: 'morning', 4: 'night' };
  // помехи: полуширина в долях пруда (пруд от -1 до 1), low: берётся прыжком, t: с какой секунды появляется
  var SLK = {
    branch: { hw: 0.22, low: 1, t: 0 }, crack: { hw: 0.42, low: 1, t: 10 }, drift: { hw: 0.19, low: 0, t: 20 }, fisher: { hw: 0.2, low: 0, t: 25 },
    sled: { hw: 0.15, low: 1, t: 30 }, hole: { hw: 0.18, low: 0, t: 35 }, dog: { hw: 0.12, low: 0, t: 45 }
  };
  // усиления на льду
  var SLPW = ['thermos', 'boost', 'magnet', 'shield'];
  /* задания на заезд: одна таблица. stat: что считаем (см. slTaskVal), n: сколько нужно, badge: название значка.
     Санок три, а не пять: после правки прыжков и сложности сильный бот брал пять санок в 1% заездов. Трюки в задании: только большие, с трамплина.
     Чтобы добавить задание, хватит новой строки (и картинки значка в slSprites, иначе рисуется звезда) */
  var SLTASKS = [
    { id: 'coins30', txt: 'СОБЕРИ 30 ШАЙБ', stat: 'coins', n: 30, badge: 'КОПИЛКА' },
    { id: 'sled3', txt: 'ПЕРЕПРЫГНИ ТРОЕ САНОК', stat: 'sled', n: 3, badge: 'ЧЕРЕЗ САНКИ' },
    { id: 'clean900', txt: '900 М БЕЗ УДАРА', stat: 'clean', n: 900, badge: 'ЧИСТЫЙ ЛЁД' },
    { id: 'trick3', txt: '3 ТРЮКА С ТРАМПЛИНА', stat: 'tricks', n: 3, badge: 'АКРОБАТ' },
    { id: 'combo25', txt: '25 ШАЙБ ПОДРЯД', stat: 'combo', n: 25, badge: 'СЕРИЯ' },
    { id: 'jump12', txt: 'ПЕРЕПРЫГНИ 12 ПОМЕХ', stat: 'jumped', n: 12, badge: 'КУЗНЕЧИК' },
    { id: 'escape1', txt: 'УЙДИ ОТ ПОГОНИ', stat: 'escapes', n: 1, badge: 'НЕ ДОГОНИШЬ' },
    { id: 'dist2000', txt: 'ПРОЕДЬ 2000 М', stat: 'dist', n: 2000, badge: 'ДАЛЬНИЙ ПУТЬ' }
  ];
  var SLTASKPTS = 50;
  /* трюки: одна таблица на большие (с трамплина, тап-тап в полёте) и одна на маленькие (тап-тап на обычном прыжке).
     Какой выпадет, решает случай (w: вес, чем меньше, тем реже), у каждого своё название и свои очки (pts). rare: редкий, ребята на берегу кричат особо.
     Второй трюк за один полёт дороже на SLTRICK2. Рисуются все из спрайта героя: повороты, наклоны, масштаб, клюшка и шапка кодом (slHero).
     Задание «Акробат» считает только большие. Чтобы добавить трюк, нужна строка здесь, поза в slHero и перевод в SLEN */
  var SLTRICKS = [
    { id: 'prop', txt: 'ПРОПЕЛЛЕР', pts: 30, w: 5 }, { id: 'swallow', txt: 'ЛАСТОЧКА', pts: 30, w: 5 }, { id: 'guitar', txt: 'ГИТАРА', pts: 35, w: 4 }, { id: 'split', txt: 'ШПАГАТ', pts: 40, w: 4 },
    { id: 'back', txt: 'САЛЬТО НАЗАД', pts: 45, w: 3 }, { id: 'super', txt: 'СУПЕРМЕН', pts: 50, w: 3 }, { id: 'fish', txt: 'РЫБКА', pts: 70, w: 1.5, rare: 1 }, { id: 'hat', txt: 'ШАПКА СЛЕТЕЛА', pts: 90, w: 1, rare: 1 }
  ];
  var SLMINIS = [{ id: 'top', txt: 'ВОЛЧОК', pts: 10, w: 3 }, { id: 'ball', txt: 'МЯЧИК', pts: 10, w: 3 }, { id: 'wave', txt: 'ПРИВЕТ ЗРИТЕЛЯМ', pts: 12, w: 2 }, { id: 'wheel', txt: 'КОЛЕСО', pts: 15, w: 2 }];
  var SLTRICK2 = 20, SLALLTR = SLTRICKS.concat(SLMINIS);
  // случайный трюк из таблицы по весам; тот же, что был только что, второй раз подряд не выпадает
  function slPickTrick(a, list) { var pool = list.filter(function (t) { return t.id !== a.lastTr; }), sum = 0, i, r; for (i = 0; i < pool.length; i++) sum += pool[i].w; r = a.rndT() * sum; for (i = 0; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; } a.lastTr = pool[i].id; return pool[i]; }
  /* что запоминается на телефоне между заездами (localStorage, если он закрыт, всё работает без него):
     ce-slalom-tricks: какие трюки игрок уже видел (для строки «трюков увидено N из M» в итоге), ce-slalom-runs: сколько заездов начато (зелёные стрелки только в первых SLHINTS) */
  var SLKSEEN = 'ce-slalom-tricks', SLKRUNS = 'ce-slalom-runs', SLHINTS = 3;
  function slSeen() { try { var q = JSON.parse(localStorage.getItem(SLKSEEN) || '[]'); return Array.isArray(q) ? q.filter(function (id) { return SLALLTR.some(function (t) { return t.id === id; }); }) : []; } catch (e) { return []; } }
  function slSeenSave(list) { try { localStorage.setItem(SLKSEEN, JSON.stringify(list)); } catch (e) {} }
  function slRuns(add) { var n = 0; try { n = parseInt(localStorage.getItem(SLKRUNS), 10) || 0; if (add) localStorage.setItem(SLKRUNS, String(n + add)); } catch (e) {} return n + (add || 0); }
  function slForget() { try { localStorage.removeItem(SLKSEEN); localStorage.removeItem(SLKRUNS); } catch (e) {} }
  // погода по ходу заезда: меняется каждые SLWXT секунд, порядок зависит от seed
  var SLWX = ['clear', 'snow', 'wind', 'sun'], SLWXT = 16;
  /* погода дня из двора: одна на весь заезд. Что из чего складывается: [снегопад, позёмка, солнце]. Метель: и снег, и ветер; оттепель: солнце и блики; мороз и ясно: чистое небо */
  var SLWXDAY = { blizzard: [1, 1, 0], thaw: [0, 0, 1], frost: [0, 0, 0], clear: [0, 0, 0], snow: [1, 0, 0] };
  var SLKPUD = 'ce_dog_puddle', SLKWX = 'ce_weather_today', SLSLIP = 1.1;
  function slToday() { var d = new Date(), m = d.getMonth() + 1, n = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (n < 10 ? '0' : '') + n; }
  function slYardWx() { try { var q = JSON.parse(localStorage.getItem(SLKWX) || 'null'); return q && q.date === slToday() && SLWXDAY[q.kind] ? q.kind : ''; } catch (e) { return ''; } }
  function slYardPuddle() { try { var q = JSON.parse(localStorage.getItem(SLKPUD) || 'null'); return !!(q && q.active === true); } catch (e) { return false; } }
  // кличка собаки из ключа двора или opts.dog: только текст, без служебных и управляющих знаков, до 12 букв, заглавными
  function slDogName(v) { if (typeof v !== 'string') return ''; return v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>&"'`\\{}\[\]]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim().toUpperCase(); }
  function slYardDog() { try { var q = JSON.parse(localStorage.getItem(SLKPUD) || 'null'); return q && q.active === true ? slDogName(q.dog) : ''; } catch (e) { return ''; } }
  function slYardPuddleOff() { try { var q = JSON.parse(localStorage.getItem(SLKPUD) || 'null'); if (q && q.active) { q.active = false; localStorage.setItem(SLKPUD, JSON.stringify(q)); } } catch (e) {} }
  function slRng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function slClamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function slEase(u) { return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u); }
  function slHash(n) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }
  function slTod(h) { return h >= 6 && h < 10 ? 'morning' : h >= 10 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'evening' : 'night'; }
  function slTodFor(day, hour) { return SLFIX[day] || slTod(hour); }

  /* ===== сложность: скорость и плотность ===== */
  /* Владелец: слалом должен быть «чиловым кайфом», а не только хардкорными уворотами. Поэтому рост мягкий:
     до SLT1 секунды скорость плавно растёт до SLVK от стартовой, ряды помех идут нечасто. Дальше круто вверх: бесконечно ехать нельзя.
     Третий круг (решение владельца): сложность посередине между первой версией (средний бот 76 с, сильный 135 с) и вторым кругом (124 с и 203 с).
     Подобрано ботами (slalomcheck.js): средний заезд около 100 секунд, очень сильный около 170.
     SLAVG: порог «холодной головы» в Матче дня: медиана дальности среднего бота, его берёт примерно половина заездов (после сервера среднее по игрокам дня) */
  var SLT1 = 110, SLVK = 0.92, SLG0 = 1, SLG1 = 0.6;
  function slSpeed(t) { return SLV0 * (1 + SLVK * Math.min(t, SLT1) / SLT1 + (t > SLT1 ? 0.06 * (t - SLT1) : 0)); }
  // пауза между рядами помех, секунды: с SLG0 до SLG1 к секунде SLT1, потом до 0,36
  // после SLT1 усиления на льду кончаются за минуту (late в slRow), трамплинов меньше: чай и щит не дают ехать вечно
  function slGap(t) { return t < SLT1 ? SLG0 - (SLG0 - SLG1) * t / SLT1 : Math.max(0.36, SLG1 - 0.0055 * (t - SLT1)); }

  /* ===== трасса: речка с изгибами и участками. Всё считается из seed, рисование и боты берут одно и то же ===== */
  function slTrk(seed) { var R = slRng((seed ^ 0x5bd1e995) >>> 0); return { R: R, p1: R() * 6.283, p2: R() * 6.283, segs: [{ d0: -60, d1: 170 + R() * 50, k: 'pond', rich: 1 }] }; }
  // участок на расстоянии d от старта: pond широкий пруд, narrow протока под мостиком, fork развилка (rich: сторона рукава с шайбами)
  function slSeg(a, d) {
    var T = a.trk, S = T.segs, L = S[S.length - 1], i;
    while (L.d1 < d + 1) { var k = L.k !== 'pond' ? 'pond' : (T.R() < (T.sp ? 0.25 : 0.5)) === (T.sp !== 'fork') ? 'narrow' : 'fork', len = k === 'narrow' ? 110 + T.R() * 40 : k === 'fork' ? 150 + T.R() * 50 : 150 + T.R() * 110; L = { d0: L.d1, d1: L.d1 + len, k: k, rich: T.R() < 0.5 ? -1 : 1 }; L.mid = (L.d0 + L.d1) / 2; if (k !== 'pond') T.sp = k; S.push(L); }
    for (i = S.length - 1; i > 0; i--) if (d >= S[i].d0) break; return S[i];
  }
  // ширина льда w (полуширина в долях пруда) и остров isl (полуширина) на расстоянии d
  function slGeo(a, d, G) {
    G = G || {}; var s = slSeg(a, d); G.seg = s; G.k = s.k; G.w = 1; G.isl = 0;
    if (s.k === 'narrow') G.w = 1 - 0.42 * slEase(Math.min(d - s.d0, s.d1 - d) / 25);
    else if (s.k === 'fork') { G.w = 1 + 0.04 * slEase(Math.min(d - s.d0, s.d1 - d) / 20); G.isl = 0.32 * slEase(Math.min(d - s.d0 - 18, s.d1 - 18 - d) / 22); }
    return G;
  }
  // куда может встать герой, который сейчас в точке x: от lo до hi (остров делит лёд на два рукава)
  function slLim(G, x) { var lo = -(G.w - 0.05), hi = G.w - 0.05; if (G.isl > 0) { if (x >= 0) lo = Math.min(hi, G.isl * 1.36); else hi = Math.max(lo, -G.isl * 1.36); } return [lo, hi]; }
  // изгибы: направление речки и сдвиг её середины
  function slHead(a, d) { var T = a.trk; return 0.04 * Math.sin(d / 45 + T.p1) + 0.025 * Math.sin(d / 120 + T.p2); }
  function slCen(a, d) { var T = a.trk; return -1.8 * Math.cos(d / 45 + T.p1) - 3 * Math.cos(d / 120 + T.p2); }

  function slNew(o) {
    o = o || {}; var seed = o.seed == null ? Math.floor(Math.random() * 1e9) : o.seed, R2 = slRng((seed + 9973) >>> 0), task = null, i;
    if (o.task !== false) { var pool = SLTASKS.filter(function (q) { return o.task ? q.id === o.task : !(o.badges && o.badges.indexOf(q.id) >= 0); }); if (!pool.length && !o.task) pool = SLTASKS; if (pool.length) task = pool[Math.floor(R2() * pool.length)]; }
    return { t: 0, dist: 0, v: SLV0, x: 0, tx: 0, vx: 0, jt: -1, lives: 3, coins: 0, hits: 0, fall: 0, inv: 0, ph: 'play', objs: [], next: 14, rnd: slRng(seed), rnd2: R2, rndT: slRng((seed + 7717) >>> 0), trId: '', lastTr: '', seed: seed, trk: slTrk(seed),
      limit: o.limit || 0, clean0: 0, parts: 0, pops: [], ev: [], sim: o.sim || 0, over: 0, endT: 0, fx: [],
      fly: 0, spin: 0, spinD: SLTR, mini: 0, jbuf: 0, calmD: 0, tapAge: 9, flTr: 0, trickPts: 0, boost: 0, mag: 0, shield: 0, combo: 0, comboT: 0, coinPts: 0, extra: 0, chase: null, chaseAt: 26 + R2() * 12, splat: 0, lastHitD: 0, miles: 0,
      task: task, taskDone: 0, avg: o.avg || SLAVG, wx0: Math.floor(R2() * 4), gh: [], ghT: 0, slip: 0, pud: slPuddles(seed, o.puddle), dogName: slDogName(o.dog), wxDay: SLWXDAY[o.wx] ? o.wx : '',
      st: { jumped: 0, dodged: 0, jumps: 0, by: {}, jk: {}, coins: 0, tricks: 0, minis: 0, trs: {}, rare: 0, puddles: 0, calm: 0, comboMax: 0, escapes: 0, caught: 0, cleanMax: 0, ramps: 0, flown: 0, smashed: 0, splats: 0, shielded: 0, chases: 0, pw: {}, narrow: 0, fork: { rich: 0, safe: 0 } } };
  }
  // лужи обиженной собаки: n true значит три или четыре (решает seed), разнесены по заезду. Первая на 110-190 м, каждая следующая ещё через 280-420 м
  function slPuddles(seed, n) {
    if (!n) return []; var R = slRng((seed + 4409) >>> 0), d = 110 + R() * 80, four = R() < 0.5, out = [], i;
    n = n === true ? (four ? 4 : 3) : Math.max(0, Math.min(4, n | 0));
    for (i = 0; i < n; i++) { out.push([d, (R() * 2 - 1) * 0.5]); d += 280 + R() * 140; }
    return out;
  }
  function slDur(a) { return a.fly ? SLRJ : SLJD; }
  function slAir(a) { return a.jt > 0.02 && a.jt < slDur(a) - 0.04; }
  function slPop(a, txt, c, add) { a.pops.push({ t: 0.9, txt: txt, c: c || '#fee761', add: add || '' }); if (a.pops.length > 3) a.pops.shift(); }
  function slMult(n) { return 1 + (n >= 8 ? 1 : 0) + (n >= 20 ? 1 : 0) + (n >= 40 ? 1 : 0); }
  /* нажатие. На льду: прыжок сразу, в ту же секунду. Второе нажатие в этом прыжке: маленький трюк (SLMINIPTS очков, один на прыжок).
     В полёте с трамплина: два нажатия подряд (не дальше 0,5 с друг от друга) дают большой трюк.
     Нажал чуть раньше приземления или в конце падения: прыжок запоминается и начнётся, как только герой встанет на лёд */
  function slJump(a) {
    if (a.ph !== 'play') return false;
    if (a.fall > 0) { if (a.fall < 0.25) a.jbuf = 0.3; return false; }
    if (a.jt < 0) { a.jt = 0; a.mini = 0; a.jbuf = 0; a.st.jumps++; a.ev.push('jump'); return true; }
    if (a.fly) {
      if (a.spin > 0) return false;
      if (a.tapAge < 0.5 && SLRJ - a.jt >= SLTR * 0.5) { var q = slPickTrick(a, SLTRICKS), p = q.pts + SLTRICK2 * Math.min(a.flTr, 2); a.spin = a.spinD = SLTR; a.trId = q.id; a.trQ = q; a.tapAge = 9; a.flTr++; a.st.tricks++; a.st.trs[q.id] = (a.st.trs[q.id] || 0) + 1; if (q.rare) a.st.rare++; a.trickPts += p; a.ev.push('trick'); slPop(a, q.txt, q.rare ? '#fee761' : '#63c74d', ' +' + p); return true; }
      a.tapAge = 0; return false;
    }
    if (!a.mini && SLJD - a.jt >= SLTR2 * 0.7) { var m = slPickTrick(a, SLMINIS); a.mini = 1; a.spin = a.spinD = SLTR2; a.trId = m.id; a.trQ = m; a.st.minis++; a.st.trs[m.id] = (a.st.trs[m.id] || 0) + 1; a.trickPts += m.pts; a.ev.push('minitrick'); slPop(a, m.txt, '#63c74d', ' +' + m.pts); return true; }
    if (SLJD - a.jt < 0.22) a.jbuf = 0.3;
    return false;
  }
  // чистый лёд после трамплина: помехи от z0 до z1 впереди убираются (шайбы, усиления и трамплины остаются)
  function slClear(a, z0, z1) { for (var i = 0; i < a.objs.length; i++) { var o = a.objs[i]; if (o.k !== 'coin' && o.k !== 'pw' && o.k !== 'ramp' && o.k !== 'puddle' && o.z >= z0 && o.z <= z1) o.gone = o.done = 1; } }
  function slTaskVal(a) { var k = a.task && a.task.stat, s = a.st; return k === 'coins' ? s.coins : k === 'clean' ? Math.floor(s.cleanMax) : k === 'tricks' ? s.tricks : k === 'combo' ? s.comboMax : k === 'jumped' ? s.jumped : k === 'escapes' ? s.escapes : k === 'dist' ? Math.floor(a.dist) : k ? (s.jk[k] || 0) : 0; }
  function slPower(a, p) {
    a.st.pw[p] = (a.st.pw[p] || 0) + 1; a.ev.push('pw');
    if (p === 'thermos') { if (a.lives < 3) { a.lives++; slPop(a, 'ЧАЙ! ЖИЗНЬ', '#63c74d', ' +1'); } else { a.extra += 25; slPop(a, 'ЧАЙ!', '#63c74d', ' +25'); } }
    else if (p === 'boost') { a.boost = 3; slPop(a, 'УСКОРЕНИЕ!', '#2ce8f5'); }
    else if (p === 'magnet') { a.mag = 8; slPop(a, 'МАГНИТ!', '#e43b44'); }
    else { a.shield = 1; slPop(a, 'ЩИТ!', '#2ce8f5'); }
  }

  // один ряд помех на горизонте. Что ставить, решает участок трассы
  function slRow(a) {
    var R = a.rnd, t = a.t, late = slClamp(1 - (t - SLT1) / 60, 0, 1), z = SLZF, G = slGeo(a, a.dist + z), seg = G.seg, list = [], k, i, x, sg, o1;
    function pick(w) { var sum = 0, r, j; for (j = 0; j < w.length; j++) sum += w[j][1]; r = R() * sum; for (j = 0; j < w.length; j++) { r -= w[j][1]; if (r <= 0) return w[j][0]; } return w[0][0]; }
    function coin(cx, cz, air) { list.push({ k: 'coin', x: cx, z: cz, hw: 0.1, air: air ? air : 0 }); }
    function line(cx, lo, hi) { var n = 3 + Math.floor(R() * 3), bend = (R() - 0.5) * Math.min(0.5, hi - lo), j; for (j = 0; j < n; j++) coin(slClamp(cx + bend * Math.sin(j / (n - 1) * 3.14), lo, hi), z + j * 5, 0); }
    function full() { var o = { k: 'crack', x: 0, z: z, hw: G.w + 0.2, low: 1, vx: 0, full: 1 }; list.push(o); if (R() < 0.5) { x = (R() * 2 - 1) * (G.w - 0.3); coin(x, z, 1); } return o; }
    function ramp(ax) { list.push({ k: 'ramp', x: ax, z: z, hw: 0.2 }); }
    function power(ax) { var w = [['thermos', a.lives < 3 ? 1.4 : 0.3], ['boost', 1], ['magnet', 1.2], ['shield', a.shield ? 0 : 1]]; list.push({ k: 'pw', p: pick(w), x: ax, z: z, hw: 0.13 }); }
    function add(kind, ax) {
      var q = SLK[kind], o = { k: kind, x: ax, z: z, hw: q.hw, low: q.low, vx: 0 };
      if (kind === 'crack') { o.hw = 0.34 + R() * 0.16; o.x = R() < 0.6 ? (R() < 0.5 ? -1 : 1) * (1 - o.hw) : (R() - 0.5) * 0.5; }
      if (kind === 'sled') { sg = R() < 0.5 ? -1 : 1; o.x = -sg * (0.3 + R() * 0.6); o.vx = sg * (0.16 + R() * 0.2); }
      if (kind === 'dog') { sg = R() < 0.5 ? -1 : 1; o.x = -sg * 1.3; o.dir = sg; o.go = 0.9 + R() * 0.8; o.sp = 1.3 + R() * 0.4; }
      if (kind === 'fisher') { o.x = (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.5); o.flip = R() < 0.5 ? 1 : 0; o.fish = R() < 0.5 ? 1 : 0; }
      if (kind === 'hole') { sg = o.x > 0 ? -1 : 1; for (i = -1; i <= 1; i++) coin(slClamp(o.x + sg * 0.4, -G.w + 0.1, G.w - 0.1), z + i * 5, 0); }
      if (kind === 'branch' && R() < 0.5) coin(o.x, z, 1);
      if (kind === 'crack' && R() < 0.5) { coin(o.x - 0.15, z, 1); coin(o.x + 0.15, z, 1); }
      list.push(o); return o;
    }
    // чистый лёд после трамплина: в этом месте только шайбы
    if (a.dist + z < a.calmD) { if (R() < 0.5) { var cl = G.isl > 0.02 ? seg.rich * ((G.isl + G.w) / 2 + 0.04) : (R() * 2 - 1) * (G.w - 0.3); coin(cl, z, 0); coin(cl, z + 5, 0); } for (i = 0; i < list.length; i++) a.objs.push(list[i]); return; }
    if (seg.k === 'narrow') {
      // протока: узко, помехи только такие, которые можно взять прыжком или обойти вдоль берега. Под мостиком пусто
      var lim = G.w - 0.14;
      if (G.w > 0.8 || Math.abs(a.dist + z - seg.mid) < 12) { if (R() < 0.6) line(0, -lim * 0.6, lim * 0.6); }
      else {
        k = pick([['coins', 3], ['branch', 2.2], ['full', t >= 20 ? 1.2 : 0], ['hole', t >= 35 ? 1 : 0], ['ramp', 0.5], ['pw', t >= 12 ? 0.4 * late : 0]]);
        if (k === 'coins') line((R() * 2 - 1) * lim * 0.7, -lim, lim);
        else if (k === 'branch') { o1 = add('branch', (R() * 2 - 1) * (G.w - 0.24)); }
        else if (k === 'full') full();
        else if (k === 'hole') add('hole', (R() < 0.5 ? -1 : 1) * (G.w - 0.2));
        else if (k === 'ramp') ramp((R() * 2 - 1) * lim * 0.5);
        else power((R() * 2 - 1) * lim * 0.7);
      }
    } else if (seg.k === 'fork' && G.isl > 0.02) {
      // развилка: в богатом рукаве шайбы и помехи под прыжок, второй рукав тихий: изредка ветка
      var rs = seg.rich, ac = (G.isl + G.w) / 2 + 0.04, ah = (G.w - G.isl) / 2;
      if (G.isl < 0.3) { if (R() < 0.5) { coin(rs * ac, z, 0); coin(rs * ac, z + 5, 0); } }
      else {
        k = pick([['coins', 3.2], ['branch', 2], ['arm', t >= 10 ? 1.6 : 0], ['ramp', 0.5]]);
        if (k === 'coins') line(rs * ac, rs > 0 ? G.isl + 0.2 : -G.w + 0.12, rs > 0 ? G.w - 0.12 : -G.isl - 0.2);
        else if (k === 'branch') { x = rs * (ac + (R() - 0.5) * 0.2); list.push({ k: 'branch', x: x, z: z, hw: 0.22, low: 1, vx: 0 }); coin(x, z, 1); }
        else if (k === 'arm') { list.push({ k: 'crack', x: rs * (ac - 0.04), z: z, hw: ah + 0.05, low: 1, vx: 0 }); coin(rs * ac - 0.12, z, 1); coin(rs * ac + 0.12, z, 1); }
        else ramp(rs * ac);
        if (R() < 0.3) list.push({ k: 'branch', x: -rs * ac, z: z, hw: 0.22, low: 1, vx: 0 }); else if (R() < 0.3) coin(-rs * ac, z, 0);
      }
    } else {
      var w = [['coins', t < 20 ? 3.25 : 1.95], ['ramp', t >= 8 ? 0.65 + 0.25 * late : 0], ['pw', t >= 12 ? 0.4 * late : 0], ['snow', t >= 15 ? 0.6 : 0], ['full', t >= 20 ? 0.8 : 0]];
      for (k in SLK) if (t >= SLK[k].t) w.push([k, k === 'branch' ? 3 : k === 'crack' ? 2 : k === 'drift' ? 2.6 : k === 'hole' ? 2 : k === 'sled' ? 1.8 : k === 'dog' ? 1.4 : 1.2]);
      k = pick(w); x = (R() * 2 - 1) * 0.85;
      if (k === 'coins') line(x, -0.92, 0.92);
      else if (k === 'ramp') ramp(x * 0.8);
      else if (k === 'pw') power(x);
      else if (k === 'full') full();
      else if (k === 'snow') { sg = R() < 0.5 ? -1 : 1; list.push({ k: 'snow', x: sg * 1.25, x0: sg * 1.25, z: z, hw: 0.09, dir: -sg, go: 0.8 + R() * 0.5, sp: 1.8 + R() * 0.5 }); }
      else {
        o1 = add(k, x);
        // после минуты всё чаще вторая помеха в том же ряду, но проезд остаётся всегда
        if (t > 55 && R() < Math.min(0.55, (t - 55) / 140) + slClamp((t - SLT1) / 150, 0, 0.18) && k !== 'dog' && k !== 'sled') {
          var k2 = ['branch', 'drift', 'hole'][Math.floor(R() * 3)], x2 = o1.x + (o1.x > 0 ? -1 : 1) * (o1.hw + SLK[k2].hw + 0.5 + R() * 0.3);
          if (t >= SLK[k2].t && Math.abs(x2) < 0.9) add(k2, x2);
        }
        // шайбы в свободном проезде: показывают дорогу и держат комбо
        if (R() < 0.4 && k !== 'dog' && k !== 'sled') { var cs = [-0.75, -0.4, 0, 0.4, 0.75], bx = null, bd = 0, j, m; for (i = 0; i < 5; i++) { m = 9; for (j = 0; j < list.length; j++) if (list[j].k !== 'coin') m = Math.min(m, Math.abs(cs[i] - list[j].x) - list[j].hw); if (m > bd) { bd = m; bx = cs[i]; } } if (bx != null && bd > 0.3) { coin(bx, z, 0); coin(bx, z + 5, 0); } }
      }
    }
    for (i = 0; i < list.length; i++) a.objs.push(list[i]);
  }

  function slHit(a, o) {
    if (a.shield) { a.shield = 0; a.inv = 1.2; a.st.shielded++; a.ev.push('shield'); slPop(a, 'ЩИТ СПАС!', '#2ce8f5'); return; }
    var key = o.full ? 'crackfull' : o.k;
    a.lives--; a.hits++; a.fall = 0.95; a.inv = 2.2; a.jt = -1; a.fly = 0; a.spin = 0; a.jbuf = 0; a.boost = 0; a.clean0 = a.dist; a.lastHitD = a.dist; a.combo = 0; a.st.by[key] = (a.st.by[key] || 0) + 1; a.ev.push('hit'); a.hitK = o.k;
    slPop(a, o.k === 'hole' ? 'БУЛЬК!' : o.k === 'drift' ? 'ПУФ!' : o.k === 'dog' ? 'ГАВ!' : o.k === 'fisher' ? 'ЭЙ!' : ['БУМ!', 'ОЙ!', 'ШЛЁП!'][a.hits % 3], '#e43b44');
    // ошибся во время погони: догнали и забрали шайбы
    if (a.chase && !a.chase.out) { var n = Math.min(a.coins, 5); a.coins -= n; a.coinPts = Math.max(0, a.coinPts - n * 5); a.chase.out = 1; a.chase.t = 1.3; a.st.caught++; a.ev.push('caught'); slPop(a, 'ДОГНАЛИ! ШАЙБЫ', '#e43b44', ' -' + n); }
    if (a.lives <= 0) { a.over = 1; }
  }
  // один шаг заезда: без рисования, его гоняют и игра, и боты
  function slStep(a, dt) {
    var i, o, d, c, G = a.G || (a.G = {}), base;
    for (i = a.pops.length - 1; i >= 0; i--) { a.pops[i].t -= dt; if (a.pops[i].t <= 0) a.pops.splice(i, 1); }
    if (a.ph === 'end') { a.endT += dt; return; }
    if (a.ph !== 'play') return;
    a.t += dt; base = slSpeed(a.t); c = a.chase;
    a.v = base * (a.fall > 0 ? 0.35 : (a.inv > 1.4 ? 0.35 + 0.65 * (2.2 - a.inv) / 0.8 : 1) * (a.boost > 0 ? 1.45 : 1) * (c && !c.out ? 1.2 : 1));
    d = a.v * dt; a.dist += d;
    if (a.fall > 0) { a.fall -= dt; if (a.fall <= 0 && a.over) { a.ph = 'end'; a.endT = 0; a.ev.push('end'); return; } }
    if (a.inv > 0) a.inv -= dt;
    if (a.boost > 0) a.boost -= dt; if (a.mag > 0) a.mag -= dt; if (a.splat > 0) a.splat -= dt; if (a.spin > 0) a.spin -= dt; a.tapAge += dt;
    if (a.comboT > 0) { a.comboT -= dt; if (a.comboT <= 0) a.combo = 0; }
    if (a.jt >= 0) { a.jt += dt; if (a.jt >= slDur(a)) { a.jt = -1; a.ev.push(a.fly ? 'rampland' : 'land');
      // приземлился с трамплина: SLCALM секунд чистого льда
      if (a.fly) { a.calmD = Math.max(a.calmD, a.dist + a.v * SLCALM); slClear(a, -1, a.v * SLCALM); a.st.calm++; }
      a.fly = 0; a.spin = 0; a.botTr = null; a.botMini = null; } }
    if (a.jbuf > 0) { a.jbuf -= dt; if (a.jt < 0 && a.fall <= 0 && a.jbuf > 0) slJump(a); }
    // погоня: собака или дворник с метлой. Скорость выше, ошибаться нельзя. Продержался: ушёл
    if (!c && a.t >= a.chaseAt && !a.over) { a.chase = c = { k: a.rnd2() < 0.5 ? 'dog' : 'broom', t: 7, T: 0, out: 0 }; a.chaseAt = a.t + 30 + a.rnd2() * 18; a.st.chases++; a.ev.push('chase'); }
    else if (c) { c.T += dt; c.t -= dt; if (c.t <= 0) { if (c.out) a.chase = null; else { c.out = 2; c.t = 1; a.st.escapes++; a.extra += 40; a.ev.push('escape'); slPop(a, 'УШЁЛ!', '#63c74d', ' +40'); } } }
    // герой плавно едет за пальцем, берега и остров его не пускают
    slGeo(a, a.dist, G); var lm = slLim(G, a.x); a.tx = slClamp(a.tx, lm[0], lm[1]);
    // лужа: SLSLIP секунд скользко, герой слушается пальца втрое хуже и его водит из стороны в сторону
    var sl = a.slip > 0 ? 1 : 0; if (sl) { a.slip -= dt; a.x += Math.sin(a.t * 13) * 0.5 * dt; }
    while (a.pud.length && a.dist + SLZF >= a.pud[0][0]) { var pq = a.pud.shift(), pg = slGeo(a, a.dist + SLZF, a.pG || (a.pG = {})), pl = slLim(pg, pq[1] || 0.01); a.objs.push({ k: 'puddle', x: slClamp(pq[1], pl[0] + 0.2, pl[1] - 0.2), z: SLZF, hw: 0.26 }); slClear(a, SLZF - 8, SLZF + 30); a.calmD = Math.max(a.calmD, a.dist + SLZF + 30); }
    if (a.fall <= 0) { var want = a.tx - a.x, mv = slClamp(want * (sl ? 3 : 14) * dt, -SLLAT * (sl ? 0.3 : 1) * dt, SLLAT * (sl ? 0.3 : 1) * dt); if (Math.abs(mv) > Math.abs(want)) mv = want; a.x += mv; a.vx += (mv / dt - a.vx) * Math.min(1, dt * 10); } else a.vx *= 0.9;
    a.x = slClamp(a.x, lm[0], lm[1]);
    if (G.seg !== a.seg0) { a.seg0 = G.seg; if (G.k === 'narrow') a.st.narrow++; a.armed = 0; }
    if (G.k === 'fork' && !a.armed && G.isl > 0.3) { a.armed = 1; a.st.fork[(a.x > 0 ? 1 : -1) === G.seg.rich ? 'rich' : 'safe']++; }
    // чистые отрезки: каждые сто метров без удара
    while (a.dist - a.clean0 >= SLPART) { a.clean0 += SLPART; a.parts++; }
    if (a.dist - a.lastHitD > a.st.cleanMax) a.st.cleanMax = a.dist - a.lastHitD;
    if (a.dist >= (a.miles + 1) * 500) { a.miles++; a.ev.push('mile'); }
    a.next -= d; if (a.next <= 0 && !a.over) { slRow(a); a.next += slGap(a.t) * base; }
    for (i = a.objs.length - 1; i >= 0; i--) {
      o = a.objs[i]; if (o.gone) { a.objs.splice(i, 1); continue; } var z0 = o.z; o.z -= d;
      if (o.k === 'sled') { o.x += o.vx * dt; if (o.x > 0.9 && o.vx > 0 || o.x < -0.9 && o.vx < 0) o.vx = -o.vx; }
      else if (o.k === 'dog') { if (!o.run && o.z / base < o.go) { o.run = 1; o.vx = o.dir * o.sp; a.ev.push('bark'); } if (o.run) o.x += o.vx * dt; }
      else if (o.k === 'snow') { if (!o.run && o.z / base < o.go) { o.run = 1; a.ev.push('throw'); } if (o.run) o.x += o.dir * o.sp * dt; }
      else if (o.k === 'coin' && a.mag > 0 && o.z < 18 && o.z > -0.5 && a.fall <= 0) o.x += slClamp(a.x - o.x, -3.2 * dt, 3.2 * dt);
      if (o.z < -4) { a.objs.splice(i, 1); continue; }
      if (o.done || z0 <= -0.9 || o.z > 0.9) continue;
      var dx = Math.abs(o.x - a.x);
      if (o.k === 'coin') {
        if (dx < o.hw + SLHW + (a.mag > 0 ? 0.14 : 0.04) && a.fall <= 0 && (!o.air || slAir(a) || a.mag > 0)) {
          a.combo++; a.comboT = 2.5; if (a.combo > a.st.comboMax) a.st.comboMax = a.combo; var m = slMult(a.combo);
          o.done = 1; a.coins++; a.st.coins++; a.coinPts += 5 * m; a.ev.push('coin'); a.fx.push({ x: o.x, t: 0.35, air: o.air, n: 5 * m }); a.objs.splice(i, 1);
        } continue;
      }
      if (o.k === 'ramp') { if (dx < o.hw + SLHW * 0.6 && a.fall <= 0 && !a.fly) { o.done = 1; a.jt = 0.08; a.fly = 1; a.spin = 0; a.jbuf = 0; a.tapAge = 9; a.flTr = 0; a.st.ramps++; a.ev.push('ramp'); a.calmD = a.dist + a.v * (SLRJ + SLCALM); slClear(a, a.v * (SLRJ - 0.15), a.v * (SLRJ + SLCALM)); for (var j = 1; j <= 4; j++) a.objs.push({ k: 'coin', x: o.x, z: a.v * (0.14 + j * 0.25), hw: 0.1, air: 2 }); } continue; }
      if (o.k === 'pw') { if (dx < o.hw + SLHW + 0.05 && a.fall <= 0) { slPower(a, o.p); a.fx.push({ x: o.x, t: 0.35, air: 0, n: 0 }); a.objs.splice(i, 1); } continue; }
      if (o.k === 'puddle') { if (dx < o.hw + SLHW * 0.5 && a.fall <= 0 && a.jt < 0) { o.done = 1; a.slip = SLSLIP; a.st.puddles++; a.ev.push('puddle'); slPop(a, 'СКОЛЬЗКО!', '#fee761'); if (a.dogName) slPop(a, 'ПРИВЕТ ОТ ', '#fee761', a.dogName + '!'); else slPop(a, 'ПРИВЕТ ОТ СОБАКИ!', '#fee761'); } continue; }
      if (o.k === 'snow') { if (dx < o.hw + SLHW && a.fall <= 0 && !a.fly && a.boost <= 0) { o.done = 1; a.splat = 1.8; a.combo = 0; a.st.splats++; a.ev.push('splat'); slPop(a, 'ШЛЁП!', '#ffffff'); a.objs.splice(i, 1); } continue; }
      if (dx < o.hw + SLHW) {
        if (a.fly && slAir(a)) { o.done = 1; a.st.flown++; continue; }
        if (o.low && slAir(a)) { o.done = 1; a.st.jumped++; a.st.jk[o.k] = (a.st.jk[o.k] || 0) + 1; continue; }
        if (a.boost > 0 && a.fall <= 0) { a.st.smashed++; a.ev.push('smash'); a.fx.push({ x: o.x, t: 0.35, air: 0, n: 0, puff: 1 }); a.objs.splice(i, 1); continue; }
        if (a.inv > 0 || a.fall > 0) continue;
        o.done = 1; slHit(a, o);
      } else if (o.z <= 0 && z0 > 0) { o.done = 1; if (!o.low || !slAir(a)) a.st.dodged++; }
    }
    if (a.task && !a.taskDone && slTaskVal(a) >= a.task.n) { a.taskDone = 1; a.extra += SLTASKPTS; a.ev.push('task'); slPop(a, 'ЗАДАНИЕ ВЫПОЛНЕНО!', '#fee761', ' +' + SLTASKPTS); }
    // запись заезда для призрака: раз в полсекунды дальность, место и прыжок
    a.ghT -= dt; if (a.ghT <= 0) { a.ghT += 0.5; if (a.gh.length < 720) a.gh.push([a.dist, a.x, a.jt >= 0 ? 1 : 0]); }
    if (a.limit && a.t >= a.limit && !a.over) { a.ph = 'end'; a.fin = 1; a.endT = 0; a.ev.push('end'); }
  }
  /* итог. Очки = дальность + шайбы (с множителем комбо) + чистые отрезки + трюки + прочее (погоня, чай, задание).
     coldHead: «холодная голова» на матч в Матче дня, даётся за дальность больше средней, удары не важны */
  function slResult(a, rec) {
    var dist = Math.floor(a.dist), bonus = a.parts * 10 + (a.fin && a.hits === 0 ? 100 : 0);
    return { score: dist + a.coinPts + bonus + a.trickPts + a.extra, dist: dist, coins: a.coins, coinPts: a.coinPts, hits: a.hits, clean: a.hits === 0, cleanParts: a.parts, bonus: bonus, tricks: a.st.tricks + a.st.minis, rampTricks: a.st.tricks, miniTricks: a.st.minis, trickPts: a.trickPts, trickIds: Object.keys(a.st.trs), combo: a.st.comboMax, extra: a.extra, escapes: a.st.escapes,
      task: a.task ? { id: a.task.id, done: !!a.taskDone, badge: a.task.badge } : null, coldHead: dist > a.avg, avg: a.avg, ghost: slGhostPack(a.gh), sec: Math.round(a.t * 10) / 10, rec: dist > (rec || 0), finished: !!a.fin };
  }

  /* ===== призрак: заезд в строку и обратно. Строку можно хранить у себя или переслать другу как код (сервер не нужен).
     На каждые полсекунды три байта: дальность (2) и место с отметкой прыжка (1) ===== */
  function slGhostPack(gh) {
    var s = '', i, q, d, xb; for (i = 0; i < gh.length; i++) { q = gh[i]; d = Math.min(65535, Math.round(q[0])); xb = slClamp(Math.round(q[1] * 50) + 63, 0, 126) | (q[2] ? 128 : 0); s += String.fromCharCode(d >> 8, d & 255, xb); }
    try { return 'G1' + (typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch (e) { return ''; }
  }
  function slGhostUnpack(code) {
    if (!code) return null; if (typeof code !== 'string') return code.s ? code : null; code = code.replace(/\s+/g, ''); if (code.slice(0, 2) !== 'G1') return null;
    try { var b = code.slice(2).replace(/-/g, '+').replace(/_/g, '/'), s = typeof atob === 'function' ? atob(b) : Buffer.from(b, 'base64').toString('binary'), out = [], i; if (!s.length || s.length % 3) return null;
      for (i = 0; i < s.length; i += 3) { var xb = s.charCodeAt(i + 2); out.push([s.charCodeAt(i) * 256 + s.charCodeAt(i + 1), ((xb & 127) - 63) / 50, xb >> 7]); }
      return { s: out, dist: out[out.length - 1][0] }; } catch (e) { return null; }
  }
  // где призрак на секунде t: { dist, x, air } или null, если его заезд уже кончился
  function slGhostAt(g, t) { var f = t / 0.5, i = Math.floor(f), s = g.s; if (i >= s.length - 1) return null; var p = s[i], q = s[i + 1], u = f - i; return { dist: p[0] + (q[0] - p[0]) * u, x: p[1] + (q[1] - p[1]) * u, air: p[2] }; }

  /* ===== боты для автопроверки. Человек замечает помеху не сразу, ведёт палец неточно и иногда зевает.
     rich: как часто на развилке выбирает рукав с шайбами, trick: как часто делает трюк с трамплина ===== */
  var SLBOTS = {
    avg: { look: 1.5, react: 0.34, noise: 0.07, lapse: 0.064, jit: 0.07, rich: 0.5, trick: 0.4, mini: 0.2 },
    strong: { look: 2.2, react: 0.2, noise: 0.03, lapse: 0.008, jit: 0.03, rich: 0.8, trick: 0.9, mini: 0.5 },
    perfect: { look: 4, react: 0, noise: 0, lapse: 0, jit: 0, rich: 1, trick: 1 },
    nojump: { look: 4, react: 0, noise: 0, lapse: 0, jit: 0, nojump: 1, rich: 0, trick: 0 },
    still: { still: 1 }
  };
  function slBot(a, P, R) {
    if (P.still || a.ph !== 'play' || a.fall > 0) return;
    if (a.fly) { if (a.botTr == null) a.botTr = R() < P.trick ? 1 : 0; if (a.botTr && a.spin <= 0 && a.flTr < 1 && a.jt > 0.2) slJump(a); return; }
    if (a.jt >= 0 && !a.mini) { if (a.botMini == null) a.botMini = R() < (P.mini || 0) ? 1 : 0; if (a.botMini && a.jt > 0.15 && a.jt < 0.3) slJump(a); }
    var v = a.v, i, o, near = [], g1 = [], g2 = [], coinX = null, coinZ = 1e9, k = Math.pow(slSpeed(a.t) / SLV0, 1.4), G0 = slGeo(a, a.dist, a.bG || (a.bG = {})), side0 = G0.isl > 0.05 ? (a.x >= 0 ? 1 : -1) : 0;
    for (i = 0; i < a.objs.length; i++) {
      o = a.objs[i]; if (o.z < -0.9 || o.done || o.k === 'snow') continue; var tta = o.z / v; if (tta > P.look) continue;
      if (o.k === 'puddle') continue; if (o.k === 'coin' || o.k === 'ramp' || o.k === 'pw') { if (o.air !== 1 && o.z > 2 && o.z < coinZ && !(side0 && o.x * side0 < 0)) { coinZ = o.z; coinX = o.x; } continue; }
      if (o.bs == null) { o.bs = a.t; o.bl = R() < P.lapse * k; o.be = (R() - 0.5) * 2 * P.noise; o.bj = (R() - 0.5) * 2 * P.jit; }
      if (o.bl || a.t - o.bs < P.react) continue; near.push(o);
    }
    near.sort(function (p, q) { return p.z - q.z; });
    for (i = 0; i < near.length; i++) { if (near[i].z - near[0].z < 4) g1.push(near[i]); else if (!g2.length || near[i].z - g2[0].z < 4) g2.push(near[i]); }
    function px(o) { var tta = Math.max(0, o.z) / v; if (o.k === 'dog') return o.run ? o.x + o.vx * tta : 9; if (o.k === 'sled') return slClamp(o.x + o.vx * tta, -0.9, 0.9); return o.x; }
    function test(x, g) { var r = 0, j; for (j = 0; j < g.length; j++) { var q = g[j], m = q.vx || q.k === 'dog' ? 0.12 : 0.05; if (Math.abs(x - px(q)) < q.hw + SLHW + m) { if (q.low && !P.nojump) r = Math.max(r, 1); else return 2; } } return r; }
    // развилка впереди: заранее выбирает рукав
    var Ga = slGeo(a, a.dist + v * 1.6, a.bG2 || (a.bG2 = {})), pref = null;
    if (Ga.k === 'fork' && a.botSeg !== Ga.seg) { a.botSeg = Ga.seg; a.botSide = (R() < P.rich ? 1 : -1) * Ga.seg.rich; }
    if (a.botSeg && !side0 && a.dist < a.botSeg.d0 + 40 && Ga.seg === a.botSeg) pref = a.botSide * 0.6;
    var best = a.x, bc = 1e9, x, c;
    if (g1.length) {
      var Gt = slGeo(a, a.dist + Math.max(0, g1[0].z), a.bG3 || (a.bG3 = {})), lm = slLim(Gt, side0 || a.x || 1);
      for (x = Math.ceil(lm[0] * 20) / 20; x <= lm[1] + 0.001; x += 0.05) {
        var b1 = test(x, g1); if (b1 === 2) continue; var b2 = g2.length ? test(x, g2) : 0;
        c = Math.abs(x - a.x) + (b1 ? 0.3 : 0) + (b2 === 2 ? 0.25 : 0) + (coinX != null ? Math.abs(x - coinX) * 0.1 : 0) + Math.abs(x) * 0.05 + (pref != null ? Math.abs(x - pref) * 0.5 : 0);
        if (c < bc) { bc = c; best = x; }
      }
      a.tx = best + g1[0].be;
      for (i = 0; i < g1.length; i++) { o = g1[i]; if (o.low && !P.nojump && Math.abs(a.x - px(o)) < o.hw + SLHW + 0.08 && o.z / v < SLJD * 0.5 + o.bj && a.jt < 0) slJump(a); }
    } else if (pref != null) a.tx = pref; else if (coinX != null) a.tx = coinX;
  }
  // заезды ботов без рисования: slSim(число, вид бота, зерно, настройки заезда)
  function slSim(n, kind, seed, o2) {
    var P = SLBOTS[kind] || SLBOTS.avg, R = slRng((seed || 1) * 7919), out = { n: 0, hung: 0, minis: 0, calm: 0, secs: [], dists: [], dist: 0, coins: 0, score: 0, jumped: 0, dodged: 0, jumps: 0, parts: 0, by: {}, pw: {}, tricks: 0, ramps: 0, flown: 0, smashed: 0, chases: 0, escapes: 0, caught: 0, splats: 0, shielded: 0, combo: 0, comboMax: 0, narrow: 0, rich: 0, safe: 0, cold: 0, tasks: {}, tasksDone: {}, wx: {} }, g, i, k;
    for (g = 0; g < n; g++) {
      var q = { seed: (seed || 1) * 1000 + g, sim: 1 }; for (k in (o2 || {})) q[k] = o2[k]; var a = slNew(q), s = a.st;
      for (i = 0; i < 60 * 900 && a.ph === 'play'; i++) { slBot(a, P, R); slStep(a, 1 / 60); a.ev.length = 0; a.fx.length = 0; }
      out.n++; if (a.ph !== 'end') out.hung++; out.secs.push(Math.round(a.t)); out.dists.push(Math.floor(a.dist)); out.dist += a.dist; out.coins += s.coins; out.jumped += s.jumped; out.dodged += s.dodged; out.jumps += s.jumps; out.parts += a.parts;
      out.tricks += s.tricks; out.minis += s.minis; out.calm += s.calm; out.ramps += s.ramps; out.flown += s.flown; out.smashed += s.smashed; out.chases += s.chases; out.escapes += s.escapes; out.caught += s.caught; out.splats += s.splats; out.shielded += s.shielded; out.combo += s.comboMax; out.comboMax = Math.max(out.comboMax, s.comboMax);
      out.narrow += s.narrow; out.rich += s.fork.rich; out.safe += s.fork.safe; var r = slResult(a, 0); out.score += r.score; if (r.coldHead) out.cold++;
      if (a.task) { out.tasks[a.task.id] = (out.tasks[a.task.id] || 0) + 1; if (a.taskDone) out.tasksDone[a.task.id] = (out.tasksDone[a.task.id] || 0) + 1; }
      for (k in s.by) out.by[k] = (out.by[k] || 0) + s.by[k]; for (k in s.pw) out.pw[k] = (out.pw[k] || 0) + s.pw[k];
    }
    var ss = out.secs.slice().sort(function (p, q) { return p - q; }), dd = out.dists.slice().sort(function (p, q) { return p - q; }), sum = 0; for (i = 0; i < ss.length; i++) sum += ss[i];
    out.avg = Math.round(sum / ss.length); out.med = ss[ss.length >> 1]; out.min = ss[0]; out.max = ss[ss.length - 1]; out.p90 = ss[Math.floor(ss.length * 0.9)]; out.dist = Math.round(out.dist / n); out.distMed = dd[dd.length >> 1]; out.coins = Math.round(out.coins / n); out.score = Math.round(out.score / n); out.combo = Math.round(out.combo / n * 10) / 10;
    delete out.dists; return out;
  }

  /* ===== звук: короткие синтезированные сигналы, как в остальных дворовых играх ===== */
  var SLAC = null;
  function slAudio() { try { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; SLAC = SLAC || new AC(); if (SLAC.state === 'suspended') SLAC.resume(); return SLAC; } catch (e) { return null; } }
  function slBeep(notes, vol, pitch) {
    try { var a = slAudio(); if (!a) return; var at = a.currentTime + 0.01, k = pitch || 1;
      notes.forEach(function (n) { var o = a.createOscillator(), g = a.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0] * k, at); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3] * k, at + n[1]);
        g.gain.setValueAtTime((vol || 0.05) * 0.5, at); g.gain.exponentialRampToValueAtTime(0.0001, at + n[1]); o.connect(g); g.connect(a.destination); o.start(at); o.stop(at + n[1] + 0.02); at += n[1] * 0.85; });
    } catch (e) {}
  }
  var SLSFX = {
    // шайба: чем длиннее комбо, тем выше звук (n это шайб подряд)
    coin: function (n) { slBeep([[1319, 0.05, 'triangle'], [1760, 0.09, 'triangle']], 0.07, Math.pow(2, Math.min(n || 0, 24) / 24)); },
    jump: function () { slBeep([[330, 0.12, 'square', 660]], 0.05); },
    land: function () { slBeep([[160, 0.05, 'triangle', 110]], 0.06); },
    hit: function () { slBeep([[200, 0.1, 'triangle', 90], [120, 0.16, 'sawtooth', 60]], 0.09); },
    bark: function () { slBeep([[420, 0.05, 'square', 300], [460, 0.07, 'square', 280]], 0.05); },
    start: function () { slBeep([[392, 0.1, 'triangle'], [523, 0.1, 'triangle'], [784, 0.22, 'triangle']], 0.08); },
    end: function () { slBeep([[523, 0.12], [392, 0.12], [330, 0.12], [262, 0.3]], 0.06); },
    rec: function () { slBeep([[523, 0.08, 'triangle'], [659, 0.08, 'triangle'], [784, 0.08, 'triangle'], [1047, 0.3, 'triangle']], 0.08); },
    ramp: function () { slBeep([[262, 0.3, 'square', 1047]], 0.05); },
    rampland: function () { slBeep([[140, 0.08, 'triangle', 80], [90, 0.1, 'triangle', 60]], 0.09); },
    trick: function () { slBeep([[659, 0.06, 'triangle'], [880, 0.06, 'triangle'], [1319, 0.06, 'triangle'], [1760, 0.16, 'triangle']], 0.08); },
    minitrick: function () { slBeep([[659, 0.05, 'triangle'], [988, 0.09, 'triangle']], 0.07); },
    pw: function () { slBeep([[523, 0.06, 'square'], [784, 0.06, 'square'], [1047, 0.14, 'square']], 0.05); },
    shield: function () { slBeep([[880, 0.08, 'sawtooth', 220], [330, 0.12, 'triangle']], 0.07); },
    smash: function () { slBeep([[180, 0.07, 'sawtooth', 70]], 0.07); },
    chase: function () { slBeep([[420, 0.05, 'square', 300], [460, 0.07, 'square', 280], [420, 0.05, 'square', 300], [500, 0.1, 'square', 280]], 0.06); },
    caught: function () { slBeep([[300, 0.1, 'sawtooth', 150], [200, 0.2, 'sawtooth', 90]], 0.07); },
    escape: function () { slBeep([[523, 0.07, 'triangle'], [784, 0.07, 'triangle'], [1047, 0.18, 'triangle']], 0.07); },
    splat: function () { slBeep([[240, 0.09, 'triangle', 90]], 0.08); },
    throw: function () { slBeep([[700, 0.12, 'triangle', 350]], 0.03); },
    puddle: function () { slBeep([[620, 0.14, 'triangle', 300], [300, 0.16, 'triangle', 520]], 0.07); },
    cheer: function () { slBeep([[660, 0.07, 'square', 880], [740, 0.07, 'square', 990], [880, 0.14, 'square', 1175]], 0.035); },
    task: function () { slBeep([[784, 0.08, 'triangle'], [988, 0.08, 'triangle'], [1175, 0.08, 'triangle'], [1568, 0.3, 'triangle']], 0.08); }
  };
  /* музыка синтезом: бас и перебор по четырём аккордам. Темп и число голосов растут со скоростью k (1 на старте).
     Позже сюда встанет готовый трек: в opts.music отдаётся объект с теми же tick(k, on) и stop() */
  function slMusic() {
    var acc = 0, step = 0, CH = [[110, 131, 165], [87.3, 110, 131], [131, 165, 196], [98, 123.5, 147]];
    function note(f, len, type, vol) { try { var a = slAudio(); if (!a) return; var at = a.currentTime + 0.02, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g); g.connect(a.destination); o.start(at); o.stop(at + len + 0.02); } catch (e) {} }
    return {
      steps: 0,
      tick: function (k, on, dt) {
        if (!on) return; acc += dt * (3.6 + 3.2 * slClamp(k - 1, 0, 1.6)); if (acc < 1) return; acc = acc % 1; var c = CH[(step >> 3) & 3], i = step & 7, len = 0.9 / (3.6 + 3.2 * slClamp(k - 1, 0, 1.6));
        if (i % 4 === 0) note(c[0], len * 3, 'triangle', 0.05); else if (i % 4 === 2 && k > 1.2) note(c[0] * 2, len * 1.5, 'triangle', 0.03);
        note(c[[0, 1, 2, 1, 2, 1, 0, 2][i]] * 2, len, 'square', 0.011);
        if (k > 1.35 && i % 2) note(6200, 0.025, 'square', 0.006);
        if (k > 1.7) note(c[[2, 2, 1, 2, 0, 1, 2, 0][i]] * 4, len * 0.8, 'triangle', 0.016);
        step++; this.steps++;
      },
      stop: function () {}
    };
  }

  /* ===== рисунки: всё кодом, в палитре игры ===== */
  function slCan(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function slSpr(w, h, fn) { var c = slCan(w, h), x = c.getContext('2d'); fn(function (cl, bx, by, bw, bh) { x.fillStyle = cl; x.fillRect(bx, by, bw, bh); }, x); return c; }
  function slEll(B, cl, cx, cy, rx, ry) { for (var y = -ry; y <= ry; y++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry + 0.01)))); if (w > 0) B(cl, cx - w, cy + y, w * 2, 1); } }
  // красит непрозрачные точки холста умножением на цвет (свет времени суток)
  function slTint(c, col) { if (!col) return; var t = slCan(c.width, c.height), x = t.getContext('2d'); x.drawImage(c, 0, 0); var g = c.getContext('2d'); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(t, 0, 0); g.globalCompositeOperation = 'source-over'; }
  // тёмный контур вокруг рисунка: так помеха с первого взгляда отличается от пятен и разметки на льду
  function slOut(c, col, t) { t = t || 2; var o = slCan(c.width + t * 2, c.height + t * 2), g = o.getContext('2d'), m = slCan(c.width, c.height), mx = m.getContext('2d'), dx, dy; mx.drawImage(c, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = col || '#181425'; mx.fillRect(0, 0, c.width, c.height);
    for (dx = -t; dx <= t; dx++) for (dy = -t; dy <= t; dy++) if (Math.abs(dx) + Math.abs(dy) <= t + (t > 1 ? 1 : 0) && (dx || dy)) g.drawImage(m, t + dx, t + dy); g.drawImage(c, t, t); return o; }
  var SLSP = null, SLIMG = {};
  /* рисунки PixelLab (19 декабря): слои берега sl<N>_far / _near / _lit и спрайты sl_<ключ>.png из вшитых файлов игры. Нет файла: рисует код, как раньше.
     Герой (19.12.2026 днём): целый кадр sl_hero_stand / step / nohat / wave 72 на 104, точка ног (36, 98); шапка sl_hero_hat отдельно (место в кадре 21, 17).
     Трюки с отдельной клюшкой и ногами (пропеллер, гитара, шпагат) и герой не в красном остаются кодом */
  function slImg(n) { var a = (typeof window !== 'undefined' && window.__assets) || {}; if (!a[n] || typeof Image === 'undefined') return null; if (!SLIMG[n]) { SLIMG[n] = new Image(); SLIMG[n].src = a[n]; } var i = SLIMG[n]; return i.complete && i.naturalWidth ? i : null; }
  try { (function () { var a = (typeof window !== 'undefined' && window.__assets) || {}, k; for (k in a) if (/^sl(\d_|_)/.test(k)) slImg(k); })(); } catch (e) {}
  // подмена спрайтов кода рисунками: ключ файла sl_<ключ> или sl_<ключ>_<номер кадра или имя>. Возвращает false, пока какой-то рисунок ещё грузится
  function slArt(S) {
    var a = (typeof window !== 'undefined' && window.__assets) || {}, f, ok = true;
    for (f in a) { var m = /^sl_([A-Za-z0-9]+)(?:_([A-Za-z0-9]+))?\.png$/.exec(f); if (!m || m[1] === 'hero') continue; var im = slImg(f), has = m[2] == null ? !!S[m[1]] : !!(S[m[1]] && S[m[1]][m[2]]); if (!has) continue; if (!im) { ok = false; continue; }
      var c = slCan(im.naturalWidth, im.naturalHeight); c.getContext('2d').drawImage(im, 0, 0); if (m[2] == null) S[m[1]] = c; else S[m[1]][m[2]] = c; }
    return ok;
  }
  function slSprites() {
    if (SLSP) return SLSP; var S = {};
    /* язык рисунков. Перепрыгнуть можно низкое и тонкое: ветка, трещина, пустые санки (над ними зелёная стрелка).
       Объезжать надо высокое и объёмное: сугроб и полынья с красными вешками, рыбак, собака. У всех помех тёмный контур и тень */
    S.branch = slOut(slSpr(66, 14, function (B) { B('#3e2731', 0, 8, 66, 5); B('#733e39', 0, 7, 66, 3); B('#b86f50', 3, 7, 42, 1); B('#733e39', 14, 2, 3, 6); B('#733e39', 12, 1, 3, 2); B('#733e39', 40, 3, 3, 5); B('#733e39', 43, 1, 3, 3); B('#3e2731', 54, 12, 8, 2);
      B('#265c42', 9, 0, 5, 3); B('#3e8948', 10, 1, 3, 1); B('#265c42', 45, 0, 5, 3); B('#3e8948', 46, 1, 3, 1); B('#ead4aa', 0, 8, 2, 4); B('#ead4aa', 64, 8, 2, 4); }));
    // снежная куча на берегу и на острове: украшение, мягкая и без контура
    S.pile = slSpr(66, 38, function (B) { slEll(B, '#c7dcf0', 33, 22, 30, 15); slEll(B, '#ffffff', 31, 20, 27, 14); slEll(B, '#ffffff', 20, 12, 12, 9); slEll(B, '#c7dcf0', 46, 26, 12, 6); slEll(B, '#ffffff', 44, 24, 11, 5); });
    function pole(B, px, fl) { for (var y = 0; y < 34; y++) B(Math.floor(y / 6) % 2 ? '#ffffff' : '#e43b44', px, y, 4, 1); for (y = 0; y < 8; y++) B(y < 5 ? '#e43b44' : '#9e2835', fl > 0 ? px + 4 : px - 12 + y, y + 1, 12 - y, 1); B('#fee761', px, 0, 4, 2); }
    // сугроб: высокая куча в три кома, сбоку синяя тень, сверху красная вешка
    S.drift = slOut(slSpr(76, 58, function (B, x) {
      slEll(B, '#5a8fd0', 38, 44, 37, 13); slEll(B, '#8fb8e0', 35, 43, 33, 12); slEll(B, '#ffffff', 30, 41, 27, 10);
      slEll(B, '#5a8fd0', 35, 31, 26, 14); slEll(B, '#8fb8e0', 32, 30, 22, 13); slEll(B, '#ffffff', 28, 28, 17, 10);
      slEll(B, '#5a8fd0', 31, 19, 16, 9); slEll(B, '#8fb8e0', 29, 18, 13, 8); slEll(B, '#ffffff', 26, 17, 9, 6);
      B('#8fb8e0', 10, 37, 24, 2); B('#8fb8e0', 16, 25, 16, 2); B('#c7dcf0', 8, 48, 30, 1);
      x.clearRect(0, 54, 76, 4); B('#5a8fd0', 6, 52, 64, 2); pole(B, 54, 1); }), '#181425');
    // полынья: тёмная вода в белой кромке, по краям две красные вешки с флажками
    S.hole = slOut(slSpr(84, 48, function (B) { slEll(B, '#ffffff', 42, 35, 29, 12); slEll(B, '#8fb8e0', 42, 35, 26, 10); slEll(B, '#124e89', 42, 36, 23, 8); slEll(B, '#181425', 42, 37, 19, 6); B('#0099db', 27, 34, 8, 1); B('#0099db', 43, 39, 10, 1); B('#2ce8f5', 33, 37, 4, 1);
      B('#ffffff', 49, 33, 6, 2); B('#c7dcf0', 50, 35, 4, 1); B('#ffffff', 21, 36, 3, 2); pole(B, 7, 1); pole(B, 73, -1); }));
    S.fisher = slSpr(64, 66, function (B) {
      slEll(B, '#8fb8e0', 14, 59, 13, 5); slEll(B, '#124e89', 14, 60, 10, 3); slEll(B, '#181425', 14, 60, 7, 2);
      B('#181425', 34, 44, 24, 16); B('#733e39', 35, 45, 22, 14); B('#b86f50', 35, 45, 22, 3); B('#3e2731', 45, 50, 2, 6);
      B('#181425', 28, 20, 26, 28); B('#265c42', 29, 21, 24, 26); B('#3e8948', 29, 21, 4, 22); B('#193c3e', 47, 23, 6, 24);
      B('#181425', 22, 44, 18, 10); B('#3a4466', 23, 45, 16, 8); B('#181425', 16, 52, 12, 8); B('#3e2731', 17, 53, 10, 6);
      B('#181425', 31, 5, 20, 17); B('#733e39', 32, 6, 18, 8); B('#b86f50', 32, 6, 18, 2); B('#733e39', 46, 12, 5, 8); B('#e8b796', 32, 13, 14, 8); B('#c98a5e', 32, 19, 8, 2); B('#181425', 35, 15, 2, 2); B('#f4f4f4', 32, 18, 9, 4);
      B('#181425', 20, 27, 12, 6); B('#265c42', 21, 28, 11, 4); B('#e43b44', 18, 28, 4, 4);
      B('#3e2731', 4, 12, 16, 1); B('#3e2731', 8, 13, 12, 1); B('#3e2731', 12, 14, 8, 15); B('#733e39', 4, 11, 1, 2); B('#c0cbdc', 4, 13, 1, 44); B('#e43b44', 3, 54, 3, 3);
      B('#181425', 54, 50, 9, 10); B('#5a6988', 55, 51, 7, 8); B('#c0cbdc', 55, 51, 7, 1); });
    // санки: пустые, низкие, едут поперёк. Их берут прыжком
    function sled(fr) { return slOut(slSpr(48, 17, function (B) {
      B('#b86f50', 4, 5, 38, 3); B('#733e39', 4, 7, 38, 1); B('#ead4aa', 6, 5, 34, 1); for (var i = 0; i < 4; i++) B('#733e39', 12 + i * 8, 5, 1, 3);
      B('#e43b44', 10, 1, 22, 4); B('#9e2835', 10, 4, 22, 1); B('#ffffff', 13, 2, 5, 1); B('#fee761', 24, 1, 2, 4);
      B('#5a6988', 8, 8, 2, 6); B('#5a6988', 34, 8, 2, 6); B('#c0cbdc', 2, 14, 42, 2); B('#c0cbdc', 43, 11, 3, 4); B('#c0cbdc', 45, 8, 2, 4); B('#feae34', 42, fr ? 4 : 5, 4, 1); B('#feae34', 46, fr ? 5 : 6, 2, 2); }), '#181425'); }
    S.sled = [sled(0), sled(1)];
    function dog(fr) { return slSpr(44, 30, function (B) {
      B('#181425', 8, 9, 26, 12); B('#b86f50', 9, 10, 24, 10); B('#733e39', 9, 10, 24, 3); B('#f4f4f4', 26, 16, 7, 4);
      B('#181425', 30, 2, 13, 12); B('#b86f50', 31, 3, 11, 10); B('#733e39', 31, 1, 4, 6); B('#181425', 38, 6, 2, 2); B('#181425', 41, 8, 3, 3); B('#f4f4f4', 36, 10, 6, 3); B('#e43b44', 38, 13, 3, 3 + fr);
      B('#181425', 2, fr ? 4 : 7, 8, 4); B('#b86f50', 3, fr ? 5 : 8, 7, 2); B('#f4f4f4', 2, fr ? 5 : 8, 2, 2);
      if (fr) { B('#733e39', 6, 20, 4, 8); B('#733e39', 14, 20, 4, 5); B('#733e39', 24, 20, 4, 5); B('#733e39', 34, 18, 4, 8); B('#f4f4f4', 4, 26, 4, 2); B('#f4f4f4', 36, 25, 4, 2); }
      else { B('#733e39', 11, 20, 4, 9); B('#733e39', 16, 20, 4, 8); B('#733e39', 24, 20, 4, 8); B('#733e39', 29, 20, 4, 9); B('#f4f4f4', 11, 27, 4, 2); B('#f4f4f4', 29, 27, 4, 2); } }); }
    S.dog = [dog(0), dog(1)];
    S.coin = [14, 10, 4, 10].map(function (w, i) { return slSpr(16, 16, function (B) { var x0 = 8 - w / 2; if (w > 4) { slEll(B, '#b86f50', 8, 8, w / 2 + 1, 8); slEll(B, '#feae34', 8, 8, w / 2, 7); slEll(B, '#fee761', 8, 7, Math.max(1, w / 2 - 2), 5); B('#ffffff', x0 + 2, 4, 2, 2); if (w > 10) { B('#feae34', 6, 6, 4, 4); B('#b86f50', 7, 7, 2, 2); } } else { B('#b86f50', 6, 0, 4, 16); B('#feae34', 7, 1, 2, 14); B('#fee761', 7, 2, 1, 8); } }); });
    S.puck = slSpr(16, 12, function (B) { slEll(B, '#ffffff', 8, 7, 8, 4); slEll(B, '#ffffff', 8, 4, 8, 4); slEll(B, '#3a4466', 8, 7, 7, 3); B('#3a4466', 1, 4, 14, 4); slEll(B, '#8b9bb4', 8, 4, 7, 3); slEll(B, '#c0cbdc', 8, 4, 5, 2); B('#ffffff', 5, 3, 4, 1); });
    S.puckG = slSpr(16, 12, function (B) { slEll(B, '#ffffff', 8, 7, 8, 4); slEll(B, '#ffffff', 8, 4, 8, 4); slEll(B, '#b86f50', 8, 7, 7, 3); B('#b86f50', 1, 4, 14, 4); slEll(B, '#feae34', 8, 4, 7, 3); slEll(B, '#fee761', 8, 4, 5, 2); B('#ffffff', 5, 3, 4, 1); });   // подарок первому составу: золотая шайба
    S.puck0 = slSpr(16, 12, function (B) { slEll(B, '#5a6988', 8, 6, 8, 5); slEll(B, '#181425', 8, 6, 7, 4); B('#5a6988', 5, 5, 6, 1); B('#5a6988', 7, 3, 1, 5); });
    S.fir = slSpr(44, 78, function (B) { B('#3e2731', 20, 62, 5, 14); var y, w; for (var t = 0; t < 5; t++) for (y = 0; y < 16; y++) { w = Math.round((y + 2) * (0.75 + t * 0.2)); B(y > 12 ? '#193c3e' : '#265c42', 22 - w, 4 + t * 12 + y, w * 2, 1); if (y < 4) B('#ffffff', 22 - w, 4 + t * 12 + y, Math.max(2, w + 2), 1); }
      B('#ffffff', 21, 2, 3, 3); slEll(B, '#ffffff', 22, 76, 18, 2); });
    function flag(cl, dk) { return slSpr(22, 46, function (B) { slEll(B, '#c7dcf0', 6, 43, 6, 2); B('#181425', 4, 2, 3, 42); B('#c0cbdc', 5, 3, 1, 40); for (var i = 0; i < 7; i++) { B('#181425', 7, 3 + i, 14 - i * 2, 1); B('#181425', 7, 16 - i, 14 - i * 2, 1); } for (i = 0; i < 6; i++) { B(cl, 7, 4 + i, 12 - i * 2, 1); B(dk, 7, 15 - i, 12 - i * 2, 1); } B('#181425', 3, 0, 5, 3); B('#fee761', 4, 1, 3, 1); }); }
    S.flagR = flag('#e43b44', '#9e2835'); S.flagB = flag('#0099db', '#124e89');
    S.reeds = slSpr(40, 34, function (B) { slEll(B, '#c7dcf0', 20, 28, 20, 6); slEll(B, '#ffffff', 19, 26, 17, 5); var xs = [8, 13, 17, 22, 27, 31], hs = [16, 22, 12, 24, 18, 13]; for (var i = 0; i < 6; i++) { B('#b86f50', xs[i], 26 - hs[i], 1, hs[i]); B('#733e39', xs[i] - 1, 24 - hs[i], 3, 6); } B('#ead4aa', 10, 16, 1, 9); B('#ead4aa', 25, 12, 1, 12); });
    function lamp(on) { return slSpr(22, 84, function (B) { B('#181425', 9, 14, 4, 68); B('#3a4466', 10, 14, 2, 68); B('#181425', 6, 80, 10, 4); B('#181425', 4, 4, 14, 12); B(on ? '#fee761' : '#8b9bb4', 6, 6, 10, 8); if (on) B('#ffffff', 8, 8, 6, 4); B('#181425', 2, 2, 18, 3); B('#181425', 8, 0, 6, 2); B('#ffffff', 3, 1, 16, 1); }); }
    S.lamp = [lamp(0), lamp(1)];
    S.jumpmark = slSpr(13, 13, function (B) { B('#181425', 4, 5, 5, 8); B('#181425', 0, 5, 13, 3); B('#181425', 2, 3, 9, 2); B('#181425', 4, 1, 5, 2); B('#181425', 5, 0, 3, 1); B('#63c74d', 5, 6, 3, 6); B('#63c74d', 1, 6, 11, 1); B('#63c74d', 3, 4, 7, 2); B('#63c74d', 5, 2, 3, 2); B('#63c74d', 6, 1, 1, 1); });
    slSprites2(S);
    if (slArt(S)) SLSP = S;
    return S;
  }
  // рисунки новых вещей: берега, трамплин, усиления, погоня, значки. Всё кодом, до рисунков художника
  function slSprites2(S) {
    function kid(c1, c2, fr) { return slSpr(18, 34, function (B) {
      B('#181425', 4, 11, 10, 14); B(c1, 5, 12, 8, 12);
      if (fr) { B('#181425', 0, 3, 5, 11); B('#181425', 13, 3, 5, 11); B(c1, 1, 5, 3, 9); B(c1, 14, 5, 3, 9); B('#ffffff', 1, 3, 3, 3); B('#ffffff', 14, 3, 3, 3); }
      else { B('#181425', 1, 12, 4, 13); B('#181425', 13, 12, 4, 13); B(c1, 2, 13, 3, 9); B(c1, 13, 13, 3, 9); B('#ffffff', 2, 22, 3, 2); B('#ffffff', 13, 22, 3, 2); }
      B('#3a4466', 5, 24, 3, 7); B('#3a4466', 10, 24, 3, 7); B('#181425', 4, 30, 5, 4); B('#181425', 9, 30, 5, 4);
      B('#181425', 4, 3, 10, 9); B('#e8b796', 5, 5, 8, 6); B('#181425', 7, 7, 1, 2); B('#181425', 10, 7, 1, 2); B('#9e2835', 8, fr ? 9 : 10, 2, fr ? 2 : 1);
      B(c2, 4, 1, 10, 4); B('#ffffff', 4, 4, 10, 1); B('#ffffff', 8, 0, 2, 1); B(c2, 5, 11, 8, 2); }); }
    S.kids = [['#e43b44', '#0099db'], ['#0099db', '#fee761'], ['#63c74d', '#e43b44'], ['#f77622', '#3e8948']].map(function (q) { return [kid(q[0], q[1], 0), kid(q[0], q[1], 1)]; });
    // человек с санками на берегу
    S.sledman = slSpr(44, 34, function (B, x) { x.drawImage(S.kids[1][0], 0, 0); B('#733e39', 17, 22, 9, 1); B('#181425', 25, 24, 18, 4); B('#b86f50', 26, 25, 16, 2); B('#5a6988', 24, 31, 20, 2); B('#5a6988', 27, 28, 2, 3); B('#5a6988', 39, 28, 2, 3); B('#e43b44', 30, 21, 8, 4); });
    function house(lit) { return slSpr(64, 60, function (B) {
      slEll(B, '#ffffff', 32, 57, 31, 3); B('#181425', 6, 26, 52, 32); B('#733e39', 7, 27, 50, 30); for (var y = 31; y < 57; y += 6) B('#3e2731', 7, y, 50, 1);
      for (var k = 0; k < 18; k++) { var rw = 62 - k * 3.2; B('#181425', Math.round(32 - rw / 2), 27 - k, Math.round(rw), 1); B(k < 2 ? '#c7dcf0' : '#ffffff', Math.round(32 - rw / 2) + 1, 26 - k, Math.round(rw) - 2, 1); }
      B('#181425', 43, 3, 8, 12); B('#733e39', 44, 4, 6, 11); B('#ffffff', 43, 2, 8, 2);
      B('#181425', 13, 34, 16, 15); B(lit ? '#fee761' : '#3a4466', 14, 35, 14, 13); if (lit) B('#feae34', 14, 44, 14, 4); B('#181425', 20, 35, 2, 13); B('#181425', 14, 40, 14, 2); B('#ffffff', 12, 49, 18, 2);
      B('#181425', 37, 37, 12, 20); B('#3e2731', 38, 38, 10, 19); B('#feae34', 45, 47, 2, 2); }); }
    S.house = [house(0), house(1)];
    S.snowman = slSpr(26, 42, function (B) {
      slEll(B, '#8fb8e0', 13, 39, 12, 3); slEll(B, '#c7dcf0', 13, 30, 11, 10); slEll(B, '#ffffff', 12, 29, 10, 9); slEll(B, '#c7dcf0', 13, 17, 8, 7); slEll(B, '#ffffff', 12, 16, 7, 6); slEll(B, '#c7dcf0', 13, 7, 6, 5); slEll(B, '#ffffff', 12, 7, 5, 5);
      B('#181425', 10, 5, 2, 2); B('#181425', 14, 5, 2, 2); B('#f77622', 12, 8, 5, 2); B('#181425', 12, 15, 2, 2); B('#181425', 12, 20, 2, 2); B('#e43b44', 7, 11, 12, 2); B('#e43b44', 16, 12, 3, 6);
      B('#5a6988', 8, 0, 10, 3); B('#3a4466', 6, 2, 14, 2); B('#733e39', 1, 13, 6, 1); B('#733e39', 0, 11, 2, 2); B('#733e39', 20, 14, 6, 1); B('#733e39', 24, 12, 2, 2); });
    S.bench = slSpr(40, 22, function (B) { slEll(B, '#c7dcf0', 20, 20, 19, 2); B('#181425', 5, 12, 3, 9); B('#181425', 32, 12, 3, 9); B('#181425', 3, 2, 34, 6); B('#733e39', 4, 3, 32, 4); B('#181425', 2, 10, 36, 4); B('#b86f50', 3, 11, 34, 2); B('#ffffff', 4, 1, 32, 2); B('#ffffff', 3, 9, 20, 2); });
    function fire(fr) { return slSpr(26, 30, function (B) { slEll(B, '#8b9bb4', 13, 27, 12, 3); B('#181425', 3, 22, 20, 5); B('#733e39', 4, 23, 18, 3); B('#3e2731', 8, 20, 10, 4);
      var f = fr ? [[9, 8, 8, 14], [7, 13, 12, 9], [11, 3, 3, 6]] : [[8, 10, 9, 12], [6, 15, 13, 7], [13, 5, 3, 6]]; f.forEach(function (q) { B('#f77622', q[0], q[1], q[2], q[3]); }); B('#feae34', fr ? 10 : 9, 13, 6, 9); B('#fee761', 11, fr ? 16 : 17, 3, 5); B('#feae34', fr ? 5 : 19, 6, 1, 1); B('#fee761', fr ? 18 : 7, 2, 1, 1); }); }
    S.fire = [fire(0), fire(1)];
    // трамплин: снежная горка, по стрелкам видно, что на неё надо заехать
    S.ramp = slSpr(60, 30, function (B) {
      for (var y = 0; y < 25; y++) { var w = Math.round(46 + y / 24 * 14); B('#8fb8e0', 30 - w / 2 - 1, 4 + y, w + 2, 1); B(y < 2 ? '#ffffff' : y % 6 === 5 ? '#c7dcf0' : '#f3f8fc', 30 - w / 2, 4 + y, w, 1); }
      B('#ffffff', 6, 0, 48, 3); B('#8fb8e0', 7, 3, 46, 2);
      for (var c = 0; c < 2; c++) for (var i = 0; i < 7; i++) { B('#0099db', 30 - i * 2 - 2, 8 + c * 9 + i, 3, 3); B('#0099db', 30 + i * 2 - 1, 8 + c * 9 + i, 3, 3); }
      B('#3e8948', 2, 0, 2, 12); B('#3e8948', 56, 0, 2, 12); B('#63c74d', 2, 0, 2, 4); B('#63c74d', 56, 0, 2, 4); }); S.ramp = slOut(S.ramp, '#124e89', 1);
    function pw(ring, icon) { return slSpr(20, 20, function (B) { slEll(B, '#181425', 10, 10, 10, 10); slEll(B, ring, 10, 10, 9, 9); slEll(B, '#262b44', 10, 10, 7, 7); icon(B); }); }
    S.pw = {
      thermos: pw('#63c74d', function (B) { B('#181425', 7, 3, 7, 14); B('#c0cbdc', 8, 4, 5, 12); B('#e43b44', 8, 8, 5, 6); B('#ffffff', 9, 9, 1, 4); B('#8b9bb4', 8, 6, 5, 1); B('#ffffff', 9, 2, 3, 2); }),
      boost: pw('#fee761', function (B) { B('#fee761', 11, 3, 3, 3); B('#fee761', 9, 6, 4, 2); B('#fee761', 7, 8, 7, 2); B('#fee761', 9, 10, 4, 2); B('#fee761', 8, 12, 3, 2); B('#fee761', 7, 14, 2, 3); B('#ffffff', 11, 4, 1, 2); }),
      magnet: pw('#e43b44', function (B) { B('#e43b44', 5, 5, 4, 9); B('#e43b44', 12, 5, 4, 9); B('#e43b44', 6, 13, 9, 3); B('#9e2835', 8, 12, 5, 1); B('#ffffff', 5, 4, 4, 3); B('#ffffff', 12, 4, 4, 3); }),
      shield: pw('#2ce8f5', function (B) { B('#0099db', 5, 4, 11, 7); B('#0099db', 6, 11, 9, 2); B('#0099db', 7, 13, 7, 2); B('#0099db', 9, 15, 3, 2); B('#2ce8f5', 6, 5, 4, 6); B('#2ce8f5', 7, 11, 3, 2); B('#ffffff', 7, 6, 1, 4); })
    };
    // погоня: собака и дворник со спины
    function dogb(fr) { return slSpr(36, 32, function (B) {
      B('#181425', 8, 3, 4, 8); B('#733e39', 9, 4, 3, 7); B('#181425', 20, 3, 4, 8); B('#733e39', 20, 4, 3, 7); B('#181425', 9, 2, 14, 12); B('#b86f50', 10, 3, 12, 10); B('#733e39', 10, 3, 12, 3);
      slEll(B, '#181425', 16, 20, 12, 9); slEll(B, '#b86f50', 16, 20, 11, 8); slEll(B, '#733e39', 16, 15, 8, 3); B('#f4f4f4', 12, 24, 8, 3);
      var tx0 = fr ? 29 : 26; B('#181425', 25, 17, 5, 5); B('#181425', tx0 - 1, 7, 5, 12); B('#733e39', 26, 18, 3, 3); B('#733e39', tx0, 11, 3, 8); B('#f4f4f4', tx0, 8, 3, 4);
      B('#181425', 6, 25, 7, fr ? 7 : 4); B('#733e39', 7, 25, 5, fr ? 6 : 3); B('#181425', 19, 25, 7, fr ? 4 : 7); B('#733e39', 20, 25, 5, fr ? 3 : 6); B('#f4f4f4', 7, fr ? 29 : 26, 5, 2); B('#f4f4f4', 20, fr ? 26 : 29, 5, 2); }); }
    S.dogb = [dogb(0), dogb(1)];
    function broom(fr) { return slSpr(40, 64, function (B) {
      var by = fr ? 6 : 0, bx = fr ? -3 : 0;
      B('#b86f50', 33 + bx, 6 + by, 2, 26 - by); B('#181425', 28 + bx, by, 12, 9); B('#feae34', 29 + bx, by + 1, 10, 7); B('#f77622', 29 + bx, by + 1, 10, 1); for (var i = 0; i < 5; i++) B('#b86f50', 30 + bx + i * 2, by + 3, 1, 5);
      B('#181425', 9, 55, 9, 9); B('#5a6988', 10, 56, 7, 7); B('#181425', 20, 55, 9, 9); B('#5a6988', 21, 56, 7, 7); B('#181425', 10, 42, 8, 14); B('#262b44', 11, 42, 6, 13); B('#181425', 20, 42, 8, 14); B('#262b44', 21, 42, 6, 13);
      B('#181425', 6, 20, 26, 24); B('#5a6988', 7, 21, 24, 22); B('#f77622', 9, 22, 20, 18); B('#fee761', 9, 28, 20, 2); B('#fee761', 9, 34, 20, 2); B('#c0cbdc', 9, 29, 20, 1);
      B('#181425', 2, 21, 6, 20); B('#5a6988', 3, 22, 4, 15); B('#181425', 3, 37, 4, 4); B('#181425', 30, 14 + by, 6, 18 - by); B('#5a6988', 31, 15 + by, 4, 16 - by); B('#181425', 31, 12 + by, 5, 4);
      B('#181425', 11, 4, 16, 17); B('#733e39', 12, 5, 14, 9); B('#b86f50', 12, 5, 14, 2); B('#3e2731', 10, 10, 4, 9); B('#3e2731', 24, 10, 4, 9); B('#e8b796', 15, 15, 8, 4); B('#3e2731', 16, 3, 6, 2); }); }
    S.broom = [broom(0), broom(1)];
    S.fish = slSpr(16, 8, function (B) { slEll(B, '#3a4466', 6, 4, 6, 3); B('#3a4466', 11, 3, 2, 3); B('#3a4466', 13, 1, 2, 7); B('#5a6988', 3, 3, 1, 1); });
    S.fishup = slSpr(8, 15, function (B) { B('#8b9bb4', 1, 0, 6, 3); slEll(B, '#181425', 4, 9, 4, 6); slEll(B, '#c0cbdc', 4, 9, 3, 5); B('#ffffff', 3, 6, 1, 5); B('#181425', 5, 11, 1, 1); });
    // указатель на развилке: золотая доска показывает рукав с шайбами
    S.sign = slSpr(52, 48, function (B) { slEll(B, '#c7dcf0', 26, 45, 12, 3); B('#181425', 24, 6, 5, 40); B('#733e39', 25, 7, 3, 38); B('#ffffff', 24, 5, 5, 2);
      B('#181425', 0, 8, 25, 16); B('#feae34', 1, 9, 23, 14); B('#fee761', 1, 9, 23, 2); for (var i = 0; i < 3; i++) { slEll(B, '#181425', 5 + i * 7, 17, 3, 3); slEll(B, '#ffffff', 5 + i * 7, 16, 2, 2); }
      B('#181425', 28, 20, 24, 14); B('#5a6988', 29, 21, 22, 12); B('#8b9bb4', 29, 21, 22, 2); B('#c0cbdc', 33, 27, 14, 2); B('#c0cbdc', 44, 25, 2, 6); B('#c0cbdc', 46, 26, 2, 4); });
    S.ball = slSpr(9, 9, function (B) { slEll(B, '#8fb8e0', 4, 5, 4, 4); slEll(B, '#ffffff', 4, 4, 4, 4); B('#c7dcf0', 5, 6, 2, 1); });
    // значки за задания: медаль и свой знак на каждое id из SLTASKS
    var em = {
      coins30: function (B) { slEll(B, '#3a4466', 11, 16, 4, 4); slEll(B, '#c0cbdc', 11, 15, 3, 2); },
      sled3: function (B) { B('#733e39', 6, 14, 10, 2); B('#3a4466', 6, 18, 11, 1); B('#3a4466', 7, 16, 1, 2); B('#3a4466', 14, 16, 1, 2); B('#e43b44', 9, 11, 4, 3); },
      clean900: function (B) { B('#0099db', 10, 11, 2, 10); B('#0099db', 6, 15, 10, 2); B('#0099db', 7, 12, 2, 2); B('#0099db', 13, 12, 2, 2); B('#0099db', 7, 18, 2, 2); B('#0099db', 13, 18, 2, 2); },
      trick3: function (B) { B('#e43b44', 10, 11, 2, 10); B('#e43b44', 6, 14, 10, 3); B('#e43b44', 8, 13, 6, 6); B('#e43b44', 7, 19, 2, 2); B('#e43b44', 13, 19, 2, 2); },
      combo25: function (B) { B('#e43b44', 8, 14, 6, 7); B('#e43b44', 10, 10, 3, 5); B('#f77622', 9, 16, 4, 5); B('#ffffff', 10, 18, 2, 2); },
      jump12: function (B) { B('#3e8948', 10, 13, 3, 8); B('#3e8948', 8, 13, 7, 2); B('#3e8948', 9, 12, 5, 1); B('#3e8948', 10, 11, 3, 1); B('#3e8948', 11, 10, 1, 1); },
      escape1: function (B) { B('#733e39', 8, 15, 6, 5); B('#733e39', 7, 12, 2, 2); B('#733e39', 10, 11, 2, 2); B('#733e39', 13, 12, 2, 2); },
      dist2000: function (B) { B('#181425', 8, 11, 1, 10); B('#e43b44', 9, 11, 6, 4); B('#9e2835', 9, 14, 4, 1); }
    };
    function medal(fn) { return slSpr(22, 26, function (B) { B('#9e2835', 5, 0, 5, 10); B('#e43b44', 6, 0, 3, 9); B('#124e89', 12, 0, 5, 10); B('#0099db', 13, 0, 3, 9); slEll(B, '#181425', 11, 16, 10, 10); slEll(B, '#b86f50', 11, 16, 9, 9); slEll(B, '#feae34', 11, 16, 8, 8); slEll(B, '#fee761', 11, 15, 7, 7); (fn || em.trick3)(B); }); }
    S.badge = {}; SLTASKS.forEach(function (q) { S.badge[q.id] = medal(em[q.id]); }); S.badge0 = medal(null);
  }

  /* ===== пейзаж: слои рисуются один раз на вид и время суток, живые мелочи каждый кадр ===== */
  var SLSKY = {
    morning: ['#5a4a7c', '#8a5a8c', '#c9708a', '#f09c88', '#f7c9a0', '#fbe6c0'],
    day: ['#2f7fc4', '#4496d6', '#63ade3', '#8cc6ee', '#b9def6', '#e2f2fb'],
    evening: ['#262b44', '#4a3560', '#8a3f6c', '#d0573f', '#f08a3a', '#fbc266'],
    night: ['#0b0a16', '#11112a', '#161a38', '#1c2346', '#243058', '#2e3f6c']
  };
  var SLLIGHT = { morning: { bg: '#f3c9cc', gr: '#ffe3de' }, day: { bg: '', gr: '' }, evening: { bg: '#c9826e', gr: '#f2b9a2' }, night: { bg: '#39416f', gr: '#6470b4' } };
  function slScene(scene, tod, HZ) {
    var LW = SLW + 64, R = slRng(scene * 97 + 13), i, x, y, emit = { smoke: [], blink: [], stars: [], lamps: [] }, night = tod === 'night', dusk = tod === 'evening', lit = night || dusk, name = SLDAYS[scene], mist = name === 'МЕТЕЛЬ';
    var sky = slCan(LW, HZ), far = slCan(LW, HZ), near = slCan(LW, HZ + 6), sx = sky.getContext('2d'), fx = far.getContext('2d'), nx = near.getContext('2d');
    function mk(c) { return function (cl, bx, by, bw, bh) { c.fillStyle = cl; c.fillRect(Math.round(bx), Math.round(by), Math.round(bw), Math.round(bh)); }; }
    var Bs = mk(sx), Bf = mk(fx), Bn = mk(nx);
    // небо полосами, между полосами шахматная строка
    var pal = SLSKY[tod].slice(); if (mist) pal = { morning: ['#6c6f86', '#8b8fa3', '#a6abbb', '#bcc2cf', '#cdd3dd', '#dde2e9'], day: ['#7f8ea6', '#96a4b8', '#abb8c8', '#bfcad6', '#d0d9e2', '#e0e7ed'], evening: ['#34344e', '#4b4962', '#665f78', '#857688', '#a08a92', '#b79c9a'], night: ['#0d0d18', '#131424', '#191b30', '#20233c', '#282c48', '#313654'] }[tod];
    if (name === 'ЗАКАТ' && tod === 'day') pal = ['#3d6fb0', '#6f8fc4', '#a9a4c8', '#e0a9a0', '#f6b77c', '#fbd28a'];
    var bh = Math.ceil(HZ / pal.length); for (i = 0; i < pal.length; i++) { Bs(pal[i], 0, i * bh, LW, bh); if (i) for (x = 0; x < LW; x += 4) { Bs(pal[i], x, i * bh - 2, 2, 2); Bs(pal[i - 1], x + 2, i * bh, 2, 2); } }
    // звёзды
    if (night || dusk) { var ns = night ? 90 : 16; for (i = 0; i < ns; i++) { x = R() * LW; y = R() * HZ * (night ? 0.8 : 0.35); var big = R() < 0.14; if (mist && R() < 0.8) continue; Bs(R() < 0.25 ? '#8b9bb4' : '#ffffff', x, y, 1, 1); if (big) { Bs('#ffffff', x - 1, y, 3, 1); Bs('#ffffff', x, y - 1, 1, 3); emit.stars.push([Math.round(x), Math.round(y), R() * 6]); } } }
    // солнце или луна
    var sun = { morning: [118, HZ - 34, 13, '#fee761', '#feae34'], day: [270, 46, 11, '#ffffff', '#fee761'], evening: [250, HZ - 26, 15, '#feae34', '#f77622'], night: [96, 52, 12, '#f4f4f4', '#c0cbdc'] }[tod];
    if (name === 'ГОРЫ НА РАССВЕТЕ' && tod === 'morning') sun = [246, Math.round(HZ * 0.52), 13, '#fee761', '#feae34'];
    if (name === 'ЗАКАТ' && !night) sun = [192, HZ - 56, 26, tod === 'day' ? '#fee761' : '#feae34', tod === 'day' ? '#feae34' : '#e43b44'];
    if (mist) { sun[3] = night ? '#8b9bb4' : '#dfe6ee'; sun[4] = night ? '#5a6988' : '#c0cbdc'; }
    var glow = night ? 'rgba(192,203,220,' : tod === 'day' ? 'rgba(255,255,255,' : 'rgba(254,231,97,';
    function disc(B, cl, cx, cy, r) { slEll(B, cl, cx, cy, r, r); }
    if (!mist) { disc(Bs, glow + '0.10)', sun[0], sun[1], sun[2] + 14); disc(Bs, glow + '0.14)', sun[0], sun[1], sun[2] + 7); }
    disc(Bs, sun[4], sun[0], sun[1], sun[2]); disc(Bs, sun[3], sun[0] - 1, sun[1] - 1, sun[2] - 2);
    if (night && !mist) { Bs('#c0cbdc', sun[0] - 5, sun[1] - 4, 4, 3); Bs('#c0cbdc', sun[0] + 2, sun[1] + 2, 5, 4); Bs('#c0cbdc', sun[0] - 2, sun[1] + 5, 2, 2); Bs('#c0cbdc', sun[0] + 4, sun[1] - 6, 2, 2); }
    // облака
    var cc = { morning: ['#fbe6c0', '#f09c88'], day: ['#ffffff', '#d5e8f6'], evening: ['#f08a3a', '#8a3f6c'], night: ['#243058', '#161a38'] }[tod], ncl = [3, 2, 3, 4, 1, 3, 0][scene];
    for (i = 0; i < ncl; i++) { x = 20 + R() * (LW - 80); y = 24 + R() * (HZ * 0.45); var w = 30 + R() * 40; Bs(cc[1], x + 4, y + 4, w, 4); Bs(cc[0], x, y, w, 5); Bs(cc[0], x + 8, y - 4, w * 0.5, 4); Bs(cc[0], x + w * 0.3, y + 5, w * 0.5, 2); }

    // общие кисти
    function ridge(B, col, base, amp, step, seed, shade, capC, capH) { var r = slRng(seed), h = base, tgt = base, px, top = [], sm = capC || shade ? 1 : step / 9; for (px = 0; px < LW; px += step) { if (r() < 0.3 * sm) tgt = base + (r() - 0.3) * amp; h += (tgt - h) * 0.4 * sm + (r() - 0.5) * amp * 0.12 * sm; var hh = Math.max(4, Math.round(h)); top.push(hh); B(col, px, HZ - hh, step, hh); }
      for (px = 0; px < top.length; px++) { var up = top[px], prev = top[px - 1] || up; if (shade && up < prev) B(shade, px * step, HZ - up, step, up); if (capC && up > base + amp * 0.12) { var ch = Math.min(capH, up - base - amp * 0.1) + (px % 3); B(capC, px * step, HZ - up, step, ch); emit.caps = emit.caps || []; emit.caps.push([px * step, HZ - up, step, Math.max(2, ch - 2), up < prev]); } } return top; }
    function fir(B, cx, by, h, col, snow) { var w, yy; B('#3e2731', cx, by - 3, 1, 3); for (yy = 0; yy < h; yy++) { w = Math.round((yy % Math.max(4, Math.round(h / 3)) + 1) * 0.6 + yy * 0.18); B(col, cx - w, by - h + yy - 2, w * 2 + 1, 1); } if (snow) { B('#ffffff', cx - 1, by - h - 2, 2, 2); B('#ffffff', cx - 2, by - h + Math.round(h / 3) - 2, 3, 1); B('#ffffff', cx - 3, by - h + Math.round(h * 2 / 3) - 2, 4, 1); } }
    function house(B, hx, by, w, h, wall, win) { B('#181425', hx - 1, by - h - 1, w + 2, h + 1); B(wall, hx, by - h, w, h); B('#3e2731', hx, by - h, w, 2); var rh = Math.round(w * 0.36); for (var k = 0; k < rh; k++) { B('#181425', hx - 3 + k * 1.3, by - h - 1 - k, w + 6 - k * 2.6, 1); B(k < 2 ? '#c7dcf0' : '#ffffff', hx - 2 + k * 1.3, by - h - 2 - k, w + 4 - k * 2.6, 1); }
      B('#181425', hx + w - 9, by - h - rh - 5, 5, 8); B('#733e39', hx + w - 8, by - h - rh - 4, 3, 7); B('#ffffff', hx + w - 9, by - h - rh - 6, 5, 2); emit.smoke.push([hx + w - 7, by - h - rh - 8]);
      B('#181425', hx + 4, by - h + 5, 8, 8); B('#3a4466', hx + 5, by - h + 6, 6, 6); win.push([hx + 5, by - h + 6, 6, 6]); if (w > 26) { B('#181425', hx + w - 14, by - h + 5, 8, 8); B('#3a4466', hx + w - 13, by - h + 6, 6, 6); win.push([hx + w - 13, by - h + 6, 6, 6]); } B('#ffffff', hx - 2, by - 2, w + 4, 2); }
    var wins = [];
    if (name === 'ГОРЫ НА РАССВЕТЕ') { ridge(Bf, '#9aa9c4', HZ * 0.42, HZ * 0.5, 4, 11, '#7f8fb0', '#ffffff', 16); ridge(Bf, '#5a6988', HZ * 0.2, HZ * 0.34, 3, 12, '#3a4466', '#eaf3fb', 9); ridge(Bn, '#3a4466', 14, 14, 3, 13, null); for (i = 0; i < 46; i++) fir(Bn, R() * LW, HZ + 1, 8 + R() * 9, R() < 0.5 ? '#265c42' : '#193c3e', R() < 0.4); }
    else if (name === 'СОСНОВЫЙ ЛЕС') { ridge(Bf, '#8b9bb4', HZ * 0.2, HZ * 0.14, 3, 21, null); for (i = 0; i < 70; i++) fir(Bf, R() * LW, HZ - 8 - R() * 10, 16 + R() * 14, '#3a5f6a', 0); for (i = 0; i < 46; i++) fir(Bf, R() * LW, HZ - 2 - R() * 5, 24 + R() * 20, '#265c42', R() < 0.5); for (i = 0; i < 20; i++) fir(Bn, i * 20 + R() * 12, HZ + 2, 38 + R() * 34, '#193c3e', 1); }
    else if (name === 'ДЕРЕВНЯ') { ridge(Bf, '#aebbd0', HZ * 0.24, HZ * 0.1, 2, 31, null); for (i = 0; i < 30; i++) fir(Bf, R() * LW, HZ - 10 - R() * 8, 12 + R() * 12, '#3a5f6a', 0); ridge(Bf, '#ffffff', 12, 8, 2, 32, null);
      var hs = [[18, 30, 22, '#733e39'], [64, 26, 18, '#b86f50'], [104, 36, 24, '#8b9bb4'], [158, 28, 20, '#733e39'], [204, 34, 22, '#b86f50'], [258, 26, 18, '#9e2835'], [300, 32, 24, '#733e39'], [346, 26, 19, '#b86f50']];
      hs.forEach(function (q) { house(Bn, q[0], HZ - 2, q[1], q[2], q[3], wins); });
      Bn('#181425', 143, HZ - 58, 9, 56); Bn('#c0cbdc', 144, HZ - 57, 7, 55); Bn('#181425', 141, HZ - 64, 13, 7); Bn('#ffffff', 142, HZ - 66, 11, 3); Bn('#733e39', 146, HZ - 74, 3, 9); Bn('#fee761', 146, HZ - 77, 3, 3); wins.push([146, HZ - 50, 3, 5]); Bn('#3a4466', 146, HZ - 50, 3, 5);
      for (x = 0; x < LW; x += 7) { Bn('#733e39', x, HZ - 8, 2, 7); } Bn('#b86f50', 0, HZ - 6, LW, 1); for (i = 0; i < 8; i++) fir(Bn, 46 + i * 44 + R() * 8, HZ + 1, 14 + R() * 10, '#265c42', 1); }
    else if (name === 'СЕВЕРНОЕ СИЯНИЕ') { ridge(Bf, '#aebbd0', HZ * 0.16, HZ * 0.1, 3, 41, null); ridge(Bf, '#dfe9f5', 14, 10, 2, 42, null); for (i = 0; i < 14; i++) fir(Bn, R() * LW, HZ + 1, 9 + R() * 12, '#193c3e', 1);
      Bn('#181425', 219, HZ - 15, 22, 14); Bn('#733e39', 220, HZ - 14, 20, 12); for (i = 0; i < 6; i++) Bn('#ffffff', 217 + i * 1.6, HZ - 16 - i, 26 - i * 3.2, 1); Bn('#3a4466', 224, HZ - 10, 5, 5); wins.push([224, HZ - 10, 5, 5]); emit.smoke.push([236, HZ - 22]); Bn('#733e39', 235, HZ - 22, 3, 6);
      emit.aurora = 1; }
    else if (name === 'ОГНИ ГОРОДА') { var r2 = slRng(51); for (x = 0; x < LW;) { var bw2 = 10 + Math.floor(r2() * 16), bh2 = 20 + Math.floor(r2() * HZ * 0.3); Bf('#8b9bb4', x, HZ - bh2 - 8, bw2, bh2 + 8); for (y = HZ - bh2 - 4; y < HZ - 12; y += 5) for (i = x + 2; i < x + bw2 - 2; i += 4) if (r2() < 0.45) wins.push([i, y, 2, 2, 1]); x += bw2 + Math.floor(r2() * 5); }
      for (x = -4; x < LW;) { var bw3 = 16 + Math.floor(r2() * 22), bh3 = 18 + Math.floor(r2() * HZ * 0.42); Bn('#181425', x - 1, HZ - bh3 - 1, bw3 + 2, bh3 + 1); Bn(r2() < 0.5 ? '#5a6988' : '#3a4466', x, HZ - bh3, bw3, bh3); Bn('#ffffff', x, HZ - bh3 - 1, bw3, 1); if (r2() < 0.3) { Bn('#181425', x + 4, HZ - bh3 - 7, 2, 6); if (r2() < 0.5) emit.blink.push([x + 4, HZ - bh3 - 8, '#e43b44']); }
        for (y = HZ - bh3 + 4; y < HZ - 10; y += 6) for (i = x + 3; i < x + bw3 - 3; i += 5) { Bn('#262b44', i, y, 3, 3); if (r2() < 0.55) wins.push([i, y, 3, 3, 2]); } x += bw3 + 2 + Math.floor(r2() * 8); }
      Bf('#181425', 180, HZ * 0.16, 2, HZ * 0.84); Bf('#5a6988', 177, HZ * 0.42, 8, 5); Bf('#5a6988', 179, HZ * 0.3, 4, HZ * 0.6); emit.blink.push([180, HZ * 0.16 - 2, '#e43b44']); emit.blink.push([180, HZ * 0.42 - 2, '#e43b44']);
      Bn('#181425', 300, HZ - 46, 6, 44); Bn('#733e39', 301, HZ - 45, 4, 43); Bn('#ffffff', 300, HZ - 47, 6, 2); emit.smoke.push([302, HZ - 50]); for (x = 6; x < LW; x += 30) { Bn('#181425', x, HZ - 12, 1, 11); Bn('#181425', x - 1, HZ - 13, 3, 2); emit.lamps.push([x, HZ - 12]); } Bn('#3a4466', 0, HZ - 3, LW, 3); emit.cityGlow = 1; }
    else if (name === 'МЕТЕЛЬ') { ridge(Bf, '#b3bccb', HZ * 0.22, HZ * 0.12, 3, 61, null); for (i = 0; i < 50; i++) fir(Bf, R() * LW, HZ - 4 - R() * 8, 18 + R() * 16, '#8795a8', 0); for (i = 0; i < 16; i++) fir(Bn, i * 25 + R() * 14, HZ + 2, 26 + R() * 22, '#5a6f7a', 1); emit.blizzard = 1; }
    else { ridge(Bf, '#8b9bb4', HZ * 0.24, HZ * 0.2, 3, 71, null); ridge(Bf, '#5a6988', HZ * 0.12, HZ * 0.14, 2, 72, null); ridge(Bn, '#3a4466', 10, 10, 2, 73, null);
      // одинокое дерево и мельница
      var tx0 = 86, ty = HZ - 12; Bn('#181425', tx0, ty - 34, 3, 36); Bn('#181425', tx0 - 10, ty - 30, 10, 2); Bn('#181425', tx0 - 12, ty - 36, 2, 7); Bn('#181425', tx0 + 3, ty - 26, 11, 2); Bn('#181425', tx0 + 13, ty - 34, 2, 9); Bn('#181425', tx0 - 4, ty - 44, 2, 12); Bn('#181425', tx0 + 4, ty - 42, 2, 9); Bn('#181425', tx0 - 6, ty - 20, 6, 2);
      Bn('#181425', 286, HZ - 34, 14, 28); Bn('#3a4466', 287, HZ - 33, 12, 26); Bn('#181425', 284, HZ - 38, 18, 5); Bn('#181425', 292, HZ - 56, 2, 40); Bn('#181425', 274, HZ - 38, 38, 2); for (i = 0; i < 16; i++) fir(Bn, R() * LW, HZ + 1, 8 + R() * 8, '#262b44', 0); }
    // берег: снежная полоса и камыши (в ближнем слое)
    Bn('#c7dcf0', 0, HZ - 4, LW, 4); Bn('#ffffff', 0, HZ - 5, LW, 3); for (i = 0; i < 26; i++) { x = R() * LW; var rh2 = 4 + R() * 6; Bn('#b86f50', x, HZ - 4 - rh2, 1, rh2 + 2); Bn('#733e39', x - 1, HZ - 5 - rh2, 3, 3); } for (x = 0; x < LW; x += 9) Bn('#8fb8e0', x + (x * 7 % 5), HZ - 1, 5, 1);
    Bn('#8fb8e0', 0, HZ, LW, 1);
    // фонари на берегу
    var lp = [40, 150, 236, 344]; lp.forEach(function (lx) { Bn('#181425', lx, HZ - 26, 2, 24); Bn('#181425', lx - 2, HZ - 30, 6, 5); Bn('#8b9bb4', lx - 1, HZ - 29, 4, 3); Bn('#ffffff', lx - 3, HZ - 31, 8, 1); emit.lamps.push([lx + 1, HZ - 28, 1]); });
    // рисунки слоёв берега вместо рисунка кода: низ картинки на линии горизонта (картинки сняты при высоте 230)
    var artN = { 'ГОРЫ НА РАССВЕТЕ': 1, 'СОСНОВЫЙ ЛЕС': 2, 'ДЕРЕВНЯ': 3, 'СЕВЕРНОЕ СИЯНИЕ': 4, 'ОГНИ ГОРОДА': 5, 'МЕТЕЛЬ': 6 }[name] || 7, artF = slImg('sl' + artN + '_far.png'), artNr = slImg('sl' + artN + '_near.png'), art = !!(artF && artNr), artL = art ? slImg('sl' + artN + '_lit.png') : null;
    if (art) { fx.clearRect(0, 0, LW, HZ); fx.drawImage(artF, 0, HZ - artF.naturalHeight); nx.clearRect(0, 0, LW, HZ + 6); nx.drawImage(artNr, 0, HZ + 6 - artNr.naturalHeight); }
    // свет времени суток, потом всё, что светится само
    var L = SLLIGHT[tod]; slTint(far, L.bg); slTint(near, L.bg); if (mist) { fx.fillStyle = night ? 'rgba(20,22,40,.35)' : 'rgba(220,226,234,.5)'; fx.globalCompositeOperation = 'source-atop'; fx.fillRect(0, 0, LW, HZ); fx.globalCompositeOperation = 'source-over'; }
    if (emit.caps && !art && tod !== 'day') { var cg = { morning: ['#ffd0bc', '#f09c88'], evening: ['#f8b07c', '#c9708a'], night: ['#9aa8d8', '#5a6aa0'] }[tod]; emit.caps.forEach(function (q) { Bf(cg[q[4] ? 1 : 0], q[0], q[1], q[2], q[3]); }); }
    if (emit.caps && !art && tod === 'day' && name === 'ГОРЫ НА РАССВЕТЕ') emit.caps.forEach(function (q) { if (!q[4]) Bf('#ffe9e0', q[0], q[1], q[2], Math.min(3, q[3])); });
    var wOn = tod === 'night' ? 0.75 : tod === 'evening' ? 0.9 : tod === 'morning' ? 0.35 : 0, wr = slRng(scene + 5);
    if (artL) { if (wOn > 0) { nx.globalAlpha = Math.min(1, wOn + 0.25); nx.drawImage(artL, 0, HZ + 6 - artL.naturalHeight); nx.globalAlpha = 1; } }
    else wins.forEach(function (q) { if (wr() > wOn) return; var B = q[4] === 1 ? Bf : Bn, c = wr() < 0.8 ? '#fee761' : '#feae34'; B(c, q[0], q[1], q[2], q[3]); if (q[3] > 4) { B('#feae34', q[0], q[1] + q[3] - 2, q[2], 2); B('#181425', q[0] + Math.floor(q[2] / 2), q[1], 1, q[3]); nx.fillStyle = 'rgba(254,231,97,.16)'; nx.fillRect(q[0] - 2, q[1] - 2, q[2] + 4, q[3] + 4); } if (q[4] && wr() < 0.05) emit.blink.push([q[0], q[1], c, q[2]]); });
    if (lit && !artL) emit.lamps.forEach(function (q) { Bn('#fee761', q[0] - (q[2] ? 2 : 1), q[1] - (q[2] ? 1 : 0), q[2] ? 4 : 2, q[2] ? 3 : 2); nx.fillStyle = 'rgba(254,231,97,.14)'; for (var r = 3; r <= 9; r += 3) slEll(function (c, bx, by, w2, h2) { nx.fillRect(bx, by, w2, h2); }, '', q[0], q[1], r, r); });
    if (emit.cityGlow && lit) { fx.globalCompositeOperation = 'destination-over'; for (i = 0; i < 4; i++) { fx.fillStyle = 'rgba(247,118,34,' + (0.07 + i * 0.05) + ')'; fx.fillRect(0, HZ - 80 + i * 18, LW, 80 - i * 18); } fx.globalCompositeOperation = 'source-over'; }
    return { top: pal[0], sky: sky, far: far, near: near, emit: emit, sun: sun, tod: tod, scene: scene, name: name, lit: lit, night: night, mist: mist };
  }

  /* ===== герой: спрайт игры со спины. Шапка, шарф, варежки и клюшка дорисованы поверх, сам спрайт не перекрашен ===== */
  function slHero(x, a, T, img, col, px, py) {
    var B = function (cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(bx, by, w, h); }, shirt = (col && col.shirt) || '#e43b44', dk = '#9e2835', air = a.jt >= 0 ? Math.sin(Math.PI * a.jt / slDur(a)) : 0, hk = a.hitK, fall = a.fall > 0 ? 1 - a.fall / 0.95 : -1, i;
    // трюк: tk какой, u сколько его прошло (0..1), e плавная горка, hold: быстро встал в позу, подержал, вернулся
    var tk = a.spin > 0 && fall < 0 ? (a.trId || 'wheel') : '', u = tk ? slClamp(1 - a.spin / (a.spinD || SLTR), 0, 1) : 0, e = Math.sin(Math.PI * u), hold = slClamp(Math.min(u, 1 - u) * 5, 0, 1), has = img && img.complete && img.naturalWidth;
    var ph = T * (5 + a.v / SLV0 * 2), st = Math.sin(ph), bob = air > 0 || fall >= 0 ? 0 : Math.round(Math.abs(st) * 1.5), lean = slClamp(a.vx * 0.09, -0.2, 0.2) + (a.slip > 0 ? Math.sin(T * 22) * 0.22 : 0), jy = Math.round(air * (a.fly ? 78 : 40));
    // тень
    x.globalAlpha = 0.25; slEll(B, '#181425', px, py + 1, Math.round(19 - air * 7), 3); x.globalAlpha = 1;
    if (fall >= 0 && hk === 'hole') { slEll(B, '#ffffff', px, py + 1, 27, 8); slEll(B, '#124e89', px, py + 2, 24, 6); slEll(B, '#181425', px, py + 3, 19, 4); }
    x.save(); x.translate(px, py - jy);
    // смешные падения: в сугроб головой, в полынью с головой, об остальное кувырком. Трюк в полёте: оборот
    if (fall >= 0 && hk === 'drift') { x.beginPath(); x.rect(-44, -150, 88, 150); x.clip(); x.translate(0, -42 + 24 * Math.min(1, fall * 5)); x.rotate(Math.PI + Math.sin(T * 24) * 0.16 * (1 - fall)); x.translate(0, 42); }
    else if (fall >= 0 && hk === 'hole') { x.beginPath(); x.rect(-44, -150, 88, 152); x.clip(); x.translate(0, Math.sin(Math.PI * Math.min(1, fall * 1.1)) * 62); x.rotate(Math.sin(T * 18) * 0.1); }
    else if (tk) {
      x.translate(0, -42);
      if (tk === 'wheel') x.rotate(u * 6.283);
      else if (tk === 'top') x.scale(Math.cos(u * 6.283), 1);
      else if (tk === 'ball') x.scale(1 + 0.14 * e, 1 - 0.24 * e);
      else if (tk === 'wave') x.rotate(Math.sin(u * 12.57) * 0.1);
      else if (tk === 'prop') x.translate(0, -Math.abs(Math.sin(u * 12.57)) * 4);
      else if (tk === 'swallow') x.rotate(-0.55 * hold);
      else if (tk === 'guitar') x.rotate(Math.sin(u * 18.85) * 0.16);
      else if (tk === 'split') x.translate(0, 6 * hold);
      else if (tk === 'back') x.scale(1, Math.cos(u * 6.283));
      else if (tk === 'super') { x.rotate(1.4 * hold); x.translate(0, -10 * hold); }
      else if (tk === 'fish') { x.translate(0, 24 * hold); x.rotate(Math.sin(u * 37.7) * 0.2 * hold); x.scale(1 + 0.2 * hold, 1 - 0.66 * hold); }
      else if (tk === 'hat') x.translate(0, 3 * hold);
      x.translate(0, 42);
    }
    else if (fall >= 0) { var bounce = Math.abs(Math.sin(fall * Math.PI * 2)) * (1 - fall) * 22; x.translate(0, -bounce - 14 * Math.min(1, fall * 3)); x.rotate((fall < 0.75 ? fall / 0.75 : 1) * Math.PI * 2.5 * (a.hits % 2 ? 1 : -1)); x.translate(0, 30); }
    else x.transform(1, 0, -lean, 1, 0, 0);
    if (a.inv > 0 && a.fall <= 0 && Math.floor(T * 12) % 2) x.globalAlpha = 0.45;
    var plF = tk !== 'prop' && tk !== 'guitar' && tk !== 'split' && shirt === '#e43b44' ? slImg(tk === 'hat' ? 'sl_hero_nohat.png' : tk === 'wave' ? 'sl_hero_wave.png' : air <= 0 && fall < 0 && st > 0.3 ? 'sl_hero_step.png' : 'sl_hero_stand.png') : null, plHat = tk === 'hat' ? slImg('sl_hero_hat.png') : null;
    if (plF && (tk !== 'hat' || plHat) && slImg('sl_hero_stand.png')) {
      x.drawImage(plF, -36, -98 - bob);
      if (tk === 'hat') { var oy0 = -84 - bob; x.save(); x.translate(Math.sin(u * 6.283) * 12, oy0 + 16 - 50 * e); x.rotate(u * 12.57); x.translate(0, -oy0 - 16); x.drawImage(plHat, -15, -81 - bob); x.restore(); }
      if (tk === 'super') { x.globalAlpha = 0.6 * hold; for (i = 0; i < 4; i++) B('#ffffff', -15 + i * 10, 8 + (i * 7) % 5 * 4, 2, 14 + (i * 5) % 3 * 5); x.globalAlpha = 1; }
    } else {
    var lL = air > 0 ? -5 : st > 0.3 ? -2 : 0, lR = air > 0 ? -5 : st < -0.3 ? -2 : 0, oy = -84 - bob, rL = 0, rR = 0, dL = 0, dR = 0;
    // ноги в трюке: шпагат разводит, ласточка отводит одну, мячик поджимает, рыбка болтает
    if (tk === 'split') { rL = 1.25 * hold; rR = -1.25 * hold; dL = -13 * hold; dR = 13 * hold; lL = lR = -5 - 4 * hold; }
    else if (tk === 'swallow') { rR = -1.4 * hold; dR = 14 * hold; lR = -5 - 8 * hold; }
    else if (tk === 'ball') { lL = lR = -5 - Math.round(8 * e); }
    else if (tk === 'fish') { rL = Math.sin(u * 37.7) * 0.6 * hold; rR = -rL; }
    else if (tk === 'super') { rL = 0.25 * hold; rR = -0.25 * hold; }
    // клюшка: в правой руке, крюк на льду. В трюках её крутят над головой (пропеллер) или держат как гитару
    function stick() { var sy = air > 0 ? 6 : 0, j; for (j = 0; j < 13; j++) { B('#733e39', 14 + j, -24 + j * 2 - bob - sy, 3, 2); B('#b86f50', 14 + j, -24 + j * 2 - bob - sy, 1, 2); }
      B('#181425', 25, -4 - sy, 15, 4); B('#733e39', 26, -3 - sy, 13, 2); B('#181425', 31, -3 - sy, 2, 2); B('#181425', 35, -3 - sy, 2, 2); }
    // нога с коньком: sd сторона, l подъём, rot поворот от бедра, dx сдвиг в сторону. Части спрайта героя, не перекрашены
    function leg(sd, l, rot, dx) { x.save(); if (rot || dx) { x.translate(sd * 9 + dx, -11 + l); x.rotate(rot); x.translate(-sd * 9, 11 - l); }
      if (has) x.drawImage(img, sd < 0 ? 0 : 20, 73, 20, 11, sd < 0 ? -20 - (l ? 1 : 0) : (l ? 1 : 0), -11 + l, 20, 11); else { B('#3a4466', sd < 0 ? -13 : 3, -11 + l, 10, 7); B('#181425', sd < 0 ? -14 : 3, -5 + l, 12, 5); }
      B('#c0cbdc', sd < 0 ? -15 - (l ? 1 : 0) : 2 + (l ? 1 : 0), l, 13, 1); x.restore(); }
    if (tk !== 'prop' && tk !== 'guitar') stick();
    leg(-1, lL, rL, dL); leg(1, lR, rR, dR);
    if (has) x.drawImage(img, 0, 0, 40, 73, -20, oy, 40, 73); else { B('#3a4466', -20, oy + 43, 40, 30); B('#3a4466', -9, oy + 40, 18, 4); }
    // спина куртки: молнии сзади нет, есть капюшон
    B('#3a4466', -1, oy + 43, 2, 24); B('#262b44', -9, oy + 45, 18, 1); B('#262b44', -10, oy + 46, 1, 7); B('#262b44', 9, oy + 46, 1, 7); B('#262b44', -9, oy + 53, 3, 1); B('#262b44', 6, oy + 53, 3, 1); B('#262b44', -6, oy + 54, 12, 1); B('#465176', -8, oy + 46, 16, 2);
    // затылок
    B('#3c1c0f', -12, oy + 22, 23, 14); B('#4c3426', -12, oy + 22, 2, 12); B('#4c3426', 9, oy + 22, 2, 12); B('#3c1c0f', -10, oy + 36, 20, 3); B('#4c3426', -4, oy + 30, 1, 5); B('#4c3426', 3, oy + 29, 1, 6);
    // шарф: обёрнут вокруг шеи, хвост сзади полощется на ветру
    var sw = Math.round(Math.sin(T * 9) * 2), sw2 = Math.round(Math.sin(T * 9 + 1) * 2);
    B('#181425', -13, oy + 36, 26, 9); B(shirt, -12, oy + 37, 24, 7); B(dk, -12, oy + 42, 24, 2); B('#ffffff', -6, oy + 37, 2, 5); B('#ffffff', 2, oy + 37, 2, 5);
    B('#181425', 5 + sw, oy + 43, 8, 9); B(shirt, 6 + sw, oy + 43, 6, 8); B('#181425', 6 + sw + sw2, oy + 51, 8, 8); B(shirt, 7 + sw + sw2, oy + 51, 6, 6); B('#ffffff', 7 + sw + sw2, oy + 55, 6, 1); B(dk, 7 + sw + sw2, oy + 57, 2, 2); B(dk, 11 + sw + sw2, oy + 57, 2, 2);
    // шапка с помпоном. Трюк «шапка слетела»: шапка кувыркается над головой и садится обратно, под ней макушка
    if (tk === 'hat') { B('#181425', -11, oy + 11, 22, 12); B('#3c1c0f', -10, oy + 12, 20, 11); B('#4c3426', -6, oy + 13, 2, 5); B('#4c3426', 2, oy + 14, 2, 6); x.save(); x.translate(Math.sin(u * 6.283) * 12, oy + 16 - 50 * e); x.rotate(u * 12.57); x.translate(0, -oy - 16); }
    B('#181425', -8, oy + 9, 16, 2); B('#181425', -11, oy + 11, 22, 2); B('#181425', -13, oy + 13, 26, 10); B(shirt, -7, oy + 10, 14, 2); B(shirt, -10, oy + 12, 20, 2); B(shirt, -12, oy + 14, 24, 8); B(dk, -12, oy + 17, 24, 2); B('#ffffff', -12, oy + 15, 24, 1);
    B('#181425', -15, oy + 21, 30, 6); B('#ffffff', -14, oy + 22, 28, 4); B('#c0cbdc', -14, oy + 25, 28, 1); for (i = -12; i < 14; i += 4) B('#c0cbdc', i, oy + 22, 1, 3);
    B('#181425', -4, oy + 3, 8, 8); B('#ffffff', -3, oy + 4, 6, 6); B('#c0cbdc', -3, oy + 8, 6, 2); B('#ffffff', -4, oy + 5, 8, 3);
    if (tk === 'hat') x.restore();
    // варежки. «Привет зрителям»: левая рука поднята и машет
    if (tk === 'wave') { var wv = Math.round(Math.sin(u * 25) * 4); for (i = 0; i < 7; i++) { B('#181425', -22 - i - (i > 3 ? wv * (i - 3) / 3 : 0), oy + 46 - i * 4, 8, 5); B('#3a4466', -21 - i - (i > 3 ? wv * (i - 3) / 3 : 0), oy + 47 - i * 4, 6, 4); } B('#181425', -32 - wv, oy + 12, 11, 11); B(shirt, -31 - wv, oy + 13, 9, 9); B('#ffffff', -31 - wv, oy + 20, 9, 2); B('#3a4466', -21, oy + 64, 9, 10); }
    else { B('#181425', -21, oy + 66, 9, 9); B(shirt, -20, oy + 67, 8, 7); B('#ffffff', -20, oy + 66, 8, 2); }
    // клюшка в трюке: пропеллер над головой, гитара поперёк спины, вокруг ноты
    if (tk === 'prop') { x.save(); x.translate(0, oy - 6); x.rotate(u * 25.13); x.translate(-27, 12 + (air > 0 ? 6 : 0) + bob); stick(); x.restore(); x.globalAlpha = 0.5; for (i = 0; i < 4; i++) B('#ffffff', Math.round(Math.cos(u * 25.13 + i * 1.571) * 30) - 2, oy - 6 + Math.round(Math.sin(u * 25.13 + i * 1.571) * 9) - 1, 5, 2); x.globalAlpha = 1; }
    if (tk === 'guitar') { x.save(); x.translate(2, oy + 60); x.rotate(-0.8 + Math.sin(u * 18.85) * 0.12); x.translate(-27, 12 + (air > 0 ? 6 : 0) + bob); stick(); x.restore(); for (i = 0; i < 3; i++) { var nx2 = (i - 1) * 30 + Math.round(Math.sin(u * 9 + i * 2) * 4), ny2 = oy + 34 - Math.round(u * 34) - i * 9; B('#181425', nx2 - 1, ny2 - 1, 7, 11); B('#fee761', nx2 + 3, ny2, 2, 7); B('#fee761', nx2, ny2 + 5, 4, 3); B('#fee761', nx2 + 3, ny2, 3, 2); } }
    if (tk === 'super') { x.globalAlpha = 0.6 * hold; for (i = 0; i < 4; i++) B('#ffffff', -15 + i * 10, 8 + (i * 7) % 5 * 4, 2, 14 + (i * 5) % 3 * 5); x.globalAlpha = 1; }
    B('#181425', 12, oy + 66, 9, 9); B(shirt, 12, oy + 67, 8, 7); B('#ffffff', 12, oy + 66, 8, 2);
    }
    x.restore(); x.globalAlpha = 1;
    // редкие трюки: искры вокруг героя; рыбка ещё и с брызгами
    if (tk === 'fish' || tk === 'hat') { for (i = 0; i < 7; i++) { var sa = i * 0.9 + T * 5, sr = 30 + (i * 13) % 14; B(i % 2 ? '#fee761' : '#ffffff', px + Math.round(Math.cos(sa) * sr) - 1, py - jy - 44 + Math.round(Math.sin(sa) * sr * 0.8) - 1, 3, 3); }
      if (tk === 'fish') for (i = 0; i < 6; i++) B(i % 2 ? '#2ce8f5' : '#ffffff', px + (i - 2.5) * 11, py - jy - 22 - Math.round(hold * (10 + (i * 7) % 16)), 2, 3); }
    if (a.fall > 0 && hk === 'drift') { slEll(B, '#c7dcf0', px, py + 3, 30, 9); slEll(B, '#ffffff', px, py, 27, 8); for (i = 0; i < 6; i++) B('#ffffff', px + Math.cos(i * 1.1) * (14 + fall * 34), py - 8 - Math.abs(Math.sin(i * 1.7)) * (8 + fall * 30) * (1.2 - fall), 3, 3); return; }
    if (a.fall > 0 && hk === 'hole') { B('#ffffff', px - 24, py + 5, 48, 2); for (i = 0; i < 7; i++) { var dr = Math.sin(Math.PI * Math.min(1, fall * 1.6)); B(i % 2 ? '#2ce8f5' : '#ffffff', px + (i - 3) * 9, py - 6 - dr * (16 + (i * 7) % 22), 2, 3); } return; }
    // звёздочки после удара
    if (a.fall > 0) for (i = 0; i < 4; i++) { var an = T * 8 + i * 1.57, sx2 = px + Math.cos(an) * 22, sy2 = py - 50 + Math.sin(an) * 7; B('#fee761', Math.round(sx2) - 1, Math.round(sy2), 3, 1); B('#fee761', Math.round(sx2), Math.round(sy2) - 1, 1, 3); }
  }

  /* ===== один кадр ===== */
  function slPaint(V) {
    var a = V.a, c = V.c, x = c.getContext('2d'), H = V.H, HZ = V.HZ, HY = V.HY, CX = SLW / 2, T = V.T, sc = V.scene, SP = slSprites(), i, j, o, s, tr = V.tr, font = V.font, D = a.dist, G = V.G || (V.G = {}), OV = 26, GH = HY - HZ;
    x.setTransform(V.k, 0, 0, V.k, 0, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
    function tx(t, px, py, cl, sz, al, raw) { x.font = (sz || 8) + 'px ' + font; x.textAlign = al || 'center'; x.textBaseline = 'middle'; t = raw ? t : tr(t); x.fillStyle = '#181425'; x.fillText(t, px + 1, py + 1); x.fillStyle = cl; x.fillText(t, px, py); }
    // погода: что сейчас и что было до этого, смена за три секунды
    var wi = Math.floor(a.t / SLWXT), wb = slEase((a.t / SLWXT - wi) * 5), w0 = SLWX[(wi + a.wx0 + 3) % 4], w1 = SLWX[(wi + a.wx0) % 4];
    function wk(n) { return (w0 === n ? 1 - wb : 0) + (w1 === n ? wb : 0); }
    var snowK = wk('snow'), windK = wk('wind'), sunK = wk('sun'), fogK; V.wx = w1;
    // погода дня из двора: одна на весь заезд, своя смена погоды выключена
    if (a.wxDay) { var wd = SLWXDAY[a.wxDay]; snowK = wd[0]; windK = wd[1]; sunK = wd[2]; V.wx = a.wxDay; }
    fogK = slClamp((D - 700) / 1600, 0, 0.5) + snowK * 0.12; V.fog = fogK;
    // камера: наклон в поворотах, тряска после приземления и удара
    var head = slHead(a, D), cen0 = slCen(a, D), sh = V.shake > 0 ? V.shake / V.shake0 * V.shakeA : 0;
    x.fillStyle = sc.top || '#181425'; x.fillRect(0, 0, SLW, H);
    x.translate(CX + Math.round(Math.sin(T * 97) * sh), H / 2 + Math.round(Math.cos(T * 83) * sh)); x.rotate(V.tilt || 0); x.translate(-CX, -H / 2);
    function par(kk, hk) { return Math.round(-32 - slClamp(a.x * kk + head * hk, -24, 24)); }
    var pS = par(3, 80), pF = par(6, 190), pN = par(10, 320);
    // пейзаж: берега поворачивают вместе с речкой
    x.drawImage(sc.sky, pS, 0);
    for (i = 0; i < sc.emit.stars.length; i++) { o = sc.emit.stars[i]; if (Math.sin(T * 2.2 + o[2]) > 0.55) B(sc.night ? '#0b0a16' : '#262b44', o[0] + pS - 1, o[1] - 1, 3, 3), B('#ffffff', o[0] + pS, o[1], 1, 1); }
    if (sc.emit.aurora) {
      if (sc.lit) { for (i = -OV; i < SLW + OV; i += 4) { var w1a = Math.sin(i * 0.035 + T * 0.5), w2 = Math.sin(i * 0.011 - T * 0.3 + 2), top = HZ * 0.2 + w1a * 14 + w2 * 18, hh = 34 + Math.sin(i * 0.05 + T * 0.8) * 16 + w2 * 10, al = (sc.night ? 0.3 : 0.16) * (0.6 + 0.4 * Math.sin(i * 0.09 + T * 1.3));
          x.globalAlpha = al; B('#b55088', i, top - 6, 4, 6); x.globalAlpha = al * 1.5; B('#63c74d', i, top, 4, hh * 0.55); x.globalAlpha = al; B('#2ce8f5', i, top + hh * 0.55, 4, hh * 0.3); x.globalAlpha = al * 0.5; B('#2ce8f5', i, top + hh * 0.85, 4, hh * 0.3);
          if (((i % 12) + 12) % 12 === 0) { x.globalAlpha = al * 0.7; B('#ffffff', i + 1, top - 2, 1, hh * 0.5); } } x.globalAlpha = 1; }
      else { var su = sc.sun, sx0 = su[0] + pS; x.globalAlpha = 0.5; B('#ffffff', sx0 - 34, su[1] - 3, 3, 7); B('#fee761', sx0 - 35, su[1] - 1, 1, 3); B('#ffffff', sx0 + 31, su[1] - 3, 3, 7); B('#fee761', sx0 + 34, su[1] - 1, 1, 3); x.globalAlpha = 0.25; for (i = 0; i < 40; i++) { var an0 = Math.PI + i / 39 * Math.PI; B('#ffffff', sx0 + Math.cos(an0) * 33, su[1] + Math.sin(an0) * 33, 2, 2); } x.globalAlpha = 1; }
    }
    x.drawImage(sc.far, pF, 0); x.drawImage(sc.near, pN, 0);
    // дым из труб и мигающие огни
    for (i = 0; i < sc.emit.smoke.length; i++) { o = sc.emit.smoke[i]; for (var p = 0; p < 6; p++) { var age = (T * 0.35 + p / 6 + i * 0.13) % 1, sy = o[1] - age * 34, sxx = o[0] + pN + age * age * 16 + Math.sin(age * 9 + i) * 2, sz = 2 + age * 5; x.globalAlpha = (1 - age) * (sc.night ? 0.35 : 0.6); B(sc.night ? '#5a6988' : sc.tod === 'evening' ? '#e8b796' : '#ffffff', sxx, sy, sz, sz * 0.7); } }
    x.globalAlpha = 1;
    if (sc.lit) for (i = 0; i < sc.emit.blink.length; i++) { o = sc.emit.blink[i]; if (o[2] === '#e43b44') { if (Math.sin(T * 3 + i) > 0) { B('#e43b44', o[0] + (o[3] ? pF : pN), o[1], 2, 2); x.globalAlpha = 0.3; B('#e43b44', o[0] + pN - 1, o[1] - 1, 4, 4); x.globalAlpha = 1; } } else if (Math.sin(T * 0.7 + i * 2.1) > 0.6) B('#3a4466', o[0] + pF, o[1], o[3], o[3]); }

    // лёд: полосами от горизонта, ближе темнее. Потом по строкам берега: речка изгибается, сужается и делится островом
    // (лёд и берега рисуются на отдельном холсте без наклона и ставятся в кадр одной картинкой: так в разы быстрее)
    var ice = sc.tod === 'evening' ? ['#f4e6f2', '#ead6ee', '#dec8ea', '#d2bbe6', '#c6afe2'] : ['#d9e9f7', '#c6ddf2', '#b4d1ec', '#a3c5e6', '#94bae0'], gh = H - HZ, IW = SLW + OV * 2, IH = H + 15 - HZ, IC = V.ic;
    if (!IC || IC.width !== IW || IC.height !== IH) IC = V.ic = slCan(IW, IH); var g = IC.getContext('2d');
    function BI(cl, bx, by, w, h) { g.fillStyle = cl; g.fillRect(Math.round(bx) + OV, Math.round(by) - HZ - 1, Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
    for (i = 0; i < 5; i++) { var y0 = HZ + 1 + Math.round(gh * [0, 0.06, 0.16, 0.34, 0.6][i]); BI(ice[i], -OV, y0, IW, H + 16 - y0); if (i) for (var dxx = -OV; dxx < SLW + OV; dxx += 4) BI(ice[i], dxx + (i % 2) * 2, y0 - 1, 2, 1); }
    function off(z) { return slCen(a, D + z) - cen0 - head * z; }
    var RL = V.RL || (V.RL = new Float32Array(900)), RR = V.RR || (V.RR = new Float32Array(900)), y, z, ofs, cxs, hw, isl, snowc, rim;
    for (y = HZ + 1; y < H + 16; y++) {
      s = (y - HZ) / GH; z = Math.min(SLD / s - SLD, 320); slGeo(a, D + z, G); cxs = CX + off(z) * SLRW * s; hw = G.w * SLRW * s; isl = G.isl * SLRW * s; RL[y] = cxs - hw; RR[y] = cxs + hw;
      snowc = z > 150 ? '#eef4fa' : Math.floor((D + z) / 7) % 2 ? '#ffffff' : '#f1f6fb'; rim = Math.max(1, Math.round(3 * s));
      if (cxs - hw > -OV) { BI(snowc, -OV, y, cxs - hw + OV, 1); BI('#8fb8e0', cxs - hw, y, rim, 1); BI('#c7dcf0', cxs - hw - rim, y, rim, 1); }
      if (cxs + hw < SLW + OV) { BI(snowc, cxs + hw, y, SLW + OV - cxs - hw, 1); BI('#8fb8e0', cxs + hw - rim, y, rim, 1); BI('#c7dcf0', cxs + hw, y, rim, 1); }
      if (isl > 0.6) { BI(snowc, cxs - isl, y, isl * 2, 1); BI('#8fb8e0', cxs - isl - rim, y, rim, 1); BI('#8fb8e0', cxs + isl, y, rim, 1); }
    }
    x.drawImage(IC, -OV, HZ + 1);
    function proj(z) { return SLD / (z + SLD); }
    function inIce(px, py, m) { py = Math.round(py); return py > HZ && py < H + 15 && px > RL[py] + m && px < RR[py] - m; }
    // отражение солнца или луны
    if (!sc.mist) { var rx = sc.sun[0] + pS, rc = sc.sun[3]; for (i = 0; i < 12; i++) { var ry0 = HZ + 3 + i * (3 + i * 0.5), rw = sc.sun[2] * (0.5 + (i % 3) * 0.25) + i; if (!inIce(rx, ry0, rw / 2)) continue; x.globalAlpha = (0.4 + sunK * 0.3) * (1 - i / 12); B(rc, rx - rw / 2 + Math.sin(T * 2 + i) * 2, ry0, rw, 1 + (i > 8 ? 1 : 0)); } x.globalAlpha = 1; }
    // живой лёд: тёмные прозрачные места с пузырьками и рыбами, матовые снежные пятна, старые следы коньков
    var i0 = Math.floor((D - 3) / 9), i1 = Math.floor((D + 80) / 9), px, py, hsh;
    for (i = i1; i >= i0; i--) {
      hsh = slHash(i * 7 + a.seed); if (hsh > 0.72) continue; var dz = i * 9 + slHash(i * 13 + 5) * 6; z = dz - D; if (z < -3.2) continue; slGeo(a, dz, G); if (G.isl > 0.02 || G.w < 0.75) continue;
      s = proj(z); var dx0 = (slHash(i * 31 + 9) * 2 - 1) * (G.w - 0.42); px = CX + (dx0 + off(z)) * SLRW * s; py = HZ + GH * s; var sq = Math.min(s, 1.1), erx = Math.round(42 * sq), ery = Math.max(1, Math.round(30 * sq * sq));
      // всё это часть льда: бледное, плоское, без тени и контура, чтобы не путать с помехами
      var fade = slClamp(s * 6 - 0.6, 0, 1);
      if (hsh < 0.3) {
        x.globalAlpha = 0.16 * fade; slEll(B, '#3f74b4', Math.round(px), Math.round(py), erx, Math.max(1, Math.round(ery * 0.7)));
        if (s > 0.22) { var fph = T * 0.5 + i, fxo = Math.sin(fph) * erx * 0.45, fw = SP.fish.width * s * 1.2; x.globalAlpha = 0.22; x.save(); x.translate(Math.round(px + fxo), Math.round(py + Math.sin(fph * 2) * ery * 0.2)); if (Math.cos(fph) < 0) x.scale(-1, 1); x.drawImage(SP.fish, -Math.round(fw / 2), -Math.round(4 * s), Math.max(2, Math.round(fw)), Math.max(1, Math.round(8 * s * 1.2))); x.restore(); }
        x.globalAlpha = 1;
      } else if (hsh < 0.52) { x.globalAlpha = 0.3 * fade; slEll(B, '#eef5fc', Math.round(px), Math.round(py), Math.round(erx * 1.1), Math.max(1, Math.round(ery * 0.55))); x.globalAlpha = 1; }
      else { x.globalAlpha = 0.28; for (j = 0; j < 12; j++) { var zj = z + j * 0.5, sj = proj(zj), xj = dx0 + 0.16 * Math.sin(j * 0.5 + hsh * 20); if (zj < -3) continue; B('#ffffff', CX + (xj + off(zj)) * SLRW * sj, HZ + GH * sj, Math.max(1, 2 * sj), Math.max(1, 16 * sj * sj)); } x.globalAlpha = 1; }
    }
    // блеск на льду
    for (i = 0; i < 16; i++) { if (Math.sin(T * (4 + i % 3) + i * 2.4) < 0.75 - sunK * 0.5) continue; z = ((i * 6.1 - D) % 84 + 84) % 84 - 2; s = proj(z); px = CX + (((i * 73) % 100 - 50) / 50 * 0.8 + off(z)) * SLRW * s; py = HZ + GH * s; if (!inIce(px, py, 4)) continue; B('#ffffff', px - 2, py, 5, 1); B('#ffffff', px, py - 2, 1, 5); }
    // следы лезвий: тянутся за героем, на поворотах изгибаются, в прыжке прерываются, уходят назад вместе со льдом
    var tl = V.trail || [], q0, q1;
    for (i = 1; i < tl.length; i++) { q0 = tl[i - 1]; q1 = tl[i]; if (!q0[2] || !q1[2]) continue; var z1 = q1[0] - D, z2 = q0[0] - D; if (z2 < -3.4 || z1 - z2 > 1.5) continue; var s1 = proj(z1), s2 = proj(z2), ya = HZ + GH * s1, yb = HZ + GH * s2, o1 = off(z1), o2 = off(z2);
      for (j = -1; j <= 1; j += 2) { var xa = CX + (q1[1] + o1) * SLRW * s1 + j * 7 * s1, xb = CX + (q0[1] + o2) * SLRW * s2 + j * 7 * s2, n = Math.max(1, Math.ceil(Math.abs(xb - xa) / 2)), u; for (u = 0; u < n; u++) { var fx1 = xa + (xb - xa) * u / n, fy1 = ya + (yb - ya) * u / n; B('#ffffff', fx1, fy1, Math.max(1, 2 * s1), (yb - ya) / n + 1); B('#7fa8d6', fx1 + Math.max(1, 2 * s1), fy1, 1, (yb - ya) / n + 1); } } }

    // всё, что стоит на льду и на берегах: дальние сначала, герой на своём месте
    var list = [], n0 = a.objs.length, sd, hs2, hs3, kind, S = a.trk.segs;
    for (i = 0; i < n0; i++) if (!a.objs[i].gone) list.push(a.objs[i]);
    i0 = Math.floor((D - 3) / 5); i1 = Math.floor((D + SLZF) / 5);
    for (i = i0; i <= i1; i++) for (sd = -1; sd <= 1; sd += 2) {
      hsh = slHash(i * 2 + (sd > 0 ? 1 : 0) + a.seed * 3); hs2 = slHash(i * 11 + sd + 77); hs3 = slHash(i * 17 + sd + 5); z = i * 5 + hs2 * 2.5 - D; slGeo(a, D + z, G); if (G.k === 'narrow' && Math.abs(D + z - G.seg.mid) < 7) continue;
      kind = hsh < 0.28 ? 'fir' : hsh < 0.36 ? 'reeds' : hsh < 0.43 ? 'lamp' : hsh < 0.5 ? 'house' : hsh < 0.56 ? 'snowman' : hsh < 0.61 ? 'bench' : hsh < 0.67 ? 'sledman' : hsh < 0.71 ? 'fire' : hsh < 0.77 ? 'drift2' : hsh < 0.82 ? 'kid' : '';
      if (kind) list.push({ k: kind, x: sd * (G.w + (kind === 'house' ? 0.62 : kind === 'reeds' || kind === 'lamp' ? 0.14 : 0.26) + hs3 * (kind === 'reeds' || kind === 'lamp' ? 0.1 : 0.4)), z: z, side: 1, h: hs3, i: i });
      if (hs2 < 0.6) list.push({ k: 'fir', x: sd * (G.w + 1.1 + hs3 * 0.9), z: z + 1, side: 1, h: hs2, i: i });
      if (sd > 0 && G.isl > 0.26 && i % 2 === 0) list.push({ k: hsh < 0.5 ? 'fir' : 'drift2', x: (hs3 - 0.5) * 0.22, z: z, side: 1, h: 0.2, i: i });
    }
    for (i = 0; i < S.length; i++) { o = S[i]; if (o.k === 'fork' && o.d0 + 30 > D - 3 && o.d0 + 30 < D + SLZF) list.push({ k: 'sign', x: 0, z: o.d0 + 30 - D, rich: o.rich, side: 1 }); if (o.k === 'narrow' && o.mid > D - 5 && o.mid < D + SLZF) list.push({ k: 'bridge', x: 0, z: o.mid - D - 1.4, zc: o.mid - D, side: 1 }); }
    for (i = (V.side || []).length - 1; i >= 0; i--) { o = V.side[i]; o.z = o.d - D; if (o.z < -3.5) { V.side.splice(i, 1); continue; } slGeo(a, o.d, G); o.x = o.sd * (G.w + 0.24); list.push(o); }
    var gst = V.ghost && a.ph === 'play' ? slGhostAt(V.ghost, a.t) : null; V.gz = gst ? gst.dist - D : null; if (gst && V.gz > 0.4 && V.gz < SLZF) list.push({ k: 'ghost', x: gst.x, z: V.gz, air: gst.air });
    var ch = a.chase, chz = 0; if (ch) { chz = ch.out === 1 ? -1.4 + (1.3 - ch.t) * 14 : ch.out === 2 ? -1.5 - (1 - ch.t) * 3 : -(3.6 - slEase(ch.T / 0.9) * 1.9 - Math.min(1, ch.T / 7) * 0.3); list.push({ k: 'chaser', x: V.chx || 0, z: chz }); }
    list.push({ k: 'hero', z: 0, x: a.x }); list.sort(function (p1, p2) { return p2.z - p1.z; });
    var glows = [], nightK = sc.night ? 1 : sc.tod === 'evening' ? 0.5 : 0, heroAt = -1;
    function spr(im, px, py, s2, flip) { var w = im.width * s2, h = im.height * s2; if (flip) { x.save(); x.translate(Math.round(px), 0); x.scale(-1, 1); x.drawImage(im, Math.round(-w / 2), Math.round(py - h), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); x.restore(); } else x.drawImage(im, Math.round(px - w / 2), Math.round(py - h), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
    function bubble(t, px, py) { t = tr(t); x.font = '6px ' + font; var w = Math.round(x.measureText(t).width) + 8; px = slClamp(px, w / 2 + 3, SLW - w / 2 - 3); B('#181425', px - w / 2 - 1, py - 8, w + 2, 15); B('#ffffff', px - w / 2, py - 7, w, 13); B('#ffffff', px - 2, py + 6, 4, 3); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#181425'; x.fillText(t, px, py); }
    // зелёная стрелка над тем, что берётся прыжком: подсказка новичку, только в первых заездах (V.hints)
    function mark(px, py, z, al) { if (!V.hints || z < 1 || z > 46) return; var ms = slClamp(proj(z) * 1.7, 0.45, 1); x.globalAlpha = al; spr(SP.jumpmark, px, py - 3, ms); }
    function slObj(o) {
      var s = proj(o.z), px = CX + (o.x + off(o.z)) * SLRW * s, py = HZ + GH * s, al = slClamp((s - 0.1) / 0.05, 0, 1) * (1 - slClamp(fogK * (o.z - 25) / 40, 0, 0.75)), k = o.k, f; if (py > H + 110 * s || px < -90 * s - OV || px > SLW + OV + 90 * s) return; if (o.side && o.z < 0) al = 1; x.globalAlpha = al;
      if (k === 'coin') { f = Math.floor(T * 8 + o.z * 0.3) & 3; x.globalAlpha = al * 0.2; slEll(B, '#181425', px, py, 6 * s, 2 * s); x.globalAlpha = al; spr(SP.coin[f], px, py - (o.air === 2 ? 74 : o.air ? 44 : 5) * s, s); if (nightK) glows.push([px, py - (o.air === 2 ? 80 : o.air ? 50 : 12) * s, 9 * s, '#fee761', 0.12]); }
      else if (k === 'crack') { var hw = o.hw * SLRW * s, n2 = Math.max(4, Math.round(o.hw * 22)), seg = hw * 2 / n2, th = Math.max(1, (o.full ? 4 : 3) * s); if (o.full) { hw = (RR[slClamp(Math.round(py), HZ + 1, H + 14)] - RL[slClamp(Math.round(py), HZ + 1, H + 14)]) / 2; px = RL[slClamp(Math.round(py), HZ + 1, H + 14)] + hw; n2 = 26; seg = hw * 2 / n2; } for (var j = 0; j < n2; j++) { var yy = py + ((j * 7 + Math.round(o.x * 10)) % 3 - 1) * 3 * s; B('#ffffff', px - hw + j * seg, yy - th, seg + 1, th); B('#124e89', px - hw + j * seg, yy, seg + 1, th); B('#181425', px - hw + j * seg, yy + th * 0.3, seg + 1, Math.max(1, th * 0.5)); if (j % 3 === 1) B('#124e89', px - hw + j * seg, yy - 5 * s, Math.max(1, 2 * s), 5 * s); if (j % 4 === 2) B('#124e89', px - hw + j * seg, yy + th, Math.max(1, 2 * s), 6 * s); }
        if (V.hints && o.full && o.z > 3 && o.z < 60 && Math.floor(T * 5) % 2) { x.globalAlpha = 1; spr(SP.jumpmark, px, py - 10 * s - 6, Math.max(0.5, Math.min(1, s * 2))); } else if (!o.full) mark(px, py - 9 * s, o.z, al); }
      else if (k === 'sled') { x.globalAlpha = al * 0.25; slEll(B, '#181425', px, py + s, 25 * s, 3 * s); x.globalAlpha = al; spr(SP.sled[Math.floor(T * 5) & 1], px, py + s, s * 1.1, o.vx < 0); mark(px, py - 21 * s, o.z, al); }
      else if (k === 'branch') { x.globalAlpha = al * 0.25; slEll(B, '#181425', px + 2 * s, py + 3 * s, 34 * s, 3 * s); x.globalAlpha = al; spr(SP.branch, px, py + 3 * s, s); mark(px, py - 15 * s, o.z, al); }
      else if (k === 'drift') { x.globalAlpha = al * 0.25; slEll(B, '#181425', px + 6 * s, py + 3 * s, 42 * s, 5 * s); x.globalAlpha = al; spr(SP.drift, px, py + 5 * s, s); }
      else if (k === 'puddle') { var pw2 = Math.round(34 * s), ph3 = Math.max(2, Math.round(7 * s)); slEll(B, '#b58a1a', px, py, pw2 + Math.max(1, Math.round(2 * s)), ph3 + 1); slEll(B, '#f2d23c', px, py, pw2, ph3); slEll(B, '#fee761', px - 4 * s, py - 1, Math.round(pw2 * 0.6), Math.max(1, ph3 - 2)); B('#fff8c0', px - 16 * s, py - Math.round(2 * s), Math.max(2, 10 * s), Math.max(1, Math.round(1.5 * s))); if (o.z < 40 && s > 0.2) for (j = 0; j < 3; j++) { x.globalAlpha = al * (0.5 - ((T * 0.6 + j / 3) % 1) * 0.5); B('#ffffff', px + (j - 1) * 14 * s + Math.sin(T * 3 + j) * 2, py - (6 + ((T * 0.6 + j / 3) % 1) * 18) * s, Math.max(1, 2 * s), Math.max(1, 4 * s)); } x.globalAlpha = al; }
      else if (k === 'hole') { x.globalAlpha = al * 0.25; slEll(B, '#181425', px - 30 * s, py + 2 * s, 8 * s, 2 * s); slEll(B, '#181425', px + 36 * s, py + 2 * s, 8 * s, 2 * s); x.globalAlpha = al; spr(SP.hole, px, py + 14 * s, s); }
      else if (k === 'dog') { x.globalAlpha = al * 0.25; slEll(B, '#181425', px, py, 18 * s, 3 * s); x.globalAlpha = al; spr(SP.dog[o.run ? Math.floor(T * 12) & 1 : 0], px, py + (o.run ? 0 : 1), s, o.dir < 0); if (o.run && o.z > 0 && o.z < 60) tx('!', px + o.dir * -4 * s, py - 36 * s - 4, '#e43b44', 8, 'center', 1); }
      else if (k === 'fisher') { x.globalAlpha = al * 0.22; slEll(B, '#181425', px + 8 * s, py, 26 * s, 4 * s); x.globalAlpha = al; spr(SP.fisher, px, py + 2 * s, s, o.flip);
        // рыбак: то вытащит рыбу, то погрозит кулаком
        if (o.z < 34 && o.z > -2) { var up = slClamp((34 - o.z) / 16, 0, 1), fd = o.flip ? 1 : -1; if (o.fish) spr(SP.fishup, px + fd * 28 * s, py - (8 + 34 * up) * s + Math.sin(T * 14) * 2 * s * up, s * 1.3); else if (o.z < 20) { B('#181425', px + fd * -6 * s, py - (58 + Math.abs(Math.sin(T * 12)) * 8) * s, 9 * s, 9 * s); B('#e8b796', px + fd * -6 * s + s, py - (57 + Math.abs(Math.sin(T * 12)) * 8) * s, 7 * s, 7 * s); if (s > 0.45) bubble('ЭЙ!', px, py - 78 * s - 6); } } }
      else if (k === 'ramp') { x.globalAlpha = al * 0.2; slEll(B, '#181425', px, py + 2 * s, 34 * s, 4 * s); x.globalAlpha = al; spr(SP.ramp, px, py + 3 * s, s * 1.15); }
      else if (k === 'pw') { f = Math.sin(T * 5 + o.z) * 3; x.globalAlpha = al * 0.25; slEll(B, '#181425', px, py, 10 * s, 2 * s); x.globalAlpha = al; spr(SP.pw[o.p], px, py - (10 + f) * s, s * 1.5); glows.push([px, py - 24 * s, 16 * s, '#ffffff', 0.1, 1, 1]); }
      else if (k === 'snow') { var kx = CX + (o.x0 + o.dir * -0.12 + off(o.z)) * SLRW * s; spr(SP.kids[2][o.run ? 1 : Math.floor(T * 3) & 1], kx, py, s * 1.1); if (o.run) { var pr = slClamp(Math.abs(o.x - o.x0) / 2.3, 0, 1); x.globalAlpha = al * 0.2; slEll(B, '#181425', px, py, 4 * s, 2 * s); x.globalAlpha = al; spr(SP.ball, px, py - (14 + Math.sin(pr * Math.PI) * 44) * s, s * 1.3); } else if (o.z < 70) tx('!', kx, py - 44 * s - 3, '#e43b44', 8, 'center', 1); }
      else if (k === 'lamp') { spr(SP.lamp[sc.lit ? 1 : 0], px, py, s); if (sc.lit) { glows.push([px, py - 72 * s, 16 * s, '#fee761', 0.2]); glows.push([px - (o.x > 0 ? 1 : -1) * 26 * s, py + 2 * s, 54 * s, '#feae34', 0.1, 0.36]); } }
      else if (k === 'drift2') spr(SP.pile, px, py + 3 * s, s * 0.8);
      else if (k === 'fir') spr(SP.fir, px, py + 2 * s, s * (0.9 + o.h * 0.7));
      else if (k === 'house') { spr(SP.house[sc.lit ? 1 : 0], px, py + 2 * s, s * 1.5, o.x < 0); if (sc.lit) glows.push([px + (o.x < 0 ? 16 : -16) * s, py - 26 * s, 20 * s, '#fee761', 0.16]); if (s > 0.14) for (j = 0; j < 4; j++) { var ag = (T * 0.4 + j / 4 + o.i * 0.3) % 1; x.globalAlpha = al * (1 - ag) * 0.5; B(sc.night ? '#5a6988' : '#ffffff', px + (o.x < 0 ? -22 : 22) * s + ag * ag * 14 * s, py - (88 + ag * 40) * s, (3 + ag * 6) * s, (2 + ag * 4) * s); } }
      else if (k === 'snowman') spr(SP.snowman, px, py + 2 * s, s);
      else if (k === 'bench') spr(SP.bench, px, py + 2 * s, s);
      else if (k === 'sledman') spr(SP.sledman, px, py + 2 * s, s * 1.1, o.x > 0);
      else if (k === 'kid') spr(SP.kids[o.i & 3][o.z < 30 ? Math.floor(T * 4 + o.i) & 1 : 0], px, py + 1, s * 1.1);
      else if (k === 'fire') { spr(SP.fire[Math.floor(T * 9 + o.i) & 1], px, py + 2 * s, s * 1.1); glows.push([px, py - 12 * s, 30 * s, '#f77622', 0.22, 1, 0.5]); spr(SP.kids[(o.i + 1) & 3][0], px - 24 * s, py, s * 1.1); spr(SP.kids[(o.i + 2) & 3][0], px + 24 * s, py + 2 * s, s * 1.1); }
      else if (k === 'kids') { for (j = 0; j < 3; j++) spr(SP.kids[(j + o.n) & 3][Math.floor(T * 7 + j) & 1], px + (j - 1) * 17 * s, py + (j === 1 ? 3 : 0) * s - Math.abs(Math.sin(T * 9 + j * 2)) * 5 * s, s * 1.15); if (s > 0.3) { x.globalAlpha = 1; bubble(o.txt, px, py - 52 * s - 8); } }
      else if (k === 'sign') spr(SP.sign, px, py + 2 * s, s * 1.5, o.rich > 0);
      else if (k === 'bridge') bridge(o);
      else if (k === 'ghost') ghost(o, px, py, s);
      else if (k === 'chaser') { f = Math.floor(T * 10) & 1; x.globalAlpha = 0.25; slEll(B, '#181425', px, py, 20 * s, 3 * s); x.globalAlpha = 1; if (ch.k === 'dog') spr(SP.dogb[f], px, py - (f ? 3 : 0) * s, s * 1.5); else spr(SP.broom[Math.floor(T * 5) & 1], px, py - (f ? 2 : 0) * s, s * 1.15); if (!ch.out && Math.floor(T * 6) % 2) tx('!', px, py - (ch.k === 'dog' ? 54 : 82) * s, '#e43b44', 10, 'center', 1); }
      else if (SP[k] && SP[k].width) spr(SP[k], px, py + 3 * s, s);
      x.globalAlpha = 1;
    }
    // мостик над протокой: герой проезжает под ним
    function bridge(o) {
      var zc = o.zc, sf = proj(zc - 1.4), sb = proj(zc + 1.4), sm = proj(zc), hgt = 96, yf = HZ + (GH - hgt) * sf, yb = HZ + (GH - hgt) * sb, gy = HZ + GH * sm; slGeo(a, D + zc, G);
      var cxm = CX + off(zc) * SLRW * sm, half = (G.w + 0.34) * SLRW * sm, pw2 = 20 * sm, al = slClamp((sm - 0.1) / 0.05, 0, 1); if (yb > H + 20) return; x.globalAlpha = al * 0.22; B('#181425', cxm - half, gy - 2 * sm, half * 2, Math.max(1, 9 * sm)); x.globalAlpha = al;
      for (var sdd = -1; sdd <= 1; sdd += 2) { var bx = cxm + sdd * half - pw2 / 2; B('#181425', bx - 1, yb, pw2 + 2, gy - yb + 6 * sm); B('#8b9bb4', bx, yb, pw2, gy - yb + 5 * sm); B('#5a6988', bx + pw2 * 0.6, yb, pw2 * 0.4, gy - yb + 5 * sm); for (var by = yb + 8 * sm; by < gy; by += 12 * sm) B('#5a6988', bx, by, pw2, Math.max(1, sm)); B('#ffffff', bx - 2 * sm, gy + 2 * sm, pw2 + 4 * sm, 4 * sm); }
      B('#181425', cxm - half - 14 * sm, yb - 1, half * 2 + 28 * sm, yf - yb + 12 * sf + 2); B('#733e39', cxm - half - 13 * sm, yb, half * 2 + 26 * sm, yf - yb); for (var bxp = cxm - half - 13 * sm; bxp < cxm + half + 12 * sm; bxp += 10 * sm) B('#3e2731', bxp, yb, Math.max(1, sm), yf - yb);
      B('#ffffff', cxm - half - 13 * sm, yb, half * 2 + 26 * sm, Math.max(1, (yf - yb) * 0.45)); B('#c7dcf0', cxm - half - 13 * sm, yb + (yf - yb) * 0.45, half * 2 + 26 * sm, Math.max(1, sm));
      B('#3e2731', cxm - half - 13 * sm, yf, half * 2 + 26 * sm, 11 * sf); B('#b86f50', cxm - half - 13 * sm, yf, half * 2 + 26 * sm, 3 * sf);
      for (var rp = 0; rp <= 8; rp++) { var rxp = cxm - half - 12 * sf + (half * 2 + 20 * sf) * rp / 8; B('#181425', rxp, yf - 16 * sf, 4 * sf, 17 * sf); B('#733e39', rxp + sf, yf - 15 * sf, 2 * sf, 15 * sf); } B('#181425', cxm - half - 13 * sm, yf - 18 * sf, half * 2 + 26 * sm, 4 * sf); B('#ffffff', cxm - half - 13 * sm, yf - 20 * sf, half * 2 + 26 * sm, 2 * sf);
      x.globalAlpha = 1;
    }
    // призрак лучшего заезда: тот же герой, но прозрачный
    function ghost(o, px, py, s) {
      var gc = V.gc || (V.gc = slCan(96, 132)), g = gc.getContext('2d'); g.clearRect(0, 0, 96, 132); slHero(g, { jt: -1, fall: 0, inv: 0, vx: 0, v: a.v, hits: 0, fly: 0, spin: 0 }, T, V.hero, V.colors, 48, 122);
      x.globalAlpha = 0.4 * slClamp((s - 0.1) / 0.05, 0, 1); x.drawImage(gc, Math.round(px - 48 * s), Math.round(py - (122 + (o.air ? 30 : 0)) * s), Math.max(1, Math.round(96 * s)), Math.max(1, Math.round(132 * s)));
      if (s > 0.4) { x.globalAlpha = 0.8; tx(V.ghostName || 'ПРИЗРАК', px, py - (96 + (o.air ? 30 : 0)) * s - 5, '#c7dcf0', 5, 'center', !!V.ghostName); } x.globalAlpha = 1;
    }
    for (i = 0; i < list.length; i++) { o = list[i]; if (o.k === 'hero') { heroAt = i; break; } slObj(o); }
    var hpy = HY, hpx = CX + a.x * SLRW, mult = slMult(a.combo), jy = a.jt >= 0 ? Math.sin(Math.PI * a.jt / slDur(a)) * (a.fly ? 78 : 40) : 0;
    // герой светится на комбо, вокруг него щит и магнит
    if (mult > 1 && a.fall <= 0) { for (i = 0; i < 4 + mult * 2; i++) { var ga = T * 3 + i * 6.283 / (4 + mult * 2), gx = hpx + Math.cos(ga) * 30, gy = hpy - 44 - jy + Math.sin(ga) * 50 * 0.9; if (Math.sin(ga) > 0.2) continue; B('#fee761', gx - 2, gy, 5, 1); B('#fee761', gx, gy - 2, 1, 5); } }
    if (a.boost > 0) { x.globalAlpha = 0.5; for (i = 0; i < 6; i++) { var bl = 20 + ((i * 37 + Math.floor(T * 30) * 13) % 30); B(i % 2 ? '#2ce8f5' : '#ffffff', hpx - 16 + i * 6, hpy - jy + 2, 2, bl); } x.globalAlpha = 1; }
    slHero(x, a, T, V.hero, V.colors, Math.round(hpx), hpy);
    if (mult > 1 && a.fall <= 0) { for (i = 0; i < 4 + mult * 2; i++) { var gb = T * 3 + i * 6.283 / (4 + mult * 2); if (Math.sin(gb) <= 0.2) continue; B('#ffffff', hpx + Math.cos(gb) * 30 - 3, hpy - 44 - jy + Math.sin(gb) * 45, 7, 1); B('#ffffff', hpx + Math.cos(gb) * 30, hpy - 47 - jy + Math.sin(gb) * 45, 1, 7); B('#fee761', hpx + Math.cos(gb) * 30 - 2, hpy - 44 - jy + Math.sin(gb) * 45, 5, 1); B('#fee761', hpx + Math.cos(gb) * 30, hpy - 46 - jy + Math.sin(gb) * 45, 1, 5); } }
    if (a.shield && a.fall <= 0) { x.strokeStyle = '#2ce8f5'; x.lineWidth = 2; x.globalAlpha = 0.55 + 0.2 * Math.sin(T * 6); x.beginPath(); x.ellipse(hpx, hpy - 42 - jy, 30, 50, 0, 0, 6.283); x.stroke(); x.globalAlpha = 0.5; B('#ffffff', hpx - 20, hpy - 76 - jy, 3, 8); B('#ffffff', hpx - 23, hpy - 66 - jy, 2, 5); x.globalAlpha = 1; }
    if (a.mag > 0 && a.fall <= 0) { x.strokeStyle = '#e43b44'; x.lineWidth = 2; for (i = 0; i < 2; i++) { var mr = ((T * 1.6 + i * 0.5) % 1); x.globalAlpha = 0.5 * mr; x.beginPath(); x.ellipse(hpx, hpy - 4, 70 * (1 - mr) + 16, 18 * (1 - mr) + 4, 0, 0, 6.283); x.stroke(); } x.globalAlpha = 1; }
    for (i = heroAt + 1; i < list.length; i++) slObj(list[i]);
    // искры от собранных шайб, снег от снесённых помех
    for (i = a.fx.length - 1; i >= 0; i--) { o = a.fx[i]; var ft2 = 1 - o.t / 0.35, fxp = CX + o.x * SLRW, fyp = HY - (o.air === 2 ? 96 : o.air ? 60 : 24) - ft2 * 26; for (var q = 0; q < (o.puff ? 12 : 6); q++) B(o.puff ? '#ffffff' : q % 2 ? '#fee761' : '#ffffff', fxp + Math.cos(q * 1.1) * ft2 * (o.puff ? 40 : 18), fyp + Math.sin(q * 1.1) * ft2 * (o.puff ? 26 : 12), o.puff ? 4 : 2, o.puff ? 4 : 2); if (o.n) tx('+' + o.n, fxp, fyp - 8, o.n > 5 ? '#feae34' : '#fee761', o.n > 5 ? 9 : 8, 'center', 1); }
    // свет времени суток на льду и на всём, что на нём стоит
    var L = SLLIGHT[sc.tod].gr; if (L) { x.globalCompositeOperation = 'multiply'; x.fillStyle = L; x.fillRect(-OV, HZ + 1, SLW + OV * 2, H + 16 - HZ); x.globalCompositeOperation = 'source-over'; }
    // фонари, костры и шайбы светятся поверх темноты
    if (glows.length) { x.globalCompositeOperation = 'lighter'; for (i = 0; i < glows.length; i++) { o = glows[i]; x.fillStyle = o[3]; for (var rr = 1; rr <= 3; rr++) { x.globalAlpha = o[4] * (o[6] ? Math.max(o[6], nightK) : nightK); slEll(function (cl, bx, by, w, h) { x.fillRect(bx, by, w, h); }, '', Math.round(o[0]), Math.round(o[1]), Math.max(1, Math.round(o[2] * rr / 3)), Math.max(1, Math.round(o[2] * rr / 3 * (o[5] || 1)))); } } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    // солнце вышло: лучи наискось
    if (sunK > 0.02 && !sc.mist) { x.globalCompositeOperation = 'lighter'; x.fillStyle = sc.night ? '#8fa8e0' : '#fee761'; var bx0 = sc.sun[0] + pS; for (i = 0; i < 4; i++) { x.globalAlpha = sunK * (sc.night ? 0.05 : 0.07) * (0.7 + 0.3 * Math.sin(T * 0.8 + i)); x.beginPath(); x.moveTo(bx0 - 6, sc.sun[1]); x.lineTo(bx0 + 6, sc.sun[1]); x.lineTo(bx0 + (i - 1.5) * 150 + 46, H + 16); x.lineTo(bx0 + (i - 1.5) * 150 - 46, H + 16); x.fill(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    // дымка у горизонта: чем дальше уехал, тем хуже видно
    var hazeC = sc.night ? '#243058' : sc.tod === 'evening' ? '#f0b48c' : sc.tod === 'morning' ? '#fbe0d0' : '#ffffff', hzh = 4 + fogK * 14;
    if (fogK > 0.01) { x.globalAlpha = fogK * 0.7; B(hazeC, -OV, -16, SLW + OV * 2, HZ + 17); }
    for (i = 0; i < 6; i++) { x.globalAlpha = Math.min(0.9, (sc.mist ? 0.5 : 0.22) + fogK * 1.1) * (1 - i / 6); B(hazeC, -OV, HZ + 1 + i * hzh, SLW + OV * 2, hzh + 1); } x.globalAlpha = 1;
    // позёмка: снег несёт низко над льдом
    if (windK > 0.02 || sc.mist) { var wkk = Math.max(windK, sc.mist ? 0.6 : 0); for (i = 0; i < 80; i++) { var wy = HZ + 8 + ((i * 61.7) % (H - HZ - 8)), ws = (wy - HZ) / GH, wx2 = ((i * 131.3 + T * (240 + (i % 7) * 40) * (0.5 + ws)) % (SLW + 160)) - 80, wl = (22 + (i % 5) * 12) * (0.4 + ws); x.globalAlpha = wkk * (0.22 + (i % 4) * 0.07); B('#ffffff', wx2, wy + Math.sin(T * 3 + i) * 3, wl, ws > 0.6 ? 2 : 1); x.globalAlpha *= 0.5; B('#ffffff', wx2 - wl * 0.5, wy + Math.sin(T * 3 + i) * 3 + 2, wl * 0.8, 1); } x.globalAlpha = 1; }
    // снег в воздухе: редкие снежинки всегда, в снегопад густо
    var nf = sc.mist ? 260 : Math.round(22 + snowK * 210 + windK * 40), wind = sc.mist ? 170 : 14 + windK * 200 + snowK * 26, fall = sc.mist ? 120 : 38 + snowK * 60;
    for (i = 0; i < nf; i++) { var fx0 = ((i * 97.3 + T * (wind + (i % 5) * 12) + Math.sin(T + i) * 6) % (SLW + 60) + SLW + 60) % (SLW + 60) - 30, fy0 = ((i * 53.7 + T * (fall + (i % 7) * 9)) % (H + 20) + H + 20) % (H + 20) - 10, big = i % 6 === 0; x.globalAlpha = sc.mist ? 0.85 : 0.7; B('#ffffff', fx0, fy0, big ? 2 : 1, big ? 2 : 1); if ((sc.mist || windK > 0.5) && i % 2 === 0) { x.globalAlpha = 0.4; B('#ffffff', fx0 - 5, fy0 - 3, 5, 1); B('#ffffff', fx0 - 9, fy0 - 6, 4, 1); } }
    x.globalAlpha = 1; if (sc.mist || snowK > 0.05) { x.globalAlpha = (sc.mist ? 0.1 : 0.07 * snowK) + 0.05 * (sc.mist ? 1 : snowK) * Math.sin(T * 0.9); B('#ffffff', -OV, -16, SLW + OV * 2, H + 32); x.globalAlpha = 1; }

    // дальше всё поверх камеры: линии скорости, снежок в экран, шапка, надписи
    x.setTransform(V.k, 0, 0, V.k, 0, 0);
    if ((a.boost > 0 || (ch && !ch.out)) && a.ph === 'play') { for (i = 0; i < 22; i++) { var sdx = i % 2 ? 1 : -1, ed = 6 + (i * 29) % 58, ly = HZ * 0.6 + ((i * 71 + T * 1100) % (H - HZ * 0.6 + 60)) - 30, ll = 14 + (i % 4) * 9; x.globalAlpha = a.boost > 0 ? 0.6 : 0.35; B(a.boost > 0 && i % 3 === 0 ? '#2ce8f5' : '#ffffff', sdx > 0 ? SLW - ed : ed, ly, i % 5 === 0 ? 2 : 1, ll); } x.globalAlpha = 1; }
    if (a.splat > 0) { var spa = Math.min(1, a.splat / 0.7), spy = H * 0.42 + (1.8 - a.splat) * 22; x.globalAlpha = spa * 0.92; slEll(B, '#c7dcf0', CX + 4, Math.round(spy + 6), 86, 62); slEll(B, '#ffffff', CX, Math.round(spy), 82, 58); for (i = 0; i < 9; i++) { var san = i * 0.7 + 0.3; slEll(B, '#ffffff', Math.round(CX + Math.cos(san) * (96 + (i % 3) * 16)), Math.round(spy + Math.sin(san) * (70 + (i % 2) * 20) + (1.8 - a.splat) * (8 + i * 3)), 9 + (i % 3) * 5, 7 + (i % 3) * 4); } x.globalAlpha = 1; }
    // шапка: жизни, шайбы, дальность. Правый верхний угол свободен: там кнопка выхода во двор
    x.fillStyle = 'rgba(24,20,37,.82)'; x.fillRect(0, 0, SLW, 26); B('#5a6988', 0, 26, SLW, 1);
    for (i = 0; i < 3; i++) x.drawImage(i < a.lives ? (SP.puckG && (typeof window !== 'undefined' && typeof window.__ceGold === 'function' && window.__ceGold()) ? SP.puckG : SP.puck) : SP.puck0, 5 + i * 18, 7);
    x.drawImage(SP.coin[0], 63, 5); tx(String(a.coins), 82, 13, '#fee761', 10, 'left', 1);
    tx(Math.floor(a.dist) + tr(' М'), CX + 8, 10, '#ffffff', 10, 'center', 1); tx(tr('РЕКОРД ') + Math.max(V.rec, 0), CX + 8, 21, a.dist > V.rec && V.rec > 0 ? '#fee761' : '#8b9bb4', 5, 'center', 1);
    var act = [['boost', a.boost, 3], ['magnet', a.mag, 8], ['shield', a.shield ? 1 : 0, 1]], ax0 = 206;
    for (i = 0; i < 3; i++) if (act[i][1] > 0) { x.drawImage(SP.pw[act[i][0]], ax0, 3, 14, 14); B('#3a4466', ax0, 19, 14, 2); B('#fee761', ax0, 19, 14 * slClamp(act[i][1] / act[i][2], 0, 1), 2); ax0 += 16; }
    // задание на заезд
    if (a.task) { var tv = Math.min(slTaskVal(a), a.task.n), tt = tr(a.task.txt) + '  ' + (a.taskDone ? tr('ГОТОВО') : tv + '/' + a.task.n); x.font = '5px ' + font; var tw = Math.round(x.measureText(tt).width) + 24; x.fillStyle = 'rgba(24,20,37,.7)'; x.fillRect(0, 27, tw, 13); x.drawImage(SP.badge[a.task.id] || SP.badge0, 3, 28, 9, 11); tx(tt, 16, 34, a.taskDone ? '#63c74d' : '#c0cbdc', 5, 'left', 1); }
    if (V.gz != null && a.ph === 'play') tx(tr('ПРИЗРАК ') + (V.gz >= 0 ? '+' : '') + Math.round(V.gz) + tr(' М'), SLW - 5, 46, '#c7dcf0', 5, 'right', 1);
    if (a.combo >= 3 && a.ph === 'play') { tx('x' + mult, CX - 2, 56, mult > 1 ? '#fee761' : '#c0cbdc', mult > 1 ? 14 : 10, 'center', 1); tx(tr('КОМБО ') + a.combo, CX, 70, '#ffffff', 5, 'center', 1); B('#3a4466', CX - 20, 76, 40, 2); B('#feae34', CX - 20, 76, 40 * slClamp(a.comboT / 2.5, 0, 1), 2); }
    if (ch && !ch.out && a.ph === 'play') { if (ch.T < 2 && Math.floor(T * 5) % 2) { tx(ch.k === 'dog' ? 'СЗАДИ СОБАКА!' : 'СЗАДИ ДВОРНИК!', CX, HZ + 40, '#e43b44', 10); tx('НЕ ОШИБИСЬ', CX, HZ + 56, '#ffffff', 7); } B('#181425', CX - 61, H - 13, 122, 7); B('#e43b44', CX - 60, H - 12, 120 * slClamp(ch.t / 7, 0, 1), 5); tx('ПОГОНЯ', CX, H - 20, '#ffffff', 5); }
    if (a.fly && a.flTr === 0 && a.spin <= 0 && a.jt < SLRJ - 0.4 && Math.floor(T * 6) % 2) tx('ТАП-ТАП: ТРЮК', CX, HY - 176, '#ffffff', 8);
    for (i = 0; i < a.pops.length; i++) { o = a.pops[i]; var ps = tr(o.txt) + o.add; tx(ps, ps.length > 20 ? CX : slClamp(hpx, 90, SLW - 90), HY - 104 - (a.fly ? 60 : 0) - (0.9 - o.t) * 20 - (a.pops.length - 1 - i) * 16, o.c, o.txt.length > 12 || ps.length > 14 ? 8 : 12, 'center', 1); }
    if (V.puddle && (V.ph === 'go' || a.ph === 'play' && a.t < 3.5)) { tx('СОБАКА ОБИДЕЛАСЬ', CX, HZ + 132, '#fee761', 8); tx('И ОСТАВИЛА ТЕБЕ СЮРПРИЗ', CX, HZ + 146, '#fee761', 8); }
    if (V.ph === 'go') { tx(V.goT > 0.5 ? 'НА СТАРТ' : 'ПОЕХАЛИ', CX, HZ + 60, '#ffffff', 14); if (a.task) { tx('ЗАДАНИЕ НА ЗАЕЗД', CX, HZ + 92, '#fee761', 7); tx(a.task.txt, CX, HZ + 106, '#ffffff', 7); } }

    function panel(py, ph) { x.fillStyle = 'rgba(24,20,37,.96)'; x.fillRect(14, py, SLW - 28, ph); B('#fee761', 14, py, SLW - 28, 3); B('#5a6988', 14, py + ph - 2, SLW - 28, 2); }
    if (V.ph === 'rule') {
      var py1 = Math.max(30, Math.round((H - 384) / 2)); panel(py1, 384); tx('СЛАЛОМ ПО ПРУДУ', CX, py1 + 22, '#fee761', 12);
      tx('ВЕДИ ПАЛЬЦЕМ ВЛЕВО И ВПРАВО', CX, py1 + 44, '#ffffff', 7); tx('КОРОТКИЙ ТАП: ПРЫЖОК', CX, py1 + 58, '#ffffff', 7);
      B('#262b44', 24, py1 + 70, SLW - 48, 70); tx('ПЕРЕПРЫГНИ', CX, py1 + 81, '#63c74d', 8); x.drawImage(SP.jumpmark, 96, py1 + 74); x.drawImage(SP.jumpmark, 211, py1 + 74); spr(SP.branch, 72, py1 + 118, 0.8); B('#124e89', 136, py1 + 106, 48, 3); B('#ffffff', 136, py1 + 104, 48, 2); B('#124e89', 150, py1 + 100, 2, 5); B('#124e89', 168, py1 + 108, 2, 6); spr(SP.sled[0], 248, py1 + 120, 0.8);
      tx('ВЕТКА', 72, py1 + 131, '#c0cbdc', 5); tx('ТРЕЩИНА', 160, py1 + 131, '#c0cbdc', 5); tx('САНКИ', 248, py1 + 131, '#c0cbdc', 5);
      B('#262b44', 24, py1 + 146, SLW - 48, 88); tx('ОБЪЕЗЖАЙ', CX, py1 + 157, '#e43b44', 8); spr(SP.drift, 54, py1 + 212, 0.62); spr(SP.hole, 124, py1 + 212, 0.64); spr(SP.dog[0], 192, py1 + 210, 0.8); spr(SP.fisher, 258, py1 + 212, 0.66);
      tx('СУГРОБ', 54, py1 + 225, '#c0cbdc', 5); tx('ПОЛЫНЬЯ', 124, py1 + 225, '#c0cbdc', 5); tx('СОБАКА', 192, py1 + 225, '#c0cbdc', 5); tx('РЫБАК', 258, py1 + 225, '#c0cbdc', 5);
      B('#262b44', 24, py1 + 240, SLW - 48, 76); tx('БЕРИ', CX, py1 + 251, '#fee761', 8); spr(SP.ramp, 56, py1 + 292, 0.8); spr(SP.pw.thermos, 112, py1 + 290, 1.1); spr(SP.pw.boost, 160, py1 + 290, 1.1); spr(SP.pw.magnet, 208, py1 + 290, 1.1); spr(SP.pw.shield, 256, py1 + 290, 1.1);
      tx('ТРАМПЛИН', 56, py1 + 305, '#c0cbdc', 5); tx('ЧАЙ', 112, py1 + 305, '#c0cbdc', 5); tx('РАЗГОН', 160, py1 + 305, '#c0cbdc', 5); tx('МАГНИТ', 208, py1 + 305, '#c0cbdc', 5); tx('ЩИТ', 256, py1 + 305, '#c0cbdc', 5);
      tx('ТАП-ТАП: ТРЮК. С ТРАМПЛИНА ДОРОЖЕ', CX, py1 + 330, '#ffffff', 6); tx('ТРИ ЖИЗНИ. СОБИРАЙ ШАЙБЫ ПОДРЯД.', CX, py1 + 345, '#ffffff', 6); if (Math.floor(T * 2) % 2) tx('НАЖМИ, ЧТОБЫ ЕХАТЬ', CX, py1 + 366, '#fee761', 8);
    }
    if (a.ph === 'end' && a.endT > 0.25) {
      var r = slResult(a, V.rec), ph2 = 270 + (V.daily ? 20 : 0) + (r.task ? 34 : 0), py2 = Math.max(30, Math.round((H - ph2) * 0.42)), ry; panel(py2, ph2); tx(a.fin ? 'ФИНИШ' : 'ЗАЕЗД ОКОНЧЕН', CX, py2 + 24, '#fee761', 12);
      var rows = [['ДАЛЬНОСТЬ', r.dist + tr(' М'), r.dist], ['ШАЙБЫ', r.coins + (r.combo >= 8 ? tr(', КОМБО ') + r.combo : ''), r.coinPts], ['БЕЗ УДАРОВ', r.cleanParts + ' x 100' + tr(' М'), r.bonus], ['ТРЮКИ', String(r.tricks), r.trickPts], ['ПОГОНЯ И ПРОЧЕЕ', '', r.extra]];
      for (i = 0; i < 5; i++) { ry = py2 + 54 + i * 22; tx(rows[i][0], 28, ry, '#c0cbdc', 7, 'left'); tx(rows[i][1], 196, ry, '#8b9bb4', 5, 'center', 1); tx('+' + rows[i][2], SLW - 28, ry, '#ffffff', 8, 'right', 1); }
      ry = py2 + 166; B('#5a6988', 28, ry, SLW - 56, 1); tx('ОЧКИ', 28, ry + 20, '#ffffff', 10, 'left'); tx(String(r.score), SLW - 28, ry + 20, '#fee761', 14, 'right', 1); ry += 44;
      if (r.task) { B('#262b44', 24, ry - 8, SLW - 48, 30); x.globalAlpha = r.task.done ? 1 : 0.35; x.drawImage(SP.badge[r.task.id] || SP.badge0, 30, ry - 6); x.globalAlpha = 1; tx(a.task.txt, 58, ry, '#c0cbdc', 5, 'left'); if (r.task.done) tx(tr('ЗНАЧОК: ') + tr(r.task.badge), 58, ry + 12, '#63c74d', 6, 'left', 1); else tx('НЕ ВЫПОЛНЕНО', 58, ry + 12, '#8b9bb4', 6, 'left'); ry += 34; }
      if (V.daily) { if (r.coldHead) tx('ХОЛОДНАЯ ГОЛОВА НА МАТЧ: ЕСТЬ', CX, ry, '#2ce8f5', 7); else tx(tr('ХОЛОДНАЯ ГОЛОВА: ДАЛЬШЕ ') + r.avg + tr(' М'), CX, ry, '#8b9bb4', 6, 'center', 1); ry += 20; }
      var sn = V.seen.length, sa2 = SLALLTR.length; tx(tr('ТРЮКОВ УВИДЕНО: ') + sn + tr(' ИЗ ') + sa2 + (V.newTr ? tr(', НОВЫХ: ') + V.newTr : ''), CX, ry, V.newTr ? '#63c74d' : '#8b9bb4', 6, 'center', 1); ry += 18;
      tx(r.rec ? 'НОВЫЙ РЕКОРД ДАЛЬНОСТИ!' : tr('РЕКОРД ДАЛЬНОСТИ: ') + V.rec + tr(' М'), CX, ry, r.rec ? '#63c74d' : '#8b9bb4', 7, 'center', !r.rec);
      if (a.endT > 0.9 && Math.floor(T * 2) % 2) tx('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ', CX, ry + 24, '#ffffff', 7);
    }
  }

  /* ===== английские надписи. Игра отдаёт свой tr; если в её словаре слалома ещё нет, годится tr: SLALOM.en ===== */
  var SLEN = { ' М': ' M', 'РЕКОРД ': 'BEST ', 'НА СТАРТ': 'READY', 'ПОЕХАЛИ': 'GO!', 'ЗАДАНИЕ НА ЗАЕЗД': 'RUN TASK', 'СОБЕРИ 30 ШАЙБ': 'COLLECT 30 PUCKS', 'ПЕРЕПРЫГНИ ТРОЕ САНОК': 'JUMP 3 SLEDS', '900 М БЕЗ УДАРА': '900 M WITHOUT A HIT', '3 ТРЮКА С ТРАМПЛИНА': 'LAND 3 RAMP TRICKS',
    '25 ШАЙБ ПОДРЯД': '25 PUCKS IN A ROW', 'ПЕРЕПРЫГНИ 12 ПОМЕХ': 'JUMP 12 OBSTACLES', 'УЙДИ ОТ ПОГОНИ': 'ESCAPE A CHASE', 'ПРОЕДЬ 2000 М': 'SKATE 2000 M', 'КОПИЛКА': 'PIGGY BANK', 'ЧЕРЕЗ САНКИ': 'SLED HOPPER', 'ЧИСТЫЙ ЛЁД': 'CLEAN ICE', 'АКРОБАТ': 'ACROBAT', 'СЕРИЯ': 'STREAK',
    'КУЗНЕЧИК': 'GRASSHOPPER', 'НЕ ДОГОНИШЬ': 'CATCH ME', 'ДАЛЬНИЙ ПУТЬ': 'LONG WAY', 'ГОТОВО': 'DONE', 'ПРИЗРАК ': 'GHOST ', 'ПРИЗРАК': 'GHOST', 'КОМБО ': 'COMBO ', 'СЗАДИ СОБАКА!': 'DOG BEHIND!', 'СЗАДИ ДВОРНИК!': 'JANITOR BEHIND!', 'НЕ ОШИБИСЬ': 'NO MISTAKES', 'ПОГОНЯ': 'CHASE',
    'ТАП-ТАП: ТРЮК': 'TAP-TAP: TRICK', 'ТРЮК!': 'TRICK!', 'ЧАЙ! ЖИЗНЬ': 'TEA! LIFE', 'ЧАЙ!': 'TEA!', 'УСКОРЕНИЕ!': 'BOOST!', 'МАГНИТ!': 'MAGNET!', 'ЩИТ!': 'SHIELD!', 'ЩИТ СПАС!': 'SHIELD SAVE!', 'БУЛЬК!': 'SPLASH!', 'ПУФ!': 'POOF!', 'ГАВ!': 'WOOF!', 'ЭЙ!': 'HEY!', 'БУМ!': 'BOOM!', 'ОЙ!': 'OUCH!',
    'ШЛЁП!': 'SPLAT!', 'ДОГНАЛИ! ШАЙБЫ': 'CAUGHT! PUCKS', 'УШЁЛ!': 'ESCAPED!', 'ЗАДАНИЕ ВЫПОЛНЕНО!': 'TASK DONE!', 'ВОТ ЭТО ДА!': 'WOW!', 'КРАСАВА!': 'NICE ONE!', 'ЕЩЁ!': 'AGAIN!', 'НЕ ДОГНАЛИ!': 'TOO FAST!', 'МОЛОДЕЦ!': 'WELL DONE!', 'РЕКОРД!': 'RECORD!',
    'СЛАЛОМ ПО ПРУДУ': 'POND SLALOM', 'ВЕДИ ПАЛЬЦЕМ ВЛЕВО И ВПРАВО': 'DRAG LEFT AND RIGHT', 'КОРОТКИЙ ТАП: ПРЫЖОК': 'QUICK TAP: JUMP', 'ПЕРЕПРЫГНИ': 'JUMP OVER', 'ВЕТКА': 'BRANCH', 'ТРЕЩИНА': 'CRACK', 'САНКИ': 'SLED', 'ОБЪЕЗЖАЙ': 'GO AROUND', 'СУГРОБ': 'SNOWDRIFT',
    'ПОЛЫНЬЯ': 'ICE HOLE', 'СОБАКА': 'DOG', 'РЫБАК': 'FISHER', 'БЕРИ': 'GRAB', 'ТРАМПЛИН': 'RAMP', 'ЧАЙ': 'TEA', 'РАЗГОН': 'BOOST', 'МАГНИТ': 'MAGNET', 'ЩИТ': 'SHIELD', 'ТАП-ТАП: ТРЮК. С ТРАМПЛИНА ДОРОЖЕ': 'TAP-TAP: TRICK. BIGGER OFF A RAMP',
    'ТРИ ЖИЗНИ. СОБИРАЙ ШАЙБЫ ПОДРЯД.': 'THREE LIVES. CHAIN THE PUCKS.', 'НАЖМИ, ЧТОБЫ ЕХАТЬ': 'TAP TO START', 'ФИНИШ': 'FINISH', 'ЗАЕЗД ОКОНЧЕН': 'RUN OVER', 'ДАЛЬНОСТЬ': 'DISTANCE', 'ШАЙБЫ': 'PUCKS', ', КОМБО ': ', COMBO ', 'БЕЗ УДАРОВ': 'NO HITS', 'ТРЮКИ': 'TRICKS',
    'ПОГОНЯ И ПРОЧЕЕ': 'CHASE AND MORE', 'ОЧКИ': 'SCORE', 'ЗНАЧОК: ': 'BADGE: ', 'НЕ ВЫПОЛНЕНО': 'NOT DONE', 'ХОЛОДНАЯ ГОЛОВА НА МАТЧ: ЕСТЬ': 'COOL HEAD FOR THE MATCH: YES', 'ХОЛОДНАЯ ГОЛОВА: ДАЛЬШЕ ': 'COOL HEAD: BEYOND ', 'НОВЫЙ РЕКОРД ДАЛЬНОСТИ!': 'NEW DISTANCE RECORD!',
    'РЕКОРД ДАЛЬНОСТИ: ': 'BEST DISTANCE: ', 'СОБАКА ОБИДЕЛАСЬ': 'THE DOG GOT UPSET', 'И ОСТАВИЛА ТЕБЕ СЮРПРИЗ': 'AND LEFT YOU A SURPRISE', 'СКОЛЬЗКО!': 'SLIPPERY!', 'ПРИВЕТ ОТ ': 'GREETINGS FROM ', 'ПРИВЕТ ОТ СОБАКИ!': 'GREETINGS FROM THE DOG!', 'ТРЮКОВ УВИДЕНО: ': 'TRICKS SEEN: ', ' ИЗ ': ' OF ', ', НОВЫХ: ': ', NEW: ', 'НОВЫЙ ТРЮК!': 'NEW TRICK!', 'ПРОПЕЛЛЕР': 'PROPELLER', 'ЛАСТОЧКА': 'SWALLOW', 'ГИТАРА': 'AIR GUITAR', 'ШПАГАТ': 'SPLITS', 'САЛЬТО НАЗАД': 'BACKFLIP', 'СУПЕРМЕН': 'SUPERMAN', 'РЫБКА': 'FISH FLOP', 'ШАПКА СЛЕТЕЛА': 'HAT TRICK',
    'ВОЛЧОК': 'SPIN TOP', 'МЯЧИК': 'CANNONBALL', 'ПРИВЕТ ЗРИТЕЛЯМ': 'HELLO, FANS', 'КОЛЕСО': 'CARTWHEEL', 'ВОТ ЭТО РЫБКА!': 'WHAT A FISH FLOP!', 'ШАПКУ ПОЙМАЛ!': 'CAUGHT THE HAT!', 'ПОКАЖИ ЕЩЁ РАЗ!': 'DO IT AGAIN!', 'НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ': 'TAP TO CONTINUE' };
  function slEn(t) { return SLEN[t] == null ? t : SLEN[t]; }

  /* ===== вход: один заезд. Возвращает { stop, state } ===== */
  function slalomRun(opts) {
    opts = opts || {}; var mount = opts.mount, now = new Date(), day = opts.day == null ? now.getDay() : opts.day, tod = SLFIX[day] || opts.tod || slTod(now.getHours());
    var c = document.createElement('canvas'), V = { c: c, T: 0, ph: opts.rule ? 'rule' : 'go', goT: 1.1, rec: opts.rec || 0, hero: opts.hero || null, colors: opts.colors || null, tr: opts.tr || function (t) { return t; }, font: opts.font || '"Press Start 2P", monospace',
      daily: !!opts.daily, ghost: opts.ghost === false || opts.ghostOn === false ? null : slGhostUnpack(opts.ghost), ghostName: opts.ghostName || '', trail: [], side: [], tilt: 0, shake: 0, shake0: 1, shakeA: 0, chx: 0, cheers: 0 }, raf = 0, last = 0, dead = false, sent = false;
    // зелёные стрелки: только в первых SLHINTS заездах; список увиденных трюков
    V.hints = opts.hints != null ? !!opts.hints : slRuns(0) < SLHINTS; V.seen = slSeen(); V.newTr = 0;
    // двор: лужа обиженной собаки и погода дня (opts важнее ключей двора)
    var yardPud = opts.puddle == null && slYardPuddle(), dogN = opts.dog == null ? slYardDog() : opts.dog, pudN = opts.puddle == null ? yardPud : opts.puddle, wxDay = opts.wx == null ? slYardWx() : opts.wx || '';
    var a = V.a = slNew({ seed: opts.seed, limit: opts.limit, task: opts.task, badges: opts.badges, avg: opts.avg, puddle: pudN, dog: dogN, wx: wxDay }); V.puddle = a.pud.length; a.ph = 'wait';
    var music = opts.music === false ? null : opts.music && opts.music.tick ? opts.music : slMusic();
    function snd() { return typeof opts.sound === 'function' ? !!opts.sound() : opts.sound !== false; }
    function sfx(n, arg) { if (!snd()) return; var f = (opts.sfx && opts.sfx[n]) || SLSFX[n]; if (f) try { f(arg); } catch (e) {} }
    function buzz(ms) { try { if (snd() && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
    function fit() {
      var r = mount.getBoundingClientRect(), w = r.width || 320, h = r.height || 560, H = slClamp(Math.round(SLW * h / w), 440, 760), k = 2;
      var cw = Math.min(w, h * SLW / H); c.width = SLW * k; c.height = H * k; c.style.width = Math.floor(cw) + 'px'; c.style.height = Math.floor(cw * H / SLW) + 'px';
      V.H = H; V.k = k; V.HZ = Math.round(H * 0.3); V.HY = Math.round(H * 0.8); V.scene = slScene(day, tod, V.HZ);
    }
    c.style.cssText = 'display:block;margin:0 auto;touch-action:none;image-rendering:pixelated;background:#181425'; c.id = 'slalom'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Слалом по пруду');
    mount.innerHTML = ''; mount.appendChild(c); fit();
    /* палец: ведёт героя (сдвиг пальца двигает героя). Прыжок даёт только короткий тап: палец сдвинулся меньше SLTAPPX точек экрана
       и отпущен быстрее SLTAPMS. Прыжок начинается на отпускании: пока палец на экране, ещё не ясно, тап это или начало ведения.
       Палец пошёл в сторону: это управление, прыжка нет, даже если отпустить быстро. Долгое касание на месте тоже не прыжок.
       Второй палец, пока первый лежит на экране: прыжок сразу, в момент касания (первый ведёт, второй прыгает).
       Тап-тап в прыжке: маленький трюк, в полёте с трамплина большой, см. slJump. Тап перед самым приземлением запоминается там же (jbuf) */
    var ptr = {}, lead = null, SLTAPPX = 12, SLTAPMS = 250; V.taps = 0; V.drags = 0;
    function down(e) { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {}
      if (V.ph === 'rule') { V.ph = 'go'; V.goT = 1.1; sfx('start'); return; }
      if (a.ph === 'end') return; // итог закрывается по click (ниже): иначе нажатие провалится в экран под холстом
      var p = ptr[e.pointerId] = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), drag: 0, used: 0 };
      if (lead == null) lead = e.pointerId; else { p.used = 1; jump(); } }
    function move(e) { var p = ptr[e.pointerId]; if (!p) return; var r = c.getBoundingClientRect(), dx = (e.clientX - p.x) / r.width * SLW; p.x = e.clientX; p.y = e.clientY;
      if (!p.drag && Math.max(Math.abs(p.x - p.x0), Math.abs(p.y - p.y0)) >= SLTAPPX) { p.drag = 1; V.drags++; }
      if (e.pointerId === lead && a.ph === 'play') a.tx = slClamp(slClamp(a.tx, -1.1, 1.1) + dx / SLRW * 1.25, -1.1, 1.1); }
    function up(e) { var p = ptr[e.pointerId]; if (!p) return; delete ptr[e.pointerId]; if (e.pointerId === lead) { lead = null; for (var k in ptr) { lead = +k; break; } }
      if (e.type === 'pointerup' && !p.drag && !p.used && performance.now() - p.t < SLTAPMS) { V.taps++; jump(); } }
    function jump() { return slJump(a); }
    function key(e) { if (dead) return; var k = e.key; if (V.ph === 'rule' && (k === ' ' || k === 'Enter')) { V.ph = 'go'; V.goT = 1.1; return; } if (a.ph === 'end' && a.endT > 0.9 && (k === ' ' || k === 'Enter')) return done(); if (k === 'ArrowLeft') a.tx = slClamp(a.tx, -1.1, 1.1) - 0.3; else if (k === 'ArrowRight') a.tx = slClamp(a.tx, -1.1, 1.1) + 0.3; else if (k === ' ' || k === 'ArrowUp') { e.preventDefault(); jump(); } }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('click', function () { if (a.ph === 'end' && a.endT > 0.9) done(); }); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key); window.addEventListener('resize', fit);
    function done() { if (sent) return; sent = true; var r = slResult(a, V.rec); r.tricksSeen = V.seen.length; r.tricksAll = SLALLTR.length; r.tricksNew = V.newTr; stop(); if (opts.onDone) opts.onDone(r); }
    function stop() { if (yardPud && a.t > 0) { yardPud = false; slYardPuddleOff(); } dead = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key); window.removeEventListener('resize', fit); if (music && music.stop) try { music.stop(); } catch (e) {} }
    function shake(t, amp) { if (amp >= V.shakeA || V.shake <= 0) { V.shake = V.shake0 = t; V.shakeA = amp; } }
    // ребята на берегу: выбегают и кричат на рекорде, каждые 500 м, на трюке, после погони и за задание
    function cheer(txt) { V.cheers++; V.side.push({ k: 'kids', d: a.dist + 14 + a.v * 0.9, sd: V.cheers % 2 ? -1 : 1, txt: txt, n: V.cheers, side: 1, x: 0, z: 0 }); sfx('cheer'); }
    // трюк показан: если игрок видит его впервые, запомнить (список живёт в localStorage) и сказать об этом
    function saw(q) { if (!q || !q.id || V.seen.indexOf(q.id) >= 0) return; V.seen.push(q.id); V.newTr++; slSeenSave(V.seen); slPop(a, 'НОВЫЙ ТРЮК!', '#fee761'); }
    function events() {
      for (var i = 0; i < a.ev.length; i++) { var e = a.ev[i];
        if (e === 'coin') sfx('coin', a.combo); else if (e === 'land') { sfx('land'); shake(0.12, 2); } else if (e === 'rampland') { sfx('rampland'); shake(0.3, 5); buzz(20); }
        else if (e === 'hit') { sfx('hit'); buzz(40); shake(0.3, 4); } else if (e === 'minitrick') { sfx('minitrick'); saw(a.trQ); }
        else if (e === 'trick') { var q = a.trQ || {}; sfx('trick'); saw(q); if (q.rare) { sfx('rec'); buzz(30); cheer(q.id === 'fish' ? 'ВОТ ЭТО РЫБКА!' : 'ШАПКУ ПОЙМАЛ!'); cheer('ПОКАЖИ ЕЩЁ РАЗ!'); } else cheer(['ВОТ ЭТО ДА!', 'КРАСАВА!', 'ЕЩЁ!'][a.st.tricks % 3]); }
        else if (e === 'escape') { sfx('escape'); cheer('НЕ ДОГНАЛИ!'); } else if (e === 'task') { sfx('task'); cheer('МОЛОДЕЦ!'); } else if (e === 'mile') cheer(a.miles * 500 + V.tr(' М') + '!');
        else if (e === 'end') { if (yardPud) { yardPud = false; slYardPuddleOff(); } var r = slResult(a, V.rec); sfx(r.rec ? 'rec' : 'end'); } else sfx(e); }
      a.ev.length = 0; for (i = a.fx.length - 1; i >= 0; i--) { a.fx[i].t -= V.dt; if (a.fx[i].t <= 0) a.fx.splice(i, 1); }
      if (V.rec > 0 && !V.recSaid && a.dist > V.rec) { V.recSaid = 1; sfx('rec'); cheer('РЕКОРД!'); }
    }
    function tick(dt) {
      V.dt = dt; V.T += dt; if (V.ph === 'go') { V.goT -= dt; if (V.goT <= 0) { V.ph = 'play'; a.ph = 'play'; slRuns(1); } } if (opts.bot && a.ph === 'play') slBot(a, SLBOTS[opts.bot] || SLBOTS.avg, V.botR || (V.botR = slRng(5))); slStep(a, dt); events();
      // след коньков, наклон и тряска камеры, место погони, музыка
      var tl = V.trail, lt = tl[tl.length - 1]; if (a.ph === 'play' && (!lt || a.dist - lt[0] > 0.12)) tl.push([a.dist, a.x, a.jt < 0 && a.fall <= 0 ? 1 : 0]); while (tl.length && tl[0][0] < a.dist - 4.5) tl.shift();
      var want = -slClamp(a.vx * 0.007 + (slHead(a, a.dist + 25) - slHead(a, a.dist)) * 0.5, -0.028, 0.028) * (a.fall > 0 || a.ph !== 'play' ? 0.3 : 1); V.tilt += (want - V.tilt) * Math.min(1, dt * 6);
      if (V.shake > 0) V.shake -= dt; V.chx += (a.x + (a.x > 0 ? -0.42 : 0.42) - V.chx) * Math.min(1, dt * 3);
      if (music) try { music.tick(a.v / SLV0, snd() && a.ph === 'play', dt); } catch (e) {}
    }
    function loop(t) { if (dead || !c.isConnected) { stop(); return; } var dt = Math.min(0.033, (t - last) / 1000); last = t; if (dt > 0) tick(dt); slPaint(V); raf = requestAnimationFrame(loop); }
    last = performance.now(); slPaint(V); raf = requestAnimationFrame(loop);
    return { stop: stop, state: function () { return a; }, view: V, jump: jump, music: music, tick: function (dt, quiet) { tick(dt); if (!quiet) slPaint(V); }, paint: function () { slPaint(V); }, finish: done };
  }
  var SLALOM = { run: slalomRun, sim: slSim, step: slStep, make: slNew, jump: slJump, bot: slBot, bots: SLBOTS, result: slResult, speed: slSpeed, gap: slGap, tod: slTod, todFor: slTodFor, fixed: SLFIX, days: SLDAYS, tods: SLTODS, kinds: SLK, tasks: SLTASKS, taskVal: slTaskVal,
    tricks: SLTRICKS, minis: SLMINIS, seen: slSeen, runs: slRuns, forget: slForget, hints: SLHINTS, geo: slGeo, head: slHead, sprites: slSprites, mult: slMult, power: slPower, ghostPack: slGhostPack, ghostUnpack: slGhostUnpack, ghostAt: slGhostAt, avg: SLAVG, t1: SLT1, wx: SLWX, wxT: SLWXT, wxDay: SLWXDAY, today: slToday, puddles: slPuddles, dogName: slDogName, en: slEn, enDict: SLEN };
  if (typeof window !== 'undefined') window.__slalom = SLALOM;
  if (typeof module !== 'undefined' && module.exports) module.exports = SLALOM;
