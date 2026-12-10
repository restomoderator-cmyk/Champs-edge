  /* ---------- Сезон за сезоном: бесконечный режим после сюжета ----------
     Сезон: 14 матчей (с каждым из семи соперников дважды), таблица из восьми команд, четыре лучших идут в плей-офф (полуфинал и финал).
     Выиграл финал: лига выше. Не выиграл: тот же уровень, карьеру проиграть нельзя. В каждой лиге соперник давит сильнее на объявленную величину.
     Матчи собираются из готовых матчей первого пути. Соперники в таблице набирают очки по своей силе, без подгонки под игрока.
     На сюжет режим не влияет: состояние запоминается перед матчем и возвращается после (тот же приём, что у матча дня). */
  var SZL = [['ГОРОДСКАЯ ЛИГА', 1], ['ОБЛАСТНАЯ ЛИГА', 1.1], ['ВЫСШАЯ ЛИГА', 1.2], ['КУБОК', 1.3]];
  var SZT = ['Докеры', 'Малая Медведица', 'Айсберг', 'Ледоруб', 'Прибой', 'Кедры', 'Вьюга', 'Кометы', 'Полюс', 'Утёс', 'Туман'];
  var SZME = 'Северный Ветер', SZFIX = null;
  // в путях 2 и 3 герой взрослый: сезон идёт за его нынешний клуб
  function szMe() { var t = typeof pxTeamNow === 'function' ? pxTeamNow() || SZME : SZME; return S.sz && S.sz.teams && S.sz.teams.some(function (x) { return x.n === t; }) ? SZME : t; }
  var SZEV = [
    { q: 'В твоё звено ставят новичка. Он быстрый, но теряется, когда на него кричат. Перед игрой он смотрит на тебя.', tag: 'НОВИЧОК В ЗВЕНЕ', o: [
      ['«ИГРАЙ ПРОСТО. ОШИБЁШЬСЯ: Я ПОДСТРАХУЮ»', [['Раздевалка', 1]], ['Верность команде', 'Ответственность', 'Уважение'], { pass: 0.9 }, 'Три матча пас идёт быстрее: новичок играет смело.'],
      ['«СМОТРИ, КАК ДЕЛАЮ Я, И ПОВТОРЯЙ»', [['Голова', 1]], ['Дисциплина', 'Трудолюбие', 'Любопытство'], { breath: 0.93 }, 'Три матча твой фокус набирается быстрее: ты показываешь пример и сам собираешься.'],
      ['«НЕ БОЙСЯ ИХ. ПУСТЬ ОНИ БОЯТСЯ»', [['Давление', 1]], ['Смелость', 'Упорство', 'Радость игры'], { press: 0.05 }, 'Три матча соперник давит слабее: звено играет зло и весело.']] },
    { q: 'Партнёр по звену выбыл на несколько игр. Тренер спрашивает, как тебе удобнее играть без него.', tag: 'ПАРТНЁР ВЫБЫЛ', o: [
      ['«ПОСТАВЬТЕ КОГО УГОДНО. Я ПОМОГУ ЕМУ ВОЙТИ В ИГРУ»', [['Раздевалка', 1]], ['Верность команде', 'Уважение', 'Смирение'], { pass: 0.92 }, 'Три матча пас идёт быстрее: замена чувствует твою поддержку.'],
      ['«Я ВОЗЬМУ НА СЕБЯ БОЛЬШЕ БРОСКОВ»', [['Голова', 1]], ['Ответственность', 'Трудолюбие', 'Дисциплина'], { breath: 0.94 }, 'Три матча твой фокус набирается быстрее: ты собран.'],
      ['«СЫГРАЕМ ЗА НЕГО. ПУСТЬ СМОТРИТ И ГОРДИТСЯ»', [['Давление', 1]], ['Упорство', 'Смелость', 'Радость игры'], { press: 0.05 }, 'Три матча соперник давит слабее: команда завелась.']] },
    { q: 'Команда из лиги повыше зовёт тебя к себе прямо сейчас, посреди сезона. Тренер узнал об этом раньше, чем ты успел ему сказать.', tag: 'ПРЕДЛОЖЕНИЕ', o: [
      ['«Я ДОИГРАЮ СЕЗОН ЗДЕСЬ. ПОТОМ ПОГОВОРИМ»', [['Раздевалка', 1]], ['Верность команде', 'Честность', 'Ответственность'], { pass: 0.9 }, 'Три матча пас идёт быстрее: раздевалка знает, что ты остался.'],
      ['«ДАЙТЕ МНЕ ДЕНЬ. Я ХОЧУ ВСЁ ВЗВЕСИТЬ»', [['Голова', 1]], ['Спокойствие', 'Дисциплина', 'Любопытство'], { breath: 0.94 }, 'Три матча твой фокус набирается быстрее: ты решил спокойно и остался.'],
      ['«Я ДОКАЖУ, ЧТО ЗОВУТ НЕ ЗРЯ. ЗДЕСЬ, НА ЭТОМ ЛЬДУ»', [['Давление', 1]], ['Смелость', 'Упорство'], { press: 0.05 }, 'Три матча соперник давит слабее: ты играешь на кураже.']] }];
  function szOpen() { return !!S.done[20] || !!S.allm; }
  function szPool() { return MATCHES.filter(function (m) { return m.id >= 5 && m.id <= 20 && !m.record && !m.series && !m.once && !m.onlySO && !m.pathEnd && !m.pool; }).map(function (m) { return m.id; }); }
  function szNew(lg, n) {
    var me0 = typeof pxTeamNow === 'function' ? pxTeamNow() : SZME, names = SZT.filter(function (x) { return x !== me0; }), teams = [], i; for (i = names.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = names[i]; names[i] = names[j]; names[j] = t; }
    for (i = 0; i < 7; i++) teams.push({ n: names[i], p: 0, g: 0, r: +(0.36 + 0.3 * i / 6).toFixed(2) });
    var ord = []; for (i = 0; i < 14; i++) ord.push(i % 7); var pool = szPool(), ids = []; for (i = 0; i < 16; i++) ids.push(pool[(n * 5 + i * 3) % pool.length]);
    S.sz = { n: n, lg: lg, i: 0, me: { p: 0, g: 0 }, teams: teams, ord: ord, ids: ids, st: 0, ev: 0, mod: null, po: null, fin: null }; save(); return S.sz;
  }
  function szTable(z) { var a = z.teams.map(function (t) { return { n: t.n, p: t.p, g: t.g, me: 0 }; }); a.push({ n: szMe(), p: z.me.p, g: z.me.g, me: 1 }); a.sort(function (x, y) { return y.p - x.p || y.me - x.me || (x.n < y.n ? -1 : 1); }); return a; }
  function szPlace(z) { var a = szTable(z); for (var i = 0; i < a.length; i++) if (a[i].me) return i + 1; return 8; }
  // остальные команды играют свой тур между собой: побеждает чаще та, у кого сила выше. К игроку это не привязано
  function szRound(z, rival) {
    var rest = []; z.teams.forEach(function (t, i) { if (i !== rival) rest.push(t); }); for (var i = rest.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = rest[i]; rest[i] = rest[j]; rest[j] = t; }
    for (i = 0; i + 1 < rest.length; i += 2) { var a = rest[i], b = rest[i + 1], w = Math.random() < a.r / (a.r + b.r) ? a : b; w.p += 2; a.g++; b.g++; }
  }
  function szTableHtml(z) { var a = szTable(z); return '<section class="panel"><div class="stats" style="grid-template-columns:auto 1fr auto auto">' + a.map(function (t, i) { var st = t.me ? 'color:#fee761' : i < 4 ? '' : 'color:#8b9bb4'; return '<span style="' + st + '">' + (i + 1) + '</span><span style="' + st + '">' + esc(t.n) + (t.me ? ' · ТЫ' : '') + '</span><span style="' + st + '">' + t.g + ' игр</span><b style="' + st + '">' + t.p + '</b>' + (i === 3 ? '<span style="grid-column:1/-1;border-top:2px dashed #3a4466;height:0;padding:0"></span>' : ''); }).join('') + '</div><p class="note">Четыре верхние команды идут в плей-офф. За победу два очка.</p></section>'; }
  function seasonScreen() {
    view = 'sz'; ft('sz'); if (!szOpen()) return screen('СЕЗОНЫ', '<span class="tag">СЕЗОН ЗА СЕЗОНОМ</span><h1 class="h1">ПОКА ЗАКРЫТО</h1><p class="lead">Режим откроется, когда ты пройдёшь первый путь: все двадцать матчей.</p>', '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
    var z = S.sz || szNew((S.szLg || 0), (S.szN || 0) + 1), L = SZL[z.lg], h = '<span class="tag">СЕЗОН ' + z.n + ' · ' + L[0] + '</span>', ft2;
    if (z.fin) { h += '<h1 class="h1">' + (z.fin.champ ? 'ЧЕМПИОН' : 'СЕЗОН ОКОНЧЕН') + '</h1><p class="lead">' + z.fin.t + '</p>' + szTableHtml(z) + szHall(); ft2 = '<button class="btn" type="button" data-act="sznew">НОВЫЙ СЕЗОН ▶</button>'; }
    else if (z.po) { var rv = z.po.r[z.po.s]; h += '<h1 class="h1">ПЛЕЙ-ОФФ · ' + (z.po.s ? 'ФИНАЛ' : 'ПОЛУФИНАЛ') + '</h1><p class="lead">Соперник: ' + esc(rv) + '. Одна игра. Проиграл: сезон окончен, лига остаётся твоей.</p>' + szTableHtml(z); ft2 = '<button class="btn" type="button" data-act="szgo">НА ЛЁД ▶</button>'; }
    else { var t = z.teams[z.ord[z.i]], m = MATCHES[z.ids[z.i] - 1]; h += '<h1 class="h1">МАТЧ ' + (z.i + 1) + ' ИЗ 14</h1><p class="note" id="szwhat">«Сезоны»: отдельный режим. Сюжет здесь не идёт: ты играешь круг из 14 матчей в лиге, потом плей-офф.</p><p class="lead">Соперник: ' + esc(t.n) + '. Вратарь: ' + m.rival + '.</p>' +
        (L[1] > 1 ? '<p class="note">В этой лиге соперник давит сильнее на ' + Math.round((L[1] - 1) * 100) + '%, чем в городской.</p>' : '') + (z.mod && z.mod.left > 0 ? '<p class="note">Действует решение сезона, матчей осталось: ' + z.mod.left + '. ' + z.mod.t + '</p>' : '') + szTableHtml(z); ft2 = '<button class="btn" type="button" data-act="szgo">НА ЛЁД ▶</button>'; }
    screen('СЕЗОНЫ', h, ft2 + '<button class="opt" type="button" data-act="home"><b>В РАЗДЕВАЛКУ</b></button>');
  }
  function szHall() { var hh = S.szHist || []; if (!hh.length) return ''; return '<section class="panel"><h2 class="h2">ЗАЛ СЛАВЫ</h2>' + hh.slice(-6).reverse().map(function (q) { return '<p>Сезон ' + q.n + ' · ' + SZL[q.lg][0] + ': ' + q.r + '. Звёзд за голову: ' + q.st + '.</p>'; }).join('') + '</section>'; }
  // событие сезона: одно решение перед шестым матчем. У каждого варианта своя объявленная польза на три матча
  function szEvent(z, cb) {
    var e = SZEV[(z.n - 1) % SZEV.length]; z.ev = 1; save();
    decide(0, 'sz' + z.n, e.q, e.o.map(function (o) { return { label: o[0], dots: o[1], vals: o[2], apply: function () { if (S.sz) S.sz.mod = { left: 3, k: o[3], t: o[4] }; return [o[4]]; } }; }), cb, e.tag);
  }
  function szGo() {
    var z = S.sz; if (!z || z.fin) return; if (!z.po && z.i === 5 && !z.ev) return szEvent(z, function () { szStart(); }); szStart();
  }
  function szStart() {
    var z = S.sz, id = z.ids[z.po ? 14 + z.po.s : z.i], rv = z.po ? z.po.r[z.po.s] : z.teams[z.ord[z.i]].n, K = SZL[z.lg][1] * (z.po ? 1.08 : 1), m = MATCHES[id - 1];
    DSNAP = JSON.stringify(S); SZFIX = { id: id, team: m.team, my: m.myTeam, soft: T.soft[id], name: m.name }; m.name = z.po ? (z.po.s ? 'ФИНАЛ' : 'ПОЛУФИНАЛ') : 'СЕЗОН ' + z.n + ' · МАТЧ ' + (z.i + 1); /* V146: в шапке матча название из режима «Сезоны», а не сюжетное («ДЕРБИ») */ m.team = rv; m.myTeam = szMe(); T.soft[id] = (T.soft[id] || 1) * K;
    startMatch(id); if (!G) { szUnfix(); DSNAP = null; return; }
    for (var li = LOG.length - 1; li >= 0 && li > LOG.length - 6; li--) if (LOG[li].m === id && (LOG[li].e === 'start' || LOG[li].e === 'open')) { LOG[li].m = 0; LOG[li].sz = 1; }
    G.daily = { sz: 1, k: 0 }; G.tipQ = []; G.tip = null; var md = z.mod && z.mod.left > 0 ? z.mod.k : null;
    if (md) { if (md.pass) G.passK *= md.pass; if (md.breath) G.breathK *= md.breath; if (md.press) G.press = Math.max(0, G.press - md.press); }
    G.pause = 2.4; G.pauseHold = false; G.pauseText = [z.po ? 'ПЛЕЙ-ОФФ · ' + (z.po.s ? 'ФИНАЛ' : 'ПОЛУФИНАЛ') : 'СЕЗОН ' + z.n + ' · МАТЧ ' + (z.i + 1), SZL[z.lg][0] + '. Соперник: ' + rv + '.' + (z.po ? ' В плей-офф давят сильнее, чем в сезоне.' : '')];
    logDay0(0, 'sz_start', { n: z.n, lg: z.lg, i: z.i, po: z.po ? z.po.s + 1 : 0 });
  }
  function szUnfix() { var f = SZFIX; if (!f) return; var m = MATCHES[f.id - 1]; m.team = f.team; if (f.name != null) m.name = f.name; if (f.my === undefined) delete m.myTeam; else m.myTeam = f.my; if (f.soft === undefined) delete T.soft[f.id]; else T.soft[f.id] = f.soft; SZFIX = null; }
  function seasonEnd(g, m, r, n) {
    var rv = m.team; G = null; PL = PR = null; if (typeof micClose === 'function') micClose(); szUnfix(); dSnapBack();
    var z = S.sz, win = r.you > r.riv, head = '', lines = []; z.st += n; if (z.mod && z.mod.left > 0) z.mod.left--;
    if (typeof weekAfter === 'function') weekAfter(m, r);
    if (z.po) {
      if (!win) szFinish(z, z.po.s ? 'финал, второе место' : 'полуфинал', false, 'Плей-офф закончился для тебя в ' + (z.po.s ? 'финале' : 'полуфинале') + '. Лига остаётся твоей: в следующем сезоне начнёшь здесь же.');
      else if (z.po.s === 0) { z.po.s = 1; lines.push('Ты в финале. Соперник: ' + z.po.r[1] + '.'); }
      else { var up = z.lg < SZL.length - 1; szFinish(z, 'чемпион', true, up ? 'Финал твой. Команда переходит выше: ' + SZL[z.lg + 1][0] + '. Там давят сильнее.' : 'Кубок твой. Выше лиги нет: в следующем сезоне защищаешь титул.'); }
    } else {
      z.me.g++; if (win) z.me.p += 2; szRound(z, z.ord[z.i]); z.teams[z.ord[z.i]].g++; if (!win) z.teams[z.ord[z.i]].p += 2; z.i++;
      if (z.i >= 14) { var pl = szPlace(z), a = szTable(z);
        if (pl > 4) szFinish(z, pl + ' место, без плей-офф', false, 'Сезон закончен на ' + pl + ' месте. В плей-офф идут четверо. Лига остаётся твоей.');
        else { var opp = a[4 - pl].n === szMe() ? a[3].n : a[4 - pl].n, oth = a.filter(function (t, i) { return i < 4 && !t.me && t.n !== opp; }), fin = oth[Math.random() < 0.5 ? 0 : 1].n; z.po = { s: 0, r: [opp, fin] }; lines.push('Сезон закончен на ' + pl + ' месте. Ты в плей-офф. Полуфинал: ' + opp + '.'); } }
    }
    save(); logDay0(0, 'sz_end', { n: z.n, lg: z.lg, i: z.i, you: r.you, riv: r.riv, stars: n, fin: z.fin ? z.fin.r : '' }); view = 'szend';
    screen('ИТОГ', '<span class="tag' + (win ? '' : ' tag--red') + '">СЕЗОН ' + z.n + ' · ' + SZL[z.lg][0] + ' · ' + (win ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ') + '</span>' +
      '<div class="final">' + r.you + ' : ' + r.riv + '<small>' + szMe().toUpperCase() + ' · ' + String(rv).toUpperCase() + '</small></div>' +
      '<p class="lead">Звёзд за голову: ' + n + ' из 3.' + (r.hot >= 10 ? ' Голова горела ' + r.hot + ' с.' : '') + '</p>' + lines.map(function (l) { return '<p class="line">' + l + '</p>'; }).join('') + (z.fin ? '<p class="line">' + z.fin.t + '</p>' : ''),
      '<button class="btn" type="button" data-act="season">К ТАБЛИЦЕ ▶</button>');
  }
  function szFinish(z, res, champ, text) {
    z.fin = { r: res, champ: champ ? 1 : 0, t: text }; S.szHist = S.szHist || []; S.szHist.push({ n: z.n, lg: z.lg, r: res, st: z.st }); if (S.szHist.length > 40) S.szHist.shift();
    S.szN = z.n; S.szLg = champ ? Math.min(SZL.length - 1, z.lg + 1) : z.lg; if (champ) S.szCups = (S.szCups || 0) + 1;
  }
  function seasonAct(a) {
    if ((a === 'home' || a === 'quityes' || a === 'friend') && SZFIX) szUnfix();
    if (a === 'season') { seasonScreen(); return true; }
    if (a === 'szgo') { szGo(); return true; }
    if (a === 'sznew') { S.sz = null; szNew(S.szLg || 0, (S.szN || 0) + 1); seasonScreen(); return true; }
    return false;
  }
  if (typeof window !== 'undefined') window.__sz = { z: function () { return S.sz; }, place: function () { return szPlace(S.sz); }, pool: szPool };
