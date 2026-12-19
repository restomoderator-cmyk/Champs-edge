/* ---------- Квиз Деда: мини-игра для двора и Матча дня ----------
   Самостоятельный модуль: от игры ему ничего не нужно, кроме шрифтов страницы и (по желанию) рисунка Деда.
   Подключение одной строкой:
     CEQuiz.start({ mode: 'day' | 'yard', questions: данные из minigames/quiz-questions*.json, mount: элемент, lang: 'ru' | 'en' })
       .then(function (r) { r.score, r.correct, r.bestStreak, r.super ... });
   «день»: 10 вопросов по дате, набор и порядок ответов одинаковые у всех. «двор»: блок из 10 невиденных вопросов.
   Банк может лежать в нескольких файлах: questions принимает один файл, список вопросов или список файлов (см. CEQuiz.merge).
   Виды вопросов (поле type): text (4 ответа), silhouette, truefalse («Правда или байка?», 2 кнопки), order («Что было раньше?», 2 события),
   number («Угадай число», 4 числа). Необязательные поля: source2 (второй источник), region ('all' или 'en': только в английской версии),
   story (номер нашего ролика из STORY_LINKS: после ответа появляется кнопка на канал, она за родительским замком).
   В конце блока суперигра: ставка 25/50/100% очков на один трудный вопрос. Ведёт Дед, в зале ребята двора.
   Числа очков и времени собраны в CFG ниже: их решает владелец, здесь стоят рабочие значения. */
