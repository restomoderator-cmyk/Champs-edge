  /* ---------- волна 2 фишек: карточка гола, перемотка «А если бы», фильм сезона, соперник «ты сам» ---------- */
  var REW = null, REWRES = null, FILMT = 0;
  function pixCard(title, lines, big, sub, pic) {
    var c = document.createElement('canvas'); c.width = 480; c.height = 600; var x = c.getContext('2d');
    x.fillStyle = '#181425'; x.fillRect(0, 0, 480, 600); x.fillStyle = '#2ce8f5'; x.fillRect(10, 10, 460, 4); x.fillRect(10, 586, 460, 4); x.fillRect(10, 10, 4, 580); x.fillRect(466, 10, 4, 580);
    x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = '#fee761'; x.font = '18px "Press Start 2P", monospace'; x.fillText(title, 240, 34);
    if (pic) { x.imageSmoothingEnabled = false; x.fillStyle = '#dfe9f5'; x.fillRect(40, 70, 400, 312); try { x.drawImage(pic, 40, 70, 400, 312); } catch (e) {} }
    x.fillStyle = '#ffffff'; x.font = '44px "Press Start 2P", monospace'; x.fillText(big, 240, pic ? 400 : 150);
    x.fillStyle = '#2ce8f5'; x.font = '16px "Press Start 2P", monospace'; x.fillText(sub, 240, pic ? 462 : 220);
    x.fillStyle = '#c0cbdc'; x.font = '10px "Press Start 2P", monospace'; lines.forEach(function (l, i) { x.fillText(l, 240, (pic ? 500 : 280) + i * 22); });
    x.fillStyle = '#8b9bb4'; x.font = '8px "Press Start 2P", monospace'; x.fillText('СЕЗОН · ГРАНИ ЧЕМПИОНОВ', 240, 566);
    return c.toDataURL('image/png');
  }
  function imgBox(src, alt, name) { return '<div><img src="' + src + '" alt="' + esc(alt) + '" style="width:100%;image-rendering:pixelated;margin-top:8px"><button class="btn" type="button" data-act="saveimg" data-n="' + name + '">СОХРАНИТЬ КАРТИНКУ</button><p class="note" data-savemsg>Картинку можно сохранить и показать друзьям.</p></div>'; }
  function saveImg(el) {
    var bx = el.parentNode, im = bx && bx.querySelector('img'), msg = bx && bx.querySelector('[data-savemsg]'), name = (el.getAttribute('data-n') || 'sezon') + '.png'; if (!im) return;
    function tell(t) { if (msg) msg.textContent = t; }
    var bin = atob(im.src.split(',')[1]), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); var blob = new Blob([u], { type: 'image/png' });
    function plain() { try { var l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.setAttribute('down' + 'load', name); document.body.appendChild(l); l.click(); l.remove(); tell('Готово. Если картинка не сохранилась, подержи на ней палец.'); } catch (e) { tell('Подержи палец на картинке, чтобы сохранить.'); } }
    if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { if (!d) return tell('Подержи палец на картинке, чтобы сохранить.'); d.save({ filename: name, data: blob }).then(function () { tell('Сохранено.'); }, function () { tell('Не сохранилось. Подержи палец на картинке.'); }); }); else plain();
  }
  function fx2Result(g, r, m) {
    var h = '';
    if (g.best) h += '<p class="line">Комментатор: «' + esc(nickNow()) + '! ' + esc(g.best.label) + '! Запомните этот номер».</p><button class="opt" type="button" data-act="card"><b>КАРТОЧКА ГОЛА ▶</b></button><div id="cardbox"></div>';
    if (g.rw && r.you < r.riv && !m.once && !m.record && !m.series && !m.onlySO && !m.bench1 && SID(m.id) >= 5) { REW = { id: m.id, seg: g.rw.seg, t: g.rw.t, you: g.rw.you, riv: g.rw.riv, press: g.rw.press, len: g.rw.len, dy: g.rw.dy, dr: g.rw.dr, trk: g.rw.trk };
      h += '<section class="panel panel--hot"><h2 class="h2">ДЕД СТАВИТ ЗАПИСЬ НА ПАУЗУ</h2><p>«Вот тут ты закипел». ' + (REW.seg + 1) + ' период, счёт ' + REW.you + ':' + REW.riv + '. За следующие ' + Math.round(REW.len) + ' с: ты забил ' + REW.dy + ', они ' + REW.dr + '.</p><button class="btn" type="button" data-act="rew">А ЕСЛИ БЫ: ПЕРЕИГРАТЬ С ХОЛОДНОЙ ГОЛОВОЙ ▶</button></section>'; } else REW = null;
    return h;
  }
  function fx2Fin(g, r, m) {
    if (SIM || !g.best) return; var q = g.bestQ || 0;
    if (!S.bg || q >= (S.bg.q || 0)) S.bg = { q: q, id: m.id, label: g.best.label, top: g.best.top, score: g.best.score, per: g.best.per, wh: g.best.wh, fr: g.best.fr.map(function (f) { return { px: Math.round(f.px), py: Math.round(f.py), gx: Math.round(f.gx), d: f.d.map(function (a) { return [Math.round(a[0]), Math.round(a[1])]; }), c: f.c ? [Math.round(f.c[0]), Math.round(f.c[1])] : null, k: f.k ? [Math.round(f.k[0]), Math.round(f.k[1])] : null, f: f.f, m: f.m ? [Math.round(f.m[0]), Math.round(f.m[1])] : null }; }) };
  }
  // запись момента, когда голова закипела: счёт, давление и след игрока на следующие 30 секунд
  function rwUpd(g, dt) {
    if (g.rew || g.so || g.seg > 2) return;
    var hot = g.heat >= 0.66;
    if (hot && !g.rwHot && !g.rwCur && g.segLen - g.t > 8) g.rwCur = { seg: g.seg, t: g.t, you: g.you, riv: g.riv, press: g.press, trk: [], n: 0 };
    g.rwHot = hot;
    var c = g.rwCur; if (!c) return;
    c.n += dt; if (c.n >= 0.1) { c.n = 0; c.trk.push([Math.round(g.px), Math.round(g.py)]); }
    if (g.seg !== c.seg || g.t - c.t >= 30 || g.segLen - g.t < 0.7) { c.len = Math.max(1, (g.seg !== c.seg ? c.trk.length * 0.1 : g.t - c.t)); c.dy = g.you - c.you; c.dr = g.riv - c.riv; g.rwCur = null;
      if (c.len >= 6 && (!g.rw || c.dr - c.dy > g.rw.dr - g.rw.dy)) g.rw = c; }
  }
  function rewStart() {
    if (!REW) return; var R0 = REW; startMatch(R0.id); if (!G) return;
    G.tipQ = []; G.tip = null; setSeg(R0.seg); G.t = R0.t; G.you = R0.you; G.riv = R0.riv; G.press = R0.press; G.heat = 0;
    G.rew = { t0: R0.t, end: Math.min(R0.t + R0.len, G.segLen - 0.6), y0: R0.you, r0: R0.riv, trk: R0.trk }; G.puck = { s: 'in', t: 1.2 };
    G.pause = 2.6; G.pauseHold = false; G.pauseText = ['А ЕСЛИ БЫ', 'Тот же момент, тот же счёт, те же соперники. Голова холодная. Полупрозрачный игрок: это ты в первой попытке.']; log(R0.id, 'rewind');
  }
  function rewEnd(g) {
    var a = REW, dy = g.you - g.rew.y0, dr = g.riv - g.rew.r0, hot = Math.round(g.hot || 0), better = dy - dr > a.dy - a.dr; log(a.id, 'rewind_end', { dy: dy, dr: dr, was: [a.dy, a.dr] });
    breathSound(false); PL = PR = null; G = null; view = 'rewres'; cancelAnimationFrame(raf);
    screen('А ЕСЛИ БЫ', '<span class="tag">ТОТ ЖЕ МОМЕНТ, ДРУГАЯ ГОЛОВА</span><h1 class="h1">' + (better ? 'ВОТ РАЗНИЦА' : 'ПОЧТИ') + '</h1>' +
      '<section class="panel"><div class="stats"><span>Горячая голова: ты забил</span><b>' + a.dy + '</b><span>Горячая голова: они забили</span><b>' + a.dr + '</b><span>Холодная голова: ты забил</span><b>' + dy + '</b><span>Холодная голова: они забили</span><b>' + dr + '</b></div></section>' +
      '<p class="line">Дед: «' + (better ? 'Соперники те же. Лёд тот же. Изменилась одна вещь' : hot >= 5 ? 'Ты снова закипел. Запись можно перемотать, матч нельзя. Учись здесь' : 'Холодная голова не обещает гол. Она обещает, что ты видишь лёд. Этого хватит') + '».</p>' +
      '<p class="note">Итог матча не меняется: это разбор, а не переигровка.</p>',
      '<button class="btn" type="button" data-act="after" data-m="' + a.id + '">ДАЛЬШЕ ▶</button>');
    REW = null;
  }
  // соперник «ты сам»: в матче «Один шанс» у пятёрки соперника есть голова, и кипит она так же, как кипел ты
  function mirStart(g) {
    if (SIM || !M.one) return; var mr = S.mr || {}, n = 0, hs = 0, k, hb = S.hab || {}, sd = 0;
    for (k in mr) { n++; hs += mr[k].hot || 0; } for (k in hb) sd += hb[k][0];
    g.mir = { heat: 0, k: Math.max(0.6, Math.min(1.5, (n ? hs / n : 8) / 10)), said: 0 }; if (sd) g.know = sd > 0 ? 1 : -1;
    var tx = 'Дед собрал соперника по твоим записям. Вратарь ждёт твой любимый угол, а их голова кипит так же, как кипела твоя: забей, и она нагреется.';
    if (g.pause > 0 && g.pauseText) { g.pauseText = [g.pauseText[0], (M.once ? 'ОДИН ШАНС: этот матч нельзя переиграть. ' : '') + tx]; g.pause = 5; } else say('ПЯТЁРКА ИЗ ТВОИХ ЗАПИСЕЙ', '#fee761', 3, 'ЗАБЕЙ, И ИХ ГОЛОВА НАГРЕЕТСЯ');
  }
  function mirUpd(g, dt) {
    var m = g.mir; if (!m || g.pause > 0) return; m.heat = Math.max(0, m.heat - 0.0175 / m.k * dt); g.mirK = m.heat >= 0.66 ? 0.6 : 1;
    if (m.heat >= 0.66 && !m.said) { m.said = 1; say('ОНИ ЗАКИПЕЛИ', '#2ce8f5', 1.8, 'КАК КИПЕЛ ТЫ: ИХ ДАВЛЕНИЕ УПАЛО'); } if (m.heat < 0.4) m.said = 0;
  }
  function fx2Goal(g, p) { if (g.mir) g.mir.heat = Math.min(1, g.mir.heat + (p && p.top ? 0.42 : 0.3) * g.mir.k); }
  function fx2Pre(dt) {
    var g = G; if (!g || SIM) return;
    if (g.rew) { if (g.pause <= 0 && g.t >= g.rew.end) return rewEnd(g); } else if (g.pause <= 0 && !g.fight) rwUpd(g, dt);
    mirUpd(g, dt);
  }
  function fx2Draw(g) {
    if (g.rew) { var i = Math.floor((g.t - g.rew.t0) / 0.1), q = g.rew.trk[Math.max(0, Math.min(g.rew.trk.length - 1, i))];
      if (q) { cx.globalAlpha = 0.34; skater(img(S.role === 'D' ? 'hero_d.png' : 'hero_f.png') || spr.me, q[0] - 13, q[1] - (g.cam || 0) - 17, g.T * 6, true, 0); cx.globalAlpha = 1; cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = 'rgba(228,59,68,.85)'; cx.fillText(tr('ТЫ ГОРЯЧИЙ'), q[0] + 12, q[1] - (g.cam || 0) - 28); }
      cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; R('rgba(24,20,37,.82)', 8, 8, W - 16, 16); cx.fillStyle = '#fee761'; cx.fillText(tr('А ЕСЛИ БЫ · ОСТАЛОСЬ ') + Math.max(0, Math.ceil(g.rew.end - g.t)) + tr(' С'), W / 2, 12); }
    if (g.mir && !g.so && !U3Z.ov && !u3BarkOn(g)) { var my0 = U3SAY + 4; /* тест 29 декабря: пока видна трибуна, плашка стоит под ней, на льду у борта: баннеры, растяжки и флаги остаются открытыми */
      if (WH() > H && g.cam != null && !(typeof DVBASE !== 'undefined' && DVBASE)) my0 = Math.max(my0, -24 - u3Cam(g)); /* низ трибуны: y = -28 на льду; от первого лица место прежнее */ if (U3Z.hint && my0 + 22 > U3HY && my0 < U3HY + 22) my0 = U3HY + 26;
      var my = u3Y(10 - EX, my0, 118, 22, 1);
      if (my >= 0 && my - my0 < 60) { cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'left'; R('rgba(24,20,37,.82)', 10 - EX, my, 118, 22); cx.fillStyle = '#c0cbdc'; cx.fillText(tr('ИХ ГОЛОВА'), 14 - EX, my + 3); R('#3a4466', 14 - EX, my + 13, 110, 6); R(g.mir.heat >= 0.66 ? '#e43b44' : g.mir.heat >= 0.33 ? '#feae34' : '#63c74d', 14 - EX, my + 13, Math.round(110 * g.mir.heat), 6); } } /* O2: шкала соперника уступает место реплике */
  }
  // фильм сезона: шесть карточек из твоих же матчей
  function filmCards() {
    var mr = S.mr || {}, k, hot = null, w = 0, st = 0, d = S.dec || {}, dl = [], nk = crowdNick();
    for (k in mr) if (+k <= 20 && (!hot || (mr[k].hot || 0) > (mr[hot].hot || 0))) hot = k;
    for (k in S.stars) if (+k <= 20) st += S.stars[k]; for (k in (S.res || {})) if (+k <= 20 && S.res[k]) w++;
    for (k in d) if (dl.length < 3 && /:(after_goal|coach|truth|mate|last)$/.test(k)) dl.push(d[k]);
    var m1 = mr[1], C = [];
    C.push(['ПЕРВЫЙ ВЫХОД', '<p class="lead">Матч 1.' + (m1 ? ' Счёт ' + m1.you + ':' + m1.riv + '.' : '') + ' В раздевалке тебя звали Малой. Клюшку велели держать крюком вниз.</p>']);
    if (hot && (mr[hot].hot || 0) > 0) C.push(['САМАЯ ГОРЯЧАЯ МИНУТА', '<p class="lead">Матч ' + hot + ' «' + (MATCHES[hot - 1] ? MATCHES[hot - 1].name : '') + '». Голова кипела ' + mr[hot].hot + ' с.</p><p>' + (mr[hot].cooled ? 'Ты остужал её сам: ' + mr[hot].cooled + ' ' + (mr[hot].cooled % 10 >= 2 && mr[hot].cooled % 10 <= 4 && (mr[hot].cooled < 10 || mr[hot].cooled > 20) ? 'раза' : 'раз') + ' за матч. Так и учатся.' : 'В тот день остудить её не вышло. Потом вышло.') + '</p>']);
    if (S.bg) C.push(['ЛУЧШИЙ ГОЛ СЕЗОНА', '<p class="lead">Матч ' + S.bg.id + ', ' + S.bg.per + ' период, счёт ' + S.bg.score + '.</p><canvas id="rep" width="320" height="250" style="width:100%;height:auto;image-rendering:pixelated;background:#dfe9f5"></canvas>', 1]);
    if (dl.length) C.push(['ТВОИ РЕШЕНИЯ', '<p class="lead">Их никто не подсказывал.</p>' + dl.map(function (x) { return '<p class="line">' + esc(x) + '</p>'; }).join('')]);
    C.push(['ЦИФРЫ СЕЗОНА', '<section class="panel"><div class="stats"><span>Побед</span><b>' + w + ' из 20</b><span>Звёзд за голову</span><b>' + st + ' из 60</b><span>Голов</span><b>' + ((S.ag && S.ag.goals) || 0) + '</b><span>Трибуны зовут</span><b>' + esc(nk) + '</b></div></section>']);
    C.push(['СЛОВО ДЕДА', '<p class="lead">«' + ((S.trust || 0) >= 2 ? 'Я тридцать лет учу бросать. Тебя я учил останавливаться. Ты научился' : 'Бросать ты умеешь. Останавливаться учишься. Сезон длинный, жизнь длиннее') + '».</p><p class="note">Покажи этот фильм дома. Это твой сезон.</p>']);
    return C;
  }
  function filmScreen(i) {
    var C = filmCards(); i = Math.max(0, Math.min(C.length - 1, i || 0)); view = 'film'; clearTimeout(FILMT); var c = C[i], last = i === C.length - 1;
    screen('ФИЛЬМ', '<span class="tag">ФИЛЬМ СЕЗОНА · ' + (i + 1) + ' ИЗ ' + C.length + '</span><h1 class="h1">' + c[0] + '</h1>' + c[1],
      last ? '<button class="btn" type="button" data-act="home">КОНЕЦ ФИЛЬМА</button>' : '<button class="btn" type="button" data-act="film" data-i="' + (i + 1) + '">ДАЛЬШЕ ▶</button>');
    if (c[2]) { if (!spr.me) spr.me = mk({ jersey: '#e43b44', jerseyDark: '#9e2835', trim: '#ffffff', beard: null, letter: null }); if (!spr.def) spr.def = mk({ jersey: '#3b55b8', jerseyDark: '#1b2a6b', trim: '#feae34', beard: null, letter: null }); BEST = S.bg; extrasRun(); }
    if (!last) FILMT = setTimeout(function () { if (view === 'film') filmScreen(i + 1); }, c[2] ? 9000 : 6500);
  }
  function filmBtn() { return S.done[20] ? '<button class="opt" type="button" data-act="film" data-i="0"><b>ФИЛЬМ СЕЗОНА ▶</b></button>' : ''; }
  function fx2Act(a, el) {
    if (a === 'card') { var bx = document.getElementById('cardbox'), rp = document.getElementById('rep'); if (bx && BEST) bx.innerHTML = imgBox(pixCard('ГОЛ МАТЧА', [BEST.per + ' ПЕРИОД · СЧЁТ ' + BEST.score], '№ ' + (S.num || '9'), nickNow().toUpperCase() + ' · ' + BEST.label, rp), 'Карточка гола', 'gol'); return true; }
    if (a === 'rew') { rewStart(); return true; }
    if (a === 'saveimg') { saveImg(el); return true; }
    if (a === 'film') { filmScreen(+el.getAttribute('data-i') || 0); return true; }
    return false;
  }
