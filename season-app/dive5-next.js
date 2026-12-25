  /* ---------- Нырок камеры, часть 5: волна 4Б (25 декабря 2026) ----------
     Два маленьких режима двора целиком от первого лица и «Режим мастера».
     1. «Буллит дня»: одна попытка в день, выход один на один с вратарём. Расклад дня (вратарь и его манера, голова на старте, с какой стороны выезд) считается от числа даты, у всех в этот день он один.
        После попытки карточка результата; до завтра повтор только как тренировка, без записи.
     2. «Играй за Штангу»: серия из 10 бросков глазами Штанги. Цель: попасть в стойку ворот, а не в ворота. Свой рекорд.
     3. «Режим мастера» (настройка S.dvPro): в нырке нет луча прицела, подсказок, подписей и полосы окна касания. Только картинка: расчёт тот же (сам выключатель живёт в слое, здесь только подсказки этих двух режимов).
     Оба режима без наград, наклеек, очков и прогресса. В сохранение сезона (S) не пишут ничего: свои рекорды лежат отдельным ключом DV5KEY. Случайные числа у них свои (dv5Rng), счётчик игры не трогается;
     на время рисования слоя счётчик страницы подменён, как у «3 на 3». Движок матча не вызывается: это свой маленький шаг (60 раз в секунду, без привязки к скорости экрана).
     Двор: BL3D.yard (тот же, что у «3 на 3»), ворота игры, лёд из рисунка катка. Вход: строка под двором рядом с «Ночным катком», видна только когда нырок включён.
     Подключает patch-dive.py после dive4-next.js. Описание: docs/nyrok-kamery-25dec.md, раздел «Волна 4Б». Проверка: ONLY=w4b node divecheck.js. */
  var DV5 = null, DV5KEY = 'ce-season-dv5-1', DV5MEM = null, DV5KIT = { j: '#17a7b8', d: '#0b5f6b', t: '#2ce8f5' }, DV5Y = 60, DV5N = 10, DV5PW = 3.5, DV5GKC = {}, DV5DT = 1 / 60;   // DV5KIT: рукава Штанги (его бирюзовая куртка из дворового рисунка); DV5Y: где у двора дальний борт; DV5PW: полширины стойки ворот
  var DV5GK = { wall: ['СТЕНА', 'Стоит по центру и ждёт броска.'], clock: ['МАЯТНИК', 'Ходит от штанги к штанге.'], rook: ['НОВИЧОК', 'Суетится и дёргается.'], mirror: ['ДВОЙНИК', 'Едет туда, куда ты целишься.'] };
  var DV5HD = [['ХОЛОДНАЯ', 'Рука твёрдая.'], ['ТЁПЛАЯ', 'Прицел немного гуляет.'], ['ГОРЯЧАЯ', 'Прицел гуляет. Замри перед броском: выдох его сужает.']];
  var DV5RES = { goal: ['ГОЛ!', 'Гол. Завтра будет новый вратарь.', 'Итог: гол'], save: ['СЕЙВ!', 'Вратарь прочитал бросок. Завтра новый расклад.', 'Итог: сейв'], miss: ['МИМО', 'Мимо ворот. Завтра новый расклад.', 'Итог: мимо'], post: ['ШТАНГА!', 'Штанга. Штанга бы оценил.', 'В штангу'], late: ['НЕ УСПЕЛ', 'Не успел бросить: вратарь забрал шайбу.', 'Не успел'], none: ['НЕ ДОИГРАЛ', 'Попытка дня не доиграна.', 'Не доиграл'] };
  var DV5SAY = { post: ['Дзынь! Вот это моё.', 'Штанга! Я же говорил.', 'Звенит. Красота.', 'Мама, я попал!'], goal: ['Гол. Опять не туда.', 'В ворота любой может.', 'Тьфу, забил.'], miss: ['Мимо всего. Бывает.', 'Сетка за воротами цела?', 'Это был пас собаке.'], late: ['Я уснул. Бросай!'] };
  var DV5END = [[9, 'Всё. Прозвище отдаю тебе.'], [6, 'Это талант. Проверено мной.'], [3, 'Уже звенит. Почти как я.'], [1, 'Мало звона. Давай ещё.'], [0, 'Ни одной. Ты точно не вратарь?']];
  function dv5St() { if (!DV5MEM) { try { DV5MEM = JSON.parse(localStorage.getItem(DV5KEY) || '{}') || {}; } catch (e) { DV5MEM = {}; } } return DV5MEM; }
  function dv5Put() { try { localStorage.setItem(DV5KEY, JSON.stringify(dv5St())); } catch (e) {} }
  function dv5Day() { var d = typeof window !== 'undefined' && window.__dv5Date ? new Date(window.__dv5Date) : new Date(), p = function (v) { return (v < 10 ? '0' : '') + v; }; return { k: d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), s: p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() }; }
  function dv5Rng(a) { a = a >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // расклад дня: только от числа даты (ГГГГММДД)
  function dv5Plan(k) { var r = dv5Rng(Math.imul(k, 2654435761)); r(); return { k: k, gk: ['wall', 'clock', 'rook', 'mirror'][Math.floor(r() * 4)], head: Math.floor(r() * 3), lane: Math.floor(r() * 3), sp: 0.85 + 0.3 * r() }; }
  function dv5Q(t) { return S.lang === 'en' ? '"' + t + '"' : '«' + t + '»'; }
  function dv5Today(k) { var st = dv5St(); k = k || dv5Day().k; return st.day && st.day.d === k ? st.day.r : ''; }
  function dv5Show() { return dvnShow() && !!DVBL.yard; }
  function dv5Row() { if (!dv5Show()) return ''; var r = dv5Today(), rec = (dv5St().post || {}).rec || 0;
    return '<button type="button" id="yddaily"><b>' + tr('БУЛЛИТ ДНЯ') + '</b><span>' + tr(r ? DV5RES[r][2] : 'Раз в день') + '</span></button><button type="button" id="ydpost"><b>' + tr('ИГРАЙ ЗА ШТАНГУ') + '</b><span>' + (rec ? tr('Рекорд:') + ' ' + rec : tr('Без голов')) + '</span></button>'; }
  function dv5Bind() { var a = document.getElementById('yddaily'), b = document.getElementById('ydpost'); if (a) a.onclick = function () { dv5Open('day'); }; if (b) b.onclick = function () { dv5Open('post'); }; }
  function dv5Snd(k) { if (k === 'shot') beep([[300, 0.08, 'triangle', 120]], 0.08); else if (k === 'post') beep([[523, 0.05, 'triangle'], [392, 0.24, 'triangle']], 0.1); else if (k === 'goal') beep([[392, 0.07, 'triangle'], [523, 0.07, 'triangle'], [659, 0.22, 'triangle']], 0.08); else if (k === 'save') beep([[180, 0.12, 'triangle', 110]], 0.09); else beep([[200, 0.1, 'triangle', 90]], 0.07); }
  // ---------- экран режима: свой холст 320x500 и карточки поверх
  function dv5Open(mode) { if (DV5 || !dv5Show()) return false; if (typeof ydClose === 'function') ydClose(); log(0, 'yard_game', { k: mode === 'day' ? 'dvday' : 'dvpost' });
    var el = document.createElement('div'); el.id = 'dv5'; el.className = 'dv5';
    el.innerHTML = '<div class="dv5-top"><b id="dv5t"></b><button type="button" id="dv5x" aria-label="' + esc(tr('ПАУЗА')) + '">II</button></div><div class="dv5-box" id="dv5box"><canvas id="dv5c" width="320" height="500"></canvas><div class="dv5-card" id="dv5card" hidden></div></div>';
    document.body.appendChild(el); var cv = document.getElementById('dv5c'), day = dv5Day();
    DV5 = { mode: mode, el: el, cv: cv, cx: cv.getContext('2d'), q: null, raf: 0, last: 0, acc: 0, card: '', manual: false, nul: 0, n: 0, err: '', deep: false, day: day, plan: dv5Plan(day.k), tries: 0, seed: null, title: '', keys: {}, lastTrain: '', ms: 0, msN: 0, msW: 0 };
    img('yard_rink.png'); img('yard_rink_light.png'); ['cool', 'warm', 'hot'].forEach(function (t) { img('goalie_' + t + '_stand_s.png'); img('goalie_' + t + '_move_s.png'); });
    var box = document.getElementById('dv5box');
    box.addEventListener('pointerdown', dv5Ptr); box.addEventListener('pointermove', dv5Ptr); box.addEventListener('pointerup', dv5Ptr); box.addEventListener('pointercancel', dv5Ptr);
    document.getElementById('dv5card').addEventListener('click', function (e) { var b = e.target && e.target.closest ? e.target.closest('[data-d]') : null; if (b) dv5Act(b.getAttribute('data-d')); });
    document.getElementById('dv5x').onclick = function () { dv5Act('pause'); };
    window.addEventListener('keydown', dv5Key, true); window.addEventListener('keyup', dv5Key, true); document.addEventListener('visibilitychange', dv5Vis);
    dv5New(false, true); dv5Card(mode === 'day' ? (dv5Today(day.k) ? 'dres' : 'dintro') : 'pintro'); DV5.raf = requestAnimationFrame(dv5Loop); return true; }
  function dv5Close(stay) { var D = DV5; if (!D) return; DV5 = null; cancelAnimationFrame(D.raf); window.removeEventListener('keydown', dv5Key, true); window.removeEventListener('keyup', dv5Key, true); document.removeEventListener('visibilitychange', dv5Vis);
    try { DV3.stop(); } catch (e) {} if (D.el.parentNode) D.el.parentNode.removeChild(D.el); if (!stay) { if (typeof ydGo === 'function') ydGo(); else home(); } }
  function dv5Vis() { if (DV5 && document.hidden && DV5.q && !DV5.card && DV5.q.ph !== 'idle') dv5Card('pause'); }
  function dv5X(e) { var r = DV5.cv.getBoundingClientRect(); return r.width ? (e.clientX - r.left) / r.width * 320 : 160; }
  function dv5Ptr(e) { var D = DV5, q = D && D.q; if (!q || D.card) return; var x = dv5X(e);
    if (e.type === 'pointerdown') { if (!q.aim && (q.ph === 'run' || q.ph === 'intro')) { q.aim = { id: e.pointerId, ox: x, x: x, px: x }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x2) {} } e.preventDefault(); }
    else if (q.aim && q.aim.id === e.pointerId) { if (e.type === 'pointermove') q.aim.x = x; else { if (e.type === 'pointerup' && q.ph === 'run') { q.aim.x = x; q.rel = true; } else q.aim = null; } } }
  // клавиши: пробел или Enter зажать (прицел) и отпустить (бросок), стрелки ведут прицел
  function dv5Key(e) { var D = DV5, q = D && D.q, c = e.code, dn = e.type === 'keydown'; if (!D) return; if (c !== 'Space' && c !== 'Enter' && c !== 'ArrowLeft' && c !== 'ArrowRight' && c !== 'Escape') return;
    if (e.target && /^(BUTTON|INPUT|TEXTAREA)$/.test(e.target.tagName) && (c === 'Space' || c === 'Enter')) return;
    e.stopPropagation(); e.preventDefault(); if (c === 'Escape') { if (dn && !D.card) dv5Act('pause'); return; } if (!q || D.card) return;
    if (c === 'ArrowLeft' || c === 'ArrowRight') { D.keys[c] = dn; return; }
    if (dn) { if (!e.repeat && !q.aim && (q.ph === 'run' || q.ph === 'intro')) q.aim = { id: 'key', ox: 160, x: 160, px: 160 }; }
    else if (q.aim && q.aim.id === 'key') { if (q.ph === 'run') q.rel = true; else q.aim = null; } }
  function dv5Face(k) { var a = (typeof window !== 'undefined' && window.__assets) || {}, s = a['air_face_shtanga_' + k + '.png']; return s ? '<img class="dv5-face" alt="" src="' + s + '">' : ''; }
  function dv5Card(k) { var D = DV5, c = document.getElementById('dv5card'), h = '', st = dv5St(), P = D.plan, btn = function (d, t, g) { return '<button class="btn' + (g ? ' btn--ghost' : '') + '" type="button" data-d="' + d + '">' + tr(t) + '</button>'; }, p = function (t, cls) { return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + t + '</p>'; };
    if (k === 'pause' && D.card) return;
    var plan = function () { return p('<b>' + tr('Вратарь дня:') + ' ' + tr(DV5GK[P.gk][0]) + '.</b> ' + tr(DV5GK[P.gk][1])) + p('<b>' + tr('Голова:') + ' ' + tr(DV5HD[P.head][0]) + '.</b> ' + tr(DV5HD[P.head][1])); };
    if (k === 'dintro') h = '<h3>' + tr('БУЛЛИТ ДНЯ') + '</h3>' + p(D.day.s, 'dv5-date') + plan() + p(tr('Одна попытка. Расклад сегодня у всех один.')) + p(tr('Веди палец: прицел. Отпусти: бросок.'), 'dv5-dim') + btn('go', 'НА ЛЁД') + btn('exit', 'ВО ДВОР', 1);
    else if (k === 'dres') { var r = dv5Today(D.day.k) || 'none', R = DV5RES[r]; h = '<h3>' + tr('БУЛЛИТ ДНЯ') + '</h3>' + p(D.day.s, 'dv5-date') + '<div class="dv5-big dv5-big--' + (r === 'post' ? 'dpost' : r) + '">' + tr(R[0]) + '</div>' + p(tr(R[1])) + p(tr('Голов за все дни:') + ' ' + (st.g || 0) + ' / ' + (st.n || 0), 'dv5-dim') + (D.lastTrain ? p(tr('Тренировка:') + ' ' + tr(DV5RES[D.lastTrain][0]), 'dv5-train') : '') + btn('train', 'ТРЕНИРОВКА') + p(tr('Тренировка: результат не записывается.'), 'dv5-dim') + btn('exit', 'ВО ДВОР', 1); }
    else if (k === 'pintro') h = dv5Face('tease') + '<h3>' + tr('ИГРАЙ ЗА ШТАНГУ') + '</h3>' + p(tr('Штанга: «В ворота любой попадёт. Ты в штангу попади».')) + p(tr('10 бросков. Целься в стойку ворот. Гол не считается.')) + p(tr('Рекорд:') + ' ' + ((st.post || {}).rec || 0), 'dv5-dim') + btn('go', 'НА ЛЁД') + btn('exit', 'ВО ДВОР', 1);
    else if (k === 'pend') { var q = D.q, n = q.hits, e = DV5END.filter(function (x) { return n >= x[0]; })[0]; h = dv5Face(n >= 6 ? 'joy' : n >= 1 ? 'norm' : 'sad') + '<h3>' + tr('ИГРАЙ ЗА ШТАНГУ') + '</h3><div class="dv5-big dv5-big--post">' + tr('ШТАНГ:') + ' ' + n + ' / ' + DV5N + '</div>' + (q.isRec ? p(tr('НОВЫЙ РЕКОРД'), 'dv5-train') : '') + p(tr('Рекорд:') + ' ' + ((st.post || {}).rec || 0), 'dv5-dim') + p(tr('Штанга:') + ' ' + dv5Q(tr(e[1]))) + btn('go', 'ЕЩЁ СЕРИЯ') + btn('exit', 'ВО ДВОР', 1); }
    else if (k === 'pause') h = '<h3>' + tr('ПАУЗА') + '</h3>' + (D.mode === 'day' && D.q && !D.q.train ? p(tr('Попытка дня одна. Выйдешь сейчас: она сгорит.')) : '') + btn('resume', 'ПРОДОЛЖИТЬ') + btn('exit', 'ВО ДВОР', 1);
    D.card = k; c.innerHTML = h; c.hidden = !k; if (D.q && D.q.aim) D.q.aim = null; D.keys = {}; dv5Title(); }
  function dv5Title() { var D = DV5, q = D.q, t = D.mode === 'day' ? (q && q.train && q.ph !== 'idle' ? tr('ТРЕНИРОВКА') : tr('БУЛЛИТ ДНЯ')) + ' ' + D.day.s : q && q.ph !== 'idle' ? tr('БРОСОК') + ' ' + Math.min(DV5N, q.n + 1) + '/' + DV5N + '  ' + tr('ШТАНГ:') + ' ' + q.hits : tr('ИГРАЙ ЗА ШТАНГУ');
    if (t !== D.title) { D.title = t; var e = document.getElementById('dv5t'); if (e) e.textContent = t; } var x = document.getElementById('dv5x'); if (x) x.style.visibility = D.card ? 'hidden' : 'visible'; }
  function dv5Act(a) { var D = DV5; if (!D) return;
    if (a === 'exit') return dv5Close();
    if (a === 'pause') { if (!D.card && D.q && D.q.ph !== 'idle') dv5Card('pause'); return; }
    if (a === 'resume') { D.last = 0; D.acc = 0; return dv5Card(''); }
    if (a === 'go') { if (D.mode === 'day' && dv5Today(D.day.k)) return dv5Card('dres'); dv5New(false); return; }
    if (a === 'train') { if (D.mode === 'day' && dv5Today(D.day.k)) dv5New(true); return; } }
  // ---------- свой шаг: 60 раз в секунду
  function dv5New(train, pre) { var D = DV5, P = D.plan, st = dv5St(), q;
    if (D.mode === 'day') { q = { mode: 'day', train: !!train, gk: P.gk, sp: P.sp, heat: [0.12, 0.45, 0.8][P.head], x: [112, 160, 208][P.lane], y: 400, CL: 4.5, rng: dv5Rng(Math.imul(P.k, 40503) + (train && !pre ? 7919 * ++D.tries : 0)), n: 0, hits: 0 };
      if (!train && !pre) { st.day = { d: P.k, r: 'none' }; st.n = (st.n || 0) + 1; dv5Put(); log(0, 'yard_dvday', { r: 'start' }); } }
    else { q = { mode: 'post', train: false, gk: '', sp: 1, heat: 0.15, x: 160, y: 320, CL: 7, rng: dv5Rng(D.seed != null ? D.seed : Date.now()), n: 0, hits: 0 }; dv5Spot(q); }
    q.ph = pre ? 'idle' : 'intro'; q.t = 0; q.T = 0; q.gx = 160 - GW / 2; q.gdir = 1; q.gfz = 0; q.gT = 0; q.gto = q.gx; q.gmv = 0; q.breath = 0; q.aim = null; q.rel = false; q.xc = 160; q.a = Math.atan2(160 - q.x, q.y - GOAL_Y); q.spr = 0.02; q.puck = { s: 'ready' }; q.trail = []; q.res = ''; q.you = 0; q.net = 0; q.say = ''; q.sayT = 0; q.shake = 0; q.clock = q.CL; q.isRec = false; q.used = false;
    D.q = q; D.last = 0; D.acc = 0; if (!pre) dv5Card(''); }
  function dv5Spot(q) { q.x = Math.round(70 + 180 * q.rng()); q.y = Math.round(230 + 150 * q.rng()); }
  function dv5Gk(q, dt, tx) { if (q.mode !== 'day') return; var x0 = NET_L, x1 = NET_R - GW, to, v, gx0 = q.gx;
    if (tx != null) { if (q.t < 0.12) return; to = tx - GW / 2; v = { wall: 110, clock: 40, rook: 80, mirror: 30 }[q.gk] * q.sp; }
    else if (q.gk === 'clock') { if (q.gfz > 0) { q.gfz -= dt; q.gmv = 0; return; } q.gx += q.gdir * 70 * q.sp * dt; if (q.gx <= x0) { q.gx = x0; q.gdir = 1; q.gfz = 0.25; } else if (q.gx >= x1) { q.gx = x1; q.gdir = -1; q.gfz = 0.25; } q.gmv = 1; return; }
    else if (q.gk === 'rook') { q.gT -= dt; if (q.gT <= 0) { q.gT = 0.35 + 0.5 * q.rng(); q.gto = x0 + (x1 - x0) * q.rng(); } to = q.gto; v = 120 * q.sp; }
    else if (q.gk === 'mirror') { to = q.xc - GW / 2; v = 62 * q.sp; }
    else { to = 160 - GW / 2 + Math.sin(q.T * 0.9) * 5; v = 40; }
    to = Math.max(x0, Math.min(x1, to)); var d = to - q.gx, s = v * dt; q.gx += Math.abs(d) <= s ? d : d > 0 ? s : -s; q.gdir = q.gx > gx0 ? 1 : q.gx < gx0 ? -1 : q.gdir; q.gmv = Math.abs(q.gx - gx0) > 0.2 ? 1 : 0; }
  function dv5Aim(q, dt) { var A = q.aim, post = q.mode === 'post', K = DV5.keys;
    if (A && A.id === 'key') { if (K.ArrowLeft) A.x -= 90 * dt; if (K.ArrowRight) A.x += 90 * dt; }
    var dx = A ? A.x - A.ox : 0, d2 = Math.abs(dx) < 4 ? 0 : dx - (dx > 0 ? 4 : -4), tx = Math.max(NET_L - 26, Math.min(NET_R + 26, 160 + d2 * 1.15));
    if (A) { q.used = true; if (Math.abs(A.x - A.px) < 0.6) q.breath = Math.min(1, q.breath + dt / 0.9); else q.breath = Math.max(0, q.breath - dt * 4); A.px = A.x; } else q.breath = Math.max(0, q.breath - dt * 4);
    if (q.breath >= 1) q.heat = Math.max(0.1, q.heat - dt * 0.2);   // полный выдох остужает голову, как в матче
    var amp = (post ? 4 + 12 * q.heat : 15 * Math.max(0, (q.heat - 0.3) / 0.7)) * (1 - 0.75 * q.breath);
    q.xc = tx + Math.sin(q.T * 2.6) * amp + Math.sin(q.T * 4.3 + 1) * amp * 0.35; q.a = Math.atan2(q.xc - q.x, q.y - GOAL_Y); q.spr = post ? 0.004 + 0.012 * q.heat : (0.014 + 0.06 * q.heat) * (1 - 0.7 * q.breath); }
  function dv5Shoot(q) { var af = q.a + (q.rng() * 2 - 1) * q.spr; q.puck = { s: 'fly', x: q.x, y: q.y, vx: Math.sin(af) * FLY, vy: -Math.cos(af) * FLY, tx: q.x + Math.tan(af) * (q.y - GOAL_Y), past: false }; q.trail = []; q.ph = 'fly'; q.t = 0; q.aim = null; q.breath = 0; dv5Snd('shot'); }
  function dv5Res(q, r) { var D = DV5, st = dv5St(), p = q.puck; q.res = r; q.ph = 'res'; q.t = 0; q.aim = null; q.rel = false; dv5Snd(r === 'late' ? 'miss' : r);
    if (r === 'goal') { q.you++; q.net = 0.5; p.s = 'in'; } else if (r === 'save' || r === 'late') p.s = 'in'; else if (r === 'post') { p.vx *= -0.3; p.vy *= -0.3; p.y = GOAL_Y + 2; q.shake = 0.25; buzz([24, 40, 18]); }
    if (q.mode === 'day') { if (q.train) D.lastTrain = r; else { st.day = { d: D.plan.k, r: r }; if (r === 'goal') st.g = (st.g || 0) + 1; dv5Put(); log(0, 'yard_dvday', { r: r }); } }
    else { if (r === 'post') { q.hits++; q.heat = Math.max(0.1, q.heat - 0.2); } else q.heat = Math.min(0.85, q.heat + 0.14); var L = DV5SAY[r] || DV5SAY.miss; q.say = L[Math.floor(q.rng() * L.length) % L.length]; q.sayT = 1.6; } }
  function dv5Step(q, dt) { var D = DV5, day = q.mode === 'day', p = q.puck; q.T += dt; q.t += dt; if (q.sayT > 0) q.sayT -= dt; if (q.net > 0) q.net = Math.max(0, q.net - dt); if (q.shake > 0) q.shake = Math.max(0, q.shake - dt);
    if (q.ph === 'idle') { dv5Gk(q, dt, null); dv5Aim(q, dt); return; }
    if (q.ph === 'intro') { dv5Gk(q, dt, null); dv5Aim(q, dt); if (q.t >= (day ? 1.1 : 0.6)) { q.ph = 'run'; q.t = 0; } return; }
    if (q.ph === 'run') { if (day) q.y = Math.max(200, q.y - 44 * dt); q.clock = Math.max(0, q.CL - q.t); dv5Gk(q, dt, null); dv5Aim(q, dt); if (q.rel) { q.rel = false; dv5Shoot(q); } else if (q.clock <= 0) dv5Res(q, 'late'); return; }
    if (q.ph === 'fly') { var x0 = p.x, y0 = p.y, at = function (yl) { return x0 + (yl - y0) * (p.vx / p.vy); }; p.x += p.vx * dt; p.y += p.vy * dt; q.trail.unshift([x0, y0]); if (q.trail.length > 6) q.trail.pop(); dv5Gk(q, dt, p.tx);
      if (day && !p.past && p.y <= GOAL_Y + 12) { p.past = true; if (Math.abs(at(GOAL_Y + 12) - (q.gx + GW / 2)) <= GW / 2 - 1) { p.x = at(GOAL_Y + 12); p.y = GOAL_Y + 12; return dv5Res(q, 'save'); } }
      if (p.y <= GOAL_Y) { var xl = at(GOAL_Y); p.x = xl; p.y = GOAL_Y; dv5Res(q, Math.abs(xl - NET_L) <= DV5PW || Math.abs(xl - NET_R) <= DV5PW ? 'post' : xl > NET_L && xl < NET_R ? 'goal' : 'miss'); } return; }
    if (q.ph === 'res') { if (p.s === 'fly') { p.x += p.vx * dt; p.y += p.vy * dt; if (q.res === 'post') { p.vx *= 0.94; p.vy *= 0.94; if (q.t > 0.5) p.s = 'in'; } else if (p.y <= DV5Y + 6 || p.x < 22 || p.x > 298) p.s = 'in'; }
      if (q.t >= 1.5) { if (day) { D.q.ph = 'idle'; q.puck = { s: 'ready' }; q.y = 400; q.clock = q.CL; dv5Card('dres'); }
        else if (++q.n >= DV5N) { var st = dv5St(), o = st.post = st.post || { rec: 0, n: 0 }; o.n = (o.n || 0) + 1; if (q.hits > (o.rec || 0)) { o.rec = q.hits; q.isRec = true; } dv5Put(); log(0, 'yard_dvpost', { hits: q.hits, rec: o.rec }); q.n = DV5N - 1; q.ph = 'idle'; q.puck = { s: 'ready' }; dv5Card('pend'); }
        else { dv5Spot(q); q.ph = 'intro'; q.t = 0; q.puck = { s: 'ready' }; q.clock = q.CL; q.res = ''; q.trail = []; } } } }
  function dv5Loop(now) { var D = DV5; if (!D) return; D.raf = requestAnimationFrame(dv5Loop); if (D.manual) return; var dt = D.last ? Math.min(0.1, (now - D.last) / 1000) : 0, k = 0; D.last = now;
    if (typeof UIMQ !== 'undefined' && UIMQ && UIMQ.matches) dv5Act('pause');   /* телефон боком: «ПОВЕРНИ ТЕЛЕФОН», как в матче, и пауза */
    if (D.q && (!D.card || D.q.ph === 'idle')) { D.acc += dt; while (D.acc >= DV5DT && k++ < 6) { D.acc -= DV5DT; dv5Step(D.q, DV5DT); if (!DV5) return; } if (k >= 6) D.acc = 0; }
    dv5Draw(); }
  // ---------- рисование: слой нырка, а если его нет (видеокарта сбросила рисунок), простой вид сверху
  function dv5GkImg(q) { var gh = { wall: 0.1, clock: 0.2, rook: 0.7, mirror: 0.4 }[q.gk] || 0, t = gh >= 0.66 ? 'hot' : gh >= 0.33 ? 'warm' : 'cool', mv = q.gmv ? 'move' : 'stand', k = mv === 'move' ? Math.floor(q.T * 9) % 4 : 0, n = 'goalie_' + t + '_' + mv + '_s', key = n + ':' + k, c = DV5GKC[key], im;
    if (!c) { im = img(n + '.png'); if (im && im.naturalWidth >= k * 64 + 63) { c = document.createElement('canvas'); c.width = 62; c.height = 61; c.getContext('2d').drawImage(im, k * 64 + 1, 0, 62, 61, 0, 0, 62, 61); DV5GKC[key] = c; } }
    if (c) return ['gk', c, Math.round(q.gx - 9), 42, 62, 61, 1]; im = img('goalie_' + t + '.png'); return im ? ['gk', im, Math.round(q.gx - 9), 51, 62, 52, 1] : null; }
  function dv5Ground(c2, y0) { var bk = img('yard_rink.png'), lt = img('yard_rink_light.png'), cq = 26, x0 = 18, x1 = 302, yT = DV5Y, yB = DV5Y + 382;
    c2.setTransform(1, 0, 0, 1, 0, -y0); c2.imageSmoothingEnabled = false; c2.clearRect(0, y0, c2.canvas.width, c2.canvas.height);
    c2.save(); c2.beginPath(); c2.moveTo(x0 + cq, yT); c2.lineTo(x1 - cq, yT); c2.lineTo(x1, yT + cq); c2.lineTo(x1, yB - cq); c2.lineTo(x1 - cq, yB); c2.lineTo(x0 + cq, yB); c2.lineTo(x0, yB - cq); c2.lineTo(x0, yT + cq); c2.closePath(); c2.clip();
    if (bk) { c2.drawImage(bk, 0, DV5Y - 100, 320, 500); if (lt) c2.drawImage(lt, 0, DV5Y - 100, 320, 500); } else { c2.fillStyle = '#4a5270'; c2.fillRect(0, yT, 320, 382); }
    c2.fillStyle = 'rgba(228,59,68,.5)'; c2.fillRect(x0, GOAL_Y - 1, x1 - x0, 2); c2.restore(); }
  function dv5View(q) { var D = DV5, day = q.mode === 'day', live = q.ph === 'run' || q.ph === 'intro' || q.ph === 'idle', dy = q.y - GOAL_Y, p = q.puck, fly = p.s === 'fly', gcx = q.gx + GW / 2, A = null, rec = [], gi = day ? dv5GkImg(q) : null; if (gi) rec.push(gi);
    if (live) A = { a: q.a, sp: q.spr, top: false, x1: q.x + Math.tan(q.a - q.spr) * dy, x2: q.x + Math.tan(q.a + q.spr) * dy, xc: q.xc, armed: true, lb: null, blocked: day && Math.abs(q.xc - gcx) <= GW / 2 - 1, mxc: Math.max(NET_L - 12, Math.min(NET_R + 12, q.xc)), gk: day ? [gcx, GW / 2 - 1] : null, col: q.heat >= 0.66 ? '228,59,68' : q.heat >= 0.33 ? '254,174,52' : '99,199,77' };
    var g = { puck: fly ? { s: 'fly', x: p.x, y: p.y, top: false } : { s: live ? 'ready' : 'in', t: 2, x: q.x, y: q.y }, you: q.you, riv: 0, heat: q.heat, breath: q.breath, wasFull: q.breath >= 1, T: q.T, shake: q.shake, clock: q.ph === 'run' ? q.clock : q.CL, empty: !day, net: q.net, gheat: 0, cw: 0, pause: 0, gx: q.gx, gdir: q.gdir, gfreeze: q.gfz, trail: q.trail };
    return { cv: D.cv, g: g, EX: 0, W: 320, H: 500, WH: 470, cam: 0, s: [q.x, q.y], A: A, want: live, ok: true, hard: false, rec: rec, PRon: true, GOAL_Y: GOAL_Y, NET_L: NET_L, NET_R: NET_R, CLOCK: q.CL, pdy: 0, kit: day ? DVRKIT : DV5KIT, blind: false,
      key: 'dv5|' + (img('yard_rink.png') ? 1 : 0), ground: dv5Ground, crowd: function () {}, net: null, warm: true, yard: true, yardLen: 0, yardY: DV5Y, quiet: true, noCrit: true, dark: [0.86, 0.88, 1], parts: null, zoneA: 0, GW: GW, gold: false, hudY: 466, ghostT: '', labels: [], mate: null,
      arena: 'yard', rv: null, noisy: false, hands: +S.dvHands === 1, fx: dvFxK(), lefty: !!S.lefty, defs: null, ch: null, calm: null, critT: null, ded: null, early: false, etx: 160, et: -1, egk: null, pks: [], pass: null, oneK: 0, oneT: '', tun: false, tapN: 0, cover: null, gkT: day ? q.gk : '', cnHold: 0, goalT: null, sv: 0, riv: 0, wk: null, bz: 0, dk: null, bench: null, mem: null, les: -1, pro: !!S.dvPro, gear: day ? dv6Gear() : null }; }   /* вещи (волна 5): в «Буллите дня» клюшка и краги героя; у Штанги свои */
  function dv5Wrap(c, t, mw) { var ws = String(t).split(' '), ls = [], l = ''; ws.forEach(function (w) { var n = l ? l + ' ' + w : w; if (l && c.measureText(n).width > mw) { ls.push(l); l = w; } else l = n; }); if (l) ls.push(l); return ls; }
  function dv5Plate(c, t, y, fg, bg, f) { c.font = (f || 8) + 'px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'top'; var ls = dv5Wrap(c, t, 296), lh = (f || 8) + 5, w = 0; ls.forEach(function (l) { w = Math.max(w, c.measureText(l).width); }); w = Math.ceil(w) + 12;
    c.fillStyle = bg || 'rgba(14,12,24,.86)'; c.fillRect(Math.round(160 - w / 2), y, w, lh * ls.length + 7); c.fillStyle = fg; ls.forEach(function (l, i) { c.fillText(l, 160, y + 5 + i * lh); }); c.textAlign = 'left'; }
  // надписи самого режима: подсказка управления (в режиме мастера её нет), итог броска, реплика Штанги
  function dv5Hud(c, q) { var D = DV5, day = q.mode === 'day', fine = false; try { fine = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches; } catch (e) {}
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (!S.dvPro && !q.used && (q.ph === 'run' || q.ph === 'intro') && !D.card) dv5Plate(c, tr(fine ? 'Зажми мышь или пробел: прицел. Отпусти: бросок.' : 'Веди палец: прицел. Отпусти: бросок.'), 392, '#c0cbdc');
    if (day && q.ph === 'intro') dv5Plate(c, tr('ПОЕХАЛИ'), 150, '#fee761', null, 14);
    if (q.ph === 'res' && q.t < 1.4) { var R = DV5RES[q.res]; dv5Plate(c, tr(R[0]), 150, q.res === (day ? 'goal' : 'post') ? '#63c74d' : q.res === 'post' || q.res === 'goal' ? '#feae34' : q.res === 'save' ? '#2ce8f5' : '#c0cbdc', null, 14); }
    if (!day && q.sayT > 0 && q.say) dv5Plate(c, tr('Штанга:') + ' ' + dv5Q(tr(q.say)), 186, '#ffffff');
    c.restore(); }
  function dv5Top(c, q, wait) { var day = q.mode === 'day', bk = img('yard_rink.png'), p = q.puck, dy = q.y - GOAL_Y;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = false; c.fillStyle = '#181425'; c.fillRect(0, 0, 320, 500); if (wait) return;
    if (bk) c.drawImage(bk, 0, DV5Y - 100); else { c.fillStyle = '#4a5270'; c.fillRect(18, DV5Y, 284, 382); }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(NET_L + 3, GOAL_Y - 11, NET_R - NET_L - 6, 12); c.fillStyle = '#e43b44'; c.fillRect(NET_L - 2, GOAL_Y - 12, 4, 14); c.fillRect(NET_R - 2, GOAL_Y - 12, 4, 14); c.fillRect(NET_L - 2, GOAL_Y - 14, NET_R - NET_L + 4, 3);
    if (day) { c.fillStyle = '#181425'; c.fillRect(Math.round(q.gx) - 1, GOAL_Y + 3, GW + 2, 14); c.fillStyle = '#3a4ab8'; c.fillRect(Math.round(q.gx), GOAL_Y + 4, GW, 12); }
    if ((q.ph === 'run' || q.ph === 'intro') && !S.dvPro) { c.fillStyle = 'rgba(' + (q.heat >= 0.66 ? '228,59,68' : q.heat >= 0.33 ? '254,174,52' : '99,199,77') + ',.32)'; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.tan(q.a - q.spr - 0.01) * dy, GOAL_Y); c.lineTo(q.x + Math.tan(q.a + q.spr + 0.01) * dy, GOAL_Y); c.closePath(); c.fill(); }
    c.fillStyle = '#181425'; c.fillRect(Math.round(q.x) - 8, Math.round(q.y) + 5, 16, 18); c.fillStyle = day ? '#3a4466' : '#17a7b8'; c.fillRect(Math.round(q.x) - 7, Math.round(q.y) + 6, 14, 16);
    var ux = p.s === 'fly' ? p.x : q.x, uy = p.s === 'fly' ? p.y : q.y; if (p.s !== 'in') { c.fillStyle = '#181425'; c.fillRect(Math.round(ux) - 3, Math.round(uy) - 3, 6, 6); } }
  function dv5Draw() { var D = DV5, q = D && D.q, hc = null; if (!q) return; D.n++; dv5Title(); var t0 = performance.now();
    if (!D.err) { var r0 = Math.random, h0 = DV3.opt.hold; Math.random = dvRnd; DV3.opt.hold = 1;   /* в этих режимах камера не поднимается: весь режим идёт из головы */
      try { hc = DV3.frame(dv5View(q)); } catch (e) { D.err = String(e && e.stack || e); try { DV3.stop(); } catch (x) {} hc = null; } finally { Math.random = r0; DV3.opt.hold = h0; } }
    if (hc) { D.nul = 0; D.deep = true; dv5Hud(hc, q); } else { D.deep = false; D.nul++; var wait = !D.err && D.nul < 90; dv5Top(D.cx, q, wait); if (!wait) dv5Hud(D.cx, q); }
    var ms = performance.now() - t0; D.ms += ms; D.msN++; if (ms > D.msW) D.msW = ms; }
  if (typeof window !== 'undefined') window.__dv5 = { show: dv5Show, open: function (m, o) { o = o || {}; var ok = dv5Open(m); if (ok && o.seed != null) DV5.seed = o.seed; if (ok && o.manual) DV5.manual = true; return ok; }, close: function (stay) { dv5Close(stay); }, plan: dv5Plan, day: dv5Day, store: function () { return JSON.parse(JSON.stringify(dv5St())); }, forget: function () { DV5MEM = null; }, key: DV5KEY, act: dv5Act,
    step: function (n, nodraw) { var D = DV5; if (!D || !D.q) return null; for (var i = 0; i < (n || 1) && DV5 && (!D.card || D.q.ph === 'idle'); i++) dv5Step(D.q, DV5DT); if (DV5 && !nodraw) dv5Draw(); return window.__dv5.st(); },
    aim: function (dx) { var q = DV5 && DV5.q; if (!q || DV5.card) return false; if (!q.aim) q.aim = { id: 'api', ox: 160, x: 160, px: 160 }; q.aim.x = 160 + dx; return true; }, rel: function () { var q = DV5 && DV5.q; if (!q || !q.aim) return false; if (q.ph === 'run') q.rel = true; else q.aim = null; return true; },
    /* все надписи режимов (для проверки перевода): таблицы и строки, которые идут на холст и в карточки */
    texts: function () { var L = ['НОЧНОЙ КАТОК', 'Без счёта', 'БУЛЛИТ ДНЯ', 'Раз в день', 'ИГРАЙ ЗА ШТАНГУ', 'Рекорд:', 'Без голов', 'Вратарь дня:', 'Голова:', 'Одна попытка. Расклад сегодня у всех один.', 'Веди палец: прицел. Отпусти: бросок.', 'Зажми мышь или пробел: прицел. Отпусти: бросок.', 'НА ЛЁД', 'ВО ДВОР', 'Голов за все дни:', 'Тренировка:', 'ТРЕНИРОВКА', 'Тренировка: результат не записывается.', 'Штанга: «В ворота любой попадёт. Ты в штангу попади».', '10 бросков. Целься в стойку ворот. Гол не считается.', 'ШТАНГ:', 'НОВЫЙ РЕКОРД', 'Штанга:', 'ЕЩЁ СЕРИЯ', 'ПАУЗА', 'Попытка дня одна. Выйдешь сейчас: она сгорит.', 'ПРОДОЛЖИТЬ', 'БРОСОК', 'ПОЕХАЛИ'], k;
      for (k in DV5GK) L = L.concat(DV5GK[k]); DV5HD.forEach(function (q) { L = L.concat(q); }); for (k in DV5RES) L = L.concat(DV5RES[k]); for (k in DV5SAY) L = L.concat(DV5SAY[k]); DV5END.forEach(function (q) { L.push(q[1]); }); return L.map(function (t) { return [t, tr(t)]; }); },
    perf: function (reset) { var D = DV5; if (!D) return null; var o = { ms: D.msN ? D.ms / D.msN : 0, worst: D.msW, n: D.msN }; if (reset) { D.ms = 0; D.msN = 0; D.msW = 0; } return o; },
    st: function () { var D = DV5, q = D && D.q; if (!D) return null; return { mode: D.mode, card: D.card, deep: D.deep, err: D.err, n: D.n, title: D.title, day: D.day, plan: D.plan, lastTrain: D.lastTrain, q: q ? { ph: q.ph, t: q.t, T: q.T, x: q.x, y: q.y, gx: q.gx, heat: q.heat, breath: q.breath, xc: q.xc, a: q.a, spr: q.spr, res: q.res, n: q.n, hits: q.hits, clock: q.clock, train: q.train, puck: { s: q.puck.s, x: q.puck.x, y: q.puck.y }, aim: !!q.aim, say: q.sayT > 0 ? q.say : '', isRec: q.isRec, gk: q.gk } : null }; } };
