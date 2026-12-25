  /* ---------- Нырок камеры, часть 6: волна 5 «Вещи и рисунки» (25 декабря 2026) ----------
     1. Вещи от первого лица: клюшки и краги, которые видны в нырке. Только внешний вид: на бросок, голову и баланс не влияют.
        Открываются тем, что игра и так считает (сыгранные матчи, победы, ночной каток, рекорды двора). Покупок, случайных выпадений и азартного нет.
        Выбор: строка «КЛЮШКА И КРАГИ» в настройках, свой экран с примеркой от первого лица. Выбор лежит рядом с записями «Буллита дня» (DV5KEY), в сохранение сезона ничего не пишется.
     2. Вывески на бортах арен в нырке: те же места, что у рекламы в виде сверху (боковые борта), и торец за воротами. Что на них написано, задаёт одна таблица DVADS.
     3. «Холодная голова»: три коротких упражнения от первого лица (вход со двора). Дышим, перезагрузка, критик на трибуну. Без наград, очков и записи в сезон.
     Случайных чисел страницы не берёт: на время рисования слоя счётчик подменён, как у «Буллита дня». Движок матча не вызывается.
     Подключает patch-dive.py после dive5-next.js. Описание: docs/nyrok-kamery-25dec.md, раздел «Волна 5». Проверка: ONLY=w5 node divecheck.js. */

  /* ===== 1. Вещи ===== */
  var DV6 = null;
  var DV6WOOD = ['#733e39', '#b86f50', '#e4a672'], DV6NAVY = ['#181425', '#262b44', '#3a4466'], DV6WHITE = ['#8b9bb4', '#c0cbdc', '#ffffff'], DV6BLUE = ['#124e89', '#0099db', '#2ce8f5'], DV6GOLD = ['#f77622', '#feae34', '#fee761'];
  /* клюшки. c: цвета [тень, основа, свет] частей; 'kit' цвет формы, 'trim' цвет её отделки; stripes: сколько полос на древке. need: [что считать, сколько надо] */
  var DV6STK = [
    { id: 's0', n: 'ДВОРОВАЯ', d: 'Дерево и белая обмотка. С неё всё началось.', c: null, need: null },
    { id: 's1', n: 'СИНЯЯ ОБМОТКА', d: 'Та же клюшка, обмотка синяя.', c: { shaft: DV6WOOD, tape: DV6BLUE }, need: ['played', 3] },
    { id: 's2', n: 'КЛУБНАЯ', d: 'В цветах формы, с полосами.', c: { shaft: 'kit', stripe: 'trim', stripes: 2, tape: DV6WHITE, grip: 'kit' }, need: ['wins', 1] },
    { id: 's3', n: 'НОЧНАЯ', d: 'Тёмная, с голубой полосой.', c: { shaft: DV6NAVY, stripe: DV6BLUE, stripes: 1, tape: ['#0099db', '#2ce8f5', '#ffffff'] }, need: ['night', 1] },
    { id: 's4', n: 'ЗВОНКАЯ', d: 'Жёлтая в полоску. Штанга одобряет.', c: { shaft: DV6GOLD, stripe: DV6NAVY, stripes: 3, tape: DV6WHITE }, need: ['post', 3] },
    { id: 's5', n: 'СТАРАЯ', d: 'Тёмное дерево, светлая обмотка.', c: { shaft: ['#3e2731', '#733e39', '#b86f50'], tape: ['#b86f50', '#ead4aa', '#ffffff'], grip: ['#3e2731', '#733e39', '#b86f50'] }, need: ['played', 10] },
    { id: 's6', n: 'ЛЕДЯНАЯ', d: 'Светлая, с синими полосами.', c: { shaft: DV6WHITE, stripe: DV6BLUE, stripes: 2, tape: ['#0099db', '#2ce8f5', '#ffffff'], grip: DV6BLUE }, need: ['daygoal', 1] }
  ];
  var DV6GLV = [
    { id: 'g0', n: 'СИНИЕ', d: 'Тёмно-синие, белая манжета.', c: null, need: null },
    { id: 'g1', n: 'КЛУБНЫЕ', d: 'В цветах формы.', c: { glove: 'kit', pad: 'trim', cuff: DV6WHITE }, need: ['played', 5] },
    { id: 'g2', n: 'КОЖАНЫЕ', d: 'Старая коричневая кожа.', c: { glove: DV6WOOD, pad: ['#3e2731', '#733e39', '#b86f50'], cuff: ['#b86f50', '#ead4aa', '#ffffff'] }, need: ['calm', 1] },
    { id: 'g3', n: 'БЕЛЫЕ', d: 'Белые с синим. За холодную голову.', c: { glove: DV6WHITE, pad: DV6BLUE, cuff: DV6BLUE }, need: ['cold', 1] },
    { id: 'g4', n: 'КРАСНЫЕ', d: 'Красные, дворовые.', c: { glove: ['#a22633', '#e43b44', '#f77622'], pad: DV6WHITE, cuff: DV6WHITE }, need: ['r3', 3] },
    { id: 'g5', n: 'С ЗОЛОТОМ', d: 'Тёмные, с золотой отделкой.', c: { glove: DV6NAVY, pad: DV6GOLD, cuff: DV6GOLD }, need: ['played', 20] }
  ];
  var DV6NEED = { played: 'Сыграно матчей', wins: 'Побед в матчах', night: 'Выходов на ночной каток', post: 'Штанг за серию в «Играй за Штангу»', daygoal: 'Голов в «Буллите дня»', calm: '«Стоп, дышим» доведено до конца', cold: 'Три матча подряд с холодной головой', r3: 'Матчей 3 на 3 во дворе' };
  var DV6G = { at: -1e9, v: null, force: null, key: '' };
  function dv6Have(k) { var st = dv5St(), n = 0, q, o;
    if (k === 'played') { o = S.done || {}; for (q in o) if (o[q]) n++; return n; }
    if (k === 'wins') { o = S.res || {}; for (q in o) if (o[q]) n++; return n; }
    if (k === 'night') return S.nightN || 0;
    if (k === 'post') return (st.post || {}).rec || 0;
    if (k === 'daygoal') return st.g || 0;
    if (k === 'calm') return S.calmN || 0;
    if (k === 'cold') return S.night ? 1 : 0;
    if (k === 'r3') return (S.yard && S.yard.r3 && S.yard.r3.n) || 0;
    return 0; }
  function dv6Open1(it) { return !it.need || dv6Have(it.need[0]) >= it.need[1]; }
  function dv6Find(L, id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return L[0]; }
  /* что надето сейчас: выбранное и открытое; закрытое (сохранение начато заново) снимается само. Проверяется не чаще раза в секунду */
  function dv6Pick() { var st = dv5St(), p = st.gear || {}, s = dv6Find(DV6STK, p.s), g = dv6Find(DV6GLV, p.g); if (!dv6Open1(s)) s = DV6STK[0]; if (!dv6Open1(g)) g = DV6GLV[0]; return [s, g]; }
  function dv6Mk(s, g) { return s.c || g.c ? { key: s.id + g.id, stick: s.c, glove: g.c } : null; }
  function dv6Gear() { var now = performance.now(); if (DV6G.force) return DV6G.force.v; if (DV6 && DV6.try) return DV6.try; if (now - DV6G.at > 1000) { var p = dv6Pick(); DV6G.at = now; DV6G.v = dv6Mk(p[0], p[1]); DV6G.key = p[0].id + p[1].id; } return DV6G.v; }
  function dv6Set(kind, id) { var st = dv5St(), it = dv6Find(kind === 's' ? DV6STK : DV6GLV, id); if (it.id !== id || !dv6Open1(it)) return false; st.gear = st.gear || {}; st.gear[kind] = id; dv5Put(); DV6G.at = -1e9; return true; }
  function dv6SetBtn() { if (!dvOn()) return ''; var p = dv6Pick(); return '<button class="opt" type="button" data-act="dv6gear"><b>' + tr('КЛЮШКА И КРАГИ:') + ' ' + tr(p[0].n) + ', ' + tr(p[1].n) + ' ▶</b></button>'; }
  // значок вещи: рисуется кодом теми же цветами
  function dv6Tone(c, i, kit) { if (c === 'kit') return [kit.d, kit.j, kit.j][i]; if (c === 'trim') return kit.t; return c[Math.min(i, c.length - 1)]; }
  function dv6Icon(cv, it, kind, kit) { var c = cv.getContext('2d'), q = it.c || {}, R2 = function (col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }, i; c.clearRect(0, 0, 22, 22);
    if (kind === 's') { var sh = q.shaft || ['#8a4836', '#b86f50', '#b86f50'], tp = q.tape || ['#c0cbdc', '#ffffff', '#ffffff'], sr = q.stripe || null, ns = q.stripes || 0;
      for (i = 0; i < 15; i++) { var x = 16 - i, y = 2 + i, on = sr && ns && i > 3 && i < 13 && Math.floor((i - 4) / (9 / (2 * ns + 1))) % 2 === 1; R2('#181425', x - 1, y - 1, 4, 4); }
      for (i = 0; i < 15; i++) { var x2 = 16 - i, y2 = 2 + i, on2 = sr && ns && i > 3 && i < 13 && Math.floor((i - 4) / (9 / (2 * ns + 1))) % 2 === 1; R2(dv6Tone(i < 3 ? tp : on2 ? sr : sh, 1, kit), x2, y2, 2, 2); }
      R2('#181425', 1, 16, 11, 5); R2(dv6Tone(tp, 1, kit), 2, 17, 9, 3); R2(dv6Tone(tp, 2, kit), 2, 17, 9, 1); }
    else { var gl = q.glove || ['#181425', '#262b44', '#3a4466'], pd = q.pad || gl, cf = q.cuff || ['#c0cbdc', '#ffffff', '#ffffff'];
      R2('#181425', 4, 1, 13, 20); R2('#181425', 1, 7, 4, 8); R2(dv6Tone(gl, 1, kit), 5, 2, 11, 12); R2(dv6Tone(gl, 2, kit), 5, 2, 11, 2); R2(dv6Tone(gl, 1, kit), 2, 8, 3, 6);
      for (i = 0; i < 3; i++) R2(dv6Tone(pd, 2, kit), 6, 5 + i * 3, 9, 2); R2(dv6Tone(cf, 1, kit), 5, 14, 11, 6); R2(dv6Tone(cf, 2, kit), 5, 14, 11, 1); R2(dv6Tone(gl, 1, kit), 5, 16, 11, 1); } }

  /* ===== 2. Вывески на бортах =====
     Одна таблица. signs: что написано (ru и en), фон и буквы; img: готовый рисунок из assets (он с русскими буквами, поэтому только для русского).
     places: где стоит вывеска: борт ('R' правый, 'L' левый: те же места, что у рекламы в виде сверху; 'N' торец за воротами, только в нырке), середина вдоль борта, номер вывески из signs, длина.
     Пока рекламодателей нет, здесь название игры и вымышленные вывески мира игры. Поменять вывеску: поменять строку в signs. */
  var DVADS = {
    signs: [
      { ru: 'ГРАНИ ЧЕМПИОНОВ', en: "CHAMPION'S EDGE", bg: '#f4f4f4', fg: '#e43b44', img: 'sp_board.png' },
      { ru: 'КАТОК ДЕДА', en: "GRANDPA'S RINK", bg: '#124e89', fg: '#ffffff' },
      { ru: 'ТОЧИМ КОНЬКИ', en: 'SHARP SKATES', bg: '#fee761', fg: '#181425' },
      { ru: 'СЕВЕРНЫЙ ВЕТЕР', en: 'NORTH WIND', bg: '#17a7b8', fg: '#ffffff' },
      { ru: 'ГОРЯЧИЙ ЧАЙ', en: 'HOT TEA', bg: '#e43b44', fg: '#ffffff' },
      { ru: 'ДВОРОВАЯ ЛИГА', en: 'YARD LEAGUE', bg: '#262b44', fg: '#fee761' }
    ],
    places: [['R', 190, 0, 120], ['R', 440, 1, 120], ['R', 690, 2, 120], ['L', 190, 3, 120], ['N', 59, 4, 96], ['N', 261, 5, 96]]
  };
  var DV6AD = { key: '', v: null, n: 0 };
  function dv6Ads() { var en = S.lang === 'en', im = [], ok = 1, k; DVADS.signs.forEach(function (q, i) { im[i] = q.img && !en ? img(q.img) : null; if (q.img && !en && !(im[i] && im[i].naturalWidth)) ok = 0; });
    k = (en ? 'en' : 'ru') + ok + (document.fonts && document.fonts.check && !document.fonts.check('8px "Press Start 2P"') ? 0 : 1); if (DV6AD.key === k) return DV6AD.v; DV6AD.key = k;
    try { var cv = document.createElement('canvas'), c; cv.width = 128; cv.height = 128; c = cv.getContext('2d', { willReadFrequently: true }); c.imageSmoothingEnabled = false; c.textAlign = 'center'; c.textBaseline = 'top'; c.font = '8px "Press Start 2P", monospace';
      DVADS.signs.slice(0, 8).forEach(function (q, i) { var y = i * 16; c.fillStyle = q.bg; c.fillRect(0, y, 128, 16); if (im[i] && im[i].naturalWidth) { c.drawImage(im[i], 4, y + 4); return; } c.fillStyle = q.fg; c.fillRect(4, y + 2, 120, 1); c.fillRect(4, y + 13, 120, 1); c.fillText(en ? q.en : q.ru, 64, y + 4, 114); });
      DV6AD.v = { key: 'ads|' + k + '|' + (DV6AD.n++), cv: cv, places: DVADS.places }; } catch (e) { DV6AD.v = null; }
    return DV6AD.v; }

  /* ===== 3. «Холодная голова»: упражнения от первого лица, и экран примерки вещей ===== */
  var DV6DT = 1 / 60, DV6CRAT = [238, 46, 6], DV6KIT = { j: '#17a7b8', d: '#0b5f6b', t: '#ffffff' }, DV6NB = 5, DV6NR = 5, DV6NC = 6;
  var DV6EX = { breath: ['ДЫШИМ', 'Пять длинных выдохов. Голова остывает.'], reset: ['ПЕРЕЗАГРУЗКА', 'После промаха: движение, выдох, слово.'], critic: ['КРИТИК, НА ТРИБУНУ', 'Лишние мысли улетают к человеку с блокнотом.'] };
  function dv6Row() { return dv5Show() ? '<button type="button" id="ydhead"><b>' + tr('ХОЛОДНАЯ ГОЛОВА') + '</b><span>' + tr('1 мин') + '</span></button>' : ''; }
  function dv6Bind() { var b = document.getElementById('ydhead'); if (b) b.onclick = function () { dv6Open('menu'); }; }
  function dv6Snd(k) { if (k === 'full') beep([[262, 0.07, 'triangle'], [330, 0.2, 'triangle']], 0.08); else if (k === 'knock') beep([[150, 0.07, 'triangle', 80]], 0.1); else if (k === 'word') beep([[330, 0.07, 'triangle'], [392, 0.07, 'triangle'], [523, 0.22, 'triangle']], 0.08); else if (k === 'miss') beep([[200, 0.1, 'triangle', 90]], 0.07); else beep([[300, 0.05, 'triangle']], 0.05); }
  function dv6Word() { var w = S.reset && S.reset.w ? String(S.reset.w) : 'Здесь'; return tr(w).toUpperCase().slice(0, 20) + '!'; }
  function dv6Open(mode) { if (DV6 || DV5 || !dvOn() || !DVBL || !DVBL.yard) return false; var yard = !!(typeof YD !== 'undefined' && YD); if (yard && typeof ydClose === 'function') ydClose();
    var el = document.createElement('div'); el.id = 'dv6'; el.className = 'dv5 dv6';
    el.innerHTML = '<div class="dv5-top"><b id="dv6t"></b><button type="button" id="dv6x" aria-label="' + esc(tr('ПАУЗА')) + '">II</button></div><div class="dv5-box" id="dv6box"><canvas id="dv5c" width="320" height="500"></canvas><div class="dv5-card" id="dv6card" hidden></div><div class="dv6-gear" id="dv6gear" hidden></div></div>';
    document.body.appendChild(el); var cv = el.querySelector('canvas');
    DV6 = { mode: mode, el: el, cv: cv, cx: cv.getContext('2d'), q: null, raf: 0, last: 0, acc: 0, card: '', manual: false, err: '', deep: false, nul: 0, n: 0, yard: yard, try: null, sel: '', title: '', ms: 0, msN: 0, msW: 0 };
    img('yard_rink.png'); img('yard_rink_light.png');
    var box = document.getElementById('dv6box'); box.addEventListener('pointerdown', dv6Ptr); box.addEventListener('pointerup', dv6Ptr); box.addEventListener('pointercancel', dv6Ptr);
    document.getElementById('dv6card').addEventListener('click', function (e) { var b = e.target && e.target.closest ? e.target.closest('[data-d]') : null; if (b) dv6Act(b.getAttribute('data-d')); });
    document.getElementById('dv6gear').addEventListener('click', function (e) { var b = e.target && e.target.closest ? e.target.closest('[data-g]') : null; if (b) dv6GearTap(b.getAttribute('data-k'), b.getAttribute('data-g')); });
    document.getElementById('dv6x').onclick = function () { dv6Act(DV6 && DV6.mode === 'gear' ? 'exit' : 'pause'); };
    window.addEventListener('keydown', dv6Key, true); window.addEventListener('keyup', dv6Key, true); document.addEventListener('visibilitychange', dv6Vis);
    dv6New('idle'); if (mode === 'gear') dv6GearDraw(); else dv6Card('menu'); dv6Title(); DV6.raf = requestAnimationFrame(dv6Loop); return true; }
  function dv6Close() { var D = DV6; if (!D) return; DV6 = null; cancelAnimationFrame(D.raf); window.removeEventListener('keydown', dv6Key, true); window.removeEventListener('keyup', dv6Key, true); document.removeEventListener('visibilitychange', dv6Vis);
    try { DV3.stop(); } catch (e) {} if (D.el.parentNode) D.el.parentNode.removeChild(D.el); DV6G.at = -1e9;
    if (D.yard) { if (typeof ydGo === 'function') ydGo(); else home(); } else if (D.mode === 'gear' && view === 'settings' && typeof settings === 'function') settings(); }
  function dv6Vis() { if (DV6 && document.hidden && DV6.q && !DV6.card && DV6.q.ex !== 'idle') dv6Card('pause'); }
  function dv6Ptr(e) { var D = DV6, q = D && D.q; if (!q || D.card || D.mode === 'gear') return; if (e.type === 'pointerdown') { q.down = true; q.taps++; e.preventDefault(); } else q.down = false; }
  function dv6Key(e) { var D = DV6, q = D && D.q, c = e.code, dn = e.type === 'keydown'; if (!D || (c !== 'Space' && c !== 'Enter' && c !== 'Escape')) return; if (e.target && /^(BUTTON|INPUT|TEXTAREA)$/.test(e.target.tagName) && c !== 'Escape') return;
    e.stopPropagation(); e.preventDefault(); if (c === 'Escape') { if (dn) dv6Act(D.mode === 'gear' ? 'exit' : D.card ? 'none' : 'pause'); return; } if (!q || D.card || D.mode === 'gear') return; if (dn) { if (!e.repeat) { q.down = true; q.taps++; } } else q.down = false; }
  function dv6Title() { var D = DV6, q = D.q, t = D.mode === 'gear' ? tr('КЛЮШКА И КРАГИ') : q && q.ex !== 'idle' ? tr(DV6EX[q.ex][0]) : tr('ХОЛОДНАЯ ГОЛОВА'); if (t !== D.title) { D.title = t; var e = document.getElementById('dv6t'); if (e) e.textContent = t; }
    var x = document.getElementById('dv6x'); if (x) { x.style.visibility = D.card ? 'hidden' : 'visible'; var xt = D.mode === 'gear' ? 'X' : 'II'; if (x.textContent !== xt) x.textContent = xt; } }
  function dv6Card(k) { var D = DV6, c = document.getElementById('dv6card'), h = '', q = D.q, btn = function (d, t, g) { return '<button class="btn' + (g ? ' btn--ghost' : '') + '" type="button" data-d="' + d + '">' + t + '</button>'; }, p = function (t, cls) { return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + t + '</p>'; }, kx;
    if (k === 'pause' && D.card) return;
    if (k === 'menu') { h = '<h3>' + tr('ХОЛОДНАЯ ГОЛОВА') + '</h3>' + p(tr('Три коротких упражнения от первого лица. Меньше минуты каждое.')); for (kx in DV6EX) h += btn('ex:' + kx, tr(DV6EX[kx][0])) + p(tr(DV6EX[kx][1]), 'dv5-dim'); h += p(tr('Очков и наград за это нет. Это тренировка головы.'), 'dv5-dim') + btn('exit', tr('ВО ДВОР'), 1); }
    else if (k === 'end') { h = '<h3>' + tr(DV6EX[q.ex][0]) + '</h3><div class="dv5-big dv5-big--goal">' + tr('ГОТОВО') + '</div>';
      if (q.ex === 'breath') h += p(tr('Пять выдохов. Голова холодная.')) + p(tr('Так же можно дышать перед броском: палец держи и дыши.'), 'dv5-dim');
      else if (q.ex === 'reset') h += p(tr('Ошибка осталась в прошлой смене. Ты снова здесь.')) + p(tr('Лучшая перезагрузка:') + ' ' + dv6Sec(q.best), 'dv5-train');
      else h += p(tr('Критик пишет в блокнот. Ты смотришь на шайбу.')) + p(tr('Мысль не прогоняют. Её отпускают выдохом.'), 'dv5-dim');
      h += btn('ex:' + q.ex, tr('ЕЩЁ РАЗ')) + btn('menu', tr('ДРУГОЕ УПРАЖНЕНИЕ'), 1) + btn('exit', tr('ВО ДВОР'), 1); }
    else if (k === 'pause') h = '<h3>' + tr('ПАУЗА') + '</h3>' + btn('resume', tr('ПРОДОЛЖИТЬ')) + btn('menu', tr('ДРУГОЕ УПРАЖНЕНИЕ'), 1) + btn('exit', tr('ВО ДВОР'), 1);
    D.card = k; c.innerHTML = h; c.hidden = !k; if (q) q.down = false; dv6Title(); }
  function dv6Sec(v) { return (Math.round(v * 10) / 10).toFixed(1).replace('.', S.lang === 'en' ? '.' : ',') + ' ' + (S.lang === 'en' ? 's' : 'с'); }
  function dv6Act(a) { var D = DV6; if (!D) return;
    if (a === 'exit') return dv6Close();
    if (a === 'pause') { if (!D.card && D.q && D.q.ex !== 'idle') dv6Card('pause'); return; }
    if (a === 'resume') { D.last = 0; D.acc = 0; return dv6Card(''); }
    if (a === 'menu') { dv6New('idle'); return dv6Card('menu'); }
    if (a.indexOf('ex:') === 0 && DV6EX[a.slice(3)]) { dv6New(a.slice(3)); log(0, 'yard_game', { k: 'dvex_' + a.slice(3) }); dv6Card(''); D.last = 0; D.acc = 0; } }
  // ---------- свой шаг: 60 раз в секунду
  function dv6New(ex) { var D = DV6; D.q = { ex: ex, ph: ex === 'idle' ? 'idle' : 'intro', t: 0, T: 0, x: 160, y: 330, heat: ex === 'breath' ? 0.82 : ex === 'critic' ? 0.74 : 0.14, breath: 0, hold: 0, down: false, taps: 0, tap0: 0, n: 0, puck: { s: 'ready' }, trail: [], say: '', sayT: 0, shake: 0, crit: { n: 0, off: 0 }, off0: 0, best: 0, r0: 0, last: 0, side: 1, xc: 160, wait: 0, word: '', wordT: 0 }; D.last = 0; D.acc = 0; }
  function dv6Step(q, dt) { var D = DV6, to; q.T += dt; q.t += dt; if (q.shake > 0) q.shake = Math.max(0, q.shake - dt); if (q.wordT > 0) q.wordT -= dt;
    if (q.ex === 'idle') { q.breath = 0; return; }
    if (q.ex === 'breath') {   // пять длинных выдохов: те же три секунды на выдох, что в «Стоп, дышим»
      if (q.ph === 'intro') { if (q.t >= 1.2) { q.ph = 'out'; q.t = 0; } return; }
      if (q.ph === 'out') { if (q.down) q.hold = Math.min(1, q.hold + dt / 3); else q.hold = Math.max(0, q.hold - dt * 0.8); q.breath = q.hold; if (q.hold >= 1) { q.n++; q.heat = Math.max(0.1, 0.82 - 0.72 * q.n / DV6NB); dv6Snd('full'); buzz(15); q.ph = q.n >= DV6NB ? 'done' : 'in'; q.t = 0; } return; }
      if (q.ph === 'in') { q.hold = Math.max(0, 1 - q.t / 3); q.breath = q.hold; if (q.t >= 3) { q.ph = 'out'; q.t = 0; q.hold = 0; } return; }
      if (q.ph === 'done') { q.hold = 1; q.breath = Math.max(0, 1 - q.t / 1.2); if (q.t >= 1.8) { q.ex0 = 1; dv6Card('end'); } return; } }
    if (q.ex === 'reset') {   // перезагрузка после ошибки: движение, выдох, слово
      var p = q.puck;
      if (q.ph === 'intro') { if (q.t >= 1.6) { q.ph = 'aim'; q.t = 0; } return; }
      if (q.ph === 'aim') { to = 160 + q.side * 78; q.xc += (to - q.xc) * Math.min(1, dt * 5); if (q.t >= 0.9) { var af = Math.atan2(q.xc - q.x, q.y - GOAL_Y); q.puck = { s: 'fly', x: q.x, y: q.y, vx: Math.sin(af) * FLY, vy: -Math.cos(af) * FLY }; q.trail = []; q.ph = 'fly'; q.t = 0; beep([[300, 0.08, 'triangle', 120]], 0.08); } return; }
      if (q.ph === 'fly') { q.trail.unshift([p.x, p.y]); if (q.trail.length > 6) q.trail.pop(); p.x += p.vx * dt; p.y += p.vy * dt; if (p.y <= DV5Y + 8) { q.puck = { s: 'in' }; q.heat = 0.78; q.ph = 'missed'; q.t = 0; dv6Snd('miss'); q.shake = 0.2; } return; }
      if (q.ph === 'missed') { if (q.t >= 0.9) { q.puck = { s: 'ready' }; q.ph = 'move'; q.t = 0; q.r0 = q.T; q.tap0 = q.taps; q.xc = 160; } return; }
      if (q.ph === 'move') { if (q.taps > q.tap0) { q.ph = 'out'; q.t = 0; q.hold = 0; q.shake = 0.16; dv6Snd('knock'); buzz(12); } return; }
      if (q.ph === 'out') { if (q.down) q.hold = Math.min(1, q.hold + dt / 1.3); else q.hold = Math.max(0, q.hold - dt * 0.8); q.breath = q.hold; q.heat = Math.max(0.3, 0.78 - 0.48 * q.hold); if (q.hold >= 1) { q.ph = 'word'; q.t = 0; dv6Snd('full'); } return; }
      if (q.ph === 'word') { q.breath = Math.max(0, q.breath - dt * 2); if (!q.down) { q.last = q.T - q.r0; if (!q.best || q.last < q.best) q.best = q.last; q.word = dv6Word(); q.wordT = 1.5; q.heat = 0.12; q.hold = 0; q.n++; q.ph = 'rest'; q.t = 0; dv6Snd('word'); } return; }
      if (q.ph === 'rest') { q.breath = 0; if (q.t >= 1.9) { if (q.n >= DV6NR) dv6Card('end'); else { q.side = -q.side; q.ph = 'aim'; q.t = 0; } } return; } }
    if (q.ex === 'critic') {   // критик лезет в голову, выдох отправляет его мысли на трибуну (тот же критик, что в матче)
      if (q.ph === 'intro') { if (q.t >= 1.2) { q.ph = 'run'; q.t = 0; q.off0 = q.crit.off; } return; }
      if (q.ph === 'run') { if (q.down) q.breath = Math.min(1, q.breath + dt / 1.1); else q.breath = Math.max(0, q.breath - dt * 3); q.wait = q.breath >= 1 ? q.wait + dt : 0;
        if (q.crit.off > q.off0 || q.wait > 2.5) { q.off0 = q.crit.off; q.wait = 0; q.n++; q.heat = q.n >= DV6NC ? 0.14 : Math.max(0.6, q.heat - 0.035); dv6Snd('full'); buzz(15); q.ph = q.n >= DV6NC ? 'done' : 'gone'; q.t = 0; } return; }
      if (q.ph === 'gone') { if (!q.down) q.breath = Math.max(0, q.breath - dt * 3); if (!q.down && q.t >= 4.5) { q.ph = 'run'; q.t = 0; } return; }   /* четыре секунды тишины: критик пишет, игрок смотрит на шайбу */
      if (q.ph === 'done') { q.breath = Math.max(0, q.breath - dt); if (q.t >= 2.6) dv6Card('end'); return; } } }
  function dv6Loop(now) { var D = DV6; if (!D) return; D.raf = requestAnimationFrame(dv6Loop); if (D.manual) return; var dt = D.last ? Math.min(0.1, (now - D.last) / 1000) : 0, k = 0; D.last = now;
    if (typeof UIMQ !== 'undefined' && UIMQ && UIMQ.matches) dv6Act('pause');   /* телефон боком: «ПОВЕРНИ ТЕЛЕФОН», как в матче, и пауза */
    if (D.q && !D.card) { D.acc += dt; while (D.acc >= DV6DT && k++ < 6) { D.acc -= DV6DT; dv6Step(D.q, DV6DT); if (!DV6) return; } if (k >= 6) D.acc = 0; } else if (D.q) D.q.T += dt;
    dv6Draw(); }
  // ---------- рисование: тот же слой нырка, двор из Blender
  function dv6View(q) { var D = DV6, ex = q.ex, aim = ex !== 'idle', dy = q.y - GOAL_Y, p = q.puck, fly = p.s === 'fly', A = null, a = Math.atan2(q.xc - q.x, dy), sp = 0.02 + 0.03 * q.heat;
    if (aim) A = { a: a, sp: sp, top: false, x1: q.x + Math.tan(a - sp) * dy, x2: q.x + Math.tan(a + sp) * dy, xc: q.xc, armed: true, lb: null, blocked: false, mxc: Math.max(NET_L - 12, Math.min(NET_R + 12, q.xc)), gk: null, col: q.heat >= 0.66 ? '228,59,68' : q.heat >= 0.33 ? '254,174,52' : '99,199,77' };
    var calm = ex === 'breath' ? { hold: q.hold, done: q.ph === 'done', t: q.T } : ex === 'reset' && (q.ph === 'out' || q.ph === 'word') ? { hold: q.hold, done: q.ph === 'word', t: q.t + 1 } : null;
    var g = { puck: fly ? { s: 'fly', x: p.x, y: p.y, top: false } : { s: p.s === 'in' ? 'in' : 'ready', t: 2, x: q.x, y: q.y }, you: 0, riv: 0, heat: q.heat, breath: q.breath, wasFull: q.breath >= 1, T: q.T, shake: q.shake, clock: 9, empty: true, net: 0, gheat: 0, cw: 0, pause: 0, gx: 160 - GW / 2, gdir: 1, gfreeze: 0, trail: q.trail, crit: q.crit };
    return { cv: D.cv, g: g, EX: 0, W: 320, H: 500, WH: 470, cam: 0, s: [q.x, q.y], A: A, want: true, ok: true, hard: false, rec: [], PRon: true, GOAL_Y: GOAL_Y, NET_L: NET_L, NET_R: NET_R, CLOCK: 9, pdy: 0, kit: D.mode === 'gear' ? DV6KIT : DVRKIT, blind: false,
      key: 'dv5|' + (img('yard_rink.png') ? 1 : 0), ground: dv5Ground, crowd: function () {}, net: null, warm: true, yard: true, yardLen: 0, yardY: DV5Y, quiet: true, noCrit: ex !== 'critic', critAt: ex === 'critic' ? DV6CRAT : null, dark: [0.86, 0.88, 1], parts: null, zoneA: 0, GW: GW, gold: false, hudY: 466, ghostT: '', labels: [], mate: null,
      arena: 'yard', rv: null, noisy: false, hands: +S.dvHands === 1, fx: dvFxK(), lefty: !!S.lefty, defs: null, ch: null, calm: calm, critT: ex === 'critic' ? dvWords() : null, ded: null, early: false, etx: 160, et: -1, egk: null, pks: [], pass: null, oneK: 0, oneT: '', tun: false, tapN: 0, cover: null, gkT: '', cnHold: 0, goalT: null, sv: 0, riv: 0, wk: null, bz: 0, dk: null, bench: null, mem: null, les: -1, pro: ex !== 'critic', gear: dv6Gear() }; }
  function dv6Ring(c, x, y, k, done) { c.strokeStyle = 'rgba(24,20,37,.85)'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, 34, 0, 6.3); c.stroke(); c.strokeStyle = '#3a4466'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 34, 0, 6.3); c.stroke();
    c.strokeStyle = done ? '#63c74d' : '#2ce8f5'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 34, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(0, Math.min(1, k))); c.stroke(); }
  // надписи упражнения поверх слоя: что делать сейчас, кольцо выдоха, слово
  function dv6Hud(c, q) { var D = DV6, ex = q.ex, mp = null, fine = false; if (ex === 'idle' || D.card) return; try { mp = DV3.markPt(); } catch (e) {} try { fine = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches; } catch (e2) {}
    var mx = mp ? Math.round(Math.max(40, Math.min(280, mp[0]))) : 160, my = mp ? Math.round(Math.max(100, Math.min(250, mp[1]))) : 170, hold = tr(fine ? 'ЗАЖМИ МЫШЬ ИЛИ ПРОБЕЛ И ДЕРЖИ.' : 'ПРИЖМИ ПАЛЕЦ И ДЕРЖИ.');
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (ex === 'breath') { dv6Ring(c, mx, my, q.ph === 'done' ? 1 : q.hold, q.ph === 'done');
      if (q.ph === 'intro') { dv5Plate(c, tr('ГОЛОВА ГОРЯЧАЯ. ПЯТЬ ДЛИННЫХ ВЫДОХОВ.'), 40, '#fee761'); dv5Plate(c, hold, 268, '#8be9fd'); }
      else if (q.ph === 'out') { dv5Plate(c, tr('ВЫДОХ'), 40, '#2ce8f5', null, 14); dv5Plate(c, q.down ? tr('ОСТАЛОСЬ ВЫДОХОВ:') + ' ' + (DV6NB - q.n) : hold, 268, '#8be9fd'); }
      else if (q.ph === 'in') { dv5Plate(c, tr('ВДОХ'), 40, '#c0cbdc', null, 14); dv5Plate(c, tr('ОТПУСТИ ПАЛЕЦ. ОСТАЛОСЬ ВЫДОХОВ:') + ' ' + (DV6NB - q.n), 268, '#c0cbdc'); }
      else dv5Plate(c, tr('ГОЛОВА ХОЛОДНАЯ'), 40, '#63c74d', null, 14); }
    else if (ex === 'reset') { var st = q.ph === 'move' ? 1 : q.ph === 'out' ? 2 : q.ph === 'word' ? 3 : 0;
      if (q.ph === 'intro') dv5Plate(c, tr('ПОСЛЕ ОШИБКИ: ДВИЖЕНИЕ, ВЫДОХ, СЛОВО.'), 40, '#fee761');
      else if (q.ph === 'missed') dv5Plate(c, tr('МИМО'), 150, '#e43b44', null, 14);
      else if (st) { dv5Plate(c, st + '. ' + tr(['ДВИЖЕНИЕ', 'ВЫДОХ', 'СЛОВО'][st - 1]), 40, '#fee761', null, 14); dv5Plate(c, tr(st === 1 ? (fine ? 'НАЖМИ: СТУК КЛЮШКОЙ ПО ЛЬДУ' : 'КОСНИСЬ: СТУК КЛЮШКОЙ ПО ЛЬДУ') : st === 2 ? (fine ? 'ЗАЖМИ МЫШЬ ИЛИ ПРОБЕЛ И ДЕРЖИ.' : 'ПРИЖМИ ПАЛЕЦ И ДЕРЖИ.') : 'ОТПУСТИ И СКАЖИ СВОЁ СЛОВО'), 268, '#8be9fd'); if (st > 1) dv6Ring(c, mx, my, q.hold, st === 3); }
      if (q.wordT > 0) { dv5Plate(c, q.word, 140, '#63c74d', null, 14); dv5Plate(c, tr('ПЕРЕЗАГРУЗКА:') + ' ' + dv6Sec(q.last), 268, '#c0cbdc'); }
      if (q.ph !== 'intro') dv5Plate(c, q.n + ' / ' + DV6NR, 6, '#c0cbdc'); }
    else if (ex === 'critic') {
      if (q.ph === 'intro') dv5Plate(c, tr('КРИТИК ЛЕЗЕТ В ГОЛОВУ.'), 40, '#fee761');
      else if (q.ph === 'run') dv5Plate(c, q.down ? tr('ВЫДОХ') : hold, 268, '#8be9fd', null, q.down ? 14 : 8);
      else if (q.ph === 'gone') dv5Plate(c, tr(q.down ? 'МЫСЛИ УЛЕТЕЛИ. ОТПУСТИ ПАЛЕЦ.' : 'ОН ПИШЕТ. ТЫ СМОТРИШЬ НА ШАЙБУ.'), 268, '#63c74d');
      else dv5Plate(c, tr('ОН ПИШЕТ. ТЫ СМОТРИШЬ НА ШАЙБУ.'), 268, '#63c74d');
      dv5Plate(c, tr('НА ТРИБУНУ:') + ' ' + q.n + ' / ' + DV6NC, 6, '#c0cbdc'); }
    c.restore(); }
  function dv6Draw() { var D = DV6, q = D && D.q, hc = null; if (!q) return; D.n++; dv6Title(); var t0 = performance.now();
    if (!D.err) { var r0 = Math.random, h0 = DV3.opt.hold; Math.random = dvRnd; DV3.opt.hold = 1;
      try { hc = DV3.frame(dv6View(q)); } catch (e) { D.err = String(e && e.stack || e); try { DV3.stop(); } catch (x) {} hc = null; } finally { Math.random = r0; DV3.opt.hold = h0; } }
    if (hc) { D.nul = 0; D.deep = true; dv6Hud(hc, q); }
    else { D.deep = false; D.nul++; var c = D.cx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#181425'; c.fillRect(0, 0, 320, 500); if (D.err || D.nul >= 90) { var bk = img('yard_rink.png'); if (bk) c.drawImage(bk, 0, DV5Y - 100); dv6Hud(c, q); } }   /* слой пропал (видеокарта сбросила рисунок): упражнение идёт дальше на простом виде двора */
    var ms = performance.now() - t0; D.ms += ms; D.msN++; if (ms > D.msW) D.msW = ms; }
  // ---------- экран «Клюшка и краги»: список и примерка от первого лица
  function dv6GearDraw() { var D = DV6, el = document.getElementById('dv6gear'), p = dv6Pick(), tryS = D.tryS || p[0].id, tryG = D.tryG || p[1].id, h = '', col = function (L, kind, cur, tryId, ttl) { var s = '<div class="dv6-col"><h4>' + tr(ttl) + '</h4>'; L.forEach(function (it) { var ok = dv6Open1(it); s += '<button type="button" class="dv6-it' + (ok ? '' : ' dv6-it--lock') + (tryId === it.id ? ' dv6-it--try' : '') + '" data-k="' + kind + '" data-g="' + it.id + '" aria-pressed="' + (cur === it.id) + '"><canvas width="22" height="22" data-i="' + kind + it.id + '"></canvas><span>' + tr(it.n) + '</span></button>'; }); return s + '</div>'; };
    var it = D.sel ? dv6Find(D.sel.charAt(0) === 's' ? DV6STK : DV6GLV, D.sel) : null, info;
    if (!it) info = '<b>' + tr('Только внешний вид.') + '</b> ' + tr('На бросок и голову вещи не влияют. Открываются игрой.');
    else if (dv6Open1(it)) info = '<b>' + tr(it.n) + '.</b> ' + tr(it.d) + ' ' + tr('Надето.');
    else info = '<b>' + tr(it.n) + '.</b> ' + tr(it.d) + ' <i>' + tr('Закрыто.') + ' ' + tr(DV6NEED[it.need[0]]) + ': ' + Math.min(dv6Have(it.need[0]), it.need[1]) + ' ' + tr('из') + ' ' + it.need[1] + '.</i>';
    h = '<div class="dv6-cols">' + col(DV6STK, 's', p[0].id, tryS, 'КЛЮШКА') + col(DV6GLV, 'g', p[1].id, tryG, 'КРАГИ') + '</div><p class="dv6-info">' + info + '</p>';
    el.innerHTML = h; el.hidden = false; DV6STK.concat(DV6GLV).forEach(function (q, i) { var kind = i < DV6STK.length ? 's' : 'g', cv = el.querySelector('canvas[data-i="' + kind + q.id + '"]'); if (cv) dv6Icon(cv, q, kind, DV6KIT); });
    D.try = dv6Mk(dv6Find(DV6STK, tryS), dv6Find(DV6GLV, tryG)) || { key: 's0g0', stick: null, glove: null }; }
  /* нажатие на вещь: открытая надевается, закрытую можно только примерить (пока экран открыт) */
  function dv6GearTap(kind, id) { var D = DV6; if (!D || D.mode !== 'gear') return; var it = dv6Find(kind === 's' ? DV6STK : DV6GLV, id); D.sel = it.id; if (dv6Open1(it)) dv6Set(kind, it.id); if (kind === 's') D.tryS = it.id; else D.tryG = it.id; dv6GearDraw(); }
  if (typeof window !== 'undefined') { window.__dv6 = { open: function (m, o) { o = o || {}; var ok = dv6Open(m); if (ok && o.manual) DV6.manual = true; return ok; }, close: dv6Close, act: dv6Act, gear: dv6Gear, pick: function () { var p = dv6Pick(); return [p[0].id, p[1].id]; }, set: dv6Set, tap: dv6GearTap, have: dv6Have, ads: function () { var a = dv6Ads(); return a ? { key: a.key, places: a.places, n: DVADS.signs.length } : null; }, adsTable: DVADS, adsReset: function () { DV6AD.key = ''; }, manual: function (v) { if (DV6) DV6.manual = !!v; },
      /* для проверок: надеть вещи без условий (в сохранение не пишется) */
      force: function (s, g) { if (!s && !g) { DV6G.force = null; return null; } var a = dv6Find(DV6STK, s || 's0'), b = dv6Find(DV6GLV, g || 'g0'); DV6G.force = { v: dv6Mk(a, b) }; return a.id + b.id; },
      items: function () { var f = function (it) { return { id: it.id, n: it.n, open: dv6Open1(it), need: it.need, have: it.need ? dv6Have(it.need[0]) : 0 }; }; return { s: DV6STK.map(f), g: DV6GLV.map(f) }; },
      down: function () { var q = DV6 && DV6.q; if (!q || DV6.card) return false; q.down = true; q.taps++; return true; }, up: function () { var q = DV6 && DV6.q; if (q) q.down = false; return !!q; },
      step: function (n, nodraw) { var D = DV6; if (!D || !D.q) return null; for (var i = 0; i < (n || 1) && DV6 && !D.card; i++) dv6Step(D.q, DV6DT); if (DV6 && !nodraw) dv6Draw(); return window.__dv6.st(); },
      perf: function (reset) { var D = DV6; if (!D) return null; var o = { ms: D.msN ? D.ms / D.msN : 0, worst: D.msW, n: D.msN }; if (reset) { D.ms = 0; D.msN = 0; D.msW = 0; } return o; },
      texts: function () { var L = ['КЛЮШКА И КРАГИ:', 'КЛЮШКА И КРАГИ', 'КЛЮШКА', 'КРАГИ', 'Только внешний вид.', 'На бросок и голову вещи не влияют. Открываются игрой.', 'Надето.', 'Закрыто.', 'из', 'ХОЛОДНАЯ ГОЛОВА', '1 мин', 'Три коротких упражнения от первого лица. Меньше минуты каждое.', 'Очков и наград за это нет. Это тренировка головы.', 'ВО ДВОР', 'ГОТОВО', 'Пять выдохов. Голова холодная.', 'Так же можно дышать перед броском: палец держи и дыши.', 'Ошибка осталась в прошлой смене. Ты снова здесь.', 'Лучшая перезагрузка:', 'Критик пишет в блокнот. Ты смотришь на шайбу.', 'Мысль не прогоняют. Её отпускают выдохом.', 'ЕЩЁ РАЗ', 'ДРУГОЕ УПРАЖНЕНИЕ', 'ПАУЗА', 'ПРОДОЛЖИТЬ',
          'ЗАЖМИ МЫШЬ ИЛИ ПРОБЕЛ И ДЕРЖИ.', 'ПРИЖМИ ПАЛЕЦ И ДЕРЖИ.', 'ГОЛОВА ГОРЯЧАЯ. ПЯТЬ ДЛИННЫХ ВЫДОХОВ.', 'ВЫДОХ', 'ВДОХ', 'ОСТАЛОСЬ ВЫДОХОВ:', 'ОТПУСТИ ПАЛЕЦ. ОСТАЛОСЬ ВЫДОХОВ:', 'ГОЛОВА ХОЛОДНАЯ', 'ПОСЛЕ ОШИБКИ: ДВИЖЕНИЕ, ВЫДОХ, СЛОВО.', 'МИМО', 'ДВИЖЕНИЕ', 'СЛОВО', 'НАЖМИ: СТУК КЛЮШКОЙ ПО ЛЬДУ', 'КОСНИСЬ: СТУК КЛЮШКОЙ ПО ЛЬДУ', 'ОТПУСТИ И СКАЖИ СВОЁ СЛОВО', 'ПЕРЕЗАГРУЗКА:', 'КРИТИК ЛЕЗЕТ В ГОЛОВУ.', 'МЫСЛИ УЛЕТЕЛИ. ОТПУСТИ ПАЛЕЦ.', 'ОН ПИШЕТ. ТЫ СМОТРИШЬ НА ШАЙБУ.', 'НА ТРИБУНУ:', 'Здесь'], k;
        DV6STK.concat(DV6GLV).forEach(function (q) { L.push(q.n); L.push(q.d); }); for (k in DV6NEED) L.push(DV6NEED[k]); for (k in DV6EX) L = L.concat(DV6EX[k]); return L.map(function (t) { return [t, tr(t)]; }); },
      st: function () { var D = DV6, q = D && D.q; if (!D) return null; return { mode: D.mode, card: D.card, deep: D.deep, err: D.err, n: D.n, title: D.title, sel: D.sel, try: D.try ? D.try.key : '', q: q ? { ex: q.ex, ph: q.ph, t: q.t, T: q.T, heat: q.heat, breath: q.breath, hold: q.hold, n: q.n, down: q.down, off: q.crit.off, critN: q.crit.n, best: q.best, last: q.last, word: q.wordT > 0 ? q.word : '', puck: q.puck.s } : null }; } };
    if (window.__dive) { window.__dive.w5 = function () { return DV3.w5(); }; window.__dive.opt = function (k, v) { DV3.opt[k] = v; }; } }
