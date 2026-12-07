  /* ---------- Сеть. Работает только там, где площадка даёт «комнату» (игра открыта по общей ссылке). Без сети игра та же, кнопки честно говорят, что сети нет ----------
     Что есть: аэрохоккей на двух телефонах по коду из четырёх цифр, общая таблица матча дня, пять готовых жестов вместо чата.
     Чего нет и не будет: свободного чата, имён, ботов под видом людей. Видно только амплуа и номер.
     Всё, что пришло от другого игрока, считается чужими данными: только числа в границах и короткая строка, на экран через esc. */
  var NETW = { lobby: null, tried: false, nr: null, role: '', code: '', opp: null, n: 0, tab: {}, tabAt: 0, posted: 0, wt: 0, gs: 0 };
  var NGEST = ['ХОРОШИЙ БРОСОК', 'ОГО', 'ДАВАЙ ЕЩЁ', 'ВЫДОХНИ', 'СПАСИБО ЗА ИГРУ'];
  function netNop() {}
  function netNick() { return ({ F: 'Нападающий', D: 'Защитник', G: 'Вратарь' }[S.role] || 'Игрок') + ' №' + (S.num || '0'); }
  function netNum(v, lo, hi) { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; }
  function netRow(o) {
    if (!o || typeof o !== 'object') return null; var d = o.d; if (!Array.isArray(d) || d.length < 5 || !o.v) return null;
    return { v: String(o.v).slice(0, 24), n: String(o.n || 'Игрок').slice(0, 24), k: netNum(d[0], 0, 99999999), id: netNum(d[1], 0, 99), you: Math.round(netNum(d[2], 0, 30)), riv: Math.round(netNum(d[3], 0, 30)), st: Math.round(netNum(d[4], 0, 3)) };
  }
  function netTake(o) { var r = netRow(o); if (!r || r.v === DEV) return false; var p = NETW.tab[r.v], ch = !p || p.k !== r.k || p.you !== r.you || p.riv !== r.riv; NETW.tab[r.v] = r; return ch; }
  function netInit() {
    if (NETW.tried) return; NETW.tried = true;
    try { if (window.claude && window.claude.use) window.claude.use('room').then(function (r) {
      if (!r) return; NETW.lobby = r; netMe();
      r.onPeers(function (ch) { var ps = ch.peers || [], i, upd = false; NETW.n = ps.length; for (i = 0; i < ps.length; i++) if (!ps[i].sameTab && netTake(ps[i].presence)) upd = true;
        var el = document.getElementById('netn'); if (el) el.textContent = String(NETW.n); if (upd && view === 'daily') dailyScreen(); }, netNop);
      if (view === 'net') netScreen();
    }).catch(netNop); } catch (e) {}
  }
  // свой результат дня: в комнату (видят те, кто сейчас в игре) и в общую запись (видят и те, кто зайдёт позже)
  function netMe() {
    var k = dayKey(), d = (S.daily || {})[k], row = d ? [k, d.id, d.you, d.riv, d.st] : null;
    if (NETW.lobby) NETW.lobby.presence({ n: netNick(), v: DEV, d: row }).catch(netNop);
    if (row && CL && NETW.posted !== k) { NETW.posted = k; try { CL.doc('daily/' + k + '-' + DEV).set({ k: k, n: netNick(), v: DEV, d: row, ts: Date.now() }).catch(netNop); } catch (e) {} }
  }
  function netTabLoad(k) {
    if (!CL || Date.now() - NETW.tabAt < 20000) return; NETW.tabAt = Date.now();
    try { CL.collection('daily').where('k', '==', k).limit(60).get().then(function (sn) { var upd = false; (sn.docs || []).forEach(function (x) { if (netTake(x.data())) upd = true; }); if (upd && view === 'daily') dailyScreen(); }).catch(netNop); } catch (e) {}
  }
  function netTabHtml(k, id) {
    netInit(); netMe(); netTabLoad(k); if (!NETW.lobby && !CL) return '';
    var rows = [], d = (S.daily || {})[k], v, r;
    if (d) rows.push({ me: 1, n: netNick(), you: d.you, riv: d.riv, st: d.st });
    for (v in NETW.tab) { r = NETW.tab[v]; if (r.k === k && r.id === id) rows.push(r); }
    rows.sort(function (a, b) { return (b.you - b.riv) - (a.you - a.riv) || b.st - a.st || b.you - a.you; });
    if (!rows.length) return '<section class="panel"><span class="tag">ТАБЛИЦА ДНЯ</span><p class="note">Пока пусто. Сыграй в зачёт, и твоя строка появится здесь. Таблица общая для всех, кто играет по этой ссылке.</p></section>';
    return '<section class="panel"><span class="tag">ТАБЛИЦА ДНЯ</span>' + rows.slice(0, 20).map(function (q, i) {
      return '<p class="note" style="display:flex;justify-content:space-between;gap:8px;margin:4px 0' + (q.me ? ';color:#fee761' : '') + '"><span>' + (i + 1) + '. ' + esc(q.n) + (q.me ? ' (ты)' : '') + '</span><b>' + q.you + ' : ' + q.riv + ' · ' + q.st + '★</b></p>'; }).join('') +
      (rows.length === 1 && rows[0].me ? '<p class="note">Пока в таблице только ты. Она общая для всех, кто играет по этой ссылке.</p>' : '') +
      '<p class="note">Выше тот, у кого разница шайб больше. При равенстве решают звёзды за голову. Имён нет: только амплуа и номер.</p></section>';
  }
  function netLeave() { clearTimeout(NETW.wt); if (NETW.nr) { try { NETW.nr.leave().catch(netNop); } catch (e) {} } NETW.nr = null; NETW.role = ''; NETW.opp = null; NETW.code = ''; }
  function netScreen(msg) {
    netInit(); netLeave(); view = 'net'; cancelAnimationFrame(ARAF); AIR = null;
    if (!NETW.lobby) return screen('ПО СЕТИ', '<span class="tag">ПО СЕТИ</span><h1 class="h1">СЕТИ СЕЙЧАС НЕТ</h1><p class="lead">Игра на двух телефонах работает, когда игра открыта по общей ссылке и есть интернет.</p><p class="note">Пока можно играть на одном телефоне или против Штанги.</p>',
      '<button class="btn" type="button" data-act="friend">НАЗАД</button>');
    screen('ПО СЕТИ', '<span class="tag">ПО СЕТИ · БЕЗ ЧАТА</span><h1 class="h1">АЭРОХОККЕЙ НА ДВУХ ТЕЛЕФОНАХ</h1>' +
      '<p class="lead">Один создаёт игру и говорит другу код из четырёх цифр. Второй вводит код. Игра до пяти.</p>' +
      '<button class="opt" type="button" data-act="netmake"><b>СОЗДАТЬ ИГРУ ▶</b><span>Игра выдаст код. Ты играешь красным.</span></button>' +
      '<section class="panel"><p class="lead">КОД ИГРЫ</p><input id="ncode" maxlength="4" inputmode="numeric" autocomplete="off" aria-label="Код игры, четыре цифры" style="width:100%;font:16px monospace;letter-spacing:8px;padding:10px;background:#181425;color:#fee761;border:2px solid #3a4466;text-align:center"><button class="opt" type="button" data-act="netjoin"><b>ВОЙТИ В ИГРУ ▶</b></button>' + (msg ? '<p class="note">' + msg + '</p>' : '') + '</section>' +
      '<p class="note">Правило головы то же: пропустил, и твой вратарь меньше. Подержал палец на месте секунду, и он растёт обратно.</p>' +
      '<p class="note">Вместо чата пять готовых жестов. Имён нет: видно только амплуа и номер. Сейчас в игре: <b id="netn">' + NETW.n + '</b></p>',
      '<button class="btn" type="button" data-act="friend">НАЗАД</button>');
  }
  function netWait(html) { view = 'netwait'; screen('ПО СЕТИ', html, '<button class="btn btn--ghost" type="button" data-act="nethub">ОТМЕНА</button>'); }
  function netOpen(code, role) {
    NETW.code = code; NETW.role = role;
    NETW.lobby.join('air-' + code).then(function (nr) {
      if (NETW.code !== code || NETW.role !== role || view !== 'netwait') { try { nr.leave().catch(netNop); } catch (e) {} return; }
      NETW.nr = nr; nr.presence({ r: role, n: netNick(), w: null, s: null, m: null, g: null }).catch(netNop); nr.onPeers(netPeers, function () { if (view === 'netwait') netScreen('Связь оборвалась. Попробуй ещё раз.'); });
      if (role === 'g') NETW.wt = setTimeout(function () { if (view === 'netwait') netScreen('Игры с таким кодом нет. Проверь код.'); }, 7000);
    }).catch(function () { if (view === 'netwait') netScreen('Не получилось подключиться. Попробуй ещё раз.'); });
  }
  function netMake() {
    if (!NETW.lobby) return netScreen(); var code = String(1000 + Math.floor(Math.random() * 9000));
    netWait('<span class="tag">ПО СЕТИ</span><h1 class="h1">КОД ИГРЫ</h1><div class="final">' + code + '<small>СКАЖИ ЕГО ДРУГУ</small></div><p class="lead">Ждём друга. Игра начнётся сама, как только он введёт код.</p>');
    netOpen(code, 'h');
  }
  function netJoin() {
    var el = document.getElementById('ncode'), code = el ? String(el.value || '').replace(/\D/g, '') : '';
    if (code.length !== 4) return netScreen('В коде четыре цифры.'); if (!NETW.lobby) return netScreen();
    netWait('<span class="tag">ПО СЕТИ</span><h1 class="h1">ИЩЕМ ИГРУ ' + code + '</h1><p class="lead">Подключаемся к другу.</p>');
    netOpen(code, 'g');
  }
  // кто в комнате игры: хозяин берёт первого гостя, гость ждёт, пока хозяин назовёт именно его
  function netPeers(ch) {
    var ps = ch.peers || [], i, me = null, p, q; if (!NETW.nr || view !== 'netwait') return;
    for (i = 0; i < ps.length; i++) if (ps[i].sameTab) me = ps[i].peer;
    for (i = 0; i < ps.length; i++) {
      p = ps[i]; q = p.presence || {}; if (p.sameTab) continue;
      if (NETW.role === 'h' && q.r === 'g') { NETW.opp = p.peer; NETW.nr.presence({ w: p.peer }).catch(netNop); return netGo(); }
      if (NETW.role === 'g' && q.r === 'h' && q.w) { if (q.w === me) { NETW.opp = p.peer; return netGo(); } return netScreen('В этой игре уже двое. Попроси друга создать новую.'); }
    }
  }
  function netGo() { clearTimeout(NETW.wt); ft('netair'); airStart('net'); }
  function netOpp() { var ps = NETW.nr ? NETW.nr.peers() : [], i; for (i = 0; i < ps.length; i++) if (ps[i].peer === NETW.opp) return ps[i]; return null; }
  // один кадр сетевой игры. Хозяин считает игру и рассылает состояние; гость водит своего вратаря и рисует то, что прислал хозяин, в перевёрнутом виде
  function netAirTick(a, dt) {
    var nr = NETW.nr, o = netOpp(), q = o ? o.presence || {} : null, m, st; if (!nr) return;
    if (!o && a.ph !== 'end') { a.gone = (a.gone || 0) + dt; if (a.gone > 3) { a.left = 1; a.ph = 'end'; a.t = 0.6; } } else a.gone = 0;
    if (q && Array.isArray(q.g) && q.g[1] !== a.gSeen) { a.gSeen = q.g[1]; a.gIn = { k: Math.round(netNum(q.g[0], 0, 4)), t: 2.5 }; }
    if (a.gIn && (a.gIn.t -= dt) <= 0) a.gIn = null; if (a.gOut && (a.gOut.t -= dt) <= 0) a.gOut = null;
    a.sendT = (a.sendT || 0) - dt;
    if (NETW.role === 'h') {
      if (q && Array.isArray(q.m)) { a.m[1].tx = AW - netNum(q.m[0], 0, AW); a.m[1].ty = AH - netNum(q.m[1], 0, AH); a.m[1].id = q.m[2] ? 'net' : null; }
      if (a.left) a.t -= dt; else airStep(a, dt);
      if (a.sendT <= 0) { a.sendT = 0.04; a.seq = (a.seq || 0) + 1; var p = a.p, R = Math.round;
        nr.presence({ s: [R(p.x), R(p.y), R(p.vx), R(p.vy), R(a.m[0].x), R(a.m[0].y), a.sc[0], a.sc[1], R(a.heat[0] * 100), R(a.heat[1] * 100), ['ready', 'play', 'goal', 'end'].indexOf(a.ph), a.who, (a.cool[0] > 0 ? 1 : 0) + (a.cool[1] > 0 ? 2 : 0), a.seq] }).catch(netNop); }
      return;
    }
    m = a.m[0]; var r = airR(a.heat[0]), tx = Math.max(AWALL + r, Math.min(AW - AWALL - r, m.tx)), ty = Math.max(AH / 2 + r, Math.min(AH - AWALL - r, m.ty)), dx = tx - m.x, dy = ty - m.y, d = Math.sqrt(dx * dx + dy * dy), mx = 900 * dt;
    if (d > mx) { m.x += dx / d * mx; m.y += dy / d * mx; } else { m.x = tx; m.y = ty; }
    if (a.sendT <= 0) { a.sendT = 0.04; nr.presence({ m: [Math.round(m.x), Math.round(m.y), m.id != null ? 1 : 0] }).catch(netNop); }
    if (a.flash > 0) a.flash -= dt; a.t -= dt; st = q && q.s;
    if (Array.isArray(st) && st.length >= 14 && st[13] !== a.seq) {
      a.seq = st[13]; var px = netNum(st[0], -60, AW + 60), ph = ['ready', 'play', 'goal', 'end'][Math.round(netNum(st[10], 0, 3))], was = a.ph;
      a.p.x = px < -20 ? -50 : AW - px; a.p.y = AH - netNum(st[1], -60, AH + 60); a.p.vx = -netNum(st[2], -800, 800); a.p.vy = -netNum(st[3], -800, 800);
      a.ox = AW - netNum(st[4], 0, AW); a.oy = AH - netNum(st[5], 0, AH);
      a.sc = [Math.round(netNum(st[7], 0, 9)), Math.round(netNum(st[6], 0, 9))]; a.heat = [netNum(st[9], 0, 100) / 100, netNum(st[8], 0, 100) / 100];
      var w = Math.round(netNum(st[11], -1, 1)), cl = Math.round(netNum(st[12], 0, 3)); a.who = w < 0 ? -1 : 1 - w; a.cool = [cl & 2 ? 0.3 : 0, cl & 1 ? 0.3 : 0];
      if (!a.left) { a.ph = ph; if (ph === 'goal' && was !== 'goal') { a.flash = 0.5; SX.dGoal(); buzz(30); } if (ph === 'end' && was !== 'end') a.t = 0.8; }
    } else if (a.ph === 'play' && a.p.x > -20) { a.p.x = Math.max(AWALL + APR, Math.min(AW - AWALL - APR, a.p.x + a.p.vx * dt)); a.p.y += a.p.vy * dt; }
    if (a.ox != null) { var kk = Math.min(1, dt * 22); a.m[1].x += (a.ox - a.m[1].x) * kk; a.m[1].y += (a.oy - a.m[1].y) * kk; }
  }
  function netGest(k) {
    var a = AIR; if (!a || !a.net || !NETW.nr || (a.gOut && a.gOut.t > 1.2)) return; k = Math.round(netNum(k, 0, 4));
    NETW.gs++; NETW.nr.presence({ g: [k, NETW.gs] }).catch(netNop); a.gOut = { k: k, t: 2.5 }; buzz(8);
  }
  function netFoot() {
    return '<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;width:100%">' + NGEST.map(function (t, i) { return '<button class="opt" type="button" data-act="gest" data-k="' + i + '" style="flex:1 1 30%;min-width:0;padding:8px 4px;margin:0;font-size:8px;text-align:center"><b>' + t + '</b></button>'; }).join('') +
      '<button class="opt" type="button" data-act="nethub" style="flex:1 1 30%;min-width:0;padding:8px 4px;margin:0;font-size:8px;text-align:center"><b>ВЫЙТИ</b></button></div>';
  }
  function netAct(a, el) {
    if (a === 'nethub') { netScreen(); return true; }
    if (a === 'netmake') { netMake(); return true; }
    if (a === 'netjoin') { netJoin(); return true; }
    if (a === 'gest') { netGest(el.getAttribute('data-k')); return true; }
    if ((a === 'friend' || a === 'home') && NETW.nr) netLeave();
    return false;
  }
  var dailyEndNet0 = dailyEnd; dailyEnd = function (g, m, r, n) { var out = dailyEndNet0(g, m, r, n); try { netMe(); } catch (e) {} return out; };
  setTimeout(netInit, 0);
  if (typeof window !== 'undefined') window.__net = { st: function () { return { lobby: !!NETW.lobby, role: NETW.role, code: NETW.code, opp: NETW.opp, n: NETW.n, tab: NETW.tab }; } };
