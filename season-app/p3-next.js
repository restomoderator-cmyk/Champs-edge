  /* ---------- Своя механика третьего пути (решение владельца, 7 декабря) ----------
     Соблазн снова стать «Метеором» теперь есть прямо на льду.
     1. Кнопка «МЕТЕОР» (с матча 45, после афиши). Нажал: ближайший бросок за шесть секунд почти наверняка гол.
        Цена объявлена в матче 45 и написана на самой кнопке: своя голова греется, партнёры 40 секунд не открываются, голова Малого греется, его рост откатывается на шаг.
        Счётчик нажатий лежит в S.p3.metN, ответ про афишу (матч 45) в S.p3.post. Старое общее поле S.p3.met больше не пишется: из него один раз читается запасное значение.
     2. Рост Малого. Каждый голевой пас в третьем пути растит его (два паса: ступень, всего пять). В плей-офф выросший Малой
        иногда забивает сам, даже когда вратарь ждал пас. Шанс объявлен перед матчем.
     3. Финал (матч 60). Вратаря пробивает только холодная голова. Кнопки «Метеор» в финале нет. Правило объявлено перед матчем.
     Скрытой подкрутки нет: всё, что меняет игру, написано на экране. Автопроверка играет без кнопки. */
  var P3PO = [55, 56, 57, 58, 60], P3FIN = 60;
  function p3On() { return !!M && typeof pxPath === 'function' && pxPath(M.id) === 3; }
  function p3Grow() { return Math.min(5, Math.floor(((S.p3 || {}).feed || 0) / 2)); }
  function p3MetOn() { return p3On() && M.id >= 45 && M.id !== P3FIN && !M.record && !SIM; }
  // сколько раз нажат «Метеор». В старых сохранениях счётчик лежал в том же поле, что и ответ про афишу: вычитаем его
  function p3MetN() { var p = S.p3 || {}; if (p.metN != null) return p.metN; var po = (S.di || {}).poster; return Math.max(0, (p.met || 0) - (po == null ? 0 : po)); }
  var P3COST = '<span style="color:#fee761">сам забью, 6 с</span><br>цена: голова +,<br>пас −40 с, Малой −1';
  // круг 11: кнопка не закрывает подсказку и имя говорящего: верхняя строка и реплики встают сбоку от неё (P3BOX: место кнопки в координатах льда). Поверх вставок, паузы и стычки кнопки нет
  var P3BOX = null;
  function p3Frame(g, ov) { var b = document.getElementById('metbtn'); if (!b) { P3BOX = null; return; } var hide = !!ov; if (b.hidden !== hide) b.hidden = hide; if (hide) { P3BOX = null; return; } if (!P3BOX || !(g.p3bT > g.T)) { g.p3bT = g.T + 0.5; try { var r = b.getBoundingClientRect(), c = cv.getBoundingClientRect(), kx = c.width / (W + 2 * EX), ky = c.height / H; P3BOX = r.width && c.width ? [(r.left - c.left) / kx - EX - 2, (r.top - c.top) / ky - 2, (r.right - c.left) / kx - EX + 3, (r.bottom - c.top) / ky + 3] : null; } catch (e) { P3BOX = null; } }
    if (!(S.tips || {}).met3 && g.lesson >= 9 && g.pause <= 0 && g.tipQ && g.puck && g.puck.s === 'ready' && !M.noHints) { S.tips = S.tips || {}; S.tips.met3 = 1; save(); g.tipQ.push({ a: 'КНОПКА «МЕТЕОР»', b: 'Нажал: шесть секунд бросаешь сам, и это почти наверняка гол. Цена: твоя голова греется, партнёры 40 секунд не открываются, а Малой теряет шаг роста. Кнопка стоит ' + (S.lefty ? 'справа' : 'слева') + ' вверху.', t: 8, hold: 1 }); } }
  // свободная полоса по ширине для надписи на высоте y..y+h: [левый край, правый край]
  function p3Span(y, h) { var b = P3BOX, a = [2 - EX, W - 2 + EX]; if (!b || y > b[3] || y + h < b[1]) return a; if (b[0] < W / 2) a[0] = b[2] + 2; else a[1] = b[0] - 2; return a; }
  // кнопка: название 11 px, цена и отсчёт на ней же. У левши кнопка справа (текст карточки переворачивается сам)
  function p3Btn() { return p3MetOn() ? '<button type="button" id="metbtn" data-act="meteor" aria-label="Метеор: сольный проход. Цена: твоя голова греется, партнёры 40 секунд не открываются, голова Малого греется, его рост откатывается на шаг" style="position:absolute;' + (S.lefty ? 'right' : 'left') + ':6px;top:6px;z-index:4;min-width:92px;min-height:44px;padding:7px 6px 5px;background:#181425;color:#fee761;border:2px solid #fee761;text-align:center"><b style="display:block;font:400 11px/1.5 \'Press Start 2P\',monospace">МЕТЕОР</b><span id="metcap" style="display:block;font:15px/1.05 Handjet,\'Arial Narrow\',sans-serif;color:#dfe9f5">' + P3COST + '</span></button>' : ''; }
  // подпись: цена, пока готов; «бросай», пока идёт окно; отсчёт, пока отдыхает. На отдыхе кнопка не ловит касания: палец проходит на лёд
  function p3BtnCap() { var e = document.getElementById('metcap'), g = G; if (!e || !g) return; var b = e.parentNode, left = Math.ceil((g.metCd || 0) - g.T), on = g.metT > g.T, rest = left > 0 && !on, t = on ? 'БРОСАЙ САМ!' : rest ? 'отдыхает:<br>ещё ' + left + ' с' : g.metLate > g.T ? 'до сирены<br>меньше 6 с' : P3COST;
    if (e.getAttribute('data-t') !== t) { e.setAttribute('data-t', t); e.innerHTML = t; } b.style.opacity = rest ? '0.55' : '1'; b.style.pointerEvents = rest ? 'none' : 'auto'; }
  function p3Meteor() {
    var g = G; if (!g || !p3MetOn() || g.pause > 0 || g.so) return;
    if (g.metT > g.T) return;
    if (g.metCd > g.T) { if (!g.metRest) { g.metRest = 1; say('МЕТЕОР ОТДЫХАЕТ', '#8b9bb4', 1.2, 'ОТСЧЁТ НА КНОПКЕ'); } return p3BtnCap(); }
    // окно шесть секунд: под самую сирену не начинается и ничего не стоит
    if (g.segLen && g.segLen - g.t < 6) { g.metLate = g.T + 2; return p3BtnCap(); }
    var p = P3(); p.metN = p3MetN() + 1; p.feed = Math.max(0, (p.feed || 0) - 2); g.metN = (g.metN || 0) + 1;
    // цена есть всегда, даже когда рост Малого на нуле: своя голова греется на четверть шкалы
    g.metT = g.T + 6; g.metCd = g.T + 45; g.metNo = g.T + 40; g.heat = Math.min(1, g.heat + 0.25); if (M.mateHead) g.mheat = Math.min(1, g.mheat + 0.3);
    if (g.play && !g.play.pass) g.play = null;
    say('МЕТЕОР', '#fee761', 1.8, 'БРОСАЙ САМ. ГОЛОВА ГРЕЕТСЯ, ПАРТНЁРЫ ВСТАЛИ'); buzz([20, 30, 20]); save(); log(M.id, 'meteor', { n: g.metN, all: p.metN }); p3BtnCap();
  }
  // бросок под «Метеором»: 85% верный гол в свободный угол
  function p3Shot(g) { g.metShot = 0; if (!(g.metT > g.T)) return false; g.metT = 0; if (Math.random() >= 0.85) return false; g.metShot = 1; return true; }
  function p3GoalSay(g, p) {
    if (g.metShot) { g.metShot = 0; say('МЕТЕОР!', '#fee761', 1.8, 'ТРИБУНЫ РЕВУТ. ПАРТНЁРЫ СМОТРЯТ'); return true; }
    if (p.assist && p3On() && !SIM) { var was = p3Grow(), q = P3(); q.feed = (q.feed || 0) + 1; save(); var now = p3Grow();
      if (g.malSelf) say('МАЛОЙ РЕШИЛ САМ!', '#2ce8f5', 1.8, 'ВРАТАРЬ ЖДАЛ ПАС. ОН ВСЁ РАВНО ЗАБИЛ');
      else say('ГОЛЕВОЙ ПАС!', '#2ce8f5', 1.8, now > was ? 'МАЛОЙ РАСТЁТ: ' + now + ' ИЗ 5' : 'МАЛОЙ РАСТЁТ НА ТВОИХ ПАСАХ');
      g.malSelf = 0; log(M.id, 'mal_feed', { feed: q.feed, grow: now }); return true; }
    return false;
  }
  // плей-офф: выросший Малой иногда забивает сам
  function p3MalGoal() { if (!p3On() || SIM || P3PO.indexOf(M.id) < 0) return false; var ok = Math.random() < 0.1 * p3Grow(); if (ok) G.malSelf = 1; return ok; }
  function p3NoPlay() { return !!G && G.metNo > G.T; }
  // финал: вратаря пробивает только холодная голова
  function p3Cold(g) { return p3On() && M.id === P3FIN && !g.so && g.heat >= 0.33; }
  function p3ColdSay(g) { say('СЕЙВ', '#e43b44', 1.6, 'ЭТОГО ВРАТАРЯ ПРОБИВАЕТ ТОЛЬКО ХОЛОДНАЯ ГОЛОВА'); }
  // карточка перед матчем. «Метеор» объясняется один раз, в матче 45: дальше цена написана на самой кнопке. Рост Малого объясняется в матче 44, шанс его гола объявляется в каждом матче плей-офф
  function p3About() {
    if (!p3On()) return ''; var s = '', gr = p3Grow();
    if (M.id === P3FIN) return ' Правило финала: их вратаря пробивает только холодная голова. Тёплую и горячую он ловит всегда. Кнопки «Метеор» сегодня нет.';
    if (M.id === 44) s += ' Новое: каждый твой голевой пас растит Малого.';
    if (M.id === 45) s += ' Новое: слева вверху кнопка «МЕТЕОР». Нажал: бросок за 6 секунд почти наверняка гол. Цена: твоя голова греется, партнёры 40 секунд не открываются, Малой теряет шаг роста.';
    if (P3PO.indexOf(M.id) >= 0 && gr > 0) s += ' Малой вырос на ' + gr + ' из 5: с шансом ' + gr * 10 + '% он забьёт сам.';
    return s;
  }
  function p3Sum() {
    var p = S.p3 || {}, gr = p3Grow(), mt = p3MetN(), po = p.post != null ? p.post : (S.di || {}).poster, k = mt % 100, j = mt % 10;
    return '<section class="panel"><h2 class="h2">МЕТЕОР И МАЛОЙ</h2><div class="stats"><span>' + (gr > 0 ? 'Малой вырос на твоих пасах на льду' : 'Рост Малого от твоих пасов на льду') + '</span><b>' + (gr > 0 ? gr + ' из 5' : 'пока нет') + '</b><span>Кнопку «Метеор» ты нажал</span><b>' + mt + (j >= 2 && j <= 4 && !(k > 10 && k < 15) ? ' раза' : ' раз') + '</b></div><p>' +
      (mt === 0 ? (po === 0 ? 'Афиши с Метеором ты попросил снять. Город увидел команду.' : 'Афиши обещали городу Метеора. Город дождался команды.') : mt === 1 ? 'Один раз трибуны получили Метеора. Малой видел и это, и как ты вернулся в пас.' : mt <= 4 ? 'Пару раз трибуны получили Метеора. Малой видел и это, и как ты возвращался в пас.' : 'Трибуны получили своего Метеора. Малой смотрел с лавки и учился тому, чему ты учить не собирался.') + '</p></section>';
  }
  if (typeof setInterval === 'function') setInterval(function () { if (view === 'play' && G && !SIM) p3BtnCap(); }, 400);
  function p3Act(a) { if (a === 'meteor') { p3Meteor(); return true; } if (a === 'pxfame' && typeof pxFameTap === 'function') { pxFameTap(); return true; } if (a === 'pxskip' && typeof pxSkip === 'function') { pxSkip(); return true; } if (a === 'pxjump' && typeof pxJump === 'function') { pxJump(); return true; } if (a === 'px3reel') { if (typeof px3Reel === 'function') px3Reel(); else home(); return true; } return false; }
  if (typeof window !== 'undefined') window.__p3 = { grow: p3Grow, on: p3MetOn, st: function () { return S.p3; }, shot: p3Shot, cold: p3Cold, goal: p3GoalSay, sum: p3Sum, about: p3About, mal: p3MalGoal, metN: p3MetN };
