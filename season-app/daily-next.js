  /* ---------- Матч дня, вызов другу и карточка результата ----------
     Матч дня: один матч в сутки из готовых, одна попытка в зачёт, дальше можно играть для себя. На карьеру он не влияет:
     состояние игрока запоминается перед стартом и возвращается после финала, от матча дня остаётся только его результат.
     Серия дней считается, но за пропуск ничего не отнимается. Вызов: код из шести знаков, в нём номер матча и твой результат. Имён нет. */
  // в матч дня идут обычные матчи первого пути: без тренировок, серий, одноразовых и финальных
  // список считается при обращении: к этому времени игра уже расставила матчи по порядку сезона
  function dPool() { return MATCHES.filter(function (m) { return m.id >= 4 && m.id <= 20 && !m.record && !m.series && !m.once && !m.onlySO && !m.pathEnd && !m.pool; }).map(function (m) { return m.id; }); }
  var DSNAP = null, DKEEP = ['daily', 'dayRow', 'dayLast', 'dayBest', 'wk', 'wkPrev', 'wkRow', 'wkSeen', 'ft', 'tips', 'chal', 'myDay', 'sound', 'music', 'ts'];
  var DMON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function dayKey(t) { var d = new Date(t || Date.now()); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function dayName(k) { return (k % 100) + ' ' + DMON[Math.floor(k / 100) % 100 - 1]; }
  function dayIdx(k) { var d = new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100); return Math.round(d.getTime() / 864e5); }
  // матч дня один на всех: по дате. Если он у игрока ещё не открыт, берётся ближайший открытый из того же списка
  function dayMatch(k) { var n = dayIdx(k || dayKey()), i, DPOOL = dPool(); for (i = 0; i < DPOOL.length; i++) { var id = DPOOL[(n + i) % DPOOL.length]; if (S.done[id] && id <= LIMIT) return id; } return 0; }
  function dCodeMake(id, you, riv, st) { var v = ((id * 16 + Math.min(15, you)) * 16 + Math.min(15, riv)) * 4 + st, ck = (Math.imul(v + 4513, 2654435761) >>> 0) % 4096, n = v * 4096 + ck, s = '', i; for (i = 0; i < 6; i++) { s = DABC[n % 32] + s; n = Math.floor(n / 32); } return s; }
  function dCodeRead(s) {
    s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (s.length !== 6) return null; var n = 0, i; for (i = 0; i < 6; i++) { var k = DABC.indexOf(s[i]); if (k < 0) return null; n = n * 32 + k; }
    var ck = n % 4096, v = Math.floor(n / 4096); if ((Math.imul(v + 4513, 2654435761) >>> 0) % 4096 !== ck) return null;
    var st = v % 4, riv = Math.floor(v / 4) % 16, you = Math.floor(v / 64) % 16, id = Math.floor(v / 1024); if (id < 1 || id > 60 || !MATCHES[id - 1] || MATCHES[id - 1].id !== id) return null; return { id: id, you: you, riv: riv, st: st, code: s };
  }
  function dSnapBack() { if (!DSNAP) return; var o = JSON.parse(DSNAP), keep = {}, k; DKEEP.forEach(function (q) { if (q in S) keep[q] = S[q]; }); for (k in S) delete S[k]; for (k in o) S[k] = o[k]; for (k in keep) S[k] = keep[k]; DSNAP = null; }
  function dailyScreen() {
    var k = dayKey(), id = dayMatch(k), d = (S.daily || {})[k], m = id ? MATCHES[id - 1] : null; view = 'daily'; ft('daily'); if (!SIM && S.ft && S.ft.dailyDay !== k) { S.ft.dailyDay = k; save(); }
    if (!m) return screen('МАТЧ ДНЯ', '<span class="tag">МАТЧ ДНЯ</span><h1 class="h1">ПОКА ЗАКРЫТО</h1><p class="lead">Матч дня откроется после четвёртого матча сезона.</p>', '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
    var row = S.dayLast === k || S.dayLast === dayKey(Date.now() - 864e5) ? S.dayRow || 0 : 0;
    screen('МАТЧ ДНЯ', '<span class="tag">МАТЧ ДНЯ · ' + dayName(k).toUpperCase() + '</span><h1 class="h1">' + m.name + '</h1>' +
      '<p class="lead">Соперник: ' + m.team + '. Вратарь: ' + m.rival + '.</p>' +
      (d ? '<section class="panel"><span class="tag">ТВОЯ ПОПЫТКА В ЗАЧЁТ</span><div class="final">' + d.you + ' : ' + d.riv + '<small>ЗВЁЗД ЗА ГОЛОВУ: ' + d.st + ' ИЗ 3</small></div><p class="note">Код вызова: <b>' + dCodeMake(d.id, d.you, d.riv, d.st) + '</b>. Скажи его другу: он сыграет тот же матч против твоего результата.</p></section>' :
        '<section class="panel panel--hot"><p>Одна попытка в зачёт. Потом можно играть для себя сколько хочешь. На сезон матч дня не влияет.</p></section>') +
      (row > 1 ? '<p class="note" style="text-align:center">Дней подряд: ' + row + '</p>' : '') + (typeof netTabHtml === 'function' ? netTabHtml(k, id) : ''),
      '<button class="btn" type="button" data-act="dailygo">' + (d ? 'СЫГРАТЬ ДЛЯ СЕБЯ ▶' : 'ИГРАТЬ В ЗАЧЁТ ▶') + '</button><button class="opt" type="button" data-act="home"><b>В РАЗДЕВАЛКУ</b></button>');
  }
  function dailyGo(id, ch) {
    var k = dayKey(); DSNAP = JSON.stringify(S); startMatch(id); if (!G) { DSNAP = null; return; }
    for (var li = LOG.length - 1; li >= 0 && li > LOG.length - 6; li--) if (LOG[li].m === id && (LOG[li].e === 'start' || LOG[li].e === 'open')) { LOG[li].m = 0; LOG[li].daily = 1; }
    G.daily = { k: k, ch: ch || null, score: !ch && !(S.daily || {})[k] }; G.tipQ = []; G.tip = null;
    G.pause = 2.4; G.pauseHold = false; G.pauseText = ch ? ['ВЫЗОВ ДРУГА', 'Он сыграл ' + ch.you + ' : ' + ch.riv + '. Звёзд за голову: ' + ch.st + '. Твой ход.'] : ['МАТЧ ДНЯ · ' + dayName(k).toUpperCase(), G.daily.score ? 'Попытка в зачёт. Сегодня она одна.' : 'Играешь для себя. В зачёт уже записано.'];
    log(0, 'daily_start', { id: id, ch: ch ? 1 : 0 });
  }
  var logDay0 = log; log = function (m, e, d) { if (G && G.daily && m && !SIM) { var q = { daily: 1 }; if (d) for (var k in d) q[k] = d[k]; return logDay0(0, e, q); } logDay0(m, e, d); };
  function dailyEnd(g, m, r, n) {
    if (g.daily.sz) return seasonEnd(g, m, r, n); if (g.daily.ded) return dedsEnd(g, m, r, n);
    var dd = g.daily, k = dd.k, ch = dd.ch, isNew = false; G = null; PL = PR = null; if (typeof micClose === 'function') micClose();
    dSnapBack(); S.daily = S.daily || {};
    if (dd.score) { S.daily[k] = { id: m.id, you: r.you, riv: r.riv, st: n, hot: r.hot }; S.dayRow = S.dayLast === dayKey(Date.now() - 864e5) ? (S.dayRow || 0) + 1 : 1; S.dayLast = k; isNew = true; var ks = Object.keys(S.daily).sort(); while (ks.length > 30) delete S.daily[ks.shift()]; }
    if (typeof weekAfter === 'function') weekAfter(m, r); save(); logDay0(0, 'daily_end', { id: m.id, you: r.you, riv: r.riv, stars: n, score: dd.score ? 1 : 0, ch: ch ? 1 : 0 }); view = 'dailyend';
    var win = r.you > r.riv, code = dCodeMake(m.id, r.you, r.riv, n), vs = '';
    if (ch) { var me = r.you - r.riv, he = ch.you - ch.riv, res = me > he ? 1 : me < he ? -1 : n > ch.st ? 1 : n < ch.st ? -1 : 0;
      S.chal = S.chal || { w: 0, l: 0, d: 0 }; S.chal[res > 0 ? 'w' : res < 0 ? 'l' : 'd']++; save();
      vs = '<section class="panel panel--hot"><span class="tag">ВЫЗОВ</span><h2 class="h2">' + (res > 0 ? 'ТЫ СЫГРАЛ ЛУЧШЕ' : res < 0 ? 'ДРУГ СЫГРАЛ ЛУЧШЕ' : 'НИЧЬЯ') + '</h2><p>Друг: ' + ch.you + ' : ' + ch.riv + ', звёзд ' + ch.st + '. Ты: ' + r.you + ' : ' + r.riv + ', звёзд ' + n + '.</p><p class="note">Сравниваем разницу шайб. Если она равна, решают звёзды за голову.</p></section>'; }
    PICKD = { id: m.id, name: m.name, team: m.team, you: r.you, riv: r.riv, st: n, hot: r.hot, code: code, day: ch ? '' : dayName(k), ch: ch ? 1 : 0 };
    screen('ИТОГ', '<span class="tag' + (win ? '' : ' tag--red') + '">' + (ch ? 'ВЫЗОВ ДРУГА' : 'МАТЧ ДНЯ · ' + dayName(k).toUpperCase()) + (dd.score ? ' · В ЗАЧЁТ' : ch ? '' : ' · ДЛЯ СЕБЯ') + '</span>' + vs +
      '<canvas id="dcard" width="640" height="640" style="display:block;width:100%;max-width:320px;margin:8px auto;image-rendering:pixelated" role="img" aria-label="Карточка результата"></canvas>' +
      '<p class="note" style="text-align:center">Код вызова: <b>' + code + '</b>. Друг вводит его на экране «С другом» и играет тот же матч.</p>' +
      (!dd.score && !ch ? '<p class="note" style="text-align:center">В зачёт дня записана первая попытка.</p>' : ''),
      '<button class="btn" type="button" data-act="dshare">ПОДЕЛИТЬСЯ КАРТОЧКОЙ</button><button class="opt" type="button" data-act="home"><b>В РАЗДЕВАЛКУ</b></button>');
    dCard();
  }
  var PICKD = null;
  function dCard() {
    var c = document.getElementById('dcard'), q = PICKD; if (!c || !q) return; var x = c.getContext('2d'), i; x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(bx, by, w, h); }
    function T(t, px, py, cl, sz, al) { x.font = sz + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'top'; x.fillStyle = cl; x.fillText(t, px, py); }
    B('#181425', 0, 0, 320, 320); B('#262b44', 8, 8, 304, 304); B('#2ce8f5', 8, 8, 304, 4); B('#e43b44', 16, 20, 30, 22); T('CE', 31, 27, '#ffffff', 8); T('СЕЗОН', 54, 27, '#fee761', 8, 'left');
    T(q.ch ? 'ВЫЗОВ ДРУГА' : 'МАТЧ ДНЯ', 304, 22, '#2ce8f5', 8, 'right'); if (q.day) T(q.day.toUpperCase(), 304, 34, '#8b9bb4', 6, 'right');
    T(q.name, 160, 62, '#ffffff', q.name.length > 16 ? 8 : 10); T('ПРОТИВ: ' + q.team.toUpperCase(), 160, 80, '#8b9bb4', 6);
    B('#181425', 60, 100, 200, 70); T(q.you + ' : ' + q.riv, 160, 116, q.you > q.riv ? '#63c74d' : q.you < q.riv ? '#e43b44' : '#fee761', 32);
    for (i = 0; i < 3; i++) T('★', 124 + i * 36, 186, i < q.st ? '#fee761' : '#3a4466', 24);
    T('ЗВЁЗДЫ ДАЮТ ЗА ГОЛОВУ, А НЕ ЗА СЧЁТ', 160, 222, '#c0cbdc', 6);
    T(q.hot ? 'ГОЛОВА ГОРЕЛА ' + q.hot + ' С' : 'ГОЛОВА БЫЛА ХОЛОДНОЙ ВЕСЬ МАТЧ', 160, 240, q.hot >= 10 ? '#feae34' : '#2ce8f5', 6);
    B('#181425', 40, 262, 240, 36); T('СЫГРАЙ ТОТ ЖЕ МАТЧ. КОД ВЫЗОВА:', 160, 268, '#8b9bb4', 6); T(q.code, 160, 280, '#fee761', 12);
  }
  function dShare() {
    var c = document.getElementById('dcard'), q = PICKD; if (!c || !q) return; var txt = 'Сезон: ' + (q.ch ? 'вызов' : 'матч дня') + ', ' + q.you + ':' + q.riv + ', звёзд за голову ' + q.st + '. Код вызова: ' + q.code;
    function fall(blob) { try { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sezon-' + q.code + '.png'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {} var n = document.getElementById('dsharem'); if (!n) { c.insertAdjacentHTML('afterend', '<p class="note" id="dsharem" style="text-align:center"></p>'); n = document.getElementById('dsharem'); } n.textContent = 'Картинка сохранена. Если не вышло, сделай снимок экрана.'; }
    try { c.toBlob(function (blob) { if (!blob) return; var f; try { f = new File([blob], 'sezon-' + q.code + '.png', { type: 'image/png' }); } catch (e) { return fall(blob); }
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: txt }).catch(function () {}); else fall(blob); }, 'image/png'); } catch (e) {}
  }
  function chalScreen(ch) {
    var m = MATCHES[ch.id - 1], open = !!S.done[ch.id] && ch.id <= LIMIT; view = 'chal'; pick.ch = ch; ft('chal');
    screen('ВЫЗОВ', '<span class="tag">ВЫЗОВ ДРУГА</span><h1 class="h1">' + m.name + '</h1><p class="lead">Друг сыграл ' + ch.you + ' : ' + ch.riv + '. Звёзд за голову: ' + ch.st + ' из 3.</p>' +
      (open ? '<section class="panel"><p>Сыграй тот же матч. Сравниваем разницу шайб. Если она равна, решают звёзды за голову. На сезон вызов не влияет.</p></section>' : '<section class="panel panel--hot"><p>Этот матч у тебя ещё не открыт. Дойди в сезоне до матча ' + ch.id + ' и введи код снова.</p></section>'),
      (open ? '<button class="btn" type="button" data-act="chalgo">ПРИНЯТЬ ВЫЗОВ ▶</button>' : '') + '<button class="opt" type="button" data-act="friend"><b>НАЗАД</b></button>');
  }
  function dailyAct(a, el) {
    if ((a === 'home' || a === 'quityes' || a === 'friend') && DSNAP && !(G && G.daily && a !== 'quityes')) { dSnapBack(); save(); return false; }
    if (a === 'daily') { dailyScreen(); return true; }
    if (a === 'dailygo') { var id = dayMatch(); if (id) dailyGo(id); return true; }
    if (a === 'dshare') { dShare(); return true; }
    if (a === 'chalgo') { if (pick.ch) dailyGo(pick.ch.id, pick.ch); return true; }
    if (a === 'dcodego') { var inp = document.getElementById('dcode'), ch = dCodeRead(inp ? inp.value : ''); if (ch) { chalScreen(ch); return true; } }
    return false;
  }
  if (typeof window !== 'undefined') window.__daily = { pool: dPool, make: dCodeMake, read: dCodeRead, match: dayMatch, key: dayKey, snap: function () { return !!DSNAP; } };
