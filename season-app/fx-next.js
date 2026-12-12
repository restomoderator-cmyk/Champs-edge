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
    /* круг 13: кнопка «Метеор» стоит в левом (у левши в правом) верхнем углу и закрывала плакат с номером: при кнопке плакаты встают сбоку от неё */
    var pb = typeof P3BOX !== 'undefined' ? P3BOX : null, nbx = pb && pb[0] < W / 2 ? Math.max(14, Math.round(pb[2] + 6)) : 14, nkR = pb && pb[0] >= W / 2 ? Math.min(W - 14, Math.round(pb[0] - 6)) : W - 14;
    R('#181425', nbx, -24, 44, 15); R('#ffffff', nbx + 1, -23, 42, 13); cx.fillStyle = '#e43b44'; cx.fillText('№' + (S.num || '9'), nbx + 22, -16);
    if (fxNickOn()) { var nk = nickNow().toUpperCase() + (g.chant > 0 ? '!' : ''), bw = Math.min(150, nk.length * 8 + 12), bj = g.chant > 0 ? Math.floor(g.T * 6) % 2 : 0; /* V26: когда трибуны скандируют, подпрыгивает этот же плакат, второй таблички с прозвищем нет */ R('#181425', nkR - bw, -24 - bj, bw, 15); R('#fee761', nkR + 1 - bw, -23 - bj, bw - 2, 13); cx.fillStyle = '#181425'; cx.fillText(nk, nkR - bw / 2, -16 - bj); }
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
  // круг 12: газета с фото лучшего момента и заголовком о том, что сделал герой. Фото собирается из записи лучшего гола (g.best), а драка, празднование
  // и бросок в вратаря рисуются схемой из тех же фигурок. В сохранении лежит один кадр (координаты), форма обеих команд и подпись
  function paperMake(g, r, m) {
    if (SIM || m.record) return; var nk = nickNow().toUpperCase(), tm = (m.myTeam || TEAM).toUpperCase(), rv = m.team.toUpperCase(), win = r.you > r.riv, h, sub, gl = r.goals || 0, b = g.best, ph = null, k;
    if (win && g.buzzWin) sub = nk + ' ВЫРВАЛ ПОБЕДУ С СИРЕНОЙ';
    else if (win && r.you - r.riv >= 4) sub = '«' + tm + '» - «' + rv + '»: РАЗГРОМ';
    else if (win && g.endHow) sub = 'ПОБЕДА' + g.endHow + ': ' + nk + ' НЕ ДРОГНУЛ';
    else if (win && r.hot < 3) sub = 'ЛЕДЯНАЯ ГОЛОВА: ' + nk + ' БЕРЁТ СВОЁ';
    else if (win) sub = '«' + tm + '» - «' + rv + '»: ПОБЕДА';
    else if (r.hot >= 15) sub = '«' + tm + '» - «' + rv + '»: ПОРАЖЕНИЕ. ГОРЯЧИЕ ГОЛОВЫ ПОДВЕЛИ';
    else sub = '«' + tm + '» - «' + rv + '»: ПОРАЖЕНИЕ, НО БОЙ ШЁЛ ДО СИРЕНЫ';
    var dk = (g.dekeG || 0) > 0 && typeof dekeLabel === 'function' ? dekeLabel() : '';
    if (win && g.buzzWin && b) { h = nk + ' ЗАБИЛ С СИРЕНОЙ, И ПОБЕДА ВАША'; sub = '«' + tm + '» - «' + rv + '»: ' + (r.you - r.riv >= 4 ? 'РАЗГРОМ' : 'ПОБЕДА'); k = 'goal'; }
    else if (dk && b) { h = nk + ' ПРОВЁЛ ФИНТ «' + dk + '», И ШАЙБА В СЕТКЕ'; k = 'goal'; }
    else if (gl >= 3 && b) { h = 'ХЕТ-ТРИК: ' + nk + ' ЗАБИЛ ' + (gl === 3 ? 'ТРИЖДЫ' : gl === 4 ? 'ЧЕТЫРЕЖДЫ' : gl + ' ГОЛОВ') + ' ЗА МАТЧ'; k = 'goal'; }
    else if (g.fightWin) { h = 'ДРАКА У БОРТА: ' + nk + ' НЕ ДАЛ СЕБЯ В ОБИДУ'; k = 'fight'; }
    else if (gl >= 1 && b && b.top) { h = nk + ' ПОЛОЖИЛ ШАЙБУ ПОД САМУЮ ПЕРЕКЛАДИНУ'; k = 'goal'; }
    else if (gl >= 1 && b && (g.oneGoals || 0) > 0) { h = nk + ' ЗАБИЛ В КАСАНИЕ, ВРАТАРЬ НЕ УСПЕЛ'; k = 'goal'; }
    else if (gl >= 2 && b) { h = nk + ' ЗАБИЛ ДВАЖДЫ'; k = 'goal'; }
    else if (gl === 1 && b) { h = win ? nk + ' ЗАБИЛ, И «' + tm + '» ПОБЕДИЛИ' : nk + ' ЗАБИЛ, НО ЭТОГО НЕ ХВАТИЛО'; k = 'goal'; }
    else if ((r.asst || 0) >= 1) { h = 'ГОЛЕВОЙ ПАС: ' + nk + ' ОТДАЛ, ПАРТНЁР ЗАБИЛ'; k = 'cele'; }
    else if (g.fought) { h = 'ДРАКА У БОРТА: ' + nk + ' ПРОИГРАЛ, НО НЕ СПРЯТАЛСЯ'; k = 'fight'; }
    else if (win) { h = sub; sub = nk + ' РАДУЕТСЯ ВМЕСТЕ С КОМАНДОЙ'; k = 'cele'; }
    else { h = sub; sub = nk + ' БРОСАЛ, НО ВРАТАРЬ БЫЛ ПРОТИВ'; k = 'shot'; }
    try { var kt = (g.kit && g.kit.me) ? { me: g.kit.me, rv: g.kit.rv } : null, F = null, tr = [];
      if (k === 'goal' && b && b.fr && b.fr.length) { var L = b.fr[b.fr.length - 1]; F = { px: L.px, py: L.py, gx: L.gx, d: (L.d || []).slice(0, 4), c: L.c, m: L.m, k: L.k };
        b.fr.slice(-8).forEach(function (q) { if (q.k && q.f) tr.push([Math.round(q.k[0]), Math.round(q.k[1])]); }); }
      ph = { k: F ? 'goal' : k === 'goal' ? 'cele' : k, f: F, tr: tr, top: !!(b && b.top), per: b ? b.per : Math.min(3, (g.seg || 0) + 1), sc: b ? b.score : r.you + ':' + r.riv, kit: kt, hood: !!(g.fight && g.fight.hood) }; } catch (e) { ph = null; }
    S.paper = { id: m.id, h: h, sub: sub, ph: ph, sc: r.you + ' : ' + r.riv, t: tm + ' · ' + rv, s: '№ ' + (S.num || '9') + ' ' + nk + ': голов ' + (r.goals || 0) + ', идеальных бросков ' + (r.tops || 0) + ', секунд с горячей головой ' + (r.hot || 0) + '.', n: m.name };
  }
  // фото: кадр 420 на 210. Каток рисуется так же, как в повторе гола; фигурки в форме тех команд, что играли
  function paperPhoto(P) {
    var Q = P.ph, cv = document.createElement('canvas'); cv.width = 420; cv.height = 210; var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    var kt = Q.kit || { me: { j: '#e43b44', d: '#9e2835', t: '#ffffff' }, rv: { j: '#3b55b8', d: '#1b2a6b', t: '#feae34' } };
    var me = typeof kitSpr === 'function' ? kitSpr(kt.me) : spr.me, df = typeof kitSpr === 'function' ? kitSpr(kt.rv) : spr.def, gk = kt.rv.j;
    var f = Q.f || ({ goal: null, fight: { px: 150, py: 300, d: [[166, 290]], m: null, gx: 138, k: null }, cele: { px: 140, py: 150, d: [], m: [186, 160], gx: 150, k: [168, 62] }, shot: { px: 176, py: 182, d: [[94, 150]], m: null, gx: 138, k: null } })[Q.k] || { px: 160, py: 200, d: [], gx: 138 };
    // герой бросал издалека: дальняя часть катка в кадре сжимается, чтобы ворота и бросивший поместились в одно фото
    if (Q.k === 'goal') { var mxY = Math.max(f.py, f.m && Math.abs(f.m[1] - f.py) < 160 ? f.m[1] : 0); if (mxY > 172) { var kq = (172 - 110) / (mxY - 110), /* круг 13: кадр уже, каток занимает почти всю ширину фото */ Y = function (y) { return y > 110 ? 110 + (y - 110) * kq : y; };
      f = { px: f.px, py: Y(f.py), gx: f.gx, d: (f.d || []).map(function (q) { return [q[0], Y(q[1] + 15) - 15]; }), c: f.c ? [f.c[0], Y(f.c[1])] : null, m: f.m ? [f.m[0], Y(f.m[1])] : null, k: f.k ? [f.k[0], Y(f.k[1])] : null }; Q = { k: Q.k, tr: (Q.tr || []).map(function (q) { return [q[0], Y(q[1])]; }), top: Q.top }; } }
    if (f.m && Math.abs(f.m[1] - f.py) >= 160) f = { px: f.px, py: f.py, gx: f.gx, d: f.d, c: f.c, m: null, k: f.k };
    var ys = [f.py].concat(f.m ? [f.m[1]] : []), top = Q.k === 'fight' ? f.py - 70 : 26, bot = Math.max(Math.max.apply(null, ys) + 40, top + 130), hh = bot - top, ww = hh * 2;
    var cxm = Q.k === 'fight' ? f.px + 30 : (f.px + 160) / 2, x0 = ww >= 320 ? 160 - ww / 2 : Math.max(0, Math.min(320 - ww, cxm - ww / 2)), sc = 420 / ww;
    c.fillStyle = '#181425'; c.fillRect(0, 0, 420, 210); c.setTransform(sc, 0, 0, sc, -x0 * sc, -top * sc);
    function Rr(col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function man(im, x, y, flip, a) { if (!im) return; c.save(); c.globalAlpha = a || 1; if (flip) { c.translate(Math.round(x) + 51, 0); c.scale(-1, 1); c.drawImage(im, 0, Math.round(y - 27), 51, 54); } else c.drawImage(im, Math.round(x - 25), Math.round(y - 27), 51, 54); c.restore(); }
    Rr('#dfe9f5', 0, -40, 320, 900); Rr('#2b2946', -400, -40, 400, 900); Rr('#2b2946', 320, -40, 400, 900);
    /* круг 13: по бокам кадра не серые поля, а борт и трибуна */
    for (var sx2 = 0; sx2 < 2; sx2++) { for (var sr = 0; sr < 40; sr++) for (var sc2 = 0; sc2 < 12; sc2++) { var sd2 = Math.sin((sr + 1) * 37.7 + sc2 * 91.3 + sx2 * 5) * 1000; sd2 = sd2 - Math.floor(sd2); if (sd2 < 0.2) continue; var fx2 = sx2 ? 338 + sc2 * 13 + (sr % 2) * 6 : -24 - sc2 * 13 - (sr % 2) * 6, fy2 = -30 + sr * 16; Rr(['#e43b44', '#feae34', '#f4f4f4', '#2ce8f5', '#3b55b8', '#63c74d'][Math.floor(sd2 * 6)], fx2, fy2 + 6, 9, 9); Rr(sd2 > 0.55 ? '#f2c9a0' : '#d9a066', fx2 + 2, fy2, 5, 5); }
      Rr('#f4f4f4', sx2 ? 320 : -8, -40, 8, 900); Rr('#fee761', sx2 ? 320 : -2, -40, 2, 900); Rr('#181425', sx2 ? 328 : -10, -40, 2, 900); }
    Rr('#181425', -400, -40, 1120, 48);
    Rr('#e43b44', 0, 80, 320, 3); Rr('#0099db', 0, 400, 320, 5); Rr('#bcd3ee', 102, 83, 116, 54); Rr('#e43b44', 102, 135, 116, 2); c.strokeStyle = 'rgba(228,59,68,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(160, 300, 44, 0, 6.3); c.stroke();
    Rr('#ffffff', NET_L, 48, NET_R - NET_L, 32); for (var i = 0; i < 6; i++) Rr('#c0cbdc', NET_L + 6 + i * 16, 48, 1, 32); Rr('#e43b44', NET_L - 4, 44, NET_R - NET_L + 8, 4); Rr('#e43b44', NET_L - 4, 44, 4, 38); Rr('#e43b44', NET_R, 44, 4, 38);
    /* круг 13: вратарь на фото тот же, что на льду: клюшка и блин, ловушка, щитки, маска с решёткой. После гола героя он присел */
    var gx = f.gx == null ? 138 : f.gx; c.save(); if (Q.k === 'cele') { c.translate(0, 96); c.scale(1, 0.62); c.translate(0, -96); }
    Rr(OUT, gx - 4, 80, 4, 22); Rr('#b86f50', gx - 3, 81, 2, 20); Rr(OUT, gx - 4, 98, 20, 5); Rr('#b86f50', gx - 3, 99, 18, 3);
    Rr(OUT, gx - 1, 66, GW + 2, 30); Rr(gk, gx, 67, GW, 14); Rr('#ffffff', gx, 81, GW, 14); Rr('#feae34', gx, 79, GW, 2); Rr(OUT, gx + 21, 81, 2, 14); Rr('#c0cbdc', gx + 2, 92, 17, 2); Rr('#c0cbdc', gx + 25, 92, 17, 2);
    Rr(OUT, gx - 8, 70, 10, 15); Rr('#feae34', gx - 7, 71, 8, 13); Rr('#b86f50', gx - 7, 71, 8, 2);
    Rr(OUT, gx + GW - 2, 68, 11, 12); Rr('#c0cbdc', gx + GW - 1, 69, 9, 10); Rr(OUT, gx + GW + 2, 71, 4, 5); Rr('#8b9bb4', gx + GW + 3, 72, 2, 3);
    Rr(OUT, gx + 13, 53, 18, 16); Rr('#f4f4f4', gx + 14, 54, 16, 14); Rr(gk, gx + 14, 54, 16, 3);
    Rr(OUT, gx + 16, 59, 12, 7); Rr('#8b9bb4', gx + 17, 60, 10, 5); Rr(OUT, gx + 17, 62, 10, 1); Rr(OUT, gx + 20, 60, 1, 5); Rr(OUT, gx + 23, 60, 1, 5); c.restore();
    (f.d || []).forEach(function (q) { man(df, q[0] + 25, q[1] + 15, Q.k === 'fight'); }); if (f.c) man(df, f.c[0], f.c[1]);
    Q.tr && Q.tr.forEach(function (q, i2) { c.globalAlpha = 0.25 + 0.6 * i2 / Q.tr.length; Rr(Q.top ? '#2ce8f5' : '#8b9bb4', q[0] - 2, q[1] - 2, 4, 4); c.globalAlpha = 1; });
    if (f.m) man(me, f.m[0], f.m[1]); man(me, f.px, f.py);
    if (f.k) { Rr(OUT, f.k[0] - 5, f.k[1] - 3, 10, 6); Rr('#3a4466', f.k[0] - 4, f.k[1] - 2, 8, 3); }
    if (Q.k === 'shot') { Rr(OUT, gx + 34, 66, 10, 8); Rr('#3a4466', gx + 35, 67, 8, 5); Rr(OUT, gx + 38, 70, 6, 4); }
    if (Q.k === 'cele') { [[f.px - 6, f.py - 24], [f.m[0] - 6, f.m[1] - 24]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.rotate(-0.5); Rr(OUT, -2, -26, 5, 30); Rr('#b86f50', -1, -25, 3, 28); c.restore(); });
      for (i = 0; i < 26; i++) Rr(['#fee761', '#e43b44', '#2ce8f5', '#ffffff', '#63c74d'][i % 5], 80 + (i * 37) % 170, top + 8 + (i * 23) % 110, 3, 3); }
    if (Q.k === 'fight') { var bx = f.px + 34, by = f.py - 34; c.fillStyle = '#fee761'; c.beginPath(); for (i = 0; i < 16; i++) { var an = i / 16 * 6.283, rr = i % 2 ? 11 : 24; c.lineTo(bx + Math.cos(an) * rr * 1.4, by + Math.sin(an) * rr); } c.closePath(); c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      c.fillStyle = OUT; c.font = '9px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Q.hood ? 'ОП!' : 'БАЦ!', bx, by + 1);
      [[f.px - 34, f.py + 34, '#3a4466'], [f.px + 92, f.py + 30, '#3a4466'], [f.px + 6, f.py + 40, kt.me.j]].forEach(function (q) { Rr(OUT, q[0] - 1, q[1] - 1, 12, 9); Rr(q[2], q[0], q[1], 10, 7); });
      c.save(); c.translate(f.px - 20, f.py + 30); c.rotate(0.4); Rr(OUT, -1, -1, 46, 5); Rr('#b86f50', 0, 0, 44, 3); c.restore(); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    // газетная печать: цвета чуть выцветают к бумаге, по кадру мелкий растр
    try { var d = c.getImageData(0, 0, 420, 210), q2 = d.data; for (i = 0; i < q2.length; i += 4) { var p4 = i / 4, yy = (p4 / 420) | 0, xx = p4 % 420, l = (q2[i] * 0.3 + q2[i + 1] * 0.59 + q2[i + 2] * 0.11), dot = (xx % 3 === 0 && yy % 3 === 0) ? -14 : 0;
      q2[i] = Math.max(0, Math.min(255, q2[i] * 0.62 + l * 0.2 + 232 * 0.18 + dot)); q2[i + 1] = Math.max(0, Math.min(255, q2[i + 1] * 0.62 + l * 0.2 + 226 * 0.18 + dot)); q2[i + 2] = Math.max(0, Math.min(255, q2[i + 2] * 0.62 + l * 0.2 + 208 * 0.18 + dot)); } c.putImageData(d, 0, 0); } catch (e) {}
    return cv;
  }
  function paperImg() {
    var P = S.paper, PH = P.ph ? 680 : 600, c = document.createElement('canvas'); c.width = 480; c.height = PH; var x = c.getContext('2d');
    function wr(t, y, lh, mw) { var line = ''; t.split(' ').forEach(function (w) { var tl = line ? line + ' ' + w : w; if (x.measureText(tl).width > mw && line) { x.fillText(line, 240, y); y += lh; line = w; } else line = tl; }); if (line) { x.fillText(line, 240, y); y += lh; } return y; }
    x.fillStyle = '#e8e2d0'; x.fillRect(0, 0, 480, PH); x.fillStyle = '#181425'; x.fillRect(0, 0, 480, 8); x.fillRect(0, PH - 8, 480, 8); x.fillRect(0, 0, 8, PH); x.fillRect(472, 0, 8, PH);
    x.textAlign = 'center'; x.textBaseline = 'top'; x.font = '22px "Press Start 2P", monospace'; x.fillText('ЛЕДОВЫЙ ВЕСТНИК', 240, 34);
    x.fillRect(30, 70, 420, 4); x.fillRect(30, 78, 420, 1); x.font = '8px "Press Start 2P", monospace'; x.fillText('ЮНИОРСКАЯ ЛИГА · ' + P.n, 240, 88); x.fillRect(30, 104, 420, 1);
    if (!P.ph) {
      x.font = '20px "Press Start 2P", monospace'; var y = wr(P.h, 130, 32, 410);
      x.fillStyle = '#181425'; x.fillRect(60, y + 14, 360, 120); x.fillStyle = '#fee761'; x.font = '56px "Press Start 2P", monospace'; x.fillText(P.sc, 240, y + 34); x.font = '8px "Press Start 2P", monospace'; x.fillStyle = '#ffffff'; x.fillText(P.t, 240, y + 108);
      x.fillStyle = '#181425'; x.font = '10px "Press Start 2P", monospace'; y = wr(P.s, y + 164, 20, 400);
      x.fillRect(30, 548, 420, 1); x.font = '8px "Press Start 2P", monospace'; x.fillText('СЕЗОН · ГРАНИ ЧЕМПИОНОВ', 240, 560);
      return c.toDataURL('image/png'); }
    x.font = '18px "Press Start 2P", monospace'; var y2 = wr(P.h, 120, 28, 416);
    var py = Math.max(y2 + 8, 186); x.fillRect(26, py, 428, 218); try { x.drawImage(paperPhoto(P), 30, py + 4); } catch (e) {}
    var Q = P.ph; x.font = '8px "Press Start 2P", monospace'; x.textAlign = 'left'; x.fillText('ФОТО: ' + (Q.per || 1) + '-Й ПЕРИОД' + (Q.k === 'goal' ? ', СЧЁТ ' + String(Q.sc || '').replace(':', ' : ') : ''), 30, py + 226); x.textAlign = 'center';
    var yb = py + 248; x.font = '10px "Press Start 2P", monospace'; yb = wr(P.sub || '', yb, 18, 416);
    x.fillStyle = '#181425'; x.fillRect(90, yb + 6, 300, 66); x.fillStyle = '#fee761'; x.font = '30px "Press Start 2P", monospace'; x.fillText(P.sc, 240, yb + 16); x.font = '8px "Press Start 2P", monospace'; x.fillStyle = '#ffffff'; x.fillText(P.t, 240, yb + 56);
    x.fillStyle = '#181425'; x.font = '9px "Press Start 2P", monospace'; wr(P.s, yb + 84, 16, 410);
    x.fillRect(30, PH - 40, 420, 1); x.font = '8px "Press Start 2P", monospace'; x.fillText('СЕЗОН · ГРАНИ ЧЕМПИОНОВ', 240, PH - 30);
    return c.toDataURL('image/png');
  }
  function paperScreen(back) {
    if (!S.paper) return; view = 'paper'; var src = paperImg();
    screen('ГАЗЕТА', '<span class="tag">УТРЕННЯЯ ГАЗЕТА</span>' + imgBox(src, S.paper.h, 'gazeta') +
      '',
      back === 'res' ? '<button class="btn btn--ghost" type="button" data-act="after" data-m="' + S.paper.id + '">ДАЛЬШЕ ▶</button>' : '<button class="btn btn--ghost" type="button" data-act="stars">НАЗАД</button>');
  }
  function paperBtn() { return S.paper ? '<button class="opt" type="button" data-act="paper"><b>УТРЕННЯЯ ГАЗЕТА: ' + esc(S.paper.h) + '</b></button>' : ''; }
