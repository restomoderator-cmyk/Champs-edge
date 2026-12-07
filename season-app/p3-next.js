  /* ---------- Своя механика третьего пути (решение владельца, 7 декабря) ----------
     Соблазн снова стать «Метеором» теперь есть прямо на льду.
     1. Кнопка «МЕТЕОР» (с матча 45, после афиши). Нажал: ближайший бросок за шесть секунд почти наверняка гол.
        Цена объявлена до первой игры и на самой кнопке: партнёры 40 секунд не открываются, голова Малого греется, его рост откатывается на шаг.
     2. Рост Малого. Каждый голевой пас в третьем пути растит его (два паса: ступень, всего пять). В плей-офф выросший Малой
        иногда забивает сам, даже когда вратарь ждал пас. Шанс объявлен перед матчем.
     3. Финал (матч 60). Вратаря пробивает только холодная голова. Кнопки «Метеор» в финале нет. Правило объявлено перед матчем.
     Скрытой подкрутки нет: всё, что меняет игру, написано на экране. Автопроверка играет без кнопки. */
  var P3PO = [55, 56, 57, 58, 60], P3FIN = 60;
  function p3On() { return !!M && typeof pxPath === 'function' && pxPath(M.id) === 3; }
  function p3Grow() { return Math.min(5, Math.floor(((S.p3 || {}).feed || 0) / 2)); }
  function p3MetOn() { return p3On() && M.id >= 45 && M.id !== P3FIN && !SIM; }
  function p3Btn() { return p3MetOn() ? '<button type="button" id="metbtn" data-act="meteor" aria-label="Метеор: сольный проход. Партнёры перестают открываться, голова Малого греется" style="position:absolute;left:6px;top:6px;z-index:4;font:8px \'Press Start 2P\',monospace;padding:8px 6px;background:#181425;color:#fee761;border:2px solid #fee761;line-height:1.4;text-align:center">МЕТЕОР<br><span id="metcap" style="color:#8b9bb4;font-size:6px">САМ</span></button>' : ''; }
  function p3BtnCap() { var e = document.getElementById('metcap'), g = G; if (!e || !g) return; var left = Math.ceil((g.metCd || 0) - g.T); e.textContent = g.metT > g.T ? 'БРОСАЙ' : left > 0 ? left + ' С' : 'САМ'; e.parentNode.style.opacity = left > 0 && !(g.metT > g.T) ? '0.45' : '1'; }
  function p3Meteor() {
    var g = G; if (!g || !p3MetOn() || g.pause > 0 || g.so) return;
    if (g.metCd > g.T) return say('МЕТЕОР ОТДЫХАЕТ', '#8b9bb4', 1.2, 'ЕЩЁ ' + Math.ceil(g.metCd - g.T) + ' С');
    var p = P3(); p.met = (p.met || 0) + 1; p.feed = Math.max(0, (p.feed || 0) - 2); g.metN = (g.metN || 0) + 1;
    g.metT = g.T + 6; g.metCd = g.T + 45; g.metNo = g.T + 40; if (M.mateHead) g.mheat = Math.min(1, g.mheat + 0.3);
    if (g.play && !g.play.pass) g.play = null;
    say('МЕТЕОР', '#fee761', 1.8, 'БРОСАЙ САМ. ПАРТНЁРЫ ВСТАЛИ' + (M.mateHead ? ', ГОЛОВА МАЛОГО ГРЕЕТСЯ' : '')); buzz([20, 30, 20]); save(); log(M.id, 'meteor', { n: g.metN, all: p.met }); p3BtnCap();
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
  function p3About() {
    if (!p3On()) return ''; var s = '', gr = p3Grow();
    if (M.id === P3FIN) return ' Правило финала: этого вратаря пробивает только холодная голова. Бросок с тёплой или горячей головой он ловит всегда. Кнопки «Метеор» сегодня нет.';
    if (M.id >= 45) s += ' Слева вверху кнопка «МЕТЕОР»: бросок за шесть секунд почти наверняка гол. Цена: партнёры 40 секунд не открываются, голова Малого греется, его рост откатывается на шаг.';
    if (P3PO.indexOf(M.id) >= 0 && gr > 0) s += ' Малой вырос на ' + gr + ' из 5: с шансом ' + gr * 10 + '% он забивает сам, даже когда вратарь ждал пас.';
    else if (M.id >= 43) s += ' Каждый твой голевой пас растит Малого: сейчас ' + gr + ' из 5.';
    return s;
  }
  function p3Sum() {
    var p = S.p3 || {}, gr = p3Grow(), mt = p.met || 0;
    return '<section class="panel"><h2 class="h2">МЕТЕОР И МАЛОЙ</h2><div class="stats"><span>Малой вырос на твоих пасах</span><b>' + gr + ' из 5</b><span>Метеором ты выходил</span><b>' + mt + ' раз</b></div><p>' +
      (mt === 0 ? 'Афиши обещали городу Метеора. Город его так и не дождался. Зато дождался команды.' : mt <= 4 ? 'Пару раз ты всё-таки дал трибунам Метеора. Малой это видел. Видел и то, что ты каждый раз возвращался в пас.' : 'Трибуны получили своего Метеора. Малой смотрел на это с лавки и учился тому, чему ты учить не собирался.') + '</p></section>';
  }
  if (typeof setInterval === 'function') setInterval(function () { if (view === 'play' && G && !SIM) p3BtnCap(); }, 400);
  function p3Act(a) { if (a === 'meteor') { p3Meteor(); return true; } return false; }
  if (typeof window !== 'undefined') window.__p3 = { grow: p3Grow, on: p3MetOn, st: function () { return S.p3; }, shot: p3Shot, cold: p3Cold, goal: p3GoalSay, sum: p3Sum, about: p3About, mal: p3MalGoal };
