  /* ---------- Нырок камеры, часть 4: волна 4А «Двор» (25 декабря 2026) ----------
     1. Ночной каток от первого лица. Движок ночного катка (fx3-next.js: nightGo, nightDraw, nightEnd) не менялся: тот же матч без счёта на площадке тренировки, те же записи в журнал и те же поля сохранения.
        Вход один: строка под двором на экране «Выйти во двор», и только когда нырок включён и площадка длинная. Камера ныряет на прицеле, как в матче; вокруг двор из Blender (BL3D.yard_night), лёд рисует игра.
        Критика, трибун, голоса со скамейки, вспышек памяти и выхода из тоннеля здесь нет: тишина, снег и фонари.
     2. «3 на 3» во дворе от первого лица: мини-игра рисует сама, как раньше; на время прицела поверх её холста встаёт тот же слой нырка с двором в сумерках (BL3D.yard).
        Мини-игра про нырок не знает: связка читает её состояние через крючок r3Dive, который ставит patch-dive.py, и ничего в него не пишет.
     Закон тот же: только картинка и звук. Подключает patch-dive.py после dive3-next.js. Описание: docs/nyrok-kamery-25dec.md, раздел «Волна 4А». Проверка: ONLY=w4a node divecheck.js. */
  var DVN = { from: false };
  function dvNightOk(g) { return !!g && !!g.night && !g.night.rec && WH() > H && !!DVBL && !!DVBL.yard_night; }
  /* лёд ночного катка для слоя: то же, что игра рисует ночью в виде сверху (разметка кодом, без рисунка арены), под тем же ночным затемнением. Вокруг коробки прозрачно: там снег модели.
     Строки разметки взяты из самой игры при сборке (patch-dive.py вставляет их на место метки), чтобы рисунок не разошёлся с видом сверху */
  function dvGroundNight(c2, y0) { var cx0 = cx; cx = c2; try { dvPure(function () {
    var g = G, x0 = 8 - EX, x1 = W - 8 + EX, yT = -28, yB = WH() - 8, cq = 26, cxk = cq * (152 + EX) / 156;
    cx.setTransform(1, 0, 0, 1, EX, -y0); cx.textBaseline = 'top'; cx.imageSmoothingEnabled = false; cx.clearRect(-EX, y0, c2.canvas.width, c2.canvas.height);
    cx.save(); cx.beginPath(); cx.moveTo(x0 + cxk, yT); cx.lineTo(x1 - cxk, yT); cx.lineTo(x1, yT + cq); cx.lineTo(x1, yB - cq); cx.lineTo(x1 - cxk, yB); cx.lineTo(x0 + cxk, yB); cx.lineTo(x0, yB - cq); cx.lineTo(x0, yT + cq); cx.closePath(); cx.clip();
    /*DVN-ICE*/
    cx.fillStyle = 'rgba(8,11,40,.66)'; cx.fillRect(-EX, y0, c2.canvas.width, c2.canvas.height);
    cx.restore(); }); } finally { cx = cx0; } }
  // пока слой нырка на экране, ночные дома, гаражи, сугробы и фонарь вида сверху не рисуются: они стоят в модели двора. Остаётся снег перед глазами
  function dvNightHud(g) { if (!DVBASE || !g.night || !g.night.sn) return false; cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(255,255,255,.8)'; g.night.sn.forEach(function (f, k) { cx.fillRect(Math.round(f[0]), Math.round(f[1]), k % 3 ? 2 : 3, k % 3 ? 2 : 3); }); cx.restore(); return true; }
  // строка под двором: видна, только когда нырок включён и работает
  function dvnShow() { return dvOn() && !S.short && !!DVBL && !!DVBL.yard_night && typeof nightGo === 'function'; }
  /* волна 4Б: в той же строке ещё две кнопки, «Буллит дня» и «Играй за Штангу» (dive5-next.js). Высота строки прежняя, поэтому у каждой кнопки короткое название и одна строка пояснения */
  function dvnRow() { return dvnShow() ? '<div class="ydbar ydbar--dvn"><button type="button" id="ydnight"><b>' + tr('НОЧНОЙ КАТОК') + '</b><span>' + tr('Без счёта') + '</span></button>' + (typeof dv5Row === 'function' ? dv5Row() : '') + (typeof dv6Row === 'function' ? dv6Row() : '') + '</div>' : ''; }
  function dvnBind() { var b = document.getElementById('ydnight'); if (b) b.onclick = function () { dvnGo(true); }; if (typeof dv5Bind === 'function') dv5Bind(); if (typeof dv6Bind === 'function') dv6Bind(); }
  function dvnGo(from) { if (typeof nightGo !== 'function') return; if (typeof ydClose === 'function') ydClose(); log(0, 'yard_game', { k: 'night' }); DVN.from = !!from; nightGo(true); if (!G) { DVN.from = false; if (from && typeof ydGo === 'function') ydGo(); } }
  function dvnEndBtn() { return DVN.from ? '<button class="btn" type="button" data-act="dvnyard">ВО ДВОР</button>' : '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>'; }
  function dvnAct(a) {
    if (a === 'dvnyard') { DVN.from = false; if (typeof ydGo === 'function') ydGo(); else home(); return true; }
    if (a === 'quityes' && G && G.night && !G.night.rec && DVN.from) { log(M.id, 'quit'); G = null; DVN.from = false; if (typeof ydGo === 'function') ydGo(); else home(); return true; }   // вышел с ночного катка посреди игры: обратно во двор, откуда пришёл
    if (a === 'home' || a === 'yardgo') DVN.from = false;
    return false;
  }
  var dvAct3 = dvAct; dvAct = function (a, el) { return dvnAct(a, el) || dvAct3(a, el); };
  /* ---------- 3 на 3 во дворе от первого лица ----------
     У 3 на 3 свой движок и свой холст (minigames/3na3-next.js). Движок не меняется: сборка с нырком добавляет после его рисования кадра один вызов window.__r3dive(q, cv, V, paused),
     и ещё два вызова window.__r3dive(null) там, где матч уходит с экрана. Мост только читает состояние матча q и рисует поверх холста тот же слой, что в матче: шагов матча, ввода и случайных чисел он не трогает.
     Боты и расчёт серий (r3Sim, 3na3bots.js) кадр не рисуют совсем, значит, моста для них нет.
     Камера ныряет, когда тот, кого ведёшь, держит шайбу и правый палец уже прицелился (те же 0,2 с или сдвиг пальца, что у прицела 3 на 3). Вокруг двор из Blender (сумерки), лёд из рисунка игры,
     ребята стоят карточками: каждый перерисован тем же r3Fig, что и сверху, но стороной к камере. Ворота: те же два валенка. Табло и подсказки по делу остаются на экране.
     Мир двора отдаётся слою со сдвигом на 16 точек: ворота двора стоят на y = 100, слой нырка построен под ворота матча на y = 84 */
  var DVRKIT = { j: '#3a4466', d: '#262b44', t: '#747f90' };   // рукава от первого лица: цвета куртки героя из его дворового рисунка (ch_hero_stand.png)
  var DVR = { who: -1, q: null, cv: null, px: null, V: null, sh: null, r8: [], deep: false, n: 0, runs: 0, err: '', cam: null, dives: 0, was: false }, DVRY = 16;
  function dvR3Proxy(c) { return { width: 320, height: 500, get parentNode() { return c.parentNode; }, get offsetLeft() { return c.offsetLeft; }, get offsetTop() { return c.offsetTop; }, get clientLeft() { return c.clientLeft; }, get clientTop() { return c.clientTop; }, get clientWidth() { return c.clientWidth; }, get clientHeight() { return c.clientHeight; }, get offsetWidth() { return c.offsetWidth; }, getBoundingClientRect: function () { return c.getBoundingClientRect(); } }; }
  function dvR3Img(a, b) { return a && a.complete !== false && (a.naturalWidth || a.width) ? a : b; }
  // лёд: рисунок катка 3 на 3 (тот же, что сверху), вырезанный по коробке модели. Всё, что вокруг коробки, стоит в модели двора
  function dvR3Ground(c2, y0) { var V = DVR.V, a8 = V && V.art8, bk = dvR3Img(a8 && a8.back, V.back), lt = bk !== V.back ? dvR3Img(a8 && a8.light, null) : V.light, cq = 26, x0 = 18, x1 = 302, yT = 100 - DVRY, yB = 482 - DVRY;
    c2.setTransform(1, 0, 0, 1, 0, -y0); c2.imageSmoothingEnabled = false; c2.clearRect(0, y0, c2.canvas.width, c2.canvas.height);
    c2.save(); c2.beginPath(); c2.moveTo(x0 + cq, yT); c2.lineTo(x1 - cq, yT); c2.lineTo(x1, yT + cq); c2.lineTo(x1, yB - cq); c2.lineTo(x1 - cq, yB); c2.lineTo(x0 + cq, yB); c2.lineTo(x0, yB - cq); c2.lineTo(x0, yT + cq); c2.closePath(); c2.clip();
    c2.drawImage(bk, 0, -DVRY, 320, 500); if (lt) c2.drawImage(lt, 0, -DVRY, 320, 500); c2.restore(); }
  /* лист карточек: шесть игроков и два валенка, каждый в своей клетке 96x80 (ноги на строке 76). Игрока рисует сам 3 на 3 (r3Fig), но ему отдаётся копия игрока,
     повёрнутая на угол, под которым его видит камера: у рисунков в 8 сторон так выбирается нужная сторона. Настоящий игрок не меняется */
  function dvR3Sheet(q, V, cam, who) { var R = window.__r3na3, sh = DVR.sh, x, i, rec = [], P = null;
    if (!sh) { sh = DVR.sh = document.createElement('canvas'); sh.width = 8 * 192; sh.height = 160; sh.dvDyn = 1; DVR.shK = ''; }
    /* лист перерисовывается и уходит в видеокарту через кадр (загрузка листа стоит около миллисекунды): позы меняются 30 раз в секунду, а места карточек на льду каждый кадр.
       Сменилась голова или камера нырнула/вернулась: лист рисуется сразу */
    var key = who + '|' + (DVR.deep ? 1 : 0) + '|' + DVR.runs, draw = DVR.shK !== key || (DVR.n & 1) === 0; DVR.shK = key;
    if (draw) { sh.dvDyn++; x = sh.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, sh.width, sh.height); x.imageSmoothingEnabled = false; P = R.pen(x); }
    for (i = 0; i < q.s.length && i < 6; i++) { var s = q.s[i]; if (s.pile) continue; var me = i === who, sx = Math.round(s.x), sy = Math.round(s.y);
      if (draw) { var c = Object.create(s), ph = !me && DVR.deep && cam ? Math.atan2(s.x - cam[0], cam[1] - s.y) : 0, a0 = Math.atan2(s.fx || 0, s.fy == null ? 1 : s.fy) + ph; c.fx = Math.sin(a0); c.fy = Math.cos(a0); c.r8 = DVR.r8[i];
        x.save(); x.beginPath(); x.rect(i * 192, 0, 192, 160); x.clip(); x.setTransform(2, 0, 0, 2, 2 * (i * 96 + 48 - sx), 2 * (76 - sy)); try { R.fig(x, P, V, q, c, q.T, false); } catch (e) { DVR.err = DVR.err || String(e && e.stack || e); } x.restore(); DVR.r8[i] = c.r8;
        /* «!» над тем, кто сейчас рванёт на тебя: тот же знак, что сверху */
        if (!me && q.ph === 'play' && s.wind > 0) { x.setTransform(2, 0, 0, 2, 0, 0); var wb = Math.floor(q.T * 16) % 2, wx = i * 96 + 48; P.B('#181425', wx - 4, 1, 9, 15); P.B(wb ? '#e43b44' : '#fee761', wx - 2, 3, 5, 7); P.B(wb ? '#e43b44' : '#fee761', wx - 2, 12, 5, 3); } }
      rec.push([me ? 'me' : 'sk', sh, sx - 48, sy - 76 - DVRY, 96, 80, 1, i * 192, 0, 192, 160]); }   /* тот, из чьей головы смотрим (me): виден, только пока камера ещё высоко, как герой в матче */
    var mo = R.mouth(q, true), j = q.bootJ, bi = dvR3Img(V.art8 && V.art8.boot, null); if (draw) x.setTransform(2, 0, 0, 2, 0, 0);
    for (i = 0; i < 2; i++) { var bx = (6 + i) * 96 + 48, by = 73, jy = j && j.top ? Math.round(Math.abs(Math.sin((1.4 - j.t) * 13 + i * 1.4)) * 9 * Math.min(1, j.t * 1.5)) : 0;
      if (!draw) {} else if (bi) x.drawImage(bi, bx - 30, by - 40); else { P.B('#181425', bx - 4, by - 11, 8, 12); P.B('#181425', bx - 4, by - 4, 11, 5); P.B('#8b9bb4', bx - 3, by - 10, 6, 10); P.B('#c0cbdc', bx - 3, by - 10, 2, 9); P.B('#8b9bb4', bx - 3, by - 3, 9, 3); P.B('#262b44', bx - 3, by, 9, 1); P.B('#5a6988', bx - 3, by - 10, 6, 1); }
      rec.push(['ob', sh, Math.round(mo[i]) - 48, 100 - jy - 76 - DVRY, 96, 80, 1, (6 + i) * 192, 0, 192, 160]); }
    return rec; }
  // табло 3 на 3 (те же точки, что на холсте сверху) и подсказки, которые нужны прямо во время прицела
  function dvR3Hud(hc, q, V, cv, man, k, has) { var R = window.__r3na3, t = '', c = '#fee761', ga = hc.globalAlpha; hc.globalAlpha = k;
    hc.imageSmoothingEnabled = false; hc.fillStyle = '#181425'; hc.fillRect(3, 4, 82, 30); hc.fillRect(88, 4, 160, 30);   /* тряска кадра сдвигает табло на холсте на пару точек: под копию кладётся своя подложка, копия берётся без краёв */
    /* копия табло берётся с холста 3 на 3 не каждый кадр: чтение холста игры стоит около миллисекунды за раз. Раз в 6 кадров (10 раз в секунду) хватает:
       счёт, фонарь и полоса головы меняются медленнее. Кадр с тряской не берётся (кроме самого первого) */
    var bd = DVR.bd; if (!bd) { bd = DVR.bd = document.createElement('canvas'); bd.width = 239; bd.height = 24; DVR.bdN = -99; }
    if (DVR.bdN < 0 || (DVR.n - DVR.bdN >= 6 && !(q.shake > 0)) || DVR.n - DVR.bdN >= 60) { try { var bx2 = bd.getContext('2d'); bx2.imageSmoothingEnabled = false; bx2.drawImage(cv, 12, 14, 478, 48, 0, 0, 239, 24); DVR.bdN = DVR.n; } catch (e) {} }
    if (DVR.bdN >= 0) { hc.drawImage(bd, 0, 0, 76, 24, 6, 7, 76, 24); hc.drawImage(bd, 85, 0, 154, 24, 91, 7, 154, 24); }
    if (!has || S.dvPro) t = ''; else if (!(man.dashCd > 0) && q.s.some(function (o) { return o.t === 1 && o.wind > 0 && o.windTo === man.i; })) t = 'МАЗОК: ВЕРТУШКА!';
    else if (man.y >= R.mid) { t = 'СО СВОЕЙ ПОЛОВИНЫ ГОЛ НЕ СЧИТАЕТСЯ'; c = '#feae34'; }
    else if (q.lone > 0 && Math.floor(q.T * 5) % 2) { t = 'ОТДАЙ ПАС!'; c = '#e43b44'; }
    else if (q.onet > 0 && Math.floor(q.T * 10) % 2) { t = 'БЕЙ С ЛЁТА!'; c = '#ffffff'; }
    if (t) { t = V.tr ? V.tr(t) : t; hc.font = '6px "Press Start 2P", monospace'; hc.textAlign = 'center'; hc.textBaseline = 'middle'; var w = Math.ceil(hc.measureText(t).width) + 12, px = Math.round(160 - w / 2); hc.fillStyle = 'rgba(14,12,24,.86)'; hc.fillRect(px, 432, w, 16); hc.fillStyle = c; hc.fillText(t, 160, 441); hc.textAlign = 'left'; hc.textBaseline = 'top'; }
    hc.globalAlpha = ga; }
  function dvR3Off() { if (DVR.q || DVR.was) { try { DV3.stop(); } catch (e) {} } DVR.q = null; DVR.cv = null; DVR.px = null; DVR.V = null; DVR.deep = false; DVR.cam = null; DVR.was = false; DVR.who = -1; DVR.bdN = -99; DVR.shK = ''; }
  function dvR3(q, cv, V, paused) {
    if (!q || !cv || !V) { dvR3Off(); return false; }
    var R = window.__r3na3; if (!R || DVR.err || !dvOn() || !DVBL || !DVBL.yard || !cv.parentNode || document.getElementById('rink')) { if (DVR.q) dvR3Off(); return false; }   /* слой нырка один на всю игру: пока на экране матч (или ночной каток), двор его не берёт */
    var rnd0 = Math.random; Math.random = dvRnd;   /* случайные числа матча 3 на 3 идут из Math.random: пока рисует мост, он подменён своим счётчиком, матч не получает ни одного лишнего числа */
    try {
      if (DVR.q !== q || DVR.cv !== cv) { dvR3Off(); DVR.q = q; DVR.cv = cv; DVR.V = V; DVR.px = dvR3Proxy(cv); DVR.r8 = []; DVR.runs++; if (cv.parentNode.style.position !== 'relative') cv.parentNode.style.position = 'relative'; }
      var p = q.puck, man = q.s[q.ctl], play = q.ph === 'play', has = play && p.own === man.i && !p.dog && !q.pile, fly = play && p.own < 0 && !!p.shot && p.by === 0 && !p.gone, P = q.PR, tut = !!(q.tut && q.tut.k);
      var hard = !!paused || tut || !!q.pile || q.ph === 'end' || q.ph === 'done', want = !hard && has && !!P && !!q.aim && q.aim.armed && (!S.dvFull || !!q.wasFull), A = null, sx = man.x, sy = man.y - 8 - DVRY, mo = R.mouth(q, true);
      if (has && q.aim) { var top = !!q.wasFull && q.over <= 1 && man.y < R.mid, spr = top ? 0.004 : R.spread(q) * (q.onet > 0 ? 0.6 : 1), dy = man.y - 8 - R.yt, xc = man.x + Math.tan(q.aim.a) * dy;
        A = { a: q.aim.a, sp: spr, top: top, x1: man.x + Math.tan(q.aim.a - spr) * dy, x2: man.x + Math.tan(q.aim.a + spr) * dy, xc: xc, armed: !!q.aim.armed, lb: null, blocked: false, mxc: Math.max(mo[0] - 12, Math.min(mo[1] + 12, xc)), gk: null, col: q.heat >= R.hot ? '228,59,68' : q.heat >= 0.33 ? '254,174,52' : '99,199,77' }; }
      var g = { puck: fly ? { s: 'fly', x: p.x, y: p.y - DVRY, top: !!p.top } : { s: has ? 'ready' : 'in', t: 2, x: p.x, y: p.y - DVRY }, you: q.sc[0], riv: q.sc[1], heat: q.heat || 0, breath: Math.min(1, q.breath || 0), wasFull: !!q.wasFull, T: q.T || 0, shake: q.shake || 0, clock: NaN, empty: true, net: 0, gheat: 0, cw: 0, pause: paused ? 1 : 0 };
      if (want) DVR.who = q.ctl; else if (!(DV3.stat().s > 0)) DVR.who = -1;   /* чья голова: запоминается на весь нырок. После броска 3 на 3 может сразу отдать управление партнёру, а камера ещё провожает шайбу из прежней головы */
      var vw = { cv: DVR.px, g: g, EX: 0, W: 320, H: 500, WH: 468, cam: -DVRY, s: [sx, sy], A: A && P ? A : null, want: want, ok: !hard, hard: hard, rec: dvR3Sheet(q, V, DVR.cam, DVR.who >= 0 ? DVR.who : q.ctl), PRon: !!P, GOAL_Y: 84, NET_L: mo[0], NET_R: mo[1], CLOCK: 9, pdy: 0, kit: DVRKIT, blind: false,
        key: 'r3na3|' + DVR.runs, ground: dvR3Ground, crowd: function () {}, net: null, warm: true, yard: true, yardLen: 0, yardY: 100 - DVRY, yardGoal: false, quiet: true, noCrit: true, dark: [0.86, 0.88, 1], parts: null, zoneA: 0, GW: 44, gold: false, hudY: 462, ghostT: '', labels: [], mate: null,
        arena: 'yard', rv: null, noisy: false, hands: +S.dvHands === 1, fx: dvFxK(), lefty: !!V.lefty, defs: null, ch: null, calm: null, critT: null, ded: null, early: false, etx: 160, et: -1, egk: null, pks: [], pass: null, oneK: 0, oneT: '', tun: false, tapN: 0, cover: null, gkT: '', cnHold: 0, goalT: null, sv: 0, riv: 0, wk: null, bz: 0, dk: null, bench: null, mem: null, les: -1, pro: !!S.dvPro, gear: dv6Gear() };
      var hc = DV3.frame(vw), st = DV3.stat(), cq = hc ? DV3.peek().cam : null; DVR.deep = !!hc && st.s > 0.3; DVR.cam = cq ? [cq.x, cq.y + DVRY] : null; DVR.n++; if (want && !DVR.was) DVR.dives++; DVR.was = want;
      if (hc && st.k > 0.5) dvR3Hud(hc, q, V, cv, man, Math.min(1, (st.k - 0.5) / 0.4), has);
      return !!hc;
    } catch (e) { DVR.err = String(e && e.stack || e); try { DV3.stop(); } catch (x) {} DVR.q = null; return false; }
    finally { Math.random = rnd0; }
  }
  if (typeof window !== 'undefined') window.__r3dive = dvR3;
  if (typeof window !== 'undefined' && window.__dive) { window.__dive.night = function (from) { dvnGo(!!from); return !!G && !!G.night; }; window.__dive.w4 = function () { return { show: dvnShow(), from: DVN.from, night: !!G && dvNightOk(G), bl: DV3.bl(), r3: { n: DVR.n, runs: DVR.runs, dives: DVR.dives, deep: DVR.deep, err: DVR.err, on: !!DVR.q, cam: DVR.cam } }; }; }
