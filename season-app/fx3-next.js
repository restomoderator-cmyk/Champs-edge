  // ===== волна 3: настоящий выдох, «Внутренний лёд», «Теперь ты Дед», ночной каток =====
  var FEARS = ['ПОДВЕДУ КОМАНДУ', 'ВСЕ СМОТРЯТ НА МЕНЯ', 'ОШИБУСЬ В ВАЖНЫЙ МОМЕНТ', 'ТРЕНЕР ПОСАДИТ НА СКАМЕЙКУ', 'Я ХУЖЕ ДРУГИХ', 'РОДИТЕЛИ РАССТРОЯТСЯ'], MIC = null;
  // страх хранится отдельно от сохранения: он не уходит с телефона и не попадает в записи
  function fearGet() { try { var v = localStorage.getItem(KEY + ':fear'); return v == null ? null : +v; } catch (e) { return null; } }
  function fearSet(i) { try { localStorage.setItem(KEY + ':fear', String(i)); } catch (e) {} }
  function fearLines() { var i = fearGet(), t = (i != null && FEARS[i] ? FEARS[i] : 'НЕ СПРАВЛЮСЬ').split(' '), L = [], c = ''; t.forEach(function (w) { if (c && (c + ' ' + w).length > 11) { L.push(c); c = w; } else c = c ? c + ' ' + w : w; }); if (c) L.push(c); return L; }
  function fearPanel() { return '<section class="panel" id="fearbox"><p class="lead">Дед: «Чего ты боишься на льду? Скажи честно. Это останется между нами».</p>' + FEARS.map(function (f, i) { return '<button class="opt" type="button" data-act="fear" data-i="' + i + '"><b>' + f + '</b></button>'; }).join('') + '<button class="opt" type="button" data-act="fear" data-i="-1"><b>НЕ СКАЖУ</b></button><p class="note">Ответ хранится только в этом телефоне. Его не видит никто.</p></section>'; }

  // --- микрофон: длинный ровный выдох остужает голову. Звук не записывается, считается только громкость
  function micOpen(cb) {
    if (MIC && MIC.ok) return cb && cb(true);
    var md = navigator.mediaDevices; if (!md || !md.getUserMedia) return cb && cb(false);
    md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
      try { var AC = window.AudioContext || window.webkitAudioContext, a = new AC(), src = a.createMediaStreamSource(st), an = a.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = 0.5; src.connect(an);
        MIC = { ok: true, st: st, a: a, an: an, buf: new Uint8Array(an.frequencyBinCount), base: 0, on: 0, ex: false }; if (a.state === 'suspended') a.resume(); if (cb) cb(true);
      } catch (e) { if (cb) cb(false); }
    }, function () { if (cb) cb(false); });
  }
  function micClose() { if (MIC && MIC.st) { try { MIC.st.getTracks().forEach(function (t) { t.stop(); }); MIC.a.close(); } catch (e) {} } MIC = null; }
  function micUpd(dt) {
    if (!MIC || !MIC.ok) return false; MIC.an.getByteFrequencyData(MIC.buf); var s = 0, i; for (i = 2; i < 60; i++) s += MIC.buf[i]; var lv = s / 58, loud = lv > MIC.base + 16 && lv > 28;
    if (loud) { MIC.on += dt; if (MIC.on > 6) MIC.base = lv; } else { MIC.on = 0; MIC.base += (lv - MIC.base) * Math.min(1, dt * 1.5); }
    MIC.ex = loud && MIC.on >= 0.5; return MIC.ex;
  }
  function fx3Start(g) { if (SIM) return; if (S.mic === true) micOpen(function (ok) { if (!ok) { S.mic = false; save(); } }); }

  function fx3Pre(dt) {
    var g = G; if (!g || SIM) return;
    if (g.heat >= 0.66) g.hotSeen = true;
    var ex = S.mic === true && micUpd(dt); g.exh = ex ? Math.min(1, (g.exh || 0) + dt * 3) : Math.max(0, (g.exh || 0) - dt * 3);
    if (ex && !g.inner && !g.dedSc && g.pause <= 0 && !g.fight) { g.heat = Math.max(0, g.heat - 0.2 * dt); g.exhS = (g.exhS || 0) + dt; }
    if (g.night && !g.done && g.seg >= 2 && g.t >= g.segLen - 0.1 && g.puck.s !== 'fly' && g.pause <= 0) { g.done = true; g.pause = 1.6; g.pauseHold = false; g.pauseText = ['ФОНАРЬ МИГНУЛ', 'Пора домой.']; PL = PR = null; breathSound(false); }
    if (g.night && g.night.solo && g.mate) { g.mate.x = g.mate.x < 160 ? -EX - 70 : W + EX + 70; g.playNext = null; g.zoneNext = false; g.ch = null; if (g.defs.length) g.defs = []; } /* O4: один во дворе: ни партнёра, ни вбрасывания с ним, ни соперника */
    if (g.night) { g.shadow = false; g.zoneNext = false; g.bark = null; g.barkCd = 9; var ycap = g.night.rec ? 'ДВОР · НА РЕКОРД' : 'ДВОР · БЕЗ СЧЁТА'; if (typeof els !== 'undefined' && els && els.cap && els.cap.textContent !== ycap) els.cap.textContent = ycap; } /* T6, V150: во дворе нет реплик, вбрасываний в зоне и подписи «ПЕРИОД» */
    if (g.night) g.night.sn.forEach(function (f) { f[1] += f[2] * dt; f[0] += Math.sin(f[1] / 20 + f[3]) * 8 * dt; if (f[1] > H) { f[1] = -4; f[0] = -EX + Math.random() * (W + 2 * EX); } });
  }
  // --- «Стоп, дышим»: Дед останавливает матч и дышит вместе с игроком (решения владельца 7 декабря)
  // red: первые три раза за карьеру, когда голова стала красной: один выдох. stop: два поражения подряд с горячей головой: три выдоха перед матчем.
  // back: игра уходила с экрана. Матч стоял, по возвращении отсчёт 3, 2, 1.
  var AWAY = false;
  function calmStart(g, mode) { PL = PR = null; breathSound(false); g.breathing = false; g.calm = { mode: mode, t: 0, n: 0, need: mode === 'stop' ? 3 : 1, hold: 0, down: null, out: 0, fl: 0, cd: 3, again: mode === 'red' && (S.calmN || 0) >= 1 }; if (mode !== 'back') { g.msgT = 0; g.sub = ''; if (g.bark) g.bark.t = 0; } /* V139: со второго раза карточка короткая; под карточкой не остаётся надписей прошлого события */ if (mode !== 'back') { buzz([40, 30, 40]); log(M.id, 'calm_on', { m: mode }); } }
  function calmUpd(g, dt) {
    var C = g.calm; C.t += dt; if (C.fl > 0) C.fl -= dt;
    if (C.mode === 'back') { if (AWAY) { C.cd = 3; return; } var was = Math.ceil(C.cd); C.cd -= dt; if (C.cd > 0 && Math.ceil(C.cd) !== was) buzz(10); if (C.cd <= 0) { g.calm = null; g.grace = Math.max(g.grace || 0, 1); } return; }
    if (C.out > 0) { C.out -= dt; if (C.out <= 0) calmEnd(g, true); return; }
    if (C.t < 1.2) return;
    var held = C.down && performance.now() - C.down > 200, ex = !!(MIC && MIC.ex);
    if (held || ex) { C.hold += dt / 3; if (C.hold >= 1) { C.n++; C.hold = 0; C.fl = 0.6; buzz(15); SFX.full(); if (C.n >= C.need) C.out = 2.6; } }
    else C.hold = Math.max(0, C.hold - dt * 0.8);
    if (C.t > 60 && !(C.out > 0)) calmEnd(g, false);
  }
  function calmEnd(g, ok) { var C = g.calm; g.calm = null; if (ok) g.heat = C.mode === 'red' ? Math.min(g.heat, 0.3) : 0; if (C.mode === 'red') S.calmN = (S.calmN || 0) + 1; else S.hotL = 0; save(); g.grace = Math.max(g.grace || 0, 1.5); log(M.id, 'calm_off', { m: C.mode, ok: ok ? 1 : 0 }); }
  function calmDraw(g) {
    var C = g.calm, F = '8px "Press Start 2P", monospace';
    function T(t, y, c, big) { cx.font = big ? '10px "Press Start 2P", monospace' : F; cx.fillStyle = c; cx.fillText(tr(t), W / 2, y); }
    cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.globalAlpha = Math.min(C.mode === 'back' ? 0.9 : 0.97, 0.3 + C.t * 2); cx.fillStyle = '#04050a'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.globalAlpha = 1;
    if (C.mode === 'back') {
      if (AWAY) { T('ПАУЗА', 190, '#fee761', true); T('МАТЧ СТОИТ. КОСНИСЬ ЭКРАНА', 216, '#c0cbdc'); }
      else { T('МАТЧ СТОЯЛ, ПОКА ТЕБЯ НЕ БЫЛО', 170, '#c0cbdc'); cx.font = '40px "Press Start 2P", monospace'; cx.fillStyle = '#fee761'; cx.fillText(String(Math.max(1, Math.ceil(C.cd))), W / 2, 204); T('ПРОДОЛЖАЕМ', 268, '#ffffff'); }
      cx.restore(); return; }
    T(coachNm().toUpperCase() + ': СТОП', 96, '#fee761', true); /* V144: останавливает нынешний тренер */
    if (C.mode === 'red') { T('ГОЛОВА КРАСНАЯ.', 124, '#e43b44'); if (!C.again) T('С ТАКОЙ ГОЛОВОЙ ПРИЦЕЛ ГУЛЯЕТ.', 140, '#c0cbdc'); }
    else { T('ДВА ПОРАЖЕНИЯ ПОДРЯД,', 124, '#c0cbdc'); T('И ОБА С ГОРЯЧЕЙ ГОЛОВОЙ.', 140, '#e43b44'); T('СНАЧАЛА ДЫШИМ, ПОТОМ ИГРАЕМ.', 156, '#c0cbdc'); }
    var px = W / 2, py = 268, done = C.out > 0, k = done ? 1 : C.hold;
    if (C.t >= 1.2 && !done && C.again) T('ПРИЖМИ ПАЛЕЦ: ОДИН ДЛИННЫЙ ВЫДОХ', 192, '#8be9fd'); else
    if (C.t >= 1.2 && !done) { T('ПРИЖМИ ПАЛЕЦ И ДЕРЖИ.', 184, '#8be9fd'); T(C.need > 1 ? 'ТРИ ДЛИННЫХ ВЫДОХА ВМЕСТЕ СО МНОЙ' : 'ОДИН ДЛИННЫЙ ВЫДОХ ВМЕСТЕ СО МНОЙ', 200, '#8be9fd'); }
    cx.strokeStyle = '#3a4466'; cx.lineWidth = 4; cx.beginPath(); cx.arc(px, py, 40, 0, 6.3); cx.stroke();
    cx.fillStyle = done ? 'rgba(99,199,77,.35)' : 'rgba(44,232,245,' + (0.12 + 0.3 * k).toFixed(2) + ')'; cx.beginPath(); cx.arc(px, py, 10 + 28 * k, 0, 6.3); cx.fill();
    cx.strokeStyle = done ? '#63c74d' : '#2ce8f5'; cx.lineWidth = 4; cx.beginPath(); cx.arc(px, py, 40, -Math.PI / 2, -Math.PI / 2 + 6.283 * k); cx.stroke();
    if (done && C.again) T('ГОЛОВА ОСТЫЛА', 322, '#63c74d', true); else
    if (done) { T('ГОЛОВА ОСТЫЛА', 322, '#63c74d', true); T('В МАТЧЕ ТАК ЖЕ: ДЕРЖИ ПАЛЕЦ,', 346, '#c0cbdc'); T('ПОКА ФОКУС НЕ СТАНЕТ ПОЛНЫМ.', 362, '#c0cbdc'); T('ИЛИ ЖМИ КНОПКУ «ХАРАКТЕР».', 378, '#c0cbdc'); }
    else if (C.t >= 1.2) { T(C.need > 1 ? 'ВЫДОХ ' + Math.min(C.need, C.n + 1) + ' ИЗ ' + C.need : (C.down ? 'ВЫДЫХАЙ МЕДЛЕННО' : 'ПАЛЕЦ НА ЭКРАН'), 322, C.fl > 0 ? '#63c74d' : '#ffffff'); }
    cx.restore();
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () { AWAY = !!document.hidden; });
    window.addEventListener('pagehide', function () { AWAY = true; });
    if (!navigator.webdriver) { window.addEventListener('blur', function () { AWAY = true; }); window.addEventListener('focus', function () { AWAY = !!document.hidden; }); }
    window.__away = function (v) { AWAY = !!v; };
  }
  // true: обычная игра стоит, идёт особый момент
  function fx3Hold(dt) {
    var g = G; if (!g || SIM) return false;
    if (g.calm) { calmUpd(g, dt); return true; }
    if (AWAY) { if (!g.inner && !g.dedSc) calmStart(g, 'back'); return true; }
    if (g.inner) { innerUpd(g, dt); return true; }
    if (g.dedSc) { g.dedSc.t += dt; return true; }
    var sid = M.id, free = !g.so && !g.soPend && !g.fight && g.pause <= 0 && g.puck.s === 'ready' && !g.rew && !g.night && !g.play && g.lesson >= 9;
    // первый раз в матче 6 (обучение, начало второго периода), дальше в важных матчах, когда голова горит; в 14 и 20 в третьем периоде в любом случае
    if (free && !g.innerDone && INM[sid] && (g.heat >= 0.85 || (sid === 6 && !(S.inner && S.inner[6]) && g.seg >= 1 && g.t > 1.5) || ((sid === 14 || sid === 20) && g.seg === 2 && g.t > 1))) { innerStart(g); return true; }
    if (free && !g.dedDone && sid === 18 && g.seg === 1 && g.t > 3.6) { dedStart(g); return true; }
    if (!g.calmChk) { g.calmChk = 1; if ((S.hotL || 0) >= 2 && !g.daily && !M.flash) g.calmPend = 'stop'; /* круг 12: в матче 60 игра не останавливается, подсказывает Дед */ }
    if (g.heat < 0.6) g.redOn = false; else if (g.heat >= 0.66 && !g.redOn) { g.redOn = true; if ((S.calmN || 0) < 3 && sid >= 2 && !g.daily && !g.calmPend && !M.flash) g.calmPend = 'red'; }
    if (g.calmPend && free) { var cm = g.calmPend; g.calmPend = null; if (cm === 'stop' || g.heat >= 0.6) { calmStart(g, cm); return true; } }
    return false;
  }

  // --- «Внутренний лёд»: слова летят в игрока. Отбивать бесполезно. Выход: держать палец, дышать и бросить
  // Вход: матч гаснет, Дед говорит, что это. Дальше три выдоха с пальцем на экране: с каждым слова слабеют. Потом бросок.
  var INM = { 6: 1, 11: 1, 14: 1, 17: 1, 20: 1 };
  function innerWord(I) { I.w.push({ x: 60 + Math.random() * 200, y: -12, v: (34 + Math.random() * 26) * (1 - 0.22 * I.n), s: (0.8 + Math.random() * 0.5) * (1 - 0.15 * I.n) }); }
  function innerStart(g) {
    var first = !(S.tips && S.tips.inner1); S.tips = S.tips || {}; S.tips.inner1 = 1;
    PL = PR = null; breathSound(false); g.breathing = false;
    g.inner = { t: 0, sp: 0, w: [], taps: 0, hold: 0, n: 0, fl: 0, early: 0, down: null, msg: 0, out: 0, ok: false, L: fearLines(), first: first, in0: first ? 7.5 : 3.6, intro: first ? 7.5 : 3.6, sc: g.you + ':' + g.riv, hot: g.heat >= 0.5 };
    buzz([60, 40, 120]); SFX.bad(); log(M.id, 'inner_on', { first: first ? 1 : 0 });
  }
  function innerUpd(g, dt) {
    var I = g.inner, i; I.t += dt; if (I.msg > 0) I.msg -= dt; if (I.fl > 0) I.fl -= dt; if (I.early > 0) I.early -= dt;
    if (I.intro > 0) { I.intro -= dt; if (I.down && I.in0 - I.intro > 1.2) I.intro = Math.min(I.intro, 0.01); return; }
    if (I.out > 0) { I.out -= dt; if (I.out <= 0) innerEnd(g); return; }
    I.sp -= dt; if (I.sp <= 0 && I.n < 3) { I.sp = Math.max(0.45, 1.3 - 0.12 * I.taps) * (1 + 0.6 * I.n); innerWord(I); }
    var held = I.down && performance.now() - I.down > 260, ex = !!(MIC && MIC.ex);
    if (I.n < 3) {
      if (held || ex) { I.hold += dt / 2.8 * (held && ex ? 1.5 : 1); if (I.hold >= 1) { I.n++; I.hold = 0; I.fl = 0.6; buzz(15); SFX.full(); for (i = 0; i < I.w.length; i++) I.w[i].s *= 0.8; } }
      else I.hold = Math.max(0, I.hold - dt * 0.9);
    }
    for (i = I.w.length - 1; i >= 0; i--) { var w = I.w[i]; w.y += w.v * dt * (1 + w.y / 300) * (held || ex ? 0.55 : 1); if (w.y > H + 40) I.w.splice(i, 1); }
    if (I.t > 50) I.out = 1.2;
  }
  function innerEnd(g) {
    var I = g.inner, sid = M.id; g.inner = null; g.innerDone = true; g.heat = I.ok ? 0 : Math.min(g.heat, 0.5); g.breath = I.ok ? 1 : 0; if (I.ok) g.wasFull = true; PL = PR = null;
    g.innerRes = { taps: I.taps, sec: Math.round(I.t), ok: I.ok ? 1 : 0, n: I.n }; S.inner = S.inner || {}; S.inner[sid] = g.innerRes; log(M.id, 'inner_off', g.innerRes);
    g.pauseHold = false; g.pauseAge = 0;
    if (I.ok) { g.pause = 2.4; g.pauseText = ['ГОЛОС СТИХ', 'ГОЛОВА ХОЛОДНАЯ. ФОКУС ПОЛНЫЙ. МАТЧ ПРОДОЛЖАЕТСЯ']; crowdMood(M.noise ? -1 : 1); }
    else { g.pause = 2.4; g.pauseText = ['ГОЛОС НЕ УШЁЛ', 'ДЕД: В СЛЕДУЮЩИЙ РАЗ ДЕРЖИ ПАЛЕЦ И ДЫШИ']; }
  }
  function innerDraw(g) {
    var I = g.inner, px = 160, py = 368, i, k, F = '8px "Press Start 2P", monospace', a0 = I.intro > 0 ? Math.min(1, (I.in0 - I.intro) / 1.2) : 1;
    function T(t, y, c, big) { cx.font = big ? '10px "Press Start 2P", monospace' : F; cx.fillStyle = c; cx.fillText(tr(t), W / 2, y); }
    cx.save(); cx.textAlign = 'center'; cx.globalAlpha = a0; cx.fillStyle = '#04050a'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.globalAlpha = 1;
    if (I.intro > 0) {
      // вход: что случилось и что делать
      var e = I.in0 - I.intro; if (spr.me) { cx.globalAlpha = a0; skater(spr.me, px - 25, py - 27, 0, false, 0); cx.globalAlpha = 1; }
      if (e > 0.5) T(I.hot ? 'ГОЛОВА ЗАКИПЕЛА' : 'В ГОЛОВЕ ЗАШУМЕЛО', 120, '#e43b44', true);
      if (e > 1.3) { T('МАТЧ ЗАМЕР ПРИ СЧЁТЕ ' + I.sc, 146, '#c0cbdc'); T('ТРИБУН НЕ СЛЫШНО. СЛЫШНО ТОЛЬКО', 166, '#c0cbdc'); T('ГОЛОС В ГОЛОВЕ', 180, '#c0cbdc'); }
      if (I.first) { if (e > 3.2) { T('ДЕД: ЭТО ВНУТРЕННИЙ ЛЁД.', 216, '#fee761'); T('ОТБИТЬ ГОЛОС НЕЛЬЗЯ.', 230, '#fee761'); T('ЕГО МОЖНО ПЕРЕДЫШАТЬ.', 244, '#fee761'); }
        if (e > 5.2) { T('ПРИЖМИ ПАЛЕЦ И ДЕРЖИ.', 276, '#8be9fd'); T('ТРИ ВЫДОХА, ПОТОМ БРОСОК.', 290, '#8be9fd'); } }
      else if (e > 2.2) { T('ТЫ ЗНАЕШЬ, ЧТО ДЕЛАТЬ:', 216, '#8be9fd'); T('ПАЛЕЦ, ТРИ ВЫДОХА, БРОСОК', 230, '#8be9fd'); }
      cx.restore(); return;
    }
    var calm = (I.n + I.hold) / 3, br = I.n >= 3 ? 1 : I.hold < 0.45 ? I.hold / 0.45 : 1 - (I.hold - 0.45) / 0.55, held = !!I.down;
    var q = cx.createRadialGradient(px, py + 22, 6, px, py + 22, 70 + 70 * calm); q.addColorStop(0, 'rgba(160,190,230,' + (0.16 + 0.34 * calm).toFixed(2) + ')'); q.addColorStop(1, 'rgba(160,190,230,0)'); cx.fillStyle = q; cx.fillRect(px - 142, py - 120, 284, 284);
    // ворота проступают с каждым выдохом
    cx.globalAlpha = 0.08 + 0.92 * calm; R('#e43b44', 128, 64, 64, 3); R('#e43b44', 128, 64, 3, 24); R('#e43b44', 189, 64, 3, 24); cx.globalAlpha = 1;
    // кольцо дыхания вокруг игрока: растёт на вдохе, сжимается на выдохе
    if (I.n < 3 && (held || I.hold > 0)) { var rr = 30 + 22 * br; cx.strokeStyle = 'rgba(139,233,253,' + (0.35 + 0.4 * br).toFixed(2) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(px, py, rr, 0, 6.3); cx.stroke(); }
    if (spr.me) skater(spr.me, px - 25, py - 27, 0, false, 0);
    // слова рисуются один раз в запасной холст, дальше это одна картинка на слово
    if (!I.tc) { var tc = document.createElement('canvas'), tx = tc.getContext('2d'), tw = 0; tx.font = '16px "Press Start 2P", monospace'; for (k = 0; k < I.L.length; k++) tw = Math.max(tw, tx.measureText(tr(I.L[k])).width); tc.width = Math.ceil(tw) + 4; tc.height = I.L.length * 24 + 4; tx = tc.getContext('2d'); tx.font = '16px "Press Start 2P", monospace'; tx.textAlign = 'center'; tx.textBaseline = 'top'; tx.fillStyle = '#e43b44'; for (k = 0; k < I.L.length; k++) tx.fillText(tr(I.L[k]), tc.width / 2, 2 + k * 24); I.tc = tc; }
    cx.globalAlpha = Math.max(0.08, 1 - 0.3 * I.n - (held ? 0.25 * I.hold : 0)); cx.imageSmoothingEnabled = false;
    for (i = 0; i < I.w.length; i++) { var w = I.w[i], sz = Math.max(4, Math.round(8 * w.s * (1 + Math.max(0, w.y) / 240))), kk = sz / 16, dw = I.tc.width * kk; cx.drawImage(I.tc, Math.round(w.x + Math.sin(I.t * 3 + i) * 3 - dw / 2), Math.round(w.y - sz), Math.round(dw), Math.round(I.tc.height * kk)); }
    cx.globalAlpha = 1;
    // три выдоха: три ячейки над игроком
    for (k = 0; k < 3; k++) { var bx = 115 + k * 32; R('#262b44', bx, 300, 26, 8); if (k < I.n) R('#63c74d', bx, 300, 26, 8); else if (k === I.n) R('#8be9fd', bx, 300, Math.round(26 * I.hold), 8); }
    if (I.fl > 0) { cx.fillStyle = 'rgba(139,233,253,' + (0.25 * I.fl / 0.6).toFixed(2) + ')'; cx.fillRect(-EX, 0, W + 2 * EX, H); }
    var hint = '', hc = '#c0cbdc';
    if (I.out > 0) hint = '';
    else if (I.n >= 3) { hint = held ? 'ГОЛОС СТИХ. ОТПУСТИ: БРОСОК' : 'ПРИЖМИ И ОТПУСТИ: БРОСОК'; hc = '#63c74d'; }
    else if (I.msg > 0) { hint = 'ОТБИВАТЬ БЕСПОЛЕЗНО: ИХ СТАЛО БОЛЬШЕ'; hc = '#e43b44'; }
    else if (I.early > 0) { hint = 'РАНО ОТПУСТИЛ. ГОЛОС ВЕРНУЛСЯ'; hc = '#e43b44'; }
    else if (held) { hint = (I.hold < 0.45 ? 'ВДОХ' : 'ВЫДОХ') + ' · ' + (I.n + 1) + ' ИЗ 3'; hc = '#8be9fd'; }
    else hint = I.n > 0 ? 'ДЕРЖИ ПАЛЕЦ. ОСТАЛОСЬ ВЫДОХОВ: ' + (3 - I.n) : 'ПРИЖМИ ПАЛЕЦ И ДЕРЖИ. ДЫШИ';
    if (hint) { R('rgba(4,5,10,.82)', 8, 294, 304, 42); for (k = 0; k < 3; k++) { var bx2 = 115 + k * 32; R('#262b44', bx2, 300, 26, 8); if (k < I.n) R('#63c74d', bx2, 300, 26, 8); else if (k === I.n) R('#8be9fd', bx2, 300, Math.round(26 * I.hold), 8); } T(hint, 322, hc); }
    if (I.out > 0 && I.ok) { var t = 1 - I.out / 1.3; R('#ffffff', px + 14, Math.round(py - (py - 78) * Math.min(1, t * 2.2)), 5, 5); cx.fillStyle = 'rgba(223,233,245,' + Math.max(0, t * 1.6 - 0.6).toFixed(2) + ')'; cx.fillRect(-EX, 0, W + 2 * EX, H); }
    cx.restore();
  }

  // --- «Теперь ты Дед»: новенький кипит на льду, ты со скамейки подбираешь слова
  var DEDQ = [
    ['Новенького толкнули в спину у борта. Он замахнулся клюшкой.', [['ДАЙ ЕМУ СДАЧИ!', 0.2, 'Он полетел на обидчика. Голова горит сильнее.'], ['ВЫДОХНИ. ИГРАЕМ ДАЛЬШЕ.', -0.3, 'Он опустил клюшку и выдохнул.'], ['СУДЬЯ, ТЫ ВИДЕЛ?!', 0.1, 'Теперь он спорит с судьёй. Про шайбу забыл.']]],
    ['Он промахнулся по пустым воротам и бьёт клюшкой об лёд.', [['ЗАБУДЬ. СЛЕДУЮЩАЯ ШАЙБА.', -0.3, 'Он кивнул и поехал на свою точку.'], ['ТЫ ЧТО ТВОРИШЬ?!', 0.2, 'Он сжался. Теперь он боится ошибиться ещё раз.'], ['С ТАКИХ НЕ МАЖУТ!', 0.25, 'Он это и сам знает. Стало только хуже.']]],
    ['На вбрасывании соперник что-то шепчет ему. Новенький краснеет.', [['ОТВЕТЬ ЕМУ!', 0.25, 'Он ответил. Соперник этого и ждал.'], ['МОЛЧИ И ТЕРПИ.', 0.05, 'Он молчит, но внутри кипит. Терпеть не значит остыть.'], ['СМОТРИ НА ШАЙБУ. ОН ПУСТОЙ ШУМ.', -0.3, 'Он опустил глаза на шайбу. Шёпот перестал работать.']]]];
  function dedShow(g) {
    var d = g.dedSc, w = document.getElementById('wrap'), o = document.getElementById('fx3ov'), h; if (g.bark) g.bark.t = 0; if (!w) return;
    if (!o) { o = document.createElement('div'); o.id = 'fx3ov'; o.style.cssText = 'position:absolute;left:0;right:0;bottom:0;padding:8px 10px 16px;background:rgba(24,20,37,.96);z-index:6;max-height:86%;overflow:auto'; w.appendChild(o); }
    if (d.r >= 3) { var c = d.heat < 0.45, hot = d.heat >= 0.75;
      h = '<p class="note">' + d.said + '</p><p class="lead">' + (c ? 'Новенький остыл и забил. Первая шайба в лиге. Он смотрит на скамейку: на тебя.' : hot ? 'Он сорвался. Удаление. Соперник теперь давит сильнее.' : 'Он доиграл смену. Без гола, но и без удаления.') + '</p><p class="note">Дед: «' + (c ? 'Слышал, что ты ему говорил. Где-то я это уже слышал' : 'Слова со скамейки тоже бросок. Целься') + '».</p><button class="btn" type="button" data-act="dedend">НА ЛЁД ▶</button>'; }
    else { var Q = DEDQ[d.r]; h = '<p class="note">' + (d.r === 0 ? 'Дед: «Сядь. Смотри на Новенького. Теперь Малой он. Скажи ему то, что нужно».' : d.said) + '</p><p class="lead">' + Q[0] + '</p>' + Q[1].map(function (x, i) { return '<button class="opt" type="button" style="padding:9px 10px;margin:4px 0;min-height:0" data-act="ded" data-i="' + i + '"><b>' + x[0] + '</b></button>'; }).join(''); }
    o.innerHTML = hx(h);
  }
  function dedStart(g) { PL = PR = null; g.msgT = 0; if (g.bark) g.bark.t = 0; breathSound(false); g.breathing = false; g.dedSc = { r: 0, heat: 0.8, show: 0.8, t: 0, said: '' }; dedShow(g); log(M.id, 'ded_on'); }
  function dedPick(i) { var g = G, d = g && g.dedSc; if (!d || d.r >= 3) return; var o = DEDQ[d.r][1][i]; if (!o) return; d.heat = Math.max(0, Math.min(1, d.heat + o[1])); d.said = o[2]; d.r++; if (o[1] < 0) SFX.full(); else SFX.bad(); dedShow(g); }
  function dedEnd() {
    var g = G, d = g && g.dedSc, o = document.getElementById('fx3ov'); if (o && o.parentNode) o.parentNode.removeChild(o); if (g && g.bark) g.bark.t = 0; if (!d) return;
    g.dedSc = null; g.dedDone = true; g.dedRes = { h: Math.round(d.heat * 100), c: d.heat < 0.45 ? 1 : d.heat >= 0.75 ? -1 : 0 }; S.dedSc = g.dedRes; log(M.id, 'ded_off', g.dedRes);
    if (g.dedRes.c > 0) { g.you++; say('ГОЛ НОВЕНЬКОГО', '#63c74d', 1.8, 'ТВОИ СЛОВА СРАБОТАЛИ'); SFX.goal(1); crowdMood(1); } else if (g.dedRes.c < 0) { g.press = Math.min(1, g.press + 0.3); say('УДАЛЕНИЕ', '#e43b44', 1.8, 'НОВЕНЬКИЙ СОРВАЛСЯ'); }
  }
  function rookSpr() {
    var r = img('rookie.png'); if (r) return r; if (spr.rook) return spr.rook;
    var c0 = mk({ jersey: '#e43b44', jerseyDark: '#9e2835', trim: '#fee761', beard: null, letter: null });
    [[c0, 2, 3, 0], [c0.sh, 2, 3, 0], [c0.idle, 2, 3, 1], [c0.fr[1], 3, 2, 1], [c0.fr[2], 3, 2, 1]].forEach(function (q) { var d = q[0].getContext('2d'); d.fillStyle = '#fee761'; d.fillRect(q[1] + 4, q[2] + 1 + q[3], 9, 2); d.fillRect(q[1] + 4, q[2] + 4 + q[3], 9, 1); d.fillStyle = '#feae34'; d.fillRect(q[1] + 4, q[2] + 3 + q[3], 9, 1); });
    spr.rook = c0; return c0;
  }
  // верх панели с ответами в координатах катка: Новенький катается в видимой части льда, а не под панелью
  function dedTop() { try { var o = document.getElementById('fx3ov'), r = o && o.getBoundingClientRect(), c = cv && cv.getBoundingClientRect(); if (r && c && c.height) return Math.max(70, Math.min(H, (r.top - c.top) / c.height * H)); } catch (e) {} return 300; }
  function dedDraw(g) {
    var d = g.dedSc, top = dedTop(), ym = Math.max(64, Math.min(150, 38 + (top - 38) * 0.55)), ya = Math.max(4, Math.min(24, (top - 38) * 0.18)), x = 160 + Math.sin(d.t * 1.3) * 60, y = ym + Math.sin(d.t * 0.9) * ya; d.show += (d.heat - d.show) * 0.06;
    cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(8,8,20,.6)'; cx.fillRect(-EX, 0, W + 2 * EX, H);
    var q = cx.createRadialGradient(x, y, 4, x, y, 46); q.addColorStop(0, 'rgba(228,59,68,' + (0.75 * d.show).toFixed(2) + ')'); q.addColorStop(1, 'rgba(228,59,68,0)'); cx.fillStyle = q; cx.fillRect(x - 50, y - 50, 100, 100);
    if (spr.me) { var rk = rookSpr(), jx = d.show > 0.6 ? Math.round(Math.sin(d.t * 40)) : 0; if (rk.fr) skater(rk, x - 25 + jx, y - 27, d.t * 6, true, 0); else cx.drawImage(rk, Math.round(x - 25 + jx), Math.round(y - 27)); if (d.show > 0.6) { R('#e43b44', Math.round(x) - 14 + jx, Math.round(y) - 34, 2, 4); R('#e43b44', Math.round(x) - 9 + jx, Math.round(y) - 37, 2, 5); R('#e43b44', Math.round(x) - 4 + jx, Math.round(y) - 34, 2, 4); } }
    cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = '#fee761'; cx.fillText(tr('НОВЕНЬКИЙ'), x, y - 42);
    cx.textAlign = 'left'; R('rgba(24,20,37,.9)', 10, 10, 150, 24); cx.fillStyle = '#c0cbdc'; cx.fillText(tr('ЕГО ГОЛОВА'), 14, 14); R('#3a4466', 14, 24, 142, 6); R(d.show >= 0.66 ? '#e43b44' : d.show >= 0.4 ? '#feae34' : '#63c74d', 14, 24, Math.round(142 * d.show), 6);
    cx.restore();
  }

  // --- тайный ночной каток: три матча подряд без горячей головы. Без трибун и без счёта
  var NIGHTS = ['В сугробе у ворот лежит старая шайба. На ней выцарапано: «ШТ. 9 ЛЕТ».', 'На борту вырезано ножом: «ДЕД. ХОЛОДНАЯ ГОЛОВА». Буквы старые, краска давно сошла.', 'За воротами в снегу торчит клюшка без крюка. Кто-то учился здесь бросать до тебя.'];
  // вход во двор: один или с ребятами. Выбор запоминается
  function nightAsk() { var solo = !!S.nightSolo; view = 'night0';
    screen('ДВОР', '<span class="tag">ДВОР ЗА ГАРАЖАМИ</span><h1 class="h1">С КЕМ ВЫЙДЕШЬ?</h1><p class="lead">Вечер, фонарь, окна горят. Счёта нет.</p>' +
      '<button class="opt" type="button" data-act="night1"><b>ОДИН' + (solo ? ' · КАК В ПРОШЛЫЙ РАЗ' : '') + '</b><span>Только ты, ворота и вратарь. Шайбы лежат в снегу у борта.</span></button>' +
      '<button class="opt" type="button" data-act="night2"><b>С РЕБЯТАМИ' + (solo ? '' : ' · КАК В ПРОШЛЫЙ РАЗ') + '</b><span>Штанга пасует. Будут выходы 2 в 0 и 2 в 1 с защитником.</span></button>' +
      '<button class="opt" type="button" data-act="night3"><b>ОДИН · НА РЕКОРД</b><span>Серия идеальных бросков с холодной головой. ' + (S.yardRec ? 'Твой рекорд: ' + S.yardRec + '.' : 'Рекорда пока нет.') + '</span></button>',
      '<button class="btn btn--ghost" type="button" data-act="home">НАЗАД</button>'); }
  // двор идёт на площадке рекордного матча, но в журнале это не матч: события двора пишутся как «двор»
  var logYard0 = log; log = function (m, e, d) { if (G && G.night && m && !SIM) { var q = { yard: 1 }; if (d) for (var k in d) q[k] = d[k]; return logYard0(0, e, q); } logYard0(m, e, d); };
  function nightGo(solo) { var id = 0; MATCHES.forEach(function (m) { if (m.record && !id) id = m.id; }); if (!id) return; startMatch(id); if (!G) return; for (var li = LOG.length - 1; li >= 0 && li > LOG.length - 6; li--) if (LOG[li].m === id && (LOG[li].e === 'start' || LOG[li].e === 'open')) { LOG[li].m = 0; LOG[li].yard = 1; } var sn = []; for (var i = 0; i < 46; i++) sn.push([-EX + Math.random() * (W + 2 * EX), Math.random() * H, 14 + Math.random() * 22, Math.random() * 6]);
    G.night = { sn: sn, solo: !!solo }; S.nightSolo = solo ? 1 : 0; save(); G.tipQ = []; G.tip = null; G.pause = 2.6; G.pauseHold = false; G.pauseText = ['ДВОР ЗА ГАРАЖАМИ', solo ? 'Фонарь, снег, старые ворота. Ты один. Счёта нет. Бросай, пока не мигнёт фонарь.' : 'Фонарь, снег, старые ворота. Счёта нет. Бросай, пока не мигнёт фонарь.']; log(id, 'night', { solo: solo ? 1 : 0 });
    G.seg = 2; G.segLen = Math.round(G.segLen * 3); /* V150: двор это один длинный отрезок без периодов и перерывов. Время то же, что раньше шло на три периода; фонарь мигает в конце */
    var hl = document.querySelectorAll('.hud *'); for (var j = 0; j < hl.length; j++) if (!hl[j].children.length && /ТРЕНИРОВКА/.test(hl[j].textContent)) hl[j].textContent = 'ДВОР ЗА ГАРАЖАМИ';
    var hq = document.querySelectorAll('.board > span:not(.t), .board .t, .pacecap > span:last-child, .pace--riv'); /* V150: во дворе нет ни счёта, ни таймера: конец виден по фонарю */ for (j = 0; j < hq.length; j++) hq[j].style.visibility = 'hidden'; }
  function nightEnd(g) {
    if (g.night && g.night.rec) return yardEnd(g);
    var n = S.nightN || 0, sh = g.shots; cancelAnimationFrame(raf); G = null; PL = PR = null; micClose(); S.nightN = n + 1; save(); view = 'night';
    screen('ДВОР', '<span class="tag">ДВОР ЗА ГАРАЖАМИ</span><h1 class="h1">ТИХО</h1><p class="lead">Ты бросил ' + sh + ' ' + (sh % 10 === 1 && sh % 100 !== 11 ? 'раз' : sh % 10 >= 2 && sh % 10 <= 4 && (sh % 100 < 10 || sh % 100 > 20) ? 'раза' : 'раз') + '. Никто не считал, сколько зашло.</p><p class="line">' + NIGHTS[n % NIGHTS.length] + '</p><p class="note">' + (g.night && g.night.solo ? 'Сюда приходят не за счётом. Сюда приходят, когда голова холодная. Или чтобы она такой стала.' : 'Штанга: «Сюда приходят не за счётом. Сюда приходят, когда голова холодная. Или чтобы она такой стала».') + '</p>',
      '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  var NLC = null;
  // жилые дома за гаражами: окна горят, в одном телевизор, на балконе гирлянда, в окне кот
  var YH = [[0, 94, 58, '#1d2140', '#2a3058'], [98, 108, 70, '#241c33', '#3a2c4d'], [210, 88, 52, '#1a2a3c', '#27405a'], [302, 90, 64, '#22203a', '#35325a']];
  function yardHouses(g, c) {
    var by = -30 - c, T = g.T || 0, i, r, k; if (by < -4) return;
    R('#080b22', -EX, by - 84, W + 2 * EX, 84);
    for (i = 0; i < 12; i++) R(i % 4 ? '#8b9bb4' : '#ffffff', -EX + (i * 67 + 23) % (W + 2 * EX), by - 82 + (i * 37) % 26, 1, 1);
    YH.forEach(function (h, hi) { var x = -EX + h[0], y = by - h[2], cols = Math.floor((h[1] - 8) / 12), rows = Math.floor((h[2] - 8) / 11);
      R('#0c0e1e', x - 1, y - 1, h[1] + 2, h[2] + 1); R(h[3], x, y, h[1], h[2]); R(h[4], x, y, 3, h[2]); R('#dfe9f5', x - 2, y - 3, h[1] + 4, 3); R('#ffffff', x + 6, y - 5, 20, 2);
      R('#0c0e1e', x + h[1] - 22, y - 12, 2, 10); R('#0c0e1e', x + h[1] - 26, y - 12, 10, 1); R('#0c0e1e', x + h[1] - 25, y - 9, 8, 1);
      for (r = 0; r < rows; r++) for (k = 0; k < cols; k++) { var wx = x + 7 + k * 12, wy = y + 6 + r * 11, q = (hi * 31 + r * 17 + k * 7 + r * k * 3) % 9;
        if (q === 4) R(['#2ce8f5', '#0099db', '#8be9fd', '#3a5a80'][Math.floor(T * 5 + hi + r) % 4], wx, wy, 6, 6);
        else if (q < 4) { R(q === 1 ? '#feae34' : q === 3 ? '#f6ca9f' : '#fee761', wx, wy, 6, 6); R('#b86f50', wx, wy + 3, 6, 1); if (q === 3) R('#e43b44', wx, wy, 2, 6); }
        else R('#0e1228', wx, wy, 6, 6);
        R('#0c0e1e', wx + 3, wy, 1, 6); }
    });
    // кот в окне второго дома: сидит, иногда поворачивает голову
    var cxx = -EX + 98 + 7 + 3 * 12, cyy = by - 70 + 6 + 2 * 11, look = Math.floor(T / 2.5) % 3 === 0 ? 1 : 0; R('#fee761', cxx, cyy, 6, 6); R('#181425', cxx + 1 + look, cyy + 2, 4, 4); R('#181425', cxx + 1 + look, cyy + 1, 1, 1); R('#181425', cxx + 4 + look, cyy + 1, 1, 1); R('#63c74d', cxx + 2 + look, cyy + 3, 1, 1);
    // гирлянда на балконе третьего дома
    var gx0 = -EX + 210 + 6, gy0 = by - 52 + 6 + 2 * 11 + 8, ph = Math.floor(T * 3); R('#0c0e1e', gx0, gy0 - 1, 40, 1); for (i = 0; i < 8; i++) R(['#e43b44', '#63c74d', '#fee761', '#2ce8f5'][(i + ph) % 4], gx0 + 1 + i * 5, gy0 + (i % 2), 2, 2);
    // под конец в окне первого дома загорается свет: пора домой
    if (g.seg >= 2 && g.segLen - g.t < 8 && !g.done) { var hx = -EX + 7 + 3 * 12, hy = by - 58 + 6 + 2 * 11; R('#ffffff', hx, hy, 6, 6); R('#181425', hx + 2, hy + 2, 3, 4); } /* T6: в окне загорается свет и видна фигура, слов нет */
  }
  function nightDraw(g) {
    var c = g.cam || 0, i, yd = img('yard.png'); cx.save(); cx.globalAlpha = 1;
    cx.fillStyle = 'rgba(8,11,40,.66)'; cx.fillRect(-EX, 0, W + 2 * EX, H);
    yardHouses(g, c);
    if (yd) cx.drawImage(yd, Math.round(160 - yd.width / 2), -c); else {
      // ряд гаражей за воротами: стены, ворота, снег на крышах
      for (i = 0; i < 6; i++) { var gx = -EX - 6 + i * 62, gy = 2 - c + (i % 2) * 3, dk = i % 3;
        R('#12152a', gx, gy, 58, 34); R(dk === 0 ? '#3f2832' : dk === 1 ? '#253a5e' : '#3e3546', gx + 2, gy + 6, 54, 28); R('#181425', gx + 8, gy + 12, 42, 22); R(dk === 0 ? '#5d3a47' : dk === 1 ? '#3a5a80' : '#5a4f66', gx + 9, gy + 13, 40, 21);
        R('#181425', gx + 28, gy + 13, 1, 21); R('#181425', gx + 9, gy + 23, 40, 1); R('#c0cbdc', gx + 44, gy + 22, 2, 3);
        R('#dfe9f5', gx - 1, gy, 60, 5); R('#ffffff', gx + 3, gy - 2, 22, 3); R('#ffffff', gx + 32, gy - 1, 18, 2); R('#c0cbdc', gx + 6, gy + 5, 3, 3); R('#c0cbdc', gx + 40, gy + 5, 2, 4); } }
    { // сугробы вдоль бортов
      for (i = 0; i < 9; i++) { var by = 60 + i * 74 - c; if (by < -30 || by > H + 10) continue; R('#c0cbdc', -EX, by + 4, 16, 22); R('#ffffff', -EX, by, 12, 10); R('#ffffff', -EX + 2, by + 12, 9, 6); R('#c0cbdc', W + EX - 16, by + 30, 16, 22); R('#ffffff', W + EX - 12, by + 26, 12, 10); R('#ffffff', W + EX - 11, by + 38, 9, 6); }
    }
    // фонарь стоит на экране: столб, плафон, жёлтый конус света
    var lx = 276, ly = 46, q = cx.createRadialGradient(lx - 4, ly, 4, lx - 40, ly + 130, 240); q.addColorStop(0, 'rgba(254,231,97,.46)'); q.addColorStop(0.5, 'rgba(254,231,97,.14)'); q.addColorStop(1, 'rgba(254,231,97,0)');
    if (!NLC || NLC.width !== W + 2 * EX) { NLC = document.createElement('canvas'); NLC.width = W + 2 * EX; NLC.height = H; var nx = NLC.getContext('2d'); nx.translate(EX, 0); nx.fillStyle = q; nx.fillRect(-EX, 0, W + 2 * EX, H); }
    cx.drawImage(NLC, -EX, 0);
    R('#181425', lx, 0, 5, ly + 2); R('#3a4466', lx + 1, 0, 2, ly); R('#181425', lx - 16, ly - 2, 20, 4); R('#3a4466', lx - 15, ly - 1, 18, 2); R('#181425', lx - 20, ly + 1, 12, 7); R('#fee761', lx - 19, ly + 3, 10, 4); R('#ffffff', lx - 17, ly + 4, 6, 2);
    cx.fillStyle = 'rgba(255,255,255,.85)'; g.night.sn.forEach(function (f, k) { cx.fillRect(Math.round(f[0]), Math.round(f[1]), k % 3 ? 2 : 3, k % 3 ? 2 : 3); });
    R('#51576e', -EX, g.strip ? 366 : 441, W + 2 * EX, 29); /* V150: во дворе нет строки «задание для характера»: место под кнопками закрыто цветом ночного льда */
    cx.restore(); if (g.night.rec) yardHud(g);
  }
  function fx3Draw(g) {
    if (g.night) nightDraw(g);
    if (g.shadow && M.id >= 4 && !g.so && !g.night && u3Is('top', 'shadow')) { cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; var at = tr('СОПЕРНИК ЗАВЁЛСЯ'), aw = cx.measureText(at).width + 10; R('#181425', W / 2 - aw / 2 - 1, 3, aw + 2, 15); R(Math.floor(g.T * 3) % 2 ? '#e43b44' : '#9e2835', W / 2 - aw / 2, 4, aw, 13); cx.fillStyle = '#ffffff'; cx.fillText(at, W / 2, 7); cx.textAlign = 'left'; }
    if (g.exh > 0.05 && !g.inner) { cx.save(); cx.globalAlpha = g.exh; u3Hint('exh', tr('ВЫДОХ'), '#262b44', '#8be9fd'); cx.restore(); }
    if (g.dedSc) dedDraw(g);
    if (g.inner) innerDraw(g);
    if (g.calm) calmDraw(g);
  }
  function fx3Down() { var g = G; if (!g || SIM) return false; if (g.calm) { if (g.calm.mode === 'back') AWAY = false; else if (!(g.calm.out > 0)) g.calm.down = performance.now(); return true; } if (g.dedSc) return true; if (!g.inner) return false; if (!(g.inner.out > 0)) g.inner.down = performance.now(); return true; }
  function fx3Up() {
    var g = G; if (!g || SIM) return false; if (g.calm) { g.calm.down = null; return true; } if (g.dedSc) return true; if (!g.inner) return false; var I = g.inner; if (!I.down || I.out > 0) { I.down = null; return true; }
    var d = performance.now() - I.down; I.down = null;
    if (I.intro > 0) return true;
    if (I.n >= 3) { I.ok = true; I.out = 1.3; SFX.shot(); buzz(20); }
    else if (d < 260) { I.taps++; I.msg = 1.8; innerWord(I); innerWord(I); I.hold = 0; buzz(30); SFX.bad(); }
    else if (I.hold > 0.12) { I.early = 1.6; }
    return true;
  }
  function fx3Fin(g, r, m) {
    micClose(); if (SIM || m.record) return;
    if (m.id >= 5) { S.coldRow = r.hot === 0 ? (S.coldRow || 0) + 1 : 0; if (S.coldRow >= 3 && !S.night) { S.night = 1; g.nightNew = true; } }
  }
  function fx3Result(g, r, m) {
    if (SIM || m.record) return ''; var h = '', sid = m.id;
    if (g.innerRes) h += '<p class="line">Внутренний лёд: ' + (g.innerRes.ok ? 'три выдоха, и голос стих. Голова остыла, фокус вернулся полным. Ушло ' + g.innerRes.sec + ' с' : 'голос оказался сильнее, голова осталась тёплой. Он вернётся: держи палец и дыши') + (g.innerRes.taps ? '. Отбивал слова: ' + g.innerRes.taps + '. Их становилось только больше' : '') + '.</p>';
    if (g.dedRes) h += '<p class="line">Теперь ты Дед: голова Новенького после твоих слов ' + g.dedRes.h + '%. ' + (g.dedRes.c > 0 ? 'Он забил.' : g.dedRes.c < 0 ? 'Он получил удаление.' : 'Он доиграл смену.') + '</p>';
    if (g.exhS >= 1) h += '<p class="line">Настоящий выдох: ' + Math.round(g.exhS) + ' с. Голова остывала от твоего дыхания.</p>';
    if (g.nightNew) h += '<section class="panel"><p class="lead">Штанга, шёпотом: «Три матча с холодной головой. Приходи вечером за гаражи. Только никому».</p><p class="note">В раздевалке появилась кнопка «Двор за гаражами».</p></section>';
    if (fearGet() == null && sid < 20) h += fearPanel();
    if (g.hotSeen && S.mic == null && sid >= 2) h += '<section class="panel" id="micbox"><p class="lead">' + coachNm(m.id) + ': «Голова сегодня горела. Попробуй остудить её по-настоящему: поднеси телефон и медленно выдохни».</p><p class="note">Нужен микрофон. Сначала спроси разрешения у родителя. Звук не записывается и не уходит с телефона. Кнопка фокуса работает как раньше.</p><button class="opt" type="button" data-act="micon"><b>ВКЛЮЧИТЬ ВЫДОХ</b></button><button class="opt" type="button" data-act="micno"><b>НЕ НАДО</b></button></section>';
    return h;
  }
  function micAsk(box) {
    micOpen(function (ok) { S.mic = !!ok; save(); if (ok && !G) micClose();
      if (box) box.innerHTML = hx('<p class="lead">' + (ok ? 'Выдох включён. Когда голова горит, медленно выдохни в телефон. Короткий резкий выдох не считается.' : 'Микрофон здесь недоступен. Кнопка фокуса работает как раньше. Включить выдох можно в настройках.') + '</p>'); });
  }
  function fx3Act(a, el) {
    if (a === 'fear') { fearSet(+el.getAttribute('data-i')); var fb = document.getElementById('fearbox'); if (fb) fb.innerHTML = hx('<p class="lead">' + coachNm() + ': «Запомнил. Никому не скажу. Этот голос ещё придёт. Будем готовы».</p>'); return true; }
    if (a === 'micon') { micAsk(document.getElementById('micbox')); return true; }
    if (a === 'micno') { S.mic = false; save(); var mb = document.getElementById('micbox'); if (mb) mb.innerHTML = hx('<p class="note">Хорошо. Включить выдох можно в настройках.</p>'); return true; }
    if (a === 'mictgl') { if (S.mic === true) { S.mic = false; micClose(); save(); settings(); } else micOpen(function (ok) { S.mic = !!ok; MICNO = !ok; save(); micClose(); settings(); if (!ok) { var n = document.createElement('p'); n.className = 'note'; n.textContent = 'Микрофон здесь недоступен.'; var st = document.getElementById('stage'); if (st) st.appendChild(n); } }); return true; }
    if (a === 'ded') { dedPick(+el.getAttribute('data-i')); return true; }
    if (a === 'dedend') { dedEnd(); return true; }
    if (a === 'night') { nightAsk(); return true; }
    if (a === 'night1' || a === 'night2') { nightGo(a === 'night1'); return true; }
    return false;
  }
  function nightBtn() { return ''; }
  var MICNO = false; // страница не дала микрофон: говорим об этом прямо в настройке, а не оставляем кнопку, которая не включается
  function micBtn() { return '<button class="opt" type="button" data-act="mictgl"><b>' + (MICNO && S.mic !== true ? 'НАСТОЯЩИЙ ВЫДОХ: НЕДОСТУПЕН. Эта страница не даёт игре микрофон. Кнопка фокуса работает как раньше' : S.mic === true ? 'НАСТОЯЩИЙ ВЫДОХ: ВКЛЮЧЁН. Микрофон слушает только громкость' : 'НАСТОЯЩИЙ ВЫДОХ: ВЫКЛЮЧЕН. Нужен микрофон и разрешение родителя') + '</b></button>'; }
