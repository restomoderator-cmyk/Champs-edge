  /* ---------- «Моя неделя» и двор на рекорд ----------
     Неделя: три матча (любых) и одно дело «В жизни» из блокнота. За пропуск ничего не отнимается, напоминаний нет.
     Ответ про дело хранится только на телефоне игрока и в журнал не пишется. Про сон, травмы и здоровье игра не спрашивает. */
  function wkKey(t) { var d = new Date(t || Date.now()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function wkGet() {
    var k = wkKey(), w = S.wk;
    if (!w || w.k !== k) {
      if (w) { var near = w.k === wkKey(Date.now() - 7 * 864e5), old = S.wkPrev;
        S.wkPrev = { k: w.k, m: w.m || 0, hot: w.hot || 0, life: w.life && w.life.done ? 1 : 0, was: old && old.m ? old.hot / old.m : null, near: near ? 1 : 0 };
        S.wkRow = near && w.m > 0 ? (S.wkRow || 0) + 1 : 0; S.wkSeen = 0; }
      w = S.wk = { k: k, m: 0, hot: 0, life: null };
    }
    return w;
  }
  function weekAfter(m, r) { if (SIM) return; var w = wkGet(); w.m++; w.hot += (r && r.hot) || 0; }
  function weekNew() { wkGet(); return !!(S.wkPrev && S.wkPrev.near && !S.wkSeen); }
  function wkWord(n) { return n % 10 === 1 && n % 100 !== 11 ? 'матч' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? 'матча' : 'матчей'; }
  function wkLife(w) {
    if (w.life) return w.life; var n = S.note || [], c = n.length ? n[Math.floor(w.k / 7) % n.length] : null;
    w.life = c ? { h: c.h, t: c.t, done: 0 } : { h: 'ТРИ ЧЕРТЫ', t: 'Перед тренировкой вспомни свои три черты. Выбери одну и держись её всю тренировку.', done: 0 }; save(); return w.life;
  }
  function wkLine(p) {
    if (!p || !p.near) return null; var who = Math.floor(p.k / 7) % 2 ? 'БАТЯ' : 'ДЕД';
    if (!p.m) return [who, who === 'ДЕД' ? 'На прошлой неделе тебя на льду не было. Бывает. Лёд на месте.' : 'Прошлую неделю ты пропустил. Ничего. Шкафчик твой никто не занял.'];
    var avg = p.hot / p.m, t = p.m + ' ' + wkWord(p.m) + ' за неделю.';
    if (p.was != null && avg < p.was - 1) t += ' Голова горела меньше, чем неделей раньше.'; else if (p.was != null && avg > p.was + 1) t += ' Голова грелась чаще, чем неделей раньше. Выдох перед броском, помнишь?'; else if (avg < 3) t += ' Голова почти не грелась.';
    if (p.m >= 3) t += ' Три из трёх. Так и держи.'; if (p.life) t += ' И дело в жизни сделал. Это я ценю больше голов.';
    return [who, t];
  }
  function weekScreen() {
    var w = wkGet(), L = wkLife(w), p = S.wkPrev, ln = wkLine(p), row = (S.wkRow || 0) + (w.m > 0 ? 1 : 0), i, dots = '';
    S.wkSeen = 1; save(); view = 'week'; ft('week');
    for (i = 0; i < 3; i++) dots += '<i style="display:inline-block;width:34px;height:34px;margin:0 6px;border:3px solid ' + (i < w.m ? '#63c74d' : '#3a4466') + ';background:' + (i < w.m ? '#63c74d' : '#181425') + '"></i>';
    screen('НЕДЕЛЯ', '<span class="tag">МОЯ НЕДЕЛЯ</span><h1 class="h1">ТРИ МАТЧА И ОДНО ДЕЛО</h1>' +
      '<section class="panel"><div style="text-align:center;padding:6px 0">' + dots + '</div><p class="lead" style="text-align:center">' + (w.m >= 3 ? 'Сыграно ' + w.m + '. Неделя закрыта.' : 'Сыграно ' + w.m + ' из 3. Матчи любые.') + '</p></section>' +
      '<section class="panel panel--hot"><span class="tag">В ЖИЗНИ · ДЕЛО НЕДЕЛИ</span><h2 class="h2">' + L.h + '</h2><p>' + L.t + '</p>' +
      (L.done ? '<p class="line">✔ Сделано.</p>' : '<button class="opt" type="button" data-act="weekdone"><b>СДЕЛАЛ</b></button>') + '<p class="note">Отметку видишь только ты. На игру она не влияет.</p></section>' +
      (ln ? '<section class="panel"><span class="tag">' + ln[0] + ' · О ПРОШЛОЙ НЕДЕЛЕ</span><p class="lead">' + ln[1] + '</p></section>' : '') +
      (row > 1 ? '<p class="note" style="text-align:center">Недель подряд на льду: ' + row + '</p>' : ''),
      '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  // --- двор на рекорд: серия идеальных бросков с холодной головой. Идеальный: узкая линия и выдох. Серию рвёт любой другой бросок и бросок с горячей головы
  function yardShot(g, ideal) {
    var q = g.night.rec; if (!q) return; var ok = ideal && g.heat < 0.66;
    if (ok) { q.n++; if (q.n > q.best) q.best = q.n; } else { q.why = g.heat >= 0.66 ? 'ГОЛОВА ГОРЕЛА' : 'ЛИНИЯ БЫЛА ШИРОКОЙ'; q.cut = q.n; q.n = 0; q.cutT = 1.6; }
  }
  function yardHud(g) {
    var q = g.night.rec; if (!q) return; if (q.cutT > 0) q.cutT -= 1 / 60;
    cx.save(); cx.globalAlpha = 1; cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.textBaseline = 'top';
    var t = tr('СЕРИЯ ') + q.n + tr(' · РЕКОРД ') + Math.max(S.yardRec || 0, q.best), w = cx.measureText(t).width + 14;
    cx.fillStyle = 'rgba(14,12,24,.82)'; cx.fillRect(160 - w / 2, 6, w, 16); cx.fillStyle = q.n >= 3 ? "#fee761" : "#ffffff"; cx.fillText(t, 160, 10);
    if (q.cutT > 0 && q.cut > 0) { var t2 = tr('СЕРИЯ ОБОРВАЛАСЬ: ') + tr(q.why), w2 = cx.measureText(t2).width + 14; cx.fillStyle = 'rgba(14,12,24,.82)'; cx.fillRect(160 - w2 / 2, 26, w2, 16); cx.fillStyle = "#feae34"; cx.fillText(t2, 160, 30); }
    cx.restore();
  }
  function yardEnd(g) {
    var q = g.night.rec, old = S.yardRec || 0, rec = q.best > old; cancelAnimationFrame(raf); G = null; PL = PR = null; micClose(); S.nightN = (S.nightN || 0) + 1; if (rec) S.yardRec = q.best; save(); view = 'night';
    screen('ДВОР', '<span class="tag">ДВОР НА РЕКОРД</span><h1 class="h1">' + (rec ? 'НОВЫЙ РЕКОРД' : 'ФОНАРЬ МИГНУЛ') + '</h1><div class="final">' + q.best + '<small>ИДЕАЛЬНЫХ БРОСКОВ ПОДРЯД</small></div>' +
      '<p class="lead">' + (rec ? 'Прошлый рекорд: ' + old + '.' : 'Твой рекорд: ' + old + '.') + '</p><p class="note">Идеальный бросок: узкая линия и выдох. Серию рвёт любой другой бросок и бросок с горячей головы.</p>',
      '<button class="btn" type="button" data-act="night3">ЕЩЁ РАЗ</button><button class="opt" type="button" data-act="home"><b>В РАЗДЕВАЛКУ</b></button>');
  }
  function weekAct(a, el) {
    if (a === 'week') { weekScreen(); return true; }
    if (a === 'weekdone') { var w = wkGet(); wkLife(w).done = 1; save(); weekScreen(); return true; }
    if (a === 'night3') { nightGo(true); if (G && G.night) { G.night.rec = { n: 0, best: 0, cut: 0, cutT: 0, why: '' }; G.pauseText = ['ДВОР НА РЕКОРД', 'Серия идеальных бросков: узкая линия и выдох. Голова горит или линия широкая: серия с нуля.']; } return true; }
    return false;
  }
  if (typeof window !== 'undefined') window.__week = { shot: yardShot, key: wkKey };
