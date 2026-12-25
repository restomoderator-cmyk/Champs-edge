  /* ---------- Нырок камеры, часть 3: волна 3 «Вне броска» (25 декабря 2026) ----------
     Скамейка между периодами от первого лица, вспышки памяти, урок выдоха в нырке, а после матча необязательные экраны: «Что было в голове», разбор с критиком,
     повтор лучшего гола от первого лица с карточкой и роликом.
     Закон тот же, что у всего нырка: только картинка и необязательные экраны. Из матча связка только читает; пишет она в g.dvw и g.crit (матч эти поля не читает).
     В сохранение идут только выключатели настроек (S.dvMem, S.dvBench), и только когда игрок их нажал. Очков, звёзд, наград и сюжета новые экраны не дают и не меняют.
     Подключает patch-dive.py сразу после dive-next.js. Описание: docs/nyrok-kamery-25dec.md, раздел «Волна 3». Проверка: ONLY=w3 node divecheck.js. */
  var DVW3 = { g: null, ring: [], pend: null, snap: null, best: null, lastT: 0, wasFull: false, shots: 0, seg: -1, calmDone: null, mem: null, memAt: 0, memN: 0, memC: {}, deepWas: false, heatWas: 0, cls: null, res: null, rep: null, gc: null, css: false, bn: null, bnT: 0 };
  var DVRING = 230, DVTAIL = 54, DVMEMGAP = 24000;
  /* ответы тренера на мысли критика (разбор после матча): по одному на каждую из десяти мыслей волны 1, в том же порядке, что DVCRIT. Дед и Батя говорят одними словами, Шеф на «вы». Только текст */
  var DVANS = { 'ДЕД': ['Ошибёшься. Все ошибаются. Выдохни и бросай.', 'Смотрю. На твой следующий бросок.', 'Мимо так мимо. Следующая смена твоя.', 'Пусть смотрят. Ты смотри на шайбу.', 'Не спеши. Секунда на выдох у тебя есть.', 'Про штангу не думай. Выбери угол и бей в него.', 'Отберут: вернёшься и заберёшь. Сейчас шайба у тебя.', 'Ребята скажут после сирены. Сейчас твоя смена.', 'Не забьёшь: будет следующий бросок. Думай про этот.', 'Счёт на табло. Твоя работа на льду.'],
    'ШЕФ': ['Ошибётесь. Все ошибаются. Выдохните и бросайте.', 'Смотрю. На ваш следующий бросок.', 'Мимо так мимо. Следующая смена ваша.', 'Пусть смотрят. Вы смотрите на шайбу.', 'Не спешите. Секунда на выдох у вас есть.', 'Про штангу не думайте. Выберите угол и бейте в него.', 'Отберут: вернётесь и заберёте. Сейчас шайба у вас.', 'Команда скажет после сирены. Сейчас ваша смена.', 'Не забьёте: будет следующий бросок. Думайте про этот.', 'Счёт на табло. Ваша работа на льду.'] };
  function dvCoachArt(who) { return who === 'ДЕД' ? 'grandfather' : who === 'ШЕФ' ? 'chief' : who === 'БАТЯ' ? 'dad' : ''; }
  function dvCss() { if (DVW3.css || typeof document === 'undefined') return; DVW3.css = true; try { var s = document.createElement('style'); s.id = 'dvw3css';
    s.textContent = '.rinkwrap.dvles .coach:not(.coach--low){top:1.5%;padding:6px 9px}.rinkwrap.dvles .coach:not(.coach--low) canvas{display:none}.rinkwrap.dvles .coach:not(.coach--low) p{font-size:18px;line-height:1.05}' +
      '.dvov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;background:#181425;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;justify-content:center}' +
      '.dvov__in{width:100%;max-width:470px;padding:10px 12px 22px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px}.dvov canvas{display:block;image-rendering:pixelated}.dvov .dvpic{width:100%;height:auto}' +
      '.dvov .dvrow{display:flex;gap:8px;align-items:flex-start}.dvov .dvrow canvas{flex:none;width:80px;height:auto}.dvov .dvrow canvas[data-dv=crit]{width:60px}.dvov .dvrow{align-items:center}.dvov .dvsay{flex:1 1 0;min-width:0;background:#f4f4f4;color:#181425;padding:6px 8px;font-size:21px;line-height:1.05;border:3px solid #181425}' +
      '.dvov .dvsay b{display:block;font-family:var(--head);font-size:9px;font-weight:400;line-height:1.5;color:#e43b44}.dvov .dvsay--c{background:#262b44;color:#ff8a90;border-color:#e43b44}.dvov .dvsay--c b{color:#c0cbdc}' +
      '.dvrepw{position:relative;margin:0 auto;line-height:0;background:#0b0a14}.dvrepw #dvrep{width:100%;height:auto}';
    document.head.appendChild(s); } catch (e) {} }

  /* ----- счёт матча для экрана «Что было в голове»: выдохи, броски, границы периодов. Места на общей линии головы те же, что у событий игры (g.hl: шкала головы дважды в секунду) ----- */
  function dvW3Stat(g) {
    var R = DVW3, st = g.dvw || (g.dvw = { ex: 0, exAt: [], sh: [], seg: [], hmax: 0, calm: 0 }), i = (g.hl || []).length;
    if (R.g !== g) { R.g = g; R.ring = []; R.pend = null; R.snap = null; R.best = g.best || null; R.lastT = 0; R.wasFull = !!g.wasFull; R.shots = g.shots || 0; R.seg = g.seg; R.calmDone = null; R.mem = null; R.deepWas = false; R.heatWas = g.heat || 0; }
    if (g.wasFull && !R.wasFull) { st.ex++; st.exAt.push(i); } R.wasFull = !!g.wasFull;   // полный выдох: фокус дошёл до конца
    if (g.calm && g.calm.out > 0 && R.calmDone !== g.calm) { R.calmDone = g.calm; st.ex++; st.calm++; st.exAt.push(i); }   // «Стоп, дышим» доведён до конца: тоже выдох
    if ((g.shots || 0) > R.shots) st.sh.push(i); R.shots = g.shots || 0;
    if (g.seg !== R.seg) { st.seg.push(i); R.seg = g.seg; }
    if ((g.heat || 0) > st.hmax) st.hmax = g.heat;
  }
  /* ----- запись для повтора гола: кольцо последних кадров того, что нужно камере (места игроков и шайбы, прицел, голова). Игру повтор не прогоняет заново и случайных чисел не берёт.
     Лучший гол выбирает сама игра (g.best, правило bestGoal): как только он сменился, кольцо снимается, и к нему дописываются 0,9 с после гола ----- */
  function dvW3Rec(v, g, base) {
    var R = DVW3, now = performance.now(), p = g.puck, k, f;
    if (g.best && g.best !== R.best) { R.best = g.best; R.pend = R.ring.length >= 50 ? { ref: g.best, fr: R.ring.slice(), n0: R.ring.length, tail: DVTAIL, heat: R.shotHeat == null ? g.heat : R.shotHeat, breath: !!R.shotBreath, left: Math.max(0, Math.ceil((g.segLen || 0) - (g.t || 0))), so: !!g.so } : null; }
    if (p.s === 'ready') { R.shotHeat = g.heat; R.shotBreath = !!g.wasFull; }   // какой была голова перед броском: строка на карточке гола
    var tail = !!R.pend && R.pend.tail > 0; if (!tail && (base || g.cn || g.calm)) { R.lastT = 0; if (R.ring.length) R.ring = []; return; }   // вставка, «Стоп, дышим», пауза: запись начинается заново, повтор не склеивает два разных отрезка
    f = {}; for (k in v) { var q0 = v[k]; f[k] = Array.isArray(q0) ? q0.map(function (x) { return Array.isArray(x) ? x.slice() : x && typeof x === 'object' ? Object.assign({}, x) : x; }) : q0 && typeof q0 === 'object' && !q0.nodeType && k !== 'g' ? Object.assign({}, q0) : q0; }   // списки и подписи копируются: связка каждый кадр пишет в одни и те же массивы
    f.g = { puck: { s: p.s, x: p.x, y: p.y, top: p.top, t: p.t }, T: g.T, heat: g.heat, breath: g.breath, core: g.core, clock: g.clock, you: g.you, riv: g.riv, net: g.net, trail: p.s === 'fly' && g.trail ? g.trail.map(function (q) { return [q[0], q[1]]; }) : null, jump: g.jump, glg: g.glg ? { t: g.glg.t } : null,
      gheat: g.gheat, cw: g.cw, shield: g.shield, shake: g.shake, noise: g.noise, gx: g.gx, gfreeze: g.gfreeze, gdir: g.gdir, empty: g.empty, done: false, crit: null };
    f.defs = (g.defs || []).map(function (q) { return { x: q.x, y: q.y }; }); f.ch = g.ch ? { x: g.ch.x, y: g.ch.y } : null; f.parts = null; f.cv = null; f.ground = null; f.crowd = null; f.ded = null; f.wk = null; f.calm = null; f.tun = false; f.bench = null; f.dk = null; f.pass = null; f.early = false; f.cnHold = 0; f.goalT = null;
    f.dt = R.lastT ? Math.min(0.05, Math.max(0.004, (now - R.lastT) / 1000)) : 1 / 60; R.lastT = now;
    if (tail) { R.pend.fr.push(f); if (--R.pend.tail <= 0) { R.snap = R.pend; R.pend = null; } } else { R.ring.push(f); if (R.ring.length > DVRING) R.ring.shift(); }
  }
  /* ----- скамейка: пока игра показывает карточку «СКАМЕЙКА» между периодами, камера сидит на лавке у левого борта. Длительность карточки, её текст и всё, что за ней, прежние ----- */
  function dvBenchCam(g) {
    var pt = g.pauseText; if (S.dvBench === false || !(g.pause > 0) || !pt || pt[0] !== 'СКАМЕЙКА' || pt[2] || g.pauseHold || g.so || g.night || g.fight || g.la || g.dk || g.cn || g.calm || g.done || g.r13card) return null;
    var bx = 2 - EX, by = 586, tx = 196, ty = 250;
    return { x: bx, y: by, z: 37, yaw: Math.atan2(tx - bx, by - ty), pitch: 0.08, up: !!g.afterPause && g.pause < 0.33 };   // карточка с текстом кончается: камера поднимается к её концу, игра продолжается уже в виде сверху
  }
  function dvBenchIn(g) { return !!DVBASE && !!DVW3.bn && g.pause > 0 && !!g.pauseText; }
  function dvBenchDraw(g) {
    var pt = g.pauseText, k = DV3.k(), e = k * k * (3 - 2 * k), dy = Math.round((1 - e) * 96), who = typeof uiCoachName === 'function' ? uiCoachName() : 'ДЕД', art = dvCoachArt(who), body = hands(pt[1]) || '', F = 'px "Press Start 2P", monospace', kit = (g.kit && g.kit.me) || {}, kj = kit.j || '#17a7b8', kd = kit.d || '#0b5f6b', x0 = -EX, x1 = W + EX, i;
    DVW3.bnT += 1 / 60; var t = DVW3.bnT, talk = body && Math.floor(t * 7) % 2 === 0 && t < 1.6;
    cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cx.canvas.width, cx.canvas.height); cx.setTransform(1, 0, 0, 1, EX, 0); cx.globalAlpha = 1; cx.textBaseline = 'top';   // надписи и кнопки матча на время скамейки не нужны: поверх арены стоит только сама скамейка
    var vg = cx.createLinearGradient(0, 300, 0, H); vg.addColorStop(0, 'rgba(14,12,24,0)'); vg.addColorStop(1, 'rgba(14,12,24,.55)'); cx.fillStyle = vg; cx.fillRect(x0, 300, x1 - x0, H - 300);
    // свои колени и перчатки на них, клюшка прислонена к борту слева
    // борт перед лавкой: поручень и белая стенка с полосой в цвет клуба, колени и перчатки стоят перед ним
    var by0 = 364 + dy; R(OUT, x0, by0, x1 - x0, 3); R('#8b9bb4', x0, by0 + 3, x1 - x0, 5); R('#5a6988', x0, by0 + 8, x1 - x0, 2); R('#f4f4f4', x0, by0 + 10, x1 - x0, H); R('#dfe9f5', x0, by0 + 10, x1 - x0, 3); R(kd, x0, by0 + 24, x1 - x0, 6); R('#c0cbdc', x0, by0 + 30, x1 - x0, 1);
    /* взгляд сидящего вниз: бёдра в тёмных трусах идут от нижнего края кадра к коленям, над коленями видны гетры в цвет клуба; краги лежат на бёдрах пальцами от себя, манжеты ближе к себе */
    var ky = 396 + dy, kn = function (x) { R(OUT, x - 30, ky - 14, 60, 16); R(kj, x - 28, ky - 12, 56, 12); R('#ffffff', x - 28, ky - 7, 56, 3); R(kd, x - 28, ky - 12, 5, 12); R(OUT, x - 36, ky - 2, 72, 90); R('#262b44', x - 34, ky, 68, 88); R('#3a4466', x - 34, ky, 68, 6); R('#3a4466', x - 34, ky, 4, 88); R('#1f2238', x + 24, ky + 6, 10, 82); };
    kn(82); kn(168);
    var gl = function (x, m) { var gy = ky + 14; R(OUT, x - 22, gy - 2, 44, 40); R('#262b44', x - 20, gy, 40, 36); R('#3a4466', x - 20, gy, 40, 4); for (i = 1; i < 4; i++) R(OUT, x - 20 + i * 10, gy, 1, 16); R('#181425', x - 20, gy + 17, 40, 2); R(OUT, x + (m ? -30 : 20), gy + 12, 10, 20); R('#262b44', x + (m ? -28 : 20), gy + 14, 8, 16);
      R(OUT, x - 24, gy + 36, 48, 24); R('#ffffff', x - 22, gy + 38, 44, 7); R(kj, x - 22, gy + 45, 44, 15); R(kd, x - 22, gy + 45, 6, 15); };
    gl(82, false); gl(168, true);
    for (i = 0; i < 46; i++) R('#b86f50', 4 - EX + i * 0.9, H + dy - 4 - i * 4.4, 6, 5); R('#f4f4f4', 4 - EX + 37, H + dy - 4 - 46 * 4.4, 8, 22); R(OUT, 4 - EX + 37, H + dy - 4 - 46 * 4.4 - 2, 8, 2);
    // тренер рядом: его рисунок из игры (тот же, что в репликах со скамейки), плечи и облачко с той строкой, которую игра показывает на этой карточке
    cx.textAlign = 'center'; cx.font = 14 + F; var tl = tr(pt[0]), tw = Math.round(cx.measureText(tl).width) + 16; R('rgba(24,20,37,.8)', W / 2 - tw / 2, 12, tw, 24); cx.fillStyle = '#fee761'; cx.fillText(tl, W / 2, 17);
    var fimg = art ? img('fc_' + art + '_norm_' + (talk ? 'o' : 'c') + '.png') : null, fx = W + EX - 104, fy = 232 + dy, bb = null, up = !!(DVW3.bn && DVW3.bn.up);
    if (fimg) { var fw = 96, fh = Math.round(fimg.height * 96 / fimg.width), jc = who === 'ШЕФ' ? ['#262b44', '#181425', '#c0cbdc'] : ['#3a4466', '#262b44', '#e43b44'];
      R(OUT, fx - 14, fy + fh - 8, 126, 86); R(jc[0], fx - 12, fy + fh - 6, 122, 84); R(jc[1], fx - 12, fy + fh + 30, 122, 48); R(jc[2], fx + 44, fy + fh - 6, 8, 84); R(OUT, fx + 30, fy + fh - 12, 36, 10); R('#e8b796', fx + 32, fy + fh - 12, 32, 8);
      cx.imageSmoothingEnabled = false; cx.drawImage(fimg, fx, fy, fw, fh); bb = [fx, fy]; }
    if (body) { cx.font = 10 + F; cx.textAlign = 'left'; var mw = W + 2 * EX - 34, ls = uiLines(body, mw), lh = 15; if (ls.length > 6) { cx.font = 8 + F; ls = uiLines(body, mw); lh = 13; } var w = 0; ls.forEach(function (l) { w = Math.max(w, cx.measureText(l).width); }); w = Math.min(mw, Math.ceil(w)) + 18;
      var bh = 20 + ls.length * lh, bx = Math.round(Math.max(x0 + 6, Math.min(x1 - 6 - w, bb ? fx + 60 - w : W / 2 - w / 2))), by = Math.max(48, (bb ? 232 : 250) - bh - 12), a = up ? 1 : Math.min(1, e * 1.2);   /* камера уже поднимается, а строка стоит до конца карточки: времени на чтение столько же, сколько у игры */
      cx.globalAlpha = a; R(OUT, bx - 2, by - 2, w + 4, bh + 4); R('#ffffff', bx, by, w, bh); if (bb) { R(OUT, fx + 34, by + bh, 12, 8); R('#ffffff', fx + 36, by + bh - 2, 8, 8); }
      cx.fillStyle = '#e43b44'; cx.font = 8 + F; cx.fillText(tr(art ? who : pt[0]), bx + 9, by + 5); cx.font = (lh === 13 ? 8 : 10) + F; cx.fillStyle = OUT; ls.forEach(function (l, n) { cx.fillText(l, bx + 9, by + 17 + n * lh, w - 14); }); cx.globalAlpha = 1; }
    cx.textAlign = 'left'; cx.restore();
  }
  /* ----- вспышки памяти: кадры из сюжета, уже нарисованные в игре. Тёплые: дом Деда, двор с коробкой, Дед улыбается. Тревожные: лист просмотра со словами «Не дорастёт», автобус в Ледогорск, строгий Дед.
     Поводы: голова закипела на прицеле; прицел после промаха; решающий буллит. Не чаще раза в 24 секунды, только когда камера в голове героя ----- */
  var DVMEMW = ['home', 'yard', 'ded'], DVMEMH = ['list', 'bus', 'stern'];
  function dvMemPic(id) {
    var key = id === 'list' ? id + '|' + tr('НЕ ДОРАСТЁТ') : id, c0 = DVW3.memC[key]; if (c0) return c0; var c = document.createElement('canvas'), q, a, b, f; c.width = 252; c.height = 168; q = c.getContext('2d'); q.imageSmoothingEnabled = false;   // вдвое крупнее, чем на экране: слой уменьшает ровно в два раза
    try {
      if (id === 'home' || id === 'ded') { a = img('bg_home_ded.png'); if (!a) return null; if (id === 'home') { q.drawImage(a, 34, 154, 252, 168, 0, 0, 252, 168); b = img('ch_grandfather_sit.png'); if (b) q.drawImage(b, 106, 66, 60, 126); }
        else { q.drawImage(a, 124, 152, 126, 84, 0, 0, 252, 168); f = img('fc_grandfather_joy_c.png'); if (!f) return null; q.drawImage(f, 46, 18, 160, Math.round(f.height * 4)); } }
      else if (id === 'yard') { a = img('yard_back.png'); if (!a) return null; q.fillStyle = '#262b44'; q.fillRect(0, 0, 252, 168); q.drawImage(a, 26, 200, 252, 168, 0, 0, 252, 168); }
      else if (id === 'bus') { a = img('bg_bus.png'); if (!a) return null; q.drawImage(a, 34, 254, 252, 168, 0, 0, 252, 168); }
      else if (id === 'stern') { a = img('bg_night.png'); q.fillStyle = '#1c1a2e'; q.fillRect(0, 0, 252, 168); if (a) q.drawImage(a, 34, 154, 252, 168, 0, 0, 252, 168); q.fillStyle = 'rgba(14,12,24,.45)'; q.fillRect(0, 0, 252, 168); f = img('fc_grandfather_stern_c.png'); if (!f) return null; q.drawImage(f, 46, 18, 160, Math.round(f.height * 4)); }
      else if (id === 'list') { if (typeof proPaint !== 'function') return null; var t = document.createElement('canvas'), tq, r0 = Math.random; t.width = 320; t.height = 280; tq = t.getContext('2d'); Math.random = dvRnd; try { proPaint(tq, 1, 1, 2.2, 0.88); } finally { Math.random = r0; } q.drawImage(t, 34, 44, 252, 168, 0, 0, 252, 168);
        var sw = tr('НЕ ДОРАСТЁТ'), fs = 16; q.save(); q.translate(126, 134); q.rotate(-0.1); q.font = fs + 'px "Press Start 2P", monospace'; if (q.measureText(sw).width > 190) { fs = 12; q.font = fs + 'px "Press Start 2P", monospace'; } q.fillStyle = '#f4f4f4'; q.fillRect(-104, -22, 208, 44); q.strokeStyle = '#e43b44'; q.lineWidth = 6; q.strokeRect(-102, -20, 204, 40); q.fillStyle = '#e43b44'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(sw, 0, 1); q.restore(); }   // печать листа просмотра крупно: те же слова, что в прологе, иначе на маленьком кадре их не прочесть
      else return null;
    } catch (e) { return null; }
    DVW3.memC[key] = c; return c;
  }
  function dvMemNow(g, want) {
    var R = DVW3, now = performance.now(), m = R.mem, deep = !!want && DVDEEP, trig = '';
    var say = typeof u3BarkOn === 'function' && u3BarkOn(g) && !g.so;   // на этом месте стоит реплика тренера: вспышка ждёт, а если уже идёт, сразу гаснет
    if (R.heatWas < 0.66 && g.heat >= 0.66 && deep) R.hotP = true; if (!deep || g.heat < 0.6) R.hotP = false;
    if (S.dvMem !== false && deep && !M.blind && !g.calm && !g.night && now >= R.memAt && !m && !say && g.lesson >= 9) {
      if (R.hotP) { trig = 'hot'; R.hotP = false; } else if (!R.deepWas && g.so && (g.so.n || 0) >= 2) trig = 'so'; else if (!R.deepWas && (g.missRow || 0) >= 1 && !g.so) trig = 'miss'; }
    R.heatWas = g.heat || 0; R.deepWas = deep;
    if (trig) { var warm = trig !== 'hot' && (g.heat || 0) < 0.45, L = warm ? DVMEMW : DVMEMH, id = L[R.memN % L.length], c = dvMemPic(id); if (c) { R.memN++; R.memAt = now + DVMEMGAP; m = R.mem = { c: c, warm: warm, id: id + ':' + R.memN, t0: now + (trig === 'hot' ? 0 : 220), why: trig }; } }
    if (!m) return null; var u = (now - m.t0) / 1000; if (say && u < 0.32) { m.t0 = now - 320; u = 0.32; } if (u >= 0.56 || !DVDEEP) { R.mem = null; return null; } if (u < 0) return null;
    return { c: m.c, warm: m.warm, id: m.id, k: u < 0.08 ? u / 0.08 : u < 0.32 ? 1 : 1 - (u - 0.32) / 0.24 };
  }
  /* ----- урок выдоха в нырке: в первом матче подсказка игры (тот же текст, те же шаги) встаёт над воротами и не закрывает их; кольцо выдоха у метки рисует слой ----- */
  function dvW3Deep(g) { var on = DVDEEP && !!g && g.lesson < 9, R = DVW3; if (on === R.cls) return; R.cls = on; dvCss(); try { var w = document.getElementById('wrap'); if (w) w.classList.toggle('dvles', on); } catch (e) {} }

  /* ================= экраны после матча (необязательные): кнопки на экране итога ================= */
  function dvResult(g, r, m) {
    DVW3.res = null; DVW3.resAt = performance.now(); if (!g || !g.dvw || S.dive === false || !dvGlOk() || g.night) return '';
    var R = DVW3, sn = R.snap && R.snap.ref === g.best ? R.snap : R.pend && R.pend.ref === g.best && R.pend.fr.length > R.pend.n0 + 8 ? R.pend : null, who = typeof uiCoachName === 'function' ? uiCoachName() : 'ДЕД';
    R.res = { st: g.dvw, crit: g.crit || { n: 0, off: 0 }, hl: (g.hl || []).slice(), ev: (g.ev || []).slice(), r: { you: r.you, riv: r.riv, shots: r.shots, goals: r.goals, hot: r.hot }, snap: g.best && sn ? sn : null, best: g.best || null, who: DVANS[who] || who === 'БАТЯ' ? who : 'ДЕД', kit: (g.kit && g.kit.me) || null, num: S.num || '9' };
    dvCss();
    return '<section class="panel" id="dvres"><h2 class="h2">МАТЧ ИЗ ГОЛОВЫ ИГРОКА</h2><button class="opt" type="button" data-act="dvhead"><b>ЧТО БЫЛО В ГОЛОВЕ ▶</b></button>' +
      (R.res.snap ? '<button class="opt" type="button" data-act="dvrep"><b>ПОВТОР ГОЛА ОТ ПЕРВОГО ЛИЦА ▶</b></button>' : '') + '<p class="note">Только посмотреть: очков, звёзд и наград за это нет.</p></section>';
  }
  function dvOvClose() { var o = document.getElementById('dvov'); dvRepStop(true); if (o && o.parentNode) o.parentNode.removeChild(o); }
  function dvOv(html) { dvOvClose(); dvCss(); var o = document.createElement('div'); o.className = 'dvov'; o.id = 'dvov'; o.innerHTML = '<div class="dvov__in">' + html + '</div>'; app.appendChild(o); return o; }
  // одна строка-вывод обычными словами
  function dvHeadLine(D) { var st = D.st, c = D.crit, boil = st.hmax >= 0.66 || D.r.hot >= 3, n = c.n || 0, off = c.off || 0;
    if (!boil && !n) return 'Голова весь матч была холодной. Так и держи.';
    if (st.ex >= 3 && off >= Math.max(1, Math.ceil(n * 0.6))) return 'Голова закипала, а ты остужал её выдохом. Это и есть работа.';
    if (st.ex >= 1 && boil) return 'Голова кипела, но выдох ты находил. Находи его раньше.';
    if (boil) return 'Голова кипела, а выдохов не было. В следующий раз: палец держи и дыши.';
    return 'Голова грелась, но до кипения ты её не довёл.'; }
  function dvHeadOpen() {
    var D = DVW3.res; if (!D) return; var c = D.crit, w = c.w || {}, top = Object.keys(w).map(Number).filter(function (i) { return DVCRIT[i]; }).sort(function (a, b) { return w[b] - w[a] || a - b; }).slice(0, 3), who = D.who, ans = DVANS[who] || DVANS['ДЕД'], h, rows = '';
    top.forEach(function (i) { rows += '<div class="dvrow"><canvas data-dv="crit" width="20" height="28"></canvas><div class="dvsay dvsay--c"><b>В БЛОКНОТЕ КРИТИКА</b>' + esc(DVCRIT[i]) + (w[i] > 1 ? ' <span>×' + w[i] + '</span>' : '') + '</div></div>' +
      '<div class="dvrow"><div class="dvsay"><b>' + esc(who) + '</b>' + esc(ans[i]) + '</div><canvas data-dv="coach" width="40" height="36"></canvas></div>'; });
    if (!top.length) rows = '<div class="dvrow"><canvas data-dv="crit" width="20" height="28"></canvas><div class="dvsay dvsay--c"><b>В БЛОКНОТЕ КРИТИКА</b>Пусто.</div></div><div class="dvrow"><div class="dvsay"><b>' + esc(who) + '</b>Сегодня ему нечего было писать. Голова работала.</div><canvas data-dv="coach" width="40" height="36"></canvas></div>';
    h = '<span class="tag">ЧТО БЫЛО В ГОЛОВЕ</span><section class="panel"><h2 class="h2">ГОЛОВА ПО ХОДУ МАТЧА</h2><canvas class="dvpic" id="dvgraph" width="320" height="118"></canvas>' +
      '<p class="note">Линия: голова по ходу матча. Кружок: полный выдох. Чёрточка внизу: бросок. Зелёный флажок: твой гол. Красный флажок: гол соперника.</p>' +
      '<div class="stats"><span>Полных выдохов</span><b>' + D.st.ex + '</b><span>Бросков и голов</span><b>' + D.r.shots + ' / ' + D.r.goals + '</b><span>Критик лез в голову</span><b>' + (c.n || 0) + '</b><span>Критик отправлен на трибуну</span><b>' + (c.off || 0) + '</b></div></section>' +
      '<p class="line" id="dvline">' + dvHeadLine(D) + '</p>' +
      '<section class="panel panel--hot"><h2 class="h2">РАЗБОР С КРИТИКОМ</h2>' + rows + '</section>' +
      '<button class="btn" type="button" data-act="dvclose">НАЗАД К ИТОГУ</button>';
    var o = dvOv(h); o.setAttribute('data-k', 'head'); dvGraph(document.getElementById('dvgraph'), D);
    [].forEach.call(o.querySelectorAll('canvas[data-dv]'), function (cv2, n) { var q = cv2.getContext('2d'), kd = cv2.getAttribute('data-dv'); q.imageSmoothingEnabled = false;
      if (kd === 'crit') { var p = DV3.pic('critic', top.length && (n >> 1) % 2 ? 2 : 0); if (p) q.drawImage(p, 6, 12, 20, 28, 0, 0, 20, 28); else { q.fillStyle = '#3a4466'; q.fillRect(3, 11, 14, 16); q.fillStyle = '#e8b796'; q.fillRect(5, 3, 10, 8); q.fillStyle = '#262b44'; q.fillRect(4, 1, 12, 3); q.fillStyle = '#f4f4f4'; q.fillRect(7, 16, 7, 6); } }   /* кадры «сидит» и «пишет»: лицо открыто или опущено к блокноту, рук у лица нет */
      else { var f = img('fc_' + (dvCoachArt(who) || 'grandfather') + '_norm_c.png'); if (f) q.drawImage(f, 0, Math.max(0, 36 - f.height)); } });
  }
  // линия головы по времени: три полосы (холодная, тёплая, кипит), на линии выдохи, внизу броски, флажки голов
  function dvGraph(cv2, D) {
    if (!cv2) return; var c = cv2.getContext('2d'), hl = D.hl, n = Math.max(2, hl.length), X0 = 8, X1 = 312, Y0 = 8, Y1 = 90, xx = function (i) { return X0 + (X1 - X0) * Math.min(1, i / (n - 1)); }, yy = function (h) { return Y1 - (Y1 - Y0) * Math.max(0, Math.min(1, h)); }, i, F = '8px "Press Start 2P", monospace';
    function B(col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
    c.imageSmoothingEnabled = false; B('#181425', 0, 0, 320, 118); B('#262b44', X0, Y0, X1 - X0, Y1 - Y0); B('rgba(228,59,68,.22)', X0, Y0, X1 - X0, yy(0.66) - Y0); B('rgba(254,174,52,.16)', X0, yy(0.66), X1 - X0, yy(0.33) - yy(0.66)); B('rgba(99,199,77,.14)', X0, yy(0.33), X1 - X0, Y1 - yy(0.33));
    c.font = F; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = '#ff8a90'; c.fillText(tr('КИПИТ'), X0 + 3, Y0 + 3); c.fillStyle = '#feae34'; c.fillText(tr('ТЁПЛАЯ'), X0 + 3, yy(0.66) + 3); c.fillStyle = '#63c74d'; c.fillText(tr('ХОЛОДНАЯ'), X0 + 3, Y1 - 11);
    (D.st.seg || []).forEach(function (q, k) { var x = xx(q); for (i = Y0; i < Y1; i += 6) B('#5a6988', x, i, 1, 3); });
    for (i = 0; i < hl.length; i++) { var h = hl[i], x = xx(i), x2 = xx(i + 1), y = yy(h), col = h >= 0.66 ? '#e43b44' : h >= 0.33 ? '#feae34' : '#63c74d'; B(col, x, y - 1, Math.max(1, x2 - x), 3); if (i) { var yp = yy(hl[i - 1]); B(col, x, Math.min(y, yp) - 1, 1, Math.abs(y - yp) + 3); } }
    (D.st.sh || []).forEach(function (q) { B('#c0cbdc', xx(q), Y1 + 4, 1, 7); });
    (D.ev || []).forEach(function (e) { if (e[1] !== 'g' && e[1] !== 'r') return; var x = Math.round(xx(e[0])), g1 = e[1] === 'g', y = g1 ? Y1 + 3 : Y1 + 14, col = g1 ? '#63c74d' : '#e43b44'; B(col, x, Y0, 1, Y1 - Y0); B('#181425', x - 1, y - 1, 9, 9); B(col, x, y, 1, 8); B(col, x + 1, y, 6, 5); });
    (D.st.exAt || []).forEach(function (q) { var x = Math.round(xx(q)), y = Math.round(yy(hl[Math.min(hl.length - 1, q)] || 0)); B('#181425', x - 4, y - 4, 9, 9); B('#2ce8f5', x - 3, y - 3, 7, 7); B('#181425', x - 1, y - 1, 3, 3); });
    B('#5a6988', X0, Y1, X1 - X0, 1);
  }

  /* ----- повтор лучшего гола от первого лица: записанные кадры по одному отдаются тому же слою, что рисует нырок в матче ----- */
  function dvVidType() { try { if (typeof MediaRecorder !== 'function' || !HTMLCanvasElement.prototype.captureStream) return ''; var L = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'], i; for (i = 0; i < L.length; i++) if (MediaRecorder.isTypeSupported(L[i])) return L[i]; } catch (e) {} return ''; }
  function dvRepBtns(done, rec) { var D = DVW3.res, P = DVW3.rep, h = '';
    if (rec) return '<p class="note" id="dvrecmsg">Идёт запись ролика. Подожди до конца повтора.</p>';
    if (done) { h += '<button class="opt" type="button" data-act="dvrepagain"><b>ЕЩЁ РАЗ ▶</b></button><button class="opt" type="button" data-act="dvcard"><b>КАРТОЧКА ГОЛА ОТ ПЕРВОГО ЛИЦА ▶</b></button>';
      if (P && P.blob) h += '<button class="opt" type="button" data-act="dvvidsave"><b>СОХРАНИТЬ РОЛИК ▶</b></button><p class="note" id="dvvidmsg">Ролик готов. Он сохранится на это устройство и никуда не отправляется.</p>';
      else if (dvVidType()) h += '<button class="opt" type="button" data-act="dvvid"><b>ЗАПИСАТЬ РОЛИК ПОВТОРА ▶</b></button>'; }
    return h + '<button class="btn" type="button" data-act="dvclose">НАЗАД К ИТОГУ</button>'; }
  function dvRepOpen(rec) {
    var D = DVW3.res, sn = D && D.snap; if (!sn || !sn.fr.length) return; var f0 = sn.fr[0], cw = f0.W + 2 * f0.EX, chh = f0.H, blob = DVW3.rep && DVW3.rep.blob, btype = DVW3.rep && DVW3.rep.btype, card = DVW3.rep && DVW3.rep.card;
    var o = dvOv('<span class="tag">ПОВТОР ГОЛА · ОТ ПЕРВОГО ЛИЦА</span><div class="dvrepw" id="dvrepw" style="width:min(100%,' + (62 * cw / chh).toFixed(1) + 'vh)"><canvas id="dvrep" width="' + cw + '" height="' + chh + '"></canvas></div><div id="dvrepbtn" style="display:flex;flex-direction:column;gap:8px">' + dvRepBtns(false, rec) + '</div><div id="dvcardbox"></div>');
    o.setAttribute('data-k', 'rep'); try { DV3.stop(); } catch (e) {}
    var cum = [0], i; for (i = 1; i < sn.fr.length; i++) cum.push(cum[i - 1] + sn.fr[i].dt);
    var P = DVW3.rep = { sn: sn, cum: cum, i: -1, t0: 0, raf: 0, done: false, cv: document.getElementById('dvrep'), crit: { n: 0, off: 0 }, rec: null, blob: rec ? null : blob, btype: btype, card: card || null, first: true, err: '' };
    if (rec) dvRecStart(P, cw, chh);
    P.raf = requestAnimationFrame(dvRepTick);
  }
  function dvRecStart(P, cw, chh) { try { var mt = dvVidType(); if (!mt) return; var vc = document.createElement('canvas'); vc.width = cw * 2; vc.height = chh * 2; var vx = vc.getContext('2d'); vx.imageSmoothingEnabled = false; vx.fillStyle = '#0b0a14'; vx.fillRect(0, 0, vc.width, vc.height);
      var st = vc.captureStream(30), mr = new MediaRecorder(st, { mimeType: mt, videoBitsPerSecond: 3000000 }), ch = []; mr.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
      mr.onstop = function () { try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} if (DVW3.rep !== P) return; P.rec = null; if (ch.length) { P.blob = new Blob(ch, { type: mt.split(';')[0] }); P.btype = mt; } var b = document.getElementById('dvrepbtn'); if (b) b.innerHTML = dvRepBtns(true, false); };
      mr.start(); P.rec = { mr: mr, vc: vc, vx: vx }; } catch (e) { P.rec = null; } }
  function dvRepStop(all) { var P = DVW3.rep; if (!P) return; cancelAnimationFrame(P.raf); P.raf = 0; if (P.rec) { var mr = P.rec.mr; if (all) { mr.onstop = null; P.rec = null; } try { if (mr.state !== 'inactive') mr.stop(); } catch (e) {} } if (all) { try { DV3.stop(); } catch (e) {} P.cv = null; } }
  function dvRepTick(now) {
    var P = DVW3.rep, cv2 = document.getElementById('dvrep'); if (!P || !cv2 || cv2 !== P.cv) { dvRepStop(true); return; }
    if (!P.t0) P.t0 = now; var el = (now - P.t0) / 1000, sn = P.sn, n = sn.fr.length, i = Math.max(0, P.i); while (i < n - 1 && P.cum[i + 1] <= el) i++;
    var f = sn.fr[i], goal = i >= sn.n0, v = {}, k, hc = null; for (k in f) v[k] = f[k];
    f.g.crit = P.crit; v.cv = cv2; v.ground = function (c2) { if (DVW3.gc) try { c2.drawImage(DVW3.gc, 0, 0); } catch (e) {} }; v.crowd = function () {}; v.rep = { first: P.first, goal: goal }; v.want = !goal && f.g.puck.s !== 'fly'; v.ok = true; v.hard = false; v.warm = false; v.tapN = 0; v.critT = []; v.mem = null;   /* мыслей критика и вспышек в повторе нет: показано только то, что записано */
    try { hc = DV3.frame(v); } catch (e) { P.err = String(e && e.stack || e); hc = null; }
    P.first = false; P.i = i;
    if (!hc) { dvRepStop(false); try { DV3.stop(); } catch (e) {} P.done = true; var b0 = document.getElementById('dvrepbtn'); if (b0) b0.innerHTML = '<p class="note">Повтор на этом устройстве не показать.</p>' + dvRepBtns(false, false); return; }
    // подпись поверх кадра
    var RW2 = cv2.width, F = 'px "Press Start 2P", monospace', last = i >= n - 1; hc.save(); hc.setTransform(1, 0, 0, 1, 0, 0); hc.globalAlpha = 1; hc.textBaseline = 'top'; hc.textAlign = 'left'; hc.font = 8 + F; var rt = tr('ПОВТОР'), rw = Math.round(hc.measureText(rt).width) + 10;
    hc.fillStyle = OUT; hc.fillRect(6, 6, rw, 14); hc.fillStyle = Math.floor(el * 2) % 2 || last ? '#fee761' : '#e43b44'; hc.fillText(rt, 11, 9);
    if (goal) { var lb = tr(sn.ref.label || 'ГОЛ'), ga = Math.min(1, (el - P.cum[sn.n0]) / 0.25); hc.globalAlpha = Math.max(0, ga); hc.textAlign = 'center'; hc.font = 14 + F; if (hc.measureText(lb).width > RW2 - 12) hc.font = 10 + F; var gy = Math.round(Math.max(150, Math.min(250, (DV3.goalBot() || 150) + 12))); hc.fillStyle = OUT; hc.fillText(lb, Math.round(RW2 / 2) + 2, gy + 2); hc.fillStyle = sn.ref.top ? '#2ce8f5' : '#63c74d'; hc.fillText(lb, Math.round(RW2 / 2), gy); }
    hc.restore();
    var pk = DV3.peek();
    if (!P.card && i >= Math.min(n - 1, sn.n0 + 10) && pk.glc) { try { var cc = document.createElement('canvas'), cq, ny = DV3.netPt(), y0 = Math.round(Math.max(0, Math.min(f.H - 250, (ny ? ny[1] : 170) - 104))), x0 = Math.round((RW2 - 320) / 2); cc.width = 320; cc.height = 250; cq = cc.getContext('2d'); cq.imageSmoothingEnabled = false; cq.drawImage(pk.glc, x0, y0, 320, 250, 0, 0, 320, 250); cq.drawImage(pk.hud, x0, y0, 320, 250, 0, 0, 320, 250); P.card = cc; } catch (e) {} }
    if (P.rec) { try { P.rec.vx.drawImage(pk.glc, 0, 0, P.rec.vc.width, P.rec.vc.height); P.rec.vx.drawImage(pk.hud, 0, 0, P.rec.vc.width, P.rec.vc.height); } catch (e) {} }
    if (!last) { P.raf = requestAnimationFrame(dvRepTick); return; }
    if (!P.endT) P.endT = now; if (now - P.endT < 450) { P.raf = requestAnimationFrame(dvRepTick); return; }   // последний кадр стоит ещё полсекунды
    P.done = true; P.endT = 0; if (P.rec) { dvRepStop(false); return; } var b = document.getElementById('dvrepbtn'); if (b) b.innerHTML = dvRepBtns(true, false);
  }
  function dvHeadWord(sn) { return sn.breath ? 'ГОЛ ПОСЛЕ ВЫДОХА' : sn.heat >= 0.66 ? 'ГОЛОВА КИПЕЛА' : sn.heat >= 0.33 ? 'ГОЛОВА ТЁПЛАЯ' : 'ГОЛОВА ХОЛОДНАЯ'; }
  function dvCard() { var P = DVW3.rep, D = DVW3.res, bx = document.getElementById('dvcardbox'); if (!P || !D || !bx || !P.card) return; var B0 = P.sn.ref, sn = P.sn;
    bx.innerHTML = imgBox(pixCard('ГОЛ МАТЧА', [B0.per + ' ПЕРИОД · СЧЁТ ' + B0.score, (sn.so ? '' : tr('ДО СИРЕНЫ') + ' 0:' + ('0' + sn.left).slice(-2) + ' · ') + tr(dvHeadWord(sn))], '№ ' + D.num, nickNow().toUpperCase() + ' · ' + B0.label, P.card), 'Карточка гола', 'gol-ot-pervogo-lica'); try { bx.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
  function dvVidSave(el) { var P = DVW3.rep, msg = document.getElementById('dvvidmsg'); if (!P || !P.blob) return; var name = 'gol-ot-pervogo-lica.' + (/mp4/.test(P.btype) ? 'mp4' : 'webm'); function tell(t) { if (msg) msg.textContent = t; }
    function plain() { try { var l = document.createElement('a'); l.href = URL.createObjectURL(P.blob); l.setAttribute('down' + 'load', name); document.body.appendChild(l); l.click(); l.remove(); tell('Готово. Ролик сохранён на это устройство.'); } catch (e) { tell('Ролик не сохранился.'); } }
    if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { if (!d) return plain(); d.save({ filename: name, data: P.blob }).then(function () { tell('Готово. Ролик сохранён на это устройство.'); }, function () { tell('Ролик не сохранился.'); }); }, plain); else plain(); }
  function dvAct(a, el) {
    /* палец, который ещё был на экране в конце матча, попадал на новую кнопку итога, и поверх итога сам открывался экран (так зависала проверка на телефоне). Первые полсекунды после появления итога эти две кнопки нажатие не принимают */
    if ((a === 'dvhead' || a === 'dvrep') && performance.now() - (DVW3.resAt || 0) < 500) return true;
    if (a === 'dvhead') { dvHeadOpen(); return true; }
    if (a === 'dvrep' || a === 'dvrepagain') { dvRepOpen(false); return true; }
    if (a === 'dvvid') { dvRepOpen(true); return true; }
    if (a === 'dvvidsave') { dvVidSave(el); return true; }
    if (a === 'dvcard') { dvCard(); return true; }
    if (a === 'dvclose') { dvOvClose(); return true; }
    if (a === 'dv6gear') { dv6Open('gear'); return true; }   // волна 5: экран «Клюшка и краги»
    return false;
  }
  if (typeof window !== 'undefined' && window.__dive) { window.__dive.w3 = function () { var R = DVW3, o = DV3.w3(), P = R.rep; o.ring = R.ring.length; o.snap = R.snap ? { n: R.snap.fr.length, n0: R.snap.n0, heat: R.snap.heat, breath: R.snap.breath, left: R.snap.left } : null; o.pend = !!R.pend; o.memWhy = R.mem ? R.mem.why : ''; o.memNext = Math.max(0, R.memAt - performance.now()); o.memId = R.mem ? R.mem.id : ''; o.memTot = R.memN; o.bn = !!R.bn; o.les = !!R.cls; o.res = R.res ? { ex: R.res.st.ex, sh: R.res.st.sh.length, seg: R.res.st.seg.length, hl: R.res.hl.length, crit: [R.res.crit.n || 0, R.res.crit.off || 0], w: R.res.crit.w || {}, snap: !!R.res.snap, who: R.res.who } : null;
      o.repS = P ? { i: P.i, n: P.sn.fr.length, n0: P.sn.n0, done: P.done, rec: !!P.rec, blob: P.blob ? P.blob.size : 0, btype: P.btype || '', card: !!P.card, err: P.err } : null; o.st = G && G.dvw ? { ex: G.dvw.ex, sh: G.dvw.sh.length, seg: G.dvw.seg.length, hmax: G.dvw.hmax } : null; o.vid = dvVidType(); return o; };
    window.__dive.w3mem = function (id) { var c = dvMemPic(id); return c ? c.toDataURL() : ''; }; window.__dive.w3ans = DVANS; window.__dive.w3blob = function () { return DVW3.rep && DVW3.rep.blob; }; window.__dive.w3state = DVW3; window.__dive.w3m = function () { return M ? { id: M.id, sid: typeof SID === 'function' ? SID(M.id) : M.id, team: String(M.team || ''), rival: String(M.rival || ''), clock: !!(G && G.mg && G.mg.clock), gkT: G ? dvGkT(G) : '', coach: typeof uiCoachName === 'function' ? uiCoachName() : '', wh: typeof WH === 'function' ? WH() : 0, role: S.role } : null; }; }
