  /* ---------- фишки: повтор лучшего гола, «чёрный ящик» головы, прозвище, таблица лиги, соперник помнит привычки ---------- */
  var BEST = null, BOX = null, XT = 0;
  // запись последних полутора секунд: каждый второй кадр
  function recFrame(g) {
    if (SIM || !g || g.fight || g.pause > 0) return; g.recN = (g.recN || 0) + 1; if (g.recN % 2) return;
    var p = g.puck, s = stick();
    (g.rec = g.rec || []).push({ px: g.px, py: g.py, gx: g.gx, d: g.defs.map(function (q) { return [q.x, q.y]; }), c: g.ch ? [g.ch.x, g.ch.y] : null, k: p.s === 'fly' ? [p.x, p.y] : p.s === 'ready' ? [s[0], s[1]] : null, f: p.s === 'fly' });
    if (g.rec.length > 70) g.rec.shift();
    var bt = Math.floor(g.T * 2); if (bt !== g.boxT) { g.boxT = bt; (g.hl = g.hl || []).push(+g.heat.toFixed(2)); }
  }
  function boxEv(g, k) { if (!SIM && g) (g.ev = g.ev || []).push([(g.hl || []).length, k]); }
  function bestGoal(g, p, buzzer, label) {
    if (SIM || !g.rec || g.rec.length < 8) return; var q = (buzzer ? 4 : 0) + (p.top ? 2 : 0) + (p.one ? 2 : 0) + (g.riv >= g.you - 1 ? 1 : 0) + Math.random() * 0.5;
    if (q > (g.bestQ || 0)) { g.bestQ = q; g.best = { fr: g.rec.slice(), label: label, top: !!p.top, score: g.you + ':' + g.riv, per: g.seg + 1 }; }
  }
  // прозвище зарабатывается игрой
  function nick() {
    var a = S.ag || {}, n = a.games || 0; if (n < 2) return 'Малой';
    if ((a.fights || 0) >= 2) return 'Драчун'; if ((a.buzz || 0) >= 3) return 'Последняя Секунда'; if ((a.one || 0) >= 3) return 'Связной';
    if (n >= 3 && (a.hot || 0) / n < 3) return 'Ледяной'; if ((a.tops || 0) / n >= 6) return 'Снайпер'; if ((a.hot || 0) / n >= 15) return 'Чайник'; return 'Малой';
  }
  function nickWhy(k) { return { 'Драчун': 'две драки за сезон', 'Последняя Секунда': 'три гола с сиреной', 'Связной': 'три гола в касание', 'Ледяной': 'голова почти не горит', 'Снайпер': 'шесть идеальных бросков за матч', 'Чайник': 'голова кипит по пятнадцать секунд за матч', 'Малой': 'пока так' }[k] || ''; }
  function aggAfter(g, r) {
    var a = S.ag = S.ag || {}, was = nick(); a.games = (a.games || 0) + 1; a.tops = (a.tops || 0) + r.tops; a.hot = (a.hot || 0) + r.hot; a.goals = (a.goals || 0) + r.you; a.buzz = (a.buzz || 0) + (g.buzz || 0); a.one = (a.one || 0) + (g.oneGoals || 0); if (g.fightDone && g.fightWin != null || g.fought) a.fights = (a.fights || 0) + (g.fought ? 1 : 0);
    var now = nick(); return now !== was ? now : '';
  }
  // соперник изучил тебя: если ты бьёшь в одну сторону, его вратарь ждёт там
  function knowSide(id) { var h = S.hab || {}, s = 0, n = 0; for (var k in h) if (+k < id) { s += h[k][0]; n++; } return n >= 3 && Math.abs(s / n) >= 0.25 ? (s > 0 ? 1 : -1) : 0; }
  // повтор и «чёрный ящик» на экране итога
  function extrasHtml() {
    return (BEST ? '<section class="panel"><h2 class="h2">ЛУЧШИЙ ГОЛ МАТЧА · ' + BEST.per + ' ПЕРИОД · ' + BEST.score + '</h2><canvas id="rep" width="320" height="250" style="width:100%;height:auto;image-rendering:pixelated;background:#dfe9f5"></canvas></section>' : '') +
      (BOX && BOX.hl.length > 6 ? '<section class="panel"><h2 class="h2">ТВОЯ ГОЛОВА ЗА МАТЧ</h2><canvas id="box" width="320" height="84" style="width:100%;height:auto;image-rendering:pixelated"></canvas><p class="note">Зелёное: холодная. Красное: горела. Г: твой гол. С: гол соперника. ★: суперсила.</p></section>' : '');
  }
  function extrasRun() {
    var bc = document.getElementById('box');
    if (bc && BOX) { var c = bc.getContext('2d'), n = BOX.hl.length, w = 308 / n; c.fillStyle = '#181425'; c.fillRect(0, 0, 320, 84); c.fillStyle = '#262b44'; c.fillRect(6, 8, 308, 56);
      c.fillStyle = 'rgba(228,59,68,.18)'; c.fillRect(6, 8, 308, 19); c.fillStyle = 'rgba(254,174,52,.14)'; c.fillRect(6, 27, 308, 18);
      BOX.hl.forEach(function (h, i) { var hh = Math.max(2, Math.round(h * 56)); c.fillStyle = h >= 0.66 ? '#e43b44' : h >= 0.33 ? '#feae34' : '#63c74d'; c.fillRect(Math.round(6 + i * w), 64 - hh, Math.ceil(w), hh); });
      c.font = '8px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'top'; (BOX.ev || []).forEach(function (e) { var x = 6 + e[0] * w; c.fillStyle = e[1] === 'g' ? '#63c74d' : e[1] === 'r' ? '#e43b44' : '#2ce8f5'; c.fillRect(Math.round(x), 8, 1, 56); c.fillText(e[1] === 'g' ? 'Г' : e[1] === 'r' ? 'С' : '★', Math.max(10, Math.min(310, x)), 70); }); }
    var rc = document.getElementById('rep'); if (!rc || !BEST) return; var cx2 = rc.getContext('2d'), fr = BEST.fr, t0 = performance.now(), me = img(S.role === 'D' ? 'hero_d.png' : 'hero_f.png') || spr.me, df = img('defender.png') || spr.def; clearInterval(XT);
    XT = setInterval(function () { if (!document.getElementById('rep')) return clearInterval(XT);
      var tt = ((performance.now() - t0) / 1000) % 5.2, k = Math.min(fr.length - 1, tt / 3.6 * (fr.length - 1)), i = Math.floor(k), a = fr[i], last = fr[fr.length - 1], cam = Math.max(-20, Math.min(330, a.py - 190));
      function Rr(col, x, y, w2, h2) { cx2.fillStyle = col; cx2.fillRect(Math.round(x), Math.round(y - cam), w2, h2); }
      cx2.fillStyle = '#dfe9f5'; cx2.fillRect(0, 0, 320, 250); Rr('#181425', 0, -30, 320, 38); Rr('#e43b44', 0, 80, 320, 3); Rr('#0099db', 0, 400, 320, 5); Rr('#bcd3ee', 102, 83, 116, 54); Rr('#e43b44', 102, 135, 116, 2);
      Rr('#ffffff', NET_L, 48, NET_R - NET_L, 32); Rr('#e43b44', NET_L - 4, 44, NET_R - NET_L + 8, 4); Rr('#e43b44', NET_L - 4, 44, 4, 38); Rr('#e43b44', NET_R, 44, 4, 38);
      Rr(OUT, a.gx - 1, 66, GW + 2, 30); Rr('#3b55b8', a.gx, 67, GW, 14); Rr('#ffffff', a.gx, 81, GW, 14); Rr(OUT, a.gx + 13, 53, 18, 16); Rr('#f4f4f4', a.gx + 14, 54, 16, 14);
      a.d.forEach(function (q) { cx2.drawImage(df, Math.round(q[0]), Math.round(q[1] - 12 - cam), 51, 54); }); if (a.c) cx2.drawImage(df, Math.round(a.c[0] - 25), Math.round(a.c[1] - 27 - cam), 51, 54);
      for (var j = Math.max(0, i - 7); j <= i; j++) if (fr[j].k && fr[j].f) Rr(BEST.top ? '#2ce8f5' : '#8b9bb4', fr[j].k[0] - 2, fr[j].k[1] - 2, 4, 4);
      cx2.drawImage(me, Math.round(a.px - 25), Math.round(a.py - 27 - cam), 51, 54); if (a.k) { Rr(OUT, a.k[0] - 5, a.k[1] - 3, 10, 6); Rr('#3a4466', a.k[0] - 4, a.k[1] - 2, 8, 3); }
      cx2.font = '8px "Press Start 2P", monospace'; cx2.textAlign = 'left'; cx2.textBaseline = 'top'; cx2.fillStyle = OUT; cx2.fillRect(6, 6, 74, 14); cx2.fillStyle = '#fee761'; cx2.fillText(tr('ПОВТОР'), 10, 9);
      if (tt > 3.6) { cx2.textAlign = 'center'; cx2.font = '14px "Press Start 2P", monospace'; cx2.fillStyle = OUT; cx2.fillText(BEST.label, 162, 112); cx2.fillStyle = BEST.top ? '#2ce8f5' : '#63c74d'; cx2.fillText(BEST.label, 160, 110); }
    }, 33);
  }
  // таблица лиги: чужие очки растут с числом сыгранных туров, твои от побед
  function leagueTable() {
    view = 'table'; var n = 0, w = 0, k; for (k in S.done) if (+k <= LIMIT) n++; for (k in (S.res || {})) if (+k <= LIMIT && S.res[k]) w++;
    var T2 = [['Докеры', 0.74], ['Маяк', 0.66], ['Айсберг', 0.58], ['Ледокол', 0.5], ['Прибой', 0.44], ['Кедры', 0.38], ['Вьюга', 0.3], ['Кометы', 0.18]].map(function (q) { return [q[0], Math.round(n * 2 * q[1])]; }); T2.push([TEAM, w * 2]);
    T2.sort(function (a, b) { return b[1] - a[1] || (a[0] === TEAM ? -1 : 1); });
    var gl = (S.ag && S.ag.goals) || 0, SC = [['Принц, «Докеры»', Math.round(n * 7.2) + 3], ['№ 88, «Маяк»', Math.round(n * 6.1) + 2], ['№ 27, «Айсберг»', Math.round(n * 5.4) + 1], ['Штанга, «' + TEAM + '»', Math.round(n * 3.1)], [(S.name || 'Ты') + ', № ' + (S.num || '9'), gl]].sort(function (a, b) { return b[1] - a[1]; });
    function row(a, b, me) { return '<span style="color:' + (me ? '#fee761' : '#fff') + '">' + esc(a) + '</span><b style="color:' + (me ? '#fee761' : '#c0cbdc') + '">' + b + '</b>'; }
    screen('ТАБЛИЦА', '<span class="tag">ЮНИОРСКАЯ ЛИГА · СЫГРАНО ' + n + '</span><h1 class="h1">ТАБЛИЦА</h1><section class="panel"><h2 class="h2">КОМАНДЫ · ОЧКИ</h2><div class="stats">' + T2.map(function (q, i) { return row((i + 1) + '. ' + q[0], q[1], q[0] === TEAM); }).join('') + '</div></section>' +
      '<section class="panel"><h2 class="h2">БОМБАРДИРЫ · ГОЛЫ</h2><div class="stats">' + SC.map(function (q, i) { return row((i + 1) + '. ' + q[0], q[1], q[0].indexOf('№ ' + (S.num || '9')) > 0 && q[0].indexOf('«') < 0); }).join('') + '</div></section>' +
      '<p class="note">В раздевалке тебя зовут: ' + nick() + '. Причина: ' + nickWhy(nick()) + '.</p>', '<button class="btn" type="button" data-act="home">НАЗАД</button>');
  }
