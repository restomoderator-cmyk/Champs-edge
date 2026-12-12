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
  var P3COST = '', P3LATE3 = 20; function p3Late(g) { return Math.min(P3LATE3, Math.round(((g && g.segLen) || 40) / 2)); } /* круг 13: третий Метеор закрыт в последние 20 секунд периода, но не больше половины периода: на длинной площадке период идёт 20 секунд, и буквальное правило закрыло бы третий Метеор совсем (вопрос владельцу записан в PLAN.md) */ /* круг 12: на кнопке только «МЕТЕОР», без описания (просьба владельца). Цена объяснена в карточке матча 45 */
  // круг 11: кнопка не закрывает подсказку и имя говорящего: верхняя строка и реплики встают сбоку от неё (P3BOX: место кнопки в координатах льда). Поверх вставок, паузы и стычки кнопки нет
  var P3BOX = null;
  function p3Frame(g, ov) { var b = document.getElementById('metbtn'); if (!b) { P3BOX = null; return; } var hide = !!ov; if (b.hidden !== hide) b.hidden = hide; if (hide) { P3BOX = null; return; } if (!P3BOX || !(g.p3bT > g.T)) { g.p3bT = g.T + 0.5; try { var r = b.getBoundingClientRect(), c = cv.getBoundingClientRect(), kx = c.width / (W + 2 * EX), ky = c.height / H; P3BOX = r.width && c.width ? [(r.left - c.left) / kx - EX - 2, (r.top - c.top) / ky - 2, (r.right - c.left) / kx - EX + 3, (r.bottom - c.top) / ky + 3] : null; } catch (e) { P3BOX = null; } }
    if (!(S.tips || {}).met3 && g.lesson >= 9 && g.pause <= 0 && g.tipQ && g.puck && g.puck.s === 'ready' && !M.noHints) { S.tips = S.tips || {}; S.tips.met3 = 1; save(); g.tipQ.push({ a: 'КНОПКА «МЕТЕОР»', b: 'Нажал: шесть секунд бросаешь сам, и это почти наверняка гол. Цена приходит после броска: головы кипят у всех, трибуны долго скандируют, партнёры до конца периода играют без тебя, а Малой теряет шаг роста. Шесть секунд после Метеора «Характер» голову не остудит. Второй Метеор за матч кончится стычкой, третий удалением до конца периода, поэтому третий нельзя включить, когда до сирены меньше ' + p3Late(g) + ' секунд. Кнопка заполняется, как шкала: полная готова. Она стоит ' + (S.lefty ? 'справа' : 'слева') + ' вверху.', t: 8, hold: 1 }); } }
  // свободная полоса по ширине для надписи на высоте y..y+h: [левый край, правый край]
  function p3Span(y, h) { var b = P3BOX, a = [2 - EX, W - 2 + EX]; if (!b || y > b[3] || y + h < b[1]) return a; if (b[0] < W / 2) a[0] = b[2] + 2; else a[1] = b[0] - 2; return a; }
  // круг 13 (решение владельца): на кнопке только слово «МЕТЕОР», без подписи и отсчёта. Кнопка сама заполняется как шкала: полная и жёлтая готова, тёмная наполняется, пока Метеор отдыхает, голубая убывает, пока идёт окно. У левши кнопка справа
  function p3Btn() { var lb = 'display:block;width:88px;font:400 11px/40px \'Press Start 2P\',monospace;text-align:center;white-space:nowrap'; return p3MetOn() ? '<button type="button" id="metbtn" data-act="meteor" aria-label="Метеор: шесть секунд бросаешь сам. Цена приходит после броска" style="position:absolute;' + (S.lefty ? 'right' : 'left') + ':6px;top:6px;z-index:4;width:92px;height:44px;padding:0;overflow:hidden;background:#181425;border:2px solid #fee761;text-align:left"><b id="metcap" style="' + lb + ';color:#fee761">МЕТЕОР</b><i id="metfill" style="position:absolute;left:0;top:0;bottom:0;width:100%;overflow:hidden;background:#fee761"><b style="' + lb + ';color:#181425">МЕТЕОР</b></i></button>' : ''; }
  // шкала кнопки: надпись на заполненной части тёмная, на пустой светлая. На отдыхе кнопка не ловит касания: палец проходит на лёд
  function p3BtnCap() { var b = document.getElementById('metbtn'), f = document.getElementById('metfill'), c = document.getElementById('metcap'), g = G; if (!b || !f || !c || !g) return;
    var on = g.metT > g.T, left = (g.metCd || 0) - g.T, rest = left > 0 && !on, k = on ? Math.max(0, (g.metT - g.T) / 6) : rest ? Math.max(0, 1 - left / 45) : 1, st = on ? 'on' : rest ? 'rest' : 'ok';
    f.style.width = (k * 100).toFixed(1) + '%'; if (b.getAttribute('data-s') !== st) { b.setAttribute('data-s', st); f.style.background = on ? '#2ce8f5' : rest ? '#b8912a' : '#fee761'; c.style.color = on ? '#2ce8f5' : '#fee761'; b.style.borderColor = on ? '#ffffff' : rest ? '#b8912a' : '#fee761'; b.style.pointerEvents = rest ? 'none' : 'auto'; } }
  function p3Meteor() {
    var g = G; if (!g || !p3MetOn() || g.pause > 0 || g.so || g.r12out || g.r12sg || g.r12b || g.fight) return;
    if (g.metT > g.T) return;
    if (g.metCd > g.T) { if (!g.metRest) { g.metRest = 1; say('МЕТЕОР ОТДЫХАЕТ', '#8b9bb4', 1.2, 'КНОПКА ЗАПОЛНЯЕТСЯ, КАК ШКАЛА'); } return p3BtnCap(); }
    // окно шесть секунд: под самую сирену не начинается и ничего не стоит
    /* круг 13: третий Метеор за матч кончается удалением до конца периода, поэтому в последние 20 секунд периода он не включается (иначе удаление ничего не стоит) */
    if ((g.metN || 0) >= 2 && g.segLen && g.segLen - g.t < p3Late(g)) { if (!(g.metLate > g.T)) say('ТРЕТИЙ МЕТЕОР: ПОЗДНО', '#8b9bb4', 1.8, 'ДО СИРЕНЫ МЕНЬШЕ ' + p3Late(g) + ' СЕКУНД'); g.metLate = g.T + 2; return; }
    if (g.segLen && g.segLen - g.t < 6) { if (!(g.metLate > g.T)) say('МЕТЕОР: ПОЗДНО', '#8b9bb4', 1.4, 'ДО СИРЕНЫ МЕНЬШЕ 6 СЕКУНД'); g.metLate = g.T + 2; return; }
    g.r13g0 = g.goals; g.r13fd = (P3().feed || 0) >= 2 ? 1 : 0;
    var p = P3(); p.metN = p3MetN() + 1; p.feed = Math.max(0, (p.feed || 0) - 2); g.metN = (g.metN || 0) + 1;
    // цена есть всегда, даже когда рост Малого на нуле: своя голова греется на четверть шкалы
    g.metT = g.T + 6; g.metCd = g.T + 45; g.metNo = g.T + 40; g.heat = Math.min(1, g.heat + 0.25); if (M.mateHead) g.mheat = Math.min(1, g.mheat + 0.3);
    g.press *= 0.5; g.r12met = 1; g.r12metT = 0; /* круг 12: соперник отступает, расплата приходит после броска (r12-next.js, r12MetAfter) */
    if (g.play && !g.play.pass) g.play = null;
    say('МЕТЕОР', '#fee761', 1.8, g.metN >= 3 ? 'БРОСАЙ САМ. ЭТО ТРЕТИЙ ЗА МАТЧ: БУДЕТ УДАЛЕНИЕ' : g.metN === 2 ? 'БРОСАЙ САМ. ЭТО ВТОРОЙ ЗА МАТЧ: БУДЕТ СТЫЧКА' : 'БРОСАЙ САМ. СОПЕРНИК ОТСТУПИЛ, ЦЕНА ПОСЛЕ БРОСКА'); g.barkCd = Math.max(g.barkCd || 0, 7); if (g.bark) g.bark.t = 0; /* круг 13: пока идёт Метеор, никто не говорит под руку */ buzz([20, 30, 20]); save(); log(M.id, 'meteor', { n: g.metN, all: p.metN }); p3BtnCap();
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
  function p3MalGoal() { if (!p3On() || SIM || (P3PO.indexOf(M.id) < 0 && !(typeof r12MalK === 'function' && r12MalK() > 0))) return false; var ok = Math.random() < Math.max(0.1 * p3Grow(), typeof r12MalK === 'function' ? r12MalK() : 0); if (ok) G.malSelf = 1; return ok; }
  function p3NoPlay() { return !!G && (G.metNo > G.T || !!G.r12no); } /* круг 12: после Метеора партнёры не открываются до конца периода */
  // финал: вратаря пробивает только холодная голова
  function p3Cold(g) { return p3On() && M.id === P3FIN && !g.so && g.heat >= 0.33; }
  function p3ColdSay(g) { say('СЕЙВ', '#e43b44', 1.6, 'ЭТОГО ВРАТАРЯ ПРОБИВАЕТ ТОЛЬКО ХОЛОДНАЯ ГОЛОВА'); }
  // карточка перед матчем. «Метеор» объясняется один раз, в матче 45: дальше цена написана на самой кнопке. Рост Малого объясняется в матче 44, шанс его гола объявляется в каждом матче плей-офф
  function p3About() {
    if (!p3On()) return ''; var s = '', gr = p3Grow();
    if (M.id === P3FIN) return ' Правило финала: их вратаря пробивает только холодная голова. Тёплую и горячую он ловит всегда. Кнопки «Метеор» сегодня нет.';
    if (M.id === 44) s += ' Новое: каждый твой голевой пас растит Малого.';
    if (M.id === 45) s += ' Новое: слева вверху кнопка «МЕТЕОР». Нажал: бросок за 6 секунд почти наверняка гол, соперник на это время отступает. Цена приходит после броска: головы кипят у тебя и у партнёров, трибуны долго скандируют, до конца периода партнёры играют без тебя, Малой теряет шаг роста. Второй Метеор за матч кончится стычкой, третий удалением до конца периода.';
    if (P3PO.indexOf(M.id) >= 0 && gr > 0) s += ' Малой вырос на ' + gr + ' из 5: с шансом ' + gr * 10 + '% он забьёт сам.';
    return s;
  }
  function p3Sum() {
    var p = S.p3 || {}, gr = p3Grow(), mt = p3MetN(), po = p.post != null ? p.post : (S.di || {}).poster, k = mt % 100, j = mt % 10;
    return '<section class="panel"><h2 class="h2">МЕТЕОР И МАЛОЙ</h2><div class="stats"><span>' + (gr > 0 ? 'Малой вырос на твоих пасах на льду' : 'Рост Малого от твоих пасов на льду') + '</span><b>' + (gr > 0 ? gr + ' из 5' : 'пока нет') + '</b><span>Кнопку «Метеор» ты нажал</span><b>' + mt + (j >= 2 && j <= 4 && !(k > 10 && k < 15) ? ' раза' : ' раз') + '</b></div><p>' +
      (mt === 0 ? (po === 0 ? 'Афиши с Метеором ты попросил снять. Город увидел команду.' : 'Афиши обещали городу Метеора. Город дождался команды.') : mt === 1 ? 'Один раз трибуны получили Метеора. Малой видел и это, и как ты вернулся в пас.' : mt <= 4 ? 'Пару раз трибуны получили Метеора. Малой видел и это, и как ты возвращался в пас.' : 'Трибуны получили своего Метеора. Малой смотрел с лавки и учился тому, чему ты учить не собирался.') + '</p></section>';
  }
  if (typeof setInterval === 'function') setInterval(function () { if (view === 'play' && G && !SIM) p3BtnCap(); }, 150);
  /* ---------- круг 11: последняя атака финала (матч 60) идёт на льду, а не комиксом ----------
     Малой отдаёт тебе, ты отдаёшь Штанге, он попадает в штангу, шайба отскакивает к тебе, ты бьёшь в касание.
     Два нажатия делает сам игрок (пас и бросок), вставки крупным планом: штанга и объятия. Слова зависят от счёта:
     при равном счёте гол победный, при разнице в одну-две шайбы он ставит точку, при большой разнице это просто долг Штанге. */
  var LASAY0 = [['ШТАНГА', 'Я попал в штангу. В финале, в овертайме! Так и запишите на кубке.'], ['ТЫ', 'Без твоей штанги гола бы не было.'], ['ШТАНГА', 'Я с «Малой Медведицы» ждал этого паса. А оказалось, что всю жизнь ждал отскока.'], ['МАЛОЙ', 'А начал всё я. Это тоже запишите.']],
    /* черновик, ждёт утверждения владельца: концовка «бросил сам» */
    LASAY1 = [['ШТАНГА', 'Я был открыт. Я же кричал тебе, ты слышал.'], ['ТЫ', 'Слышал. Я увидел угол и решил бить сам. Кубок наш, а пас остался за мной.'], ['ШТАНГА', 'Ладно. Кубок общий, а должок твой. Я подожду, я привык ждать.'], ['МАЛОЙ', 'А начал всё равно я. Это тоже запишите.']], LASAY = LASAY0;
  function laWant(g) { if (SIM || !M || M.id !== P3FIN || g.laDone || g.so || g.soPend || g.fight || g.dkI || g.cn || g.calm || g.inner || g.puck.s === 'fly' || (g.cele && g.celA > 0)) return false;
    return g.seg === 3 && g.t > 1.5; } /* круг 12: последняя атака идёт только в овертайме, третий период играется до сирены */
  function laStart(g) { var d = g.you - g.riv, ot = g.seg === 3, k = ot ? 'ot' : d === 0 ? 'tie' : d <= 2 ? 'near' : 'far';
    LASAY = LASAY0; g.heat = Math.min(g.heat, 0.3); /* перед решающей атакой герой выдохнул: шкала головы не лежит поверх сцены */ g.laDone = true; g.la = { ph: 0, t: 0, k: k, pk: [84, 318], ml: [70, 330], say: 0, sayT: 0, ins: null, d1: [118, 196], d2: [206, 214] };
    g.play = null; g.defs = []; g.ch = null; g.reb = null; g.puck = { s: 'wait' }; PL = PR = null; g.msgT = 0; g.bark = null; g.barkCd = 30; g.tipQ = []; g.px = 150; g.py = 286; g.mate.x = 252; g.mate.y = 236; g.gx = 160 - GW / 2; g.breathing = false; g.breath = 0; if (typeof breathSound === 'function') breathSound(false);
    g.pauseHold = true; g.pauseAge = 0; g.pause = 8;
    g.pauseText = k === 'far' ? ['ПОСЛЕДНЯЯ СМЕНА СЕЗОНА', 'Счёт уже сделан, кубок ваш. Остался один долг: пас, который ты должен Штанге ещё с «Малой Медведицы».'] : k === 'near' ? ['ПОСЛЕДНЯЯ АТАКА ФИНАЛА', 'До сирены секунды, соперник ещё рядом. Этот гол снимет все вопросы. Шайба у Малого, и он смотрит на тебя.'] : k === 'ot' ? ['ОВЕРТАЙМ. ВЫХОД 2 В 1', 'Кто забьёт, тот и поднимет кубок. Малой отдаёт тебе, справа открывается Штанга. Отдать ему или бросить самому, решаешь ты.'] : ['ПОСЛЕДНЯЯ АТАКА ФИНАЛА', 'Счёт равный, до сирены секунды. Шайба у Малого, и он смотрит на тебя.'];
    log(M.id, 'last_attack', { k: k, sc: g.you + ':' + g.riv }); }
  function laL(a, b, v) { v = Math.max(0, Math.min(1, v)); return a + (b - a) * v; }
  function laE(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function laNext(q, ph) { q.ph = ph; q.t = 0; }
  var LAB = [[14, 402, 140, 58], [166, 402, 140, 58]]; /* кнопки выбора в овертайме: пас Штанге, бросок самому */
  function laTap(pt) { var g = G, q = g && g.la, i; if (!q) return false; if (q.ph === 2 && q.t > 0.15) { if (!pt) return true; for (i = 0; i < 2; i++) if (pt[0] > LAB[i][0] - 4 && pt[0] < LAB[i][0] + LAB[i][2] + 4 && pt[1] > LAB[i][1] - 6 && pt[1] < LAB[i][1] + LAB[i][3] + 6) { q.tap = 1; if (i === 0) { laNext(q, 3); SFX.pass(); } else { q.self = 1; LASAY = LASAY1; laNext(q, 13); } log(M.id, 'last_choice', { pick: i === 0 ? 'pass' : 'self' }); /* круг 13: поле c в журнале занято часами, запись ломала строку */ } } else if (q.ph === 6 && q.t > 0.2) { q.tap = 2; laNext(q, 7); SFX.shot(); } else if (q.ph === 8 && q.sayT > 0.5) { q.say++; q.sayT = 0; } return true; }
  function laStep(dt) { var g = G, q = g.la, sx = g.px + 17, sy = g.py + 19, PO = [NET_R - 1, 86], u;
    if (q.ph === 2) dt *= 0.25; /* круг 12: решение принимается в замедлении */ q.t += dt; g.T += dt; g.dkZ = (g.dkZ || 0) + ((q.ph >= 3 && q.ph <= 7 ? 1 : 0) - (g.dkZ || 0)) * Math.min(1, dt * 5); g.dkFx = 176; g.dkFy = 150;
    // защитники: один идёт на тебя, второй бросает Штангу и тоже едет к шайбе
    q.d1[0] += (g.px - 34 - q.d1[0]) * dt * 0.5; q.d1[1] += (g.py - 46 - q.d1[1]) * dt * 0.5; if (q.ph < 3) { q.d2[0] += (g.px + 44 - q.d2[0]) * dt * 0.45; q.d2[1] += (g.py - 40 - q.d2[1]) * dt * 0.45; }
    var gt = q.ph < 3 ? 158 : q.ph < 8 ? NET_R - 20 : NET_R - 20; g.gx += (gt - GW / 2 - g.gx) * Math.min(1, dt * (q.ph === 3 ? 5 : 2.4));
    if (q.ph === 0) { u = q.t / 0.9; q.ml[0] = laL(70, 84, u); q.ml[1] = laL(330, 318, u); g.py = laL(286, 262, u); q.pk = [q.ml[0] + 16, q.ml[1] + 18]; if (u >= 1) { laNext(q, 1); SFX.pass(); } }
    else if (q.ph === 1) { u = laE(q.t / 0.45); g.py = laL(262, 250, q.t / 0.45); sy = g.py + 19; q.pk = [laL(100, sx, u), laL(336, sy, u)]; if (q.t >= 0.45) laNext(q, 2); }
    else if (q.ph === 2) { q.pk = [sx, sy]; g.mate.y = laL(g.mate.y, 172, dt * 1.6); g.mate.x = laL(g.mate.x, 248, dt * 1.6); }
    else if (q.ph === 13) { q.pk = [sx, sy]; if (q.t >= 0.45) { laNext(q, 14); SFX.shot(); } }
    else if (q.ph === 14) { u = q.t / 0.22; q.pk = [laL(sx, NET_L + 11, u), laL(sy, 78, u)]; if (u >= 1) laGoal(g, q, NET_L + 11); }
    else if (q.ph === 3) { u = laE(q.t / 0.4); q.pk = [laL(sx, g.mate.x - 16, u), laL(sy, g.mate.y + 18, u)]; if (q.t >= 0.4) laNext(q, 4); }
    else if (q.ph === 4) { var a0 = [g.mate.x - 16, g.mate.y + 18]; if (q.t < 0.45) q.pk = a0; else { if (!q.shot) { q.shot = 1; SFX.shot(); } u = (q.t - 0.45) / 0.22; q.pk = [laL(a0[0], PO[0], u), laL(a0[1], PO[1], u)]; if (u >= 1) { laNext(q, 5); SFX.post(); g.shake = 0.35; burst(PO[0], PO[1], 14, ['#fee761', '#ffffff']); q.ins = { k: 'post', t: 0 }; if (typeof buzz === 'function') buzz([30, 20, 30]); } } }
    else if (q.ph === 5) { u = q.t / 1.25; q.pk = [laL(PO[0], sx, laE(u)), laL(PO[1], sy, laE(u)) - Math.sin(Math.min(1, u) * Math.PI) * 12]; if (u >= 1) laNext(q, 6); }
    else if (q.ph === 6) { q.pk = [sx, sy]; if (q.t > 1.3) { laNext(q, 7); SFX.shot(); } }
    else if (q.ph === 7) { u = q.t / 0.2; q.pk = [laL(sx, NET_L + 13, u), laL(sy, 80, u)]; if (u >= 1) laGoal(g, q, NET_L + 13); }
    else if (q.ph === 8) { q.sayT += dt; if (q.t > 1.4 && q.sayT > 3.1) { q.say++; q.sayT = 0; } if (q.t > 1.4 && Math.floor(q.t * 2) % 3 === 0 && Math.random() < 0.3) burst(40 + Math.random() * 240, 40, 3, ['#fee761', '#ffffff', '#e43b44', '#2ce8f5']);
      if (q.say >= LASAY.length) { g.la = null; g.dkZ = 0; if (g.seg === 3) { g.done = true; g.endHow = ' В ОВЕРТАЙМЕ'; g.pause = 1.4; g.pauseText = ['ПОБЕДА В ОВЕРТАЙМЕ', '']; } else g.t = g.segLen; g.puck = { s: 'wait' }; return; } }
    if (q.ins) { q.ins.t += dt; if (q.ins.k === 'post' && q.ins.t > 1.5) q.ins = null; } }
  function laGoal(g, q, gx) { laNext(q, 8); q.pk = null; q.ins = { k: 'hug', t: 0 }; g.you++; g.goals++; g.streak = (g.streak || 0) + 1; g.net = 0.5; g.flash = 0.3; g.jump = 1.2; SFX.goal(); if (typeof buzz === 'function') buzz([40, 30, 40, 30, 80]); burst(gx, 74, 44, ['#fee761', '#ffffff', '#e43b44', '#2ce8f5']); if (typeof crowdMood === 'function') crowdMood(1);
    P3().fin = q.self ? 'self' : 'pass'; save(); /* концовка: долг Штанге отдан пасом или бросок сделан самому (сцена 60d) */
    log(M.id, 'goal', { top: false, breath: false, last: 1 }); log(M.id, 'last_goal', { k: q.k, tap: q.tap || 0, self: q.self ? 1 : 0 }); if (typeof marks === 'function') marks(); }
  function laCap(q) { return q.ph <= 1 ? ['МАЛОЙ ОТДАЁТ ТЕБЕ', ''] : q.ph === 2 ? ['ШТАНГА: «Я ОТКРЫТ!»', 'ВЫБИРАЙ: ПАС ИЛИ БРОСОК САМОМУ'] : q.ph === 13 || q.ph === 14 ? ['БРОСАЕШЬ САМ', ''] : q.ph === 3 ? ['ПАС ШТАНГЕ', 'ЭТОТ ПАС ТЫ ЕМУ ДОЛЖЕН'] : q.ph === 4 ? ['ШТАНГА БРОСАЕТ', ''] : q.ph === 5 ? ['В ШТАНГУ! КАК ВСЕГДА', 'ШАЙБА ЛЕТИТ К ТЕБЕ'] : q.ph === 6 ? ['ОТСКОК У ТЕБЯ', 'ЖМИ НА ЭКРАН: БРОСОК В КАСАНИЕ'] : q.ph === 7 ? ['БРОСОК В КАСАНИЕ', ''] : ['ГОЛ!', q.self ? 'КУБОК ТВОЙ. ПАС ШТАНГЕ ЗА ТОБОЙ' : 'ПОБЕДНЫЙ. ДОЛГ ШТАНГЕ ОТДАН']; }
  // фигуры на льду: в мире площадки, под камерой
  function laDraw(g) { var q = g.la, z = 1.7, pulse = Math.floor(g.T * 5) % 2, jo = q.ph === 8 ? Math.round(Math.abs(Math.sin(g.T * 7)) * 5) : 0;
    function B(cl, x, y, w, h) { cx.fillStyle = cl; cx.fillRect(Math.round(x), Math.round(y), w, h); }
    function tag(t, x, y, col) { cx.save(); cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.textBaseline = 'top'; t = tr(t); var w = cx.measureText(t).width + 8; B('rgba(14,12,24,.86)', x - w / 2, y, w, 12); cx.fillStyle = col; cx.fillText(t, x, y + 2); cx.restore(); }
    function man(x, y, o, nm, col) { var fy = y + 27; cx.fillStyle = 'rgba(58,68,102,.28)'; cx.fillRect(Math.round(x - 18), Math.round(fy - 2), 36, 5); o.z = z; poseFig(cx, x, fy - 15 * z, o); tag(nm, x, fy + 5, col); }
    var de = img('defender.png') || spr.def; skater(de, q.d1[0] - 25, q.d1[1] - 27, g.T * 8, q.ph < 8); skater(de, q.d2[0] - 25, q.d2[1] - 27, g.T * 8 + 1, q.ph < 3);
    var step = Math.floor(g.T * 7) % 2 ? 'a' : 'b', mal = q.ph === 8 ? { legs: 'stand', arms: 'up', by: -jo, smile: 1 } : { legs: q.ph === 0 ? step : 'glide', arms: 'stick' };
    var sht = q.ph === 8 ? { legs: 'stand', arms: 'up', by: -jo, smile: 1, flip: 1 } : q.ph === 4 ? { legs: 'glide', arms: q.t < 0.45 ? 'lift' : 'shoot', lift: Math.min(1, q.t / 0.4), flip: 1 } : q.ph === 5 || q.ph === 6 || q.ph === 7 ? { legs: 'stand', arms: 'ear', flip: 1 } : { legs: q.ph === 2 ? step : 'glide', arms: 'stick', flip: 1 };
    var me = q.ph === 8 ? { legs: 'stand', arms: 'up', by: -Math.round(Math.abs(Math.sin(g.T * 7 + 1)) * 5), smile: 1 } : q.ph === 7 || q.ph === 14 ? { legs: 'glide', arms: 'shoot' } : q.ph === 13 ? { legs: 'glide', arms: 'lift', lift: Math.min(1, q.t / 0.4) } : q.ph === 6 ? { legs: 'glide', arms: 'lift', lift: 0.5 } : { legs: q.ph < 2 ? step : 'glide', arms: 'stick' };
    mal.trim = '#fee761'; sht.trim = '#fee761';
    if (q.ph === 8) { var k8 = laE(q.t / 1.2); q.ml[0] = laL(q.ml[0], g.px - 30, k8 * 0.08); q.ml[1] = laL(q.ml[1], g.py + 4, k8 * 0.08); g.mate.x = laL(g.mate.x, g.px + 32, k8 * 0.08); g.mate.y = laL(g.mate.y, g.py + 2, k8 * 0.08); }
    if (q.ph === 2) { cx.save(); cx.strokeStyle = 'rgba(254,231,97,.95)'; cx.lineWidth = 2; cx.setLineDash([6, 5]); cx.lineDashOffset = -g.T * 30; cx.beginPath(); cx.moveTo(g.px + 17, g.py + 19); cx.lineTo(g.mate.x - 16, g.mate.y + 18); cx.stroke(); cx.setLineDash([]); cx.lineWidth = 3; cx.beginPath(); cx.arc(g.mate.x, g.mate.y + 8, 30 + pulse * 3, 0, 6.3); cx.stroke(); cx.restore(); }
    if (q.ph === 6) { cx.save(); cx.strokeStyle = 'rgba(254,231,97,.95)'; cx.lineWidth = 2; cx.setLineDash([6, 5]); cx.lineDashOffset = -g.T * 30; cx.beginPath(); cx.moveTo(g.px + 17, g.py + 19); cx.lineTo(NET_L + 13, 86); cx.stroke(); cx.restore(); B(pulse ? '#fee761' : '#ffffff', NET_L + 6, 66, 16, 16); }
    man(q.ml[0], q.ml[1], mal, 'МАЛОЙ', '#fee761'); man(g.mate.x, g.mate.y, sht, 'ШТАНГА', '#fee761'); man(g.px, g.py, me, 'ТЫ', '#2ce8f5');
    if (q.pk) { var fast = q.ph === 1 || q.ph === 3 || q.ph === 4 || q.ph === 5 || q.ph === 7 || q.ph === 14; q.tr = q.tr || []; if (fast) { q.tr.push([q.pk[0], q.pk[1]]); if (q.tr.length > 7) q.tr.shift(); for (var i = 0; i < q.tr.length - 1; i++) { cx.fillStyle = 'rgba(44,232,245,' + (0.14 + i * 0.09).toFixed(2) + ')'; cx.fillRect(Math.round(q.tr[i][0] - 4), Math.round(q.tr[i][1] - 3), 8, 5); } } else q.tr.length = 0;
      B(OUT, q.pk[0] - 6, q.pk[1] - 4, 12, 7); B('#3a4466', q.pk[0] - 5, q.pk[1] - 3, 10, 3); }
    if (q.ph === 5 && q.t < 0.7) { cx.save(); cx.font = '10px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = OUT; cx.fillText(tr('ДЗЫНЬ!'), NET_R + 31, 61); cx.fillStyle = '#fee761'; cx.fillText(tr('ДЗЫНЬ!'), NET_R + 30, 60); cx.restore(); } }
  // поверх льда, в координатах экрана: подпись шага и вставки крупным планом
  function laOver(g) { var q = g.la, c = laCap(q), i, IX = 40, IY = 262, IW = 240, IH = 128;
    function B(cl, x, y, w, h) { cx.fillStyle = cl; cx.fillRect(Math.round(x), Math.round(y), w, h); }
    cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'top';
    if (g.pause <= 0) { cx.font = '10px "Press Start 2P", monospace'; var t1 = tr(c[0]), t2 = tr(c[1]), w = cx.measureText(t1).width + 22; cx.font = '8px "Press Start 2P", monospace'; w = Math.min(W - 8, Math.max(w, cx.measureText(t2).width + 18, 150)); var py = 8, ph = t2 ? 40 : 24;
      B(OUT, 160 - w / 2 - 2, py - 2, w + 4, ph + 4); B('#fee761', 160 - w / 2, py, w, ph); B('#181425', 160 - w / 2 + 2, py + 2, w - 4, ph - 4); cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = q.ph === 8 ? '#63c74d' : '#fee761'; cx.fillText(t1, 160, py + 7);
      if (t2) { cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = (q.ph === 2 || q.ph === 6) && Math.floor(g.T * 4) % 2 ? '#fee761' : '#ffffff'; cx.fillText(t2, 160, py + 24); } }
    if (q.ph === 2 && g.pause <= 0) { var bl2 = Math.floor(g.T * 12) % 2; cx.fillStyle = 'rgba(14,12,24,.2)'; cx.fillRect(-EX, 60, W + 2 * EX, H - 60); [['ПАС', 'ШТАНГЕ', '#fee761'], ['БРОСИТЬ', 'САМОМУ', '#2ce8f5']].forEach(function (b, bi) { var r = LAB[bi]; B(OUT, r[0] - 3, r[1] - 3, r[2] + 6, r[3] + 6); B(bi === 0 && bl2 ? '#ffffff' : b[2], r[0], r[1], r[2], r[3]); B('#ffffff', r[0], r[1], r[2], 4); cx.font = '12px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(tr(b[0]), r[0] + r[2] / 2, r[1] + 14); cx.fillText(tr(b[1]), r[0] + r[2] / 2, r[1] + 34); });
      cx.font = '8px "Press Start 2P", monospace'; var st0 = tr('ЗАМЕДЛЕНИЕ: ВРЕМЯ ЕСТЬ, РЕШАЙ'), sw0 = cx.measureText(st0).width + 12; B('rgba(14,12,24,.86)', 160 - sw0 / 2, 382, sw0, 14); cx.fillStyle = '#ffffff'; cx.fillText(st0, 160, 385); }
    if (q.ins && g.pause <= 0) { var it = q.ins.t, ap = Math.min(1, it / 0.15), small = q.ins.k === 'post'; cx.globalAlpha = ap; if (small) { cx.save(); cx.translate(6, 236); cx.scale(0.66, 0.66); cx.translate(-IX, -IY); } B(OUT, IX - 4, IY - 4, IW + 8, IH + 8); B('#fee761', IX - 2, IY - 2, IW + 4, IH + 4);
      if (q.ins.k === 'post') { B('#dfe9f5', IX, IY, IW, IH); B('#e43b44', IX, IY + 96, IW, 4); for (i = 0; i < 9; i++) { B('rgba(139,155,180,.7)', IX + 4 + i * 12, IY + 8, 1, 88); B('rgba(139,155,180,.7)', IX, IY + 12 + i * 10, 112, 1); }
        B(OUT, IX + 108, IY + 2, 14, 98); B('#e43b44', IX + 111, IY + 4, 8, 94); B('#ffffff', IX + 112, IY + 6, 2, 90); B(OUT, IX, IY + 2, 122, 10); B('#e43b44', IX, IY + 4, 119, 6);
        var hu = Math.min(1, it / 0.22), bx = it < 0.22 ? laL(IX + 226, IX + 128, hu) : laL(IX + 128, IX + 190, (it - 0.22) / 1.1), by2 = it < 0.22 ? laL(IY + 112, IY + 46, hu) : laL(IY + 46, IY + 104, (it - 0.22) / 1.1) - Math.sin(Math.min(1, (it - 0.22) / 1.1) * Math.PI) * 18;
        B(OUT, bx - 11, by2 - 7, 22, 13); B('#3a4466', bx - 9, by2 - 5, 18, 6); B('#5a6988', bx - 9, by2 - 5, 18, 2);
        if (it >= 0.22) { var ft = it - 0.22; cx.globalAlpha = ap * Math.max(0, 1 - ft / 0.9); for (i = 0; i < 10; i++) B('#fee761', IX + 122 + Math.cos(i * 0.63 - 1.2) * (8 + ft * 60), IY + 46 + Math.sin(i * 0.63 - 1.2) * (8 + ft * 60), 4, 4); cx.globalAlpha = ap; cx.font = '16px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(tr('ДЗЫНЬ!'), IX + 182, IY + 16); cx.fillStyle = '#e43b44'; cx.fillText(tr('ДЗЫНЬ!'), IX + 180, IY + 14); } }
      else { B('#262b44', IX, IY, IW, IH); for (i = 0; i < 30; i++) B(['#e43b44', '#feae34', '#2ce8f5', '#ffffff'][i % 4], IX + 2 + i * 8, IY + 6 + (i % 3) * 5 + Math.round(Math.abs(Math.sin(g.T * 8 + i)) * 4), 5, 5); B('#dfe9f5', IX, IY + 30, IW, IH - 30); B('#e43b44', IX, IY + 34, IW, 2);
        var sp = LASAY[Math.min(q.say, LASAY.length - 1)][0], j1 = Math.round(Math.abs(Math.sin(g.T * 7)) * 5), j2 = Math.round(Math.abs(Math.sin(g.T * 7 + 1.2)) * 5), j3 = Math.round(Math.abs(Math.sin(g.T * 7 + 2.4)) * 5);
        poseFig(cx, IX + 62, IY + 62 - (sp === 'МАЛОЙ' ? j1 : 0), { z: 2.6, legs: 'stand', arms: 'up', smile: 1, trim: '#fee761' }); poseFig(cx, IX + 120, IY + 58 - (sp === 'ТЫ' ? j2 : 0), { z: 2.9, legs: 'stand', arms: 'pump', pump: Math.floor(g.T * 5) % 2, smile: 1 }); poseFig(cx, IX + 180, IY + 62 - (sp === 'ШТАНГА' ? j3 : 0), { z: 2.6, legs: 'stand', arms: 'up', smile: 1, flip: 1, trim: '#fee761' });
        for (i = 0; i < 14; i++) { var hy = (g.T * (50 + (i % 4) * 14) + i * 41) % (IH - 8); B(['#fee761', '#e43b44', '#2ce8f5', '#ffffff'][i % 4], IX + 6 + (i * 53) % (IW - 12) + Math.round(Math.sin(g.T * 3 + i) * 4), IY + 2 + hy, 4, 3); } }
      cx.globalAlpha = 1; if (small) cx.restore();
      if (q.ins.k === 'hug' && q.t > 1.4 && q.say < LASAY.length) { var L = LASAY[q.say], ty = IY + IH + 10, words = tr(L[1]).split(' '), ln = '', rows = []; cx.font = '8px "Press Start 2P", monospace'; words.forEach(function (wd) { var tl = ln ? ln + ' ' + wd : wd; if (cx.measureText(tl).width > 284 && ln) { rows.push(ln); ln = wd; } else ln = tl; }); if (ln) rows.push(ln);
        B('rgba(14,12,24,.92)', 8, ty - 4, 304, 22 + rows.length * 13); cx.fillStyle = L[0] === 'ТЫ' ? '#2ce8f5' : '#fee761'; cx.fillText(tr(L[0]) + ':', 160, ty); cx.fillStyle = '#ffffff'; rows.forEach(function (r, ri) { cx.fillText(r, 160, ty + 14 + ri * 13); }); } }
    cx.restore(); }
  function p3Act(a) { if (a === 'meteor') { p3Meteor(); return true; } if (a === 'pxfame' && typeof pxFameTap === 'function') { pxFameTap(); return true; } if (a === 'pxskip' && typeof pxSkip === 'function') { pxSkip(); return true; } if (a === 'pxjump' && typeof pxJump === 'function') { pxJump(); return true; } if (a === 'px3reel') { if (typeof px3Reel === 'function') px3Reel(); else home(); return true; } return false; }
  if (typeof window !== 'undefined') window.__p3 = { grow: p3Grow, on: p3MetOn, st: function () { return S.p3; }, shot: p3Shot, cold: p3Cold, goal: p3GoalSay, sum: p3Sum, about: p3About, mal: p3MalGoal, metN: p3MetN };
