  /* ---------- фишки: повтор лучшего гола, «чёрный ящик» головы, прозвище, таблица лиги, соперник помнит привычки ---------- */
  var BEST = null, BOX = null, XT = 0, XC = null, XS = 1;
  // запись последних полутора секунд: каждый второй кадр
  function recFrame(g) {
    if (SIM || !g || g.fight || g.pause > 0) return; g.recN = (g.recN || 0) + 1; if (g.recN % 2) return;
    var p = g.puck, s = stick(), ps = g.play && g.play.pass, kk = p.s === 'fly' ? [p.x, p.y] : p.s === 'ready' ? [s[0], s[1]] : null;
    /* V159: в повтор попадают партнёр и шайба во время паса. Раньше гол партнёра с паса героя выглядел так: герой без шайбы, шайба летит из пустого места */
    var mt = g.mate && !g.so && !(g.night && g.night.solo) ? [g.mate.x, g.mate.y] : null;
    if (!kk && ps && mt) { var pk = 1 - Math.max(0, ps.t) / (ps.t0 || 1), mx = mt[0] + 20, my = mt[1] + 20; kk = ps.ph === 'to' ? [ps.fx + (mx - ps.fx) * pk, ps.fy + (my - ps.fy) * pk] : ps.ph === 'hold' ? [mx, my] : ps.rim ? null : [mx + (s[0] - mx) * pk, my + (s[1] - my) * pk]; }
    (g.rec = g.rec || []).push({ px: g.px, py: g.py, gx: g.gx, d: g.defs.map(function (q) { return [q.x, q.y]; }), c: g.ch ? [g.ch.x, g.ch.y] : null, k: kk, f: p.s === 'fly', m: mt });
    if (g.rec.length > 70) g.rec.shift();
    var bt = Math.floor(g.T * 2); if (bt !== g.boxT) { g.boxT = bt; (g.hl = g.hl || []).push(+g.heat.toFixed(2)); }
  }
  function boxEv(g, k) { if (!SIM && g) (g.ev = g.ev || []).push([(g.hl || []).length, k]); }
  function bestGoal(g, p, buzzer, label) {
    if (SIM || !g.rec || g.rec.length < 8) return; var q = (buzzer ? 4 : 0) + (p.top ? 2 : 0) + (p.one ? 2 : 0) + (g.riv >= g.you - 1 ? 1 : 0) + Math.random() * 0.5;
    if (q > (g.bestQ || 0)) { g.bestQ = q; g.best = { fr: g.rec.slice(), label: label, top: !!p.top, score: g.you + ':' + g.riv, per: g.seg + 1, wh: WH() }; }
  }
  // прозвище зарабатывается игрой
  function crowdNick() {
    var a = S.ag || {}, n = a.games || 0; if (n < 2) return 'Малой';
    if ((a.fights || 0) >= 2) return 'Драчун'; if ((a.buzz || 0) >= 3) return 'Последняя Секунда'; if ((a.one || 0) >= 3) return 'Связной';
    if (n >= 3 && (a.hot || 0) / n < 3) return 'Ледяной'; if ((a.tops || 0) / n >= 6) return 'Снайпер'; if ((a.hot || 0) / n >= 15) return 'Чайник'; return 'Малой';
  }
  // O5: прозвище героя сейчас. В путях 2 и 3 его даёт сюжет: heroNick() из paths-next.js возвращает [слово, скандирование по слогам], например ['Метеор', 'МЕ-ТЕ-ОР']. Функции нет или она молчит: прежнее прозвище трибун и «МА-ЛОЙ»
  function nickHero() { var n = null; try { n = typeof heroNick === 'function' ? heroNick() : null; } catch (e) {} return n && n[0] ? n : null; }
  function nickNow() { var n = nickHero(); return n ? String(n[0]) : crowdNick(); }
  function nickChant() { var n = nickHero(); if (n && String(n[0]) === crowdNick()) n = null; /* первый путь: чужие трибуны кричат «МА-ЛОЙ», как раньше */ var c = String(n && n[1] ? n[1] : n ? n[0] : 'МА-ЛОЙ').toUpperCase(); if (c === 'МАЛОЙ') c = 'МА-ЛОЙ'; c = c.split('-').filter(Boolean); return c.length ? c : ['МА', 'ЛОЙ']; }
  function nickWhy(k) { return { 'Драчун': 'две драки за сезон', 'Последняя Секунда': 'три гола с сиреной', 'Связной': 'три гола в касание', 'Ледяной': 'голова почти не горит', 'Снайпер': 'шесть идеальных бросков за матч', 'Чайник': 'голова кипит по пятнадцать секунд за матч', 'Малой': 'пока так' }[k] || ''; }
  function aggAfter(g, r) {
    var a = S.ag = S.ag || {}, was = crowdNick(); a.games = (a.games || 0) + 1; a.tops = (a.tops || 0) + r.tops; a.hot = (a.hot || 0) + r.hot; a.goals = (a.goals || 0) + r.you; a.buzz = (a.buzz || 0) + (g.buzz || 0); a.one = (a.one || 0) + (g.oneGoals || 0); if (g.fightDone && g.fightWin != null || g.fought) a.fights = (a.fights || 0) + (g.fought ? 1 : 0);
    var now = crowdNick(); return now !== was && !(M && M.id > 20) ? now : ''; /* V24, V31: прозвища-достижения первого пути («Связной», «Последняя Секунда», «Драчун») объявляются только в первом пути. Дальше прозвище даёт сюжет (heroNick) */
  }
  // V143, V144: кто сейчас тренер героя. На льду: тренер идущего матча; в раздевалке: тренер ближайшего матча карьеры. Путь 1: Дед, «Звезда Столицы»: Шеф, «Малая Медведица» и путь 3: Батя
  function coachNm(id) { var n = 'Дед'; try { if (!id) id = M && G && view === 'play' && !G.daily && !G.night ? M.id : typeof pxNx === 'function' ? pxNx() : 1; if (typeof pxWho === 'function') n = pxWho(id, 'Дед') || 'Дед'; } catch (e) {} return n; }
  // V113: задание для «Характера» под льдом. Показывается одно задание и стоит на месте; следующее встаёт, только когда поступок засчитан (половина или полный заряд) или «Характер» потрачен.
  // Раньше текст менялся по таймеру каждые 3,5 с. Строка в 10 px, в две строки, вплотную под кнопками
  function chrTask(g) {
    var ks = [], k; (S.values || []).forEach(function (v) { for (k in DEEDS) if (DEEDS[k].indexOf(v) >= 0 && ks.indexOf(k) < 0) ks.push(k); }); if (!ks.length) return '';
    var q = g.chT; if (!q) q = g.chT = { i: 0, dc: g.deedC || 0, core: !!g.core }; if ((g.deedC || 0) !== q.dc || (q.core && !g.core)) q.i++; q.dc = g.deedC || 0; q.core = !!g.core;
    return SHORT[ks[q.i % ks.length]] || '';
  }
  function chrStrip(g) {
    if (SIM || !g || !M || !S.values) return; var t = chrTask(g); if (!t || g.night || !(SID(M.id) >= 2 && S.values.length && !g.core && g.pause <= 0 && !M.noHints)) return;
    var hy = g.strip ? 366 : 441, w = W - 16 + 2 * EX, fs = 10, ls;
    function fit(s) { var ws = s.split(' '), L = [], cur = '', i, c; for (i = 0; i < ws.length; i++) { c = cur ? cur + ' ' + ws[i] : ws[i]; if (cur && cx.measureText(c).width > w - 10) { L.push(cur); cur = ws[i]; } else cur = c; } if (cur) L.push(cur); return L; }
    cx.save(); cx.globalAlpha = 1; cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.font = u3F(10); ls = fit(tr('ЗАРЯД ХАРАКТЕРА:') + ' ' + tr(t)); if (ls.length > 2) ls = fit(tr(t)); if (ls.length > 2) { fs = 8; cx.font = u3F(8); ls = fit(tr(t)).slice(0, 2); }
    R('#181425', 8 - EX, hy, w, 29); R('#2ce8f5', 8 - EX, hy, w, 1); cx.fillStyle = '#2ce8f5'; ls.forEach(function (l, i) { cx.fillText(l, W / 2, hy + (ls.length === 1 ? 10 : 4 + i * 13), w - 6); });
    cx.restore();
  }
  // V157: ноль в шрифте «Handjet» нарисован с чертой внутри и в мелком тексте читается как восьмёрка («серия 1:0» как «1:8», «20%» как «28%»).
  // Поверх шрифта подключается один знак: тот же ноль без черты (контур буквы О из того же шрифта, та же ширина). Остальные знаки не меняются. Не загрузился: всё остаётся как было
  (function () { try { if (typeof FontFace !== 'function' || typeof document === 'undefined' || !document.fonts || !document.fonts.add) return; var z0 = new FontFace('Handjet', 'url("data:font/woff2;base64,d09GMgABAAAAAAHAAAoAAAAAA9QAAAF4AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAABmAANAqDFIULATYCJAMQCwoABCAFSAcgGxAEIB4HuRnzkuGnY/BFi4f3p6/n2i9jbKMk0OLZaE3xKR4Y6NAfQj5PF2thN44q3poVkLV0c4qpGLOhCQ71/A/n9lflLDkI4HLg//eLxjJ+xDl14fM3jRIME4gGB55iZIFiEO5yPkuxFsPiwwNS18f4ooXhF0MF2ZVe1bUYdQf1h486PjlFL5XK6eJHxfx1HwT0GW6i0I8MOYblAsOSAkkSKP//rwHeB0FI2nbn3ku8wnsM82GNUom4dKvG7V0bLelT9EajUVT2SyLk//sf4MlP5JMFef7SkJYmbZUVddR0nK1R5y+nyF/S0qSlSVtFW0XHGR1ndK0FJNBT0FPQhz701wHJVRl8GTBqQ8ALWavgDIln/x+6rocf0lsEMu9Wn2/c07f0tT2fq+HTucHn1cO/m1PRaD2H4F0MPcXy8K/kAmZb6iniWVnc/D/stuSlNMhZyHPjMmRm5SJ1CNO4Xy3Ta9omd4UFPrUHQhuHgTQ29wjwt4yaAQ==")', { unicodeRange: 'U+30' }); z0.load().then(function (f) { try { document.fonts.add(f); } catch (e) {} }, function () {}); } catch (e) {} })();
  // V115: в списке матчей прозвище вратаря читалось как имя одного человека, а стояло у разных клубов. Теперь это тип вратаря, словами и со строчной буквы
  var GKKIND = { 'Ветеран': 'вратарь-ветеран', 'Часы': 'вратарь-маятник', 'Стена': 'вратарь-стена', 'Провокатор': 'вратарь-провокатор', 'Горячий': 'горячий вратарь', 'Двойник': 'вратарь-двойник', 'Зеркало': 'вратарь-двойник', 'Новичок': 'вратарь-новичок', 'Сторож': 'в воротах сторож', 'Провокатор и Горячий': 'вратари: провокатор и горячий' };
  function gkKind(r) { return GKKIND[r] || 'вратарь ' + r; }
  // соперник изучил тебя: если ты бьёшь в одну сторону, его вратарь ждёт там
  function knowSide(id) { var h = S.hab || {}, s = 0, n = 0; for (var k in h) if (+k < id) { s += h[k][0]; n++; } return n >= 3 && Math.abs(s / n) >= 0.25 ? (s > 0 ? 1 : -1) : 0; }
  // повтор и «чёрный ящик» на экране итога
  function extrasHtml() { return extrasHtml0() + modeNote(S.lp ? S.lp.id : 0); }
  function extrasHtml0() {
    var lost = BOX && BOX.lost, bx = (BOX && BOX.hl.length > 6 ? '<section class="panel"><h2 class="h2">ТВОЯ ГОЛОВА ЗА МАТЧ</h2><canvas id="box" width="320" height="84" style="width:100%;height:auto;image-rendering:pixelated"></canvas><p class="note">Зелёное: холодная. Красное: горела. Г: твой гол. С: гол соперника. ★: суперсила.</p></section>' : '');
    return (lost ? bx : '') + (BEST ? '<section class="panel"><h2 class="h2">ЛУЧШИЙ ГОЛ МАТЧА · ' + BEST.per + ' ПЕРИОД · ' + BEST.score + '</h2><canvas id="rep" width="320" height="250" style="width:100%;height:auto;image-rendering:pixelated;background:#dfe9f5"></canvas></section>' : '') +
      (lost ? '' : bx);
  }
  function extrasRun() {
    var bc = document.getElementById('box');
    if (bc && BOX) { var c = bc.getContext('2d'), n = BOX.hl.length, w = 308 / n; c.fillStyle = '#181425'; c.fillRect(0, 0, 320, 84); c.fillStyle = '#262b44'; c.fillRect(6, 8, 308, 56);
      c.fillStyle = 'rgba(228,59,68,.18)'; c.fillRect(6, 8, 308, 19); c.fillStyle = 'rgba(254,174,52,.14)'; c.fillRect(6, 27, 308, 18);
      BOX.hl.forEach(function (h, i) { var hh = Math.max(2, Math.round(h * 56)); c.fillStyle = h >= 0.66 ? '#e43b44' : h >= 0.33 ? '#feae34' : '#63c74d'; c.fillRect(Math.round(6 + i * w), 64 - hh, Math.ceil(w), hh); });
      c.font = '8px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'top'; var lx = -99; (BOX.ev || []).forEach(function (e) { var x = 6 + e[0] * w, tx = Math.max(10, x, lx + 10); c.fillStyle = e[1] === 'g' ? '#63c74d' : e[1] === 'r' ? '#e43b44' : '#2ce8f5'; c.fillRect(Math.round(x), 8, 1, 56); if (tx > 312) return; /* V159: буквы событий не слипаются: каждая следующая стоит не ближе 10 точек к прошлой */ lx = tx; c.fillText(e[1] === 'g' ? 'Г' : e[1] === 'r' ? 'С' : '★', tx, 70); }); }
    var rc = document.getElementById('rep'); if (!rc || !BEST) return; var cx2 = rc.getContext('2d'), fr = BEST.fr, t0 = performance.now(), me = img(S.role === 'D' ? 'hero_d.png' : 'hero_f.png') || spr.me, df = img('defender.png') || spr.def; clearInterval(XT);
    XT = setInterval(function () { if (!document.getElementById('rep')) return clearInterval(XT);
      var tt = ((performance.now() - t0) / 1000) % 5.2, k = Math.min(fr.length - 1, tt / 3.6 * (fr.length - 1)), i = Math.floor(k), a = fr[i], last = fr[fr.length - 1], fly = !!(a.k && a.f),
        /* V159 (версия 94): в кадре повтора все, кто делает гол: герой, партнёр рядом и шайба. Пока шайба летит, кадр отъезжает (до 0,66), чтобы были видны и ворота, и тот, кто бросил. Раньше камера ехала за шайбой, и бросивший уходил из кадра */
        ys = [a.py].concat(a.m && Math.abs(a.m[1] - a.py) < 240 ? [a.m[1]] : [], a.k ? [a.k[1]] : [], fly ? [52] : []), top = Math.min.apply(null, ys) - 34, bot = Math.max.apply(null, ys) + 32,
        sc = Math.max(0.66, Math.min(1, 250 / (bot - top))), vh = 250 / sc, old = fly ? a.k[1] - 110 : a.py - 190, lo = bot - vh, camT = lo <= top ? Math.min(top, Math.max(lo, old)) : fly ? top : old;
      camT = Math.max(-20, Math.min((BEST.wh || 580) - vh, camT)); if (i === 0 || XC == null) { XC = camT; XS = sc; } XC += (camT - XC) * 0.18; XS += (sc - XS) * 0.18; var cam = Math.round(XC), zs = XS;
      function Rr(col, x, y, w2, h2) { cx2.fillStyle = col; cx2.fillRect(Math.round(x), Math.round(y - cam), w2, h2); }
      cx2.setTransform(1, 0, 0, 1, 0, 0); cx2.fillStyle = '#dfe9f5'; cx2.fillRect(0, 0, 320, 250); cx2.setTransform(zs, 0, 0, zs, Math.round(160 - 160 * zs), 0); Rr('#181425', 0, -30, 320, 38); Rr('#e43b44', 0, 80, 320, 3); Rr('#0099db', 0, 400, 320, 5); if (BEST.wh > 700) { Rr('#e43b44', 0, 560, 320, 5); Rr('#0099db', 0, 720, 320, 5); } Rr('#bcd3ee', 102, 83, 116, 54); Rr('#e43b44', 102, 135, 116, 2);
      Rr('#ffffff', NET_L, 48, NET_R - NET_L, 32); Rr('#e43b44', NET_L - 4, 44, NET_R - NET_L + 8, 4); Rr('#e43b44', NET_L - 4, 44, 4, 38); Rr('#e43b44', NET_R, 44, 4, 38);
      Rr(OUT, a.gx - 1, 66, GW + 2, 30); Rr('#3b55b8', a.gx, 67, GW, 14); Rr('#ffffff', a.gx, 81, GW, 14); Rr(OUT, a.gx + 13, 53, 18, 16); Rr('#f4f4f4', a.gx + 14, 54, 16, 14);
      a.d.forEach(function (q) { cx2.drawImage(df, Math.round(q[0]), Math.round(q[1] - 12 - cam), 51, 54); }); if (a.c) cx2.drawImage(df, Math.round(a.c[0] - 25), Math.round(a.c[1] - 27 - cam), 51, 54);
      for (var j = Math.max(0, i - 7); j <= i; j++) if (fr[j].k && fr[j].f) Rr(BEST.top ? '#2ce8f5' : '#8b9bb4', fr[j].k[0] - 2, fr[j].k[1] - 2, 4, 4);
      if (a.m) { var mi = img('mate.png') || spr.me; cx2.globalAlpha = 0.8; cx2.drawImage(mi, Math.round(a.m[0] - 25), Math.round(a.m[1] - 27 - cam), 51, 54); cx2.globalAlpha = 1; }
      cx2.drawImage(me, Math.round(a.px - 25), Math.round(a.py - 27 - cam), 51, 54); if (a.k) { Rr(OUT, a.k[0] - 5, a.k[1] - 3, 10, 6); Rr('#3a4466', a.k[0] - 4, a.k[1] - 2, 8, 3); }
      cx2.setTransform(1, 0, 0, 1, 0, 0); cx2.font = '8px "Press Start 2P", monospace'; cx2.textAlign = 'left'; cx2.textBaseline = 'top'; cx2.fillStyle = OUT; cx2.fillRect(6, 6, 74, 14); cx2.fillStyle = '#fee761'; cx2.fillText(tr('ПОВТОР'), 10, 9);
      if (tt > 3.6) { cx2.textAlign = 'center'; cx2.font = '14px "Press Start 2P", monospace'; cx2.fillStyle = OUT; cx2.fillText(BEST.label, 162, 112); cx2.fillStyle = BEST.top ? '#2ce8f5' : '#63c74d'; cx2.fillText(BEST.label, 160, 110); }
    }, 33);
  }
  // таблица лиги: чужие очки растут с числом сыгранных туров, твои от побед
  function leagueTable() {
    view = 'table'; var n = 0, w = 0, k; for (k in S.done) if (+k <= LIMIT) n++; for (k in (S.res || {})) if (+k <= LIMIT && S.res[k]) w++;
    var T2 = [['Докеры', 0.74], ['Малая Медведица', 0.66], ['Айсберг', 0.58], ['Ледоруб', 0.5], ['Прибой', 0.44], ['Кедры', 0.38], ['Вьюга', 0.3], ['Кометы', 0.18]].map(function (q) { return [q[0], Math.round(n * 2 * q[1])]; }); T2.push([TEAM, w * 2]);
    T2.sort(function (a, b) { return b[1] - a[1] || (a[0] === TEAM ? -1 : 1); });
    var gl = (S.ag && S.ag.goals) || 0, SC = [['Принц, «Докеры»', Math.round(n * 7.2) + 3], ['№ 88, «Малая Медведица»', Math.round(n * 6.1) + 2], ['№ 27, «Айсберг»', Math.round(n * 5.4) + 1], ['Штанга, «' + TEAM + '»', Math.round(n * 3.1)], [(S.name || 'Ты') + ', № ' + (S.num || '9'), gl]].sort(function (a, b) { return b[1] - a[1]; });
    function row(a, b, me) { return '<span style="color:' + (me ? '#fee761' : '#fff') + '">' + esc(a) + '</span><b style="color:' + (me ? '#fee761' : '#c0cbdc') + '">' + b + '</b>'; }
    screen('ТАБЛИЦА', '<span class="tag">ЮНИОРСКАЯ ЛИГА · СЫГРАНО ' + n + '</span><h1 class="h1">ТАБЛИЦА</h1><section class="panel"><h2 class="h2">КОМАНДЫ · ОЧКИ</h2><div class="stats">' + T2.map(function (q, i) { return row((i + 1) + '. ' + q[0], q[1], q[0] === TEAM); }).join('') + '</div></section>' +
      '<section class="panel"><h2 class="h2">БОМБАРДИРЫ · ГОЛЫ</h2><div class="stats">' + SC.map(function (q, i) { return row((i + 1) + '. ' + q[0], q[1], q[0].indexOf('№ ' + (S.num || '9')) > 0 && q[0].indexOf('«') < 0); }).join('') + '</div></section>' +
      (nickNow() !== crowdNick() ? '<p class="note">Трибуны зовут тебя: ' + esc(nickNow()) + '.</p>' : '<p class="note">В раздевалке ты Малой.' + (crowdNick() !== 'Малой' ? ' Трибуны зовут тебя: ' + crowdNick() + '. Причина: ' + nickWhy(crowdNick()) + '.' : '') + '</p>'), '<button class="btn" type="button" data-act="home">НАЗАД</button>');
  }
  /* ---------- смысл на льду: решения поверх площадки, реплики партнёров, блокнот ---------- */
  var ICE = null, _decideScreen = decide;
  // решение принимается на льду: вопрос, два-три ответа, шесть секунд. Не выбрал: промолчал
  decide = function (mid, key, q, opts, cb, tag) {
    if (key !== 'cele' || !G || SIM || !document.getElementById('rink')) return _decideScreen(mid, key, q, opts, cb, tag);
    ICE = { mid: mid, key: key, q: q, opts: opts, cb: cb, at: Date.now(), t: 7, ph: 'ask', tag: tag || 'СКАМЕЙКА' }; view = 'ice'; G.pauseText = null; cancelAnimationFrame(raf); PL = PR = null; setTimeout(function () { cancelAnimationFrame(raf); iceLoop(); }, 0);
  };
  function iceRects() { var n = ICE.opts.length, h = n > 2 ? 58 : 70, y0 = 196; return ICE.opts.map(function (o, i) { return { x: 14 - EX, y: y0 + i * (h + 8), w: W - 28 + 2 * EX, h: h }; }); }
  function icePick(i) {
    var d = ICE, o = i >= 0 ? d.opts[i] : null, lines = o ? (o.apply() || []) : ['Ты промолчал. Ничего не изменилось.'], spirit = o ? (o.vals || []).filter(function (v) { return S.values.indexOf(v) >= 0; })[0] : null;
    if (spirit && S.values.length) { S.core = true; if (G) G.core = true; lines.push('Суперсила готова: это по-твоему. Твоя черта: «' + spirit + '»'); }
    if (o) { S.dec = S.dec || {}; S.dec[d.mid + ':' + d.key] = o.label; } save(); log(d.mid, 'decision', { key: d.key, choice: i, ms: Date.now() - d.at, spirit: spirit || null, ice: true });
    d.ph = 'res'; d.t = 2.6; d.label = o ? o.label : 'ПРОМОЛЧАЛ'; d.lines = lines; d.i = i; d.spirit = !!spirit;
  }
  function iceTap(q) { if (!ICE) return; if (ICE.ph === 'res') { if (ICE.t < 2.2) ICE.t = 0; return; } var rs = iceRects(); for (var i = 0; i < rs.length; i++) if (q[0] > rs[i].x && q[0] < rs[i].x + rs[i].w && q[1] > rs[i].y && q[1] < rs[i].y + rs[i].h) return icePick(i); }
  function iceLoop() {
    if (!ICE) return; var now = performance.now(), dt = Math.min(0.05, (now - (ICE.last || now)) / 1000); ICE.last = now; ICE.t -= dt;
    if (ICE.ph === 'ask' && ICE.t <= 0) icePick(-1);
    if (ICE.ph === 'res' && ICE.t <= 0) { var d = ICE; ICE = null; return d.cb(Math.max(0, d.i), d.spirit); }
    if (G && document.getElementById('rink')) { draw(); iceDraw(); } raf = requestAnimationFrame(iceLoop);
  }
  function iceDraw() {
    cx.setTransform(1, 0, 0, 1, EX, 0); cx.textBaseline = 'top'; cx.fillStyle = 'rgba(14,12,24,.97)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.textAlign = 'center'; /* круг 11: окно выбора непрозрачное, надписи матча сквозь него не видны */
    cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#e43b44'; cx.fillText(hands(ICE.tag), W / 2, 40);
    if (ICE.ph === 'ask') { cx.font = '600 20px Handjet, "Arial Narrow", sans-serif'; cx.fillStyle = '#ffffff'; wrap(hands(ICE.q), W / 2, 62, W - 36 + 2 * EX, 21);
      iceRects().forEach(function (r, i) { var o = ICE.opts[i]; R(OUT, r.x - 3, r.y - 3, r.w + 6, r.h + 6); R('#feae34', r.x, r.y, r.w, r.h); R('#fee761', r.x, r.y, r.w, 4); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = OUT; wrap(hands(o.label), W / 2, r.y + 14, r.w - 16, 13);
        if (mineOf(o)) { cx.fillStyle = '#181425'; cx.fillText(tr('ПО-ТВОЕМУ') + ': ' + mineOf(o).toUpperCase(), W / 2, r.y + r.h - 14); } });
      R('#262b44', 40, 176, 240, 8); R(ICE.t < 2 ? '#e43b44' : '#fee761', 40, 176, Math.max(0, 240 * ICE.t / 7), 8); }
    else { cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = '#fee761'; wrap(hands(ICE.label), W / 2, 110, W - 40 + 2 * EX, 16); cx.font = '600 20px Handjet, "Arial Narrow", sans-serif'; cx.fillStyle = '#ffffff'; var yy = 190; ICE.lines.forEach(function (l) { wrap(hands(l), W / 2, yy, W - 40 + 2 * EX, 21); yy += 52; }); }
    cx.textAlign = 'left';
  }
  // реплики партнёров поверх игры: коротко, не чаще раза в пять секунд
  function bark(who, list) { var g = G; if (!g || SIM || M.noHints || M.blind || g.barkCd > 0 || g.so) return; g.bark = { who: who, text: list[Math.floor(Math.random() * list.length)], t: 2 }; g.barkCd = 5.5; }
  function barkDraw(g) { if (!g.bark || g.bark.t <= 0 || g.fight || U3Z.ov) return; if (coachIs(g.bark.who)) return coachDraw(g); cx.font = '10px "Press Start 2P", monospace'; cx.textAlign = 'left';
    /* O2: реплика скамейки стоит там же, где реплика тренера: под табло у левого борта. Внизу остаются только кнопки */
    var bsp = typeof p3Span === 'function' ? p3Span(U3SAY + 2, 22) : [2 - EX, W - 2 + EX], xL = bsp[0] + 6, nm = tr(g.bark.who) + ':', w1 = cx.measureText(nm).width, maxw = bsp[1] - bsp[0] - 12 - 22 - w1, ws = tr(g.bark.text).split(' '), ls = [], cur = '', q, t, ww = 0;
    for (q = 0; q < ws.length; q++) { t = cur ? cur + ' ' + ws[q] : ws[q]; if (cur && cx.measureText(t).width > maxw) { ls.push(cur); cur = ws[q]; } else cur = t; } if (cur) ls.push(cur);
    for (q = 0; q < ls.length; q++) ww = Math.max(ww, cx.measureText(ls[q]).width);
    var bw = w1 + ww + 22, bh = 8 + ls.length * 14, bx = xL + 2, by = U3SAY + 4; u3Put(bx - 2, by - 2, bw + 4, bh + 4);
    R(OUT, bx - 2, by - 2, bw + 4, bh + 4); R('#262b44', bx, by, bw, bh); cx.fillStyle = '#2ce8f5'; cx.fillText(nm, bx + 6, by + 6); cx.fillStyle = '#ffffff'; for (q = 0; q < ls.length; q++) cx.fillText(ls[q], bx + 12 + w1, by + 6 + q * 14); }
  /* ---------- шкафчик: подарки со сроком службы ---------- */
  function invHtml() { invGive(); var inv = S.inv || {}, p = skPathNow(), all = Object.keys(ITEMS).filter(function (k) { return inv[k]; }), ks = all.filter(function (k) { return itPath(k) === p; }), old = all.filter(function (k) { return itPath(k) < p; }); S.invNew = false;
    var h = '<section class="panel"><h2 class="h2">В ШКАФЧИКЕ</h2>', gr = typeof pxGiftRows === 'function' ? pxGiftRows() : '', ic = function (k) { return typeof itIcon === 'function' ? itIcon(k) : ''; };
    /* V147: сначала надетое, потом то, что ещё служит, в конце отслужившее */
    ks.sort(function (x, y) { var a = inv[x], b = inv[y]; return (a.left <= 0) - (b.left <= 0) || (b.on ? 1 : 0) - (a.on ? 1 : 0); });
    if (p !== 3) h += gr;
    if (!ks.length) h += '<p class="note">' + (p > 1 ? 'На этом пути тебе пока ничего не подарили. ' : 'Пока только своя экипировка. ') + 'Вещи дарят партнёры, тренер и трибуны, когда ты это заслужил. Подарок служит ' + ITLIFE + ' матча: решай, когда его надеть.</p>';
    ks.forEach(function (k) { var q = inv[k], it = ITEMS[k], dead = q.left <= 0;
      h += '<div class="skrow' + (q.on ? ' skrow--rec' : '') + '">' + ic(k) + '<div class="grow"><b>' + it[0] + '</b><span>' + it[1] + ': ' + it[2].replace(/ ([^.!?»]+\.)$/, '</span><span style="color:#2ce8f5">$1') + '</span><span style="color:' + (dead ? '#8b9bb4' : '#63c74d') + '">' + (dead ? 'Отслужила. Остаётся на память.' : 'Осталось матчей: ' + q.left) + '</span></div>' +
        (dead ? '' : '<button class="skbtn" type="button" style="min-width:76px" data-act="invtgl" data-k="' + k + '">' + (q.on ? 'СНЯТЬ' : 'НАДЕТЬ') + '</button>') + '</div>'; });
    if (ks.length) h += '<p class="note">Каждая игра в надетой вещи уменьшает её запас на один матч. Своя экипировка не ломается.</p>';
    h += '</section>';
    /* круг 12, заход 3: вещи прошлых путей лежат на отдельной полке и на игру не влияют */
    if (old.length || (p === 3 && gr)) { h += '<section class="panel"><h2 class="h2">ПОЛКА «НА ПАМЯТЬ»</h2>';
      old.forEach(function (k) { var it = ITEMS[k]; h += '<div class="skrow skrow--old">' + ic(k) + '<div class="grow"><b>' + it[0] + '</b><span>' + it[1] + ': ' + it[2].replace(/ [^.!?»]+\.$/, '') + '</span><span style="color:#8b9bb4">' + (itPath(k) === 1 ? 'Память о «Северном Ветре».' : 'Память о «Звезде Столицы».') + '</span></div></div>'; });
      h += (p === 3 ? gr : '') + '<p class="note">Вещи прошлых путей на игру уже не влияют. Они лежат здесь, чтобы ты помнил, кто их подарил.</p></section>'; }
    return h; }
  function invTgl(k) { var q = S.inv && S.inv[k]; if (q && q.left > 0) { q.on = !q.on; save(); log(0, 'item', { k: k, on: q.on, left: q.left }); } starsScreen(); }
  /* ---------- экран навыков: три ветки, очки развития, совет тренера ---------- */
  function skills(msg) {
    skMigrate(); view = 'skills'; if (S.skBack && !msg) { msg = 'Уровни теперь стоят 1, 2 и 3 очка. Все очки вернулись: распредели заново.'; S.skBack = false; save(); } var pts = skPts(), cap = skCap(), news = S.skNews, bad = ''; if (!SIM) { S.ft = S.ft || {}; if (S.ft.sk !== pts) { S.ft.sk = pts; save(); } } /* O3: раздел открыт, кнопка «Навыки» больше не мерцает, пока не придут новые очки */ var rec = S.rec && ((S.sk && S.sk[S.rec.k]) || 0) < cap && !skDmg(S.rec.k) ? S.rec : null;
    /* круг 12, заход 3: потолок уровня растёт на пути 2 (пять уровней) и садится у ветерана (четыре); на пути 3 навыки откатываются и чинятся за очки */
    if (news === 'grow' && !msg) msg = 'Древо выросло: теперь у каждого навыка пять уровней. Четвёртый уровень стоит 4 очка, пятый стоит 5.';
    if (news === 'vet' && !msg) msg = 'Ты ветеран: выше четвёртого уровня навык уже не поднять.' + (S.skVetN ? ' Очки за пятые уровни вернулись, их ' + S.skVetN * 5 + '.' : '') + ' Решения и мелкие травмы теперь могут откатить навык назад, а чинится он за очки.';
    if (news) { if (news === 'hurt' && skDmgAll()) bad = 'Есть навык с откатом: он отмечен красным. Починка стоит вдвое дешевле нового уровня.'; S.skNews = ''; save(); }
    var h = '<div class="skhead"><span>ОЧКИ РАЗВИТИЯ</span><b>' + pts + '</b></div>' + (msg ? '<p class="note" style="color:#63c74d">' + msg + '</p>' : '') + (bad ? '<p class="note" style="color:#ff7a82">' + bad + '</p>' : '') +
      (rec ? '<section class="panel skrec"><b>' + coachNm().toUpperCase() + ' СОВЕТУЕТ: ' + skName(rec.k).toUpperCase() + '</b><p>' + rec.why + (rec.used ? ' Ты послушал.' : ' Решать тебе: это твой путь.') + '</p></section>' : '') +
      '<p class="note">Очко дают за матч, за вторую и третью звезду и за решение по характеру. ' + (cap === 3 ? 'Первый уровень стоит 1 очко, второй 2, третий 3.' : 'Каждый уровень стоит столько очков, какой он по счёту: от 1 до ' + cap + '.') + ' Всё прокачать не получится: выбирай, каким хоккеистом быть.' + (cap === 4 ? ' Откат чинится за половину цены уровня. Решай сам, что важнее: вернуть старый навык или взять новый.' : '') + '</p>';
    SKILLS.forEach(function (b) { h += '<h2 class="h2 sk-' + b[0] + '">' + b[1] + '</h2>';
      b[2].forEach(function (q) { var lv = (S.sk && S.sk[q[0]]) || 0, dm = skDmg(q[0]), fc = skFixCost(q[0]), can = dm ? pts >= fc : lv < cap && pts >= skCost(lv), isRec = rec && rec.k === q[0], n = Math.max(cap, lv + dm), pp = '', i; for (i = 0; i < n; i++) pp += '<i' + (i < lv ? ' class="on"' : i < lv + dm ? ' class="dm"' : '') + '></i>';
        h += '<div class="skrow' + (isRec ? ' skrow--rec' : '') + (dm ? ' skrow--dm' : '') + '"><div class="grow"><b>' + q[1].toUpperCase() + (isRec ? ' <em style="color:#fee761;font-style:normal">★ СОВЕТ</em>' : '') + '</b><span>' + q[2] + '</span>' + (dm ? '<span class="skdm">Откат −' + dm + ': ' + S.skD[q[0]].why + '.</span>' : '') + '</div><span class="pips' + (n > 3 ? ' pips--s' : '') + '">' + pp + '</span>' +
          '<button class="skbtn' + (dm ? ' skbtn--fix' : '') + '" type="button" data-act="skup" data-k="' + q[0] + '"' + (can ? '' : ' disabled') + ' aria-label="' + (dm ? 'Починить: ' : 'Улучшить: ') + q[1] + '">' + (dm ? 'ЧИНИТЬ<br>ЗА ' + fc : lv >= cap ? 'МАКС' : '+ ЗА ' + skCost(lv)) + '</button></div>'; }); });
    screen('НАВЫКИ', h, '<button class="btn btn--ghost" type="button" data-act="home">◀ В РАЗДЕВАЛКУ</button>');
  }
  function skUp(k) { S.sk = S.sk || {}; var lv = S.sk[k] || 0, dm = skDmg(k), c = dm ? skFixCost(k) : skCost(lv), msg; if ((!dm && lv >= skCap()) || skPts() < c) return skills(); S.sk[k] = lv + 1;
    if (dm) { S.skD[k].n--; if (S.skD[k].n <= 0) delete S.skD[k]; S.skFix = (S.skFix || 0) + c; msg = skName(k) + ': уровень ' + S.sk[k] + ' починен.' + (skDmg(k) ? ' Остался ещё один откат.' : ' Навык снова в порядке.'); }
    else { msg = skName(k) + ': уровень ' + S.sk[k] + '.';
      if (S.rec && S.rec.k === k && !S.rec.used) { S.rec.used = true; S.trust = Math.min(3, (S.trust || 0) + 1); msg += ' Послушал тренера (' + coachNm() + '): доверие +1.'; } }
    save(); log(0, 'skill', { k: k, lv: S.sk[k], fix: dm ? 1 : 0 }); var st = document.getElementById('stage'), y = st ? st.scrollTop : 0; skills(msg); st = document.getElementById('stage'); if (st) st.scrollTop = y; }
  /* ---------- раздевалка как меню: всё, что нажимается, подсвечено ---------- */
  function replayId() { var ok = function (id) { var m = MATCHES[id - 1]; return m && S.done[id] && id <= LIMIT && !(m.once && !S.allm); }; if (S.lp && ok(S.lp.id)) return S.lp.id; for (var i = Math.min(LIMIT, MATCHES.length); i >= 1; i--) if (ok(i)) return i; return 0; }
  var FIRST = false;
  // цепочка из 20 матчей: 12 сюжетных и 8 обычных одним рядом
  var CIDM = { 1: 1, 2: 2, 3: 3, 4: 5, 5: 6, 6: 8, 7: 11, 8: 13, 9: 14, 10: 16, 11: 19, 12: 20 };
  function CID(c) { return CIDM[c] || c; }
  function SID(id) { var m = MATCHES[id - 1]; return m && m.sid != null ? m.sid : id; }
  function chain20() {
    var SIDO = { 1: 1, 3: 2, 5: 3, 15: 3.5, 4: 4, 8: 5, 13: 5.5, 9: 6, 17: 6.5, 20: 6.6, 7: 7, 16: 7.5, 11: 8, 6: 9, 14: 9.5, 10: 10, 18: 10.5, 19: 10.6, 2: 11, 12: 12 }, k, D = SCENE.data, nd = {};
    MATCHES.forEach(function (m) { if (m.id <= 20 && SIDO[m.oid] != null) { m.sid = SIDO[m.oid]; if (m.pool) { m.pool = false; m.ord = true; } } else m.sid = m.id; });
    for (k in POOLOPEN) delete POOLOPEN[k];
    var m12 = MATCHES[NID(12) - 1]; if (m12) m12.pickG = null;
    var nd16 = MATCHES[NID(16) - 1]; if (nd16) nd16.about = 'Матч на следующий день после дерби. Голова тёплая с первой секунды: вчерашняя игра ещё с тобой.';
    // сцены написаны под 12 сюжетных номеров: переносим на новые места
    for (k in D) { if (k === 'home') { nd[k] = D[k]; continue; } var n = parseInt(k, 10), suf = k.slice(String(n).length), last = k.slice(-1); D[k].cine = last === 'a' || last === 'p' || { '4c': 1, '10c': 1, '11b': 1, '12b': 1, '12c': 1 }[k] === 1; nd[CID(n) + suf] = D[k]; }
    for (k in D) delete D[k]; for (k in nd) D[k] = nd[k];
    var RM = { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] };
    function ord(o, title, lines) { D[NID(o) + 'a'] = { title: title, bg: 'room', warm: false, cast: RM, lines: lines }; }
    ord(15, 'ВТОРОЙ ВЫЕЗД', [['sht', 'Второй выезд за два дня. Я автобус уже узнаю по запаху.', 'sht=sad:sweat you=smirk bat=norm ded=stern'], ['bat', 'Ноги тяжёлые у всех. Голову береги, она сегодня устанет первой.', 'bat=norm you=norm sht=norm']]);
    ord(13, 'ПЕРЕД ИГРОЙ', [['ded', 'У них удаление за удалением. Весь матч в большинстве.', 'ded=stern you=wow sht=joy bat=norm'], ['sht', 'Нас больше, а страшно всё равно мне.', 'sht=smirk:sweat you=smirk'], ['ded', 'Лишний игрок даёт лишнюю секунду. Потрать её на голову.', 'ded=stern you=norm sht=norm', 'hard']]);
    ord(17, 'ПЕРЕД ИГРОЙ', [['ded', 'Если поведём, они снимут вратаря.', 'ded=stern you=norm sht=wow bat=norm'], ['sht', 'Пустые ворота. Моя мечта. Я и туда попаду в штангу.', 'sht=joy:laugh you=smirk'], ['ded', 'Пустые ворота забирает тот, кто не теряет шайбу.', 'ded=stern you=norm sht=norm', 'hard']]);
    ord(20, 'ТРЕНИРОВКА', [['bat', 'Завтра дерби. Сегодня только броски.', 'bat=stern you=norm sht=norm ded=stern'], ['sht', 'Спорим, я попаду больше? В штангу, конечно.', 'sht=smirk you=joy:laugh']]);
    ord(16, 'НА СЛЕДУЮЩИЙ ДЕНЬ', [['bat', 'Вчера дерби, сегодня опять игра. Календарь нас не спрашивал.', 'bat=norm you=sad sht=sad:sweat ded=stern'], ['you', 'У меня в голове до сих пор вчерашний матч.', 'you=sad:dots bat=norm'], ['bat', 'Тогда первый бросок сделай спокойно. Он покажет, где ты: здесь или там.', 'bat=stern you=norm']]);
    ord(14, 'ПЕРЕД ИГРОЙ', [['ded', 'Судья сегодня свистит в одну сторону. Весь матч вчетвером.', 'ded=stern you=wow sht=sad bat=norm'], ['sht', 'Отлично. Меньше народу, меньше виноватых.', 'sht=smirk you=smirk'], ['ded', 'Шайба будет приходить редко. Не теряй.', 'ded=stern you=norm sht=norm', 'hard']]);
    ord(18, 'ВЫЕЗД', [['bat', 'Выезд. Вратарь у них читает прицел.', 'bat=stern you=norm sht=norm ded=stern'], ['sht', 'А трибуны читают мою фамилию. С ошибками.', 'sht=smirk:sweat you=joy:laugh']]);
    ord(19, 'ПЕРЕД ИГРОЙ', [['ded', 'Период в большинстве, период в меньшинстве, период на равных.', 'ded=stern you=norm sht=wow bat=norm'], ['sht', 'Три разных матча за один билет.', 'sht=smirk you=smirk'], ['ded', 'Голова одна. Вот её и неси через все три.', 'ded=stern you=norm sht=norm', 'hard']]);
    // перенос прогресса со старых номеров (12 сюжетных + обычные 13-20) на новые места
    if (!S.v20) { var P = { 13: 7, 14: 15, 15: 4, 16: 12, 17: 9, 18: 17, 19: 18, 20: 10 }; for (k in CIDM) P[k] = CIDM[k];
      var mv = function (o) { if (!o || typeof o !== 'object') return o; var r = {}, q; for (q in o) r[P[q] || q] = o[q]; return r; };
      ['done', 'stars', 'res', 'mr', 's4', 'life', 'pre', 'st3', 'ser', 'fs', 'hab', 'lf'].forEach(function (f) { if (S[f]) S[f] = mv(S[f]); });
      if (S.sc) { var ns = {}; for (k in S.sc) { var n2 = parseInt(k, 10); ns[isNaN(n2) ? k : (P[n2] || n2) + k.slice(String(n2).length)] = S.sc[k]; } S.sc = ns; }
      if (S.dec) { var nc = {}; for (k in S.dec) { var c = k.indexOf(':'), n3 = +k.slice(0, c); nc[c > 0 && P[n3] ? P[n3] + k.slice(c) : k] = S.dec[k]; } S.dec = nc; }
      (S.note || []).forEach(function (q) { if (P[q.id]) q.id = P[q.id]; });
      ['lp', 'last', 'offer', 'mode'].forEach(function (f) { if (S[f] && P[S[f].id]) S[f].id = P[S[f].id]; });
      if (S.path1 && !S.done[10]) S.path1 = null; S.v20 = 1; save(); }
  }
  // матчи 9-12 по сценарию: решения, третьи звёзды, последняя атака, итог пути
  function story912() {
    var m9 = MATCHES[NID(6) - 1], m10 = MATCHES[NID(10) - 1], m11 = MATCHES[NID(2) - 1], k;
    if (m9) { m9.star3 = 'В каждом периоде первый бросок с выдохом'; m9.s3 = function (r) { return !!r.firstAll; };
      m9.pre = function (done) { decide(m9.id, 'evening', 'Вечер перед игрой. Аня ждёт телефон.', [
        { label: 'ОТДАМ ТЕЛЕФОН И ЛЯГУ', dots: [], vals: ['Дисциплина', 'Ответственность', 'Смирение'], apply: function () { preSet(m9.id, { heat: 0, breathK: 0.95 }); S.form = Math.min(3, (S.form == null ? 1 : S.form) + 1); return ['Холодный старт', 'Форма +1: фокус набирается быстрее']; } },
        { label: 'ПЕРЕСМОТРЮ СВОИ МАТЧИ', dots: [], vals: ['Упорство', 'Любопытство', 'Трудолюбие'], apply: function () { preSet(m9.id, { heat: 0.2, breathK: 1.1 }); S.trust = Math.min(3, (S.trust || 0) + 1); return ['Доверие +1: утром ты пришёл с вопросами', 'Но голова тёплая и выдох длиннее']; } },
        { label: 'ПЕРЕПИСЫВАЮСЬ ДО НОЧИ', dots: [], vals: ['Радость игры'], apply: function () { preSet(m9.id, { heat: 0.35, breathK: 1.1 }); S.form = Math.max(0, (S.form == null ? 1 : S.form) - 1); return ['Тёплый старт', 'Форма −1: герой не выспался, выдох длиннее']; } }], done, 'МАТЧ ' + m9.id + ' · НАКАНУНЕ'); }; }
    if (m10) m10.dec = { 1: { key: 'mate', q: 'Штанга отдал шайбу сопернику, и вам забили. Он бьёт клюшкой о борт.', opts: function () { var same = (S.di || {}).after_goal === 0; return [
      { label: same ? '«БЫВАЕТ. СЛЕДУЮЩУЮ СМЕНУ ЗАБИРАЕМ»' : '«СЛЕДУЮЩАЯ СМЕНА НАША»', dots: [], vals: ['Верность команде', 'Уважение', 'Ответственность', 'Смелость'], apply: function () { G.mheat = Math.max(0, G.mheat - 0.5); S.room = Math.min(3, (S.room || 0) + 1); return [same ? 'Ты сказал ему то же, что сказал себе после первой ошибки' : 'Ты нашёл для него слова', 'Голова партнёра остыла', 'Раздевалка +1']; } },
      { label: '«ДЫШИ. РАЗБЕРЁМ ПОСЛЕ ИГРЫ»', dots: [], vals: ['Спокойствие', 'Смирение', 'Дисциплина'], apply: function () { G.mheat = Math.max(0, G.mheat - 0.35); return ['Голова партнёра остыла']; } },
      { label: '«ВСТАВАЙ. ДОКАЖЕМ НА ЛЬДУ»', dots: [], vals: ['Упорство', 'Смелость'], apply: function () { G.mheat = Math.max(0, G.mheat - 0.15); G.heat = Math.min(1, G.heat + 0.1); G.press = Math.max(0, G.press - 0.1); return ['Партнёр встал, но злость у него осталась: голова остыла лишь немного', 'Ты завёлся вместе с ним: своя голова теплее', 'Соперник давит на вас слабее']; } }]; } } };
    if (m11 && m10) { m11.name = 'ОДИН ШАНС'; m11.rival = 'Зеркало'; m11.one = true; m11.flow = true; m11.oneT = true; m11.mateHead = true; m11.noise = [1, 0, 1];
      m11.about = 'Победа выводит на матч с Академией. Здесь встречается всё, чему ты научился: шум трибун, выходы, горячая голова партнёра. Вратарь идёт за твоим прицелом.';
      m11.g = m10.g; m11.riv = m10.riv; m11.defs = m10.defs; m11.chase = m10.chase; m11.tune = {}; for (k in m10.tune) m11.tune[k] = m10.tune[k];
      m11.star3 = 'Четыре навыка за матч: своё слово, характер, пас в выходе, выдох после пропущенной'; m11.s3 = function (r) { return (r.trig || 0) >= 1 && !!r.coreUsed && (r.asst || 0) >= 1 && !!r.firstAfterBreath; }; }
  }
  function lastAttack(id) { S.la = 1; save(); decide(id, 'last', 'Последняя атака. Вы со Штангой выходите вдвоём. Вратарь закрыл тебя. Штанга открыт. Скауты смотрят.', [
    { label: 'ОТДАЮ ШТАНГЕ', dots: [], vals: ['Верность команде', 'Смирение', 'Уважение'], apply: function () { S.room = Math.min(3, (S.room || 0) + 1); return ['Штанга забил. Впервые за сезон не в штангу', 'Раздевалка +1']; } },
    { label: 'БРОСАЮ САМ', dots: [], vals: ['Смелость', 'Упорство'], apply: function () { return ['Вратарь поймал шайбу. Сирена']; } }], function () { after(id); }, 'МАТЧ ' + id + ' · ПОСЛЕДНЯЯ АТАКА'); }
  function pathEndNew() {
    if (tsetDue()) return tsetAsk();
    var st = 0, w = 0, n = 0, k; for (k in S.stars) if (+k <= 20) { st += S.stars[k]; n++; if (S.res && S.res[k]) w++; } if (!n) n = 20;
    var nk = crowdNick(); S.path1 = { o: 'ПУТЬ ПРОЙДЕН', sc: st }; save(); log(20, 'path_end', { sc: st }); view = 'world';
    screen('ИТОГ ПУТИ', '<span class="tag">ПУТЬ 1 · ТАЛАНТ · ИТОГ</span><h1 class="h1">ПУТЬ ПРОЙДЕН</h1><p class="lead">Скауты сказали: забирать рано. Батю позвали во взрослую команду. Дед остался. ' + (nk === 'Малой' ? 'Тебя теперь зовут по фамилии.' : 'Тебя теперь зовут ' + nk + '.') + '</p>' +
      '<section class="panel"><div class="stats"><span>Побед</span><b>' + w + ' из ' + n + '</b><span>Звёзд за голову</span><b>' + st + ' из ' + n * 3 + '</b></div>' + (n < 20 ? '<p class="note">Сыграно матчей: ' + n + ' из 20. Остальные пропущены для теста и в счёт не идут.</p>' : '') + '</section>' +
      '<section class="panel"><h2 class="h2">ЧТО ДАЛЬШЕ</h2><p>В телефоне одно слово: «Обмен». Второй путь начнётся в команде, где играет Принц. Он ещё в работе.</p><p class="note">Все сцены сезона можно пересмотреть в шкафчике, в разделе «История».</p></section>',
      '<button class="btn" type="button" data-act="film" data-i="0">ФИЛЬМ СЕЗОНА ▶</button><button class="btn btn--ghost" type="button" data-act="home">ДАЛЬШЕ ▶</button>');
  }
  // История: пересмотр уже виденных сцен
  function storyHtml() { var by = {}, any = false, k, h = '', old5 = typeof pxStaleKeys === 'function' ? pxStaleKeys() : []; /* V106: не увиденные сцены давно сыгранных матчей лежат здесь как воспоминания */ for (k in SCENE.data) { if (k === 'home' || !((S.sc && S.sc[k]) || old5.indexOf(k) >= 0)) continue; var id = parseInt(k, 10); (by[id] = by[id] || []).push(k); any = true; }
    if (!any) return ''; var ord = { a: 0, p: 1, b: 2, c: 3 };
    /* V148: история открывается на текущем пути: его сцены стоят первыми, прошлые пути ниже */
    var cur = Math.ceil(((typeof pxNx === 'function' ? pxNx() : next()) || 20) / 20), ids = [], pw = 0; for (var q0 = 1; q0 <= MATCHES.length && q0 <= 60; q0++) if (by[q0]) ids.push(q0);
    ids.sort(function (x, y) { return (Math.ceil(x / 20) === cur ? 0 : 1) - (Math.ceil(y / 20) === cur ? 0 : 1) || x - y; }); var many = ids.length && Math.ceil(ids[0] / 20) !== Math.ceil(ids[ids.length - 1] / 20);
    for (var ii = 0; ii < ids.length; ii++) { var id2 = ids[ii]; by[id2].sort(function (x, y) { var ox = ord[x.slice(-1)], oy = ord[y.slice(-1)]; return (ox == null ? 9 : ox) - (oy == null ? 9 : oy); }); var m = MATCHES[id2 - 1], pq = Math.ceil(id2 / 20);
      if (many && pq !== pw) { pw = pq; h += '<h2 class="h2" style="margin-top:12px">ПУТЬ ' + pq + (pq === cur ? ' · СЕЙЧАС' : '') + '</h2>'; }
      h += '<p class="note" style="margin:10px 0 4px">МАТЧ ' + id2 + (m ? ' · ' + m.name : '') + '</p>' + by[id2].map(function (q) { return '<button class="btn btn--ghost" type="button" data-act="scnre" data-k="' + q + '" style="margin-bottom:6px">▶ ' + SCENE.data[q].title + (old5.indexOf(q) >= 0 ? ' · ВОСПОМИНАНИЕ' : '') + '</button>'; }).join(''); }
    return '<section class="panel"><h2 class="h2">ИСТОРИЯ: ПЕРЕСМОТРИ СЦЕНЫ</h2>' + h + '</section>'; }
  // матч 8 «Без подсказок» по сценарию: решение, что делать с правдой, и третья звезда за холодную голову
  function story58() {
    var m = MATCHES[NID(11) - 1]; if (!m) return;
    m.star3 = 'Ни одного броска с горячей головой'; m.s3 = function (r) { return r.shots > 0 && r.hotShots === 0; };
    m.pre = function (done) { decide(m.id, 'truth', 'Ты нашёл лист со своей фамилией и подписью Деда. Через пять минут выход. Что делаешь с правдой?', [
      { label: 'СКАЖУ КОМАНДЕ ПРО АКАДЕМИЮ', dots: [], vals: ['Честность', 'Смелость', 'Верность команде'], apply: function () { preSet(m.id, { heat: 0.3 }); S.room = Math.min(3, (S.room || 0) + 1); return ['Раздевалка +1: команда знает, за что сегодня играет', 'Голова тёплая: ты всё ещё злишься']; } },
      { label: 'ПРОМОЛЧУ ДО КОНЦА ИГРЫ', dots: [], vals: ['Дисциплина', 'Спокойствие', 'Смирение'], apply: function () { preSet(m.id, { heat: 0.45 }); return ['Голова горячее: ты несёшь это в одиночку']; } },
      { label: 'ПОТРЕБУЮ ОТВЕТА У БАТИ', dots: [], vals: ['Упорство', 'Любопытство'], apply: function () { preSet(m.id, { heat: 0 }); S.room = Math.max(0, (S.room || 0) - 1); return ['Батя ответил коротко. Голова остыла', 'Раздевалка −1: разговор слышали все']; } }], done, 'МАТЧ ' + m.id + ' · ПЕРЕД ИГРОЙ'); };
  }
  // плашки под вариантом решения: вариант проигрывается вхолостую, игра смотрит, что сдвинулось, и возвращает всё назад
  function chipsOf(o) {
    if (o._ch != null) return o._ch; var keep = JSON.stringify(S), g0 = {}, k, id = D ? D.mid : 0, st = MATCHES.map(function (m) { return m.star3; });
    if (G) for (k in G) { if (G[k] == null || typeof G[k] !== 'object') g0[k] = G[k]; }
    function snap() { return { t: S.trust || 0, r: S.room || 0, p: S.rep || 0, f: S.form == null ? 1 : S.form, h: G ? G.heat : 0, pr: G ? G.press : 0, fa: G ? !!G.fast : false, se: G ? !!G.shortEnd : false, ph: S.pre && S.pre[id] && S.pre[id].heat != null ? S.pre[id].heat : null, gl: S.p2 ? S.p2.g || 0 : 0, dm: S.p2 && S.p2.mir ? S.p2.mir.filter(function (x) { return !x; }).length : 0, ml: S.p3 ? S.p3.mal || 0 : 0 }; }
    if (S.p3 && S.p3.m43) S.p3.m43 = 0; var b = snap(), a = b, c = [], LR = ''; try { LR = o.apply(); a = snap(); LR = LR && LR.join ? LR.join(' | ') : String(LR || ''); } catch (e) { LR = ''; }
    function chip(cls, t) { c.push('<span class="dch dch--' + cls + '">' + t + '</span>'); }
    function mt(n, d) { if (d) chip(d > 0 ? 'up' : 'dn', n + (d > 0 ? ' ▲ +' : ' ▼ −') + Math.abs(d)); }
    function sc(n, x, y) { if (x !== y) c.push(scaleChip(n, x, y)); } sc('ДОВЕРИЕ', b.t, a.t); sc('РАЗДЕВАЛКА', b.r, a.r); sc('РЕПУТАЦИЯ', b.p, a.p); mt('ФОРМА', a.f - b.f); mt('СЛАВА', a.gl - b.gl); mt('ДОВЕРИЕ МАЛОГО', a.ml - b.ml); if (a.dm > b.dm) chip('dn', 'ЗЕРКАЛО ▼ ЧЕРТА ТУСКНЕЕТ'); if (a.dm < b.dm) chip('up', 'ЗЕРКАЛО ▲ ЧЕРТА ГОРИТ');
    /* V44: шкала уже на краю и не сдвинулась, а итог решения о ней говорит: плашка есть и называет это прямо (тот же источник, что у текста итога) */
    if (a.gl === b.gl && /Слава уже на пределе/.test(LR)) chip('up', 'СЛАВА: УЖЕ НА ПРЕДЕЛЕ');
    [['ДОВЕРИЕ', 'Доверие', a.t - b.t], ['РАЗДЕВАЛКА', 'Раздевалка', a.r - b.r], ['РЕПУТАЦИЯ', 'Репутация', a.p - b.p]].forEach(function (q) { if (q[2]) return; if (new RegExp(q[1] + '[^|]{0,10}уже полн').test(LR)) chip('up', q[0] + ': УЖЕ ПОЛНАЯ ШКАЛА'); else if (new RegExp(q[1] + '[^|]{0,10}уже на нуле').test(LR)) chip('dn', q[0] + ': УЖЕ НА НУЛЕ'); });
    var hd = a.ph !== b.ph && a.ph != null ? (a.ph > 0.1 ? 1 : -1) : a.h > b.h + 0.01 ? 1 : a.h < b.h - 0.01 ? -1 : 0;
    var hv = a.ph !== b.ph && a.ph != null ? a.ph : Math.abs(a.h - b.h), hl = hd > 0 ? (hv < 0.2 ? 1 : hv < 0.3 ? 2 : 3) : 2; /* V43, V46: сила сдвига головы словами */
    if (hd) c.push(headChip(hd > 0, '', hl));
    if (a.pr > b.pr + 0.01) c.push(headChip(true, 'ДАВЛЕНИЕ', a.pr - b.pr < 0.08 ? 1 : 2));
    /* V45: у варианта, который не двигает ни одной шкалы, тоже есть плашка: зарядит ли он характер или ничего не изменит */
    if (!c.length) { var mn = typeof mineOf === 'function' ? mineOf(o) : ''; chip('mute', 'ШКАЛЫ НА МЕСТЕ'); if (mn) chip('mute', 'ЗАРЯДИТ ХАРАКТЕР'); } if (a.fa && !b.fa) chip('up', 'ПАС БЫСТРЕЕ'); if (a.se && !b.se) chip('dn', 'КОНЦОВКА КОРОЧЕ');
    var o2 = JSON.parse(keep); for (k in S) delete S[k]; for (k in o2) S[k] = o2[k];
    if (G) { for (k in G) if (!(k in g0) && (G[k] == null || typeof G[k] !== 'object')) delete G[k]; for (k in g0) G[k] = g0[k]; }
    MATCHES.forEach(function (m, i) { m.star3 = st[i]; });
    return (o._ch = c.length ? '<span class="chips">' + c.join('') + '</span>' : '');
  }
  // Дед предлагает вслух: соперник сильнее за четвёртую звезду или смена полегче. Решает игрок
  function offerAsk(of, cb) {
    var om5 = MATCHES[of.id - 1]; if (of.k === 'hard' && of.id > 20 && om5 && (om5.onlySO || om5.series || om5.record || [32, 39, 58, 60].indexOf(of.id) >= 0)) return cb(); /* перед буллитами, серией, обязательной победой и матчем 32 соперника посильнее не предлагают: там свой сюжет */
    view = 'offer'; FLOW = cb; pick.of = of; var hard = of.k === 'hard', l2 = of.lv === 2, ofW = typeof pxWho === 'function' ? pxWho(of.id, 'Дед') : 'Дед', ofV = ofW === 'Шеф'; /* V109: Шеф со всеми на «вы». V52: первая ступень называется «сильное звено», а не «второе» */
    if (hard && of.lv === 3) return screen(ofW.toUpperCase(), '<span class="tag">' + (typeof pxWho === 'function' ? pxWho(of.id, 'ДЕД') : 'ДЕД') + ' ЗОВЁТ</span><h1 class="h1">' + (of.again ? 'И ЛУЧШУЮ ПЯТЁРКУ ТЫ ПРОШЁЛ' : 'ПЕРВОЕ ЗВЕНО ТЫ РАЗНЁС') + '</h1><p class="lead">' + (of.again ? 'Выпускаю против их лучшей пятёрки ещё раз. ' : 'Выпускаю тебя против их лучшей пятёрки: сильнейшие со всех звеньев. ') + 'Победишь: четвёртая звезда и репутация.</p>' + showTag('of3') +
      '<button class="opt" type="button" data-act="offer" data-v="yes"><b>ДАВАЙ ЛУЧШУЮ ПЯТЁРКУ</b></button><button class="opt" type="button" data-act="offer" data-v="no"><b>НЕ СЕГОДНЯ</b></button><p class="note">Это только на один матч. Никто не подкручивает игру за твоей спиной: всё, что меняется, ' + ofW + ' говорит вслух.</p>');
    if (of.keep) return screen(ofW.toUpperCase(), '<span class="tag">ДЕД ПРЕДЛАГАЕТ</span><h1 class="h1">ПЕРВОЕ ЗВЕНО ТЫ ОБЫГРАЛ</h1><p class="lead">Могу ставить тебя против их первого звена в каждом матче. За каждую победу: четвёртая звезда и репутация. Уговор действует, пока не проиграешь или сам не скажешь «хватит».</p>' + showTag('of2') +
      '<button class="opt" type="button" data-act="offer" data-v="keep"><b>ДАВАЙ В КАЖДОМ МАТЧЕ</b></button><button class="opt" type="button" data-act="offer" data-v="yes"><b>ТОЛЬКО В СЛЕДУЮЩЕМ</b></button><button class="opt" type="button" data-act="offer" data-v="no"><b>НЕ СЕГОДНЯ</b></button><p class="note">Никто не подкручивает игру за твоей спиной: всё, что меняется, ' + ofW + ' говорит вслух.</p>');
    screen(ofW.toUpperCase(), '<span class="tag">ДЕД ПРЕДЛАГАЕТ</span><h1 class="h1">' + (!hard ? 'ДВА ПОРАЖЕНИЯ ПОДРЯД' : l2 ? (of.again ? (ofV ? 'ПЕРВОЕ ЗВЕНО ВЫ ТОЖЕ ПРОШЛИ' : 'ПЕРВОЕ ЗВЕНО ТЫ ТОЖЕ ПРОШЁЛ') : (ofV ? 'СИЛЬНОЕ ЗВЕНО ВЫ ПРОШЛИ' : 'СИЛЬНОЕ ЗВЕНО ТЫ ПРОШЁЛ')) : 'ЛЕГКО БЫЛО?') + '</h1><p class="lead">' + (!hard ? 'Дам ' + (ofV ? 'вам' : 'тебе') + ' смену полегче. За такой матч максимум две звезды.' : l2 ? (of.again ? 'Выпускаю против их первого звена ещё раз. ' : 'Выпускаю ' + (ofV ? 'вас' : 'тебя') + ' против их первого звена. ') + (ofV ? 'Победите' : 'Победишь') + ': четвёртая звезда и репутация.' : 'В следующем матче выпускаю ' + (ofV ? 'вас' : 'тебя') + ' против их сильного звена: играть будет труднее. ' + (ofV ? 'Победите' : 'Победишь') + ': четвёртая звезда.') + '</p>' + showTag(!hard ? 'of0' : l2 ? 'of2' : 'of1') +
      '<button class="opt" type="button" data-act="offer" data-v="yes"><b>' + (!hard ? 'ДАВАЙ ПОЛЕГЧЕ' : l2 ? 'ДАВАЙ ПЕРВОЕ ЗВЕНО' : 'ДАВАЙ СИЛЬНОЕ ЗВЕНО') + '</b></button><button class="opt" type="button" data-act="offer" data-v="no"><b>' + (hard ? 'НЕ СЕГОДНЯ' : 'ИГРАЮ КАК ЕСТЬ') + '</b></button><p class="note">Это только на один матч. Никто не подкручивает игру за твоей спиной: всё, что меняется, ' + ofW + ' говорит вслух.</p>');
  }
  function keepNote() { return S.keep ? '<div id="keep5"><p class="note">Уговор с Дедом: в следующем матче снова их первое звено.</p><button class="btn btn--ghost" type="button" data-act="keepoff">ХВАТИТ ПЕРВОГО ЗВЕНА</button></div>' : S.keepEnd ? '<p class="note">Уговор закончен: ' + coachNm() + ' вернул обычные смены.</p>' : ''; }
  function modeNote(id) { return modeNote0(id) + keepNote(); }
  function modeNote0(id) { var w = S.modeWas, l3 = S.modeLvWas === 3, zv = l3 ? 'лучшую пятёрку' : S.modeLvWas === 2 ? 'первое звено' : 'сильное звено'; return w === 'hard' ? (S.s4 && S.s4[id] ? '<p class="line">Четвёртая звезда ★: ты обыграл их ' + zv + '.' + (S.modeLvWas >= 2 ? ' Репутация +1.' : '') + '</p>' : '<p class="note">' + (l3 ? 'Их лучшая пятёрка оказалась сильнее.' : 'Их ' + zv + ' оказалось сильнее.') + ' Четвёртая звезда ждёт.</p>') : w === 'easy' ? '<p class="note">Смена полегче: за этот матч максимум две звезды.</p>' : ''; }
  var VMEAN = { 'Трудолюбие': 'доделываю, даже когда не идёт', 'Честность': 'признаю свою ошибку сразу', 'Смелость': 'бросаю, когда на мне защитник', 'Дисциплина': 'делаю одно и то же перед каждым броском', 'Верность команде': 'играю на партнёра, а не на себя', 'Спокойствие': 'остываю сразу после пропущенной', 'Любопытство': 'пробую новое, а не жду', 'Упорство': 'забиваю после двух промахов', 'Ответственность': 'отвечаю за пропущенную следующим броском', 'Уважение': 'не спорю с судьёй и партнёром', 'Радость игры': 'играю, потому что нравится', 'Смирение': 'принимаю решение тренера и работаю дальше' };
  function lifeTry() {
    view = 'life'; var r = S.reset || {}, n = pick.tr || 0, st = [r.g || 'Движение', 'ВЫД' + 'ОХ', '«' + (r.w || 'Здесь') + '»'];
    screen('ПЕРЕЗАГРУЗКА', '<span class="tag">ПОПРОБУЙ СЕЙЧАС</span><h1 class="h1">ТВОЯ ПЕРЕЗАГРУЗКА</h1><p class="lead">Нажми по порядку. Это три секунды.</p>' +
      st.map(function (x, i) { return '<button class="opt" type="button" data-act="trystep" data-i="' + i + '"' + (i === n ? '' : ' disabled') + ' style="' + (i < n ? 'border-color:#63c74d;opacity:1' : '') + '"><b>' + (i < n ? '✔ ' : (i + 1) + '. ') + esc(x) + '</b></button>'; }).join('') +
      (n >= 3 ? '<p class="line">Вот и всё. На льду так же: после каждой ошибки.</p>' : ''), n >= 3 ? '<button class="btn" type="button" data-act="trydone">ДАЛЬШЕ ▶</button>' : '');
  }
  function lifeDue(id) { if (SIM || (navigator.webdriver && !window.__scenes)) return null; var n = S.note || []; for (var i = 0; i < n.length; i++) if (n[i].id < id && !(S.lf && S.lf[n[i].id]) && Date.now() - (n[i].ts || 0) > 18 * 3600000) return n[i]; return null; }
  function lifeAsk(n, cb) {
    view = 'lifeask'; FLOW = cb; pick.la = n.id; var who = n.id === 4 ? 'БАТЯ' : 'ДЕД';
    screen('ВОПРОС', '<span class="tag">' + who + ' СПРАШИВАЕТ</span><h1 class="h1">ПРОБОВАЛ?</h1><section class="panel panel--hot"><h2 class="h2">' + n.h + '</h2><p>' + n.t + '</p></section>' +
      [['yes', 'ПРОБОВАЛ'], ['forgot', 'ЗАБЫЛ'], ['none', 'ТРЕНИРОВКИ НЕ БЫЛО']].map(function (o) { return '<button class="opt" type="button" data-act="lifeans" data-v="' + o[0] + '"><b>' + o[1] + '</b></button>'; }).join('') + '<p class="note">Ответ видишь только ты. На игру он не влияет.</p>');
  }
  function lifeAns(v) {
    var id = pick.la, who = id === 4 ? 'БАТЯ' : 'ДЕД'; S.lf = S.lf || {}; S.lf[id] = v; save(); log(id, 'life_ask');
    var line = v === 'yes' ? [who, id === 4 ? 'Вот и я так делаю. Работает не сразу.' : 'Хорошо. Не рассказывай. Делай дальше.'] : v === 'forgot' ? ['ШТАНГА', 'Я тоже забыл. Я даже забыл, что забыл.'] : [who, 'Значит, на следующей. Блокнот у тебя в шкафчике.'];
    screen('ВОПРОС', '<span class="tag">' + line[0] + '</span><p class="lead">' + line[1] + '</p>', '<button class="btn" type="button" data-act="lifeansgo">ДАЛЬШЕ ▶</button>');
  }
  function home() {
    if (!S.role && !S.done[1] && !FIRST && !navigator.webdriver) { FIRST = true; return runMatch(1); } FIRST = true;
    if (S.lang === 'en') S.lang = 'ru';
    skMigrate(); invGive(); view = 'home'; var nx = next(), sn = scenesNew(), rid = nx || replayId(), W0 = 320, H0 = 480;
    if (typeof hubHome === 'function') return hubHome(nx, sn, rid); /* версия 99: главный экран с нижней панелью и шторками (hub-next.js). Код ниже остался для сборки без этого модуля */

    function hs(x, y, w, h, cls, attrs, label, aria) { return '<button class="hs ' + cls + '" type="button" ' + attrs + ' aria-label="' + aria + '" style="left:' + (x / W0 * 100).toFixed(2) + '%;top:' + (y / H0 * 100).toFixed(2) + '%;width:' + (w / W0 * 100).toFixed(2) + '%;height:' + (h / H0 * 100).toFixed(2) + '%"><i></i><span>' + label + '</span></button>'; }
    var h = (S.role ? '<div class="hcard" data-act="chr" role="button" tabindex="0" aria-label="Твой характер" style="cursor:pointer"><b class="hnum">' + esc(S.num) + '</b><div class="hwho' + (typeof chrChip === 'function' && chrChip() ? ' hwho--chr' : '') + '"><span class="hnick">МАЛОЙ</span>' + (crowdNick() !== 'Малой' && !(typeof pxNx === 'function' && pxNx() > 20) ? '<span class="hrole" style="color:#fee761">ТРИБУНЫ ЗОВУТ: ' + crowdNick().toUpperCase() + '</span>' : '') + '<span class="hrole">' + (S.role === 'D' ? 'ЗАЩИТНИК' : 'НАПАДАЮЩИЙ') + ' · ' + TEAM.toUpperCase() + '</span>' + (typeof chrChip === 'function' ? chrChip() : '') + '</div><div class="hpips"><span>ДОВЕРИЕ' + pips(S.trust) + '</span><span>РАЗДЕВАЛКА' + pips(S.room) + '</span><span>РЕПУТАЦИЯ' + pips(S.rep || 0) + '</span></div></div>' : '') +
      '<div class="hub"><canvas id="homeroom" width="640" height="960" role="img" aria-label="Раздевалка команды"></canvas>' +
      hs(7, 72, 66, 84, 'hs--bare', 'data-act="table"', '', 'Таблица лиги') +
      hs(79, 73, 44, 112, S.noteNew || S.invNew ? 'hs--new' : '', 'data-act="stars"', S.noteNew ? 'ШКАФЧИК · ЗАДАНИЕ' : S.invNew ? 'ШКАФЧИК · ПОДАРОК' : 'ШКАФЧИК', 'Твой шкафчик: блокнот и звёзды') +
      (sn.length ? hs(126, 130, 150, 88, 'hs--new', 'data-act="scnplay" data-k="' + sn[0] + '"', 'НОВАЯ СЦЕНА', 'Новая сцена сюжета') : hs(126, 130, 150, 88, 'hs--talk', 'data-act="roomtap"', 'РАЗГОВОРЫ · ПОСЛУШАТЬ', 'Послушать, о чём говорят в раздевалке')) +
      hs(262, 72, 50, 54, '', 'data-act="matches"', 'МАТЧИ', 'Все матчи') +
      hs(232, 189, 46, 54, (skPts() > 0 && (S.ft || {}).sk !== skPts()) || S.skNews ? 'hs--new' : '', 'data-act="skills"', skPts() > 0 ? 'НАВЫКИ · ' + skPts() : 'НАВЫКИ', 'Навыки: очков развития ' + skPts()) +
      (rid ? '<button class="hdoor" type="button" data-act="match" data-m="' + rid + '"' + (nx ? '' : ' data-replay="1"') + ' aria-label="Выйти на лёд: матч ' + rid + '"><b>▶ ' + (nx ? 'ИГРАТЬ' : rid === 40 ? 'СЫГРАТЬ ЕЩЁ РАЗ' : 'ПЕРЕИГРАТЬ') /* V4: проигранный по сюжету финал не зовут «переиграть» */ + '</b><span>' + ((typeof pxDoorTag === 'function' && pxDoorTag(rid)) || 'МАТЧ ' + rid + ' · ' + MATCHES[rid - 1].name) + '</span></button>' : '') + '</div>' +
      /* круг 11: что такое реплики на картинке и чем они отличаются от сюжетной сцены */ '<p class="note" id="roomwhy" style="text-align:center;margin:6px 0 0">' + (sn.length ? 'Тебя ждёт сцена сюжета: нажми «НОВАЯ СЦЕНА» на картинке.' : 'Реплики на картинке: разговоры в раздевалке о последнем матче. На игру они не влияют.') + '</p>';
    if (!nx) h += typeof dedOpen === 'function' && dedOpen() && (S.dedHist || []).length < 3 ? '<button class="hded" type="button" data-act="dedhub" aria-label="Ты теперь Дед: три истории, 18 игр"><b>ТЫ ТЕПЕРЬ ДЕД ▶</b><span>СЕЗОН ПРОЙДЕН · ТРИ ИСТОРИИ · 18 ИГР</span></button>' : '<p class="note" style="text-align:center">' + (typeof dedOpen === 'function' && dedOpen() ? 'Сезон пройден. Дальше: «Ты теперь Дед», три истории и 18 игр.' : 'Все готовые матчи пройдены. Продолжение в работе.') + '</p>';
    screen('СЕЗОН', h, ''); homeRoom(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(homeRoom);
  }
  // тренер кричит со скамейки: голова выезжает из-за левого края экрана, рядом облачко
  // круг 12: голова тренера у всех тренеров (Дед, Шеф, Батя). В матче с флешбеками (60) говорит Дед, голова бледная
  function coachIs(w) { return w === 'ДЕД' || (!!M && M.id > 20 && (w === 'ШЕФ' || w === 'БАТЯ') && typeof uiCoachName === 'function' && w === uiCoachName()); }
  function coachDraw(g) { var who = g.bark.who, pale = !!M && !!M.flash && who === 'ДЕД', art = pale ? 'grandfather' : who === 'ШЕФ' ? 'chief' : who === 'БАТЯ' ? 'dad' : '', fimg = art ? img('fc_' + art + '_stern_' + (Math.floor(g.T * 9) % 2 ? 'o' : 'c') + '.png') : null, t = g.bark.t, k = Math.min(1, (2 - Math.min(2, t)) / 0.18 + (t > 2 ? 1 : 0), t / 0.18), sl = Math.round((1 - Math.min(1, k)) * -46), x = 8 - EX + sl, pbx = typeof P3BOX !== 'undefined' ? P3BOX : null, y = pbx && pbx[0] < W / 2 && pbx[3] > U3SAY ? Math.round(pbx[3] + 8) : U3SAY + 4, /* круг 13: голова тренера выезжает под кнопкой «Метеор», а не из-под неё */ open = Math.floor(g.T * 9) % 2, sh = Math.round(Math.sin(g.T * 30) * (t > 1.5 ? 1 : 0));
    if (fimg) { R(pale ? '#8b9bb4' : OUT, x - 4, y - 4, 44, 50); R(pale ? '#dfe9f5' : who === 'ШЕФ' ? '#262b44' : '#124e89', x - 2, y - 2, 40, 46); R(pale ? '#c0cbdc' : who === 'ШЕФ' ? '#181425' : '#3a4466', x - 2, y + 34, 40, 10); if (pale) cx.globalAlpha = 0.6; cx.drawImage(fimg, x - 2 + sh, y + 44 - Math.round(fimg.height * 40 / fimg.width) - 4, 40, Math.round(fimg.height * 40 / fimg.width)); cx.globalAlpha = 1; } else {
    R(OUT, x - 4, y - 4, 44, 50); R('#3a4466', x, y + 30, 36, 14); R('#e43b44', x + 14, y + 30, 6, 14); R('#e8b796', x + 4 + sh, y + 4, 30, 28); R('#c0cbdc', x + 2 + sh, y, 34, 8); R('#c0cbdc', x + 2 + sh, y + 6, 5, 10); R('#c0cbdc', x + 31 + sh, y + 6, 5, 8);
    R(OUT, x + 12 + sh, y + 12, 8, 3); R(OUT, x + 24 + sh, y + 12, 8, 3); R(OUT, x + 14 + sh, y + 15, 4, 4); R(OUT, x + 26 + sh, y + 15, 4, 4); R('#c0cbdc', x + 8 + sh, y + 22, 26, 10); R(OUT, x + 16 + sh, y + 24, 12, open ? 6 : 3); if (open) R('#e43b44', x + 18 + sh, y + 26, 8, 3); }
    if (k < 1) return; cx.font = '10px "Press Start 2P", monospace'; cx.textAlign = 'left'; var maxW = W + EX - (x + 50) - 26, ls = [], line = ''; tr(g.bark.text).split(' ').forEach(function (w) { var q = line ? line + ' ' + w : w; if (cx.measureText(q).width > maxW && line) { ls.push(line); line = w; } else line = q; }); if (line) ls.push(line);
    var w = 0; ls.forEach(function (l) { w = Math.max(w, cx.measureText(l).width); }); var bx = x + 50, by = y + 2, bh = 18 + ls.length * 13;
    R(OUT, bx - 2, by - 2, w + 20, bh + 4); R('#ffffff', bx, by, w + 16, bh); R(OUT, bx - 8, by + 10, 8, 8); R('#ffffff', bx - 6, by + 12, 8, 4); cx.fillStyle = pale ? '#5a6988' : '#e43b44'; cx.fillText(tr(who), bx + 8, by + 4); cx.fillStyle = OUT; ls.forEach(function (l, i) { cx.fillText(l, bx + 8, by + 17 + i * 13); }); }
  // блокнот: задания «в жизни» складываются сюда, обещаний игра не просит
  function noteAdd(id) { var m = MATCHES[id - 1], h = m.life ? m.life.h : 'ДЕНЬ, КОГДА МАЛО ИГРАЛ', t = m.life ? m.life.t : 'Перечитай свои три черты в день, когда мало играл. Характер остаётся с тобой и на скамейке.'; S.note = S.note || []; if (!S.note.some(function (n) { return n.id === id; })) { S.note.push({ id: id, h: h, t: t, ts: Date.now() }); S.noteNew = id; /* V108: помним, какое задание новое */ } S.life[id] = true; save(); log(id, 'note'); }
  /* V108: о новом задании сказано словами на итоге матча (до нажатия «Дальше» оно ещё не в блокноте), на двери шкафчика и первой строкой блокнота */
  function lockTop() { var gift = S.invNew && !S.noteNew; return gift ? invHtml() + notesHtml() : notesHtml() + invHtml(); } /* блокнот наверху; только что подаренная вещь без нового задания стоит выше */
  function noteWill(m) { var sid = typeof SID === 'function' ? SID(m.id) : m.id; return !!m && !(S.life && S.life[m.id]) && !(S.note || []).some(function (n) { return n.id === m.id; }) && (sid === 4 || (sid > 1 && !!m.life)); }
  function noteHint(m) { if (SIM || !noteWill(m)) return ''; var h = m.life ? m.life.h : 'ДЕНЬ, КОГДА МАЛО ИГРАЛ'; return '<p class="note" id="notehint">Новое задание для настоящего льда: «' + h.charAt(0) + h.slice(1).toLowerCase() + '». Оно для твоей настоящей тренировки, не для игры. Блокнот лежит в шкафчике.</p>'; }
  function notesHtml() { var n = (S.note || []).slice(), nw = S.noteNew, ni = nw === true ? n.length - 1 : -1, qi; S.noteNew = false; if (nw && nw !== true) for (qi = 0; qi < n.length; qi++) if (n[qi].id === nw) ni = qi; var nq = ni >= 0 ? n[ni] : null; if (nq) { n.splice(ni, 1); n.unshift(nq); }
    return '<section class="panel panel--hot" id="notes5"><h2 class="h2">БЛОКНОТ: ПОПРОБУЙ НА НАСТОЯЩЕМ ЛЬДУ</h2><p class="line" id="notereal" style="color:#2ce8f5">Это задания для твоей настоящей тренировки, не для игры. В игре их выполнять не нужно. Сделал на своём льду или во дворе: вернись и отметь.</p>' + (nq ? '<p class="line" id="notenew" style="color:#fee761">Новое задание в блокноте: оно первое в списке.</p>' : '') + (n.length ? n.map(function (q) { return '<p><span style="color:#fff">' + q.h + '.</span> ' + q.t + (S.lf && S.lf[q.id] === 'yes' ? ' <span style="color:#63c74d">✔ Пробовал.</span>' : '') + '</p>' + (S.lf && S.lf[q.id] === 'yes' ? '' : '<button class="btn btn--ghost" type="button" data-act="lifemark" data-m="' + q.id + '" style="min-height:40px;padding:8px;font-size:11px;margin-bottom:8px">ОТМЕТИТЬ: ПРОБОВАЛ</button>'); }).join('') : '<p>Пока пусто. Записи появляются после матчей.</p>') + (S.reset ? '<p><span style="color:#fff">ТВОЯ ПЕРЕЗАГРУЗКА.</span> ' + esc(S.reset.g || '') + ', вы' + 'дох, «' + esc(S.reset.w || '') + '».</p>' : '') + '</section>'; }
  // почему проиграл: одна строка, пока игрок готов слушать
  function lossWhy(g, r) { var k = g.kc || {};
    if (g.so && M && M.onlySO) return 'Серию буллитов ты проиграл ' + g.so.you + ':' + g.so.riv + '. ' + (g.so.you === 0 ? 'Ты не забил ни одного буллита.' : 'Соперник забил больше.') + ' На каждую попытку один бросок: дождись полного кольца фокуса и бей в свободный угол.';
    if (r.hot >= 8) return 'Голова горела ' + r.hot + ' с. ' + (M && M.id > 20 ? 'Посмотри на полосу ниже:' : 'Открой «Подробнее о матче»:') + ' счёт ушёл там, где она красная.'; /* в матчах 21+ эту фразу заменяет paths-next.js (ищет старый текст), поэтому там он оставлен */
    if ((k.block || 0) >= 4) return (k.block) + ' бросков попали в защитника. Красная линия прицела значит: шайба не дойдёт.';
    if ((k.save || 0) >= 4) return (k.save) + ' бросков взял вратарь. Красный крест на воротах: там он стоит.';
    if ((k.steal || 0) + (k.icept || 0) >= 4) return 'Шайбу отбирали ' + ((k.steal || 0) + (k.icept || 0)) + ' раз. Не стой рядом с защитником и жди пас у своей синей.';
    var d = r.riv - r.you; if (d <= 1) return 'Игра была равной. Решила одна шайба.';
    if (r.shots < 6) return 'Ты бросил всего ' + r.shots + (r.shots >= 2 && r.shots <= 4 ? ' раза' : ' раз') + '. Пока шайба у тебя без броска, соперник давит. Бросай раньше.';
    return 'Соперник забил ' + r.riv + '. Его давление росло быстрее, чем ты бросал: следи за красной полосой сверху.'; }
  // новые сцены: кнопка на главном экране, смотреть по желанию
  function scenesNew() { var out = [], nx = next(); for (var k in SCENE.data) { if (k === 'home' || (S.sc && S.sc[k])) continue; var id = parseInt(k, 10), ok = (k.slice(-1) === 'a' || k.slice(-1) === 'p') ? (S.done[id] || nx === id) : !!S.done[id]; if (ok && id <= LIMIT) out.push(k); }
    // сцены характера путей 2 и 3 добавляются в список позже остальных: ставим их перед сценами следующих матчей
    out.filter(function (q) { return parseInt(q, 10) > 20 && SCENE.data[q].chr; }).forEach(function (q) { var n = parseInt(q, 10), i = out.indexOf(q), j; out.splice(i, 1); for (j = 0; j < out.length; j++) if (parseInt(out[j], 10) > n) break; out.splice(j, 0, q); });
    return out; }
