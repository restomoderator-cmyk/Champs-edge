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
    's01-fedorov': { ru: '', en: '' },   // серия 1: Фёдоров в защите, «Характер важнее роли»
    's02-ovechkin': { ru: '', en: '' },  // серия 2: Овечкин, «Чуть лучше, чем вчера»
    's03-roy': { ru: '', en: '' },       // серия 3: Патрик Руа, «Ошибся, забыл, играй дальше»
    's04-ayres': { ru: '', en: '' },     // серия 4: Дэвид Эйрс, «Запасной не значит выходной»
    'b01-piestany': { ru: '', en: '' }   // байка «Пьештяны, 1987»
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
      topic: { history: 'ИСТОРИЯ И ЛЕГЕНДЫ', rules: 'ПРАВИЛА И ТАКТИКА', mind: 'ГОЛОВА', story: 'СЕЗОН', sports: 'ДРУГОЙ СПОРТ' },
      sport: { football: 'ФУТБОЛ', basketball: 'БАСКЕТБОЛ', tennis: 'ТЕННИС', volleyball: 'ВОЛЕЙБОЛ', athletics: 'ЛЁГКАЯ АТЛЕТИКА', swimming: 'ПЛАВАНИЕ' },
      sil: 'СИЛУЭТ', timeout: 'Время вышло.', yes: 'Верно.', no: 'Мимо.', streak: 'СЕРИЯ', half: 'ПОДСКАЗКА', report: 'Ошибка в вопросе', reported: 'Записал. Проверим.',
      think: ['Думай. Табло подождёт.', 'Не спеши. Но и не спи.', 'Смотри на вопрос, а не на часы.', 'Голова холодная? Тогда отвечай.', 'Этот ты знаешь.', 'Спокойно. Выдох и ответ.'],
      hinted: 'Два лишних убрал. Дальше сам.', result: 'ИТОГ БЛОКА', resultDay: 'ИТОГ ДНЯ', right: 'ВЕРНЫХ', best: 'ЛУЧШАЯ СЕРИЯ', of: 'из', max: 'из возможных',
      end: ['Ничего. Ошибка тоже урок. Я записал.', 'Есть над чем работать. Приходи ещё.', 'Крепко. Завтра добавим.', 'Табло не врёт. Голова работает.'], close: 'Выйти', q: 'ВОПРОС', pts: 'очк.', counted: 'В зачёт идёт первая попытка дня.' },
    en: { day: 'DAILY GAME', yard: 'BACKYARD', score: 'SCORE', hint: 'GRAMPS\' HINT', hintNote: 'I drop two wrong ones, half the points', hintUsed: 'HINT USED', next: 'NEXT', finish: 'RESULTS', done: 'DONE',
      topic: { history: 'HISTORY & LEGENDS', rules: 'RULES & TACTICS', mind: 'HEAD', story: 'EDGE SEASON', sports: 'OTHER SPORTS' },
      sport: { football: 'SOCCER', basketball: 'BASKETBALL', tennis: 'TENNIS', volleyball: 'VOLLEYBALL', athletics: 'TRACK & FIELD', swimming: 'SWIMMING' },
      sil: 'SILHOUETTE', timeout: 'Time is up.', yes: 'Correct.', no: 'Missed.', streak: 'STREAK', half: 'HINT', report: 'Report a mistake', reported: 'Noted. We will check.',
      think: ['Think. The board can wait.', 'No rush. But no napping.', 'Watch the question, not the clock.', 'Head cool? Then answer.', 'You know this one.', 'Easy. Breathe out and answer.'],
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
  var live = null;
  function start(o) {
    o = o || {};
    if (live) live.kill();
    var doc = root.document, mode = o.mode === 'day' ? 'day' : 'yard', lang = o.lang === 'en' ? 'en' : 'ru', L = T[lang];
    var data = o.questions || root.__quizQuestions, all = list(data), st = store(o.storage), sv = st.get();
    var key = dayKey(o.date), limit = o.time != null ? o.time : CFG.time[mode], sound = o.sound !== false;
    var rnd = o.random || Math.random, qs, wasReset = false;
    if (mode === 'day') qs = pickDay(all, key);
    else { var pk = pickYard(all, sv.seen, heldIds(all, key), rnd); qs = pk.list; wasReset = pk.reset; if (wasReset) sv.seen = {}; }
    var mount = o.mount || doc.body;
    if (!doc.getElementById('cq-style')) { var stl = doc.createElement('style'); stl.id = 'cq-style'; stl.textContent = CSS; doc.head.appendChild(stl); }
    var dedSrc = o.dedSrc || (root.__assets && (root.__assets['ch_grandfather_point.png'] || root.__assets['ch_grandfather_cross.png'])) || '';
    var S = { i: 0, score: 0, correct: 0, streak: 0, best: 0, hints: CFG.hints, hintUsed: false, answers: [], phase: 'ask', order: [], hidden: {}, t0: 0, left: limit, raf: 0, tick: 0, dead: false };
    var el = doc.createElement('div'); el.className = 'cq'; el.lang = lang; mount.innerHTML = ''; mount.appendChild(el);
    var resolve, promise = new Promise(function (r) { resolve = r; });
    function now() { return root.performance && root.performance.now ? root.performance.now() : Date.now(); }
    function stopClock() { if (S.raf) { root.clearInterval(S.raf); S.raf = 0; } }
    function result(aborted) {
      return { mode: mode, dayKey: key, lang: lang, score: S.score, correct: S.correct, total: qs.length, bestStreak: S.best, hintUsed: S.hintUsed, maxScore: maxScore(qs, limit), answers: S.answers.slice(), aborted: !!aborted, memoryReset: wasReset, counted: false };
    }
    function finish(aborted) {
      if (S.dead) return; S.dead = true; stopClock(); live = null; var r = result(aborted);
      if (!aborted && mode === 'day') { var v = st.get(); if (!v.day[key]) { v.day[key] = { score: r.score, correct: r.correct, streak: r.bestStreak }; r.counted = true; st.set(v); } }
      if (o.keep !== true) { try { mount.removeChild(el); } catch (e) {} }
      if (typeof o.onDone === 'function') o.onDone(r); resolve(r);
    }
    function head() {
      return '<div class="cq-top"><span class="cq-tag">' + esc(mode === 'day' ? L.day + ' · ' + dayName(key, lang).toUpperCase() : L.yard) + '</span><span class="cq-score" data-cq="score">' + L.score + ' ' + S.score + '</span>' +
        '<button class="cq-x" data-cq="close" aria-label="' + esc(L.close) + '">✕</button></div>' +
        '<div class="cq-dots">' + qs.map(function (q, i) { var a = S.answers[i]; return '<i class="' + (a ? (a.ok ? 'ok' : 'bad') : i === S.i ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    }
    function hostHtml(inner) { return '<div class="cq-host"><div class="cq-ded">' + (dedSrc ? '<img alt="" src="' + esc(dedSrc) + '">' : '<canvas data-cq="ded"></canvas>') + '</div><div class="cq-desk"><i></i><i></i><i></i><b>' + (lang === 'en' ? 'QUIZ' : 'КВИЗ') + '</b></div><div class="cq-bub" data-cq="bub">' + inner + '</div></div>'; }
    function paintExtras() { var d = el.querySelector('[data-cq="ded"]'); if (d) drawDed(d); var c = el.querySelector('[data-cq="sil"]'); if (c) drawSil(c, qs[S.i].sil); }
    function ask() {
      var q = qs[S.i]; S.phase = 'ask'; S.hidden = {}; S.usedHint = false;
      // порядок ответов: в дне по дате, одинаковый у всех; во дворе случайный
      S.order = shuffle([0, 1, 2, 3], mode === 'day' ? rng(hash('opt:' + key + ':' + q.id)) : rnd);
      var v = st.get(); if (wasReset && S.i === 0) v.seen = {}; v.seen[q.id] = 1; st.set(v);
      var meta = isSil(q) ? L.sil : (q.topic === 'sports' && q.sport && L.sport[q.sport]) || L.topic[q.topic] || '';
      var board = '<div class="cq-board"><div class="cq-meta"><span>' + L.q + ' ' + (S.i + 1) + '/' + qs.length + ' · ' + esc(meta) + '</span><b>' + ['', '★', '★★', '★★★'][q.diff] + ' ' + CFG.base[q.diff] + '</b></div>' +
        (isSil(q) ? '<div class="cq-sil"><canvas data-cq="sil"></canvas><div><h3>' + esc(q.q[lang]) + '</h3>' + q.hints[lang].map(function (h) { return '<p>' + esc(h) + '</p>'; }).join('') + '</div></div>' : '<p class="cq-q' + (q.q[lang].length <= 44 ? ' big' : '') + '">' + esc(q.q[lang]) + '</p>') + '</div>';
      el.innerHTML = head() + board + hostHtml('<span>' + esc(L.think[(hash(q.id) + S.i) % L.think.length]) + '</span>') +
        '<div class="cq-time' + (limit > 0 ? '' : ' off') + '" data-cq="time"><span><i></i></span><b>' + (limit > 0 ? Math.ceil(limit) : '') + '</b></div>' +
        '<div class="cq-opts">' + S.order.map(function (k, n) { return '<button class="cq-opt" data-cq="opt" data-k="' + k + '"><em>' + 'ABCD'[n] + '</em><span>' + esc(q.options[lang][k]) + '</span></button>'; }).join('') + '</div>' +
        '<div class="cq-foot">' + (S.hints > 0 ? '<button class="cq-btn cq-btn--ghost" data-cq="hint">' + L.hint + '<small>' + esc(L.hintNote) + '</small></button>' : '<button class="cq-btn" disabled>' + L.hintUsed + '</button>') + '</div>';
      paintExtras();
      S.t0 = now(); S.left = limit; S.tick = Math.ceil(limit); stopClock();
      if (limit > 0) S.raf = root.setInterval(clock, 100);
    }
    function clock() {
      if (S.phase !== 'ask' || S.dead) return; var used = (now() - S.t0) / 1000; S.left = Math.max(0, limit - used);
      var bar = el.querySelector('[data-cq="time"]'); if (bar) { bar.querySelector('i').style.width = (S.left / limit * 100) + '%'; var c = Math.ceil(S.left); bar.querySelector('b').textContent = c; bar.className = 'cq-time' + (S.left <= 3 ? ' low' : '');
        if (c !== S.tick) { S.tick = c; if (c <= 3 && c > 0) beep(sound, [[880, 0.05]], 0.04); } }
      if (S.left <= 0) answer(-1);
    }
    function useHint() {
      if (S.phase !== 'ask' || S.hints <= 0) return; var q = qs[S.i]; S.hints--; S.hintUsed = true; S.usedHint = true;
      var wrong = S.order.filter(function (k) { return k !== q.correct; }), r2 = mode === 'day' ? rng(hash('hint:' + key + ':' + q.id)) : rnd;
      shuffle(wrong, r2).slice(0, 2).forEach(function (k) { S.hidden[k] = 1; var b = el.querySelector('[data-cq="opt"][data-k="' + k + '"]'); if (b) { b.classList.add('gone'); b.disabled = true; } });
      var h = el.querySelector('[data-cq="hint"]'); if (h) { h.disabled = true; h.innerHTML = L.hintUsed; h.className = 'cq-btn'; }
      var bub = el.querySelector('[data-cq="bub"]'); if (bub) bub.innerHTML = '<span>' + esc(L.hinted) + '</span>';
      beep(sound, [[523, 0.06], [784, 0.08]], 0.05);
    }
    function answer(k) {
      if (S.phase !== 'ask' || S.dead) return; if (k >= 0 && S.hidden[k]) return;
      stopClock(); S.phase = 'fact'; var q = qs[S.i], sec = (now() - S.t0) / 1000, ok = k === q.correct, pts = 0;
      if (ok) { S.streak++; S.correct++; S.best = Math.max(S.best, S.streak); pts = points(q, limit > 0 ? Math.min(sec, limit) : 0, limit, S.streak, S.usedHint); S.score += pts; } else S.streak = 0;
      S.answers.push({ id: q.id, ok: ok, pick: k, ms: Math.round(sec * 1000), points: pts, hint: !!S.usedHint, timeout: k < 0, streak: S.streak });
      [].forEach.call(el.querySelectorAll('[data-cq="opt"]'), function (b) { var bk = +b.getAttribute('data-k'); b.disabled = true; if (bk === q.correct) b.classList.add('ok'); else if (bk === k) b.classList.add('bad'); else b.classList.add('dim'); });
      var mul = ok && S.streak >= CFG.streakAt, tag = ok ? L.yes + ' +' + pts + (mul ? ' · ' + L.streak + ' x' + CFG.streakMul : '') + (S.usedHint ? ' · ' + L.half + ' x' + CFG.hintMul : '') : (k < 0 ? L.timeout : L.no);
      var bub = el.querySelector('[data-cq="bub"]'); bub.innerHTML = '<b class="' + (ok ? 'ok' : '') + '">' + esc(tag.toUpperCase()) + '</b><span>' + esc(q.fact[lang]) + '</span>'; bub.classList.add('cq-pop');
      el.querySelector('[data-cq="score"]').textContent = L.score + ' ' + S.score;
      var dots = el.querySelectorAll('.cq-dots i'); if (dots[S.i]) dots[S.i].className = ok ? 'ok' : 'bad';
      var last = S.i >= qs.length - 1;
      el.querySelector('.cq-foot').innerHTML = '<button class="cq-btn" data-cq="next">' + (last ? L.finish : L.next) + '</button><button class="cq-link" data-cq="report">' + esc(L.report) + '</button>';
      beep(sound, ok ? [[660, 0.07], [880, 0.07], [1320, 0.12]] : [[220, 0.12], [150, 0.22, 'sawtooth']], 0.06);
    }
    function report() { var q = qs[S.i], v = st.get(); v.log.push({ id: q.id, lang: lang, at: Date.now() }); if (v.log.length > 200) v.log = v.log.slice(-200); st.set(v); var b = el.querySelector('[data-cq="report"]'); if (b) { b.textContent = L.reported; b.disabled = true; b.style.textDecoration = 'none'; } }
    function next() { if (S.phase !== 'fact') return; if (S.i >= qs.length - 1) return showResult(); S.i++; ask(); }
    function showResult() {
      S.phase = 'result'; var r = result(false), n = r.correct, line = L.end[n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0];
      el.innerHTML = '<div class="cq-top"><span class="cq-tag">' + esc(mode === 'day' ? L.day + ' · ' + dayName(key, lang).toUpperCase() : L.yard) + '</span></div>' +
        '<div class="cq-res"><h2>' + (mode === 'day' ? L.resultDay : L.result) + '</h2><div class="cq-big" data-cq="total">' + r.score + '<small>' + esc(L.max + ' ' + r.maxScore) + '</small></div>' +
        '<div class="cq-sq">' + S.answers.map(function (a) { return '<i class="' + (a.ok ? 'ok' : '') + (a.hint ? ' h' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="cq-rows"><div><b>' + r.correct + ' ' + L.of + ' ' + r.total + '</b><span>' + L.right + '</span></div><div><b>' + r.bestStreak + '</b><span>' + L.best + '</span></div></div>' +
        hostHtml('<span>' + esc(line) + '</span>') + (mode === 'day' ? '<p class="cq-note">' + esc(L.counted) + '</p>' : '') + '</div>' +
        '<div class="cq-foot" style="height:auto"><button class="cq-btn" data-cq="done">' + L.done + '</button></div>';
      paintExtras(); beep(sound, [[523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.2]], 0.06);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-cq]') : null; if (!b || b.disabled) return; var a = b.getAttribute('data-cq');
      if (a === 'opt') answer(+b.getAttribute('data-k')); else if (a === 'hint') useHint(); else if (a === 'next') next(); else if (a === 'report') report(); else if (a === 'done') finish(false); else if (a === 'close') finish(true);
    });
    live = { kill: function () { finish(true); }, state: function () { var q = qs[S.i]; return { mode: mode, i: S.i, phase: S.phase, id: q && q.id, correct: q && q.correct, type: q && q.type, order: S.order.slice(), left: S.left, limit: limit, score: S.score, streak: S.streak, hints: S.hints, ids: qs.map(function (x) { return x.id; }) }; } };
    if (!qs.length) { finish(true); return promise; }
    ask();
    return promise;
  }

  root.CEQuiz = { start: start, pickDay: pickDay, pickYard: pickYard, heldIds: heldIds, points: points, maxScore: maxScore, dayKey: dayKey, dayName: dayName, resetSeen: resetSeen, seenCount: seenCount, cfg: CFG,
    state: function () { return live ? live.state() : null; }, stop: function () { if (live) live.kill(); } };
})(typeof window !== 'undefined' ? window : globalThis);
