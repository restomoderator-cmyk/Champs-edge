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
    if (g.night) g.night.sn.forEach(function (f) { f[1] += f[2] * dt; f[0] += Math.sin(f[1] / 20 + f[3]) * 8 * dt; if (f[1] > H) { f[1] = -4; f[0] = -EX + Math.random() * (W + 2 * EX); } });
  }
  // true: обычная игра стоит, идёт особый момент
  function fx3Hold(dt) {
    var g = G; if (!g || SIM) return false;
    if (g.inner) { innerUpd(g, dt); return true; }
    if (g.dedSc) { g.dedSc.t += dt; return true; }
    var sid = M.id, free = !g.so && !g.soPend && !g.fight && g.pause <= 0 && g.puck.s === 'ready' && !g.rew && !g.night && !g.play && g.lesson >= 9;
    if (free && !g.innerDone && (sid === 14 || sid === 20) && (g.heat >= 0.85 || (g.seg === 2 && g.t > 1))) { innerStart(g); return true; }
    if (free && !g.dedDone && sid === 18 && g.seg === 1 && g.t > 3.6) { dedStart(g); return true; }
    return false;
  }

  // --- «Внутренний лёд»: слова летят в игрока. Отбивать бесполезно. Выход: держать палец, дышать и бросить
  function innerWord(I) { I.w.push({ x: 60 + Math.random() * 200, y: -12, v: 34 + Math.random() * 26, s: 0.8 + Math.random() * 0.5 }); }
  function innerStart(g) { PL = PR = null; breathSound(false); g.breathing = false; g.inner = { t: 0, sp: 0, w: [], taps: 0, hold: 0, down: null, msg: 0, out: 0, ok: false, L: fearLines() }; buzz([60, 40, 120]); SFX.bad(); log(M.id, 'inner_on'); }
  function innerUpd(g, dt) {
    var I = g.inner, i; I.t += dt; I.sp -= dt; if (I.msg > 0) I.msg -= dt;
    if (I.out > 0) { I.out -= dt; if (I.out <= 0) innerEnd(g); return; }
    if (I.t > 1.2 && I.sp <= 0) { I.sp = Math.max(0.45, 1.5 - 0.12 * I.taps); innerWord(I); }
    var held = I.down && performance.now() - I.down > 260, ex = !!(MIC && MIC.ex);
    if (held || ex) I.hold = Math.min(1, I.hold + dt / 3.2 * (held && ex ? 1.6 : 1)); else I.hold = Math.max(0, I.hold - dt * 0.5);
    for (i = I.w.length - 1; i >= 0; i--) { var w = I.w[i]; w.y += w.v * dt * (1 + w.y / 300); if (w.y > H + 40) I.w.splice(i, 1); }
    if (I.t > 40) I.out = 1.2;
  }
  function innerEnd(g) {
    var I = g.inner, sid = M.id; g.inner = null; g.innerDone = true; g.heat = I.ok ? 0.1 : Math.min(g.heat, 0.5); g.breath = 0; PL = PR = null;
    g.innerRes = { taps: I.taps, sec: Math.round(I.t), ok: I.ok ? 1 : 0 }; S.inner = S.inner || {}; S.inner[sid] = g.innerRes; log(M.id, 'inner_off', g.innerRes);
    if (I.ok) { say('ГОЛОС СТИХ', '#63c74d', 1.8, 'ТЫ ПРОПУСТИЛ ЕГО МИМО'); crowdMood(M.noise ? -1 : 1); } else say('ДЕД: ДЫШИ', '#fee761', 1.8, 'ГОЛОС ВЕРНЁТСЯ. БУДЬ ГОТОВ');
  }
  function innerDraw(g) {
    var I = g.inner, px = 160, py = 368, i, k;
    cx.save(); cx.globalAlpha = 1; cx.fillStyle = '#04050a'; cx.fillRect(-EX, 0, W + 2 * EX, H);
    var q = cx.createRadialGradient(px, py + 22, 6, px, py + 22, 70 + 70 * I.hold); q.addColorStop(0, 'rgba(160,190,230,' + (0.16 + 0.34 * I.hold).toFixed(2) + ')'); q.addColorStop(1, 'rgba(160,190,230,0)'); cx.fillStyle = q; cx.fillRect(-EX, 0, W + 2 * EX, H);
    cx.globalAlpha = 0.1 + 0.9 * I.hold; R('#e43b44', 128, 64, 64, 3); R('#e43b44', 128, 64, 3, 24); R('#e43b44', 189, 64, 3, 24); cx.globalAlpha = 1;
    if (spr.me) skater(spr.me, px - 25, py - 27, 0, false, 0);
    cx.textAlign = 'center'; cx.fillStyle = '#e43b44';
    for (i = 0; i < I.w.length; i++) { var w = I.w[i], sz = Math.round(8 * w.s * (1 + Math.max(0, w.y) / 240)); cx.font = sz + 'px "Press Start 2P", monospace'; cx.globalAlpha = Math.max(0.1, 1 - 0.9 * I.hold);
      for (k = 0; k < I.L.length; k++) cx.fillText(tr(I.L[k]), w.x + Math.sin(I.t * 3 + i) * 3, w.y + k * (sz + 4)); }
    cx.globalAlpha = 1; cx.font = '8px "Press Start 2P", monospace';
    R('#262b44', 60, 412, 200, 6); R(I.hold >= 1 ? '#63c74d' : '#8be9fd', 60, 412, Math.round(200 * I.hold), 6);
    var hint = I.out > 0 ? '' : I.hold >= 1 ? 'ОТПУСТИ: БРОСОК' : I.msg > 0 ? 'ОТБИВАТЬ БЕСПОЛЕЗНО' : (I.t > 9 || I.taps >= 3) ? 'ДЕД: НЕ ОТБИВАЙ. ДЕРЖИ ПАЛЕЦ, ДЫШИ' : I.t < 3 ? 'ВНУТРЕННИЙ ЛЁД' : '';
    if (hint) { cx.fillStyle = I.hold >= 1 ? '#63c74d' : I.msg > 0 ? '#e43b44' : '#c0cbdc'; cx.fillText(tr(hint), W / 2, 424); }
    if (I.out > 0 && I.ok) { var t = 1 - I.out / 1.3; R('#ffffff', px + 14, Math.round(py - (py - 78) * Math.min(1, t * 2.2)), 5, 5); cx.fillStyle = 'rgba(223,233,245,' + Math.max(0, t * 1.6 - 0.6).toFixed(2) + ')'; cx.fillRect(-EX, 0, W + 2 * EX, H); }
    cx.restore();
  }

  // --- «Теперь ты Дед»: новенький кипит на льду, ты со скамейки подбираешь слова
  var DEDQ = [
    ['Новенького толкнули в спину у борта. Он замахнулся клюшкой.', [['ДАЙ ЕМУ СДАЧИ!', 0.2, 'Он полетел на обидчика. Голова горит сильнее.'], ['ВЫДОХНИ. ИГРАЕМ ДАЛЬШЕ.', -0.3, 'Он опустил клюшку и выдохнул.'], ['СУДЬЯ, ТЫ ВИДЕЛ?!', 0.1, 'Теперь он спорит с судьёй. Про шайбу забыл.']]],
    ['Он промахнулся по пустым воротам и бьёт клюшкой об лёд.', [['ЗАБУДЬ. СЛЕДУЮЩАЯ ШАЙБА.', -0.3, 'Он кивнул и поехал на свою точку.'], ['ТЫ ЧТО ТВОРИШЬ?!', 0.2, 'Он сжался. Теперь он боится ошибиться ещё раз.'], ['С ТАКИХ НЕ МАЖУТ!', 0.25, 'Он это и сам знает. Стало только хуже.']]],
    ['На вбрасывании соперник что-то шепчет ему. Новенький краснеет.', [['ОТВЕТЬ ЕМУ!', 0.25, 'Он ответил. Соперник этого и ждал.'], ['МОЛЧИ И ТЕРПИ.', 0.05, 'Он молчит, но внутри кипит. Терпеть не значит остыть.'], ['СМОТРИ НА ШАЙБУ. ОН ПУСТОЙ ШУМ.', -0.3, 'Он опустил глаза на шайбу. Шёпот перестал работать.']]]];
  function dedShow(g) {
    var d = g.dedSc, w = document.getElementById('wrap'), o = document.getElementById('fx3ov'), h; if (!w) return;
    if (!o) { o = document.createElement('div'); o.id = 'fx3ov'; o.style.cssText = 'position:absolute;left:0;right:0;bottom:0;padding:6px 10px;background:rgba(24,20,37,.96);z-index:6;max-height:86%;overflow:auto'; w.appendChild(o); }
    if (d.r >= 3) { var c = d.heat < 0.45, hot = d.heat >= 0.75;
      h = '<p class="note">' + d.said + '</p><p class="lead">' + (c ? 'Новенький остыл и забил. Первая шайба в лиге. Он смотрит на скамейку: на тебя.' : hot ? 'Он сорвался. Удаление. Соперник теперь давит сильнее.' : 'Он доиграл смену. Без гола, но и без удаления.') + '</p><p class="note">Дед: «' + (c ? 'Слышал, что ты ему говорил. Где-то я это уже слышал' : 'Слова со скамейки тоже бросок. Целься') + '».</p><button class="btn" type="button" data-act="dedend">НА ЛЁД ▶</button>'; }
    else { var Q = DEDQ[d.r]; h = '<p class="note">' + (d.r === 0 ? 'Дед: «Сядь. Смотри на Новенького. Теперь Малой он. Скажи ему то, что нужно».' : d.said) + '</p><p class="lead">' + Q[0] + '</p>' + Q[1].map(function (x, i) { return '<button class="opt" type="button" style="padding:9px 10px;margin:4px 0;min-height:0" data-act="ded" data-i="' + i + '"><b>' + x[0] + '</b></button>'; }).join(''); }
    o.innerHTML = hx(h);
  }
  function dedStart(g) { PL = PR = null; breathSound(false); g.breathing = false; g.dedSc = { r: 0, heat: 0.8, show: 0.8, t: 0, said: '' }; dedShow(g); log(M.id, 'ded_on'); }
  function dedPick(i) { var g = G, d = g && g.dedSc; if (!d || d.r >= 3) return; var o = DEDQ[d.r][1][i]; if (!o) return; d.heat = Math.max(0, Math.min(1, d.heat + o[1])); d.said = o[2]; d.r++; if (o[1] < 0) SFX.full(); else SFX.bad(); dedShow(g); }
  function dedEnd() {
    var g = G, d = g && g.dedSc, o = document.getElementById('fx3ov'); if (o && o.parentNode) o.parentNode.removeChild(o); if (!d) return;
    g.dedSc = null; g.dedDone = true; g.dedRes = { h: Math.round(d.heat * 100), c: d.heat < 0.45 ? 1 : d.heat >= 0.75 ? -1 : 0 }; S.dedSc = g.dedRes; log(M.id, 'ded_off', g.dedRes);
    if (g.dedRes.c > 0) { g.you++; say('ГОЛ НОВЕНЬКОГО', '#63c74d', 1.8, 'ТВОИ СЛОВА СРАБОТАЛИ'); SFX.goal(1); crowdMood(1); } else if (g.dedRes.c < 0) { g.press = Math.min(1, g.press + 0.3); say('УДАЛЕНИЕ', '#e43b44', 1.8, 'НОВЕНЬКИЙ СОРВАЛСЯ'); }
  }
  function dedDraw(g) {
    var d = g.dedSc, x = 160 + Math.sin(d.t * 1.3) * 60, y = 150 + Math.sin(d.t * 0.9) * 24; d.show += (d.heat - d.show) * 0.06;
    cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(8,8,20,.6)'; cx.fillRect(-EX, 0, W + 2 * EX, H);
    var q = cx.createRadialGradient(x, y, 4, x, y, 46); q.addColorStop(0, 'rgba(228,59,68,' + (0.75 * d.show).toFixed(2) + ')'); q.addColorStop(1, 'rgba(228,59,68,0)'); cx.fillStyle = q; cx.fillRect(x - 50, y - 50, 100, 100);
    if (spr.me) skater(spr.me, x - 25 + (d.show > 0.6 ? Math.round(Math.sin(d.t * 40)) : 0), y - 27, d.t * 6, true, 0);
    cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = '#fee761'; cx.fillText(tr('НОВЕНЬКИЙ'), x, y - 42);
    cx.textAlign = 'left'; R('rgba(24,20,37,.9)', 10, 10, 150, 24); cx.fillStyle = '#c0cbdc'; cx.fillText(tr('ЕГО ГОЛОВА'), 14, 14); R('#3a4466', 14, 24, 142, 6); R(d.show >= 0.66 ? '#e43b44' : d.show >= 0.4 ? '#feae34' : '#63c74d', 14, 24, Math.round(142 * d.show), 6);
    cx.restore();
  }

  // --- тайный ночной каток: три матча подряд без горячей головы. Без трибун и без счёта
  var NIGHTS = ['В сугробе у ворот лежит старая шайба. На ней выцарапано: «ШТ. 9 ЛЕТ».', 'На борту вырезано ножом: «ДЕД. ХОЛОДНАЯ ГОЛОВА». Буквы старые, краска давно сошла.', 'За воротами в снегу торчит клюшка без крюка. Кто-то учился здесь бросать до тебя.'];
  function nightGo() { var id = 0; MATCHES.forEach(function (m) { if (m.record && !id) id = m.id; }); if (!id) return; startMatch(id); if (!G) return; var sn = []; for (var i = 0; i < 46; i++) sn.push([-EX + Math.random() * (W + 2 * EX), Math.random() * H, 14 + Math.random() * 22, Math.random() * 6]);
    G.night = { sn: sn }; G.tipQ = []; G.tip = null; G.pause = 2.6; G.pauseHold = false; G.pauseText = ['ДВОР ЗА ГАРАЖАМИ', 'Фонарь, снег, старые ворота. Трибун нет, счёта нет. Бросай сколько хочешь.']; log(id, 'night');
    var hl = document.querySelectorAll('.hud *'); for (var j = 0; j < hl.length; j++) if (!hl[j].children.length && /ТРЕНИРОВКА/.test(hl[j].textContent)) hl[j].textContent = 'ДВОР ЗА ГАРАЖАМИ'; }
  function nightEnd(g) {
    var n = S.nightN || 0, sh = g.shots; cancelAnimationFrame(raf); G = null; PL = PR = null; micClose(); S.nightN = n + 1; save(); view = 'night';
    screen('ДВОР', '<span class="tag">ДВОР ЗА ГАРАЖАМИ</span><h1 class="h1">ТИХО</h1><p class="lead">Ты бросил ' + sh + ' ' + (sh % 10 === 1 && sh % 100 !== 11 ? 'раз' : sh % 10 >= 2 && sh % 10 <= 4 && (sh % 100 < 10 || sh % 100 > 20) ? 'раза' : 'раз') + '. Никто не считал, сколько зашло.</p><p class="line">' + NIGHTS[n % NIGHTS.length] + '</p><p class="note">Штанга: «Сюда приходят не за счётом. Сюда приходят, когда голова холодная. Или чтобы она такой стала».</p>',
      '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  function nightDraw(g) {
    cx.save(); cx.globalAlpha = 1; R('#0a0d1e', -EX, -62 - (g.cam || 0), W + 2 * EX, 70);
    for (var b = 0; b < 6; b++) R(b % 2 ? '#1b2036' : '#141829', -EX + b * 70, -40 - (g.cam || 0) + (b % 3) * 4, 66, 48);
    cx.fillStyle = 'rgba(8,11,40,.66)'; cx.fillRect(-EX, 0, W + 2 * EX, H);
    var lx = 272, ly = 44, q = cx.createRadialGradient(lx, ly, 4, lx - 40, ly + 120, 230); q.addColorStop(0, 'rgba(254,231,97,.42)'); q.addColorStop(1, 'rgba(254,231,97,0)'); cx.fillStyle = q; cx.fillRect(-EX, 0, W + 2 * EX, H);
    R('#3a4466', lx - 1, ly - 30, 3, 30); R('#fee761', lx - 5, ly - 34, 11, 5);
    cx.fillStyle = 'rgba(255,255,255,.8)'; g.night.sn.forEach(function (f) { cx.fillRect(Math.round(f[0]), Math.round(f[1]), 2, 2); });
    cx.restore();
  }

  function fx3Draw(g) {
    if (g.night) nightDraw(g);
    if (g.exh > 0.05 && !g.inner) { cx.save(); cx.globalAlpha = g.exh; cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; R('rgba(24,20,37,.82)', 110, 84, 100, 16); cx.fillStyle = '#8be9fd'; cx.fillText(tr('ВЫДОХ'), W / 2, 88); cx.restore(); }
    if (g.dedSc) dedDraw(g);
    if (g.inner) innerDraw(g);
  }
  function fx3Down() { var g = G; if (!g || SIM) return false; if (g.dedSc) return true; if (!g.inner) return false; if (!(g.inner.out > 0)) g.inner.down = performance.now(); return true; }
  function fx3Up() {
    var g = G; if (!g || SIM) return false; if (g.dedSc) return true; if (!g.inner) return false; var I = g.inner; if (!I.down || I.out > 0) { I.down = null; return true; }
    var d = performance.now() - I.down; I.down = null;
    if (I.hold >= 1) { I.ok = true; I.out = 1.3; SFX.shot(); buzz(20); }
    else if (d < 260) { I.taps++; I.msg = 1.6; innerWord(I); innerWord(I); I.hold = 0; buzz(30); SFX.bad(); }
    return true;
  }
  function fx3Fin(g, r, m) {
    micClose(); if (SIM || m.record) return;
    if (m.id >= 5) { S.coldRow = r.hot === 0 ? (S.coldRow || 0) + 1 : 0; if (S.coldRow >= 3 && !S.night) { S.night = 1; g.nightNew = true; } }
  }
  function fx3Result(g, r, m) {
    if (SIM || m.record) return ''; var h = '', sid = m.id;
    if (g.innerRes) h += '<p class="line">Внутренний лёд: ' + (g.innerRes.ok ? 'ты пропустил голос мимо и бросил. Ушло ' + g.innerRes.sec + ' с' : 'голос оказался сильнее. Он вернётся, и ты будешь готов') + (g.innerRes.taps ? '. Отбивал слова: ' + g.innerRes.taps + '. Их становилось только больше' : '') + '.</p>';
    if (g.dedRes) h += '<p class="line">Теперь ты Дед: голова Новенького после твоих слов ' + g.dedRes.h + '%. ' + (g.dedRes.c > 0 ? 'Он забил.' : g.dedRes.c < 0 ? 'Он получил удаление.' : 'Он доиграл смену.') + '</p>';
    if (g.exhS >= 1) h += '<p class="line">Настоящий выдох: ' + Math.round(g.exhS) + ' с. Голова остывала от твоего дыхания.</p>';
    if (g.nightNew) h += '<section class="panel"><p class="lead">Штанга, шёпотом: «Три матча с холодной головой. Приходи вечером за гаражи. Только никому».</p><button class="opt" type="button" data-act="night"><b>НА ДВОР ▶</b></button></section>';
    if (fearGet() == null && sid < 20) h += fearPanel();
    if (g.hotSeen && S.mic == null && sid >= 2) h += '<section class="panel" id="micbox"><p class="lead">Дед: «Голова сегодня горела. Попробуй остудить её по-настоящему: поднеси телефон и медленно выдохни».</p><p class="note">Нужен микрофон. Сначала спроси разрешения у родителя. Звук не записывается и не уходит с телефона. Кнопка фокуса работает как раньше.</p><button class="opt" type="button" data-act="micon"><b>ВКЛЮЧИТЬ ВЫДОХ</b></button><button class="opt" type="button" data-act="micno"><b>НЕ НАДО</b></button></section>';
    return h;
  }
  function micAsk(box) {
    micOpen(function (ok) { S.mic = !!ok; save(); if (ok && !G) micClose();
      if (box) box.innerHTML = hx('<p class="lead">' + (ok ? 'Выдох включён. Когда голова горит, медленно выдохни в телефон. Короткий резкий выдох не считается.' : 'Микрофон здесь недоступен. Кнопка фокуса работает как раньше. Включить выдох можно в настройках.') + '</p>'); });
  }
  function fx3Act(a, el) {
    if (a === 'fear') { fearSet(+el.getAttribute('data-i')); var fb = document.getElementById('fearbox'); if (fb) fb.innerHTML = hx('<p class="lead">Дед: «Запомнил. Никому не скажу. Этот голос ещё придёт. Будем готовы».</p>'); return true; }
    if (a === 'micon') { micAsk(document.getElementById('micbox')); return true; }
    if (a === 'micno') { S.mic = false; save(); var mb = document.getElementById('micbox'); if (mb) mb.innerHTML = hx('<p class="note">Хорошо. Включить выдох можно в настройках.</p>'); return true; }
    if (a === 'mictgl') { if (S.mic === true) { S.mic = false; micClose(); save(); settings(); } else micOpen(function (ok) { S.mic = !!ok; save(); micClose(); settings(); if (!ok) { var n = document.createElement('p'); n.className = 'note'; n.textContent = 'Микрофон здесь недоступен.'; var st = document.getElementById('stage'); if (st) st.appendChild(n); } }); return true; }
    if (a === 'ded') { dedPick(+el.getAttribute('data-i')); return true; }
    if (a === 'dedend') { dedEnd(); return true; }
    if (a === 'night') { nightGo(); return true; }
    return false;
  }
  function nightBtn() { return S.night ? '<button class="opt" type="button" data-act="night"><b>ДВОР ЗА ГАРАЖАМИ ▶</b></button>' : ''; }
  function micBtn() { return '<button class="opt" type="button" data-act="mictgl"><b>' + (S.mic === true ? 'НАСТОЯЩИЙ ВЫДОХ: ВКЛЮЧЁН. Микрофон слушает только громкость' : 'НАСТОЯЩИЙ ВЫДОХ: ВЫКЛЮЧЕН. Нужен микрофон и разрешение родителя') + '</b></button>'; }