(function (root) {
  'use strict';
  var CFG = {
    perBlock: 10,            // вопросов в блоке
    time: { day: 10, yard: 10 }, // секунд на ответ; 0 = без таймера (тогда нет и бонуса за скорость)
    base: { 1: 100, 2: 150, 3: 200 }, // очки за верный ответ по сложности
    speedMax: 50,            // бонус за скорость: полный, если ответил за speedFull секунд, дальше тает до нуля к концу времени
    speedFull: 2,
    streakAt: 3,             // с какого верного подряд включается множитель
    streakMul: 1.5,
    hints: 1,                // подсказок Деда на блок
    hintMul: 0.5,            // вопрос с подсказкой стоит вдвое меньше
    silPos: 4,               // место силуэта в блоке дня (с нуля): пятый вопрос
    yardSportsMax: 3,        // не больше стольких вопросов про другие виды спорта в блоке двора
    holdDaysBig: 30,         // сколько дней вопрос Матча дня не попадает во двор, когда запас большой
    holdBigFrom: 1000,       // «большой запас» начинается с такого числа вопросов; до него двор не берёт только сегодняшний набор
    superPct: [25, 50, 100], // суперигра: какую долю очков можно поставить
    superDiff: 3,            // суперигра берёт вопрос этой сложности (только text и number: там нельзя угадать из двух)
    talkMs: 1300,            // сколько Дед держит свою реплику, прежде чем сказать факт
    storeKey: 'ce-quiz-1'
  };
  /* Ссылки на наши ролики. Ключ: значение поля story в вопросе. Пока ролик не выложен, строка пустая: кнопки «Хочешь услышать байку целиком?» нет.
     Адрес обязан начинаться с https://. Открывается только после родительского замка. */
  var STORY_LINKS = {
    fedorov: { ru: '', en: '' },   // серия 1: Фёдоров в защите, «Характер важнее роли»
    ovechkin: { ru: '', en: '' },  // серия 2: Овечкин, «Чуть лучше, чем вчера»
    roy: { ru: '', en: '' },       // серия 3: Патрик Руа, «Ошибся, забыл, играй дальше»
    ayres: { ru: '', en: '' },     // серия 4: Дэвид Эйрс, «Запасной не значит выходной»
    // байки из docs/serial/neveroyatnye-istorii.md
    piestany: { ru: '', en: '' },  // Пьештяны, 1987: драку остановили, выключив свет
    shore: { ru: '', en: '' },     // Эдди Шор ехал на матч сквозь метель
    dawson: { ru: '', en: '' },    // золотоискатели из Доусон-Сити и Кубок Стэнли
    patrick: { ru: '', en: '' },   // тренер Лестер Патрик сам встал в ворота
    mosienko: { ru: '', en: '' },  // три гола за 21 секунду
    sittler: { ru: '', en: '' },   // десять очков за один матч
    hoffman: { ru: '', en: '' },   // лучший защитник лиги оказался девочкой
    kopat: { ru: '', en: '' },     // бросок с центра площадки
    denmark: { ru: '', en: '' },   // Канада и Дания: 47:0 и ответ через 76 лет
    lemieux: { ru: '', en: '' },   // пять голов пятью способами
    scott: { ru: '', en: '' },     // Джон Скотт на Матче звёзд
    storhamar: { ru: '', en: '' }  // самый длинный матч
  };


  /* ---------- случайность по зерну: набор дня обязан быть одинаковым у всех ---------- */
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dayKey(d) { if (typeof d === 'number' && d > 19000000 && d < 99999999) return d; d = d ? new Date(d) : new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function dayIdx(k) { return Math.round(Date.UTC(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100) / 864e5); }
  function keyOfIdx(n) { var d = new Date(n * 864e5); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
  // банк: один файл { questions: [...] }, просто список вопросов или список файлов. Повтор номера не берётся: остаётся первый
  function list(data) {
    var src = [], seen = {}, out = [];
    (function add(d) { if (!d) return; if (Array.isArray(d)) { if (d.length && d[0] && d[0].questions) d.forEach(add); else src = src.concat(d); } else if (d.questions) src = src.concat(d.questions); })(data);
    src.forEach(function (q) { if (q && q.id && !seen[q.id]) { seen[q.id] = 1; out.push(q); } });
    return out.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
  }
  function merge() { var a = arguments.length === 1 ? arguments[0] : [].slice.call(arguments); return { questions: list(a) }; }
  function kind(q) { return q.type || 'text'; }
  function isSil(q) { return q.type === 'silhouette'; }
  var KINDS = ['truefalse', 'order', 'number']; // новые виды: двор старается дать по одному каждого в блок
  // region: вопросы 'en' (американский футбол, бейсбол) есть только в английской версии; в Матч дня не идут: день один на всех
  function common(q) { return !q.region || q.region === 'all'; }
  function forLang(lang) { return function (q) { return common(q) || q.region === lang; }; }
  function count(data, lang) { return list(data).filter(forLang(lang === 'en' ? 'en' : 'ru')).length; }

  /* ---------- набор дня ----------
     Запас делится на циклы: в цикле каждый вопрос выпадает один раз. В каждом дне один силуэт (пятым) и девять обычных,
     темы и сложность раздаются по дням поровну. От игрока набор не зависит: только от даты и файла вопросов. */
  function pickDay(data, date) {
    var all = list(data).filter(common), key = dayKey(date), n = dayIdx(key), per = CFG.perBlock;
    var sil = all.filter(isSil), rest = all.filter(function (q) { return !isSil(q); });
    var useSil = sil.length > 0, need = useSil ? per - 1 : per;
    var C = Math.max(1, Math.floor(rest.length / need)); if (useSil) C = Math.max(1, Math.min(C, sil.length));
    var cyc = Math.floor(n / C), pos = ((n % C) + C) % C, rnd = rng(hash('day:' + cyc + ':' + all.length));
    var s2 = shuffle(sil, rnd), r2 = shuffle(rest, rnd), ord = {};
    r2.forEach(function (q, i) { ord[q.id] = i; });
    r2.sort(function (a, b) { return a.topic < b.topic ? -1 : a.topic > b.topic ? 1 : (a.diff - b.diff) || (ord[a.id] - ord[b.id]); });
    var mine = r2.filter(function (q, i) { return i % C === pos; }).slice(0, need), r3 = rng(hash('ord:' + key)), o2 = {};
    shuffle(mine, r3).forEach(function (q, i) { o2[q.id] = i; });
    mine.sort(function (a, b) { return (a.diff - b.diff) || (o2[a.id] - o2[b.id]); });
    if (useSil) mine.splice(Math.min(CFG.silPos, mine.length), 0, s2[pos % s2.length]);
    return mine;
  }
  // вопросы, которые двор пока не берёт: наборы Матча дня за последние дни
  function heldIds(data, date) {
    var all = list(data), k = dayIdx(dayKey(date)), days = all.length >= CFG.holdBigFrom ? CFG.holdDaysBig : 1, h = {}, i;
    for (i = 0; i < days; i++) pickDay(all, keyOfIdx(k - i)).forEach(function (q) { h[q.id] = 1; });
    return h;
  }
  /* ---------- блок двора: сначала невиденные; запас кончился, память сбрасывается и круг начинается заново ---------- */
  function pickYard(data, seen, held, rnd, lang) {
    var all = list(data).filter(forLang(lang === 'en' ? 'en' : 'ru')), per = CFG.perBlock; seen = seen || {}; held = held || {}; rnd = rnd || Math.random;
    var pool = all.filter(function (q) { return !held[q.id]; }); if (pool.length < per) pool = all;
    var out = [], used = {}, reset = false;
    function take(src) {
      src = shuffle(src.filter(function (q) { return !used[q.id]; }), rnd);
      var s = src.filter(isSil), sp = out.filter(function (q) { return q.topic === 'sports'; }).length, later = [];
      if (s.length && !out.some(isSil)) { out.push(s[0]); used[s[0].id] = 1; }
      KINDS.forEach(function (kd) {
        if (out.length >= per || out.some(function (q) { return kind(q) === kd; })) return;
        var c = src.filter(function (q) { return kind(q) === kd && !used[q.id] && (q.topic !== 'sports' || sp < CFG.yardSportsMax); })[0];
        if (c) { if (c.topic === 'sports') sp++; out.push(c); used[c.id] = 1; }
      });
      src.forEach(function (q) {
        if (out.length >= per || used[q.id] || isSil(q)) return;
        if (q.topic === 'sports' && sp >= CFG.yardSportsMax) { later.push(q); return; }
        if (q.topic === 'sports') sp++; out.push(q); used[q.id] = 1;
      });
      later.concat(s).forEach(function (q) { if (out.length < per && !used[q.id]) { out.push(q); used[q.id] = 1; } });
    }
    take(pool.filter(function (q) { return !seen[q.id]; }));
    if (out.length < per) { reset = true; take(pool); }
    // порядок: от лёгких к трудным, силуэт в середине
    var sl = out.filter(isSil), body = shuffle(out.filter(function (q) { return !isSil(q); }), rnd).sort(function (a, b) { return a.diff - b.diff; });
    sl.forEach(function (q, i) { body.splice(Math.min(CFG.silPos + i, body.length), 0, q); });
    return { list: body.slice(0, per), reset: reset };
  }

  /* ---------- очки ---------- */
  // q: вопрос; sec: за сколько секунд ответил; limit: время на вопрос (0 = без таймера); streak: верных подряд, считая этот; hint: брал ли подсказку
  function points(q, sec, limit, streak, hint) {
    var p = CFG.base[q.diff] || CFG.base[1];
    if (limit > 0) p += Math.round(CFG.speedMax * Math.max(0, Math.min(1, (limit - sec) / Math.max(0.001, limit - CFG.speedFull))));
    if (streak >= CFG.streakAt) p *= CFG.streakMul;
    if (hint) p *= CFG.hintMul;
    return Math.round(p);
  }
  function maxScore(qs, limit) { return qs.reduce(function (s, q, i) { return s + points(q, 0, limit, i + 1, false); }, 0); }

  /* ---------- память ---------- */
  var mem = {};
  function store(custom) {
    var ls = custom; if (!ls) { try { ls = root.localStorage; ls.getItem(CFG.storeKey); } catch (e) { ls = null; } }
    return {
      get: function () { var v; try { v = ls ? ls.getItem(CFG.storeKey) : mem[CFG.storeKey]; } catch (e) { v = mem[CFG.storeKey]; } try { v = JSON.parse(v || '{}'); } catch (e2) { v = {}; } v.seen = v.seen || {}; v.day = v.day || {}; v.log = v.log || []; return v; },
      set: function (v) { var s = JSON.stringify(v); mem[CFG.storeKey] = s; try { if (ls) ls.setItem(CFG.storeKey, s); } catch (e) {} }
    };
  }
  function resetSeen(custom) { var st = store(custom), v = st.get(); v.seen = {}; st.set(v); }
  function seenCount(custom) { return Object.keys(store(custom).get().seen).length; }

  /* ---------- тексты экрана ---------- */
  var MON = { ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  function dayName(k, lang) { var d = k % 100, m = Math.floor(k / 100) % 100 - 1; return lang === 'en' ? MON.en[m] + ' ' + d : d + ' ' + MON.ru[m]; }
  var T = {
    ru: { day: 'МАТЧ ДНЯ', yard: 'ДВОР', score: 'ОЧКИ', hint: 'ПОДСКАЗКА ДЕДА', hintNote: 'уберу два неверных, очков вдвое меньше', hintUsed: 'ПОДСКАЗКА ПОТРАЧЕНА', next: 'ДАЛЬШЕ', finish: 'К ИТОГУ', done: 'ГОТОВО',
      hintTwo: 'ТУТ ВСЕГО ДВА ОТВЕТА', hintTwoNote: 'подсказка останется на потом',
      topic: { history: 'ИСТОРИЯ И ЛЕГЕНДЫ', rules: 'ПРАВИЛА И ТАКТИКА', mind: 'ГОЛОВА', story: 'СЕЗОН', sports: 'ДРУГОЙ СПОРТ' },
      sport: { football: 'ФУТБОЛ', basketball: 'БАСКЕТБОЛ', tennis: 'ТЕННИС', volleyball: 'ВОЛЕЙБОЛ', athletics: 'ЛЁГКАЯ АТЛЕТИКА', swimming: 'ПЛАВАНИЕ', f1: 'ФОРМУЛА 1', formula1: 'ФОРМУЛА 1', boxing: 'БОКС', mma: 'ММА', amfootball: 'АМЕРИКАНСКИЙ ФУТБОЛ', american_football: 'АМЕРИКАНСКИЙ ФУТБОЛ', baseball: 'БЕЙСБОЛ' },
      kind: { truefalse: 'ПРАВДА ИЛИ БАЙКА', order: 'ЧТО РАНЬШЕ', number: 'УГАДАЙ ЧИСЛО' }, tfHead: 'ПРАВДА ИЛИ БАЙКА?', or: 'ИЛИ', quote: ['«', '»'],
      sil: 'СИЛУЭТ', timeout: 'Время вышло.', yes: 'Верно.', no: 'Мимо.', streak: 'СЕРИЯ', half: 'ПОДСКАЗКА', report: 'Ошибка в вопросе', reported: 'Записал. Проверим.',
      think: ['Думай. Табло подождёт.', 'Не спеши. Но и не спи.', 'Смотри на вопрос, а не на часы.', 'Голова холодная? Тогда отвечай.', 'Этот ты знаешь.', 'Спокойно. Выдох и ответ.'],
      ask: { truefalse: ['Правда или я сочиняю?', 'Байки я люблю. Но эта чья?', 'Верить мне или нет? Решай.'], order: ['Что было раньше? Вспоминай.', 'Листай календарь в голове.'], number: ['Число точное. Прикинь и бей.', 'Цифры любят холодную голову.'],
        hard: ['Внимание. Этот с подвохом.', 'Трудный. Свет не зря мигает.', 'Такой и я не сразу взял.'], sup: ['Главный вопрос. Дыши ровно.', 'Зал затих. Твой бросок.'] },
      say: { ok: ['Вот это бросок!', 'В девятку.', 'Так и запишем: знает.', 'Голова варит.', 'Чисто. Как новый лёд.', 'Я бы и сам так ответил.'],
        back: ['Вот! Вернулся в игру.', 'Ошибся, забыл, сыграл дальше. Так.', 'Другое дело.'],
        streak: ['{n} подряд! Зал, хлопаем!', '{n} подряд. Не остывай.', 'Серия {n}! Идёшь как по свежему льду.'],
        streak5: ['{n} подряд. Снимаю шапку.', '{n} подряд! Я сам хлопаю.', 'Серия {n}. Табло дымится.'],
        bad: ['Мимо. Зато теперь знаешь.', 'Бывает. Штанга тоже звенит красиво.', 'Ошибся, забыл, играй дальше.', 'Не беда. Я тоже путал. Лет в семь.', 'Ничего. Следующий твой.', 'Промах не поражение. Слушай.'],
        lost: ['Серия кончилась. Начнём новую.', 'Сбился. Бывает и у чемпионов.'],
        time: ['Сирена! Думал дольше, чем я шнурую.', 'Время. В другой раз бросай раньше.', 'Заслушался часов? Бывает.'],
        supWin: ['Вот это ставка! Зал стоит!', 'Рискнул и взял. Уважаю.'], supLose: ['Сгорела. Зато смело.', 'Риск есть риск. Голову выше.'] },
      kids: { sht: 'ШТАНГА', val: 'ВАЛЕНОК', push: 'ПУШКА', rik: 'РИКОШЕТ', yula: 'ЮЛА' },
      cheer: { ok: [['yula', 'Ура!'], ['push', 'Ба-бах!'], ['rik', 'Точно в угол!'], ['val', 'Надёжно.'], ['sht', 'Ну, неплохо.']], bad: [['val', 'Бывает.'], ['yula', 'Дальше возьмёшь!'], ['rik', 'Ещё отскочит.'], ['push', 'Заряжай снова!'], ['sht', 'Я тоже не знал.']],
        hard: [['rik', 'Ого, трудный!'], ['yula', 'Тихо все!'], ['sht', 'Этот не возьмёт.']], streak: [['yula', 'Ещё! Ещё!'], ['push', 'Серия! Ба-бах!'], ['sht', 'Так. Серьёзно.']] },
      story: 'Хочешь услышать байку целиком?', gate: { title: 'ТОЛЬКО ДЛЯ ВЗРОСЛЫХ', text: 'Кнопка ведёт на наш канал с роликами. Попроси взрослого решить пример.', bad: 'Неверно. Позови взрослого.', cancel: 'НАЗАД', del: 'стереть' },
      sup: 'СУПЕРИГРА', supText: 'Один очень трудный вопрос. Ответишь: ставка удвоится. Ошибёшься: ставка сгорит.', supAsk: 'Рискнёшь? Ставь, сколько не жалко.', supSkip: 'ПРОПУСТИТЬ', supSkipNote: 'очки останутся как есть', stake: 'СТАВКА', supNoHint: 'В СУПЕРИГРЕ БЕЗ ПОДСКАЗОК',
      supWin: 'Ставка сыграла', supLose: 'Ставка сгорела', skipped: 'пропущена', block: 'блок',
      hinted: 'Два лишних убрал. Дальше сам.', result: 'ИТОГ БЛОКА', resultDay: 'ИТОГ ДНЯ', right: 'ВЕРНЫХ', best: 'ЛУЧШАЯ СЕРИЯ', of: 'из', max: 'из возможных',
      end: ['Ничего. Ошибка тоже урок. Я записал.', 'Есть над чем работать. Приходи ещё.', 'Крепко. Завтра добавим.', 'Табло не врёт. Голова работает.'], close: 'Выйти', q: 'ВОПРОС', pts: 'очк.', counted: 'В зачёт идёт первая попытка дня.' },
    en: { day: 'DAILY GAME', yard: 'BACKYARD', score: 'SCORE', hint: 'GRAMPS\' HINT', hintNote: 'I drop two wrong ones, half the points', hintUsed: 'HINT USED', next: 'NEXT', finish: 'RESULTS', done: 'DONE',
      hintTwo: 'ONLY TWO ANSWERS HERE', hintTwoNote: 'the hint stays for later',
      topic: { history: 'HISTORY & LEGENDS', rules: 'RULES & TACTICS', mind: 'HEAD', story: 'EDGE SEASON', sports: 'OTHER SPORTS' },
      sport: { football: 'SOCCER', basketball: 'BASKETBALL', tennis: 'TENNIS', volleyball: 'VOLLEYBALL', athletics: 'TRACK & FIELD', swimming: 'SWIMMING', f1: 'FORMULA 1', formula1: 'FORMULA 1', boxing: 'BOXING', mma: 'MMA', amfootball: 'FOOTBALL', american_football: 'FOOTBALL', baseball: 'BASEBALL' },
      kind: { truefalse: 'TRUE OR TALL TALE', order: 'WHICH CAME FIRST', number: 'GUESS THE NUMBER' }, tfHead: 'TRUE OR TALL TALE?', or: 'OR', quote: ['"', '"'],
      sil: 'SILHOUETTE', timeout: 'Time is up.', yes: 'Correct.', no: 'Missed.', streak: 'STREAK', half: 'HINT', report: 'Report a mistake', reported: 'Noted. We will check.',
      think: ['Think. The board can wait.', 'No rush. But no napping.', 'Watch the question, not the clock.', 'Head cool? Then answer.', 'You know this one.', 'Easy. Breathe out and answer.'],
      ask: { truefalse: ['True, or am I making it up?', 'I love a tall tale. Is this one?', 'Believe me or not? Your call.'], order: ['Which came first? Think back.', 'Flip the calendar in your head.'], number: ['An exact number. Size it up.', 'Numbers like a cool head.'],
        hard: ['Heads up. This one is tricky.', 'A hard one. See the lights?', 'Took me a while too.'], sup: ['The big one. Breathe easy.', 'The room is quiet. Your shot.'] },
      say: { ok: ['What a shot!', 'Top corner.', 'Writing it down: knows it.', 'That head works.', 'Clean. Like fresh ice.', 'I would say the same.'],
        back: ['There! Back in the game.', 'Missed, forgot, played on. Good.', 'That is more like it.'],
        streak: ['{n} in a row! Clap, everyone!', '{n} in a row. Stay hot.', 'Streak of {n}! Like fresh ice.'],
        streak5: ['{n} in a row. Hat off.', '{n} in a row! I am clapping too.', 'Streak of {n}. The board is smoking.'],
        bad: ['Missed. But now you know.', 'It happens. Posts ring nicely too.', 'Missed, forget it, play on.', 'No worries. I mixed it up too. At seven.', 'It is fine. Next one is yours.', 'A miss is not a loss. Listen.'],
        lost: ['Streak is over. Start a new one.', 'Slipped. Champions do too.'],
        time: ['Buzzer! Slower than me tying skates.', 'Time. Shoot sooner next time.', 'Listening to the clock? It happens.'],
        supWin: ['What a bet! The room is up!', 'Took the risk and won. Respect.'], supLose: ['Gone. But that was brave.', 'Risk is risk. Chin up.'] },
      kids: { sht: 'POST', val: 'FELT BOOT', push: 'CANNON', rik: 'RICOCHET', yula: 'WHIRL' },
      cheer: { ok: [['yula', 'Yay!'], ['push', 'Ka-boom!'], ['rik', 'Top corner!'], ['val', 'Solid.'], ['sht', 'Not bad.']], bad: [['val', 'It happens.'], ['yula', 'Get the next!'], ['rik', 'It bounces back.'], ['push', 'Load up again!'], ['sht', 'I did not know.']],
        hard: [['rik', 'Whoa, a hard one!'], ['yula', 'Quiet, all!'], ['sht', 'No way he gets it.']], streak: [['yula', 'More! More!'], ['push', 'Streak! Boom!'], ['sht', 'Okay. Serious.']] },
      story: 'Want to hear the whole story?', gate: { title: 'GROWN-UPS ONLY', text: 'This button opens our video channel. Ask a grown-up to solve this.', bad: 'Not quite. Ask a grown-up.', cancel: 'BACK', del: 'delete' },
      sup: 'SUPER GAME', supText: 'One very hard question. Get it right: your bet doubles. Miss: the bet is gone.', supAsk: 'Feeling brave? Bet what you can spare.', supSkip: 'SKIP', supSkipNote: 'your score stays as it is', stake: 'BET', supNoHint: 'NO HINTS IN THE SUPER GAME',
      supWin: 'The bet paid off', supLose: 'The bet is gone', skipped: 'skipped', block: 'block',
      hinted: 'Two are gone. The rest is on you.', result: 'BLOCK RESULTS', resultDay: 'DAILY RESULTS', right: 'CORRECT', best: 'BEST STREAK', of: 'of', max: 'of a possible',
      end: ['It\'s fine. A mistake is a lesson too. I wrote it down.', 'Work to do. Come back.', 'Solid. We add more tomorrow.', 'The board does not lie. That head works.'], close: 'Quit', q: 'QUESTION', pts: 'pts', counted: 'Only your first try of the day counts.' }
  };

  /* ---------- вид ---------- */
  var CSS = '.cq{--cq-ink:#181425;--cq-navy:#262b44;--cq-slate:#3a4466;--cq-steel:#5a6988;--cq-mist:#c0cbdc;--cq-red:#e43b44;--cq-gold:#feae34;--cq-yellow:#fee761;--cq-green:#63c74d;--cq-cyan:#2ce8f5;' +
    '--cq-head:var(--head,"Press Start 2P","Courier New",monospace);--cq-body:var(--body,"Handjet","Arial Narrow","Segoe UI",sans-serif);' +
    'box-sizing:border-box;height:100%;width:100%;max-width:480px;margin:0 auto;display:flex;flex-direction:column;gap:8px;padding:8px max(12px,env(safe-area-inset-right,0px)) max(10px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));background:var(--cq-ink);color:var(--cq-mist);font-family:var(--cq-body);font-size:22px;line-height:1.1;overflow:hidden;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}' +
    '.cq *{box-sizing:border-box}.cq button{font:inherit;color:inherit;cursor:pointer;border-radius:0;margin:0}.cq p{margin:0}' +
    '.cq-top{display:flex;align-items:center;gap:8px;flex:0 0 auto}.cq-tag{font-family:var(--cq-head);font-size:9px;line-height:1.5;background:var(--cq-red);color:#fff;padding:6px 7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}' +
    '.cq-score{font-family:var(--cq-head);font-size:11px;color:var(--cq-yellow);margin-left:auto;white-space:nowrap}.cq-x{background:var(--cq-ink);border:3px solid var(--cq-steel);color:var(--cq-mist);min-width:44px;min-height:44px;font-family:system-ui,sans-serif;font-size:18px;padding:0}' +
    '.cq-dots{display:flex;gap:4px;flex:0 0 auto}.cq-dots i{flex:1 1 0;height:8px;background:var(--cq-slate)}.cq-dots i.ok{background:var(--cq-green)}.cq-dots i.bad{background:var(--cq-red)}.cq-dots i.now{background:var(--cq-yellow)}' +
    /* табло */
    '.cq-board{flex:1 1 0;min-height:112px;background:#0e0c18;border:4px solid var(--cq-slate);box-shadow:inset 0 0 0 3px #0e0c18,inset 0 0 0 5px var(--cq-gold);padding:14px 14px 12px;display:flex;flex-direction:column;gap:8px;overflow:hidden}' +
    '.cq-meta{display:flex;justify-content:space-between;gap:8px;font-family:var(--cq-head);font-size:8px;line-height:1.5;color:var(--cq-cyan)}.cq-meta b{font-weight:400;color:var(--cq-gold);white-space:nowrap}' +
    '.cq .cq-q{margin:auto 0;color:#fff;font-size:27px;line-height:1.08;text-wrap:balance;text-align:center}.cq .cq-q.big{font-size:33px}' +
    '.cq-sil{margin:auto 0;display:flex;gap:12px;align-items:center}.cq-sil canvas{width:96px;height:108px;flex:0 0 auto;background:linear-gradient(#35507a,#9fd0e6 82%,#eaf6ff 82%);border:3px solid var(--cq-steel);image-rendering:pixelated}' +
    '.cq-sil div{display:flex;flex-direction:column;gap:8px;min-width:0}.cq-sil h3{margin:0;font-family:var(--cq-head);font-size:10px;line-height:1.5;font-weight:400;color:var(--cq-yellow)}.cq-sil p{color:#fff;font-size:24px;line-height:1.05;padding-left:10px;border-left:4px solid var(--cq-cyan)}' +
    /* студия в раздевалке: шкафчики, Дед за пультом, его реплика */
    '.cq-host{flex:0 0 auto;min-height:128px;position:relative;display:flex;align-items:stretch;gap:12px;padding:0;background:repeating-linear-gradient(90deg,#2b3150 0 42px,#1d2138 42px 46px);border-bottom:4px solid var(--cq-slate)}' +
    '.cq-host:before{content:"";position:absolute;left:0;right:0;top:14px;height:4px;background:repeating-linear-gradient(90deg,#1d2138 0 12px,transparent 12px 20px,#1d2138 20px 32px,transparent 32px 46px);opacity:.9}' +
    '.cq-ded{position:relative;flex:0 0 104px;overflow:hidden}.cq-ded img,.cq-ded canvas{position:absolute;left:12px;top:10px;width:80px;height:168px;image-rendering:pixelated}' +
    '.cq-desk{position:absolute;left:0;width:104px;bottom:0;height:36px;background:var(--cq-navy);border-top:4px solid var(--cq-gold);box-shadow:inset 0 -6px 0 #1d2138;display:flex;align-items:center;justify-content:center;gap:6px}' +
    '.cq-desk i{width:8px;height:8px;background:var(--cq-red)}.cq-desk i:nth-child(2){background:var(--cq-yellow)}.cq-desk i:nth-child(3){background:var(--cq-green)}.cq-desk b{font-family:var(--cq-head);font-size:7px;font-weight:400;color:var(--cq-yellow);margin-left:2px}' +
    '.cq-bub{position:relative;flex:1 1 0;min-width:0;align-self:center;margin:8px 8px 8px 0;background:#fff;color:var(--cq-ink);padding:8px 10px;font-size:21px;line-height:1.05;min-height:52px;display:flex;flex-direction:column;justify-content:center;gap:2px}' +
    '.cq-bub:before{content:"";position:absolute;left:-10px;top:50%;margin-top:-6px;border:6px solid transparent;border-right-color:#fff;border-left-width:4px}' +
    '.cq-bub b{font-family:var(--cq-head);font-size:8px;line-height:1.5;font-weight:400;color:var(--cq-red)}.cq-bub b.ok{color:#2f7d32}' +
    /* время */
    '.cq-time{flex:0 0 auto;display:flex;align-items:center;gap:8px;height:16px}.cq-time span{flex:1 1 0;height:10px;background:var(--cq-slate);position:relative;overflow:hidden}.cq-time i{position:absolute;left:0;top:0;bottom:0;width:100%;background:var(--cq-green)}.cq-time.low i{background:var(--cq-red)}' +
    '.cq-time b{font-family:var(--cq-head);font-size:10px;font-weight:400;color:#fff;min-width:22px;text-align:right}.cq-time.off{visibility:hidden}' +
    /* ответы */
    '.cq-opts{flex:0 0 auto;display:flex;flex-direction:column;gap:8px}' +
    '.cq-opt{display:flex;align-items:center;gap:10px;width:100%;min-height:54px;padding:6px 12px 6px 8px;text-align:left;background:var(--cq-navy);border:3px solid var(--cq-steel);color:#fff;font-size:25px;line-height:1;box-shadow:0 4px 0 #0e0c18}' +
    '.cq-opt em{flex:0 0 auto;font-style:normal;font-family:var(--cq-head);font-size:10px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;background:var(--cq-gold);color:var(--cq-ink)}' +
    '.cq-opt span{flex:1 1 0;min-width:0;overflow-wrap:anywhere}.cq-opt:active{transform:translateY(2px);box-shadow:0 2px 0 #0e0c18}' +
    '.cq-opt.gone{opacity:.28;border-style:dashed;box-shadow:none}.cq-opt.ok{background:#1f5a2a;border-color:var(--cq-green)}.cq-opt.ok em{background:var(--cq-green)}.cq-opt.bad{background:#6b1f2a;border-color:var(--cq-red)}.cq-opt.bad em{background:var(--cq-red);color:#fff}.cq-opt.dim{opacity:.45;box-shadow:none}' +
    '.cq-opt[disabled]{cursor:default}' +
    '.cq-foot{flex:0 0 auto;display:flex;flex-direction:column;gap:4px;height:78px}' +
    '.cq-btn{font-family:var(--cq-head)!important;font-size:11px!important;line-height:1.4;background:var(--cq-gold);color:var(--cq-ink)!important;border:0;padding:12px;min-height:50px;width:100%;box-shadow:inset 0 4px 0 var(--cq-yellow),inset 0 -4px 0 #b86f50,0 4px 0 #0e0c18}' +
    '.cq-btn--ghost{background:var(--cq-ink);color:var(--cq-cyan)!important;box-shadow:inset 0 0 0 3px var(--cq-cyan)}.cq-btn--ghost small{display:block;font-family:var(--cq-body);font-size:18px;line-height:1;color:var(--cq-mist);margin-top:3px}' +
    '.cq-btn[disabled]{background:var(--cq-ink);color:var(--cq-steel)!important;box-shadow:inset 0 0 0 3px var(--cq-slate);cursor:default}' +
    '.cq-link{background:none;border:0;color:var(--cq-steel)!important;font-size:18px;padding:2px;min-height:20px;text-decoration:underline;align-self:center}' +
    /* итог */
    '.cq-res{flex:1 1 0;min-height:0;display:flex;flex-direction:column;gap:12px;justify-content:center}.cq-res h2{margin:0;font-family:var(--cq-head);font-size:14px;line-height:1.5;font-weight:400;color:var(--cq-yellow);text-align:center}' +
    '.cq-big{font-family:var(--cq-head);font-size:38px;color:#fff;text-align:center;line-height:1.2}.cq-big small{display:block;font-family:var(--cq-body);font-size:21px;color:var(--cq-mist);margin-top:4px}' +
    '.cq-rows{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cq-rows div{background:var(--cq-navy);border:3px solid var(--cq-slate);padding:10px 8px;text-align:center}.cq-rows b{display:block;font-family:var(--cq-head);font-size:16px;font-weight:400;color:#fff;margin-bottom:6px}.cq-rows span{font-family:var(--cq-head);font-size:8px;line-height:1.5;color:var(--cq-cyan)}' +
    '.cq-sq{display:flex;gap:5px;justify-content:center}.cq-sq i{width:24px;height:24px;background:var(--cq-red)}.cq-sq i.ok{background:var(--cq-green)}.cq-sq i.h{box-shadow:inset 0 0 0 4px var(--cq-yellow)}' +
    '.cq-note{text-align:center;font-size:19px;color:var(--cq-steel)}' +
    '@media (max-height:700px){.cq{gap:6px;padding-top:6px}.cq-host{min-height:96px}.cq-ded{flex-basis:92px}.cq-desk{width:92px;height:30px}.cq-ded img,.cq-ded canvas{left:6px;top:4px}.cq .cq-q{font-size:22px}.cq .cq-q.big{font-size:26px}.cq-opt{min-height:44px;font-size:22px;padding-top:4px;padding-bottom:4px}.cq-opt em{width:26px;height:26px}' +
    '.cq-board{padding:9px 10px 7px;min-height:96px;gap:4px}.cq-sil{gap:10px}.cq-sil canvas{width:64px;height:72px}.cq-sil div{gap:5px}.cq-sil h3{font-size:8px}.cq-sil p{font-size:20px;padding-left:8px}.cq-bub{font-size:19px;margin:4px 6px 4px 0;padding:6px 8px}.cq-foot{height:64px;gap:2px}.cq-btn{min-height:44px;padding:8px 12px}.cq-btn--ghost small{font-size:16px;margin-top:1px}.cq-link{font-size:16px;min-height:16px;padding:0}}' +
    '@media (max-width:379px){.cq-tag{font-size:8px;padding:6px 5px}.cq-score{font-size:10px}.cq-top{gap:6px}}' +
    '@media (prefers-reduced-motion:no-preference){.cq-desk i{animation:cq-blink 1.2s steps(2) infinite}.cq-desk i:nth-child(2){animation-delay:.4s}.cq-desk i:nth-child(3){animation-delay:.8s}.cq-pop{animation:cq-pop .18s steps(3)}}' +
    '@keyframes cq-blink{50%{opacity:.25}}@keyframes cq-pop{from{transform:translateY(6px);opacity:0}}';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* добавка: виды вопросов, зал со зрителями, суперигра, кнопка байки и родительский замок */
  CSS += '.cq{position:relative}.cq-studio{flex:0 0 auto;display:flex;flex-direction:column}' +
    '.cq-aud{position:relative;height:40px;display:flex;align-items:stretch;background:linear-gradient(#141a30 0 8px,#1d2440 8px 34px,#feae34 34px 36px,#262b44 36px);overflow:hidden}.cq-aud canvas{position:absolute;left:0;top:0;height:40px;image-rendering:pixelated}' +
    '.cq-cheer{position:relative;flex:1 1 0;min-width:0;margin:3px 6px 0 206px;font-size:17px;line-height:1;color:#fff;white-space:nowrap;overflow:hidden;visibility:hidden}.cq-cheer.on{visibility:visible}.cq-cheer b{display:block;font-family:var(--cq-head);font-size:7px;line-height:1.6;font-weight:400;color:var(--cq-cyan)}' +
    '.cq-time.cq-verdict{justify-content:center;font-family:var(--cq-head);font-size:8px;line-height:16px;color:var(--cq-red);white-space:nowrap;overflow:hidden}.cq-time.cq-verdict.ok{color:var(--cq-green)}' +
    '.cq-dots i.sup{flex:0 0 14px;background:var(--cq-gold);opacity:.4}.cq-dots i.sup.now,.cq-dots i.sup.ok,.cq-dots i.sup.bad{opacity:1}.cq-dots i.sup.now{background:var(--cq-yellow)}.cq-dots i.sup.ok{background:var(--cq-green)}.cq-dots i.sup.bad{background:var(--cq-red)}' +
    '.cq .cq-kind{font-family:var(--cq-head);font-size:10px;line-height:1.5;color:var(--cq-yellow);text-align:center}' +
    /* правда или байка: две большие кнопки рядом */
    '.cq-opts.cq-two,.cq-opts.cq-stk{flex-direction:row}.cq-opt.cq-tf{flex:1 1 0;min-width:0;flex-direction:column;justify-content:center;gap:8px;min-height:112px;padding:8px 6px;text-align:center}' +
    '.cq-opt.cq-tf em{width:44px;height:44px;font-family:system-ui,sans-serif;font-size:26px}.cq-opt.cq-tf span{flex:0 0 auto;font-family:var(--cq-head);font-size:12px;line-height:1.4}.cq-tf--y{border-color:var(--cq-cyan)}.cq-tf--y em{background:var(--cq-cyan)}.cq-tf--n{border-color:var(--cq-gold)}' +
    /* что было раньше: две карточки событий */
    '.cq-opts.cq-ord{gap:3px}.cq-opt.cq-card{min-height:84px;border-color:var(--cq-cyan);line-height:1.05}.cq .cq-or{font-family:var(--cq-head);font-size:8px;line-height:1.5;color:var(--cq-gold);text-align:center;font-style:normal}' +
    /* угадай число: четыре крупных числа по возрастанию */
    '.cq-opts.cq-num{display:grid;grid-template-columns:1fr 1fr}.cq-opt.cq-n{min-height:84px;justify-content:center;padding:6px}.cq-opt.cq-n span{flex:0 1 auto;font-family:var(--cq-head);font-size:20px;line-height:1.3;text-align:center}.cq-opt.cq-n.sm span{font-size:12px;line-height:1.5}' +
    /* суперигра */
    '.cq-sup{margin:auto 0;display:flex;flex-direction:column;gap:8px;text-align:center}.cq-sup h3{margin:0;font-family:var(--cq-head);font-size:16px;line-height:1.5;font-weight:400;color:var(--cq-yellow)}.cq .cq-sup p{color:#fff;font-size:24px;line-height:1.05;text-wrap:balance}' +
    '.cq-opt.cq-stake{flex:1 1 0;min-width:0;flex-direction:column;justify-content:center;gap:6px;min-height:92px;padding:6px 2px;text-align:center;border-color:var(--cq-gold)}.cq-opt.cq-stake b{font-family:var(--cq-head);font-size:14px;font-weight:400;color:var(--cq-yellow)}.cq-opt.cq-stake span{flex:0 0 auto;font-size:21px}' +
    '.cq .cq-supres{text-align:center;font-family:var(--cq-head);font-size:9px;line-height:1.5;color:var(--cq-cyan)}.cq .cq-supres.ok{color:var(--cq-green)}.cq .cq-supres.bad{color:var(--cq-red)}' +
    /* кнопка байки и родительский замок */
    '.cq-desk{height:24px}.cq-ded img,.cq-ded canvas{top:4px}' +
    '.cq-row{display:flex;gap:6px}.cq-row .cq-btn{flex:1 1 0;min-width:0}.cq-row .cq-btn.cq-story{flex:1.6 1 0;font-family:var(--cq-body)!important;font-size:19px!important;line-height:1!important;padding:4px 8px;background:var(--cq-ink);color:var(--cq-cyan)!important;box-shadow:inset 0 0 0 3px var(--cq-cyan)}' +
    '.cq-gate{position:absolute;left:0;top:0;right:0;bottom:0;z-index:5;background:rgba(14,12,24,.95);display:flex;align-items:center;justify-content:center;padding:12px}.cq-gate>div{width:100%;max-width:320px;background:var(--cq-navy);border:4px solid var(--cq-gold);padding:12px;display:flex;flex-direction:column;gap:8px;text-align:center}' +
    '.cq-gate h3{margin:0;font-family:var(--cq-head);font-size:11px;line-height:1.5;font-weight:400;color:var(--cq-yellow)}.cq .cq-gate p{font-size:20px;color:#fff}.cq .cq-gate p.bad{color:var(--cq-red);min-height:22px}' +
    '.cq-ex{font-family:var(--cq-head);font-size:18px;line-height:1.3;color:#fff;background:#0e0c18;padding:12px 6px}.cq-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}' +
    '.cq .cq-key{min-height:48px;background:var(--cq-ink);border:3px solid var(--cq-steel);color:#fff;font-family:var(--cq-head);font-size:14px;padding:0}.cq .cq-key.go{background:var(--cq-gold);border-color:var(--cq-yellow);color:var(--cq-ink)}.cq .cq-key.del{font-family:system-ui,sans-serif;font-size:22px}' +
    '@media (max-height:700px){.cq-desk{height:16px}.cq-desk b{display:none}.cq-ded img,.cq-ded canvas{top:0}.cq-opt.cq-tf{min-height:86px;gap:6px}.cq-opt.cq-tf em{width:36px;height:36px;font-size:22px}.cq-opt.cq-card{min-height:66px}.cq-opt.cq-n{min-height:62px}.cq-opt.cq-n span{font-size:16px}.cq-opt.cq-n.sm span{font-size:11px}.cq-opt.cq-stake{min-height:70px}.cq .cq-sup p{font-size:21px}.cq-sup h3{font-size:13px}' +
    '.cq-row .cq-btn.cq-story{font-size:17px!important}.cq .cq-key{min-height:40px}.cq-ex{padding:8px 6px}.cq-res{gap:8px}.cq-bub .long{font-size:17px}.cq-sil p.long{font-size:17px}.cq .cq-q.long{font-size:20px}}' +
    '@media (prefers-reduced-motion:no-preference){.cq-ded.hop img,.cq-ded.hop canvas{animation:cq-hop .28s steps(2) 2}.cq-ded.party img,.cq-ded.party canvas{animation:cq-hop .28s steps(2) 7}.cq-board.hard{animation:cq-flash .3s steps(2) 5}}' +
    '@keyframes cq-hop{50%{transform:translateY(-6px)}}@keyframes cq-flash{50%{border-color:var(--cq-yellow);box-shadow:inset 0 0 0 3px #0e0c18,inset 0 0 0 5px #fff}}';

  /* ---------- зал: ребята двора, та же компания и те же цвета, что во дворе (minigames/dvor-next.js). Нарисованы кодом, по пояс над бортиком ---------- */
  var KIDS = [
    { id: 'sht', big: 1, hat: 'none', hair: '#fee761', coat: '#2ce8f5', coat2: '#0099db', scarf: '#ffffff', mit: '#e43b44' },
    { id: 'val', hat: 'ush', hatc: '#5a6988', hat2: '#8b9bb4', coat: '#3e8948', coat2: '#265c42', scarf: '#feae34', mit: '#b86f50' },
    { id: 'push', hat: 'ush', hatc: '#3a4466', hat2: '#5a6988', coat: '#f77622', coat2: '#be4a2f', scarf: '#fee761', mit: '#8b9bb4' },
    { id: 'rik', hat: 'pom', hatc: '#3a4466', hat2: '#5a6988', coat: '#b55088', coat2: '#68386c', scarf: '#2ce8f5', mit: '#2ce8f5' },
    { id: 'yula', small: 1, hat: 'pom', hatc: '#ffffff', hat2: '#c0cbdc', hair: '#feae34', coat: '#0099db', coat2: '#124e89', scarf: '#fee761', mit: '#fee761', braids: 1 }
  ];
  // fx: { flash: свет мигает (трудный вопрос), clap: хлопают все, who: кто из ребят сейчас кричит }; f: номер кадра
  /* рисунки PixelLab (19.12.2026): AUD[имя] зрители quiz_kid_<кто>_<a|b|c>.png (a сидит, b и c машет). Зал при них выше: 24 точки вместо 20, шаг мест 24. Нет рисунков: ребята кодом */
  var AUD = null;
  function audArt() { if (!AUD) return false; for (var i = 0; i < KIDS.length; i++) { var a = AUD[KIDS[i].id + '_a']; if (!a || !a.complete || !a.naturalWidth) return false; } return true; }
  function drawAud(cv, f, fx) {
    var art = audArt(), c = cv.getContext('2d'), W = Math.max(100, Math.ceil((cv.parentNode ? cv.parentNode.clientWidth : 200) / 2)), H = art ? 24 : 20, i; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = W * 2 + 'px'; } cv.setAttribute('data-kids', art ? String(KIDS.length) : '0');
    if (art) { c.fillStyle = '#141a30'; c.fillRect(0, 0, W, 4); c.fillStyle = '#1d2440'; c.fillRect(0, 4, W, 17);
      for (i = 0; i * 20 - 1 < W; i++) { c.fillStyle = fx.flash ? ((f + i) % 2 ? '#fee761' : '#ffffff') : fx.clap ? ((f + i) % 3 ? '#fee761' : '#63c74d') : (i % 2 ? '#5a6988' : '#8b9bb4'); c.fillRect(i * 20 - 1, 0, 3, 2); }
      if (fx.flash && f % 2) { c.fillStyle = 'rgba(254,231,97,.2)'; c.fillRect(0, 2, W, 19); }
      KIDS.forEach(function (k, n) { var up = fx.clap || fx.who === k.id, im = AUD[k.id + '_' + (up ? ((f + n) % 2 ? 'b' : 'c') : 'a')]; if (!im || !im.complete || !im.naturalWidth) im = AUD[k.id + '_a']; c.drawImage(im, n * 24, -3); });
      c.fillStyle = '#feae34'; c.fillRect(0, 21, W, 1); c.fillStyle = '#262b44'; c.fillRect(0, 22, W, 2); return; }
    function B(col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
    B('#141a30', 0, 0, W, 4); B('#1d2440', 0, 4, W, 13);
    for (i = 0; i * 20 - 1 < W; i++) B(fx.flash ? ((f + i) % 2 ? '#fee761' : '#ffffff') : fx.clap ? ((f + i) % 3 ? '#fee761' : '#63c74d') : (i % 2 ? '#5a6988' : '#8b9bb4'), i * 20 - 1, 0, 3, 2);
    if (fx.flash && f % 2) B('rgba(254,231,97,.2)', 0, 2, W, 15);
    KIDS.forEach(function (k, n) {
      var cx = 10 + n * 20, up = fx.clap || fx.who === k.id, a = up ? (f + n) % 2 : 0, dy = (k.small ? 2 : k.big ? -1 : 0) - (up && a ? 1 : 0), hw = k.big ? 9 : 8, hx = cx - (hw >> 1), sw = k.big ? 14 : k.small ? 10 : 12, top = 5 + dy;
      B(k.coat, cx - sw / 2, 13 + dy, sw, 6); B(k.scarf, cx - 3, 12 + dy, 6, 2);
      if (up) { B(k.coat2, cx - sw / 2 - 1, 9 + dy + a, 2, 6); B(k.coat2, cx + sw / 2 - 1, 10 + dy - a, 2, 6); B(k.mit, cx - sw / 2 - 1, 7 + dy + a, 2, 2); B(k.mit, cx + sw / 2 - 1, 8 + dy - a, 2, 2); }
      if (k.braids) { B(k.hair, hx - 1, top + 3, 1, 7); B(k.hair, hx + hw, top + 3, 1, 7); }
      B('#e8b796', hx, top, hw, 7); B('#181425', hx + 2, top + 3, 1, 1); B('#181425', hx + hw - 3, top + 3, 1, 1);
      if (up) B('#a22633', cx - 1, top + 5, 2, 1 + f % 2); else B('#733e39', cx - 1, top + 5, 2, 1);
      if (k.hat === 'none') { B(k.hair, hx - 1, top - 2, hw + 2, 3); B(k.hair, hx + 2, top - 3, 3, 1); }
      else if (k.hat === 'ush') { B(k.hatc, hx - 1, top - 2, hw + 2, 3); B(k.hat2, hx + 1, top - 1, hw - 2, 1); B(k.hatc, hx - 1, top + 1, 1, 4); B(k.hatc, hx + hw, top + 1, 1, 4); }
      else { B(k.hatc, hx, top - 2, hw, 2); B(k.hat2, hx - 1, top, hw + 2, 1); B(k.hat2, cx - 1, top - 4, 2, 2); }
    });
    B('#feae34', 0, 17, W, 1); B('#262b44', 0, 18, W, 2);
  }

  // обобщённые фигуры для вопроса «силуэт»: не портреты, только амплуа. Сетка 32×36, строка = 32 бита слева направо
  var SIL = {
    skater: [0, 114688, 253952, 520192, 520192, 520192, 253952, 118784, 522240, 1047552, 4193792, 4194048, 4194048, 4194176, 4194240, 4194240, 4194240, 4193984, 4192448, 8386656, 8387680, 16776288, 16580144, 33308208, 33046040, 66075672, 333462552, 532742028, 532742028, 1069613004, 1065418719, 8388639, 31, 0, 0, 0],
    goalie: [0, 114688, 520192, 940570624, 2081421312, 4262459392, 4262459392, 4261933056, 4263508992, 4236246784, 4169138048, 4177526752, 2130706416, 1073741808, 1073741816, 536870911, 16777215, 8388607, 8388479, 8388479, 16744447, 16662527, 33439692, 33439692, 66994156, 66994156, 66854904, 133963768, 133697528, 133697528, 133701624, 1073741822, 1073741822, 1073741822, 1073483774, 0]
  };
  function drawSil(cv, kind) {
    var c = cv.getContext('2d'), s = 3, rows = SIL[kind] || SIL.skater, x, y; cv.width = 32 * s; cv.height = 36 * s; c.fillStyle = '#0b0a14';
    for (y = 0; y < rows.length; y++) for (x = 0; x < 32; x++) if ((rows[y] >>> (31 - x)) & 1) c.fillRect(x * s, y * s, s, s);
  }
  // запасной Дед, если рисунка художника на странице нет: простая фигура в тех же цветах
  function drawDed(cv) {
    var c = cv.getContext('2d'); cv.width = 40; cv.height = 84;
    [['#c0cbdc', 14, 4, 12, 4], ['#e8b796', 14, 8, 12, 12], ['#c0cbdc', 14, 16, 12, 5], ['#181425', 16, 12, 2, 2], ['#181425', 22, 12, 2, 2], ['#3a4466', 9, 22, 22, 26], ['#3a4466', 5, 24, 5, 20], ['#3a4466', 30, 24, 5, 20], ['#e43b44', 18, 22, 4, 6], ['#262b44', 12, 48, 7, 30], ['#262b44', 21, 48, 7, 30]]
      .forEach(function (r) { c.fillStyle = r[0]; c.fillRect(r[1], r[2], r[3], r[4]); });
  }

  /* ---------- звук: те же короткие писки, что в игре ---------- */
  var audio = null;
  function beep(on, notes, vol) {
    if (!on) return;
    try {
      var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return; if (!audio) audio = new AC(); if (audio.state !== 'running') audio.resume();
      var at = audio.currentTime + 0.01;
      notes.forEach(function (n) { var o = audio.createOscillator(), g = audio.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0], at); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], at + n[1]);
        g.gain.setValueAtTime((vol || 0.05) * 0.5, at); g.gain.exponentialRampToValueAtTime(0.0001, at + n[1]); o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + n[1] + 0.02); at += n[1] * 0.85; });
    } catch (e) {}
  }

  /* ---------- вход: один блок квиза ---------- */
  var live = null, POSES = ['point', 'cross', 'note', 'paper'];
  function start(o) {
    o = o || {};
    if (live) live.kill();
    var doc = root.document, mode = o.mode === 'day' ? 'day' : 'yard', lang = o.lang === 'en' ? 'en' : 'ru', L = T[lang];
    var data = o.questions || root.__quizQuestions, st = store(o.storage), sv = st.get();
    var bank = list(data).filter(mode === 'day' ? common : forLang(lang)), demo = !!(o.ids && o.ids.length);
    var key = dayKey(o.date), limit = o.time != null ? o.time : CFG.time[mode], sound = o.sound !== false;
    var rnd = o.random || Math.random, qs, wasReset = false, held = {};
    function byId(id) { return bank.filter(function (q) { return q.id === id; })[0]; }
    if (demo) qs = o.ids.map(byId).filter(Boolean); // проба: готовый список номеров, память виденных не трогает
    else if (mode === 'day') qs = pickDay(bank, key);
    else { held = heldIds(bank, key); var pk = pickYard(bank, sv.seen, held, rnd, lang); qs = pk.list; wasReset = pk.reset; if (wasReset) sv.seen = {}; }
    // вопрос суперигры: трудный, не из этого блока. В дне один на всех по дате, во дворе по возможности невиденный
    var supQ = null;
    if (o.superGame !== false && qs.length) {
      var sp = bank.filter(function (q) { return q.diff === CFG.superDiff && (kind(q) === 'text' || kind(q) === 'number') && !qs.some(function (x) { return x.id === q.id; }); });
      if (o.superId) supQ = byId(o.superId) || null;
      else if (mode === 'day' && !demo) supQ = sp.length ? sp[Math.floor(rng(hash('super:' + key))() * sp.length)] : null;
      else { var fresh = sp.filter(function (q) { return !sv.seen[q.id] && !held[q.id]; }); if (!fresh.length) fresh = sp; supQ = fresh.length ? fresh[Math.floor(rnd() * fresh.length)] : null; }
    }
    var mount = o.mount || doc.body;
    var stl = doc.getElementById('cq-style'); if (!stl) { stl = doc.createElement('style'); stl.id = 'cq-style'; doc.head.appendChild(stl); } if (stl.textContent.indexOf(CSS) !== 0) stl.textContent = CSS;
    // Дед: только рисунки художника ch_grandfather_*. Поза меняется по ходу: читает вопрос, показывает, записывает, ждёт
    var A = root.__assets || {}, ded = {};
    POSES.forEach(function (p) { ded[p] = (o.ded && o.ded[p]) || A['ch_grandfather_' + p + '.png'] || ''; });
    var dedAny = o.dedSrc || ded.point || ded.cross || ded.paper || ded.note || '';
    /* студия PixelLab (19.12.2026): фон блока ведущего, пульт, рамка табло, Дед-ведущий в своих позах, зрители. Имена поз в разметке (data-pose) прежние, меняется только рисунок.
       Блок ведущего при рисунках выше: 160 точек экрана (на малом экране прежние 96: там важнее место под вопрос), иначе пульт закрывает руки Деда */
    var hostOn = !!(A['ch_grandfather_host.png'] && A['quiz_studio.png'] && A['quiz_desk.png']) && !o.dedSrc && !(o.ded && Object.keys(o.ded).length), plCss = '';
    function dedPic(p, move, no) { if (!hostOn) return ded[p]; var n = no ? 'host_no' : p === 'paper' ? 'host' : p === 'point' ? (move ? 'host_yes' : 'host_tell') : p === 'cross' ? 'host_hint' : 'host_no'; return A['ch_grandfather_' + n + '.png'] || ded[p]; }
    if (hostOn) { ['host', 'host_tell', 'host_yes', 'host_no', 'host_hint'].forEach(function (n) { if (A['ch_grandfather_' + n + '.png'] && root.Image) { var im = new root.Image(); im.src = A['ch_grandfather_' + n + '.png']; } });
      AUD = {}; if (root.Image) KIDS.forEach(function (k) { ['a', 'b', 'c'].forEach(function (v) { var u = A['quiz_kid_' + k.id + '_' + v + '.png']; if (u) { var im = new root.Image(); im.src = u; AUD[k.id + '_' + v] = im; } }); });
      plCss = '.cq-studio.pl .cq-host{min-height:160px;background:#1d2138 url(' + A['quiz_studio.png'] + ') left bottom/auto 100% repeat-x;image-rendering:pixelated}.cq-studio.pl .cq-host:before{display:none}' +
        '.cq-studio.pl .cq-ded{flex-basis:116px}.cq-studio.pl .cq-ded img,.cq-studio.pl .cq-ded canvas{left:20px;top:8px}' +
        '.cq-studio.pl .cq-desk{width:120px;height:56px;border:0;box-shadow:none;background:url(' + A['quiz_desk.png'] + ') left top/120px 56px no-repeat;image-rendering:pixelated}.cq-studio.pl .cq-desk i,.cq-studio.pl .cq-desk b{display:none}' +
        (A['quiz_kid_sht_a.png'] ? '.cq-studio.pl .cq-aud{height:48px;background:linear-gradient(#141a30 0 8px,#1d2440 8px 42px,#feae34 42px 44px,#262b44 44px)}.cq-studio.pl .cq-aud canvas{height:48px}.cq-studio.pl .cq-cheer{margin-left:246px}' : '') +
        (A['quiz_board.png'] ? '@media (min-height:701px){.cq-pl .cq-board{border:24px solid transparent;border-image:url(' + A['quiz_board.png'] + ') 12 fill/24px round;box-shadow:none;background:none;padding:0 2px;image-rendering:pixelated}' + (A['quiz_board_on.png'] ? '.cq-pl .cq-board.hard{border-image-source:url(' + A['quiz_board_on.png'] + ')}' : '') + '}' : '') +
        /* малый экран (высота до 700): места под вопрос столько же, сколько было до рисунков: блок ведущего 96, зал 40 (верх стены срезан), табло в прежней рамке */
        '@media (max-height:700px){.cq-studio.pl .cq-host{min-height:96px;background-size:auto 128px' + (A['quiz_studio_low.png'] ? ';background-image:url(' + A['quiz_studio_low.png'] + ')' : '') + '}.cq-studio.pl .cq-ded img,.cq-studio.pl .cq-ded canvas{top:0}.cq-studio.pl .cq-desk{width:120px;height:30px}' + (A['quiz_kid_sht_a.png'] ? '.cq-studio.pl .cq-aud{height:40px}.cq-studio.pl .cq-aud canvas{top:-8px}' : '') + '}';
      if (stl.textContent !== CSS + plCss) stl.textContent = CSS + plCss; } else AUD = null;
    POSES.forEach(function (p) { if (!ded[p]) ded[p] = dedAny; else if (root.Image) { var im = new root.Image(); im.src = ded[p]; } });
    var links = o.storyLinks || {}, reduce = false; try { reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e0) {}
    var S = { i: 0, q: null, score: 0, correct: 0, streak: 0, best: 0, hints: CFG.hints, hintUsed: false, answers: [], phase: 'ask', order: [], hidden: {}, t0: 0, left: limit, raf: 0, tick: 0, dead: false,
      inSuper: false, sup: null, pose: 'point', talk: 0, fact: '', gate: null, frame: 0, fx: { flash: 0, clap: 0, who: '', whoTill: 0 } };
    var el = doc.createElement('div'); el.className = 'cq' + (hostOn ? ' cq-pl' : ''); el.lang = lang; mount.innerHTML = ''; mount.appendChild(el);
    var resolve, promise = new Promise(function (r) { resolve = r; });
    function now() { return root.performance && root.performance.now ? root.performance.now() : Date.now(); }
    function stopClock() { if (S.raf) { root.clearInterval(S.raf); S.raf = 0; } }
    function stopTalk() { if (S.talk) { root.clearTimeout(S.talk); S.talk = 0; } }
    function $(name) { return el.querySelector('[data-cq="' + name + '"]'); }
    function line(arr, salt) { return arr[(hash((S.q ? S.q.id : '') + ':' + salt) + S.i) % arr.length]; }
    function storyUrl(q) { var v = q && q.story ? (links[q.story] != null ? links[q.story] : STORY_LINKS[q.story]) : ''; if (v && typeof v === 'object') v = v[lang]; return typeof v === 'string' && /^https:\/\//.test(v) ? v : ''; }
    function result(aborted) {
      var block = S.answers.reduce(function (s, a) { return s + a.points; }, 0);
      return { mode: mode, dayKey: key, lang: lang, score: S.score, blockScore: block, correct: S.correct, total: qs.length, bestStreak: S.best, hintUsed: S.hintUsed, maxScore: maxScore(qs, limit), answers: S.answers.slice(),
        'super': S.sup ? { id: S.sup.id, skipped: !!S.sup.skipped, pct: S.sup.pct || 0, stake: S.sup.stake || 0, ok: !!S.sup.ok, delta: S.sup.delta || 0, done: !!S.sup.done } : null, aborted: !!aborted, memoryReset: wasReset, counted: false };
    }
    function finish(aborted) {
      if (S.dead) return; S.dead = true; stopClock(); stopTalk(); if (S.anim) root.clearInterval(S.anim); live = null; var r = result(aborted);
      if (!aborted && mode === 'day' && !demo) { var v = st.get(); if (!v.day[key]) { v.day[key] = { score: r.score, correct: r.correct, streak: r.bestStreak }; r.counted = true; st.set(v); } }
      if (o.keep !== true) { try { mount.removeChild(el); } catch (e) {} }
      if (typeof o.onDone === 'function') o.onDone(r); resolve(r);
    }
    function head() {
      return '<div class="cq-top"><span class="cq-tag">' + esc(mode === 'day' ? L.day + ' · ' + dayName(key, lang).toUpperCase() : L.yard) + '</span><span class="cq-score" data-cq="score">' + L.score + ' ' + S.score + '</span>' +
        '<button class="cq-x" data-cq="close" aria-label="' + esc(L.close) + '">✕</button></div>' +
        '<div class="cq-dots">' + qs.map(function (q, i) { var a = S.answers[i]; return '<i class="' + (a ? (a.ok ? 'ok' : 'bad') : i === S.i && !S.inSuper && S.phase !== 'stake' ? 'now' : '') + '"></i>'; }).join('') +
        (supQ ? '<i class="sup' + (S.sup && S.sup.done ? (S.sup.ok ? ' ok' : ' bad') : S.inSuper || S.phase === 'stake' ? ' now' : '') + '" data-cq="supdot"></i>' : '') + '</div>';
    }
    // студия: наверху зал с ребятами, ниже Дед за пультом и его реплика
    function hostHtml(inner, pose) {
      S.pose = pose || 'point';
      return '<div class="cq-studio' + (hostOn ? ' pl' : '') + '"><div class="cq-aud"><canvas data-cq="aud"></canvas><span class="cq-cheer" data-cq="cheer"></span></div>' +
        '<div class="cq-host"><div class="cq-ded" data-cq="dedbox">' + (ded[S.pose] ? '<img alt="" data-cq="dedimg" data-pose="' + S.pose + '" src="' + esc(dedPic(S.pose)) + '">' : '<canvas data-cq="ded"></canvas>') + '</div><div class="cq-desk"><i></i><i></i><i></i><b>' + (lang === 'en' ? 'QUIZ' : 'КВИЗ') + '</b></div><div class="cq-bub" data-cq="bub">' + inner + '</div></div></div>';
    }
    function pose(p, move, no) {
      S.pose = p; var im = $('dedimg'), box = $('dedbox'); if (im && ded[p]) { im.src = dedPic(p, move, no); im.setAttribute('data-pose', p); }
      if (box) { box.className = 'cq-ded'; if (move) { void box.offsetWidth; box.className = 'cq-ded ' + move; } }
    }
    function aud() { var c = $('aud'); if (!c) return; var t = now(), who = t < S.fx.whoTill ? S.fx.who : ''; drawAud(c, reduce ? 0 : S.frame, { flash: !reduce && t < S.fx.flash, clap: t < S.fx.clap, who: who }); if (!who) { var ch = $('cheer'); if (ch && ch.className !== 'cq-cheer') ch.className = 'cq-cheer'; } }
    function cheer(pair, ms) { var ch = $('cheer'); S.fx.who = pair[0]; S.fx.whoTill = now() + (ms || 1800); if (ch) { ch.innerHTML = '<b>' + esc(L.kids[pair[0]]) + '</b>' + esc(pair[1]); ch.className = 'cq-cheer on'; } }
    function clap(ms) { S.fx.clap = now() + ms; var n = Math.round(ms / 110), notes = [], i; for (i = 0; i < n; i++) notes.push([1500 + (i * 577) % 900, 0.035, 'square']); beep(sound, notes, 0.03); }
    function paintExtras() { var d = $('ded'); if (d) drawDed(d); var c = $('sil'); if (c) drawSil(c, S.q.sil); aud(); }
    function optsHtml(q) {
      var k = kind(q), o2 = q.options[lang];
      if (k === 'truefalse') return '<div class="cq-opts cq-two">' + S.order.map(function (i) { return '<button class="cq-opt cq-tf cq-tf--' + (i === 0 ? 'y' : 'n') + '" data-cq="opt" data-k="' + i + '"><em>' + (i === 0 ? '✓' : '✗') + '</em><span>' + esc(o2[i].toUpperCase()) + '</span></button>'; }).join('') + '</div>';
      if (k === 'order') return '<div class="cq-opts cq-ord">' + S.order.map(function (i, n) { return (n ? '<i class="cq-or">' + L.or + '</i>' : '') + '<button class="cq-opt cq-card" data-cq="opt" data-k="' + i + '"><em>' + 'AB'[n] + '</em><span>' + esc(o2[i]) + '</span></button>'; }).join('') + '</div>';
      if (k === 'number') return '<div class="cq-opts cq-num">' + S.order.map(function (i) { return '<button class="cq-opt cq-n' + (o2[i].length > 7 ? ' sm' : '') + '" data-cq="opt" data-k="' + i + '"><span>' + esc(o2[i]) + '</span></button>'; }).join('') + '</div>';
      return '<div class="cq-opts">' + S.order.map(function (i, n) { return '<button class="cq-opt" data-cq="opt" data-k="' + i + '"><em>' + 'ABCD'[n] + '</em><span>' + esc(o2[i]) + '</span></button>'; }).join('') + '</div>';
    }
    function num(s) { return parseFloat(String(s).replace(/[^\d.\-]/g, '')) || 0; }
    function ask() {
      var q = S.q = S.inSuper ? supQ : qs[S.i], k = kind(q), n = q.options[lang].length, idx = [], j; S.phase = 'ask'; S.hidden = {}; S.usedHint = false; S.fact = ''; stopTalk();
      for (j = 0; j < n; j++) idx.push(j);
      // порядок ответов: в дне по дате, одинаковый у всех; во дворе случайный. «Правда/Байка» всегда на своих местах, числа по возрастанию
      if (k === 'truefalse') S.order = idx;
      else if (k === 'number') S.order = idx.sort(function (a, b) { return num(q.options.en[a]) - num(q.options.en[b]); });
      else S.order = shuffle(idx, mode === 'day' ? rng(hash('opt:' + key + ':' + q.id)) : rnd);
      if (!demo) { var v = st.get(); if (wasReset && S.i === 0 && !S.inSuper) v.seen = {}; v.seen[q.id] = 1; st.set(v); }
      var hard = q.diff >= 3 || S.inSuper, two = n < 4;
      var meta = S.inSuper ? L.sup : isSil(q) ? L.sil : L.kind[k] || (q.topic === 'sports' && q.sport && L.sport[q.sport]) || L.topic[q.topic] || '';
      var text = k === 'truefalse' ? L.quote[0] + q.q[lang] + L.quote[1] : q.q[lang];
      var board = '<div class="cq-board' + (hard ? ' hard' : '') + '"><div class="cq-meta"><span>' + (S.inSuper ? '' : L.q + ' ' + (S.i + 1) + '/' + qs.length + ' · ') + esc(meta) + '</span><b>' + (S.inSuper ? L.stake + ' ' + S.sup.stake : ['', '★', '★★', '★★★'][q.diff] + ' ' + CFG.base[q.diff]) + '</b></div>' +
        (isSil(q) ? '<div class="cq-sil"><canvas data-cq="sil"></canvas><div><h3>' + esc(q.q[lang]) + '</h3>' + q.hints[lang].map(function (h) { return '<p' + (h.length > 24 ? ' class="long"' : '') + '>' + esc(h) + '</p>'; }).join('') + '</div></div>'
          : (k === 'truefalse' ? '<p class="cq-kind">' + L.tfHead + '</p>' : '') + '<p class="cq-q' + (text.length <= 44 ? ' big' : text.length > 76 ? ' long' : '') + '">' + esc(text) + '</p>') + '</div>';
      var say = S.inSuper ? line(L.ask.sup, 'a') : hard ? line(L.ask.hard, 'a') : L.ask[k] ? line(L.ask[k], 'a') : L.think[(hash(q.id) + S.i) % L.think.length];
      var foot = S.inSuper ? '<button class="cq-btn" disabled>' + L.supNoHint + '</button>'
        : S.hints <= 0 ? '<button class="cq-btn" disabled>' + L.hintUsed + '</button>'
        : two ? '<button class="cq-btn cq-btn--ghost" disabled data-cq="nohint">' + L.hintTwo + '<small>' + esc(L.hintTwoNote) + '</small></button>'
        : '<button class="cq-btn cq-btn--ghost" data-cq="hint">' + L.hint + '<small>' + esc(L.hintNote) + '</small></button>';
      el.innerHTML = head() + board + hostHtml('<span>' + esc(say) + '</span>', hard ? 'point' : 'paper') +
        '<div class="cq-time' + (limit > 0 ? '' : ' off') + '" data-cq="time"><span><i></i></span><b>' + (limit > 0 ? Math.ceil(limit) : '') + '</b></div>' + optsHtml(q) + '<div class="cq-foot">' + foot + '</div>';
      S.fx.clap = 0; S.fx.whoTill = 0;
      if (hard) { S.fx.flash = now() + 1600; cheer(line(L.cheer.hard, 'h'), 1600); beep(sound, [[392, 0.08], [523, 0.08], [392, 0.08], [523, 0.12]], 0.04); } else S.fx.flash = 0;
      paintExtras();
      S.t0 = now(); S.left = limit; S.tick = Math.ceil(limit); stopClock();
      if (limit > 0) S.raf = root.setInterval(clock, 100);
    }
    function clock() {
      if (S.phase !== 'ask' || S.dead || S.gate) return; var used = (now() - S.t0) / 1000; S.left = Math.max(0, limit - used);
      var bar = $('time'); if (bar) { bar.querySelector('i').style.width = (S.left / limit * 100) + '%'; var c = Math.ceil(S.left); bar.querySelector('b').textContent = c; bar.className = 'cq-time' + (S.left <= 3 ? ' low' : '');
        if (c !== S.tick) { S.tick = c; if (c <= 3 && c > 0) beep(sound, [[880, 0.05]], 0.04); } }
      if (S.left <= 0) answer(-1);
    }
    function useHint() {
      var q = S.q; if (S.phase !== 'ask' || S.hints <= 0 || S.inSuper || q.options[lang].length < 4) return; S.hints--; S.hintUsed = true; S.usedHint = true;
      var wrong = S.order.filter(function (k) { return k !== q.correct; }), r2 = mode === 'day' ? rng(hash('hint:' + key + ':' + q.id)) : rnd;
      shuffle(wrong, r2).slice(0, 2).forEach(function (k) { S.hidden[k] = 1; var b = el.querySelector('[data-cq="opt"][data-k="' + k + '"]'); if (b) { b.classList.add('gone'); b.disabled = true; } });
      var h = $('hint'); if (h) { h.disabled = true; h.innerHTML = L.hintUsed; h.className = 'cq-btn'; }
      var bub = $('bub'); if (bub) bub.innerHTML = '<span>' + esc(L.hinted) + '</span>'; pose('cross');
      beep(sound, [[523, 0.06], [784, 0.08]], 0.05);
    }
    // Дед сначала говорит своё (шутит, подбадривает, хвалит серию), потом факт. Нажатие на реплику показывает факт сразу
    function showFact() { stopTalk(); if (S.phase !== 'fact' || !S.fact) return; var s = $('say'); if (s) { s.textContent = S.fact; s.setAttribute('data-cq', 'fact'); if (S.fact.length > 78) s.className = 'long'; } }
    function answer(k) {
      if (S.phase !== 'ask' || S.dead) return; if (k >= 0 && S.hidden[k]) return;
      stopClock(); S.phase = 'fact'; var q = S.q, sec = (now() - S.t0) / 1000, ok = k === q.correct, pts = 0, was = S.streak, prev = S.answers[S.answers.length - 1], tag, say, party = false;
      if (S.inSuper) {
        var d = ok ? S.sup.stake : -S.sup.stake; S.score += d; S.sup.ok = ok; S.sup.delta = d; S.sup.done = true; S.sup.pick = k; S.sup.timeout = k < 0;
        tag = (ok ? L.supWin + ' +' : L.supLose + ' -') + S.sup.stake; say = line(ok ? L.say.supWin : L.say.supLose, 's'); party = ok;
        var sd = $('supdot'); if (sd) sd.className = 'sup ' + (ok ? 'ok' : 'bad');
      } else {
        if (ok) { S.streak++; S.correct++; S.best = Math.max(S.best, S.streak); pts = points(q, limit > 0 ? Math.min(sec, limit) : 0, limit, S.streak, S.usedHint); S.score += pts; } else S.streak = 0;
        S.answers.push({ id: q.id, ok: ok, pick: k, ms: Math.round(sec * 1000), points: pts, hint: !!S.usedHint, timeout: k < 0, streak: S.streak });
        var mul = ok && S.streak >= CFG.streakAt; party = mul;
        tag = ok ? L.yes + ' +' + pts + (mul ? ' · ' + L.streak + ' x' + CFG.streakMul : '') + (S.usedHint ? ' · ' + L.half + ' x' + CFG.hintMul : '') : (k < 0 ? L.timeout : L.no);
        say = ok ? (S.streak >= 5 ? line(L.say.streak5, 's') : mul ? line(L.say.streak, 's') : prev && !prev.ok ? line(L.say.back, 's') : line(L.say.ok, 's')) : k < 0 ? line(L.say.time, 's') : was >= CFG.streakAt ? line(L.say.lost, 's') : line(L.say.bad, 's');
        say = say.replace('{n}', S.streak);
        var dots = el.querySelectorAll('.cq-dots i'); if (dots[S.i]) dots[S.i].className = ok ? 'ok' : 'bad';
      }
      [].forEach.call(el.querySelectorAll('[data-cq="opt"]'), function (b) { var bk = +b.getAttribute('data-k'); b.disabled = true; if (bk === q.correct) b.classList.add('ok'); else if (bk === k) b.classList.add('bad'); else b.classList.add('dim'); });
      S.fact = q.fact[lang]; S.said = say;
      // итог ответа встаёт на место полоски времени, в реплике остаются только слова Деда
      var bar = $('time'); if (bar) { bar.className = 'cq-time cq-verdict' + (ok ? ' ok' : ''); bar.textContent = tag.toUpperCase(); }
      var bub = $('bub'); bub.innerHTML = '<span data-cq="say">' + esc(say) + '</span>'; bub.classList.add('cq-pop');
      var talk = o.talkMs != null ? o.talkMs : CFG.talkMs; if (talk > 0) S.talk = root.setTimeout(showFact, talk); else showFact();
      $('score').textContent = L.score + ' ' + S.score;
      // зал и Дед: на верном хлопают, на серии хлопают долго и Дед вместе с залом; после ошибки Дед записывает, кто-то из ребят подбадривает
      S.fx.flash = 0;
      if (ok) { pose('point', party ? 'party' : 'hop'); clap(party ? 2200 : 900); cheer(line(party ? L.cheer.streak : L.cheer.ok, 'c'), party ? 2200 : 1500); }
      else { pose(k < 0 ? 'cross' : 'note', '', 1); cheer(line(L.cheer.bad, 'c'), 1800); }
      var last = S.inSuper || (S.i >= qs.length - 1 && !canSuper()), url = storyUrl(q);
      el.querySelector('.cq-foot').innerHTML = (url ? '<div class="cq-row"><button class="cq-btn cq-story" data-cq="story">' + esc(L.story) + '</button><button class="cq-btn" data-cq="next">' + (last ? L.finish : L.next) + '</button></div>'
        : '<button class="cq-btn" data-cq="next">' + (last ? L.finish : L.next) + '</button>') + '<button class="cq-link" data-cq="report">' + esc(L.report) + '</button>';
      beep(sound, ok ? [[660, 0.07], [880, 0.07], [1320, 0.12]] : [[220, 0.12], [150, 0.22, 'sawtooth']], 0.06);
    }
    function report() { var q = S.q, v = st.get(); v.log.push({ id: q.id, lang: lang, at: Date.now() }); if (v.log.length > 200) v.log = v.log.slice(-200); st.set(v); var b = $('report'); if (b) { b.textContent = L.reported; b.disabled = true; b.style.textDecoration = 'none'; } }
    function canSuper() { return !!supQ && S.score > 0 && !S.sup; }
    function next() { if (S.phase !== 'fact') return; stopTalk(); if (S.inSuper) return showResult(); if (S.i >= qs.length - 1) return canSuper() ? showStake() : showResult(); S.i++; ask(); }

    /* ---------- суперигра: ставка 25/50/100% очков на один трудный вопрос. Верно: ставка удваивается (плюс ставка). Мимо: ставка сгорает ---------- */
    function stakeOf(p) { return Math.max(1, Math.round(S.score * p / 100)); }
    function showStake() {
      S.phase = 'stake'; S.q = null;
      el.innerHTML = head() + '<div class="cq-board hard"><div class="cq-meta"><span>' + L.sup + '</span><b>' + L.score + ' ' + S.score + '</b></div><div class="cq-sup"><h3>' + L.sup + '</h3><p>' + esc(L.supText) + '</p></div></div>' +
        hostHtml('<span>' + esc(L.supAsk) + '</span>', 'paper') + '<div class="cq-time off"></div>' +
        '<div class="cq-opts cq-stk">' + CFG.superPct.map(function (p) { return '<button class="cq-opt cq-stake" data-cq="stake" data-p="' + p + '"><b>' + p + '%</b><span>' + stakeOf(p) + ' ' + L.pts + '</span></button>'; }).join('') + '</div>' +
        '<div class="cq-foot"><button class="cq-btn cq-btn--ghost" data-cq="skip">' + L.supSkip + '<small>' + esc(L.supSkipNote) + '</small></button></div>';
      S.fx.flash = now() + 1600; S.fx.clap = 0; S.fx.whoTill = 0; paintExtras(); beep(sound, [[392, 0.08], [523, 0.08], [659, 0.08], [784, 0.16]], 0.05);
    }
    function stake(p) { if (S.phase !== 'stake' || CFG.superPct.indexOf(p) < 0) return; S.sup = { id: supQ.id, pct: p, stake: stakeOf(p) }; S.inSuper = true; ask(); }
    function skipSuper() { if (S.phase !== 'stake') return; S.sup = { id: supQ.id, skipped: true }; showResult(); }

    /* ---------- родительский замок: ссылка на канал открывается только после примера на умножение ---------- */
    function gateNew() { var a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); S.gate = { a: a, b: b, typed: '', url: S.gate ? S.gate.url : '', bad: S.gate ? S.gate.bad : false }; }
    function gatePaint() {
      var g = S.gate, box = $('gate'); if (!box) { box = doc.createElement('div'); box.className = 'cq-gate'; box.setAttribute('data-cq', 'gate'); el.appendChild(box); }
      box.innerHTML = '<div><h3>' + L.gate.title + '</h3><p>' + esc(L.gate.text) + '</p><div class="cq-ex" data-cq="example">' + g.a + ' × ' + g.b + ' = ' + (g.typed || '?') + '</div><p class="bad">' + (g.bad ? esc(L.gate.bad) : '') + '</p>' +
        '<div class="cq-keys">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(function (x) { return '<button class="cq-key' + (x === 'OK' ? ' go' : x === '⌫' ? ' del' : '') + '" data-cq="key" data-v="' + x + '"' + (x === '⌫' ? ' aria-label="' + esc(L.gate.del) + '"' : '') + '>' + (x === '⌫' ? '←' : x) + '</button>'; }).join('') + '</div>' +
        '<button class="cq-btn cq-btn--ghost" data-cq="gateclose">' + L.gate.cancel + '</button></div>';
    }
    function gateOpen() { var url = storyUrl(S.q); if (!url || S.phase !== 'fact') return; S.gate = null; gateNew(); S.gate.url = url; S.gate.bad = false; gatePaint(); }
    function gateClose() { S.gate = null; var box = $('gate'); if (box) el.removeChild(box); }
    function gateKey(v) {
      var g = S.gate; if (!g) return;
      if (v === 'OK') {
        if (+g.typed === g.a * g.b && g.typed !== '') { var url = g.url; gateClose(); if (typeof o.onLink === 'function') o.onLink(url, S.q.story); else { try { root.open(url, '_blank', 'noopener'); } catch (e) {} } return; }
        g.bad = true; gateNew();
      } else if (v === '⌫') g.typed = g.typed.slice(0, -1); else if (g.typed.length < 3) g.typed += v;
      gatePaint();
    }

    function showResult() {
      S.phase = 'result'; S.inSuper = false; var r = result(false), n = r.correct, line2 = L.end[n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0], su = r['super'], played = su && !su.skipped;
      el.innerHTML = '<div class="cq-top"><span class="cq-tag">' + esc(mode === 'day' ? L.day + ' · ' + dayName(key, lang).toUpperCase() : L.yard) + '</span></div>' +
        '<div class="cq-res"><h2>' + (mode === 'day' ? L.resultDay : L.result) + '</h2><div class="cq-big" data-cq="total">' + r.score + '<small>' + esc(played ? L.block + ' ' + r.blockScore + ' ' + L.max + ' ' + r.maxScore : L.max + ' ' + r.maxScore) + '</small></div>' +
        '<div class="cq-sq">' + S.answers.map(function (a) { return '<i class="' + (a.ok ? 'ok' : '') + (a.hint ? ' h' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="cq-rows"><div><b>' + r.correct + ' ' + L.of + ' ' + r.total + '</b><span>' + L.right + '</span></div><div><b>' + r.bestStreak + '</b><span>' + L.best + '</span></div></div>' +
        (su ? '<p class="cq-supres' + (played ? (su.ok ? ' ok' : ' bad') : '') + '" data-cq="supres">' + L.sup + ': ' + (played ? (su.delta > 0 ? '+' : '') + su.delta : L.skipped) + '</p>' : '') +
        hostHtml('<span>' + esc(line2) + '</span>', n >= 6 ? 'point' : 'note') + (mode === 'day' ? '<p class="cq-note">' + esc(L.counted) + '</p>' : '') + '</div>' +
        '<div class="cq-foot" style="height:auto"><button class="cq-btn" data-cq="done">' + L.done + '</button></div>';
      S.fx.flash = 0; S.fx.whoTill = 0; S.fx.clap = 0; if (n >= 6) { S.fx.clap = now() + 2500; pose('point', 'party'); }
      paintExtras(); beep(sound, [[523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.2]], 0.06);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-cq]') : null; if (!b || b.disabled) return; var a = b.getAttribute('data-cq');
      if (S.gate) { if (a === 'key') gateKey(b.getAttribute('data-v')); else if (a === 'gateclose') gateClose(); return; }
      if (a === 'opt') answer(+b.getAttribute('data-k')); else if (a === 'hint') useHint(); else if (a === 'next') next(); else if (a === 'report') report(); else if (a === 'done') finish(false); else if (a === 'close') finish(true);
      else if (a === 'stake') stake(+b.getAttribute('data-p')); else if (a === 'skip') skipSuper(); else if (a === 'story') gateOpen(); else if (a === 'say' || a === 'bub') showFact();
    });
    S.anim = root.setInterval(function () { if (S.dead) return; S.frame++; aud(); }, 125);
    live = { kill: function () { finish(true); }, skipTalk: showFact,
      state: function () { var q = S.q || qs[S.i]; return { mode: mode, i: S.i, phase: S.phase, id: q && q.id, correct: q && q.correct, type: q && q.type, kind: q && kind(q), n: q ? q.options[lang].length : 0, order: S.order.slice(), left: S.left, limit: limit, score: S.score, streak: S.streak, hints: S.hints,
        'super': S.inSuper, superId: supQ ? supQ.id : null, stake: S.sup && S.sup.stake || 0, pose: S.pose, said: S.said || '', story: !!(q && storyUrl(q)), gate: !!S.gate, clap: now() < S.fx.clap, flash: now() < S.fx.flash, ids: qs.map(function (x) { return x.id; }) }; } };
    if (!qs.length) { finish(true); return promise; }
    ask();
    return promise;
  }

  root.CEQuiz = { start: start, pickDay: pickDay, pickYard: pickYard, heldIds: heldIds, points: points, maxScore: maxScore, dayKey: dayKey, dayName: dayName, resetSeen: resetSeen, seenCount: seenCount, cfg: CFG,
    merge: merge, count: count, kinds: ['text', 'silhouette'].concat(KINDS), STORY_LINKS: STORY_LINKS,
    state: function () { return live ? live.state() : null; }, stop: function () { if (live) live.kill(); }, skipTalk: function () { if (live) live.skipTalk(); } };
})(typeof window !== 'undefined' ? window : globalThis);
