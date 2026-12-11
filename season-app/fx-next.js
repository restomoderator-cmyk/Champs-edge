  /* ---------- волна 1 фишек: «Зона», пальцы, судья, темнота, арена растёт, диктор, сирена, газета ---------- */
  var DK = null;
  // всё, что живёт поверх хода матча: окно злости, отложенная отмена гола, слежка после неё, вспышки в темноте
  function fxPre(dt) {
    var g = G; if (!g || SIM) return;
    if (g.rageWin > 0) g.rageWin -= dt;
    if (g.judgeP > 0 && g.pause <= 0 && !g.fight) {
      g.judgeP -= dt;
      if (g.judgeP <= 0) { g.judgeP = 0; if (!g.done && !g.so) judgeCall(g); }
    }
    if (g.judgeT > 0 && g.pause <= 0) {
      g.judgeT -= dt; if (g.heat >= 0.66) g.judge.hot += dt;
      if (g.judgeT <= 0) judgeEnd(g);
    }
    if (g.dark) { g.darkFl = (g.darkFl == null ? 3 : g.darkFl) - dt; if (g.darkFl <= -0.3) g.darkFl = 2.5 + Math.random() * 3; }
    if (g.heat >= 0.8 && g.pause <= 0) { g.hb = (g.hb || 0) - dt; if (g.hb <= 0) { g.hb = 0.42; buzz(10); } }
  }
  // «Зона»: холодная голова и полный фокус замедляют время. Не больше 1.4 с на одно владение
  function zoneK(dt) {
    var g = G; if (!g || SIM) return 1;
    if (g.puck.s !== 'ready') g.zoneLeft = 1.4;
    var on = SID(M.id) >= 6 && !g.so && !g.fight && g.pause <= 0 && g.puck.s === 'ready' && !!PR && g.breath >= 0.95 && g.heat < 0.2 && g.zoneLeft > 0;
    if (on) {
      g.zoneLeft -= dt; g.zoneA = Math.min(1, (g.zoneA || 0) + dt * 5); g.zoneN = (g.zoneN || 0) + dt;
      g.zhb = (g.zhb || 0) - dt; if (g.zhb <= 0) { g.zhb = 0.9; buzz([16, 110, 10]); if (S.sound) beep([[62, 0.06, 'sine'], [48, 0.09, 'sine']], 0.16); }
      if (!S.zoneSeen) { S.zoneSeen = 1; save(); say('ЗОНА', '#2ce8f5', 1.6, 'ХОЛОДНАЯ ГОЛОВА И ФОКУС: ВРЕМЯ ЗАМЕДЛИЛОСЬ'); }
    } else { g.zoneA = Math.max(0, (g.zoneA || 0) - dt * 4); g.zhb = 0; }
    return 1 - 0.42 * (g.zoneA || 0);
  }
  function fxDraw(g) {
    var cy = g.py - (g.cam || 0) + 10, cxp = g.px + 12, vg;
    if (g.dark) darkDraw(g, cxp, cy);
    if (g.zoneA > 0) {
      vg = cx.createRadialGradient(cxp, cy, 45, cxp, cy, 210); vg.addColorStop(0, 'rgba(8,12,34,0)'); vg.addColorStop(1, 'rgba(8,12,34,' + (0.9 * g.zoneA).toFixed(2) + ')');
      cx.fillStyle = vg; cx.fillRect(-EX, 0, W + 2 * EX, H);
      cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = 'rgba(44,232,245,' + (0.9 * g.zoneA).toFixed(2) + ')'; if (u3Is('top', 'zone')) cx.fillText(tr('ЗОНА'), W / 2, 10);
    }
    if (g.heat >= 0.66 && !M.blind && g.pause <= 0 && !g.so) {
      var hk = (g.heat - 0.66) / 0.34, pu = 0.5 + 0.5 * Math.sin(g.T * 9), r0 = 170 - 80 * hk - 8 * pu;
      vg = cx.createRadialGradient(cxp, cy, r0, cxp, cy, r0 + 190); vg.addColorStop(0, 'rgba(60,6,12,0)'); vg.addColorStop(1, 'rgba(60,6,12,' + (0.35 + 0.4 * hk).toFixed(2) + ')');
      cx.fillStyle = vg; cx.fillRect(-EX, 0, W + 2 * EX, H);
    }
  }
  // матч в темноте: круг света вокруг игрока, шире при холодной голове; вспышки с трибун
  var DKH = null;
  function darkDraw(g, x, y) {
    // маска темноты в четверть размера, пятно света заготовлено один раз: на слабом телефоне это в разы дешевле
    if (!DK) DK = document.createElement('canvas'); var dw = Math.ceil(cv.width / 4), dh = Math.ceil(cv.height / 4); if (DK.width !== dw || DK.height !== dh) { DK.width = dw; DK.height = dh; }
    if (!DKH) { DKH = document.createElement('canvas'); DKH.width = DKH.height = 64; var hc = DKH.getContext('2d'), q = hc.createRadialGradient(32, 32, 32 * 0.45, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); hc.fillStyle = q; hc.fillRect(0, 0, 64, 64); }
    var d = DK.getContext('2d'), fl = g.darkFl < 0 ? 1 + g.darkFl / 0.3 : 0, a = 0.95 - 0.6 * Math.max(0, fl), rad = 48 + 84 * (1 - Math.min(1, g.heat));
    d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = 1; d.globalCompositeOperation = 'copy'; d.fillStyle = 'rgba(6,5,14,' + a.toFixed(2) + ')'; d.fillRect(0, 0, dw, dh);
    d.setTransform(0.25, 0, 0, 0.25, 0, 0); d.globalCompositeOperation = 'destination-out';
    function hole(hx, hy, r, k) { d.globalAlpha = k; d.drawImage(DKH, hx + EX - r, hy - r, r * 2, r * 2); }
    hole(x, y, rad, 1); hole(W / 2, 66 - (g.cam || 0), 46, 0.55);
    var p = g.puck; if (p && p.s === 'fly') hole(p.x, p.y - (g.cam || 0), 26, 0.9);
    cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = true; cx.drawImage(DK, 0, 0, cv.width, cv.height); cx.restore();
  }
  function fxSeg(i) {
    var g = G; if (!g || SIM) return;
    if (M.oid === 18 && i === 2) { g.dark = 1; g.darkK = 0.8; log(M.id, 'dark'); say('СВЕТ ПОГАС', '#fee761', 2.6, 'ХОЛОДНАЯ ГОЛОВА ВИДИТ ДАЛЬШЕ'); }
  }
  // игра читает пальцы: семь быстрых ударов по экрану сразу после неудачи греют голову (V121: пять набирал и аккуратный игрок двумя пальцами), не чаще раза за период. Три касания за секунду бывают и у спокойного быстрого игрока (видео тестировщика 5 декабря)
  function rageTap() {
    var g = G; if (!g || SIM || SID(M.id) < 5 || g.so || g.fight || g.pause > 0 || !(g.rageWin > 0) || g.puck.s === 'ready') return;
    var now = g.T; g.rageT = (g.rageT || []).filter(function (t) { return now - t < 1.2; }); g.rageT.push(now);
    if (g.rageSeg === g.seg) { g.rageT = []; return; } /* V121: не больше одного раза за период */
    if (g.rageT.length >= 7) { g.rageT = []; g.rageSeg = g.seg; g.rage = (g.rage || 0) + 1; var w = g.rageWin; heatUp(0.07, 'rage'); g.rageWin = w; log(M.id, 'rage', { n: g.rage }); say('СТЕКЛО НЕ ВИНОВАТО', '#e43b44', 1.5, 'ТЫ КОЛОТИШЬ ПО ЭКРАНУ: ГОЛОВА ГРЕЕТСЯ'); }
  }
  // несправедливый судья: один раз за путь, в дерби, во втором периоде. Игра 20 секунд смотрит, что ты сделаешь
  function fxGoal(g) {
    if (SIM) return;
    if (!S.judge && M.oid === 7 && g.seg === 1 && !g.so && !g.judgeP && g.segLen - g.t > 7) g.judgeP = 1.6;
    if (S.horn && S.horn.length && S.sound) setTimeout(function () { hornPlay(S.horn); }, 320);
    if (S.sound && S.voice !== false && !M.noise && SID(M.id) >= 2 && window.speechSynthesis && window.SpeechSynthesisUtterance) {
      try { if (!speechSynthesis.speaking) { var u = new SpeechSynthesisUtterance('Гол! Номер ' + (S.num || '9') + ', ' + nickNow() + '!'); u.lang = 'ru-RU'; u.rate = 1.1; u.pitch = 0.8; u.volume = 0.9; speechSynthesis.speak(u); } } catch (e) {}
    }
  }
  function judgeCall(g) {
    S.judge = 1; save(); g.you = Math.max(0, g.you - 1); crowdMood(-1.6); g.wave = 0; g.chant = 0; g.cheer = 0;
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    heatUp(0.3, 'judge'); g.rageWin = 4; g.judgeT = 20; g.judge = { hot: 0, rage0: g.rage || 0 }; log(M.id, 'judge');
    g.pause = 3; g.pauseHold = true; g.pauseAge = 0; g.pauseText = ['ГОЛ ОТМЕНЁН', 'Судья показывает: высоко поднятая клюшка. Клюшка была на льду, гол чистый. Чужие трибуны ревут, соперник смеётся.'];
  }
  function judgeEnd(g) {
    var rg = (g.rage || 0) - g.judge.rage0, cool = g.heat < 0.33 && rg === 0 && g.judge.hot < 6;
    S.jd = { c: cool ? 1 : 0, r: rg, h: Math.round(g.judge.hot) }; g.jdone = S.jd; log(M.id, 'judge_end', S.jd);
    if (cool) { S.trust = Math.min(3, (S.trust || 0) + 1); say('ДОВЕРИЕ +1', '#2ce8f5', 2, 'ГОЛ УКРАЛИ. ГОЛОВУ НЕТ'); } else say(coachNm().toUpperCase() + ' ВИДЕЛ', '#feae34', 2, 'ГОЛ ЗАБРАЛ СУДЬЯ. ГОЛОВУ ТЫ ОТДАЛ САМ');
    save();
  }
  // арена растёт: в начале сезона половина мест пустая, к финалу зал полный; с дерби шарфы и растяжка с номером
  function arenaFill() { return SIM || M.noise ? 1 : Math.min(1, 0.38 + 0.05 * (M.id - 1) + 0.08 * (S.rep || 0)); }
  function fxSeat(q) {
    if ((((q[0] * 7 + q[1] * 13) % 100) + 100) % 100 >= arenaFill() * 100) { R('#232842', q[0], q[1] + 6, 8, 7); return true; }
    if (!M.noise && M.id >= 9 && q[3] === 2) R('#2ce8f5', q[0] - 2, q[1] + 5, 12, 2);
    return false;
  }
  function fxNickOn() { return !SIM && !!M && M.id >= 14 && !M.noise && !(M.id >= 41 && M.id <= 44); } // круг 11: в матчах 41-44 плаката нет, прозвище возвращают афиши после матча 44 // плакат с прозвищем на трибуне справа
  function fxBanners(g) {
    if (SIM || M.id < 9 || (M.noise && M.id < 19)) return;
    cx.save(); cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    R('#181425', 14, -24, 44, 15); R('#ffffff', 15, -23, 42, 13); cx.fillStyle = '#e43b44'; cx.fillText('№' + (S.num || '9'), 36, -16);
    if (fxNickOn()) { var nk = nickNow().toUpperCase() + (g.chant > 0 ? '!' : ''), bw = Math.min(150, nk.length * 8 + 12), bj = g.chant > 0 ? Math.floor(g.T * 6) % 2 : 0; /* V26: когда трибуны скандируют, подпрыгивает этот же плакат, второй таблички с прозвищем нет */ R('#181425', W - 14 - bw, -24 - bj, bw, 15); R('#fee761', W - 13 - bw, -23 - bj, bw - 2, 13); cx.fillStyle = '#181425'; cx.fillText(nk, W - 14 - bw / 2, -16 - bj); }
    cx.restore();
  }
  // своя сирена гола: до четырёх звуков
  var HORN = [['НИЗ', [110, 0.26, 'sawtooth']], ['ВЕРХ', [220, 0.22, 'sawtooth']], ['БУМ', [70, 0.12, 'square']], ['ДЗЫНЬ', [880, 0.14, 'triangle']]];
  function hornPlay(a) { try { beep(a.map(function (i) { return HORN[i][1]; }), 0.1); } catch (e) {} }
  function hornScreen() {
    view = 'horn'; var a = S.horn || [];
    screen('СИРЕНА', '<span class="tag">ТВОЯ СИРЕНА ГОЛА</span><h1 class="h1">СОБЕРИ СВОЮ</h1><p class="lead">До четырёх звуков. Арена сыграет их после каждого твоего гола.</p>' +
      '<section class="panel"><h2 class="h2">' + (a.length ? a.map(function (i) { return HORN[i][0]; }).join(' · ') : 'ПОКА ПУСТО') + '</h2></section>' +
      HORN.map(function (h, i) { return '<button class="opt" type="button" data-act="hornadd" data-k="' + i + '"' + (a.length >= 4 ? ' disabled' : '') + '><b>+ ' + h[0] + '</b></button>'; }).join(''),
      '<button class="btn" type="button" data-act="hornplay">ПОСЛУШАТЬ</button><button class="btn btn--ghost" type="button" data-act="hornclr">СБРОСИТЬ</button><button class="btn btn--ghost" type="button" data-act="settings">ГОТОВО</button>');
  }
  function fxAct(a, el) {
    if (a === 'hornset') { hornScreen(); return true; }
    if (a === 'hornadd') { S.horn = (S.horn || []).concat([+el.getAttribute('data-k')]).slice(0, 4); save(); hornPlay([S.horn[S.horn.length - 1]]); hornScreen(); return true; }
    if (a === 'hornplay') { if (S.horn && S.horn.length) hornPlay(S.horn); return true; }
    if (a === 'hornclr') { S.horn = []; save(); hornScreen(); return true; }
    if (a === 'paper') { var pb = document.getElementById('paperbox'); if (el.getAttribute('data-b') === 'res' && pb && S.paper) pb.innerHTML = imgBox(paperImg(), S.paper.h, 'gazeta'); else paperScreen('home'); return true; }
    return false;
  }
  // строка Деда в итоге матча и кнопка газеты
  function fxResult(g, r, m) {
    var h = '';
    if (g.jdone) h += '<p class="line">' + (g.jdone.c ? 'Тебе отменили чистый гол. За двадцать секунд ты остыл и вернулся в игру. ' + coachNm(m.id) + ': «Гол украли. Голову нет».' : 'Тебе отменили чистый гол. ' + coachNm(m.id) + ': «Гол забрал судья. Голову ты отдал сам. В следующий раз считай до трёх».') + '</p>';
    if (g.rage) h += '<p class="line">' + coachNm(m.id) + ': «Ты ' + g.rage + ' ' + (g.rage === 1 ? 'раз' : g.rage < 5 ? 'раза' : 'раз') + ' колотил по стеклу после неудачи. Я видел. Стекло не виновато».</p>';
    if (g.zoneN > 0.5) h += '<p class="line">В зоне: ' + g.zoneN.toFixed(1) + ' с. Это то, что даёт холодная голова.</p>';
    if (!m.record && S.paper && S.paper.id === m.id) h += '<button class="opt" type="button" data-act="paper" data-b="res"><b>УТРЕННЯЯ ГАЗЕТА ▶</b></button><div id="paperbox"></div>';
    return h;
  }
  function paperMake(g, r, m) {
    if (SIM || m.record) return; var nk = nickNow().toUpperCase(), tm = (m.myTeam || TEAM).toUpperCase(), rv = m.team.toUpperCase(), win = r.you > r.riv, h;
    if (win && g.buzzWin) h = nk + ' ВЫРВАЛ ПОБЕДУ С СИРЕНОЙ';
    else if (win && r.you - r.riv >= 4) h = '«' + tm + '» - «' + rv + '»: РАЗГРОМ';
    else if (win && g.endHow) h = 'ПОБЕДА' + g.endHow + ': ' + nk + ' НЕ ДРОГНУЛ';
    else if (win && r.hot < 3) h = 'ЛЕДЯНАЯ ГОЛОВА: ' + nk + ' БЕРЁТ СВОЁ';
    else if (win) h = '«' + tm + '» - «' + rv + '»: ПОБЕДА';
    else if (r.hot >= 15) h = '«' + tm + '» - «' + rv + '»: ПОРАЖЕНИЕ. ГОРЯЧИЕ ГОЛОВЫ ПОДВЕЛИ';
    else h = '«' + tm + '» - «' + rv + '»: ПОРАЖЕНИЕ, НО БОЙ ШЁЛ ДО СИРЕНЫ';
    S.paper = { id: m.id, h: h, sc: r.you + ' : ' + r.riv, t: tm + ' · ' + rv, s: '№ ' + (S.num || '9') + ' ' + nk + ': голов ' + (r.goals || 0) + ', идеальных бросков ' + (r.tops || 0) + ', секунд с горячей головой ' + (r.hot || 0) + '.', n: m.name };
  }
  function paperImg() {
    var P = S.paper, c = document.createElement('canvas'); c.width = 480; c.height = 600; var x = c.getContext('2d');
    function wr(t, y, lh, mw) { var line = ''; t.split(' ').forEach(function (w) { var tl = line ? line + ' ' + w : w; if (x.measureText(tl).width > mw && line) { x.fillText(line, 240, y); y += lh; line = w; } else line = tl; }); if (line) { x.fillText(line, 240, y); y += lh; } return y; }
    x.fillStyle = '#e8e2d0'; x.fillRect(0, 0, 480, 600); x.fillStyle = '#181425'; x.fillRect(0, 0, 480, 8); x.fillRect(0, 592, 480, 8); x.fillRect(0, 0, 8, 600); x.fillRect(472, 0, 8, 600);
    x.textAlign = 'center'; x.textBaseline = 'top'; x.font = '22px "Press Start 2P", monospace'; x.fillText('ЛЕДОВЫЙ ВЕСТНИК', 240, 34);
    x.fillRect(30, 70, 420, 4); x.fillRect(30, 78, 420, 1); x.font = '8px "Press Start 2P", monospace'; x.fillText('ЮНИОРСКАЯ ЛИГА · ' + P.n, 240, 88); x.fillRect(30, 104, 420, 1);
    x.font = '20px "Press Start 2P", monospace'; var y = wr(P.h, 130, 32, 410);
    x.fillStyle = '#181425'; x.fillRect(60, y + 14, 360, 120); x.fillStyle = '#fee761'; x.font = '56px "Press Start 2P", monospace'; x.fillText(P.sc, 240, y + 34); x.font = '8px "Press Start 2P", monospace'; x.fillStyle = '#ffffff'; x.fillText(P.t, 240, y + 108);
    x.fillStyle = '#181425'; x.font = '10px "Press Start 2P", monospace'; y = wr(P.s, y + 164, 20, 400);
    x.fillRect(30, 548, 420, 1); x.font = '8px "Press Start 2P", monospace'; x.fillText('СЕЗОН · ГРАНИ ЧЕМПИОНОВ', 240, 560);
    return c.toDataURL('image/png');
  }
  function paperScreen(back) {
    if (!S.paper) return; view = 'paper'; var src = paperImg();
    screen('ГАЗЕТА', '<span class="tag">УТРЕННЯЯ ГАЗЕТА</span>' + imgBox(src, S.paper.h, 'gazeta') +
      '',
      back === 'res' ? '<button class="btn btn--ghost" type="button" data-act="after" data-m="' + S.paper.id + '">ДАЛЬШЕ ▶</button>' : '<button class="btn btn--ghost" type="button" data-act="stars">НАЗАД</button>');
  }
  function paperBtn() { return S.paper ? '<button class="opt" type="button" data-act="paper"><b>УТРЕННЯЯ ГАЗЕТА: ' + esc(S.paper.h) + '</b></button>' : ''; }
