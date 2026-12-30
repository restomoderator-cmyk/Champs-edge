  /* ---------- матч: левый палец ведёт игрока, правый тянет назад, держит (выдох) и отпускает (бросок) ---------- */
  var W = 320, H = 470, NET_L = 110, NET_R = 210, GW = 44, SEG = 35, FLY = 620, GOAL_Y = 84, BREATH = 0.9, CLOCK = 9, ZONE = 392;
  // длинная площадка, камера едет за игроком. Короткая включается в настройках
  var EX = 0, AIMK = 1.15;
  function inZone() { return WH() === H || stick()[1] < 400; }
  // насколько горячая голова ускоряет давление соперника: в первых матчах никак, дальше сильнее
  function HK() { return M.id <= 2 ? 0 : M.id === 3 ? 0.3 : M.id === 4 ? 0.5 : 0.7; }
  function WH() { return S.short ? H : 800 + ((G && G.u4D) || 0); } // O17: защитнику лёд длиннее на свою зону (u4D = 200): атака начинается от своих ворот
  // на время тестов открыты только первые матчи: так правки и проверки идут быстрее. Остальные лежат в коде
  var LIMIT = S.allm ? 99 : 8;
  // откуда начинается атака: у центра; пока идёт обучение первого матча, сразу в зоне, чтобы ворота были видны
  function SY() { return WH() > H && G && G.lesson >= 9 ? (M && M.id === 1 ? 545 : WH() - (G.u4D ? 190 : 120)) : 320; }
  // настройки баланса: одна таблица, по одному числу на матч там, где матчи различаются
  var T = { angK: 3, hum: [0.08, 0.3, 0.05, 0.15], botDumb: 1, bot20: [0.3, 0.5], botPlay: 0.3, gk20: [0.9, 0.5, 0.3], defHold: 1.1, soft: { 2: 0.74, 3: 0.74, 4: 1.08, 7: 0.9, 12: 0.92, 17: 1.2, 18: 1.08, 15: 1.12, 5: 0.85, 6: 0.72, 8: 0.96, 11: 0.82, 13: 0.9, 14: 0.8, 16: 1.14, 19: 1.14, 20: 1.1 /* круг 12: кураж больше не сбрасывается голом соперника, финал пути 1 чуть подтянут */ }, hardK: [1.3, 1.75, 2.2], hardG: 1.15, hardG3: 1.3, easyK: 0.75, playK: 1.52, botLag: [0.1, 0.4], botErr: 0.14, cleanK: 0.686, topK: 1, paceL: 1.25, rateL: 1.6, topV: 1.5, topR: [19, 17, 17, 15], rateK: [0.45, 1.1, 1.22, 1.1], push: [0.04, 0.2, 0.22, 0.2], goalPush: [0, 0.05, 0.05, 0.05], goalT: 2.0, chase: 1.7, gsp: [0.6, 1, 1, 1],
    slapSp: 0.06, seenAdd: 10, dSpread: 0.86, fSpread: 0.85, dTop: 0.7, pierce: 0, dFar: 1.3, dSlap: 1, segT: [25, 35, 35, 35], paceK: [1.3, 1.25, 1.3, 1], chaseM: [null, [0, 28, 32], [26, 32, 36], null] };
  window.__seasonTune = T;
  function tv(k) { var a = T[k]; if (M.tune && k in M.tune) return M.tune[k]; return M.id - 1 < a.length ? a[M.id - 1] : a[a.length - 1]; }
  var G = null, M = null, cv, cx, raf = 0, prev = 0, spr = {}, els = {}, PL = null, PR = null, KEYS = {}, lastL = 0, PL_word = 0;
  function mk(path) { var c = document.createElement('canvas'); c.width = 34; c.height = 36; drawHockeyPlayer(c.getContext('2d'), 2, 3, path, 0, false); return c; }
  function startMatch(id) {
    M = MATCHES[id - 1]; PL = PR = null; if (M.pickG) { var pg = M.pickG(); M.g = pg.g; M.rival = pg.name; } if (tv('chaseM')) M.chase = tv('chaseM');
    G = { seg: 0, t: 0, T: 0, you: 0, riv: 0, px: 160, py: 320, vx: 0, vy: 0, ax: 1, ay: 0, gx: 138, gdir: 1, gfreeze: 0, gspeed: 0,
      heat: 0, noAim: 0, mg: M.g, tip: null, tipQ: [], hN: 0, hSide: 0, hB: 0, hY: 0, topRow: 0, flow: 0, flows: 0, recvAge: 9, oneGoals: 0, mheat: 0, mateHot: 0, losses: 0, noise: 0, nz: 4, shield: 0, trig: 0, hotShots: 0, segShots: 0, segFirst: [], breathK: 1, gheat: 0, breath: 0, over: 0, breathing: false, wasFull: false, core: S.core && id >= 2, coreHot: false,
      puck: { s: 'in', t: 0.5 }, clock: 0, defs: [], ch: null, rivAt: [], rivI: 0, msg: '', sub: '', msgT: 0, msgC: '#fff', parts: [], trail: [], stop: 0, jump: 0, net: 0, flash: 0, shake: 0,
      shots: 0, goals: 0, breathShots: 0, breathGoals: 0, narrow: 0, tops: 0, hot: 0, streak: 0, pause: 0, pauseText: null, done: false, nextSeg: null, afterPause: null,
      rivGoals: [], firstAfter: null, firstAfterBreath: false, lesson: id === 1 && !S.taught ? 0 : 9, l1: 0, l2: 0, leftSec: 0, falseTaps: 0, missRow: 0, breathRow: 0, segLen: SEG, safe: false, grace: 0, l3: 0, strip: id === 1 && !S.done[1], press: 0, rate: 0, mate: { x: 30, y: 300 }, recv: 0, so: null, soPend: null, endHow: '', fast: false, ghost: id === 4 && S.fix, playSeg: 0, finalSeg: true };
    G.u4D = !SIM && typeof u4Zone === 'function' ? u4Zone(M) : 0;
    log(id, 'start');
    spr.me = mk({ jersey: '#e43b44', jerseyDark: '#9e2835', trim: '#ffffff', beard: null, letter: null });
    spr.def = mk({ jersey: '#3b55b8', jerseyDark: '#1b2a6b', trim: '#feae34', beard: null, letter: null });
    spr.ch = id === 2 ? mk({ jersey: '#f77622', jerseyDark: '#b86f50', trim: '#181425', beard: null, letter: null }) : spr.def;
    rebuildMatchDom(); G.rp = !SIM && !!S.done[id];
    var pe = (S.pre && S.pre[id]) || {}; G.heat = pe.heat || 0; G.breathK = pe.breathK || 1;
    if (M.series && !SIM) { S.ser = S.ser || {}; var s0 = S.ser[id]; if (s0 && s0.over) { s0 = S.ser[id] = { w: (M.seriesStart || [0, 0])[0], l: (M.seriesStart || [0, 0])[1], g: 0 }; } if (s0) G.breathK *= 1 + 0.07 * (s0.g || 0); }
    if (M.tired) G.breathK *= 1.15; if (M.startHeat) G.heat = Math.max(G.heat, M.startHeat);
    if (id > 4) { var fm = S.form == null ? 1 : S.form; G.breathK *= 1.07 - 0.07 * fm; G.passK = S.room >= 2 ? 0.85 : S.room === 0 ? 1.1 : 1; G.teamPass = S.room >= 2; G.longEnd = S.trust >= 2; G.crowd = (S.rep || 0) >= 2; G.shortEnd = S.trust === 0; }
    if (typeof chrApply === 'function') chrApply(id);
    if (M.onlySO) { setSeg(0); G.so = { n: 0, you: 0, riv: 0 }; G.defs = []; G.puck = { s: 'wait' }; marks(); G.pause = 3.2; G.pauseText = ['БУЛЛИТЫ', 'Один бросок, одна попытка. Твой вратарь пропустит две из трёх: тебе нужны все три или серия пойдёт дальше.']; G.afterPause = soShot;
      if (!SIM && M.pre && !(S.pre && S.pre[id])) { draw(); return M.pre(function () { var pe3 = (S.pre && S.pre[id]) || {}; if (pe3.heat) G.heat = Math.max(G.heat, pe3.heat); if (pe3.breathK && !G.preK) { G.preK = true; G.breathK *= pe3.breathK; } rebuildMatchDom(); if (typeof pxStart === 'function') pxStart(G, id); run(); }); }
      if (!SIM && typeof pxStart === 'function') pxStart(G, id); return run(); }
    if (M.bench1) return benchFirst();
    setSeg(0);
    function kick() { var pe2 = (S.pre && S.pre[id]) || {}; if (pe2.heat) G.heat = Math.max(G.heat, pe2.heat); if (pe2.breathK && !G.preK) { G.preK = true; G.breathK *= pe2.breathK; }
      if (!SIM && !S.done[id] && G.lesson >= 9) { G.pause = 3.6; G.pauseText = [M.name, (M.once ? 'ОДИН ШАНС: этот матч нельзя переиграть. ' : '') + M.about]; }
      matchTips(); run(); }
    if (!SIM && M.pre && !(S.pre && S.pre[id])) { draw(); return M.pre(function () { rebuildMatchDom(); kick(); }); }
    kick();
  }
  function run() { if (SIM) { view = 'play'; return; } view = 'play'; prev = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  // один на льду: двор без партнёра или тренировка без соперников. Ни партнёра, ни скамейки, ни празднования
  function alone() { return !!(G && G.night && G.night.solo) || (typeof soloOn === 'function' && soloOn()); }
  function quit() { if (view === 'play' && G && !SIM && !(G.pause > 0)) { var qn = performance.now(); if (!(G.quitT && qn - G.quitT < 2500)) { G.quitT = qn; say('ВЫЙТИ ИЗ МАТЧА?', '#fee761', 2.2, 'НАЖМИ «НАЗАД» ЕЩЁ РАЗ'); return; } } cancelAnimationFrame(raf); breathSound(false); PL = PR = null; if (G) G.breathing = false; view = 'quit';
    var pzr = pzRows(); /* в паузе есть смена финта и празднования: экран озаглавлен как пауза, а не как выход */
    /* круг 11: пауза открывается своей кнопкой «II ПАУЗА» в шапке матча; выбор финта, празднования и звука из паузы не выбрасывает, матч идёт дальше только по кнопке «Продолжить матч» */
    screen('ПАУЗА', '<span class="tag tag--red">ПАУЗА И НАСТРОЙКИ</span><h1 class="h1">МАТЧ НА ПАУЗЕ</h1><p class="lead">' + (pzr ? 'Здесь можно сменить финт, празднование и звук. ' : 'Здесь можно включить или выключить звук. ') + 'Матч пойдёт дальше, когда нажмёшь «Продолжить матч». Если выйдешь, счёт этого матча не сохранится.</p>' + pzr + pzSnd(), '<button class="btn" type="button" data-act="quitno">ПРОДОЛЖИТЬ МАТЧ</button><button class="btn btn--ghost" type="button" data-act="quityes">ВЫЙТИ ИЗ МАТЧА</button>'); }
  function pzSnd() { if (SIM || !G) return ''; return '<button class="opt" type="button" data-act="pztgl" data-k="sound"><b>' + (S.sound ? 'ЗВУК: ВКЛЮЧЁН' : 'ЗВУК: ВЫКЛЮЧЕН') + '</b></button><button class="opt" type="button" data-act="pztgl" data-k="music"><b>' + (S.music !== false ? 'МУЗЫКА: ВКЛЮЧЕНА' : 'МУЗЫКА: ВЫКЛЮЧЕНА') + '</b></button>'; }
  function pzTgl(k) { if (k === 'sound') S.sound = !S.sound; else if (k === 'music') S.music = S.music === false; save(); if (!S.sound) breathSound(false); view = 'quit'; quit(); }
  // T16: в паузе можно сменить финт и празднование (из открытых). Выбрал: вернулся на экран паузы, новый выбор там отмечен
  function pzDekes() { try { return typeof DEKES !== 'undefined' && typeof dekeOpen === 'function' && !(G && G.daily && G.daily.ded) ? DEKES.filter(dekeOpen) : []; } catch (e) { return []; } }
  function pzCeles() { return typeof CELE !== 'undefined' && (S.celeAsk || S.cele) ? CELE : []; }
  function pzRows() { if (SIM || !G) return ''; var ds = pzDekes(), cs = pzCeles(), dc = ds.length ? dekeCur() : null, h = '';
    if (dc) h += '<button class="opt" type="button" data-act="pzlist" data-k="deke"><b>ФИНТ: ' + dc[1] + '</b><span>' + (ds.length > 1 ? 'Сменить на этот матч и дальше' : 'Пока открыт один финт') + '</span></button>';
    if (cs.length) h += '<button class="opt" type="button" data-act="pzlist" data-k="cele"><b>ПРАЗДНОВАНИЕ: ' + cs.filter(function (q) { return q[0] === celeKind(); })[0][1] + '</b><span>Сменить</span></button>';
    return h; }
  var PZC = { knee: 'Едешь вдоль борта на одном колене.', ear: 'Подъезжаешь к трибуне и слушаешь, как она шумит.', point: 'Показываешь на того, кто отдал пас: гол общий.', jump: 'С разгона прыгаешь на борт к болельщикам.' };
  function pzList(k) { var L = k === 'deke' ? pzDekes() : pzCeles(), cur = k === 'deke' ? (dekeCur() || [])[0] : celeKind(), h = '<span class="tag">ПАУЗА</span><h1 class="h1">' + (k === 'deke' ? 'ТВОЙ ФИНТ' : 'ТВОЁ ПРАЗДНОВАНИЕ') + '</h1>'; view = 'quit';
    L.forEach(function (q) { h += '<button class="opt" type="button" data-act="pzset" data-k="' + k + '" data-v="' + q[0] + '"><b>' + (q[0] === cur ? '● ' : '') + q[1] + '</b>' + (k === 'deke' && q[3] ? '<span>' + q[3] + '</span>' : k !== 'deke' && PZC[q[0]] ? '<span>' + PZC[q[0]] + '</span>' : '') + '</button>'; });
    screen('ПАУЗА', h + '<p class="note">Выбери: вернёшься на экран паузы. Матч пойдёт, когда нажмёшь «Продолжить матч».</p>', '<button class="btn btn--ghost" type="button" data-act="pzback">НАЗАД</button>'); }
  function pzSet(k, v) { if (k === 'deke') { if (S.deke !== v) { S.deke = v; S.dekeName = null; } } else S.cele = v; save(); log(M ? M.id : 0, 'pause_set', { k: k, v: v }); }
  // матч 4: первый отрезок игрок смотрит со скамейки и принимает одно решение
  function benchFirst() {
    G.riv = 1; G.seg = 0; log(M ? M.id : 4, 'bench_watch');
    decide(4, 'coach', 'Первый отрезок ты на скамейке. Команда пропустила, 0:1. Тренер рядом. Что делаешь?', [
      { label: 'СПРОШУ ПРЯМО, ЧТО ИСПРАВИТЬ', dots: [['Доверие', 2], ['Раздевалка', 1]], vals: ['Смелость', 'Честность', 'Ответственность', 'Любопытство'],
        apply: function () { S.trust = Math.min(3, S.trust + 1); S.room = Math.max(0, S.room - 1); return ['Доверие +1: спросил прямо и по делу', 'Раздевалка −1: партнёры видели, что ты думал о себе']; } },
      { label: 'ПОДДЕРЖУ ТЕХ, КТО НА ЛЬДУ', dots: [['Раздевалка', 2]], vals: ['Верность команде', 'Смирение', 'Уважение', 'Спокойствие', 'Радость игры'],
        apply: function () { S.room = Math.min(3, S.room + 1); return ['Раздевалка +1: партнёры слышали твой голос со скамейки', 'Доверие без изменений: тренер этого не заметил']; } }
    ], function (i, spirit) {
      G.finalSeg = S.trust >= 1; G.fast = S.room >= 1; if (spirit) G.core = true;
      rebuildMatchDom(); setSeg(1); matchTips(); G.playSeg = 1; G.pause = 2.8;
      G.pauseText = ['ТВОЙ ВЫХОД', (G.finalSeg ? 'Тренер доверяет: в концовке у тебя полная смена. ' : 'Доверия мало: в концовке тебе дадут только половину смены. ') + (G.fast ? 'Партнёры ищут тебя пасом.' : '')]; run();
    }, 'МАТЧ 4 · СКАМЕЙКА');
  }
  // V81, V84, V95: состав на льду (большинство, меньшинство, пустые ворота) стоит в шапке весь период, жёлтым. V19: в серии шапка говорит номер игры и счёт серии
  function capSit(g) { if (!M || !g || g.so || g.seg > 2 || g.night || g.daily) return ''; var st = M.sit ? M.sit[Math.min(g.seg, 2)] : ''; return g.empty && g.seg === 2 ? 'ИХ ВОРОТА ПУСТЫЕ' : st === 'pp' ? 'БОЛЬШИНСТВО' : st === 'pk' ? 'МЕНЬШИНСТВО' : ''; }
  function capSer(g) { if (!M || !M.series || typeof pxSerNow !== 'function' || SIM) return ''; var s = pxSerNow(M.id); return 'ИГРА ' + (s[0] + s[1] + 1) + ' · СЕРИЯ ' + s[0] + ':' + s[1]; }
  function capMore(g) { var a = capSer(g), b = capSit(g), t = els.cap.textContent; if (a) t = tr(a) + ' · ' + t.replace(' / 3', '/3'); if (b) { if (t.length + tr(b).length > 26) t = t.replace(/(ОТРЕЗОК|ПЕРИОД|PERIOD) /, ''); /* круг 11: длинная строка под табло не переносится */ t += ' · ' + tr(b); } els.cap.textContent = t; els.cap.style.color = b ? '#fee761' : ''; }
  // V119: карточка перед периодом одной строкой говорит, чем он особенный: пустые ворота, состав, шум трибун, а если ничего такого нет, то счёт.
  // Круг 9 (решение владельца): текст короткий, пауза карточки прежняя, 2,4 с. Строка карточки вмещает 29 знаков, поэтому называется что-то одно, самое важное
  function segNote(ns) { var nm = ns === 1 ? 'Второй период' : 'Третий период'; if (SIM || !M || !G || M.id === 1) return nm + '.'; var q = Math.min(ns, 2), st = M.sit ? M.sit[q] : '', d = G.you - G.riv, sc = G.you + ':' + G.riv, hid = M.blind || (typeof lsOf === 'function' && lsOf(M) === 'task') || (typeof soloOn === 'function' && soloOn()) || G.night || G.daily;
    if (ns === 2 && M.emptyNet && d > 0 && d <= 2) return 'Концовка. Они сняли вратаря.';
    if (st === 'pp') return nm + ' в большинстве.'; if (st === 'pk') return nm + ' в меньшинстве.';
    if (M.noise && M.noise[q]) return nm + '. Трибуны гудят.';
    return nm + '.' + (hid ? '' : d > 0 ? ' Ведёшь ' + sc + '.' : d < 0 ? ' Отстаёшь ' + sc + '.' : ' Счёт ' + sc + '.'); }
  function marks() { marks0(); if (G && els && els.cap && els.cap.style) capMore(G); }
  function marks0() { var g = G; els.cap.textContent = (modeOf() === 'hard' ? tr(modeLv() === 3 ? 'ЛУЧШАЯ ПЯТЁРКА · ' : modeLv() === 2 ? '1-Е ЗВЕНО · ' : 'СИЛЬНОЕ ЗВЕНО · ') : modeOf() === 'easy' ? tr('ПОЛЕГЧЕ · ') : '') + hands(g.so ? 'БУЛЛИТЫ ' + g.so.you + ':' + g.so.riv : g.seg === 3 ? 'ОВЕРТАЙМ' : 'ОТРЕЗОК ' + (g.seg + 1) + ' / 3'); }
  function rebuildMatchDom() {
    view = 'play'; if (SIM) { els = { cap: {}, pf: { style: {} }, coach: { hidden: true, innerHTML: '', getAttribute: function () { return null; }, setAttribute: function () {} } }; return; }
    app.innerHTML = hud(M.name).replace('<button class="chip chip--back" data-act="back" type="button" aria-label="Назад">◀</button>', '<button class="chip" data-act="back" id="pausebtn" type="button" aria-label="Пауза и настройки" style="color:#fee761;border-color:#fee761;white-space:nowrap">II ПАУЗА</button>') + '<div class="gut"><div class="board"><span>ТЫ<b id="sYou">0</b></span><span class="t" id="sTime">0:35</span><span><b id="sRiv">0</b>' + M.team.toUpperCase() + '</span></div>' +
      '<div class="pace" id="pace"><i id="paceFill"></i></div><div class="pacecap"><span id="segCap"></span><span>ДАВЛЕНИЕ СОПЕРНИКА ▼</span></div><div class="pace pace--riv"><i id="pressFill"></i></div></div>' +
      '<div class="rinkwrap" id="wrap"><canvas id="rink" width="' + W + '" height="' + H + '"></canvas><div class="coach" id="coach" hidden></div></div>';
    cv = document.getElementById('rink'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    els = { pf: document.getElementById('pressFill'), you: document.getElementById('sYou'), riv: document.getElementById('sRiv'), time: document.getElementById('sTime'), pace: document.getElementById('pace'), fill: document.getElementById('paceFill'), cap: document.getElementById('segCap'), coach: document.getElementById('coach') };
    if (S.lang === 'en' || S.lefty) { var tw = document.createTreeWalker(app, 4, null), tn; while ((tn = tw.nextNode())) { if (tn.nodeValue && tn.nodeValue.trim() && !/^\d+$/.test(tn.nodeValue.trim())) tn.nodeValue = hands(tn.nodeValue); } }
    fit(); bind(); if (G) marks();
  }
  // темп соперника известен заранее и не зависит от счёта
  function setSeg(i) {
    var g = G; g.u4D = !SIM && typeof u4Zone === 'function' ? u4Zone(M) : 0; g.reb = null; g.rebShot = false; g.play = null; g.seg = i; g.t = 0; g.rivI = 0; g.mg = (M.segG && M.segG[Math.min(i, 2)]) || M.g; g.segShots = 0; g.nz = 6; g.noise = 0; g.rate = i === 3 ? 1 / 40 : (M.riv[i] || []).length / 33 * tv('rateK'); if (i === 0) g.press = M.id === 3 ? 0.85 : 0; if (i === 3) g.press = 0; /* круг 12: овертайм начинается с нулевого давления, у игрока есть хотя бы одна попытка */
    var nd = M.defs[Math.min(i, 2)]; g.defs = nd === 0 ? [] : nd === 1 ? [{ x: 40, y: 196, v: 60 }] : [{ x: 40, y: 196, v: 64 }, { x: 240, y: 146, v: -78 }]; if (WH() > H && g.defs.length) g.defs.push({ x: 60, y: 440, v: 70 }, { x: 220, y: 600, v: -62 });
    var sl = SEG === 35 ? tv('segT') : SEG; g.segLen = i === 3 ? 20 : M.id === 4 && i === 2 && !g.finalSeg ? Math.round(sl / 2) : M.id > 4 && i === 2 && g.shortEnd ? Math.round(sl * 0.75) : M.id > 4 && i === 2 && g.longEnd ? Math.round(sl * 1.2) : sl; if (WH() > H && i < 3) g.segLen = Math.round(g.segLen * T.cleanK);
    g.sit = M.sit ? M.sit[Math.min(i, 2)] : ''; if (g.sit === 'pp') g.defs = g.defs.slice(0, Math.max(0, g.defs.length - 1)); if (g.sit === 'pk') g.rate *= 1.3;
    g.empty = !!M.emptyNet && i === 2 && g.you > g.riv && g.you - g.riv <= 2; /* круг 11: вратаря снимают, только когда отстают на одну-две шайбы */ if (g.empty) g.rate *= 1.6;
    if (g.sit || g.empty) log(M.id, 'sit', { s: g.empty ? 'empty' : g.sit });
    if (g.sit || g.empty) { g.msg = g.empty ? 'ПУСТЫЕ ВОРОТА' : g.sit === 'pp' ? 'БОЛЬШИНСТВО' : 'МЕНЬШИНСТВО'; g.msgC = '#fee761'; g.msgT = 2.4; g.sub = g.empty ? 'СОПЕРНИК СНЯЛ ВРАТАРЯ И ДАВИТ СИЛЬНЕЕ' : g.sit === 'pp' ? 'У НИХ НА ОДНОГО МЕНЬШЕ: ПАС БЫСТРЕЕ' : 'ВАС МЕНЬШЕ: СОПЕРНИК ДАВИТ СИЛЬНЕЕ'; }
    g.ch = null; marks(); g.puck = { s: 'in', t: 0.6 }; g.breath = 0; g.breathing = false; g.wasFull = false; g.over = 0; g.px = 160; g.py = SY(); g.mate = SY() > 600 ? { x: 30 - EX + Math.random() * (260 + 2 * EX), y: WH() - (G.u4D ? 290 : 96) + Math.random() * 62 } : { x: WH() > H ? 290 + EX : 30, y: SY() > 320 ? WH() - 200 : 300 }; g.cam = null; g.playSeg++; PL = PR = null;
  }
  function fit() { var w = document.getElementById('wrap'); if (!w || !cv) return; var cs = getComputedStyle(w), aw = w.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2, ah = w.clientHeight - parseFloat(cs.paddingBottom) - 8, k = Math.max(0.4, Math.min(aw / W, ah / H)); EX = SIM ? 0 : Math.max(0, Math.min(28, Math.floor((aw - W * k) / (2 * k)))); if (cv.width !== W + 2 * EX) cv.width = W + 2 * EX; cv.style.width = Math.floor((W + 2 * EX) * k) + 'px'; cv.style.height = Math.floor(H * k) + 'px'; try { w.style.setProperty('--cgap', Math.max(0, cv.offsetTop) + 'px'); w.style.setProperty('--cmid', Math.max(0, cv.offsetTop) + Math.floor(H * k * 0.19) + 'px'); } catch (e) {} }
  window.addEventListener('resize', fit);

  // английский черновик: матчи 1-7 и общие экраны. Чего нет в таблице, остаётся по-русски. Ключи до трёх букв заменяются только целиком
  var EN = [
    // матчи 8-21: остаток первого пути
    ['ЗЕРКАЛО', 'THE MIRROR'], ['ЧАСЫ', 'THE CLOCK'], ['СТЕНА', 'THE WALL'], ['Серия идёт до ', 'First to '], [' побед.', ' wins.'], ['Силы не восстановились: выдох длиннее, чем в прошлой игре.', 'You have not recovered: the exhale is longer than last game.'],
    ['ЗВЁЗДЫ', 'STARS'], ['Звёзд: ', 'Stars: '], ['. Какие именно, покажет следующая игра в этом матче.', '. The next game in this match will show which ones.'], ['Серые звёзды можно взять, переиграв матч. Решения при переигровке остаются прежними.', 'Grey stars can be earned by replaying the match. Your choices stay the same on a replay.'], ['Пока пусто. Сыграй первый матч.', 'Nothing yet. Play your first match.'],
    ['В ЗОНЕ', 'IN THE ZONE'], ['ПОСЛЕДНЯЯ МИНУТА', 'THE LAST MINUTE'], ['ПАРТНЁР ОШИБСЯ', 'A TEAMMATE SLIPPED'], ['БЕЗ ПОДСКАЗОК', 'NO HINTS'], ['ПРОСМОТР', 'THE SHOWCASE'], ['ЛИШНИЙ ИГРОК', 'MAN ADVANTAGE'], ['ВЧЕТВЕРОМ', 'FOUR ON THE ICE'], ['ВТОРОЙ ДЕНЬ', 'BACK-TO-BACK'], ['НА СЛЕДУЮЩИЙ ДЕНЬ', 'THE DAY AFTER'], ['ШЕСТОЙ ПОЛЕВОЙ', 'EXTRA ATTACKER'], ['ЧУЖОЙ ЛЁД', 'THEIR ICE'], ['ШТРАФНОЙ ДЕНЬ', 'PENALTY DAY'], ['ТРЕНИРОВКА: РЕКОРД', 'PRACTICE: RECORD'], ['СЕРИЯ ДО ДВУХ ПОБЕД', 'BEST OF THREE'], ['ТРЕНИРОВКА', 'PRACTICE'],
    ['Сфинкс', 'Sphinx'], ['СФИНКС', 'SPHINX'], ['Малая Медведица', 'Little Dipper'], ['МАЛАЯ МЕДВЕДИЦА', 'LITTLE DIPPER'], ['Полюс', 'Pole'], ['ПОЛЮС', 'POLE'], ['Утёс', 'Cliff'], ['УТЁС', 'CLIFF'], ['Туман', 'Fog'], ['ТУМАН', 'FOG'], ['Звезда Столицы', 'Capital Star'], ['ЗВЕЗДА СТОЛИЦЫ', 'CAPITAL STAR'], ['Свои', 'Teammates'], ['СВОИ', 'TEAMMATES'], ['Часы', 'The Clock'], ['Зеркало', 'The Mirror'], ['Главный соперник', 'Your toughest rival'],
    ['Новое: поток. Три идеальных гола подряд, и на восемь секунд выдох и пас становятся быстрее. Любой промах или гол соперника его обрывает.', 'New: flow. Three perfect goals in a row, and for eight seconds your exhale and the passes get faster. Any miss or goal against ends it.'],
    ['Вошёл в поток', 'Got into flow'], ['ТВОЙ ЛУЧШИЙ МАТЧ', 'YOUR BEST GAME'], ['Вспомни свой лучший матч и что ты делал за час до него. Три вещи. Это начало твоего ритуала.', 'Remember your best game and what you did in the hour before it. Three things. That is the start of your routine.'],
    ['Что ты делаешь перед игрой, когда всё получается? Собери свой ритуал.', 'What do you do before a game when everything works? Build your routine.'], ['ОДНА И ТА ЖЕ РАЗМИНКА', 'THE SAME WARM-UP EVERY TIME'], ['НАУШНИКИ И ТИШИНА', 'HEADPHONES AND QUIET'], ['ТРИ МЕДЛЕННЫХ ВЫДОХА У БОРТА', 'THREE SLOW EXHALES AT THE BOARDS'], ['Это теперь твой ритуал перед игрой', 'This is now your pre-game routine'], ['Холодный старт', 'A cool start'], [' · ПЕРЕД ИГРОЙ', ' · BEFORE THE GAME'],
    ['Новое: бросок в касание. Поставь палец заранее и отпусти сразу, как принял пас: вратарь не успеет встать. Работает только с холодной головой. Вратарь ровный весь матч и прибавляет в концовке.', 'New: the one-timer. Pull your thumb back early and let go the moment the pass arrives: the goalie has no time to set. It only works with a cool head. This goalie is steady all game and steps up at the end.'],
    ['Забил в касание', 'Scored a one-timer'], ['Счёт на табло, осталась концовка. Тренер смотрит на скамейку.', 'The score is on the board and only the final stretch is left. Coach looks down the bench.'], ['ПРОШУСЬ НА ЛЁД', 'ASK TO GO OUT'], ['ЖДУ РЕШЕНИЯ ТРЕНЕРА', 'WAIT FOR COACH TO DECIDE'], ['Давление', 'Pressure'],
    ['Ты на льду с первой секунды концовки', 'You are on the ice from the first second'], ['Соперник это видит: его давление выше', 'They see it: their pressure is higher'], ['Голова холоднее', 'A cooler head'], ['Тренер выпустил тебя не сразу: концовка короче', 'Coach waited to send you out: your final stretch is shorter'],
    ['Над партнёром теперь видна его голова. Когда она горячая, его пас идёт дольше и может не дойти. Остужают её твой гол и твоё слово на скамейке. Вратарь идёт за твоим прицелом: после выдоха плавно сдвинь прицел и бросай.', 'You can now see the head of your teammate above him. When it is hot, his pass takes longer and may not arrive. Your goal and your word on the bench cool it. The goalie follows your aim: after the exhale, slide your aim smoothly and shoot.'],
    ['Партнёр кипел меньше десяти секунд', 'Your teammate boiled for under ten seconds'], ['ЧЕСТНОЕ СЛОВО', 'AN HONEST WORD'], ['Скажи одному партнёру одно честное и заботливое слово после его ошибки. Не совет, а поддержку.', 'Say one honest, caring thing to a teammate after his mistake. Support, not advice.'],
    ['Партнёр отдал шайбу сопернику, и вам забили. Он бьёт клюшкой о борт.', 'Your teammate gave the puck away and they scored. He slams his stick on the boards.'], ['«ДЫШИ. РАЗБЕРЁМ ПОСЛЕ ИГРЫ»', '"BREATHE. WE SORT IT OUT AFTER THE GAME"'], ['«ПРОСТО ОТДАВАЙ ШАЙБУ МНЕ»', '"JUST GIVE IT TO ME"'], ['Голова партнёра остыла', 'Your teammate cooled down'], ['Партнёр закипел сильнее: его пас станет хуже', 'Your teammate boiled over: his passes get worse'], ['Раздевалка +1', 'Locker room +1'], ['Раздевалка −1', 'Locker room −1'],
    ['Проверка всего, что ты собрал. Линия броска без цвета, пояснений к промахам нет. Голову придётся чувствовать самому.', 'A test of everything you have built. The shot line has no colour and misses come with no explanation. You have to feel your own head.'],
    ['Починил выбранное слабое звено', 'Fixed the weak link you chose'], ['ДВА СТОЛБЦА', 'TWO COLUMNS'], ['Раздели лист пополам. Слева: что в твоей игре живёт само. Справа: что держится на силе воли. Выбери одно из правого столбца на эту неделю.', 'Split a page in two. Left: what in your game runs by itself. Right: what you hold together by willpower. Pick one thing from the right column for this week.'],
    ['Что в твоей игре чаще всего ломается? Выбери одно звено и чини его в этом матче.', 'What breaks most often in your game? Pick one link and fix it in this match.'], ['ВЫДОХ ПОСЛЕ ПРОПУЩЕННОЙ', 'THE EXHALE AFTER A GOAL AGAINST'], ['БРОСКИ В СПЕШКЕ', 'RUSHED SHOTS'], ['ПОТЕРИ ШАЙБЫ', 'TURNOVERS'], ['Не больше двух потерь за матч', 'No more than two turnovers in the match'], ['Третья звезда этого матча: ', 'The third star in this match: '],
    ['Плей-офф, последний матч пути. На трибуне скауты. В воротах тот, кого ты ещё не обыгрывал. Всё, что собрано, пригодится.', 'Playoffs, the last game of this path. Scouts are in the stands. In net is the one you have not beaten yet. You will need everything you have built.'],
    ['Ему ты проиграл в матче 10.', 'You lost to him in match 10.'], ['Его ты ещё не обыгрывал.', 'You have not beaten him yet.'], ['Её ты ещё не пробил.', 'You have not broken through yet.'], ['Ты обыграл всех, поэтому в воротах самый трудный.', 'You beat them all, so you get the hardest one.'], ['Показал скаутам поток или гол в касание', 'Showed the scouts flow or a one-timer'], ['В ВОРОТАХ: ', 'IN NET: '],
    ['Весь матч в большинстве: у соперника на одного меньше, пас идёт быстрее, никто не идёт на тебя. Время забивать.', 'A full game on the power play: they are a man down, passes come faster and nobody chases you. Time to score.'], ['Шесть голов с выдохом', 'Six goals on an exhale'],
    ['Весь матч в меньшинстве: шайба приходит редко, соперник давит. Каждая потеря стоит дорого.', 'A full game short-handed: the puck rarely comes and they keep pressing. Every turnover costs.'], ['Не больше двух потерь', 'No more than two turnovers'],
    ['Второй матч за два дня, и снова на выезде. Герой устал: выдох длиннее. Трибуны гудят.', 'Second game in two days, on the road again. He is tired: the exhale takes longer. The crowd roars.'], ['Половина голов с выдохом', 'Half your goals on an exhale'],
    ['Матч на следующий день после поражения. Голова тёплая с первой секунды: вчерашняя игра ещё с тобой.', 'A game the day after a loss. Your head is warm from the first second: yesterday is still with you.'], ['Первый бросок матча был с выдохом', 'Your first shot of the game came on an exhale'],
    ['Если ведёшь перед концовкой, соперник снимает вратаря: ворота пустые, но его давление растёт в полтора раза. Потеря равна голу.', 'If you lead before the final period, they pull the goalie: the net is empty but their pressure grows by half. A turnover is a goal.'], ['Ни одной потери в концовке', 'No turnovers in the final period'],
    ['Выезд к вратарю, который идёт за твоим прицелом. Трибуны гудят в первом и последнем отрезке.', 'On the road against a goalie who follows your aim. The crowd roars in the first and last period.'],
    ['Отрезок в большинстве, отрезок в меньшинстве, отрезок на равных. Каждый раз другая игра.', 'One period on the power play, one short-handed, one at even strength. A different game each time.'],
    ['Тренировка без соперника и без защитников. Сколько идеальных бросков ты сделаешь за минуту? Рекорд сохраняется.', 'Practice with no opponent and no defenders. How many perfect shots can you make in a minute? Your record is saved.'], ['Восемь идеальных бросков', 'Eight perfect shots'], ['ИДЕАЛЬНЫХ БРОСКОВ · РЕКОРД ', 'PERFECT SHOTS · RECORD '],
    ['Серия с одним соперником до двух побед. Между играми силы не восстанавливаются: с каждой игрой выдох длиннее. Матч засчитан, когда серия решена.', 'A series against one team, first to two wins. You do not recover between games: the exhale gets longer each game. The match counts when the series is decided.'], ['СЛЕДУЮЩАЯ ИГРА СЕРИИ ▶', 'NEXT GAME OF THE SERIES ▶'], [' · СЕРИЯ ', ' · SERIES '], [' · ИГРА ', ' · GAME '], ['СЕРИЯ ', 'SERIES '],
    ['БОЛЬШИНСТВО', 'POWER PLAY'], ['МЕНЬШИНСТВО', 'SHORT-HANDED'], ['ПУСТЫЕ ВОРОТА', 'EMPTY NET'], ['У НИХ НА ОДНОГО МЕНЬШЕ: ПАС БЫСТРЕЕ', 'THEY ARE A MAN DOWN: FASTER PASSES'], ['ВАС МЕНЬШЕ: СОПЕРНИК ДАВИТ СИЛЬНЕЕ', 'YOU ARE A MAN DOWN: FEWER PUCKS, MORE PRESSURE'], ['СОПЕРНИК СНЯЛ ВРАТАРЯ И ДАВИТ СИЛЬНЕЕ', 'THEY PULLED THE GOALIE AND PRESS HARDER'],
    ['ПОТОК', 'FLOW'], ['ВОСЕМЬ СЕКУНД: ВЫДОХ И ПАС БЫСТРЕЕ', 'EIGHT SECONDS: FASTER EXHALE AND PASSES'], ['Три идеальных гола подряд, и на восемь секунд выдох и пас быстрее. Промах его обрывает.', 'Three perfect goals in a row, and for eight seconds your exhale and the passes are faster. A miss ends it.'],
    ['В КАСАНИЕ!', 'ONE-TIMER!'], ['ПОКА ВРАТАРЬ НЕ ВСТАЛ', 'BEFORE THE GOALIE SET'], ['БРОСОК В КАСАНИЕ', 'ONE-TIMER'], ['Поставь палец броска ещё до паса, наведи метку и отпусти сразу, как принял шайбу. Только с холодной головой.', 'Pull your shooting thumb back before the pass and let go the moment the puck arrives. Only with a cool head.'],
    ['ГОЛОВА ПАРТНЁРА', "TEAMMATE'S HEAD"], ['Полоска над партнёром. Когда она красная, его пас может не дойти. Твой гол её остужает.', 'The bar above your teammate. When it is red, his pass may not arrive. Your goal cools it.'], ['ПАС НЕТОЧНЫЙ', 'BAD PASS'], ['ПАРТНЁР КИПИТ: ЕГО ПАС НЕ ДОШЁЛ', 'YOUR TEAMMATE IS BOILING: HIS PASS MISSED'],
    ['ВРАТАРЬ-ЗЕРКАЛО', 'THE MIRROR GOALIE'], ['Он идёт за твоим прицелом, пока ты держишь палец. После выдоха плавно сдвинь прицел и сразу бросай. Резкий рывок пальцем собьёт выдох.', 'He follows your aim while you hold. After the exhale, slide your aim smoothly and shoot at once. A sharp jerk breaks the exhale.'], ['ЗЕРКАЛО ЧИТАЕТ ЩЕЛЧОК: НУЖЕН ПРИЦЕЛ', 'THE MIRROR READS SLAP SHOTS: AIM FIRST'],
    ['ИТОГ ПУТИ', 'END OF THE PATH'], ['ПУТЬ 1 · ТАЛАНТ · ИТОГ', 'PATH 1 · TALENT · RESULT'], ['ДРАФТ: ТЕБЯ ВЫБРАЛИ РАНО', 'DRAFTED EARLY'], ['Клуб, который давно следил за тобой, называет твоё имя одним из первых. Впереди взрослая лига и совсем другой лёд.', 'A club that has watched you for a long time calls your name among the first. A pro league and very different ice lie ahead.'],
    ['КОНТРАКТ', 'A CONTRACT'], ['Тебя не выбрали в первых рядах, но клуб предлагает контракт. Место в составе придётся забирать самому.', 'You were not among the first picks, but a club offers you a contract. You will have to win your spot yourself.'],
    ['ПРИГЛАШЕНИЕ НА ПРОСМОТР', 'A TRYOUT INVITE'], ['Скауты записали твой номер. Летом ты едешь в лагерь, где за место спорят сорок человек.', 'The scouts wrote down your number. This summer you go to a camp where forty players fight for a spot.'],
    ['ЕЩЁ СЕЗОН ЗДЕСЬ', 'ONE MORE SEASON HERE'], ['Этой весной телефон молчит. Тренер говорит: тебя запомнили, приходи сильнее. Карьера продолжается.', 'This spring the phone stays quiet. Coach says: they remember you, come back stronger. Your career goes on.'],
    ['Побед', 'Wins'], [' из 12', ' of 12'], ['Звёзд за голову', 'Stars for your head'], [' из 36', ' of 36'], ['ЧТО РЕШИЛО', 'WHAT DECIDED IT'], ['И то, как ты сыграл просмотр. Счёт матчей на исход почти не влиял: скауты смотрели на голову.', 'And how you played the showcase. Scores barely mattered: the scouts watched your head.'],
    ['Форма: фокус набирается быстрее обычного', 'Form: a faster exhale than usual'], ['Форма: выдох медленнее обычного', 'Form: a slower exhale than usual'], ['Форма: выдох обычный', 'Form: a normal exhale'], ['Раздевалка: пас быстрее обычного', 'Locker room: faster passes than usual'], ['Раздевалка: пас медленнее обычного', 'Locker room: slower passes than usual'], ['Раздевалка: пас обычный', 'Locker room: normal passes'],
    ['Доверие: стержень заряжен на старте', 'Trust: your core starts charged'], ['Доверие: в концовке тебе дадут меньше времени', 'Trust: you get less time in the final period'], ['Доверие: обычная смена', 'Trust: a normal shift'], ['Репутация: решит, куда ты попадёшь в конце пути', 'Reputation: decides where you land at the end of the path'], ['Без перемен: всё осталось как было.', 'No changes: everything stayed as it was.'],
    ['ВОТ ЧТО ДАЁТ ПОЛНЫЙ ВЫДОХ', 'THAT IS WHAT A FULL EXHALE DOES'], ['ГОЛОВА КИПИТ', 'HEAD BOILING'], ['Линия стала шире ворот. Потяни палец и держи, пока она не сожмётся в точку. Это около секунды.', 'Your line is wider than the net. Pull your thumb and hold until it shrinks to a point. About one second.'], ['ВЕДИ ПАЛЕЦ, ЧТОБЫ ПРИЦЕЛИТЬСЯ', 'PULL TO AIM'], ['Веди палец броска вбок: метка в воротах едет за ним. Не двигаешь: бросок идёт прямо в центр.', 'Pull your shooting thumb back: the line goes the other way. With no pull the shot flies straight down the middle, into defenders.'],
    ['СУПЕРСИЛА', 'SUPERPOWER'], ['КАК ЗАРЯДИТЬ СТЕРЖЕНЬ НА ЛЬДУ', 'HOW TO CHARGE YOUR CORE ON THE ICE'],
    ['Стержень это твои сильные качества. Два быстрых тапа левым пальцем: горячая голова сразу остывает. Один раз за матч.', 'Your core is your strengths. Two quick taps with your left thumb and a hot head cools at once. Once per charge.'],
    ['Заряжается, когда ты верен своим сильным качествам: в решениях на скамейке и поступками на льду. Сейчас: ', 'It charges when you stay true to your strengths: in choices on the bench and in what you do on the ice. Right now: '], ['заряжен.', 'charged.'], ['пуст.', 'empty.'],
    ['Два быстрых тапа левым пальцем, когда голова горячая.', 'Two quick taps with your left thumb when your head is hot.'], ['Зарядится от решения на скамейке или поступка на льду в духе твоего качества.', 'It charges from a bench choice or an act on the ice that fits your strength.'],
    ['полный выдох сразу после пропущенной', 'a full exhale right after a goal against'], ['три броска подряд с выдохом', 'three shots in a row on an exhale'], ['гол с выдохом после двух промахов подряд', 'a goal on an exhale after two misses in a row'], ['гол под давлением: защитник рядом или время на исходе', 'a goal under pressure: a defender close or the clock running out'], ['гол первым же броском после пропущенной', 'a goal with your very first shot after a goal against'], ['два гола подряд', 'two goals in a row'],
    ['Оранжевый защитник идёт на тебя и отбирает шайбу. Уезжай от него левым пальцем.', 'The orange defender comes at you and takes the puck. Skate away with your left thumb.'], ['Один из защитников идёт на тебя и отбирает шайбу. Уезжай от него левым пальцем.', 'One defender comes at you and takes the puck. Skate away with your left thumb.'],
    ['Три отрезка по 35 ' + 'секунд.', 'Three periods of 35 seconds.'], ['Три коротких отрезка по 25 секунд.', 'Three short periods of 25 seconds.'], ['Красная полоса сверху: давление соперника. Растёт само и прыгает от каждой твоей потери. Заполнилась: тебе забили. Твой гол её отбрасывает.', 'The red bar on top is opponent pressure. It grows on its own and jumps with every turnover. When it fills, they score. Your goal pushes it back.'],
    ['СЕЗОН', 'SEASON'], ['ПУТЬ 1 · ТАЛАНТ', 'PATH 1 · TALENT'], ['ИГРОК', 'PLAYER'], ['КОМАНДА', 'TEAM'], ['ДОВЕРИЕ', 'TRUST'], ['РАЗДЕВАЛКА', 'LOCKER ROOM'], ['ФОРМА', 'FORM'], ['РЕПУТАЦИЯ', 'REPUTATION'],
    ['СТЕРЖЕНЬ ЗАРЯЖЕН', 'CORE CHARGED'], ['СТЕРЖЕНЬ ПУСТ', 'CORE IS EMPTY'], ['СТЕРЖЕНЬ: ЗАРЯЖЕН', 'CORE: CHARGED'], ['СТЕРЖЕНЬ: ПУСТ', 'CORE: EMPTY'], ['НОВОЕ: СТЕРЖЕНЬ', 'NEW: YOUR CORE'], ['СТЕРЖЕНЬ', 'CORE'], ['ЗАРЯЖЕН', 'CHARGED'], ['ГОТОВ', 'READY'], ['ТАП-ТАП', 'TAP-TAP'], ['ПУСТ', 'EMPTY'],
    ['НАПАДАЮЩИЙ', 'FORWARD'], ['ЗАЩИТНИК', 'DEFENSEMAN'], ['Нападающий', 'Forward'], ['Защитник', 'Defenseman'], ['вратарь', 'goalie'], ['Новичок', 'Rookie'], ['Горячий', 'Hothead'], ['Стена', 'The Wall'], ['Провокатор и Горячий', 'Agitator and Hothead'], ['Провокатор', 'Agitator'],
    ['Северный Ветер', 'North Wind'], ['СЕВЕРНЫЙ ВЕТЕР', 'NORTH WIND'], ['Кометы', 'Comets'], ['КОМЕТЫ', 'COMETS'], ['Вьюга', 'Blizzard'], ['ВЬЮГА', 'BLIZZARD'], ['Кедры', 'Cedars'], ['КЕДРЫ', 'CEDARS'], ['Айсберг', 'Iceberg'], ['АЙСБЕРГ', 'ICEBERG'], ['Прибой', 'Surf'], ['ПРИБОЙ', 'SURF'], ['Ледоруб', 'Ice Axe'], ['ЛЕДОРУБ', 'ICE AXE'], ['Докеры', 'Dockers'], ['ДОКЕРЫ', 'DOCKERS'],
    ['ПЕРВЫЙ ВЫХОД', 'FIRST SHIFT'], ['В ЧЁМ ТВОЯ СУПЕРСИЛА?', 'WHAT IS YOUR SUPERPOWER?'], ['В ЧЁМ ТВОЯ СУПЕРСИЛА', 'YOUR SUPERPOWER'], ['ПЕРВАЯ ОШИБКА', 'FIRST MISTAKE'], ['СКАМЕЙКА', 'THE BENCH'], ['ЧУЖИЕ ТРИБУНЫ', 'HOSTILE CROWD'], ['НОЧЬ ПЕРЕД ИГРОЙ', 'THE NIGHT BEFORE'], ['ДЕРБИ', 'THE DERBY'],
    ['МОИ ЗВЁЗДЫ И РЕШЕНИЯ', 'MY STARS AND CHOICES'], ['НАСТРОЙКИ', 'SETTINGS'], ['ЖУРНАЛ ТЕСТА', 'TEST LOG'], ['НАЧАТЬ ЗАНОВО', 'START OVER'], ['ДЛЯ РОДИТЕЛЕЙ', 'FOR PARENTS'], ['ПЕРЕНЕСТИ ПРОГРЕСС', 'MOVE PROGRESS'], ['ГОТОВО', 'DONE'], ['НАЗАД', 'BACK'], ['ЗВУК: ВКЛЮЧЁН', 'SOUND: ON'], ['ЗВУК: ВЫКЛЮЧЕН', 'SOUND: OFF'], ['МУЗЫКА: ВКЛЮЧЕНА', 'MUSIC: ON'], ['МУЗЫКА: ВЫКЛЮЧЕНА', 'MUSIC: OFF'], ['ЗВУК', 'SOUND'],
    ['ТВОЙ ИГРОК', 'YOUR PLAYER'], ['ДВА КАСАНИЯ', 'TWO TAPS'], ['КТО ТЫ НА ЛЬДУ?', 'WHO ARE YOU ON THE ICE?'], ['НОМЕР', 'NUMBER'],
    ['Нападающий: линия броска уже, идеальный момент для броска держится дольше. Защитник: бросок из-за синей линии летит быстрее, а его щелчок издалека вратарь не успевает прочитать. Разворачивается он тяжелее.', 'Forward: a narrower shot line, and the perfect moment lasts longer. Defenseman: shots from the blue line fly faster, and the goalie cannot read his long slap shot. He turns more slowly.'],
    ['АНКЕТА НОВИЧКА', 'ROOKIE FORM'], ['Выбери три сильных качества. Когда ты верен им в игре, заряжается стержень.', 'Pick three strengths. When you stay true to them in the game, your core charges.'], ['Выбрано:', 'Picked:'], [' из 3', ' of 3'],
    ['Трудолюбие', 'Hard work'], ['Честность', 'Honesty'], ['Смелость', 'Courage'], ['Дисциплина', 'Discipline'], ['Верность команде', 'Team loyalty'], ['Спокойствие', 'Calm'], ['Любопытство', 'Curiosity'], ['Упорство', 'Persistence'], ['Ответственность', 'Responsibility'], ['Уважение', 'Respect'], ['Радость игры', 'Joy of the game'], ['Смирение', 'Humility'],
    ['▶ НА ЛЁД', '▶ HIT THE ICE'], ['ДАЛЬШЕ ▶', 'NEXT ▶'], ['ПЕРЕИГРАТЬ', 'REPLAY'], ['МАТЧ ', 'MATCH '], ['ПОБЕДА В ОВЕРТАЙМЕ', 'OVERTIME WIN'], ['ПОРАЖЕНИЕ В ОВЕРТАЙМЕ', 'OVERTIME LOSS'], ['ПОБЕДА ПО БУЛЛИТАМ', 'SHOOTOUT WIN'], ['ПОРАЖЕНИЕ ПО БУЛЛИТАМ', 'SHOOTOUT LOSS'], ['ПОБЕДА', 'WIN'], ['ПОРАЖЕНИЕ', 'LOSS'],
    ['ЗВЁЗДЫ ДАЮТ ЗА ГОЛОВУ, А НЕ ЗА СЧЁТ', 'STARS ARE FOR YOUR HEAD, NOT THE SCORE'], ['Остудил голову после каждой пропущенной', 'Cooled your head after every goal against'], ['Голова не перегревалась', 'Your head never overheated'], ['Половина бросков с узкой линией', 'Half your shots with a narrow line'],
    ['Один идеальный бросок за матч', 'One perfect shot in the match'], ['Остудил голову стержнем в трудный момент', 'Cooled your head with your core at a hard moment'], ['Первый бросок после пропущенной был с выдохом', 'Your first shot after a goal against came on an exhale'], ['Два гола с выдоха', 'Two goals on an exhale'], ['Трижды убрал шум своим словом', 'Cleared the noise with your word three times'], ['Ни одного броска с горячей головой', 'Not one shot with a hot head'], ['В каждом отрезке первый бросок был с выдохом', 'In every period your first shot came on an exhale'],
    ['Бросков с узкой линией', 'Shots with a narrow line'], ['Голов с выдоха', 'Goals on an exhale'], ['Идеальных бросков', 'Perfect shots'], ['Секунд с горячей головой', 'Seconds with a hot head'],
    ['Юниорская лига. Ты в команде «Северный Ветер» из Ледогорска. Тренер выпускает тебя в первой смене. Вратарь соперника новичок: двигается медленно.', 'Junior league. You play for the North Wind. Coach sends you out on the first shift. Their goalie is a rookie and moves slowly.'],
    ['Вратарь соперника закипает после пропущенной и начинает ошибаться.', 'Their goalie boils over after a goal against and starts making mistakes.'],
    ['В первом отрезке ты пропустишь. Это не твоя ошибка. Смотри, что будет дальше.', 'You will be scored on in the first period. It is not your mistake. Watch what happens next.'],
    ['Вратарь соперника почти не греется. Его берут терпением. Первый отрезок ты сидишь на скамейке.', 'Their goalie barely heats up. Patience beats him. You sit out the first period.'],
    ['Выезд. Трибуны гудят, и линия броска начинает дрожать. Новый приём: твоё слово. Короткий тап левым пальцем, и шум уходит на несколько секунд.', 'Away game. The crowd roars and your shot line starts to shake. New move: your word. A short tap with your left thumb clears the noise for a few seconds.'],
    ['Как герой провёл вечер, так он и начнёт матч. Вратарь почти не греется: его берут терпением.', 'How he spent the evening is how he starts the match. The goalie barely heats up: patience beats him.'],
    ['Городское дерби: «Докеры» тоже из Ледогорска. Главный матч месяца. Три отрезка, три разных условия, и никто не подсказывает. В воротах по очереди Провокатор и Горячий.', 'The city derby: the Dockers are from the same town. The biggest game of the month. Three periods, three different conditions, and nobody tells you what to do. Agitator and Hothead take turns in net.'],
    ['Шайбу тебе пасует партнёр у борта. Принял: коснись справа внизу и держи: появится линия броска. Веди палец вбок: метка в воротах едет за ним. Отпусти: бросок.', 'A teammate at the boards passes you the puck. Got it: touch the lower right and pull back, and the shot line appears. Let go to shoot.'],
    ['Подержи палец ровно секунду. Это выдох: линия сужается, голова остывает. Кистевой бросок, точный.', 'Keep your thumb still for a second. That is an exhale: the line narrows and your head cools. A wrist shot, accurate.'],
    ['Быстрый тап правым: сильный бросок без прицела. Летит быстро, но широко.', 'A quick tap with the right thumb: a hard shot with no aim. Fast but wide.'],
    ['Води слева внизу: ведёшь игрока. Отпустил: он катится дальше туда же. С шайбой не въезжай в красную рамку вратаря и не касайся защитников.', 'Move in the lower left to skate your player. Let go and he keeps gliding that way. With the puck, stay out of the red crease and do not touch defenders.'],
    ['ПРАВЫЙ', 'RIGHT'], ['ЗАМРИ', 'HOLD'], ['ЩЕЛЧОК', 'SLAP SHOT'], ['ЛЕВЫЙ', 'LEFT'],
    ['ОТРЕЗОК ', 'PERIOD '], ['ДАВЛЕНИЕ СОПЕРНИКА', 'OPPONENT PRESSURE'], ['ОВЕРТАЙМ', 'OVERTIME'], ['БУЛЛИТЫ', 'SHOOTOUT'], ['ТЫ', 'YOU'],
    ['ДЕРЖИ И ОТПУСТИ', 'PULL AND RELEASE'], ['Правый палец: коснись справа внизу, подержи и отпусти. Это бросок.', 'Right thumb: touch the lower right, pull back and let go. That is a shot.'],
    ['ЗАМРИ ПЕРЕД БРОСКОМ', 'HOLD BEFORE YOU SHOOT'], ['Подержи палец ровно секунду. Это выдох: линия сузится, голова остынет. Потом отпусти.', 'Pull and keep your thumb still for a second. That is an exhale: the line narrows and your head cools. Then let go.'],
    ['ЛЕВЫЙ ПАЛЕЦ ВЕДЁТ', 'LEFT THUMB SKATES'], ['Води левым пальцем слева внизу: игрок едет за ним по всей зоне, хоть к самым воротам. Отпустил: катится сам.', 'Move your left thumb in the lower left: your player follows it anywhere in the zone. Let go and he keeps gliding.'],
    ['Быстрый тап правым пальцем: сильный бросок без прицела. Летит быстро, но широко. Для моментов, когда защитник уже рядом.', 'A quick tap with your right thumb: a hard shot with no aim. Fast but wide. For when a defender is already on you.'],
    ['ЛЕВЫЙ ПАЛЕЦ', 'LEFT THUMB'], ['ПРАВЫЙ ПАЛЕЦ', 'RIGHT THUMB'], ['ВЕДЁТ', 'SKATES'], ['ДЕРЖИ И ВЕДИ', 'PULL AND HOLD'],
    ['ДЕВЯТКА!', 'TOP CORNER!'], ['НАД ПЛЕЧОМ!', 'OVER THE SHOULDER!'], ['НАД БЛИНОМ!', 'BLOCKER SIDE!'], ['НАД ЛОВУШКОЙ!', 'GLOVE SIDE!'], ['ВЫДОХНУЛ И ПОПАЛ', 'EXHALED AND SCORED'], ['С ВЫДОХОМ', 'ON THE EXHALE'], ['ГОЛ', 'GOAL'],
    ['СЕЙВ', 'SAVE'], ['МИМО', 'WIDE'], ['БЛОК', 'BLOCKED'], ['ШТАНГА!', 'OFF THE POST!'], ['ПОТЕРЯ', 'TURNOVER'], ['ПЕРЕХВАТ', 'INTERCEPTED'],
    ['ВРАТАРЬ БЫЛ НА ЛИНИИ', 'THE GOALIE WAS ON YOUR LINE'], ['ВРАТАРЬ ХОЛОДНЫЙ: ОН УСПЕЛ', 'THE GOALIE IS COOL: HE GOT THERE'], ['ЛИНИЯ БЫЛА ШИРОКОЙ: ЗАМРИ ПЕРЕД БРОСКОМ', 'YOUR LINE WAS TOO BROAD: HOLD FIRST'], ['ЛИНИЯ СМОТРЕЛА МИМО ВОРОТ', 'YOUR LINE MISSED THE NET'], ['ЛИНИЯ БЫЛА ШИРОКОЙ', 'YOUR LINE WAS TOO BROAD'], ['ЧУТЬ ТОЧНЕЕ', 'JUST A BIT TIGHTER'],
    ['ЗАЩИТНИК БЫЛ НА ЛИНИИ БРОСКА', 'A DEFENDER WAS IN THE LANE'], ['ЗАЩИТНИК ОТОБРАЛ: УЕЗЖАЙ ЛЕВЫМ ПАЛЬЦЕМ', 'STRIPPED: SKATE AWAY WITH YOUR LEFT THUMB'], ['СЛИШКОМ БЛИЗКО К ЗАЩИТНИКУ: ОБЪЕЗЖАЙ', 'TOO CLOSE TO A DEFENDER: GO AROUND'], ['ВРАТАРЬ ВЫБИЛ ШАЙБУ: НЕ ЛЕЗЬ В ЕГО ЗОНУ', 'POKED AWAY: STAY OUT OF HIS CREASE'], ['ЗАЩИТНИК ПЕРЕХВАТИЛ ПАС: ОТКРОЙСЯ ПАРТНЁРУ', 'GET OPEN FOR YOUR TEAMMATE'], ['ПОЗДНО: ВРЕМЯ НА БРОСОК ВЫШЛО', 'TOO LATE: SHOT CLOCK RAN OUT'],
    ['БРОСИЛ ПРЯМО ВО ВРАТАРЯ: ЦЕЛЬСЯ В УГОЛ', 'RIGHT AT THE GOALIE: AIM FOR A CORNER'], ['ВБЛИЗИ ВРАТАРЬ ВЫХОДИТ: НУЖЕН ТОЧНЫЙ ВЫДОХ', 'UP CLOSE HE COMES OUT: YOU NEED A FULL EXHALE'], ['ХОЛОДНЫЙ ВРАТАРЬ ВИДИТ ЩЕЛЧОК ИЗДАЛЕКА', 'A COOL GOALIE READS A LONG SLAP SHOT'],
    ['СОПЕРНИК ЗАБИЛ', 'THEY SCORED'], ['ГОЛОВА НАГРЕЛАСЬ: ЛИНИЯ ШИРЕ', 'YOUR HEAD HEATED UP: WIDER LINE'], ['ГОЛОВА ОСТЫЛА СРАЗУ', 'YOUR HEAD COOLED AT ONCE'], ['ГОЛОВА ХОЛОДНАЯ', 'HEAD IS COOL'], ['СТЕРЖЕНЬ ОСТАЛСЯ ПРИ ТЕБЕ', 'YOU KEPT YOUR CORE'], ['ЗАРЯДИ ПОСТУПКОМ В ДУХЕ СВОЕГО КАЧЕСТВА', 'CHARGE IT BY ACTING ON YOUR STRENGTH'], ['ДВА БЫСТРЫХ ТАПА ЛЕВЫМ ПАЛЬЦЕМ', 'TWO QUICK TAPS WITH YOUR LEFT THUMB'], ['ГОЛОВА КИПИТ: ТАП-ТАП', 'HEAD BOILING: TAP-TAP'],
    ['ТРИБУНЫ ГУДЯТ', 'THE CROWD IS ON YOU'], ['ТАП ЛЕВЫМ ПАЛЬЦЕМ: ТВОЁ СЛОВО', 'TAP WITH YOUR LEFT THUMB: YOUR WORD'], ['ШУМ УШЁЛ', 'THE NOISE IS GONE'], ['ШУМ ТРИБУН', 'CROWD NOISE'], ['Линия дрожит. Короткий тап пальцем, которым ведёшь игрока: твоё слово уберёт шум.', 'The line is shaking. A short tap with your skating thumb: your word clears the noise.'],
    ['ФИНАЛЬНАЯ СИРЕНА', 'FINAL HORN'], ['СИРЕНА', 'HORN'], ['Ничья.', 'Tied.'], ['Ничьих в хоккее нет. Двадцать секунд до первого гола. Давление соперника растёт: потеряешь шайбу, забьют тебе.', 'No ties in hockey. Twenty seconds, next goal wins. Their pressure keeps rising: lose the puck and they score.'],
    ['РЕШЕНИЕ', 'DECISION'], ['ТЫ ВЫБРАЛ', 'YOU CHOSE'], ['Точки показывают, что изменится. Больше точка: сильнее. Звезда: выбор в духе твоего сильного качества, он заряжает стержень.', 'Dots show what will change. A bigger dot means more. A star marks the choice that fits your strength and charges your core.'], ['★ Твоё сильное качество: ', '★ Your strength: '], ['Голова', 'Head'], ['Темп', 'Pace'], ['Раздевалка', 'Locker room'], ['Доверие', 'Trust'],
    ['Горячий злится после каждой пропущенной. Как играешь дальше?', 'Hothead fumes after every goal against. How do you play from here?'], ['ДАВЛЮ: БРОСАЮ ЧАЩЕ', 'PRESS: SHOOT MORE OFTEN'], ['ЖДУ СВОЙ МОМЕНТ', 'WAIT FOR MY MOMENT'],
    ['Вы пропустили в твою смену. Партнёр смотрит на тебя.', 'You were scored on during your shift. Your teammate looks at you.'], ['«МОЯ ОШИБКА. СЛЕДУЮЩУЮ СМЕНУ ЗАБИРАЕМ»', '"MY BAD. WE GET THE NEXT ONE"'], ['МОЛЧА ВЫДОХНУ И СОБЕРУСЬ', 'EXHALE QUIETLY AND REFOCUS'],
    ['Первый отрезок ты на скамейке. Команда пропустила, 0:1. Тренер рядом. Что делаешь?', 'You sit out the first period. The team is down 0:1. Coach is right there. What do you do?'], ['СПРОШУ ПРЯМО, ЧТО ИСПРАВИТЬ', 'ASK STRAIGHT WHAT TO FIX'], ['ПОДДЕРЖУ ТЕХ, КТО НА ЛЬДУ', 'BACK THE GUYS ON THE ICE'],
    ['До выхода пять минут. В телефоне пишут про сегодняшний матч и про тебя.', 'The evening before the away game. Your phone is full of talk about tomorrow and about you.'], ['ЧИТАЮ, ЧТО ПИШУТ', 'READ WHAT THEY WRITE'], ['ТЕЛЕФОН В ДРУГУЮ КОМНАТУ', 'PHONE IN ANOTHER ROOM'],
    ['Вечер перед игрой. Завтра сильный соперник.', 'The evening before the game. Tomorrow you face a strong team.'], ['ЛОЖУСЬ ВОВРЕМЯ', 'LIGHTS OUT ON TIME'], ['ДОИГРЫВАЮ В ПРИСТАВКУ ДО НОЧИ', 'GAMING UNTIL LATE'], ['ДО ПОЛУНОЧИ РАЗБИРАЮ СВОИ ОШИБКИ', 'REPLAYING MY MISTAKES PAST MIDNIGHT'],
    ['Партнёр ошибся, и вам забили. Он садится рядом и молчит.', 'Your teammate made a mistake and they scored. He sits down next to you and says nothing.'], ['«ЗАБУДЬ. СЛЕДУЮЩАЯ СМЕНА НАША»', '"LET IT GO. NEXT SHIFT IS OURS"'], ['«СОБЕРИСЬ УЖЕ»', '"GET IT TOGETHER"'],
    ['В НАСТОЯЩЕЙ ЖИЗНИ', 'IN REAL LIFE'], ['ЧТО ТАКОЕ СБРОС', 'WHAT A RESET IS'], ['Сброс это короткий ритуал после ошибки: движение, выдох, слово. Три секунды.', 'A reset is a short ritual after a mistake: a gesture, an exhale, a word. Three seconds.'], ['СОБРАТЬ СВОЙ СБРОС ▶', 'BUILD MY RESET ▶'], ['СОБЕРИ СВОЙ СБРОС', 'BUILD YOUR RESET'], ['СДЕЛАЮ', 'I WILL'], ['ПОЗЖЕ', 'LATER'], ['ДВИЖЕНИЕ', 'GESTURE'], ['СЛОВО', 'WORD'], ['ЗАЧЕМ', 'WHY'], ['В ИГРЕ', 'IN THE GAME'], ['В ЖИЗНИ', 'IN LIFE'],
    ['МЕЖДУ МАТЧАМИ', 'BETWEEN GAMES'], ['ЧТО ИЗМЕНИЛОСЬ', 'WHAT CHANGED'], ['В СЛЕДУЮЩЕМ МАТЧЕ', 'IN THE NEXT GAME'], ['С ЧЕМ ТЫ ВЫХОДИШЬ', 'WHAT YOU BRING'], ['ПАУЗА', 'PAUSE'], ['ВЫЙТИ ИЗ МАТЧА?', 'LEAVE THE GAME?'], ['Счёт этого матча не сохранится.', 'This score will not be saved.'], ['ПРОДОЛЖИТЬ МАТЧ', 'KEEP PLAYING'], ['ВЫЙТИ', 'LEAVE'],
    ['ОБЫЧНЫЕ МАТЧИ: ИГРАЙ ЛЮБЫЕ', 'REGULAR GAMES: PLAY ANY'], [' ПОСЛЕ ДЕРБИ', ' AFTER THE DERBY'], ['ЗАРЯД: ', 'CHARGE: ']
  ].sort(function (a, b) { return b[0].length - a[0].length; }), TRC = {};
  function tr(t) {
    if (S.lang !== 'en' || !t) return t; t = String(t); if (TRC[t] != null) return TRC[t]; var o = t, e = t.trim();
    for (var i = 0; i < EN.length; i++) { var k = EN[i][0]; if (k.length <= 3) { if (e === k) { t = t.replace(k, EN[i][1]); break; } } else if (t.indexOf(k) >= 0) t = t.split(k).join(EN[i][1]); }
    return (TRC[o] = t);
  }
  function hx(html) { return String(html).replace(/(^|>)([^<]+)(?=<|$)/g, function (m, a, t) { return a + hands(t); }); }
  var HP = [['left', 'right'], ['Left', 'Right'], ['LEFT', 'RIGHT'], ['левым', 'правым'], ['левый', 'правый'], ['Левый', 'Правый'], ['ЛЕВЫМ', 'ПРАВЫМ'], ['ЛЕВЫЙ', 'ПРАВЫЙ'], ['слева', 'справа'], ['Слева', 'Справа'], ['СЛЕВА', 'СПРАВА']];
  function hands(t) { if (!t) return t; t = tr(t); if (!S.lefty) return t; t = String(t); HP.forEach(function (p, i) { t = t.split(p[0]).join('\u0001' + i + '\u0001').split(p[1]).join('\u0002' + i + '\u0002'); }); HP.forEach(function (p, i) { t = t.split('\u0001' + i + '\u0001').join(p[1]).split('\u0002' + i + '\u0002').join(p[0]); }); return t; }
  function say(m, c, d, sub) { m = hands(m); sub = hands(sub); G.msg = m; G.msgC = c || '#fff'; G.msgT = d || 1.2; G.sub = M.blind ? '' : (sub || ''); }
  function burst(x, y, n, cols) { for (var i = 0; i < n; i++) G.parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * 240, vy: -60 - Math.random() * 220, l: 0.6 + Math.random() * 0.6, c: cols[i % cols.length] }); }
  var AS = window.__assets || {}, IMG = {}, SND = {};
  function img(n) { if (!AS[n]) return null; if (!IMG[n]) { IMG[n] = new Image(); IMG[n].src = AS[n]; } return IMG[n].complete && IMG[n].naturalWidth ? IMG[n] : null; }
  function sndName(n) { return AS[n + '.wav'] ? n + '.wav' : AS[n + '.mp3'] ? n + '.mp3' : ''; }
  function sndBuf(n) {
    var f = sndName(n); if (!f) return null; if (SND[f]) return SND[f] === 1 ? null : SND[f]; SND[f] = 1;
    try { var b64 = AS[f].slice(AS[f].indexOf(',') + 1), bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      ac().decodeAudioData(u.buffer, function (buf) { SND[f] = buf; }, function () {}); } catch (e) {}
    return null;
  }
  function sndPlay(n, loop, vol) { var b = sndBuf(n); if (!b) return null; try { var a = ac(), s0 = a.createBufferSource(), g0 = a.createGain(); s0.buffer = b; s0.loop = !!loop; g0.gain.value = vol == null ? 1 : vol; s0.connect(g0); g0.connect(a.destination); s0.start(); window.__sndPlayed = (window.__sndPlayed || 0) + 1; return { s: s0, g: g0 }; } catch (e) { return null; } }
  SFX.pass = function () { beep([[520, 0.04, 'triangle'], [820, 0.06, 'triangle']], 0.09); };
  // у каждого звука сначала пробуем файл sfx_<имя>, потом синтез
  Object.keys(SFX).forEach(function (k) { var f = SFX[k]; SFX[k] = function () { if (S.sound && sndName('sfx_' + k)) { if (sndPlay('sfx_' + k)) return; } return f.apply(null, arguments); }; });
  Object.keys(AS).forEach(function (n) { if (/\.png$/.test(n)) img(n); });
  var _bs = breathSound, BRS = null;
  breathSound = function (on) {
    if (!on) { if (BRS) { try { BRS.s.stop(); } catch (e) {} BRS = null; } return _bs(false); }
    if (S.sound && sndName('sfx_breath')) { if (!BRS) BRS = sndPlay('sfx_breath', true); if (BRS) return; }
    return _bs(true);
  };
  var MF = { cur: '', node: null };
  function musicStop() { if (MF.node) { try { MF.node.s.stop(); } catch (e) {} } MF.node = null; MF.cur = ''; }
  // музыка из файлов music_menu и music_match, если они есть; иначе играет синтезированная петля
  function musicFile() {
    var want = view !== 'play' ? 'music_menu' : G && (G.so || G.seg === 3) && sndName('music_overtime') ? 'music_overtime' : M && M.id === 7 && sndName('music_derby') ? 'music_derby' : 'music_match'; if (!sndName(want)) { musicStop(); return false; }
    if (!S.sound || S.music === false) { musicStop(); return true; }
    if (MF.cur !== want) { musicStop(); var n = sndPlay(want, true, 0.5); if (n) { MF.node = n; MF.cur = want; } }
    if (MF.node) MF.node.g.gain.value = G && (G.breathing || G.wasFull) ? 0.12 : 0.5;
    return !!MF.node;
  }
  /* ---------- дерево навыков: три ветки, у каждого навыка три уровня. Очки дают за матч, звёзды и решения по характеру ---------- */
  var SKILLS = [
    ['m', 'МЕНТАЛЬНОСТЬ', [['focus', 'Фокус', 'Прицел сужается быстрее'], ['reset', 'Перезагрузка', 'Голова меньше греется от промаха и пропущенной'], ['char', 'Характер', 'Кнопка «Характер» возвращается быстрее'], ['word', 'Своё слово', 'Шум трибун не возвращается дольше'], ['flow', 'Кураж', 'Кураж держится дольше'], ['cool', 'Хладнокровие', 'В концовке периода часы на бросок идут медленнее']]],
    ['a', 'АТЛЕТИЗМ', [['speed', 'Скорость', 'Игрок едет быстрее'], ['burst', 'Рывок', 'Легче уйти от защитника, который уже рядом'], ['stam', 'Выносливость', 'В третьем периоде не замедляешься'], ['bal', 'Равновесие', 'Шайбу труднее отобрать'], ['pow', 'Сила', 'В драке больше времени на удар']]],
    ['t', 'ТЕХНИКА', [['shot', 'Бросок', 'Шайба летит быстрее'], ['slap', 'Щелчок', 'Быстрый бросок без фокуса точнее'], ['pass', 'Пас', 'Пас партнёра труднее перехватить'], ['recv', 'Приём', 'Бросить в касание можно дольше'], ['reb', 'Добивание', 'На отскоке больше времени доехать'], ['read', 'Чтение вратаря', '«Зеркало» медленнее идёт за твоим прицелом']]]
  ];
  var SKORDER = ['focus', 'reset', 'speed', 'shot', 'bal', 'char', 'recv', 'burst', 'word', 'slap', 'stam', 'cool', 'pass', 'read', 'flow', 'reb', 'pow'];
  // у бота прокачка как у среднего игрока: по два с половиной очка за пройденный матч, по порядку советов тренера
  // круг 12, заход 3: потолок уровня зависит от пути (путь 1: 3, путь 2: 5, путь 3: 4). Бот растёт под тот же потолок.
  // sx (только для замеров): 'max' = всё древо на потолке пути, 'hurt' = средний игрок пути 3 с четырьмя непочиненными откатами; 'rich' = сильный игрок (3.5 очка за матч), 'rich3' = он же при старом потолке в три уровня
  function skCapOf(p) { return p === 2 ? 5 : p === 3 ? 4 : 3; }
  function skPathOf(id) { return id > 40 ? 3 : id > 20 ? 2 : 1; }
  function skPathNow() { return typeof pxPath === 'function' && typeof pxNx === 'function' ? pxPath(pxNx()) : 1; }
  function skCap() { return skCapOf(skPathNow()); }
  function simSkills(id, sx) { var rich = sx === 'rich' || sx === 'rich3', o = {}, n = Math.round((id - 1) * (rich ? 3.5 : 2.5)), i = 0, guard = 0, cap = sx === 'rich3' ? 3 : skCapOf(skPathOf(id)); if (sx === 'max') { SKORDER.forEach(function (k) { o[k] = cap; }); return o; }
    while (n > 0 && guard++ < 400) { var k = SKORDER[i++ % SKORDER.length], lv = o[k] || 0; if (lv < cap && lv + 1 <= n) { o[k] = lv + 1; n -= lv + 1; } else if (i > SKORDER.length * (cap + 1)) break; }
    if (sx === 'hurt' && id > 40) { o.speed = Math.max(0, (o.speed || 0) - 1); o.shot = Math.max(0, (o.shot || 0) - 1); o.stam = Math.max(0, (o.stam || 0) - 2); } return o; }
  function SK(k) { if (SIM) { if (SIM.skId !== M.id) { SIM.skId = M.id; SIM.sk = simSkills(M.id, SIM.sx); } return SIM.sk[k] || 0; } return Math.max(0, (S.sk && S.sk[k]) || 0); }
  // уровни 4 и 5 продолжают ряд навыка шагом в 0.6 от последнего шага: расти есть куда, но прибавка скромнее
  function skv(k, arr) { var lv = SK(k); return lv <= 3 ? arr[lv] : arr[3] + (arr[3] - arr[2]) * 0.6 * (lv - 3); }
  function skEarned() { var n = 0; for (var k in (S.done || {})) if (S.done[k]) n += 1 + Math.max(0, (S.stars[k] || 0) - 1) + (S.s4 && S.s4[k] ? 1 : 0); return n + (S.skDec || 0) + (S.skRec || 0); }
  function skCost(lv) { return lv + 1; }
  // откат навыка (путь 3): уровень падает, а очки, потраченные на него, остаются потраченными; починка стоит отдельных очков (S.skFix)
  function skDmg(k) { return (S.skD && S.skD[k] && S.skD[k].n) || 0; }
  function skDmgAll() { var n = 0; for (var k in (S.skD || {})) n += skDmg(k); return n; }
  function skSpent() { var n = 0, k, ks = {}; for (k in (S.sk || {})) ks[k] = 1; for (k in (S.skD || {})) ks[k] = 1; for (k in ks) { var lv = ((S.sk && S.sk[k]) || 0) + skDmg(k); n += lv * (lv + 1) / 2; } return n + (S.skFix || 0); }
  function skFixCost(k) { return Math.ceil((((S.sk && S.sk[k]) || 0) + 1) / 2); }
  // ks: навыки по очереди, откатывается первый, у которого есть уровень. key: метка «один раз за карьеру». Больше четырёх непочиненных уровней не копится
  function skHurt(ks, n, why, key) { if (SIM || skPathNow() !== 3 || !S.sk) return null; S.skOnce = S.skOnce || {}; if (key && S.skOnce[key]) return null; var k = null, i; for (i = 0; i < ks.length; i++) if (S.sk[ks[i]] > 0) { k = ks[i]; break; }
    n = Math.min(n, k ? S.sk[k] : 0, 4 - skDmgAll()); if (!k || n <= 0) return null; S.sk[k] -= n; S.skD = S.skD || {}; S.skD[k] = { n: skDmg(k) + n, why: why }; if (key) S.skOnce[key] = 1; S.skNews = 'hurt';
    var c = 0, lv = S.sk[k]; for (i = 1; i <= n; i++) c += Math.ceil((lv + i) / 2); return { k: k, n: n, cost: c, name: skName(k) }; }
  function skHurtLine(h, lead) { return (lead || 'Цена:') + ' ' + h.name.toLowerCase() + ' −' + h.n + '. Починить можно в «Навыках» за ' + h.cost + ' ' + (h.cost === 1 ? 'очко' : h.cost < 5 ? 'очка' : 'очков'); }
  function skMigrate() { if (S.skV !== 2) { if (S.sk && skSpentOld()) S.skBack = true; S.sk = {}; S.skV = 2; save(); }
    if (SIM || typeof pxPath !== 'function') return; var p = skPathNow(), k, n = 0;
    if (p === 2 && !S.skG2) { S.skG2 = 1; S.skNews = 'grow'; save(); }
    if (p === 3 && !S.skG3) { S.skG3 = 1; for (k in (S.sk || {})) if (S.sk[k] > 4) { n += S.sk[k] - 4; S.sk[k] = 4; } S.skNews = 'vet'; S.skVetN = n; save(); } }
  function skSpentOld() { var n = 0; for (var k in (S.sk || {})) n += S.sk[k]; return n; }
  function skName(k) { var n = k; SKILLS.forEach(function (b) { b[2].forEach(function (q) { if (q[0] === k) n = q[1]; }); }); return n; }
  // совет тренера после матча: по тому, что реально мешало в игре
  function skAfter(g, r) { var kc = g.kc || {}, c = [];
    if ((r.hotShots || 0) >= 2) c.push(['reset', 'Ты бросал с горячей головой.']);
    if ((kc.steal || 0) >= 3) c.push(['bal', 'У тебя часто отбирали шайбу.']);
    if ((kc.block || 0) >= 3) c.push(['speed', 'Защитники успевали встать на линию броска.']);
    if ((kc.save || 0) >= 4) c.push([M.id >= 6 ? 'read' : 'shot', 'Вратарь много взял.']);
    if ((kc.late || 0) >= 1) c.push(['cool', 'Ты не успел бросить вовремя.']);
    if ((kc.icept || 0) >= 2) c.push(['pass', 'Твои пасы перехватывали.']);
    if (g.fought && !g.fightWin) c.push(['pow', 'Драку ты проиграл. Лучше бы не отвечал, но сила не помешает.']);
    SKORDER.forEach(function (k) { c.push([k, 'Дальше по плану.']); });
    var pick = c.filter(function (q) { return ((S.sk && S.sk[q[0]]) || 0) < skCap() && !skDmg(q[0]); })[0]; S.rec = pick ? { k: pick[0], why: pick[1], used: false } : null; }
  var ITEMS = { skates: ['ЗАТОЧКА ОТ ДЕДА', 'Дед', '«Коньки я наточил тебе сам, своим камнем. Лезвие теперь держит лёд, а остальное зависит от твоих ног.» Скорость выше.', 'trust'], tape: ['ЛЕНТА ШТАНГИ', 'Штанга', '«Это моя счастливая лента. С ней я попал в штангу всего два раза за матч, а это мой рекорд. Мотай её на крюк.» Бросить в касание можно дольше.', 'room'], stick: ['КЛЮШКА БАТИ', 'Батя', '«Забирай мою запасную клюшку. В этой лиге она играет дольше тебя, зато бросает от души.» Бросок сильнее.', 'room3'], helmet: ['ШЛЕМ С АВТОГРАФАМИ', 'Болельщики', '«Мы расписались на нём всем сектором. Носи его и помни, что за тебя здесь болеют даже в самый плохой вечер.» Голова греется меньше.', 'rep'],
    /* круг 12, заход 3: у каждого пути свои четыре подарка от своих людей. Поля: название, кто дарит, слова и действие, шкала, путь, чьё действие повторяет (skates, tape, stick, helmet) */
    gloves: ['ПЕРЧАТКИ КОРОЛЯ', 'Король', '«Держи мои старые перчатки. В них я забил свою первую сотню, и рука в них не дрожит. Только не потеряй.» Бросок сильнее.', 'rep', 2, 'stick'],
    laces: ['ШНУРКИ КЭПА', 'Кэп', '«Они вощёные. Затягивай туже, тогда конёк сидит как родной. Свои я меняю раз в сезон, а эти держи себе.» Скорость выше.', 'room', 2, 'skates'],
    wax: ['ВОСК ПРИНЦА', 'Принц', '«Натри крюк моим воском, и шайба сама к нему прилипнет. Только никому не рассказывай, что это я с тобой поделился.» Бросить в касание можно дольше.', 'rep', 2, 'tape'],
    board: ['ДОЩЕЧКА ШЕФА', 'Шеф', '«Возьмите мою дощечку, на ней нарисована вся наша игра. Когда знаешь, куда бежать, голова остаётся холодной. И улыбайтесь почаще.» Голова греется меньше.', 'trust', 2, 'helmet'],
    thermos: ['ТЕРМОС ШТАНГИ', 'Штанга', '«Это мой термос, в нём чай с чабрецом. Глотни между сменами, и голова сразу встанет на место. Мне помогает даже после третьей штанги за вечер.» Голова греется меньше.', 'room', 3, 'helmet'],
    whistle: ['СВИСТОК БАТИ', 'Батя', '«Это мой первый тренерский свисток, ещё с тех времён, когда я носил конусы. Повесь его в шкафчике: как вспомнишь мой свист, ноги сами побегут.» Скорость выше.', 'trust', 3, 'skates'],
    wrist: ['НАПУЛЬСНИК МАЛОГО', 'Малой', '«Это мой счастливый напульсник, я в нём забил первую шайбу за „Сталеваров“. Возьмите, вам он сейчас нужнее. Кисть в нём работает как пружина.» Бросок сильнее.', 'mal', 3, 'stick'],
    mittens: ['ВАРЕЖКИ АНИ', 'Аня', '«Я связала их сама, пока смотрела твои матчи. В хоккее я так ничего и не поняла, зато руки у тебя теперь будут тёплые и мягкие.» Бросить в касание можно дольше.', 'rep', 3, 'tape'] };
  function itPath(k) { return (ITEMS[k] && ITEMS[k][4]) || 1; }
  var ITLIFE = 4;
  // действует только надетая вещь своего пути; вещи прошлых путей лежат на полке «на память»
  function IT(e) { if (SIM || !S.inv) return 0; var p = G ? (G.itP || (G.itP = skPathNow())) : skPathNow(); for (var k in S.inv) { var q = S.inv[k], it = ITEMS[k]; if (it && q.on && q.left > 0 && (it[5] || k) === e && itPath(k) === p) return 1; } return 0; }
  function invGive() { if (SIM) return []; S.inv = S.inv || {}; var got = [], t = S.trust || 0, r = S.room || 0, p = S.rep || 0, D = S.done || {}, path = skPathNow(), low = typeof pxLow === 'function' && typeof pxNx === 'function' && pxLow(pxNx()), ml = typeof malLv === 'function' ? malLv() : 0,
      ok = { skates: t >= 2, tape: r >= 2, stick: r >= 3, helmet: p >= 2, gloves: D[22] && !low, laces: D[24] && r >= 2 && !low && !(S.p2 && S.p2.kepOut), wax: D[27] && p >= 2 && !low, board: D[29] && t >= 2 && !low, thermos: D[42], whistle: D[45] && t >= 2, wrist: D[47] && ml >= 2, mittens: D[50] && p >= 2 };
    for (var k in ITEMS) if (ok[k] && !S.inv[k] && itPath(k) === path) { S.inv[k] = { left: ITLIFE, on: false }; S.invNew = true; got.push(k); } return got; }
  function invWear() { if (SIM || !S.inv) return; var p = skPathNow(); for (var k in S.inv) if (S.inv[k].on && S.inv[k].left > 0 && itPath(k) === p) { S.inv[k].left--; if (S.inv[k].left <= 0) S.inv[k].on = false; } }
  function skPts() { return Math.max(0, skEarned() - skSpent()); }
  /* ---------- игровые ситуации (проба в одном матче): выход 2 в 0, 2 в 1 со стенкой, добивание ---------- */
  var PLAYTIP = { '20': ['ВЫХОД 2 В 0', 'Красная метка над тобой: вратарь на тебе, жми «Пас». Красная над партнёром: бей сам.', 'p20'],
    '21': ['2 В 1', 'Привёл защитника на себя: жми «Пас», партнёр бросит сам.', 'p21'],
    reb: ['ОТСКОК', 'Вратарь лежит. Доедь до шайбы и сразу бей.', 'reb'] };
  // матч 2: добивание. Матч 3: плюс выход 2 в 0. С матча 4: плюс стенка 2 в 1
  function playSet() { return M.id < 2 || M.noPlays ? [] : M.id === 2 ? ['reb'] : M.id === 3 ? ['reb', '20'] : ['reb', '20', '21']; }
  function playOn() { return playSet().length > 0 && !!G && G.lesson >= 9 && !G.so && WH() > H; }
  function playTip(k) { if (SIM) return; S.tips = S.tips || {}; if (S.tips['p' + k]) return; S.tips['p' + k] = 1; save(); G.pause = 6.5; G.pauseText = PLAYTIP[k]; G.pauseHold = true; G.pauseAge = 0; }
  function chNet(c) { if (!c || c.y >= 112 || c.y <= 6 || c.x <= 96 || c.x >= 224) return; var g = G, dl = c.x - 96, dr = 224 - c.x, db = 112 - c.y, dtp = c.y - 6, m = Math.min(dl, dr, db, dtp), side = g.px < 160 ? -1 : 1; if (m === db) { c.y = 112; if (g.py < 108) c.x += side * 2.2; } else if (m === dtp) { c.y = 6; c.x += side * 2.2; } else if (m === dl) { c.x = 96; if (g.py < c.y) c.y -= 1.6; } else { c.x = 224; if (g.py < c.y) c.y -= 1.6; } }
  function playEnd() { var g = G; if (!g) return; if (g.play || g.reb || g.rebShot) g.press = Math.max(0, Math.min(g.press - 0.2, 0.7)); if (g.play) { if (g.play.seg === g.seg) g.defs = g.play.defs; g.play = null; } g.reb = null; g.rebShot = false; }
  function playPlan() { var g = G; if (!playOn() || (g.night && g.night.solo)) return; g.playN = (g.playN || 0) + 1; var ps = playSet().filter(function (q) { return q !== 'reb'; }); var pe = typeof r12PlayN === 'function' ? r12PlayN() : 4; /* круг 12: Малой, который верит герою, открывается чаще */ if (ps.length && g.playN % pe === Math.min(2, pe - 1)) { g.playK = !g.playK; g.playNext = ps.length > 1 && !g.playK ? '21' : ps[0]; } }
  function modeOf() { return !SIM && S.mode && M && S.mode.id === M.id ? S.mode.k : ''; }
  function modeLv() { return modeOf() === 'hard' ? (S.mode.lv || 1) : 0; }
  function modeK() { var k = modeOf(); return k === 'hard' ? T.hardK[modeLv() - 1] : k === 'easy' ? T.easyK : 1; }
  function playLate() { var g = G; return g.seg < 3 && g.segLen - g.t < 10; }
  function playAnn() { var g = G, k = g.playNext; if (!k || g.playAnn || !playOn() || SY() <= 600 || g.faceoff || g.zoneNext || playLate()) return; g.playAnn = true; g.puck.t = Math.max(g.puck.t, 1.5); say(k === '20' ? 'ВЫХОД 2 В 0' : '2 В 1', '#2ce8f5', 2.2, k === '20' ? 'ПРИМИ ШАЙБУ И СМОТРИ НА МЕТКИ' : 'ПРИМИ ШАЙБУ И ЖМИ «ПАС»'); }
  function playStart() { var g = G, k = g.playNext, ann = g.playAnn; g.playAnn = false; if (!k || !playOn() || (SY() <= 600 && !ann) || (playLate() && !ann)) return; g.playNext = null;
    g.play = { k: k, defs: g.defs, seg: g.seg }; g.defs = []; g.ch = null; g.mate = { x: Math.max(44, Math.min(276, g.px < 160 ? g.px + 130 : g.px - 130)), y: g.py };
    if (!ann) say(k === '20' ? 'ВЫХОД 2 В 0' : '2 В 1', '#2ce8f5', 1.6, k === '20' ? 'КРАСНЫЙ ЗАКРЫТ, ЗЕЛЁНЫЙ ОТКРЫТ' : 'КНОПКА «ПАС», ПОТОМ ОТКРОЙСЯ'); log(M.id, 'play', { k: k, ann: ann ? 1 : 0 }); playTip(k); }
  // пас партнёру: нажать на него. В 2 в 1 защитник на линии паса перехватывает
  var PB = { x: function () { return CB.x(); }, y: 332, w: 108, h: 50 };
  function passOn() { var g = G, pl = g && g.play; return !!pl && !pl.pass && (!pl.one || (!SIM && g.recvAge >= 0.35)) && g.puck.s === 'ready' && g.pause <= 0 && (g.recvAge >= 0.5 || (!SIM && pl.n > 0 && g.recvAge >= 0.35)); }
  // партнёр придержал шайбу в выходе 2 в 0: можно попросить её обратно
  function backOn() { var g = G, pl = g && g.play; return !!pl && pl.k === '20' && !!pl.pass && pl.pass.ph === 'hold' && g.pause <= 0; }
  function playBack() { var g = G, pl = g.play; if (!backOn()) return false; if (passNet()) { pl.pass = { ph: 'back', t: 0.5, t0: 0.5, rim: rimSide() }; say('ПАС ВДОЛЬ БОРТА', '#2ce8f5', 1.2, 'ПРИМИ ЗА ВОРОТАМИ И ВЫЕЗЖАЙ'); SFX.pass(); buzz(10); log(M.id, 'play_back', { k: pl.k, n: pl.n || 0, rim: 1 }); return true; } pl.pass = { ph: 'back', t: 0.25, t0: 0.25 }; SFX.pass(); buzz(10); log(M.id, 'play_back', { k: pl.k, n: pl.n || 0 }); return true; }
  function playPass() { var g = G, pl = g.play; if (!passOn()) return false;
    if (passNet()) { say('ВОРОТА МЕШАЮТ', '#fee761', 1.1, 'ПАС СКВОЗЬ СЕТКУ НЕ ПРОЙДЁТ: ВЫЕЗЖАЙ ИЗ-ЗА ВОРОТ'); buzz(20); return false; }
    var st = stick(), mt = mateStick(); for (var k = 0.1; k <= 0.9; k += 0.05) if (hitDef(st[0] + (mt[0] - st[0]) * k, st[1] + (mt[1] - st[1]) * k)) { PR = null; breathSound(false); pl.msg = 'ЗАЩИТНИК СТОЯЛ НА ЛИНИИ ПАСА'; miss('ПЕРЕХВАТ', pl.msg, false, 'icept'); return true; }
    PR = null; breathSound(false); g.breath = 0; g.wasFull = false; g.puck = { s: 'wait' }; pl.one = false; pl.n = (pl.n || 0) + 1; pl.pass = { ph: 'to', t: 0.25, t0: 0.25, fx: st[0], fy: st[1] }; pl.pgk = pl.gk; pl.pgt = pl.gt; SFX.pass(); buzz(10); log(M.id, 'play_pass', { k: pl.k, n: pl.n, gk: pl.gk || null, left: pl.gt != null ? +pl.gt.toFixed(2) : null }); return true; }
  // T17: пас вдоль борта за ворота. Шайба идёт от партнёра к борту и по закруглению к герою
  function rimSide() { return G.px + 20 < 160 ? -1 : 1; }
  function rimX(side) { return side < 0 ? 14 - EX : 306 + EX; }
  function rimPt(mx, my, sx, sy, side, k) { var bx = rimX(side), by = 58; return k < 0.5 ? [mx + (bx - mx) * k * 2, my + (by - my) * k * 2] : [bx + (sx - bx) * (k * 2 - 1), by + (sy - by) * (k * 2 - 1)]; }
  // герой с шайбой за линией ворот: вратарь прижимается к ближней штанге и держит её ещё 0,6 с после выезда. Открыт только дальний угол
  function wrapStep(g, p, gs, dt) { if (SIM || WH() === H || g.so || g.soPend || g.empty || g.lesson < 9 || g.night) { g.wrapT = 0; return false; }
    if (p.s === 'ready' && g.py < 100) { g.wrapS = g.px + 20 < 160 ? -1 : 1; g.wrapT = 0.6; if (!g.wrapSaid && g.msgT <= 0.2 && !g.dkI && !g.dk && !g.cn && !(g.play && g.play.pass)) { /* подсказка только когда герой с шайбой за воротами и не идёт финт */ g.wrapSaid = 1; say('ВРАТАРЬ У БЛИЖНЕЙ ШТАНГИ', '#fee761', 1.5, typeof dekeCur === 'function' && dekeCur() && dekeCur()[0] === 'lac' && dekeOn(g) ? 'ЖМИ «ФИНТ»: ЛАКРОСС ИЗ-ЗА ВОРОТ' : 'ВЫЕЗЖАЙ: ОТКРЫТ ТОЛЬКО ДАЛЬНИЙ УГОЛ'); } }
    else if (g.wrapT > 0 && p.s !== 'fly') { g.wrapT -= dt; if (p.s !== 'ready') g.wrapT = 0; }
    if (p.s !== 'ready' && p.s !== 'fly') g.wrapSaid = 0;
    if (!(g.wrapT > 0)) return false; var tx = g.wrapS < 0 ? NET_L : NET_R - GW, d = tx - g.gx; g.gx += (d > 0 ? 1 : -1) * Math.min(Math.abs(d), gs * 1.4 * dt); g.gdir = -g.wrapS; return true; }
  function playTap(q) { var x = PB.x(); if (backOn()) { if ((q[0] >= W / 2) !== !!S.lefty || (q[0] > x - 6 && q[0] < x + PB.w + 6 && q[1] > PB.y - 6 && q[1] < PB.y + PB.h + 6)) { playBack(); return true; } return false; } if (!passOn()) return false; if (q[0] < x - 6 || q[0] > x + PB.w + 6 || q[1] < PB.y - 6 || q[1] > PB.y + PB.h + 6) return false; playPass(); return true; }
  function rebStart(p) { var g = G; if (!playOn() || p.reb || p.assist || g.reb || playSet().indexOf('reb') < 0 || Math.random() >= 0.45) return false;
    g.reb = { x: Math.max(50, Math.min(270, p.x + (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * 40))), y: 150 + Math.random() * 40, t: skv('reb', [2, 2.4, 2.8, 3.2]), t0: skv('reb', [2, 2.4, 2.8, 3.2]) }; g.puck = { s: 'wait' }; g.gfreeze = 2.4; g.ch = null; PR = null; breathSound(false);
    say('ОТСКОК!', '#fee761', 1, 'КАТИ К ШАЙБЕ И СРАЗУ БЕЙ'); SFX.post(); log(M.id, 'rebound'); playTip('reb'); return true; }
  // шаг ситуации. Возвращает true, если состояние шайбы сменилось и кадр надо закончить
  function playStep(dt) { var g = G, pl = g.play, st = stick();
    if (g.reb) { g.reb.t -= dt; if (Math.hypot(st[0] - g.reb.x, st[1] - g.reb.y) < 30) { g.reb = null; g.puck = { s: 'ready' }; g.recvAge = 0; g.recv = 0.35; g.clock = 1.8; g.grace = 1.3; g.rebShot = true; SFX.pass(); buzz(10); return true; }
      if (g.reb.t <= 0) { g.reb = null; miss('СЕЙВ', 'ОТСКОК УШЁЛ: К ШАЙБЕ НАДО ЕХАТЬ СРАЗУ', true, 'save'); return true; } return false; }
    if (!pl) return false;
    if (!pl.pass || pl.pass.ph !== 'hold') { var mx = Math.max(44, Math.min(276, 320 - g.px)); if (Math.abs(mx - g.px) < 100) mx = g.px < 160 ? g.px + 110 : g.px - 110; var my = Math.max(170, g.py - 14); g.mate.x += (mx - g.mate.x) * Math.min(1, dt * 5); g.mate.y += (my - g.mate.y) * Math.min(1, dt * 6); }
    if (pl.k === '20') { g.ch = null; if (!pl.gk) { pl.gk = Math.random() < 0.5 ? 'me' : 'mate'; pl.gt = T.gk20[0] + Math.random() * T.gk20[1]; } else if (!pl.pass && g.puck.s === 'ready' && g.pause <= 0) { pl.gt -= dt; if (pl.gt <= 0) { pl.sw = (pl.sw || 0) + 1; pl.gk = pl.gk === 'me' ? 'mate' : 'me'; pl.gt = T.gk20[0] + Math.random() * T.gk20[1]; } } if (pl.gk) pl.gx = (pl.gk === 'me' ? g.px : g.mate.x) < 160 ? NET_L : NET_R - GW; }
    if (pl.k === '21' && !pl.set) { pl.set = true; g.ch = { x: 160, y: Math.max(240, g.py - 250), v: 60 }; }
    if (!pl.pass) return false;
    var ps = pl.pass; ps.t -= dt;
    if (pl.k === '21' && g.ch) { var c = g.ch, dx = g.mate.x - c.x, dy = g.mate.y - c.y, d = Math.hypot(dx, dy) || 1; if (d > 46) { c.x += dx / d * 120 * dt; c.y += dy / d * 120 * dt; chNet(c); } }
    if (ps.t > 0) return true;
    if (ps.ph === 'back') { pl.pass = null; if (pl.k === '21') { pl.one = !ps.rim; if (g.ch) g.ch.v = 30; } else { pl.one = !ps.rim; pl.gk = 'mate'; pl.gt = T.gk20[0] * 0.7 + Math.random() * T.gk20[1]; } g.puck = { s: 'ready' }; g.recvAge = 0; g.recv = 0.35; g.clock = pl.k === '21' && !(pl.n > 1) ? 6 : Math.max(g.clock, 2.2); g.grace = 1.8; SFX.pass(); buzz(10); return true; }
    if (pl.k === '21') { if (ps.ph === 'to') { var c21 = g.ch, dm21 = c21 ? Math.hypot(c21.x - g.mate.x, c21.y - g.mate.y) : 999, de21 = c21 ? Math.hypot(c21.x - g.px, c21.y - g.py) : 999, far21 = g.mate.y >= 420;
        if (!SIM && !far21 && dm21 > 96) { var gc21 = g.gx + GW / 2, ms21 = mateStick(), sx21 = ms21[0], sy21 = ms21[1], ok21 = Math.abs(gc21 - g.px) <= Math.abs(gc21 - g.mate.x), tx21 = ok21 ? (gc21 < 160 ? 192 : 128) : gc21, an21 = Math.atan2(tx21 - sx21, sy21 - GOAL_Y);
          if (!ok21) pl.msg = 'ВРАТАРЬ ЖДАЛ ПАС: НАДО БЫЛО БИТЬ САМОМУ'; log(M.id, 'play_mate', { ok: ok21 ? 1 : 0 });
          g.puck = { s: 'fly', x: sx21, y: sy21, vx: Math.sin(an21) * FLY * 1.4, vy: -Math.cos(an21) * FLY * 1.4, sure: false, open: ok21, one: true, pierce: 0, skip: 0, slap: false, from: 200, top: false, breath: true, wide: false, first: false, press: false, assist: true, y0: sy21 }; if (typeof r12MateShot === 'function') r12MateShot(g, pl);
          pl.pass = null; g.trail = []; SFX.shot(); return true; }
        pl.pass = { ph: 'hold', t: 0.6, t0: 0.6 }; SFX.pass(); if (!SIM) say('ПАРТНЁР ВЕРНЁТ', '#fee761', 1, far21 ? 'ДО ВОРОТ ДАЛЕКО: ОН НЕ БРОСАЕТ' : 'ЗАЩИТНИК УСПЕЛ К НЕМУ: ОН НЕ БРОСАЕТ'); } else pl.pass = passNet() ? { ph: 'back', t: 0.5, t0: 0.5, rim: rimSide() } : { ph: 'back', t: 0.3, t0: 0.3 }; return true; }
    if (ps.ph === 'to' && !SIM && !(pl.pgk === 'me' && pl.pgt > T.gk20[2])) { pl.pass = { ph: 'hold', t: 0.75, t0: 0.75 }; SFX.pass(); return true; }
    // 2 в 0: партнёр бьёт в касание. Вратарь был на тебе: гол. Вратарь ждал пас: сейв
    var ms = mateStick(), sx = ms[0], sy = ms[1], goal = pl.pgk ? pl.pgk === 'me' && pl.pgt > T.gk20[2] : Math.random() < 0.5, tx = goal ? (g.gx + GW / 2 < 160 ? 192 : 128) : g.gx + GW / 2, ang = Math.atan2(tx - sx, sy - GOAL_Y);
    if (!goal) pl.msg = pl.pgk === 'me' ? 'ВРАТАРЬ УЖЕ ЕХАЛ ОБРАТНО: ПАС НАДО ОТДАВАТЬ РАНЬШЕ' : 'ВРАТАРЬ ЖДАЛ ПАС: НАДО БЫЛО БИТЬ САМОМУ';
    g.puck = { s: 'fly', x: sx, y: sy, vx: Math.sin(ang) * FLY * 1.4, vy: -Math.cos(ang) * FLY * 1.4, sure: false, open: goal, one: true, pierce: 0, skip: 0, slap: false, from: 200, top: false, breath: true, wide: false, first: false, press: false, assist: true, y0: sy }; if (typeof r12MateShot === 'function') r12MateShot(g, pl);
    pl.pass = null; g.trail = []; SFX.shot(); return true; }
  function playDraw(g) { var pl = g.play, s = stick();
    if (g.reb) { var rk = g.reb.t / g.reb.t0; puckAt(g.reb.x, g.reb.y); cx.strokeStyle = '#fee761'; cx.lineWidth = 4; cx.beginPath(); cx.arc(g.reb.x, g.reb.y, 14 + (g.T * 30 % 10), 0, 6.3); cx.stroke(); cx.strokeStyle = rk < 0.35 ? '#e43b44' : '#ffffff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(g.reb.x, g.reb.y, 30, -Math.PI / 2, -Math.PI / 2 + 6.283 * rk); cx.stroke(); }
    if (!pl) return;
    function tagAt(x, y, t, c) { cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; var w = cx.measureText(tr(t)).width + 10; R(OUT, x - w / 2 - 1, y - 1, w + 2, 15); R(c, x - w / 2, y, w, 13); cx.fillStyle = OUT; cx.fillText(tr(t), x, y + 3); cx.textAlign = 'left'; }
    if (g.puck.s === 'ready' && !pl.pass && g.pause <= 0) {
      if (pl.k === '20' && pl.gk) { var meCl = pl.gk === 'me', blink = Math.floor(g.T * 5) % 2; cx.lineWidth = 4;
        cx.strokeStyle = meCl ? '#e43b44' : '#63c74d'; cx.beginPath(); cx.arc(g.px, g.py, 32, 0, 6.3); cx.stroke(); cx.strokeStyle = meCl ? '#63c74d' : '#e43b44'; cx.beginPath(); cx.arc(g.mate.x, g.mate.y, 32, 0, 6.3); cx.stroke();
        cx.setLineDash([5, 5]); cx.lineWidth = 2; cx.strokeStyle = 'rgba(228,59,68,.8)'; cx.beginPath(); cx.moveTo(g.gx + GW / 2, 100); cx.lineTo(meCl ? g.px : g.mate.x, (meCl ? g.py : g.mate.y) - 30); cx.stroke(); cx.setLineDash([]);
        tagAt(g.px, g.py + 34, meCl ? 'ЗАКРЫТ' : (blink ? 'БЕЙ!' : 'ОТКРЫТ'), meCl ? '#e43b44' : '#63c74d'); tagAt(g.mate.x, g.mate.y - 52, meCl ? (blink ? 'ПАС!' : 'ОТКРЫТ') : 'ЗАКРЫТ', meCl ? '#63c74d' : '#e43b44'); }
      else if (pl.one) tagAt(g.px, g.py + 34, 'БЕЙ!', Math.floor(g.T * 6) % 2 ? '#fee761' : '#ffffff');
      else { cx.setLineDash([6, 6]); cx.lineWidth = 2; cx.strokeStyle = 'rgba(44,232,245,.7)'; var mt0 = mateStick(); cx.beginPath(); cx.moveTo(s[0], s[1]); cx.lineTo(mt0[0], mt0[1]); cx.stroke(); cx.setLineDash([]); } }
    if (pl.pass) { var ps = pl.pass, k = 1 - Math.max(0, ps.t) / ps.t0, mt1 = mateStick(), mx = mt1[0], my = mt1[1]; if (ps.ph === 'to') puckAt(ps.fx + (mx - ps.fx) * k, ps.fy + (my - ps.fy) * k); else if (ps.ph === 'hold') puckAt(mx, my); else if (ps.rim) { var rq = rimPt(mx, my, s[0], s[1], ps.rim, k); cx.strokeStyle = 'rgba(44,232,245,.55)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(mx, my); if (k >= 0.5) cx.lineTo(rimX(ps.rim), 58); cx.lineTo(rq[0], rq[1]); cx.stroke(); puckAt(rq[0], rq[1]); } else puckAt(mx + (s[0] - mx) * k, my + (s[1] - my) * k); }
  }
  function nextPuck(d) { playEnd(); G.playAnn = false; playPlan(); G.mate = SY() > 600 ? { x: 30 - EX + Math.random() * (260 + 2 * EX), y: WH() - (G.u4D ? 290 : 96) + Math.random() * 62 } : { x: WH() > H || Math.random() >= 0.5 ? 290 + EX : 30 - EX, y: (SY() > 320 ? WH() - 230 : 255) + Math.random() * 95 }; G.puck = { s: 'in', t: (d || 1.5) * (G.fast ? 0.65 : 1) * (G.lastSlap ? 1.6 : 1) * tv('paceK') * (WH() > H ? T.paceL : 1) * (G.passK || 1) * (G.flow > 0 ? 0.7 : 1) * (1 + 0.6 * (G.mheat || 0)) * (G.sit === 'pp' ? 0.85 : G.sit === 'pk' ? 1.45 : 1) }; G.ch = null; }
  function coach(title, text) { var c = els.coach; if (!title) { c.hidden = true; return; } var sh = showTip(title); c.className = 'coach' + (G && G.lesson >= 9 ? ' coach--low' : '') + (sh ? ' coach--show' : ''); title = hands(title); text = hands(sh ? sh[1] : text); if (c.getAttribute('data-k') !== title) { c.setAttribute('data-k', title); c.innerHTML = (sh ? '<canvas data-show="' + sh[0] + '" width="320" height="220"></canvas>' : '') + '<b>' + title + '</b><p>' + text + '</p>'; } c.hidden = false; }
  function heatUp(v, why) { var g = G; if (why !== 'noise') v *= skv('reset', [1.1, 1, 0.88, 0.78]) * (1 - 0.1 * IT('helmet')); g.heat = Math.min(1, g.heat + v); g.shake = 0.25; log(M.id, 'heat', { by: why, heat: +g.heat.toFixed(2) }); }
  // буллиты: темп соперника объявлен заранее, как и красные метки
  var SOSTILL = 3; // T8: столько секунд на буллите можно не двигаться вперёд
  function soShot() { var g = G; if (g.so) { g.so.y0 = null; g.so.still = 0; g.so.warn = 0; } g.noise = 0; g.shadow = false; g.ch = null; say('БУЛЛИТ ' + ((g.so && g.so.n || 0) + 1), '#fee761', 1.6, 'ТИШИНА. ТОЛЬКО ТЫ И ВРАТАРЬ'); g.px = 160; g.py = 330; g.vx = 0; g.vy = 0; g.ax = 1; g.ay = 0; g.puck = { s: 'in', t: 0.8 }; marks(); }
  function soResult(sc) {
    var g = G, so = g.so, r = so.n < 3 ? (M.soSeq || [1, 0, 0])[so.n] : (so.n % 2 === 0 ? 1 : 0); if (sc) so.you++; so.riv += r; so.n++; (so.h = so.h || []).push([sc ? 1 : 0, r]); marks();
    g.pause = 2.4; g.pauseText = [sc ? 'ТЫ ЗАБИЛ' : 'НЕ ЗАБИЛ', 'Ты: ' + (sc ? 'гол' : 'мимо') + '. Соперник: ' + (r ? 'гол' : 'сейв твоего вратаря') + '. Буллиты ' + so.you + ':' + so.riv];
    if (!g.done && ((so.n >= 3 && so.you !== so.riv) || (so.n < 3 && Math.abs(so.you - so.riv) > 3 - so.n))) { if (so.you > so.riv) g.you++; else g.riv++; g.endHow = ' ПО БУЛЛИТАМ'; g.soFin = [so.you, so.riv]; g.done = true; g.afterPause = null; } else if (!g.done) g.afterPause = soShot;
  }
  function breathT() { var y = stick()[1]; return (G.flow > 0 ? 0.6 : 1) * G.breathK * skv('focus', [1.08, 1, 0.93, 0.87]) * (0.4 + 0.72 * Math.max(0, Math.min(1, (y - 140) / 260))); }
  function outK(y) { return Math.max(0, Math.min(1, (262 - y) / 112)); }
  function saveHalf(top, y, seen) { return top ? tv('topR') * T.topK + 10 * outK(y) : GW / 2 + 3 + 18 * outK(y) + (seen ? T.seenAdd : 0); }
  function topW() { return S.role === 'F' ? 1.0 : T.dTop; }
  // точка шайбы у героя и у партнёра: одна для рисунка линии, проверки помехи и полёта шайбы (27 декабря 2026). Новые фигурки (pl2-next.js) подменяют обе точки на крюк клюшки
  function stick() { return [G.px + 20, G.py + 20]; }
  function mateStick() { return [G.mate.x + 20, G.mate.y + 20]; }
  // направление броска: противоположно оттяжке; короткий тап бьёт в центр ворот
  function aim() {
    var s = stick(), dx = 160 - s[0], dy = GOAL_Y - s[1], armed = false;
    var moved = false;
    if (PR) { var ax = PR.x - PR.ox, hyp = Math.hypot(ax, PR.y - PR.oy); moved = hyp >= 10; if (PR.id === -1 || moved || performance.now() - PR.t0 > 200) { var ax2 = Math.abs(ax) < 4 ? 0 : ax - (ax > 0 ? 4 : -4), tx = Math.max(NET_L - 16, Math.min(NET_R + 16, 160 + ax2 * AIMK)); G.aimX = G.aimX == null ? tx : G.aimX + (tx - G.aimX) * 0.4; dx = G.aimX + (G.noise > 0 ? Math.sin(G.T * 11) * 12 : 0) - s[0]; dy = GOAL_Y - s[1]; armed = true; if (PR.id === -1) moved = true; } else G.aimX = null; } else if (G) G.aimX = null;
    return { a: Math.max(-1.25, Math.min(1.25, Math.atan2(dx, -dy))), armed: armed, moved: moved };
  }
  function spreadA() { var g = G, b = Math.min(1, g.breath), e = (1 - (1 - b) * (1 - b)) * (inZone() ? 1 : 0.5); return Math.max(0.008, (0.035 + g.heat * 0.5) * (1 - 0.85 * e * (1 - 0.6 * g.heat)) * (S.role === 'F' ? T.fSpread : T.dSpread)); }
  // скорость броска, который выйдет прямо сейчас: линия прицела считает помеху на той же скорости, что и полёт
  function shotFs(slap, one, far) { return (slap || one ? 1.5 : far ? T.dFar : 1) * skv('shot', [1, 1.05, 1.1, 1.15]) * (1 + 0.05 * IT('stick')); }
  function shotOne(g, A, slap) { return (!!M.oneT && !slap && A.armed && g.recvAge < skv('recv', [0.6, 0.75, 0.9, 1.05]) + 0.15 * IT('tape')) || (!!g.play && !!g.play.one && !slap && g.recvAge < 0.9 + 0.15 * SK('recv')); }
  function laneFs(A) { var g = G, s = stick(); if (g.rebShot || (g.play && g.play.one && g.recvAge < 0.9 + 0.15 * SK('recv'))) return 1.4; return shotFs(false, shotOne(g, A, false), S.role === 'D' && s[1] > 262); }
  function isTop() { return G.wasFull && G.over <= topW(); }
  function shoot(slap) {
    var g = G, p = g.puck; if (p.s !== 'ready' || g.pause > 0) return;
    if (stick()[1] < 100) { say('ВЫЕЗЖАЙ', '#feae34', 0.9, 'ИЗ-ЗА ВОРОТ НЕ БРОСИТЬ'); return; }
    var s = stick(), A = aim(); slap = !!slap && !A.armed; if (!g.rebShot && g.play && g.play.one && g.recvAge < 0.9 + 0.15 * SK('recv')) g.rebShot = 2; if (g.rebShot) slap = false; var one = shotOne(g, A, slap); var far = S.role === 'D' && s[1] > 262, fs = shotFs(slap, one, far); g.lastSlap = slap;
    var b = slap ? 0 : Math.min(1, g.breath), withBreath = b >= 0.5, wheels = M.id <= 2 && inZone() && !A.moved, fullNoAim = false, top = !slap && isTop() && inZone(), sp = top ? 0 : slap ? T.slapSp * skv('slap', [1, 0.8, 0.62, 0.48]) + g.heat * 0.5 * skv('slap', [1, 0.85, 0.7, 0.55]) : spreadA(), ang = A.a + (Math.random() * 2 - 1) * sp;
    var sure = top && !S.firstTop && !SIM; if (sure) { S.firstTop = true; save(); ang = Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y); }
    if (top && !sure && wheels) ang = Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y);
    if (top) { var xt0 = s[0] + Math.tan(ang) * (s[1] - GOAL_Y), xt1 = Math.max(NET_L + 12, Math.min(NET_R - 12, xt0)); if (xt1 !== xt0) ang = Math.atan2(xt1 - s[0], s[1] - GOAL_Y); }
    var xc0 = s[0] + Math.tan(A.a) * (s[1] - GOAL_Y - 2), openNow = top && !wheels && !((!g.empty && Math.abs(xc0 - (g.gx + GW / 2)) < saveHalf(true, s[1], false)) || xc0 < NET_L + 2 || xc0 > NET_R - 2);
    var dist = (s[1] - GOAL_Y) / Math.cos(A.a), spx = Math.tan(sp) * dist;
    g.puck = { s: 'fly', x: s[0], y: s[1], vx: Math.sin(ang) * FLY * (top ? T.topV : fs), vy: -Math.cos(ang) * FLY * (top ? T.topV : fs), sure: sure, open: openNow, noAimFull: fullNoAim, one: one, pierce: far && !slap ? T.pierce : 0, skip: 0, slap: slap, from: s[1], top: top, breath: withBreath, wide: spx > 22,
      first: !!(g.rivGoals.length && g.firstAfter === null), press: !!(g.ch && Math.hypot(g.ch.x - g.px, g.ch.y - g.py) < 80) || g.clock < 3 };
    if (g.rebShot) { var wasReb = g.rebShot === true; g.rebShot = false; var ra = A.armed ? A.a : Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y); g.puck.vx = Math.sin(ra) * FLY * 1.4; g.puck.vy = -Math.cos(ra) * FLY * 1.4; g.puck.reb = wasReb; g.puck.one = true; g.puck.top = false; g.puck.wide = false; if (!A.armed) g.puck.open = true; }
    g.puck.y0 = s[1]; g.puck.lane = !!laneBlocked(s, typeof ra === 'number' ? ra : A.a, false, Math.hypot(g.puck.vx, g.puck.vy) / FLY);   // что показывала линия в момент броска: красная (true) или чистая (false)
    if (g.play && g.play.k === '20' && g.play.gk === 'me') { g.puck.big = true; g.puck.open = false; g.play.msg = 'ВРАТАРЬ БЫЛ НА ТЕБЕ: ПАРТНЁР СТОЯЛ ОТКРЫТЫЙ'; }
    if (withBreath) { if (++g.breathRow >= 3) { g.breathRow = 0; deed('disc'); } } else g.breathRow = 0;
    g.shots++; if (withBreath) g.breathShots++; if (spx <= 14) g.narrow++; g.trail = []; if (g.night && g.night.rec && typeof yardShot === 'function') yardShot(g, spx <= 14 && withBreath);
    g.hN++; g.hSide += s[0] + Math.tan(A.a) * (s[1] - GOAL_Y) < 160 ? -1 : 1; g.hB += b; g.hY += s[1];
    if (g.heat >= 0.66) g.hotShots++; if (g.segShots++ === 0) g.segFirst[g.seg] = withBreath; if (g.shots === 0) g.firstShotBreath = withBreath;
    if (g.rivGoals.length && g.firstAfter === null) { g.firstAfter = withBreath; g.firstAfterBreath = withBreath; }
    log(M.id, 'shot', { width: Math.round(spx * 2), breath: +b.toFixed(2), top: top, heat: +g.heat.toFixed(2), aimed: A.moved, slap: slap, far: far, one: one });
    g.breath = 0; g.over = 0; g.wasFull = false; g.breathing = false; breathSound(false); SFX.shot();
    if (!slap && !A.armed) { if (++g.noAim >= 3 && g.lesson >= 9 && !M.noHints && !SIM) { g.noAim = -6; g.tipQ.push({ a: 'ВЕДИ ПАЛЕЦ, ЧТОБЫ ПРИЦЕЛИТЬСЯ', b: 'Веди палец броска вбок: метка в воротах едет за ним. Не двигаешь: бросок идёт прямо в центр.', t: 4 }); } } else if (A.armed) g.noAim = Math.min(0, g.noAim);
    if (g.lesson === 3 && slap) { g.lesson = 9; S.taught = true; save(); }
    if (g.lesson === 1) { if (withBreath) g.lesson = 2; else if (++g.l1 >= 6) g.lesson = 2; }
  }
  function miss(text, why, soft, kind) {
    var g = G, wasFace = g.faceoff; if (g.play && g.play.msg) { why = g.play.msg; g.play.msg = null; } g.kc = g.kc || {}; g.kc[kind] = (g.kc[kind] || 0) + 1; if (kind === 'save' || kind === 'post' || kind === 'block') crowdMood(kind === 'post' ? -0.7 : -0.4); if (kind === 'late') bark('ДЕД', ['Бросай, не тяни!', 'Быстрее решай!']); else if (kind === 'steal' && Math.random() < 0.6) bark('ДЕД', ['Не возись с шайбой!', 'Двигайся! Не стой!']); else if (kind === 'save' && G.puck && G.puck.from >= 400) bark('ДЕД', ['Ближе подойди!', 'Заедь в зону!']); if (g.missRow === 1 && kind !== 'post') bark('ШТАНГА', ['Не спеши. Замри.', 'Дыши. Потом бей.']); if (kind === 'icept' && !wasFace) bark('ШТАНГА', ['Жди пас у своей синей!', 'Не убегай, я отдаю!']); if (g.shadow && g.missRow >= 1 && kind !== 'post') { g.shadow = false; g.shadowMsg = -2; log(M.id, 'shadow_off'); } g.faceoff = false; if (kind === 'icept' && !wasFace) g.icOwn = (g.icOwn || 0) + 1; g.streak = 0; g.missRow++; g.topRow = 0; g.flow = 0; if (kind === 'steal' || kind === 'poke' || kind === 'late' || kind === 'icept') { g.losses++; if (g.seg >= 2) g.lossesEnd = (g.lossesEnd || 0) + 1; } if (kind === 'steal' || kind === 'poke' || kind === 'late' || kind === 'icept') g.safe = true;
    if ((kind === 'steal' || kind === 'poke' || kind === 'late' || kind === 'icept') && g.lesson >= 9 && !g.so && !(kind === 'icept' && wasFace)) g.press = Math.min(0.99, g.press + tv('push') * (M.id <= 3 ? 1 : 1.3)); heatUp(kind === 'badpass' ? 0.05 : soft || kind === 'poke' || kind === 'steal' || kind === 'icept' ? 0.1 : 0.22, kind); if (kind === 'badpass') g.safe = true; log(M.id, 'miss', { kind: kind });
    say(text, soft ? '#fee761' : '#e43b44', 1.7, why); if (soft) SFX.post(); else SFX.bad(); nextPuck(soft ? 1.6 : 1.9);
    if (fightM() && !g.fightDone && !(S.fs && S.fs[M.id]) && !S.nofight && !SIM && !g.so && g.seg >= 1 && g.seg < 3 && g.segLen - g.t > 8 && (M.oid === 7 || kind === 'save' || kind === 'block' || kind === 'steal' || kind === 'wide')) fightStart(); if (g.so) { g.puck = { s: 'wait' }; g.soPend = { t: 1.2, sc: false }; }
  }
  // стержень: два быстрых тапа левым пальцем. При холодной голове не тратится
  var DEEDS = { calm: ['Спокойствие', 'Смирение'], disc: ['Дисциплина', 'Уважение'], grit: ['Упорство', 'Трудолюбие'], brave: ['Смелость'], resp: ['Ответственность', 'Честность'], joy: ['Радость игры', 'Любопытство', 'Верность команде'] };
  var HINT = { calm: 'полный выдох сразу после пропущенной', disc: 'три броска подряд с выдохом', grit: 'гол с выдохом после двух промахов подряд', brave: 'гол под давлением: защитник рядом или время на исходе', resp: 'гол первым же броском после пропущенной', joy: 'два гола подряд' };
  var SHORT = { calm: 'ВЫДОХ СРАЗУ ПОСЛЕ ПРОПУЩЕННОЙ', disc: '3 БРОСКА ПОДРЯД С ВЫДОХОМ', grit: 'ГОЛ С ВЫДОХОМ ПОСЛЕ 2 ПРОМАХОВ', brave: 'ГОЛ, КОГДА ЗАЩИТНИК РЯДОМ', resp: 'ГОЛ ПЕРВЫМ БРОСКОМ ПОСЛЕ ПРОПУЩЕННОЙ', joy: '2 ГОЛА ПОДРЯД' };
  function shortOf(v) { for (var k in DEEDS) if (DEEDS[k].indexOf(v) >= 0) return SHORT[k]; return ''; }
  function hintOf(v) { for (var k in DEEDS) if (DEEDS[k].indexOf(v) >= 0) return HINT[k]; return ''; }
  // стержень заряжается и на льду: поступком в духе выбранного сильного качества
  function deed(k) {
    var g = G; if (!g || g.core || M.id < 2) return; var q = DEEDS[k].filter(function (v) { return S.values.indexOf(v) >= 0; })[0]; if (!q) return;
    g.deedC = (g.deedC || 0) + 1; if (g.coreUsed && g.deedC < (SK('char') >= 2 ? 1 : 2)) { if (g.msgT > 0.3) g.sub = 'СУПЕРСИЛА: ПОЛОВИНА. ЕЩЁ ОДИН ПОСТУПОК'; return; } g.deedC = 0;
    g.core = true; S.core = true; save(); log(M.id, 'charge', { by: k, q: q });
    if (g.msgT > 0.3) g.sub = 'СТЕРЖЕНЬ ЗАРЯЖЕН: ' + q.toUpperCase(); else say('СТЕРЖЕНЬ ЗАРЯЖЕН', '#2ce8f5', 1.8, q.toUpperCase()); SFX.full();
  }
  // с шайбой нельзя: въезжать в зону вратаря и вплотную сближаться с защитником
  function danger() { var g = G; if (g.dkI) return ''; var st = stick(); if (!g.empty && !g.rebShot && st[1] < 137 && st[1] > 96 && st[0] > 102 && st[0] < 218) return 'poke'; if (!(g.grace > 0)) for (var i = 0; i < g.defs.length; i++) if (Math.hypot(g.px - (g.defs[i].x + 25), g.py - (g.defs[i].y + 15)) < skv('bal', [30, 28, 26, 24])) return 'def'; return ''; }
  // Блок (27 декабря 2026). Рамка по телу защитника: 36 на 48 точек по середине фигурки (тело плюс половина шайбы с каждой стороны, решение владельца), без клюшки. Защитник позади точки броска (дальше от ворот, чем шайба в момент броска: y0) не блокирует.
  // bodyHit: 0 никто, 1 защитник, 2 опекун. laneBlocked считает тот же путь, что и полёт: та же точка, та же скорость (fs), защитники едут и стоят у борта так же, как в update
  function bodyAt(x, y, bx, by, y0) { return x > bx - 18 && x < bx + 18 && y > by - 24 && y < by + 24 && !(y0 != null && by >= y0); }
  function bodyHit(x, y, y0) { var g = G, c = g.ch; for (var i = 0; i < g.defs.length; i++) if (bodyAt(x, y, g.defs[i].x + 25, g.defs[i].y + 16, y0)) return 1; return c && bodyAt(x, y, c.x, c.y, y0) ? 2 : 0; }
  function laneBlocked(s, a, top, fs) { var g = G, v = FLY * (top ? T.topV : fs || 1), c = g.ch, h = 0.004, i, dh = (typeof SID === 'function' ? SID(M.id) : M.id) >= 5 ? T.defHold : 0, ds = g.defs.map(function (d) { return { x: d.x, y: d.y, v: d.v, h: d.hold > 0 ? d.hold : 0 }; });
    for (var t = 0; t < 2; t += h) { var x = s[0] + Math.sin(a) * v * t, y = s[1] - Math.cos(a) * v * t; if (y <= GOAL_Y) return null;
      for (i = 0; i < ds.length; i++) { var d = ds[i]; if (bodyAt(x, y, d.x + 25, d.y + 16, s[1])) return [x, y]; if (d.h > 0) d.h -= h; else { d.x += d.v * h; if (d.x < 16 - EX) { d.x = 16 - EX; d.v = -d.v; d.h = d.y < 300 ? dh : 0; } if (d.x > W - 50 + EX) { d.x = W - 50 + EX; d.v = -d.v; d.h = d.y < 300 ? dh : 0; } } }
      if (c && bodyAt(x, y, c.x, c.y, s[1])) return [x, y]; } return null; }
  // настоящая причина блока: линия была красной в момент броска (lane), бросок партнёра, защитник, который едет за героем, подъехал уже после броска, разброс увёл шайбу с чистой линии
  function blockWhy(p, hb) { if (p.assist) return 'ЗАЩИТНИК ЗАКРЫЛ БРОСОК ПАРТНЁРА'; if (p.lane !== false) return 'ЗАЩИТНИК БЫЛ НА ЛИНИИ БРОСКА'; if (hb === 2) return 'ЛИНИЯ БЫЛА ЧИСТОЙ: ЗАЩИТНИК УСПЕЛ ПОДЪЕХАТЬ'; return G.heat >= 0.33 ? 'ГОЛОВА ГОРЯЧАЯ: ШАЙБА УШЛА С ЛИНИИ В ЗАЩИТНИКА' : 'ШАЙБА УШЛА К КРАЮ ПРИЦЕЛА И ЗАДЕЛА ЗАЩИТНИКА'; }
  // пас не ходит сквозь сетку ворот
  function netCut(x1, y1, x2, y2) { for (var k = 0; k <= 1; k += 0.03) { var x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k; if (x > NET_L - 3 && x < NET_R + 3 && y > GOAL_Y - 26 && y < GOAL_Y + 1) return true; } return false; }
  function passNet() { var g = G, st = stick(); return !!(g && g.mate) && WH() > H && netCut(st[0], st[1], mateStick()[0], mateStick()[1]); }
  function passBlocked() { var g = G, st = stick(), mt = mateStick(), mx = mt[0], my = mt[1]; for (var k = 0; k <= 1; k += 0.04) if (hitDef(mx + (st[0] - mx) * k, my + (st[1] - my) * k)) return true; return false; }
  function hitDef(x, y, y0) { return bodyHit(x, y, y0); }
  // своё слово: короткий тап левым пальцем убирает шум трибун и на несколько секунд не даёт ему вернуться
  // прописка команд. Города вымышленные; на совпадение с настоящими не проверены
  var CITY = { 'Северный Ветер': 'Ледогорск', 'Докеры': 'Ледогорск', 'Кометы': 'Синеозёрск', 'Вьюга': 'Буранск', 'Кедры': 'Кедроград', 'Айсберг': 'Порт-Северный', 'Прибой': 'Южная Гавань', 'Ледоруб': 'Усть-Ледовск', 'Малая Медведица': 'Медвежий', 'Полюс': 'Полярск', 'Утёс': 'Утёсовск', 'Туман': 'Туманск', 'Звезда Столицы': 'Звездоград', 'Сталевары': 'Сталегорск', 'Рудокопы': 'Седогорск', 'Буровики': 'Нефтеозёрск' };
  function cityOf(t) { return CITY[t] ? ', ' + CITY[t] : ''; }
  var TIPS = { flow: ['ПОТОК', 'Три идеальных гола подряд, и на восемь секунд выдох и пас быстрее. Промах его обрывает.'],
    aim: ['ТЕПЕРЬ ЦЕЛЬСЯ САМ', 'Раньше бросок сам шёл в свободный угол. Больше нет. Веди палец броска вбок: метка в воротах едет за ним. Белый круг: угол открыт, это гол. Красный крест: там вратарь.'],
    coreBtn: ['СУПЕРСИЛА', 'Характер это твоя суперсила. Голова кипит: жми кнопку справа, и она остынет.'],
    oneT: ['БРОСОК В КАСАНИЕ', 'Поставь палец броска ещё до паса, наведи метку и отпусти сразу, как принял шайбу. Только с холодной головой.'],
    mate: ['ГОЛОВА ПАРТНЁРА', 'Полоска над партнёром. Когда она красная, его пас может не дойти. Твой гол её остужает.'],
    mirror: ['ВРАТАРЬ-ЗЕРКАЛО', 'Он идёт за твоим прицелом, пока ты держишь палец. После выдоха плавно сдвинь прицел и сразу бросай. Резкий рывок пальцем собьёт выдох.'],
    noise: ['ШУМ ТРИБУН', 'Линия дрожит. Короткий тап пальцем, которым ведёшь игрока: твоё слово уберёт шум.'] };
  function tipOnce(k) { if (!G || M.noHints || SIM) return; S.tips = S.tips || {}; if (S.tips[k]) return; S.tips[k] = 1; save(); G.tipQ.push({ a: TIPS[k][0], b: TIPS[k][1], t: Math.max(6, TIPS[k][1].split(' ').length * 0.45), hold: 1 }); }
  var P1TIPS = ['aim', 'flow', 'coreBtn', 'oneT', 'mate', 'mirror', 'noise', 'deke5', 'pd5', 'rew5', 'night5', 'p20', 'p21', 'preb'];
  function p1Grad() { if (SIM || !M || !G || !(M.id > 20) || (G.daily && G.daily.ded)) return; S.tips = S.tips || {}; var ch = false; P1TIPS.forEach(function (k) { if (!S.tips[k]) { S.tips[k] = 1; ch = true; } }); ['oneTaught', 'mirTaught', 'taught', 'firstTop'].forEach(function (k) { if (!S[k]) { S[k] = true; ch = true; } }); if (!S.zoneSeen) { S.zoneSeen = 1; ch = true; } if (G.lesson < 9) G.lesson = 9; if (ch) save(); }
  function matchTips() { p1Grad(); if (M.id >= 7 && !SIM) { G.know = knowSide(M.id); var kk = 'know' + Math.ceil(M.id / 20); S.tips = S.tips || {}; if (G.know && !S.tips[kk]) { S.tips[kk] = 1; save(); G.tipQ.push({ a: 'ОН ИЗУЧИЛ ТЕБЯ', b: 'Соперник смотрел твои матчи: ты чаще бьёшь ' + (G.know > 0 ? 'вправо' : 'влево') + '. Вратарь ждёт там. Удиви его.', t: 4 }); } } if (M.id >= 3) tipOnce('aim'); if (M.flow) tipOnce('flow'); if (M.oneT) tipOnce('oneT'); if (M.mateHead) tipOnce('mate'); if (G.mg && G.mg.mirror) tipOnce('mirror'); }
  function useWord() {
    var g = G; if (!g || g.pause > 0 || !(g.noise > 0)) return;
    g.noise = 0; g.shield = skv('word', [4.5, 6.5, 8.5, 11]); g.trig++; if (g.tip && g.tip.a === TIPS.noise[0]) g.tip.t = 0; log(M.id, 'word'); g.hush = 0.7; say(String(S.reset && S.reset.w ? S.reset.w : 'Здесь').toUpperCase() + '!', '#2ce8f5', 1.4, 'ТИШИНА'); SFX.full(); buzz(15); return true;
  }
  var CB = { x: function () { return S.lefty ? 10 - EX : W - 118 + EX; }, y: 396, w: 108, h: 44 };
  function coreBtnOn() { var g = G; return !!g && !g.fight && g.pause <= 0 && g.core && g.heat >= 0.33 && M.id >= 2 && S.values.length > 0; }
  function useCore() {
    var g = G; if (!g || g.pause > 0 || M.id < 2 || !S.values.length) return;
    if (!g.core) { g.falseTaps++; return say('СТЕРЖЕНЬ ПУСТ', '#8b9bb4', 1.4, 'ЗАРЯДИ ПОСТУПКОМ В ДУХЕ СВОЕГО КАЧЕСТВА'); }
    if (g.heat < 0.33) g.falseTaps++;
    if (g.heat < 0.33) return say('ГОЛОВА ХОЛОДНАЯ', '#63c74d', 1.4, 'СТЕРЖЕНЬ ОСТАЛСЯ ПРИ ТЕБЕ');
    boxEv(g, 'c'); g.core = false; S.core = false; g.coreUsed = true; g.deedC = 0; save(); if (g.heat >= 0.5) g.coreHot = true; log(M.id, 'core', { heat: +g.heat.toFixed(2) });
    g.heat = 0; g.flash = 0.3; say('СТЕРЖЕНЬ', '#2ce8f5', 1.4, 'ГОЛОВА ОСТЫЛА СРАЗУ'); if (!SIM) { g.bark = { who: 'ДЕД', text: 'Молодчики, парни, проявили характер!!', t: 2.6 }; g.barkCd = 5.5; } SFX.core(); buzz([20, 40, 60]);
  }
  function update(dt) {
    var g = G, p = g.puck; if (typeof r12Dt === 'function') dt = r12Dt(g, dt); /* круг 12: замедление в момент «лечь под шайбу», ускорение на удалении */
    if (g.grace > 0) g.grace -= dt; if (g.recv > 0) g.recv -= dt; if (g.msgT > 0) g.msgT -= dt; if (g.flash > 0) g.flash -= dt; if (g.jump > 0) g.jump -= dt; if (g.net > 0) g.net -= dt; if (g.shake > 0) g.shake -= dt;
    g.parts.forEach(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 520 * dt; q.l -= dt; }); g.parts = g.parts.filter(function (q) { return q.l > 0; });
    if (g.pause > 0 && g.pauseHold && !SIM) { g.pauseAge = (g.pauseAge || 0) + dt; return; }
    if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) { g.pauseText = null; if (g.done) return finish(); if (g.nextSeg != null) { var ns = g.nextSeg; g.nextSeg = null; return between(ns); } } return; }
    if (g.fight) return fightStep(dt);
    if (g.la) { if (typeof laStep === 'function') laStep(dt); return; } if (typeof laWant === 'function' && laWant(g)) { laStart(g); return; } /* круг 11: последняя атака финала на льду */
    g.T += dt;
    var teaching = g.lesson < 2 && g.seg === 0;
    var live = WH() === H || g.puck.s !== 'in' || !!g.puck.go;
    if (!teaching && !g.so && live) g.t += dt;
    if (g.soPend) { g.soPend.t -= dt; if (g.soPend.t <= 0) { var sp0 = g.soPend; g.soPend = null; if (sp0.end) { g.done = true; g.endHow = ' В ОВЕРТАЙМЕ'; g.pause = 1.4; g.pauseText = [sp0.lose ? 'ПОРАЖЕНИЕ В ОВЕРТАЙМЕ' : 'ПОБЕДА В ОВЕРТАЙМЕ', '']; return; } return soResult(sp0.sc); } }
    // сирена ждёт, пока шайба долетит
    if (g.t >= g.segLen && p.s !== 'fly' && !g.so && !g.soPend) { breathSound(false); g.breathing = false; g.breath = 0; PL = PR = null; var utr = typeof uiTrain === 'function' && uiTrain(); if (utr) SFX.tap(); else SFX.end();
      if (utr) { if (g.seg >= 2) { g.done = true; g.pause = 1.2; g.pauseText = ['ТРЕНИРОВКА ОКОНЧЕНА', '']; } else { g.nextSeg = g.seg + 1; g.pause = 1.0; g.pauseText = ['ПЕРЕДЫШКА', '']; } }
      else if (g.seg >= 2 && g.you !== g.riv) { g.done = true; g.pause = 1.2; g.pauseText = ['ФИНАЛЬНАЯ СИРЕНА', '']; }
      else if (g.seg === 2) { log(M.id, 'overtime'); g.nextSeg = 3; g.pause = 1.0; g.pauseText = ['СИРЕНА', 'Ничья.']; }
      else if (g.seg === 3) { log(M.id, 'shootout'); g.so = { n: 0, you: 0, riv: 0 }; g.t = 0; g.defs = []; g.ch = null; g.puck = { s: 'wait' }; marks(); g.pause = 3.4; g.pauseText = ['БУЛЛИТЫ', 'По три попытки. Твой вратарь пропустит первую и возьмёт две следующие. Забей больше одной.']; g.afterPause = soShot; }
      else { g.nextSeg = g.seg + 1; g.pause = 1.0; g.pauseText = ['СКАМЕЙКА', '']; }
      return; }
    if (!teaching && !g.so && !g.soPend && live) { var inPlay = !!(g.play || g.reb || g.rebShot); g.press += g.rate * (typeof r12Riv === 'function' ? r12Riv(g) : 1) * (M.id === 1 ? (WH() > H ? 2.6 : 1) : (WH() > H ? T.rateL * (playOn() ? T.playK : 1) : 1) * (T.soft[M.id] || 1) * modeK() * (0.85 + HK() * g.heat)) * dt; if (inPlay) g.press = Math.min(g.press, 0.96); if (g.seg === 3 && g.t < 7) g.press = Math.min(g.press, 0.9); } if (g.heat >= 0.5) g.hotPress = (g.hotPress || 0) + dt;
    if (g.press >= 1 && !g.so && !g.soPend) { g.press = 0; g.flow = 0; /* круг 12: гол соперника не сбрасывает счёт голов в фокусе для куража */ if (M.mateHead) g.mheat = Math.min(1, g.mheat + 0.4); g.riv++; g.rivGoals.push({ at: g.T, cooled: false }); g.firstAfter = null; heatUp(0.3, 'rival_goal'); boxEv(g, 'r'); crowdMood(-1.2); if (g.bark && g.bark.t > 0 && g.bark.ev !== 'r') g.bark.t = 0; var bkR = g.bark, ldR = g.you - g.riv; /* V117: похвала за гол не висит на пропущенной; реплика смотрит на счёт: при запасе в две шайбы никто не говорит «не кисни» */
        if (Math.random() < 0.5) bark('ДЕД', ldR >= 2 ? ['Голову остуди!', 'Забыли! Играем!', 'Ведём. Играем дальше!'] : ['Голову остуди!', 'Забыли! Играем!', 'Фокус, я сказал!', 'Не кисни! Работай!']); else bark('БАТЯ', ldR >= 2 ? ['Забудь. Следующая.', 'Бывает. Дальше.', 'Ведём. Спокойно.'] : ['Забудь. Следующая.', 'Бывает. Дальше.', 'Голову вниз не опускай.']);
        if (g.bark && g.bark !== bkR) g.bark.ev = 'r'; if (g.shadow) { g.shadow = false; log(M.id, 'shadow_off'); } log(M.id, 'rival_goal'); say('СОПЕРНИК ЗАБИЛ', '#e43b44', 1.6, g.hotPress > 2 && HK() > 0 ? 'ГОРЯЧАЯ ГОЛОВА УСКОРИЛА ЕГО ДАВЛЕНИЕ' : 'ГОЛОВА НАГРЕЛАСЬ: ЛИНИЯ ШИРЕ'); if (!SIM && typeof lsOf === 'function' && lsOf(M) === 'task') say('ПРОПУСТИЛИ', '#8b9bb4', 1, 'ГОЛОВА НАГРЕЛАСЬ: ЛИНИЯ ШИРЕ'); /* V88: счёт спрятан, поэтому пропущенная названа коротко и серым, без красного «СОПЕРНИК ЗАБИЛ» */ g.hotPress = 0; SFX.riv();
      if (g.seg === 3) { PR = null; breathSound(false); g.puck = { s: 'wait' }; g.soPend = { t: 1.4, end: true, lose: true }; return; } }
    if (g.flow > 0) g.flow -= dt; g.recvAge += dt; if (M.mateHead) { g.mheat = Math.max(0, g.mheat - 0.02 * dt); if (g.mheat >= 0.5) g.mateHot += dt; }
    if (g.shield > 0) g.shield -= dt; if (g.noise > 0) g.noise -= dt;
    if (M.noise && M.noise[Math.min(g.seg, 2)] && !g.so && !g.soPend) { g.nz -= dt; if (g.nz <= 0 && g.noise <= 0 && g.shield <= 0) { tipOnce('noise'); g.noise = 3.5; g.nzT = 0; g.nz = 13 + Math.random() * 5; heatUp(0.08, 'noise'); if (!g.play) say('ТРИБУНЫ ГУДЯТ', '#e43b44', 1.5, 'ТАП ЛЕВЫМ ПАЛЬЦЕМ: ТВОЁ СЛОВО'); SFX.riv(); roar(0.8); } }
    if (g.noise > 0 && !SIM) { g.nzT = (g.nzT || 0) + dt; var nb = Math.floor(g.nzT / 0.45); if (nb !== g.nzB) { g.nzB = nb; beep([[nb % 2 ? 98 : 131, 0.12, 'sawtooth']], 0.05); buzz(nb % 2 ? 18 : 30); if (nb % 3 === 0) roar(0.5); } }
    if (g.hush > 0) g.hush -= dt;
    if (g.heat >= 0.66 && g.dedSeg !== g.seg && !SIM && !M.noHints && M.id >= 2 && g.pause <= 0) { g.dedSeg = g.seg; g.dedT = 2.2; } if (g.dedT > 0) g.dedT -= dt;
    if (g.heat >= 0.66) { g.hotLong = (g.hotLong || 0) + dt; if (g.hotLong > 5 && (g.hotTips || 0) < 3 && !M.noHints && !SIM && !(g.tip && g.tip.t > 0)) { g.hotTips = (g.hotTips || 0) + 1; g.hotLong = -15; g.tipQ.push({ a: 'ГОЛОВА КИПИТ', b: 'Поставь палец броска и держи секунду: голова остынет, линия сожмётся.', t: 4 }); } } else if (g.hotLong > 0) g.hotLong = 0;
    if (g.heat >= 0.66 && g.core) { g.hotRun = (g.hotRun || 0) + dt; if (g.hotRun > 8 && !g.nudged) { g.nudged = true; g.nudge = 5; } } else g.hotRun = 0; if (g.nudge > 0) g.nudge -= dt;
    if (g.heat >= 0.66) g.hot += dt;
    g.an = g.an || { me: {}, mate: {}, ch: {} }; var inAtt = !!g.play && g.puck.s !== 'in'; strideOf(g.an.me, g.px, g.py, dt, !!PL || !!SIM || inAtt, inAtt); strideOf(g.an.mate, g.mate.x, g.mate.y, dt, true, inAtt); g.gmv = Math.abs(g.gx - (g.gxp == null ? g.gx : g.gxp)) > 0.2 ? 0.25 : Math.max(0, (g.gmv || 0) - dt); g.gxp = g.gx; if (g.ch) strideOf(g.an.ch, g.ch.x, g.ch.y, dt); else g.an.ch = {}; g.defs.forEach(function (d) { d.ph = (d.ph || 0) + (d.hold > 0 ? 0 : dt * 3.6); });
    if (g.swing > 0) g.swing -= dt; if (g.glg && g.glg.t > 0) g.glg.t -= dt;
    if (!SIM && g.an.me.on && g.an.me.mv > 0.75 && Math.random() < 0.3) g.parts.push({ x: g.px - 6 + Math.random() * 12, y: g.py + 22, vx: -g.vx * 0.25 + (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 40, l: 0.22, c: '#ffffff' });
    g.hotRun2 = g.heat >= 0.66 ? (g.hotRun2 || 0) + dt : 0; if (g.hotRun2 > 8 && M.id >= 2 && M.id <= 4 && g.hintSeg !== g.seg && g.pause <= 0 && !g.fight && !SIM) { g.hintSeg = g.seg; g.barkCd = 0; bark('ДЕД', [coreBtnOn() ? 'Голова кипит! Жми «Характер»!' : 'Голова кипит! Замри перед броском!']); if (g.bark) g.bark.t = 3.2; log(M.id, 'hot_hint', { core: coreBtnOn() ? 1 : 0 }); }
    g.rivGoals.forEach(function (r) { if (!r.cooled && g.heat < 0.33 && g.T - r.at <= 10) r.cooled = true; });
    if (g.barkCd > 0) g.barkCd -= dt; if (g.bark && g.bark.t > 0) g.bark.t -= dt;
    if (g.shadowMsg > 0 && (g.shOnce || g.segLen - g.t < 3)) g.shadowMsg = 0; /* V110: объявление об опеке один раз за матч и не под самую сирену */ if (g.shadowMsg > 0 && g.msgT <= 0.2) { g.shSaid = g.seg; g.shOnce = 1; if (M.id >= 4) say('СОПЕРНИК ЗАВЁЛСЯ', '#e43b44', 2.2, 'ТРИ ГОЛА ПОДРЯД: ЛИЧНЫЙ ЗАЩИТНИК, ДАВЛЕНИЕ ВТРОЕ'); else say('ОПЕКУН!', '#e43b44', 1.8, 'ТРИ ГОЛА ПОДРЯД: К ТЕБЕ ПРИСТАВИЛИ ЛИЧНОГО ЗАЩИТНИКА'); g.shadowMsg = 0; }
    g.gheat = Math.max(0, g.gheat - G.mg.cool * dt); if (g.wipe > 0) g.wipe -= dt; if (g.cheer > 0) g.cheer -= dt; if (g.cw > 0) g.cw = Math.max(0, g.cw - dt * 0.45); else if (g.cw < 0) g.cw = Math.min(0, g.cw + dt * 0.45); if (g.wave > 0) g.wave -= dt;
    // движение: левый палец или клавиши; без них игрок катится сам
    var ix = 0, iy = 0;
    if (PL) { var ldx = PL.x - PL.ox, ldy = PL.y - PL.oy, ld = Math.hypot(ldx, ldy); if (ld > 34) { PL.ox = PL.x - ldx / ld * 34; PL.oy = PL.y - ldy / ld * 34; } ix = (PL.x - PL.ox) / 34; iy = (PL.y - PL.oy) / 34; }
    if (KEYS.l) ix -= 1; if (KEYS.r) ix += 1; if (KEYS.u) iy -= 1; if (KEYS.d) iy += 1;
    if (SIM) { ix = SIM.ix; iy = SIM.iy; }
    var im = Math.hypot(ix, iy); if (im > 1) { ix /= im; iy /= im; } if (im < 0.18) { ix = 0; iy = 0; }
    var manual = !!PL || KEYS.l || KEYS.r || KEYS.u || KEYS.d || !!(SIM && SIM.man), tvx, tvy;
    if (manual) { var spK = 190 * (1 + 0.04 * IT('skates')) * skv('speed', [0.96, 1, 1.04, 1.08]) * (g.seg === 2 ? skv('stam', [0.94, 0.96, 0.98, 1]) : 1); tvx = ix * spK; tvy = iy * spK; if (im >= 0.18) { g.ax = ix / im; g.ay = iy / im; g.leftSec += dt; if (g.lesson === 2) g.l2 += dt * 4; } }
    else { if ((g.px <= 38 - EX && g.ax < 0) || (g.px >= 282 + EX && g.ax > 0)) g.ax = -g.ax; if ((g.py >= (g.strip && WH() === H ? 362 : WH() - 42) && g.ay > 0) || (g.ay < 0 && (g.py <= 112 || (g.py < 128 && g.px > 74 && g.px < 206)))) g.ay = -g.ay; tvx = g.ax * 60; tvy = g.ay * 60; }
    if (g.cele && g.celK === 'point' && g.celA > 1.9) { if (g.flow > 0) g.flow += dt; if (g.gheat > 0) g.gheat += G.mg.cool * dt; } /* добавленное время показа на партнёра не съедает кураж и не остужает вратаря */
    if (g.cele && g.celA > 0) { g.celA -= dt; var cq = (g.celD || 1.5) - g.celA; if (!g.celDir || cq < 0.05) g.celDir = g.px < 160 ? 1 : -1; tvx = 0; tvy = 0; if (g.celK === 'knee') { tvx = g.celDir * (cq < 0.3 ? 180 : cq < 1.35 ? 130 * (1 - (cq - 0.3) / 1.2) : 0); tvy = cq < 1.35 ? 30 : 0; } else if (g.celK === 'ear') { tvx = cq < 1.45 ? -g.celDir * 75 : 0; } else if (g.celK === 'jump') { tvy = cq < 0.4 ? -170 : 0; } if (Math.random() < dt * 14) g.parts.push({ x: g.px - 20 + Math.random() * 40, y: g.py - 40, vx: -80 + Math.random() * 160, vy: -200 + Math.random() * 80, l: 0.5, c: ['#fee761', '#ffffff', '#2ce8f5', '#e43b44'][Math.floor(Math.random() * 4)] });
      if (g.celA <= 0 && !S.celeAsk && !SIM && typeof decide === 'function') { S.celeAsk = 1; save(); celeAsk(); return; } }
    else if (g.cele) { if (g.puck.s !== 'in' || g.so) g.cele = null; else { var sy0 = SY(), nb = !!g.night, bw = !nb && (g.py < 455 || (g.py < sy0 - 14 && g.cele.n < BENCH.length)), wx = bw ? 56 - EX : 160, wy = nb ? sy0 : g.py < 455 ? 468 : bw && g.px > 70 - EX ? g.py : sy0, /* тест 29 декабря: едет вплотную к скамейке, перчатка в перчатку; если гол забит издалека, сначала к скамейке, потом вдоль неё */ wdx = wx - g.px, wdy = wy - g.py, wd = Math.hypot(wdx, wdy);
        if (wd > 8) { var wsp = g.py > 455 && g.cele.n < BENCH.length && !nb ? 300 : 440; tvx = wdx / wd * wsp; tvy = wdy / wd * wsp; } else { tvx = 0; tvy = 0; if (nb || g.cele.n >= BENCH.length || g.py >= sy0 - 14) { g.cele = null; g.ax = 0; g.ay = -1; } }
        if (g.cele && !nb && g.cele.n < BENCH.length && g.px < 70 - EX && g.py >= BENCH[g.cele.n] - 6) { var bi = g.cele.n++; g.five = (g.five || 0) + 0.5; /* рук теперь десять: счёт пятюнь для «Раздевалки» (20) прежний, пять за гол */ g.bump[bi] = 0.3; for (var hk = 0; hk < 6; hk++) g.parts.push({ x: 27 - EX, y: BENCH[bi] - 10, vx: 40 + Math.random() * 120, vy: -160 + Math.random() * 120, l: 0.35, c: hk % 2 ? '#fee761' : '#ffffff' }); SFX.pass(); buzz(8); } } }
    if (g.bump) for (var bq = 0; bq < g.bump.length; bq++) if (g.bump[bq] > 0) g.bump[bq] -= dt;
    g.benchK = Math.max(0, Math.min(1, (g.benchK || 0) + (g.cele ? dt * 5 : -dt * 3)));
    if (g.so && !SIM) { if (tvy > 0) tvy = 0; if (g.vy > 0) g.vy = 0; } var kk = Math.min(1, dt * (S.role === 'D' ? 6.5 : 9)); g.vx += (tvx - g.vx) * kk; g.vy += (tvy - g.vy) * kk;
    var opx = g.px, opy = g.py; g.px = Math.max(34 - EX, Math.min(286 + EX, g.px + g.vx * dt)); g.py = Math.max((WH() > H && G.lesson >= 9 && !G.so ? 8 : 108), Math.min(g.strip && WH() === H ? 366 : WH() - 38, g.py + g.vy * dt));
    if (!g.dkI && g.py < 108 && g.py > 10 && g.px > 80 && g.px < 236) { if (opy >= 108) g.py = 108; else if (opy <= 10) g.py = 8; else g.px = opx <= 80 || g.px < 158 ? 80 : 236; }
    var spd = Math.hypot(g.px - opx, g.py - opy) / dt;
    if (g.so && !SIM && p.s === 'ready' && g.pause <= 0) { var so8 = g.so; if (so8.y0 == null || g.py < so8.y0 - 3) { so8.y0 = g.py; so8.still = 0; } else { so8.still = (so8.still || 0) + dt; if (so8.still > 1.5 && !so8.warn) { so8.warn = 1; say('НЕ СТОЙ', '#feae34', 1.5, 'НА БУЛЛИТЕ ШАЙБА ИДЁТ ТОЛЬКО ВПЕРЁД'); } if (so8.still >= SOSTILL) { PR = null; breathSound(false); return miss('ПОПЫТКА СГОРЕЛА', 'СТОЯЛ НА МЕСТЕ: НА БУЛЛИТЕ ШАЙБА ИДЁТ ТОЛЬКО ВПЕРЁД', true, 'late'); } } }
    // выдох: правый палец оттянут и держится ровно. Голова остывает только так
    if (PR && p.s === 'ready') {
      PR.sp = PR.sp * 0.75 + (PR.mv / dt) * 0.25; PR.mv = 0;
      var steady = Math.max(0, Math.min(1, 1 - (PR.sp - 25) / 90)), rate = steady * (0.85 + 0.45 * Math.min(1, spd / 170)) * (g.cheer > 0 ? 1.3 : 1);
      if (PR.sp > 140) { g.breath = Math.max(0, g.breath - 2 * dt); g.wasFull = false; g.over = 0; g.breathing = false; }
      else if (g.wasFull) { g.over += dt; g.breath = g.over <= topW() ? 1 : Math.max(0.5, 1 - (g.over - topW()) * 0.5); g.breathing = false; }
      else if (rate > 0.05) {
        if (!g.breathing) { var lg = g.rivGoals[g.rivGoals.length - 1]; if (lg && lg.hold == null) { lg.hold = g.T - lg.at; log(M.id, 'hold_after_rival_goal', { sec: +lg.hold.toFixed(1) }); } }
        g.breathing = true; g.breath += rate * dt / breathT(); g.heat = Math.max(0, g.heat - 0.08 * rate * dt);
        if (g.breath >= 1) { g.breath = 1; g.wasFull = true; g.over = 0; g.heat = Math.max(0, g.heat - 0.3); SFX.full(); buzz(15); var lc = g.rivGoals[g.rivGoals.length - 1]; if (lc && !lc.calm && g.T - lc.at <= 6) { lc.calm = true; deed('calm'); } }
      } else g.breathing = false;
    } else { g.breath = Math.max(0, g.breath - 3 * dt); g.wasFull = false; g.over = 0; g.breathing = false; }
    breathSound(g.breathing);
    var gs = 92 * G.mg.speed * tv('gsp') * (modeLv() === 3 ? T.hardG3 : modeLv() === 2 ? T.hardG : 1) * (1 - 0.45 * g.gheat) * (M.id === 1 && g.seg === 0 ? 0.8 : 1);
    if (g.gheat > 0.3 && g.gfreeze <= 0 && Math.random() < g.gheat * 1.6 * dt) g.gfreeze = 0.35 + Math.random() * 0.3;
    if (wrapStep(g, p, gs, dt)) { } else if (g.gfreeze > 0) g.gfreeze -= dt; else if (g.mg.mirror && PR && p.s === 'ready' && aim().armed) { var st3 = stick(), mtx = Math.max(NET_L, Math.min(NET_R - GW, st3[0] + Math.tan(aim().a) * (st3[1] - GOAL_Y) - GW / 2)), mdx = mtx - g.gx; g.gx += (mdx > 0 ? 1 : -1) * Math.min(Math.abs(mdx), gs * skv('read', [0.45, 0.42, 0.39, 0.36]) * dt); } else if (g.play && g.play.gx != null) { var pgd = g.play.gx - g.gx; g.gx += (pgd > 0 ? 1 : -1) * Math.min(Math.abs(pgd), gs * 1.3 * dt); } else g.gx += g.gdir * gs * dt;
    g.gspeed = g.gfreeze > 0 ? 0 : gs;
    var gL = NET_L + (g.know > 0 ? 16 : 0), gR = NET_R - GW - (g.know < 0 ? 16 : 0);
    if (g.gx < gL) { g.gx = gL; g.gdir = 1; if (g.mg.clock) g.gfreeze = 0.6; else if (g.know < 0 && !g.so && M.id > 20) g.gfreeze = Math.max(g.gfreeze, 0.4); } if (g.gx > gR) { g.gx = gR; g.gdir = -1; if (g.mg.clock) g.gfreeze = 0.6; else if (g.know > 0 && !g.so && M.id > 20) g.gfreeze = Math.max(g.gfreeze, 0.4); }
    g.defs.forEach(function (d) { if (d.hold > 0) { d.hold -= dt; return; } d.x += d.v * dt; var dh = M.id >= 5 && d.y < 300 ? T.defHold : 0; if (d.x < 16 - EX) { d.x = 16 - EX; d.v = -d.v; d.hold = dh; } if (d.x > W - 50 + EX) { d.x = W - 50 + EX; d.v = -d.v; d.hold = dh; } });
    if (g.ch && p.s === 'ready' && !teaching) { var c = g.ch, cd = Math.hypot(g.px - c.x, g.py - c.y) || 1, ctx2 = g.px + g.vx * 0.45 - c.x, cty = g.py + g.vy * 0.45 - c.y, ct = Math.hypot(ctx2, cty) || 1, cv2 = c.v * T.chase * (cd < 90 ? skv('burst', [1.5, 1.4, 1.3, 1.2]) : 1); c.x += ctx2 / ct * cv2 * dt; c.y += cty / ct * cv2 * dt; chNet(c);
      if (cd < skv('bal', [24, 22, 20, 18]) && !(g.grace > 0)) { PR = null; breathSound(false); return miss('ПОТЕРЯ', 'ЗАЩИТНИК ОТОБРАЛ: УЕЗЖАЙ ЛЕВЫМ ПАЛЬЦЕМ', false, 'steal'); } }
    if ((g.play || g.reb) && playStep(dt)) return;
    var dg = p.s === 'ready' && !teaching ? danger() : '';
    if (dg) { PR = null; breathSound(false); return dg === 'poke' ? miss('ПОТЕРЯ', 'ВРАТАРЬ ВЫБИЛ ШАЙБУ: НЕ ЛЕЗЬ В ЕГО ЗОНУ', false, 'poke') : miss('ПОТЕРЯ', 'СЛИШКОМ БЛИЗКО К ЗАЩИТНИКУ: ОБЪЕЗЖАЙ', false, 'steal'); }
    if (p.s === 'in' && p.t < 0.45 && p.t > 0 && !g.so && !g.safe && g.lesson >= 9 && !g.teamPass && (WH() === H || (g.faceoff && M.id > 1) || M.id > 3)) { var ik = 1 - p.t / 0.45, st2 = stick(), mt2 = mateStick(), ipx = mt2[0] + (st2[0] - mt2[0]) * ik, ipy = mt2[1] + (st2[1] - mt2[1]) * ik; if (hitDef(ipx, ipy)) { if (!p.icT) { p.icT = 1; p.icOk = Math.random() < skv('pass', [0, 0.25, 0.45, 0.65]); } if (!p.icOk) return miss('ПЕРЕХВАТ', 'ЗАЩИТНИК ПЕРЕХВАТИЛ ПАС: ОТКРОЙСЯ ПАРТНЁРУ', false, 'icept'); } }
    if (p.s === 'in' && M.mateHead && p.t < 0.45 && !p.rolled && !g.so) { p.rolled = true; if (g.mheat >= 0.5 && !g.safe && Math.random() < 0.4 * g.mheat) return miss('ПАС НЕТОЧНЫЙ', 'ПАРТНЁР КИПИТ: ЕГО ПАС НЕ ДОШЁЛ', true, 'badpass'); }
    if (p.s === 'in' && WH() > H && !g.so && !p.go && p.t < 1) p.go = true;
    if (p.s === 'in' && WH() > H && !g.so && !p.cut && p.t < 1) { p.cut = true; if (g.zoneNext && g.seg < 3 && g.segLen - g.t < 4) g.zoneNext = false; /* V120: за три секунды до сирены вбрасывание в зоне не начинается */ if (g.zoneNext) { g.zoneNext = false; var zs = Math.random() < 0.5 ? 1 : -1; g.px = 160 + zs * 76; g.py = 300; g.vx = 0; g.vy = 0; g.ax = 0; g.ay = 0; g.cam = null; g.wipe = 0.3; g.ch = null; g.mate = { x: 160 - zs * 76 - 20, y: 286 }; g.faceoff = true; if (((M.chase && M.chase[g.seg]) || g.shadow) && g.sit !== 'pp') g.ch = { x: 160, y: 150, v: ((M.chase && M.chase[g.seg]) || 32) * (g.shadow ? 1.5 : 1) * (g.sit === 'pk' ? 1.12 : 1), hold: true }; if (PL) { PL.ox = PL.x; PL.oy = PL.y; } p.t = Math.max(p.t, 1.9); if (M.oneT && !S.oneTaught) { S.oneTaught = true; save(); g.pause = 5.5; g.pauseText = ['БРОСОК В КАСАНИЕ', 'Вратарь поймал шайбу: вбрасывание в зоне. Партнёр выиграет его и отдаст тебе поперёк. Встань так, чтобы линия паса была зелёной. Правый палец поставь заранее и наведи метку. Шайба у тебя: сразу отпускай.']; }
      say('ВБРАСЫВАНИЕ В ЗОНЕ', '#fee761', 1.1, M.oneT ? 'ОТКРОЙСЯ ПОД ПАС: МОЖНО В КАСАНИЕ' : 'ОТКРОЙСЯ ПОД ПАС ПАРТНЁРА'); }
      else if (Math.hypot(g.px - 160, g.py - (SY())) > 60) { g.px = 160; g.py = SY(); g.vx = 0; g.vy = 0; g.ax = 0; g.ay = -1; g.cam = null; g.wipe = 0.3; g.ch = null; if (PL) { PL.ox = PL.x; PL.oy = PL.y; } } }
    if (p.s === 'in') { p.t = g.cele ? Math.max(0.9, p.t - dt) : p.t - dt; if (!g.cele && p.cut) playAnn(); if (p.t <= 0 && !danger()) { g.puck = { s: 'ready' }; if (!g.faceoff) playStart(); g.faceoff = false; g.recvAge = 0; if (g.safe) { g.safe = false; g.grace = 1.25; } g.recv = 0.35; SFX.pass(); buzz(10); g.clock = g.so ? 6 : CLOCK + (WH() > H ? 4 : 0) + (g.u4D && g.py > 720 ? 2 : 0); /* O17: на вывод шайбы из своей зоны защитнику две секунды сверху */ if (g.ch && g.ch.hold) g.ch.hold = false; else if (((M.chase && M.chase[g.seg]) || g.shadow) && g.sit !== 'pp') { var sp1 = [[58, 150], [262, 150], [58, 350], [262, 350], [160, 135], [160, 355], [40, 250], [280, 250]].filter(function (q) { return Math.hypot(q[0] - g.px, q[1] - g.py) > 120; }), sq = sp1[Math.floor(Math.random() * sp1.length)] || [58, 150]; g.ch = { x: sq[0], y: sq[1], v: ((M.chase && M.chase[g.seg]) || 32) * (g.shadow ? 1.5 : 1) * (g.sit === 'pk' ? 1.12 : 1) }; } } }
    else if (p.s === 'ready') { if (g.lesson >= 9) g.clock -= dt * (g.segLen - g.t < 6 ? skv('cool', [1, 0.85, 0.72, 0.6]) : 1); if (g.clock <= 0) { PR = null; breathSound(false); miss('ПОТЕРЯ', 'ПОЗДНО: ВРЕМЯ НА БРОСОК ВЫШЛО', false, 'late'); } }
    else if (p.s === 'fly') {
      for (var q = 0; q < 4 && p.y > GOAL_Y; q++) { p.y += p.vy * dt / 4; p.x += p.vx * dt / 4; if (p.skip > 0) p.skip -= dt / 4; else if (!p.sure && (p.hb = hitDef(p.x, p.y, p.y0))) { if (p.pierce > 0) { p.pierce--; p.skip = 0.1; var pv = Math.hypot(p.vx, p.vy) || 1; p.vx *= FLY * 0.85 / pv; p.vy *= FLY * 0.85 / pv; p.top = false; } else { if (SIM && p.lane === false) log(M.id, 'blk', { kind: p.hb === 2 ? 'chaser' : 'spread' });   /* счёт для замера ботами: блок при чистой линии и его причина */ return miss('БЛОК', blockWhy(p, p.hb), false, 'block'); } } }
      if (!p.sw) { p.sw = 1; if (!p.assist) g.swing = 0.26; }
      g.trail.push([p.x, p.y]); if (g.trail.length > 7) g.trail.shift();
      if (p.x < 8 - EX || p.x > W - 8 + EX) return miss('МИМО', p.wide ? 'ЛИНИЯ БЫЛА ШИРОКОЙ: ЗАМРИ ПЕРЕД БРОСКОМ' : 'ЛИНИЯ СМОТРЕЛА МИМО ВОРОТ', false, 'wide');
      if (p.y <= GOAL_Y) {
        // «девятка» идёт в угол: вратарь берёт её, только если стоит прямо на линии
        if (!p.postT) { p.postT = 1; if ((Math.abs(p.x - NET_L) < 9 || Math.abs(p.x - NET_R) < 9) && !(p.x > NET_L + 2 && p.x < NET_R - 2) && !p.sure && Math.random() < 1 / 6) { p.x = p.x < 160 ? NET_L + 4 : NET_R - 4; p.postIn = true; p.open = true; } }
        var inNet = p.x > NET_L + 2 && p.x < NET_R - 2, seen = !!p.slap && (g.mg.mirror || (p.from > 262 && g.gheat < 0.33 && !(S.role === 'D' && T.dSlap))), saved = !g.empty && !p.sure && !p.open && Math.abs(p.x - (g.gx + GW / 2)) < saveHalf(p.top, p.from, seen) + (WH() > H && p.from >= 400 ? 18 : 0) - (p.one ? 8 : 0) + (seen && g.mg.mirror ? 16 : 0) + (p.big ? 18 : 0);
        if (p.dkS && !g.empty) saved = true;
        g.glg = { t: 0.45, d: p.x < g.gx + GW / 2 ? -1 : 1, ok: saved && inNet }; if (saved && inNet && !SIM && !p.assist) { g.gkHit = p.x < (NET_L + NET_R) / 2 ? -1 : 1; g.gkHitT = 4; }
        if (inNet && !saved) {
          if (!g.so) g.you++; g.press = Math.max(0, g.press - tv('goalPush')); g.goals++; g.streak++; if (g.streak >= 3 && !g.shadow && !g.night && M.id >= 2 && !g.so && g.lesson >= 9) { g.shadow = true; g.shadowMsg = 2.4; log(M.id, 'shadow_on'); } if (p.breath) g.breathGoals++; g.gheat = Math.min(1, g.gheat + G.mg.gain); log(M.id, 'goal', p.assist ? { top: false, breath: false, mate: 1 } : { top: !!p.top, breath: !!p.breath });
          g.stop = p.top ? 0.16 : 0.1; g.jump = 0.5; g.net = 0.5; buzz(p.top ? [20, 30, 60] : 30);
          if (g.seg >= 2) g.goalsEnd = (g.goalsEnd || 0) + 1;
          var buzzer = !g.so && g.seg < 3 && g.segLen - g.t <= 1; if (buzzer) { g.buzz = (g.buzz || 0) + 1; if (g.you <= g.riv + 1) g.buzzWin = true; } if (g.crowd) g.cheer = 6; crowdMood(buzzer ? 1.8 : p.top ? 1.4 : 1.1); if (g.streak >= 2 && !M.noise) g.wave = 1.6;
          if (p.top) g.topRow++; /* круг 12: обычный гол счёт для куража не сбрасывает, сбрасывают промах, потеря, перехват */ if (p.one) g.oneGoals++; if (p.one && !p.assist) g.oneMine = (g.oneMine || 0) + 1; if (M.mateHead) g.mheat = Math.max(0, g.mheat - 0.3);
          if (p.top) { g.tops++; burst(p.x + (p.vx0 || 0), 70, 30, ['#2ce8f5', '#ffffff', '#fee761']); g.flash = 0.3; say(Math.min(p.x - NET_L, NET_R - p.x) < 18 ? 'ДЕВЯТКА!' : Math.abs(p.x - (g.gx + GW / 2)) < GW / 2 + 4 ? 'НАД ПЛЕЧОМ!' : p.x < g.gx ? 'НАД БЛИНОМ!' : 'НАД ЛОВУШКОЙ!', '#2ce8f5', 1.5, 'ВЫДОХНУЛ И ПОПАЛ'); SFX.top(); }
          else { burst(p.x, 70, 16, ['#fee761', '#feae34', '#ffffff']); say('ГОЛ', '#63c74d', 1.2, p.breath ? 'С ВЫДОХОМ' : ''); SFX.goal(g.streak); }
          /* V117: реплика о прошлом событии (пропущенная, потеря) не висит на голе героя. V3: при отставании в две шайбы и больше скамейка не веселится */
          if (g.bark && g.bark.t > 0 && g.bark.ev !== 'g') g.bark.t = 0; var bk0 = g.bark;
          if (!g.so && g.riv - g.you >= 2) bark('БАТЯ', ['Ещё одну.', 'Отыгрываем. Дальше.', 'Одну вернули. Мало.']); else bark(p.top ? 'ШТАНГА' : 'БАТЯ', p.top ? ['Красиво!', 'Вот это бросок!', 'Я так не умею!'] : ['Годится.', 'Есть!', 'Так и надо.']);
          if (g.bark && g.bark !== bk0) g.bark.ev = 'g';
          bestGoal(g, p, buzzer, buzzer ? 'ГОЛ С СИРЕНОЙ!' : g.msg || 'ГОЛ'); boxEv(g, 'g');
          if (buzzer) { burst(p.x + (p.vx0 || 0), 70, 40, ['#fee761', '#ffffff', '#e43b44', '#2ce8f5']); g.flash = 0.4; g.jump = 1.2; say('ГОЛ С СИРЕНОЙ!', '#fee761', 2, 'НА ПОСЛЕДНЕЙ СЕКУНДЕ'); buzz([30, 40, 30, 40, 80]); log(M.id, 'buzzer'); }
          if (g.missRow >= 2 && p.breath) deed('grit'); if (p.press) deed('brave'); if (p.first) deed('resp'); if (g.streak >= 2) deed('joy'); g.missRow = 0;
          if (p.sure) g.sub = hands('ВОТ ЧТО ДАЁТ ПОЛНЫЙ ВЫДОХ');
          if (p.postIn) { say('ОТ ШТАНГИ И В ВОРОТА!', '#fee761', 1.5, 'ПОВЕЗЛО. ТАК ТОЖЕ БЫВАЕТ'); SFX.post(); log(M.id, 'post_in'); }
          if (p.one && !p.top && !p.postIn && !p.assist) say('В КАСАНИЕ!', '#fee761', 1.4, 'ПОКА ВРАТАРЬ НЕ ВСТАЛ');
          if (p.assist) say('ГОЛЕВОЙ ПАС!', '#2ce8f5', 1.6, 'ВРАТАРЬ БЫЛ НА ТЕБЕ. ТЫ ОТДАЛ'); else if (p.reb) say('ДОБИЛ!', '#fee761', 1.5, 'ПЕРВЫМ НА ОТСКОКЕ'); else if (g.play && g.play.k === '21' && g.play.one) say('СТЕНКА!', '#2ce8f5', 1.6, 'ОТДАЛ, ОТКРЫЛСЯ, ЗАБИЛ'); else if (g.play && g.play.k === '20' && g.play.one && g.play.n > 0) say('СТЕНКА!', '#2ce8f5', 1.6, 'ОТДАЛ, ПОЛУЧИЛ ОБРАТНО, ЗАБИЛ'); else if (g.play && g.play.k === '20' && g.play.gk === 'mate') say('ГОЛ', '#63c74d', 1.5, 'ВРАТАРЬ ЖДАЛ ПАС. ТЫ БРОСИЛ САМ');
          if (g.play || p.reb || p.assist) log(M.id, 'play_goal', { k: p.assist ? 'assist' : p.reb ? 'reb' : g.play.k });
          if (g.empty && !buzzer && !p.postIn) say(p.assist ? 'ГОЛЕВОЙ ПАС!' : 'ГОЛ', p.assist ? '#2ce8f5' : '#63c74d', 1.4, 'В ПУСТЫЕ ВОРОТА');
          if (M.flow && !g.so && g.topRow >= 3 && !(g.flow > 0)) { g.flow = skv('flow', [8, 10, 12, 14]); g.flows++; g.topRow = 0; log(M.id, 'flow'); say('ПОТОК', '#2ce8f5', 1.8, alone() ? 'ВОСЕМЬ СЕКУНД: ФОКУС БЫСТРЕЕ' : 'ВОСЕМЬ СЕКУНД: ВЫДОХ И ПАС БЫСТРЕЕ'); SFX.core(); }
          nextPuck(T.goalT); if (WH() > H && !g.so && g.seg !== 3 && g.lesson >= 9 && SY() > 600) { g.cele = { n: 0 }; g.celK = celeKind(); var cbig = (g.goals === 1 && g.riv - g.you < 2) || (g.seg === 2 && g.you - g.riv >= 0 && g.you - g.riv <= 1); /* V3: при отставании в две шайбы и больше большой вставки празднования нет */ g.celD = g.celK === 'point' ? CELPT : 1.9; g.celA = g.celD; if (!SIM && cbig && typeof celPaint === 'function') g.cn = { k: g.celK, t: 0, D: 2.8 }; if (g.celK === 'ear' && M.noise && g.earSeg !== g.seg) { g.earSeg = g.seg; g.nz = Math.min(g.nz, 1.5); g.gheat = Math.min(1, g.gheat + 0.15); } if (g.celK === 'point' && M.mateHead) g.mheat = Math.max(0, g.mheat - 0.2); g.bump = BENCH.map(function () { return 0; }); G.puck.cut = true; G.puck.t = Math.max(G.puck.t, 2.7); }
          if (g.so) { g.puck = { s: 'wait' }; g.soPend = { t: 1.3, sc: true }; } else if (g.seg === 3) { g.puck = { s: 'wait' }; g.soPend = { t: 1.3, end: true }; }
        } else { if (inNet) g.gheat = Math.min(1, g.gheat + G.mg.shotGain);
          if (saved && inNet && WH() > H && !g.so && g.lesson >= 9 && M.id > 1) g.zoneNext = true;
          if (saved && inNet && g.mg.mirror && !S.mirTaught && !SIM && !g.so) { S.mirTaught = true; save(); g.pauseHold = true; g.pauseAge = 0; g.pause = 6; g.pauseText = ['ВРАТАРЬ-ЗЕРКАЛО', 'Он едет за твоим прицелом. После выдоха сдвинь прицел в другой угол и сразу отпускай.', 'mirror']; }
          if (saved && inNet && p.dkS) miss('СЕЙВ', g.dkWhy || 'ВРАТАРЬ УЖЕ ВИДЕЛ ЭТОТ ФИНТ В ЭТОМ МАТЧЕ: ОН ЕГО ЖДАЛ', false, 'save'); else if (saved && inNet && rebStart(p)) { } else if (saved && inNet) miss('СЕЙВ', WH() > H && p.from >= 400 ? 'ИЗДАЛЕКА ВРАТАРЬ ВСЁ ВИДИТ: ЗАЕЗЖАЙ ЗА СИНЮЮ' : p.noAimFull ? 'ВЫДОХ БЫЛ, ПРИЦЕЛА НЕТ: ТЯНИ ПАЛЕЦ В УГОЛ' : seen ? (g.mg.mirror ? 'ЗЕРКАЛО ЧИТАЕТ ЩЕЛЧОК: НУЖЕН ПРИЦЕЛ' : 'ХОЛОДНЫЙ ВРАТАРЬ ВИДИТ ЩЕЛЧОК ИЗДАЛЕКА') : !p.top && p.from < 230 ? 'ВБЛИЗИ ВРАТАРЬ ВЫХОДИТ: НУЖЕН ТОЧНЫЙ ВЫДОХ' : p.top ? 'БРОСИЛ ПРЯМО ВО ВРАТАРЯ: ЦЕЛЬСЯ В УГОЛ' : g.gheat < 0.33 ? 'ВРАТАРЬ ХОЛОДНЫЙ: ОН УСПЕЛ' : 'ВРАТАРЬ БЫЛ НА ЛИНИИ', false, 'save');
          else if (Math.abs(p.x - NET_L) < 9 || Math.abs(p.x - NET_R) < 9) miss('ШТАНГА!', p.wide ? 'ЛИНИЯ БЫЛА ШИРОКОЙ' : 'ЧУТЬ ТОЧНЕЕ', true, 'post');
          else miss('МИМО', p.wide ? 'ЛИНИЯ БЫЛА ШИРОКОЙ: ЗАМРИ ПЕРЕД БРОСКОМ' : 'ЛИНИЯ СМОТРЕЛА МИМО ВОРОТ', false, 'wide'); }
      }
    }
    if (g.lesson === 0) { coach('ДЕРЖИ И ОТПУСТИ', 'Правый палец: коснись справа внизу, подержи и отпусти. Это бросок.'); if (g.shots >= 2) g.lesson = 1; }
    else if (g.lesson === 1) coach('ЗАМРИ ПЕРЕД БРОСКОМ', 'Подержи палец ровно секунду. Это выдох: линия сузится, голова остынет. Потом отпусти.');
    else if (g.lesson === 2) { coach('ЛЕВЫЙ ПАЛЕЦ ВЕДЁТ', 'Води левым пальцем слева внизу: игрок едет за ним по всей зоне, хоть к самым воротам. Отпустил: катится сам.'); g.l2 += dt; if (g.l2 > 9) g.lesson = 3; }
    else if (g.lesson === 3) { coach('ЩЕЛЧОК', 'Быстрый тап правым пальцем: сильный бросок без прицела. Летит быстро, но широко. Для моментов, когда защитник уже рядом.'); g.l3 += dt; if (g.l3 > 9) { g.lesson = 9; S.taught = true; save(); } }
    else if (g.tip && g.tip.t > 0 && g.pause <= 0) { coach(g.tip.a, g.tip.b); g.tip.t -= dt; }
    else if (g.tipQ && g.tipQ.length && g.pause <= 0) { var tq = g.tipQ.shift(); if (tq.hold && g.lesson >= 9 && !g.dk && !g.cn) { var tsh = typeof showTip === 'function' ? showTip(tq.a) : null; coach(null); g.pause = 6.5; g.pauseHold = true; g.pauseAge = 0; g.pauseText = [hands(tq.a), tsh ? tsh[1] : tq.b, tsh ? tsh[0] : null]; } else g.tip = tq; } // обучающая подсказка (один раз): на паузе по центру, касание продолжает игру. Короткие напоминания остаются плашкой
    else coach(null);
  }
  // пауза между отрезками: одно решение, которое меняет следующий отрезок
  function between(ns) {
    cancelAnimationFrame(raf);
    function go(i, spirit) { if (spirit) G.core = true; rebuildMatchDom(); setSeg(ns); run(); }
    if (M.id === 1 && ns === 1 && S.askRole) { pick = {}; FLOW = go; return pre1a(); }
    if (M.dec && M.dec[ns]) return decide(M.id, M.dec[ns].key, M.dec[ns].q, M.dec[ns].opts(), go, G && G.daily ? 'СКАМЕЙКА' : 'МАТЧ ' + M.id + ' · СКАМЕЙКА'); /* V146: в режиме «Сезоны» и в матче дня номер сюжетного матча не показывается */
    if (M.id === 2 && ns === 1) return decide(2, 'tempo', 'Горячий злится после каждой пропущенной. Как играешь дальше?', [
      { label: 'ДАВЛЮ: БРОСАЮ ЧАЩЕ', dots: [['Темп', 2], ['Голова', 1]], vals: ['Смелость', 'Упорство', 'Трудолюбие', 'Радость игры'], apply: function () { G.fast = true; G.heat = Math.min(1, G.heat + 0.15); return ['Шайба приходит быстрее', 'Голова теплее: за быстрый темп платишь нервами']; } },
      { label: 'ЖДУ СВОЙ МОМЕНТ', dots: [['Голова', 2]], vals: ['Спокойствие', 'Дисциплина', 'Смирение', 'Любопытство'], apply: function () { G.fast = false; G.heat = Math.max(0, G.heat - 0.3); return ['Голова холоднее на старте отрезка', 'Темп обычный']; } }], go, 'МАТЧ 2 · СКАМЕЙКА');
    if (M.id === 3 && ns === 1) return decide(3, 'after_goal', 'Вы пропустили в твою смену. Партнёр смотрит на тебя.', [
      { label: '«МОЯ ОШИБКА. СЛЕДУЮЩУЮ СМЕНУ ЗАБИРАЕМ»', dots: [['Раздевалка', 2]], vals: ['Ответственность', 'Верность команде', 'Честность', 'Уважение', 'Смелость'], apply: function () { S.room = Math.min(3, S.room + 1); return ['Раздевалка +1: взял на себя и не стал искать виноватых']; } },
      { label: 'МОЛЧА ВЫДОХНУ И СОБЕРУСЬ', dots: [['Голова', 2]], vals: ['Спокойствие', 'Дисциплина', 'Смирение'], apply: function () { G.heat = Math.max(0, G.heat - 0.35); return ['Голова холоднее на старте отрезка', 'Раздевалка без изменений: партнёр остался один со своей ошибкой']; } }], go, 'МАТЧ 3 · СКАМЕЙКА');
    G.pause = 2.4; G.pauseText = ns === 3 ? ['ОВЕРТАЙМ', 'Ничьих в хоккее нет. Двадцать секунд до первого гола. Давление соперника растёт: потеряешь шайбу, забьют тебе.'] : ['СКАМЕЙКА', ns === 1 ? (M.id === 1 ? 'Дальше соперник тоже атакует. Красная полоса сверху: его давление. Каждая твоя потеря её толкает.' : segNote(ns)) : (M.id === 2 && M.chase && M.chase[ns] ? 'Последний отрезок. Оранжевый защитник идёт на тебя: уезжай.' : segNote(ns))]; /* круг 9: фраза про защитника осталась только в матче 2, где ей учат; пауза 2,4 с для всех вариантов */
    if (typeof uiTrain === 'function' && uiTrain()) { G.pause = 1.2; G.pauseText = ['ПОДХОД ' + (ns + 1), '']; }
    if (G.night && G.night.solo) { G.pause = 1.6; G.pauseText = ['ДВОР ЗА ГАРАЖАМИ', 'Ты один. Бросай дальше.']; }
    if (!SIM && els && els.cap) { var seg0 = G.seg; G.seg = ns; marks(); G.seg = seg0; } /* O16: шапка показывает тот период, о котором карточка */
    var keepSeg = ns; G.afterPause = function () { setSeg(keepSeg); }; run();
  }
  // фигурка для кадров катания: та же, что на сайте, но ноги ставятся по кадру (2: толчок левой, 3: толчок правой)
  function drawSkater(c, x, y, path, frame, shoot) {
    function Q(col, rx, ry, w, h) { c.fillStyle = col; c.fillRect(x + rx, y + ry, w, h); }
    var K = OUT, by = frame >= 1 ? 1 : 0, sx = shoot ? 4 : 0;
    for (var i = 0; i < 12; i++) Q('#b86f50', 17 + sx + Math.floor(i * 0.6), 15 + by + i, 2, 1);
    Q(K, 23 + sx, 26 + by, 7, 4); Q('#feae34', 24 + sx, 27 + by, 5, 2);
    var legs = frame === 2 ? [[0, 1], [11, -2]] : frame === 3 ? [[3, -2], [14, 1]] : [[3, 0], [11, 0]];
    legs.forEach(function (l) { var lx = l[0], ly = 24 + l[1]; Q(K, lx - 1, ly, 6, 6); Q('#ffffff', lx, ly, 4, 5); Q(path.jersey, lx, ly + 2, 4, 1); Q(K, lx - 1, ly + 5, 8, 3); Q('#c0cbdc', lx - 1, ly + 8, 9, 1); });
    Q(K, 2, 19 + by, 13, 7); Q('#262b44', 3, 19 + by, 11, 6); Q('#3a4466', 3, 19 + by, 11, 1);
    Q(K, 1, 9 + by, 15, 11); Q(path.jersey, 2, 10 + by, 13, 9); Q(path.jerseyDark, 2, 10 + by, 2, 9); Q(path.trim, 2, 16 + by, 13, 2);
    if (path.letter) { Q('#fee761', 10, 11 + by, 3, 3); Q(K, 11, 12 + by, 2, 1); }
    if (path.patch) { Q(path.patch[0], 5, 11 + by, 4, 3); Q(path.patch[1], 6, 12 + by, 2, 1); } /* версия 99: нашивка спонсора на свитере героя (SPONSOR.patch в hub-next.js) */
    Q(K, 11, 11 + by, 8 + sx, 6); Q(path.jersey, 12, 12 + by, 4 + sx, 4); Q('#262b44', 15 + sx, 12 + by, 3, 4);
    Q(K, 3, 0 + by, 11, 10); Q('#f4f4f4', 4, 1 + by, 9, 5); Q(path.jersey, 4, 3 + by, 9, 1); Q('#c0cbdc', 4, 5 + by, 4, 3); Q('#f2c9a0', 8, 6 + by, 5, 3); Q(K, 11, 6 + by, 1, 1); Q('#2ce8f5', 9, 5 + by, 5, 1);
    if (path.patch) { Q(path.patch[1], 5, 1 + by, 2, 1); }
    if (path.beard) { Q(path.beard, 8, 8 + by, 5, 1); Q(path.beard, 9, 9 + by, 3, 1); }
  }
  // катание в четыре фазы: толчок левой, прокат, толчок правой, прокат. Кадры рисует генератор фигурки; у картинок художника кадров пока нет, они стоят
  function skater(im, x, y, ph, on, off) { var f = im; if (im.fr) f = on ? im.fr[[1, 0, 2, 0][Math.floor(ph) % 4]] : (((G ? G.T : 0) + (off || 0)) % 1.3 < 0.32 ? im.idle : im); cx.drawImage(f, Math.round(x), Math.round(y), 51, 54); }
  function strideOf(o, x, y, dt, push, force) { var sp = 0; if (o.lx != null) sp = Math.hypot(x - o.lx, y - o.ly) / Math.max(0.001, dt); o.lx = x; o.ly = y; o.on = sp > (force ? 2 : 14); if (o.on) o.ph = (o.ph || 0) + dt * (push === false ? 2.3 : sp < 70 ? 6 : 3.6); else o.ph = Math.ceil((o.ph || 0) / 2) * 2 + 1; o.mv = Math.min(1, sp / 60); }
  function puckAt(x, y) { var pi = img('puck.png'); if (pi) cx.drawImage(pi, Math.round(x - 5), Math.round(y - 3), 10, 6); else { R(OUT, x - 5, y - 3, 10, 6); R('#3a4466', x - 4, y - 2, 8, 3); } if (G && G.puck && G.puck.s === 'fly') R('#c0cbdc', x - 4 + (Math.floor(G.T * 24) % 4) * 2, y - 2, 2, 1); }
  function R(c, x, y, w, h) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); }
  // трибуны за воротами: видны, когда герой у ворот; площадку не уменьшают
  var CROWD = null;
  function crowd(g) {
    if (!CROWD) { CROWD = []; var sd = 5; for (var r = 0; r < 5; r++) for (var x = -30; x < 350; x += 9) { sd = (sd * 16807) % 2147483647; CROWD.push([x + (r % 2) * 4, -58 + r * 12, ['#3a4466', '#5a6988', '#9e2835', '#2c7f8a', '#b86f50', '#e43b44', '#feae34', '#c0cbdc'][sd % 8], sd % 7]); } }
    if (g.night) { R('#0b0e2a', -EX, -62, W + 2 * EX, 70); R('#c0cbdc', -EX, 0, W + 2 * EX, 2); R('#ffffff', -EX, 2, W + 2 * EX, 6); R('#8b9bb4', -EX, 6, W + 2 * EX, 2); return; }
    R('#0e0c18', -EX, -62, W + 2 * EX, 70);
    if (typeof uiTrain === 'function' && uiTrain()) { R('#c0cbdc', -EX, 0, W + 2 * EX, 2); R('#ffffff', -EX, 2, W + 2 * EX, 6); R('#8b9bb4', -EX, 6, W + 2 * EX, 2); return; }  // тренировка: трибуны пустые
    // настроение трибун: g.cw > 0 радуются, g.cw < 0 притихли. На чужой арене всё наоборот
    var mood = SIM ? g.cw || 0 : (g.cwS = (g.cwS || 0) + ((g.cw || 0) - (g.cwS || 0)) * 0.1) /* V161: настроение трибун меняется плавно, за полсекунды, а не одним кадром */, joy = mood > 0.06 ? Math.min(1, mood) : 0, low = mood < -0.06 ? Math.min(1, -mood) : 0, nzOn = g.noise > 0, hushOn = !nzOn && g.shield > 0 && !!M.noise && !(joy > 0) && !(g.jump > 0) && !g.done /* V7: после «своего слова» трибуны тихие, но на гол героя и под сирену они не гаснут */, tense = !joy && !low && g.press > 0.7 && g.puck.s !== 'in', wave = g.wave > 0 ? (1.6 - g.wave) / 1.6 * 420 - 40 : -999;
    CROWD.forEach(function (q) { var inW = Math.abs(q[0] - wave) < 26, up = nzOn || joy && (q[3] % 4 !== 0) || inW || (g.fight && q[3] % 2) || (g.jump > 0 && q[3] % 2), qc = nzOn && q[3] % 3 !== 0 ? '#e43b44' : hushOn ? '#5a6988' : q[2];
      var bob = nzOn ? 3 + (Math.floor((g.nzT || 0) / 0.225 + q[3] % 2) % 2) * 4 : hushOn ? -2 : up ? 3 + (Math.floor(g.T * 9 + q[3]) % 2) * 2 : low ? -2 : tense ? Math.floor(g.T * 7 + q[3]) % 2 : (Math.floor(g.T * 2 + q[3]) % 3 === 0 ? 1 : 0) + (g.noise > 0 && q[3] % 3 === 0 ? 2 : 0);
      R(qc, q[0], q[1] + 4 - bob, 8, 9); R('#e8b796', q[0] + 2, q[1] - bob, 4, 4);
      if (up) { R(qc, q[0] - 1, q[1] - 4 - bob, 2, 5); R(qc, q[0] + 7, q[1] - 4 - bob, 2, 5); if (joy && q[3] === 1) R(Math.floor(g.T * 8) % 2 ? '#fee761' : '#ffffff', q[0] - 2, q[1] - 9 - bob, 12, 4); }
      else if (low && q[3] % 3 === 0) R(q[2], q[0] + 1, q[1] - 1, 6, 3); });
    cx.fillStyle = 'rgba(14,12,24,' + (hushOn ? 0.6 : nzOn ? 0 : low ? 0.28 + 0.22 * low : joy ? 0.28 - 0.23 * joy : 0.28).toFixed(3) + ')'; cx.fillRect(-EX, -62, W + 2 * EX, 64);
    if (joy && Math.floor(g.T * 10) % 3 === 0) { cx.fillStyle = 'rgba(255,255,255,.9)'; for (var fz = 0; fz < 3; fz++) cx.fillRect(Math.floor(Math.random() * (W + 2 * EX)) - EX, -58 + Math.floor(Math.random() * 54), 3, 3); }
    R('#c0cbdc', -EX, 0, W + 2 * EX, 2); R('#ffffff', -EX, 2, W + 2 * EX, 6); R('#fee761', -EX, 6, W + 2 * EX, 2);
  }
  function crowdMood(v) { var g = G; if (!g) return; g.cw = M.noise ? -v : v; }
  // скамейка у левого борта в средней зоне: десять партнёров, после гола герой проезжает мимо и отбивает им «пять» (десять рук вдоль борта)
  var BENCH = [480, 500, 520, 540, 560, 580, 600, 620, 640, 660];
  // «показать на партнёра» (тест 29 декабря): всё празднование CELPT секунд при любой камере, сам показ CELSH секунд. После гола от первого лица показ начинается, когда камера поднялась:
  // сдвигается только рисунок, часы игры одинаковы с нырком и без него
  var CELPT = 2.85, CELSH = 1.45, CELUP = { c: null, t: 0 };
  function celUp(g, ca) { if (CELUP.c !== g.cele) { CELUP.c = g.cele; CELUP.t = 0; } if (!g.cn && typeof DV3 === 'object' && DV3 && DV3.stat && DV3.stat().s > 0) CELUP.t = Math.min(ca, CELPT - CELSH); return ca - CELUP.t; }
  var CELE = [['knee', 'ПРОЕЗД НА КОЛЕНЕ'], ['ear', 'ЛАДОНЬ К УХУ: «НЕ СЛЫШУ ВАС»'], ['point', 'ПОКАЗАТЬ НА ПАРТНЁРА'], ['jump', 'ПРЫЖОК НА БОРТ']];
  function celeKind() { return S.cele || 'knee'; }
  // выбор празднования прямо на льду после первого гола с празднованием
  function celeAsk() { decide(M.id, 'cele', 'Первый гол! Как будешь праздновать свои шайбы?', CELE.map(function (q) { return { label: q[1], vals: [], apply: function () { S.cele = q[0]; save(); return ['Теперь это твоё празднование. Поменять можно в настройках.']; } }; }), function () { run(); }, 'ТВОЁ ПРАЗДНОВАНИЕ'); }
  function bench(g) {
    var k = g.benchK || 0, e = k * k * (3 - 2 * k);
    if (g.night) return; /* O4: во дворе скамейки нет */
    R('#b86f50', -EX, 466, 9, 236); R('#8a5140', 7 - EX, 466, 2, 236); if (e <= 0.01) return;
    /* как в ранних сборках: борт и скамейка стоят на месте, партнёры выглядывают из-за левого края и тянут перчатку на лёд. Десять человек стоят плечом к плечу */
    BENCH.forEach(function (y, i) { var b = g.bump && g.bump[i] > 0 ? Math.round(Math.sin(g.bump[i] / 0.3 * Math.PI) * 6) : 0, x = Math.round(-46 + 37 * e) - EX; skater(img('mate.png') || spr.me, x, y - 27 - b, 0, false, i * 0.41); R(OUT, x + 49, y - 8 - b, 10, 9); R('#feae34', x + 50, y - 7 - b, 8, 7); });
    R('#b86f50', -EX, 466, 9, 236); R('#8a5140', 7 - EX, 466, 2, 236);
  }
  /* ---------- провокация и шуточная драка: раз за матч, начать её сам игрок не может, только ответить ---------- */
  var FB = { x: 70, y: 318, w: 180, h: 54 };
  var FB2 = { x: 70, y: 380, w: 180, h: 44 };
  // Круг 11 (решение владельца): стычка случается примерно в трети матчей каждого пути, не чаще одной за матч. Матчи заданы списком, а не случаем: при повторе всё так же.
  // В список не входят обучение, первые матчи путей, матчи с уроком, тренировки, буллиты, финалы и решающие игры серий. Матчи 3, 11 и 26 были и раньше (отметка fight и урок «провокатор»)
  var FIGHTM = { 7: 1, 15: 1, 17: 1, 18: 1, 22: 1, 27: 1, 31: 1, 34: 1, 38: 1, 42: 1, 45: 1, 49: 1, 51: 1, 53: 1, 56: 1 };
  function fightM() { var g = G; if (!M || !g) return false; if (M.fight) return true; if (!FIGHTM[M.id] || g.daily || g.night || M.record || M.onlySO) return false; if ((typeof SZFIX !== 'undefined' && SZFIX) || (typeof DFIX !== 'undefined' && DFIX)) return false; return true; }
  function fightStart() { var g = G; g.fightDone = true; if (!SIM) { S.fs = S.fs || {}; S.fs[M.id] = 1; save(); } g.fight = { ph: 'prov', t: 3.6, calm: 0 }; g.msgT = 0; g.sub = ''; /* круг 11: надпись прошлого события не лежит поверх выбора */ g.heat = Math.max(g.heat, 0.8); g.shake = 0.5; PL = PR = null; breathSound(false); SFX.bad(); buzz([40, 30, 40]); log(M.id, 'fight_prov'); }
  function fightAnswer() { var g = G, f = g.fight; g.fought = true; f.ph = 'brawl'; f.t = 12; f.beat = 0; f.n = 0; f.len = 0.95; f.fly = []; f.hMe = false; f.hHe = false; f.lr = Math.random() < 0.5 ? 'L' : 'R'; f.side = f.lr; f.done = false; f.hits = 0; f.miss = 0; f.win0 = f.len * (0.92 + 0.02 * SK('pow') - 0.12 * g.heat); f.stag = 0; f.words = []; PL = PR = null; SFX.shot(); buzz(30); }
  function fightWord(t, x, c) { var f = G.fight; f.words.push({ t: t, x: x, y: 150, l: 0.7, c: c }); }
  // три действия: удар левой или правой, уклон от его замаха, захват за свитер. Жать надо ту кнопку, что горит
  function fightTap(q) { var g = G, f = g.fight;
    if (f.ph === 'prov') { if (f.hold) return true; if (q[0] > FB.x && q[0] < FB.x + FB.w && q[1] > FB.y && q[1] < FB.y + FB.h) { fightAnswer(); return true; } if (q[0] > FB2.x && q[0] < FB2.x + FB2.w && q[1] > FB2.y && q[1] < FB2.y + FB2.h) { f.hold = true; SFX.pass(); buzz(10); return true; } return false; }
    if (f.ph === 'brawl' && !f.done) { var tap = q[0] < 107 ? 'L' : q[0] > 213 ? 'R' : 'C', need = f.side === 'D' || f.side === 'G' ? 'C' : f.side, ok = tap === need && f.beat <= f.win0; f.done = true;
      if (ok && f.side === 'D') { f.hits++; f.dodge = 0.45; f.pop = 0; f.ouch = 0; fightWord('УКЛОН!', W / 2 - 60, '#2ce8f5'); SFX.pass(); buzz(10); }
      else if (ok && f.side === 'G') { f.hits += 2; f.hood = true; f.pop = 0.4; f.stag = 0.5; g.shake = 0.25; fightWord('СВИТЕР НА ГОЛОВУ!', W / 2, '#fee761'); if (!f.hHe) { f.hHe = true; f.fly.push({ x: W / 2 + 70, y: 150, vx: 60, vy: -320, c: '#f4f4f4', s: '#3b55b8' }); } SFX.top(); buzz([20, 30, 20]); }
      else if (ok) { f.hits++; f.pop = 0.24; f.ouch = 0; f.stag = 0.3; g.shake = 0.12; fightWord(['БАЦ!', 'ХРЯСЬ!', 'НА!', 'БУМ!'][f.hits % 4], W / 2 + 56, '#fee761'); for (var k = 0; k < 5; k++) g.parts.push({ x: W / 2 + 60, y: 160, vx: -60 + Math.random() * 160, vy: -220 + Math.random() * 120, l: 0.4, c: k % 2 ? '#fee761' : '#ffffff' }); SFX.post(); buzz(15); }
      else { f.miss++; f.ouch = f.side === 'D' ? 0.4 : 0.24; f.pop = 0; g.shake = f.side === 'D' ? 0.2 : 0; fightWord(f.side === 'D' ? 'ОЙ!' : 'МИМО', W / 2 - 56, '#e43b44'); buzz(8); } }
    return true; }
  function fightEnd(kind) { var g = G, f = g.fight; f.ph = 'out'; f.t = 3.6; f.res = kind; PL = PR = null;
    if (kind !== 'walk') f.fin = kind === 'win' ? (f.hood ? 'hood' : f.hits >= (f.hits + f.miss) * 0.75 ? 'ko' : 'win') : (Math.abs(f.hits - f.miss) <= 2 ? 'laugh' : 'down');
    if (kind === 'walk' && f.none) SFX.tap(); else if (kind === 'walk') { g.heat = Math.max(0, g.heat - 0.45); g.gheat = Math.min(1, g.gheat + 0.3); S.trust = Math.min(3, (S.trust || 0) + 1); SFX.full(); }
    else { S.trust = Math.max(0, (S.trust || 0) - 1); S.room = Math.min(3, (S.room || 0) + 1); g.t = Math.min(g.segLen - 1, g.t + 6); g.press = Math.min(0.95, g.press + 0.12);
      if (kind === 'win') { g.fightWin = true; g.heat = Math.min(g.heat, 0.4); g.gheat = Math.min(1, g.gheat + 0.5); SFX.top(); } else { g.heat = 1; SFX.riv(); } }
    save(); log(M.id, 'fight', { r: kind, hits: f.hits || 0, fin: f.fin || null }); }
  function fightStep(dt) { var g = G, f = g.fight; g.T += dt; if (g.shake > 0) g.shake -= dt; g.parts.forEach(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 520 * dt; q.l -= dt; }); g.parts = g.parts.filter(function (q) { return q.l > 0; });
    f.t -= dt;
    if (f.ph === 'prov') { var held = f.hold || (PR && Math.hypot(PR.ox - PR.x, PR.oy - PR.y) >= 12); if (held) { f.calm += dt; if (!f.snd) { f.snd = true; breathSound(true); } } else { f.calm = Math.max(0, f.calm - dt * 2); if (f.snd) { f.snd = false; breathSound(false); } }
      if (f.calm >= 1.3) { breathSound(false); return fightEnd('walk'); } if (f.t <= 0) { breathSound(false); f.none = true; g.provNone = true; /* время вышло: ни награды, ни штрафа */ return fightEnd('walk'); } }
    else if (f.ph === 'brawl') { f.beat += dt; if (f.pop > 0) f.pop -= dt; if (f.ouch > 0) f.ouch -= dt; if (f.dodge > 0) f.dodge -= dt; if (f.stag > 0) f.stag -= dt; f.knock = (f.knock || 0) + dt; if (f.knock >= 0.29) { f.knock = 0; SFX.pass(); }
      f.words.forEach(function (w) { w.y -= 46 * dt; w.l -= dt; }); f.words = f.words.filter(function (w) { return w.l > 0; });
      if (!f.hHe && f.hits >= 4) { f.hHe = true; f.fly.push({ x: W / 2 + 70, y: 150, vx: 46, vy: -300, c: '#f4f4f4', s: '#3b55b8' }); SFX.post(); }
      if (!f.hMe && f.miss >= 4) { f.hMe = true; f.fly.push({ x: W / 2 - 70, y: 150, vx: -46, vy: -300, c: '#f4f4f4', s: '#e43b44' }); SFX.post(); }
      f.fly.forEach(function (h) { if (h.rest) return; h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 900 * dt; if (h.y > 276) { h.y = 276; if (Math.abs(h.vy) < 120) { h.rest = true; } else { h.vy = -h.vy * 0.45; h.vx *= 0.6; } } });
      if (f.beat >= f.len) { if (!f.done) { f.miss++; f.ouch = f.side === 'D' ? 0.4 : 0.24; f.pop = 0; if (f.side === 'D') { g.shake = 0.2; fightWord('ОЙ!', W / 2 - 56, '#e43b44'); } }
        f.n++; f.len = Math.max(0.78, 0.95 - 0.012 * f.n); f.win0 = f.len * (0.92 + 0.02 * SK('pow') - 0.12 * g.heat); f.beat = 0; f.done = false; var was = f.side, r0 = Math.random();
        if (!f.grab && f.n >= 4 && f.hits >= 3 && f.t > 2 && r0 < 0.4) { f.side = 'G'; f.grab = true; f.len = 1.1; f.win0 = 1.1 * (0.92 + 0.02 * SK('pow') - 0.12 * g.heat); }
        else if (was !== 'D' && was !== 'G' && f.n >= 2 && r0 < 0.35) f.side = 'D';
        else { if (!(was === f.lr && Math.random() < 0.2)) f.lr = f.lr === 'L' ? 'R' : 'L'; f.side = f.lr; } }
      if (f.t <= 0) return fightEnd(f.hits >= Math.ceil((f.hits + f.miss) * 0.6) && f.hits >= 6 ? 'win' : 'lose'); }
    else if (f.t <= 0) { var r = f.res; g.fight = null; if (r !== 'walk') { g.pause = 3.6; g.pauseText = ['УДАЛЕНИЕ', 'Оба на скамейке штрафников. Команда играла без тебя: шесть секунд матча ушли, соперник давил. Доверие тренера ниже, раздевалка это запомнит.']; } } }
  // боец крупным планом: без клюшки и перчаток, одна рука держит соперника за свитер, вторая бьёт. dir: 1 смотрит вправо, -1 влево
  function fighter(x, y, dir, col, dark, helm, punch, hurt, o) { o = o || {}; if (o.duck) y += 22;
    var u = 4; function P(c, rx, ry, w, h) { R(c, dir > 0 ? x + rx * u : x - (rx + w) * u, y + ry * u, w * u, h * u); }
    var hd = hurt ? -2 : 0, lean = hurt ? -1 : 0;
    P('rgba(40,60,100,.35)', -8, 30, 16, 2);
    P(OUT, -6, 22, 5, 7); P(OUT, 0, 22, 5, 7); P('#ffffff', -5, 22, 3, 6); P('#ffffff', 1, 22, 3, 6); P(col, -5, 24, 3, 1); P(col, 1, 24, 3, 1); P(OUT, -7, 28, 6, 2); P(OUT, 0, 28, 6, 2); P('#c0cbdc', -7, 30, 7, 1); P('#c0cbdc', 0, 30, 7, 1);
    P(OUT, -7, 16, 13, 7); P('#262b44', -6, 17, 11, 5); P('#3a4466', -6, 17, 11, 1);
    P(OUT, -8 + lean, 7, 15, 11); P(col, -7 + lean, 8, 13, 9); P(dark, -7 + lean, 8, 3, 9); P('#ffffff', -7 + lean, 14, 13, 2);
    // дальняя рука: замах или удар
    if (punch === 2) { P(OUT, 3, 5, 12, 5); P(col, 4, 6, 8, 3); P('#f2c9a0', 12, 6, 3, 3); }
    else if (punch === 1) { P(OUT, -10, 6, 6, 6); P(col, -9, 7, 4, 4); P('#f2c9a0', -10, 5, 3, 3); }
    else { P(OUT, -9, 9, 5, 7); P(col, -8, 10, 3, 5); P('#f2c9a0', -8, 14, 3, 2); }
    // ближняя рука держит за свитер
    P(OUT, 4, 10, 10, 5); P(col, 5, 11, 7, 3); P('#f2c9a0', 12, 11, 2, 3);
    // голова: в шлеме или уже без него
    P(OUT, -6 + hd, -2, 11, 10);
    if (helm) { P('#f4f4f4', -5 + hd, -1, 9, 5); P(col, -5 + hd, 1, 9, 1); P('#c0cbdc', -5 + hd, 3, 4, 3); P('#f2c9a0', -1 + hd, 4, 5, 3); P(OUT, 2 + hd, 4, 1, 1); P('#2ce8f5', 0 + hd, 3, 5, 1); }
    else { P('#f2c9a0', -5 + hd, 1, 9, 6); P('#b86f50', -5 + hd, -1, 9, 3); P('#b86f50', -5 + hd, 1, 2, 3); P('#b86f50', -3 + hd, -2, 2, 1); P('#b86f50', 1 + hd, -2, 2, 1); P(OUT, 1 + hd, 3, 1, 1); P(OUT, hurt ? 1 + hd : 0 + hd, 5, hurt ? 2 : 3, 1); }
    if (o.hood) { P(OUT, -7 + hd, -4, 13, 13); P(col, -6 + hd, -3, 11, 11); P(dark, -6 + hd, -3, 3, 11); P('#ffffff', -6 + hd, 4, 11, 2); }
    if (o.up) { P(OUT, -11, -6, 5, 15); P(col, -10, -5, 3, 13); P('#f2c9a0', -10, -8, 3, 3); P(OUT, 6, -6, 5, 15); P(col, 7, -5, 3, 13); P('#f2c9a0', 7, -8, 3, 3); }
  }
  // судья: полосатый, топчется рядом и в конце разнимает
  function fightRef(x, y, dir, arms) { function P(c, rx, ry, w, h) { R(c, dir > 0 ? x + rx * 3 : x - (rx + w) * 3, y + ry * 3, w * 3, h * 3); }
    P('rgba(40,60,100,.35)', -6, 27, 12, 2); P(OUT, -4, 17, 9, 10); P('#181425', -3, 18, 7, 8); P(OUT, -5, 6, 11, 12); for (var k = 0; k < 5; k++) P(k % 2 ? '#181425' : '#f4f4f4', -4 + k * 2, 7, 2, 10); P('#feae34', -4, 9, 2, 3);
    if (arms) { P(OUT, 5, 6, 9, 4); P('#f4f4f4', 6, 7, 6, 2); P('#f2c9a0', 12, 7, 2, 2); } else { P(OUT, 5, 8, 4, 8); P('#f4f4f4', 6, 9, 2, 6); }
    P(OUT, -4, -2, 9, 9); P('#f2c9a0', -3, 1, 7, 5); P('#181425', -3, -1, 7, 3); P(OUT, 2, 3, 1, 1); if (arms) { P('#c0cbdc', 4, 4, 3, 1); } }
  function fightDraw() { var g = G, f = g.fight, me = img(S.role === 'D' ? 'hero_d.png' : 'hero_f.png') || spr.me, he = img('defender.png') || spr.def;
    cx.fillStyle = 'rgba(14,12,24,.9)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.textAlign = 'center';
    function T1(t, y, c, sz) { cx.font = (sz || 14) + 'px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(t, W / 2 + 2, y + 2); cx.fillStyle = c; cx.fillText(t, W / 2, y); }
    function arena() { cx.fillStyle = 'rgba(223,233,245,.92)'; cx.beginPath(); cx.ellipse(W / 2, 222, 132 + EX, 78, 0, 0, 6.3); cx.fill(); cx.fillStyle = 'rgba(160,185,215,.5)'; cx.beginPath(); cx.ellipse(W / 2, 262, 96, 12, 0, 0, 6.3); cx.fill();
      [[30, 268, '#b86f50', 52, 4], [240, 276, '#b86f50', 50, 4], [34, 246, '#e43b44', 14, 11], [52, 282, '#e43b44', 14, 11], [270, 250, '#3b55b8', 14, 11], [252, 286, '#3b55b8', 14, 11]].forEach(function (o) { R(OUT, o[0] - 1, o[1] - 1, o[3] + 2, o[4] + 2); R(o[2], o[0], o[1], o[3], o[4]); });
      // трибуна за скамейкой стоит
      for (var ci = 0; ci < 34; ci++) { var cb = Math.floor(g.T * 6 + ci * 1.7) % 2 ? 3 : 0, ccx = 10 - EX + ci * ((300 + 2 * EX) / 34); R(['#3a4466', '#9e2835', '#2c7f8a', '#feae34', '#5a6988'][ci % 5], ccx, 104 - cb, 8, 12); R('#e8b796', ccx + 2, 100 - cb, 4, 4); if (cb) { R('#e8b796', ccx - 1, 97, 2, 5); R('#e8b796', ccx + 7, 97, 2, 5); } }
      for (var bi2 = 0; bi2 < 5; bi2++) { var bx0 = 44 + bi2 * 54, up2 = Math.floor(g.T * 7 + bi2 * 1.3) % 2, hop = up2 ? 0 : -2;
        R(OUT, bx0 - 1, 119 + hop, 16, 12); R('#f4f4f4', bx0, 120 + hop, 14, 6); R('#e43b44', bx0, 122 + hop, 14, 2); R('#f2c9a0', bx0 + 4, 126 + hop, 9, 4); R(OUT, bx0 + 10, 127 + hop, 2, 1);
        R(OUT, bx0 - 3, 130 + hop, 20, 10); R('#e43b44', bx0 - 2, 131 + hop, 18, 9);
        var sy2 = up2 ? 116 : 124; R(OUT, bx0 + 19, sy2 - 1, 5, 20); R('#b86f50', bx0 + 20, sy2, 3, 18); R(OUT, bx0 + 19, sy2 + 16, 11, 5); R('#feae34', bx0 + 20, sy2 + 17, 9, 3);
        if (!up2) { R('#fee761', bx0 + 30, 136, 3, 2); R('#fee761', bx0 + 27, 132, 2, 3); } }
      R(OUT, 22 - EX, 139, 276 + 2 * EX, 9); R('#ffffff', 23 - EX, 140, 274 + 2 * EX, 4); R('#fee761', 23 - EX, 144, 274 + 2 * EX, 3); }
    function helmets() { f.fly.forEach(function (h) { R(OUT, h.x - 13, h.y - 9, 26, 18); R(h.c, h.x - 12, h.y - 8, 24, 16); R(h.s, h.x - 12, h.y - 2, 24, 4); R('#2ce8f5', h.x - 2, h.y + 4, 12, 3); }); }
    function lying(x, y, rot, col, dark, helm, o) { cx.save(); cx.translate(x, y); cx.rotate(rot); fighter(0, -60, 1, col, dark, helm, 0, true, o); cx.restore(); }
    function stars(x, y) { for (var k = 0; k < 3; k++) { var a = g.T * 5 + k * 2.1; R('#fee761', x + Math.cos(a) * 22 - 3, y + Math.sin(a) * 8 - 3, 6, 6); R('#ffffff', x + Math.cos(a) * 22 - 1, y + Math.sin(a) * 8 - 1, 2, 2); } }
    if (f.ph === 'prov') { var sh = Math.round(Math.sin(g.T * 30) * 2), push = Math.round(Math.abs(Math.sin(g.T * 5)) * 10);
      cx.drawImage(me, 76 - push + sh, 150, 102, 108); cx.save(); cx.translate(244 - push, 150); cx.scale(-1, 1); cx.drawImage(he, 0, 0, 102, 108); cx.restore();
      T1(tr('ПРОВОКАЦИЯ'), 96, '#e43b44'); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#ffffff'; cx.fillText(tr('ТЕБЯ ТОЛКНУЛИ ПОСЛЕ СВИСТКА'), W / 2, 122);
      var pk = 1 + 0.06 * Math.sin(g.T * 10), bw = FB.w * pk, bh = FB.h * pk; R(OUT, W / 2 - bw / 2 - 4, FB.y + FB.h / 2 - bh / 2 - 4, bw + 8, bh + 8); R(Math.floor(g.T * 5) % 2 ? '#e43b44' : '#f6757a', W / 2 - bw / 2, FB.y + FB.h / 2 - bh / 2, bw, bh); cx.font = '14px "Press Start 2P", monospace'; cx.fillStyle = '#ffffff'; cx.fillText(tr('ОТВЕТИТЬ'), W / 2, FB.y + 20);
      R('#262b44', 60, 290, 200, 8); R('#fee761', 60, 290, Math.max(0, 200 * f.t / 3.6), 8); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#fee761'; cx.fillText(tr('ВРЕМЯ НА РЕШЕНИЕ'), W / 2, 304);
      /* V77: второй ход виден: кнопка «УДЕРЖАТЬСЯ» (или палец броска в фокусе) */ R(OUT, FB2.x - 4, FB2.y - 4, FB2.w + 8, FB2.h + 8); R(f.hold ? '#ffffff' : '#2ce8f5', FB2.x, FB2.y, FB2.w, FB2.h); cx.font = '14px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(tr(f.hold ? 'ДЕРЖИШЬСЯ' : 'УДЕРЖАТЬСЯ'), W / 2, FB2.y + 15); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#ffffff'; var pvL = typeof lsOf === 'function' && lsOf(M) === 'provok'; cx.fillText(tr(pvL ? 'ОТВЕТИШЬ: УДАЛЯТ ОБОИХ' : 'ОТВЕТИШЬ: ТЕБЯ УДАЛЯТ'), W / 2, FB2.y + FB2.h + 8); cx.fillText(tr(pvL ? 'УДЕРЖИШЬСЯ: ТОЛЬКО ЕГО' : 'УДЕРЖИШЬСЯ: ГОЛОВА ОСТЫНЕТ'), W / 2, FB2.y + FB2.h + 21);
      if (f.calm > 0) { cx.strokeStyle = '#2ce8f5'; cx.lineWidth = 6; cx.beginPath(); cx.arc(W / 2, 204, 74, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f.calm / 1.3)); cx.stroke(); } }
    else if (f.ph === 'brawl') { var orb = g.T * 1.7, sway = Math.round(Math.sin(orb) * 14), bob = Math.round(Math.cos(orb) * 5), hit = f.pop > 0, got = f.ouch > 0, dg = f.dodge > 0, isD = f.side === 'D' && !f.done, wind = isD ? Math.min(1, f.beat / f.win0) : 0, feint = Math.floor(g.T * 3) % 2, sk = g.shake > 0 ? Math.round((Math.random() - 0.5) * 6) : 0, ending = f.t < 1.4;
      cx.save(); cx.translate(sk, 0); arena();
      fightRef(40 - EX / 2 + (ending ? (1.4 - f.t) * 40 : Math.round(Math.sin(g.T * 4) * 5)), 176, 1, ending || Math.floor(g.T * 2) % 2); fightRef(280 + EX / 2 - (ending ? (1.4 - f.t) * 40 : Math.round(Math.cos(g.T * 4) * 5)), 176, -1, ending || Math.floor(g.T * 2 + 1) % 2);
      var mx = W / 2 - 62 + sway + (hit ? 10 : got ? -14 : 0), hx = W / 2 + 62 + sway + (f.stag > 0 ? 18 * Math.min(1, f.stag / 0.3) : got ? -10 : 0) - Math.round(wind * 8);
      fighter(mx, 154 + bob, 1, '#e43b44', '#9e2835', !f.hMe, hit ? 2 : (!got && !dg && !isD && feint ? 1 : 0), got, { duck: dg });
      fighter(hx, 154 - bob, -1, '#3b55b8', '#1b2a6b', !f.hHe, got || dg ? 2 : isD ? 1 : (!hit && !feint ? 1 : 0), hit || f.stag > 0, { hood: f.hood });
      if (isD) { var ex = hx - 4, ey = 118 - bob; R(OUT, ex - 6, ey - 3, 12, 26); R(Math.floor(g.T * 10) % 2 ? '#e43b44' : '#fee761', ex - 4, ey - 1, 8, 14); R(Math.floor(g.T * 10) % 2 ? '#e43b44' : '#fee761', ex - 4, ey + 16, 8, 5); }
      if (dg) { cx.fillStyle = 'rgba(255,255,255,.8)'; for (var wl = 0; wl < 3; wl++) cx.fillRect(mx - 30 + wl * 14, 158 + bob - wl * 4, 44, 3); }
      if (f.hood) stars(hx, 142 - bob);
      helmets();
      if (hit || got) { var bx = W / 2 + sway + (hit ? 36 : -36), by2 = 150; R('#fee761', bx - 11, by2 - 2, 22, 4); R('#fee761', bx - 2, by2 - 11, 4, 22); R('#ffffff', bx - 6, by2 - 6, 12, 12); R('#fee761', bx - 3, by2 - 3, 6, 6); }
      g.parts.forEach(function (q) { R(q.c, q.x, q.y, 4, 4); });
      f.words.forEach(function (w) { cx.font = '12px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(tr(w.t), w.x + 2, w.y + 2); cx.fillStyle = w.c; cx.fillText(tr(w.t), w.x, w.y); });
      cx.restore(); if (got && f.ouch > 0.15) { cx.fillStyle = 'rgba(228,59,68,.18)'; cx.fillRect(-EX, 0, W + 2 * EX, H); }
      T1(tr('ДРАКА'), 58, '#fee761'); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#ffffff'; cx.fillText(tr('ЖМИ ТУ КНОПКУ, ЧТО ГОРИТ'), W / 2, 80);
      var act = !f.done && f.beat <= f.win0, need = f.side === 'D' || f.side === 'G' ? 'C' : f.side;
      [['L', 10 - EX, 96 + EX, tr('ЛЕВОЙ'), '#fee761'], ['C', 112, 96, tr(f.side === 'G' ? 'ХВАТАЙ!' : 'УКЛОН'), f.side === 'G' ? '#2ce8f5' : '#e43b44'], ['R', 214, 96 + EX, tr('ПРАВОЙ'), '#fee761']].forEach(function (b) { var on = need === b[0]; R(OUT, b[1] - 3, 327, b[2] + 6, 86); R(on ? (act ? b[4] : '#5a4a3a') : '#262b44', b[1], 330, b[2], 80); if (on && act) R('#ffffff', b[1], 330, b[2], 5); cx.font = '9px "Press Start 2P", monospace'; cx.fillStyle = on ? (b[0] === 'C' && f.side === 'D' ? '#ffffff' : OUT) : '#5a6988'; cx.fillText(b[3], b[1] + b[2] / 2, 365); });
      cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#63c74d'; cx.fillText(tr('ТВОИ') + ' ' + f.hits, 90, 304); cx.fillStyle = '#e43b44'; cx.fillText(tr('ЕГО') + ' ' + f.miss, 230, 304);
      R('#262b44', 60, 430, 200, 8); R('#fee761', 60, 430, Math.max(0, 200 * f.t / 12), 8); }
    else { var r = f.res, fin = f.fin, el = 3.6 - f.t; if (r === 'walk' && f.none) { cx.drawImage(me, 109, 150, 102, 108); T1(tr('ВРЕМЯ ВЫШЛО'), 96, '#fee761'); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#ffffff'; cx.fillText(tr('СУДЬЯ РАЗВЁЛ ОБОИХ'), W / 2, 284); cx.fillText(tr('НИ НАГРАДЫ, НИ ШТРАФА'), W / 2, 304); }
      else if (r === 'walk') { cx.drawImage(me, 109, 150, 102, 108); T1(tr('НЕ ОТВЕТИЛ'), 96, '#2ce8f5'); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#ffffff'; cx.fillText(tr('ТРИБУНЫ СВИСТЯТ. ТРЕНЕР КИВАЕТ'), W / 2, 284); cx.fillStyle = '#63c74d'; cx.fillText(tr('ДОВЕРИЕ +1 · ИХ ВРАТАРЬ ЗАКИПАЕТ'), W / 2, 304); }
      else { arena(); helmets(); var hop2 = Math.round(Math.abs(Math.sin(g.T * 7)) * 6), fall = Math.min(1, el / 0.35), rin = Math.min(1, el / 0.8);
        if (fin === 'ko') { fighter(W / 2 - 50, 154 - hop2, 1, '#e43b44', '#9e2835', !f.hMe, 0, false, { up: true }); lying(W / 2 + 70, 268, 1.57 * fall, '#3b55b8', '#1b2a6b', false); if (fall >= 1) stars(W / 2 + 118, 236); }
        else if (fin === 'hood') { fighter(W / 2 - 50, 154 - hop2, 1, '#e43b44', '#9e2835', !f.hMe, 0, false, { up: true }); fighter(W / 2 + 60 + Math.round(Math.sin(g.T * 9) * 12), 154, Math.floor(g.T * 3) % 2 ? 1 : -1, '#3b55b8', '#1b2a6b', false, Math.floor(g.T * 6) % 3, false, { hood: true }); stars(W / 2 + 60, 140); }
        else if (fin === 'win') { fighter(W / 2 - 56, 154 - hop2, 1, '#e43b44', '#9e2835', !f.hMe, 0, false, { up: true }); fighter(W / 2 + 64, 154, -1, '#3b55b8', '#1b2a6b', !f.hHe, 0, true, { duck: true }); }
        else if (fin === 'laugh') { lying(W / 2 - 74, 268, -1.57 * fall, '#e43b44', '#9e2835', false); lying(W / 2 + 74, 268, 1.57 * fall, '#3b55b8', '#1b2a6b', false); if (fall >= 1) { cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = '#fee761'; cx.fillText(tr('ХА-ХА'), W / 2 - 96, 214 - hop2); cx.fillText(tr('ХА-ХА'), W / 2 + 96, 220 - (6 - hop2)); } }
        else { lying(W / 2 - 74, 268, -1.57 * fall, '#e43b44', '#9e2835', false); if (fall >= 1) stars(W / 2 - 122, 236); fighter(W / 2 + 60, 154 - hop2, -1, '#3b55b8', '#1b2a6b', !f.hHe, 0, false, { up: true }); }
        fightRef(W / 2 - 150 + rin * 150, 170, 1, true); if (fin !== 'laugh') fightRef(320 + EX - rin * 60, 176, -1, true);
        T1(tr(fin === 'ko' ? 'ЧИСТАЯ ПОБЕДА' : fin === 'hood' ? 'ОН НИЧЕГО НЕ ВИДИТ' : fin === 'win' ? 'ТВОЯ ВЗЯЛА' : fin === 'laugh' ? 'ОБА НА ЛЬДУ' : 'ТЕБЕ ДОСТАЛОСЬ'), 60, r === 'win' ? '#fee761' : fin === 'laugh' ? '#2ce8f5' : '#e43b44'); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#ffffff'; cx.fillText(tr(fin === 'laugh' ? 'УПАЛИ ВДВОЁМ. СУДЬЯ НЕ ОЦЕНИЛ' : 'СУДЬИ РАЗНЯЛИ. ОБА УДАЛЕНЫ'), W / 2, 84); cx.fillStyle = '#feae34'; cx.fillText(tr('РАЗДЕВАЛКА +1 · ДОВЕРИЕ −1'), W / 2, 318); } }
    cx.textAlign = 'left'; }
  function draw() {
    recFrame(G);
    var g = G, p = g.puck, sh = g.shake > 0 ? 3 : 0, nk = g.net > 0 ? Math.round(Math.sin(g.net * 40) * 2) : 0, jy = g.jump > 0 ? Math.round(Math.sin(g.jump / 0.5 * Math.PI) * 10) : 0, s = stick();
    cx.setTransform(1, 0, 0, 1, EX, 0); cx.textBaseline = 'top'; R('#181425', -EX, 0, W + 2 * EX, H);
    cx.translate(Math.round((Math.random() - 0.5) * sh), Math.round((Math.random() - 0.5) * sh));
    var zmK = !SIM && g.dkZ > 0.02 ? g.dkZ : 0, zmS = 1 + 0.36 * zmK, zmX = g.dkFx || 160, zmY = (g.dkFy || 100) - (WH() > H ? (g.cam || 0) : 0); if (zmK) { cx.translate(zmX, zmY); cx.scale(zmS, zmS); cx.translate(-zmX, -zmY); } /* круг 11: финт идёт на льду, камера чуть наезжает на ворота */
    var cam = 0; if (WH() > H) { var ct = Math.max(-94, Math.min(WH() - H, g.py - 320 - 50 * Math.max(0, Math.min(1, (420 - g.py) / 120)) + (g.play ? 62 : 0))); g.cam = g.cam == null ? ct : g.cam + (ct - g.cam) * 0.16; cam = Math.round(g.cam); cx.translate(0, -cam);
      cx.translate(0, -36); crowd(g); cx.translate(0, 36);
      R('#dfe9f5', 8 - EX, -28, W - 16 + 2 * EX, WH() + 20); for (var my = 300; my < WH() - 30; my += 90) { R('#c9d9ec', 40, my, 60, 2); R('#c9d9ec', 220, my + 45, 60, 2); }
      R('#0099db', 8 - EX, 400, W - 16 + 2 * EX, 5); R('#e43b44', 8 - EX, 560, W - 16 + 2 * EX, 5); R('#0099db', 8 - EX, 720, W - 16 + 2 * EX, 5); R('#e43b44', 156, 558, 8, 9);
      cx.strokeStyle = '#f2a0a0'; cx.lineWidth = 2; [[84, 300], [236, 300]].forEach(function (q) { cx.beginPath(); cx.arc(q[0], q[1], 32, 0, 6.3); cx.stroke(); R('#e43b44', q[0] - 3, q[1] - 3, 6, 6); });
      cx.beginPath(); cx.arc(160, 562, 44, 0, 6.3); cx.stroke(); [[84, 426], [236, 426], [84, 694], [236, 694]].forEach(function (q) { R('#e43b44', q[0] - 3, q[1] - 3, 6, 6); });
      [[84, 300], [236, 300]].forEach(function (q) { R('#f2a0a0', q[0] - 40, q[1] - 6, 8, 2); R('#f2a0a0', q[0] - 40, q[1] + 4, 8, 2); R('#f2a0a0', q[0] + 32, q[1] - 6, 8, 2); R('#f2a0a0', q[0] + 32, q[1] + 4, 8, 2); });
      cx.beginPath(); cx.moveTo(126, 80); cx.lineTo(108, -26); cx.moveTo(194, 80); cx.lineTo(212, -26); cx.stroke();
      cx.strokeStyle = '#e43b44'; cx.beginPath(); cx.arc(160, 137, 30, 0.25, 2.89); cx.stroke();
      bench(g); if (g.u4D && typeof u4OwnNet === 'function') u4OwnNet(g); }
    var rk = img('rink.png'); if (rk) cx.drawImage(rk, -EX, 0, W + 2 * EX, H); else {
    R('#dfe9f5', 8 - EX, 8, W - 16 + 2 * EX, (WH() > H ? 300 : H) - 16); R('#e43b44', 8 - EX, 80, W - 16 + 2 * EX, 3); if (WH() === H) R('#0099db', 8 - EX, 240, W - 16 + 2 * EX, 4); R('#bcd3ee', 102, 83, 116, 54); R('#e43b44', 102, 135, 116, 2); R('#e43b44', 102, 83, 2, 54); R('#e43b44', 216, 83, 2, 54);
    }
    if (!rk) {
    R(OUT, NET_L - 4, 44, NET_R - NET_L + 8, 38); R('#ffffff', NET_L, 48, NET_R - NET_L, 32);
    for (var i = NET_L + 8; i < NET_R; i += 10) R('#c0cbdc', i + nk, 48 - Math.abs(nk), 1, 32);
    for (var j = 56; j < 80; j += 8) R('#c0cbdc', NET_L, j, NET_R - NET_L, 1);
    R('#e43b44', NET_L - 4, 44, 4, 38); R('#e43b44', NET_R, 44, 4, 38); R('#e43b44', NET_L - 4, 44, NET_R - NET_L + 8, 4);
    }
    if (p.s === 'ready' && g.pause <= 0 && WH() > H) { if (inZone()) { cx.fillStyle = 'rgba(44,232,245,' + (0.45 + 0.25 * Math.sin(g.T * 6)).toFixed(2) + ')'; cx.fillRect(8 - EX, 396, W - 16 + 2 * EX, 13); } }
    if (p.s === 'ready' && g.pause <= 0 && s[1] >= 100) {
      var A = aim(), top = isTop() && inZone(), sp = top ? 0.006 : spreadA(), dy = s[1] - GOAL_Y - 2;
      var hot = g.heat * (1 - 0.85 * Math.min(1, g.breath)), jit = hot > 0.2 ? (Math.random() - 0.5) * hot * 0.05 : 0;
      var x1 = s[0] + Math.tan(A.a - sp + jit) * dy, x2 = s[0] + Math.tan(A.a + sp + jit) * dy, xc = s[0] + Math.tan(A.a) * dy;
      var col = M.blind ? '200,205,215' : top ? '44,232,245' : g.heat >= 0.66 ? '228,59,68' : g.heat >= 0.33 ? '254,174,52' : '99,199,77', al = PR ? 1 : 0.35;
      cx.fillStyle = 'rgba(' + col + ',' + ((top ? 0.55 : 0.28) * al) + ')'; cx.beginPath(); cx.moveTo(s[0] - 2, s[1]); cx.lineTo(x1, GOAL_Y + 2); cx.lineTo(x2, GOAL_Y + 2); cx.lineTo(s[0] + 2, s[1]); cx.closePath(); cx.fill();
      cx.strokeStyle = 'rgba(' + col + ',' + (0.95 * al) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(s[0], s[1]); cx.lineTo(x1, GOAL_Y + 2); cx.moveTo(s[0], s[1]); cx.lineTo(x2, GOAL_Y + 2); cx.stroke();
      if (PR && !M.blind) { var lb = laneBlocked(s, A.a, top, laneFs(A)); if (lb) { cx.strokeStyle = OUT; cx.lineWidth = 7; cx.beginPath(); cx.moveTo(s[0], s[1]); cx.lineTo(lb[0], lb[1]); cx.stroke(); cx.strokeStyle = '#e43b44'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(s[0], s[1]); cx.lineTo(lb[0], lb[1]); cx.stroke(); R(OUT, lb[0] - 12, lb[1] - 5, 24, 10); R(OUT, lb[0] - 5, lb[1] - 12, 10, 24); R('#e43b44', lb[0] - 11, lb[1] - 4, 22, 8); R('#e43b44', lb[0] - 4, lb[1] - 11, 8, 22); } }
      if (PR) { var blocked = (!g.empty && Math.abs(xc - (g.gx + GW / 2)) < saveHalf(top, s[1], false)) || xc < NET_L + 2 || xc > NET_R - 2; var mxc = Math.max(NET_L - 12, Math.min(NET_R + 12, xc)), myc = GOAL_Y - 14; if (blocked) { cx.strokeStyle = OUT; cx.lineWidth = 9; cx.beginPath(); cx.moveTo(mxc - 10, myc - 10); cx.lineTo(mxc + 10, myc + 10); cx.moveTo(mxc + 10, myc - 10); cx.lineTo(mxc - 10, myc + 10); cx.stroke(); cx.strokeStyle = '#e43b44'; cx.lineWidth = 5; cx.stroke(); } else { cx.fillStyle = OUT; cx.beginPath(); cx.arc(mxc, myc, 12, 0, 6.3); cx.fill(); cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(mxc, myc, 9, 0, 6.3); cx.fill(); cx.fillStyle = top ? '#2ce8f5' : '#63c74d'; cx.beginPath(); cx.arc(mxc, myc, 4, 0, 6.3); cx.fill(); }
        if (g.breath > 0.03) { cx.strokeStyle = top ? '#2ce8f5' : '#ffffff'; cx.lineWidth = top ? 5 : 3; cx.beginPath(); cx.arc(s[0], s[1], 28 - 21 * Math.min(1, g.breath), 0, 6.3); cx.stroke(); } }
      // поправка из разбора: где вратарь окажется к моменту броска
      if (g.ghost && g.playSeg === 2) { var fx = g.gx + g.gdir * (g.gspeed || 0) * (dy / FLY); if (fx < NET_L) fx = NET_L + (NET_L - fx); if (fx > NET_R - GW) fx = (NET_R - GW) - (fx - (NET_R - GW)); cx.strokeStyle = 'rgba(44,232,245,.9)'; cx.lineWidth = 2; cx.strokeRect(Math.round(fx), 66, GW, 30); cx.fillStyle = '#0b7c8a'; cx.fillText('БУДЕТ ТУТ', Math.round(fx) + GW / 2, 122); }
    }
    var gh = g.gheat, gj = gh > 0.3 ? Math.round((Math.random() - 0.5) * gh * 5) : 0, gxx = g.gx + gj;
    var gout = p.s === 'ready' ? Math.round(outK(s[1]) * 10) : 0; var glx = 0, gly = 0; if (g.glg && g.glg.t > 0) { var glk = Math.sin(Math.min(1, (0.45 - g.glg.t) / 0.16) * Math.PI / 2) * (g.glg.t < 0.12 ? g.glg.t / 0.12 : 1); glx = Math.round(g.glg.d * 9 * glk); gly = g.glg.ok ? 0 : Math.round(4 * glk); } else if (g.gmv > 0) { gly = Math.floor(g.T * 9) % 2; glx = Math.floor(g.T * 9) % 2 ? 1 : -1; } else if ((g.T + 0.4) % 1.5 < 0.3) gly = 1; cx.save(); cx.translate(glx, (g.empty ? -600 : gout) + gly); if (g.gkDn > 0.02) { cx.translate(gxx + GW / 2, 102); cx.scale(1 + 0.14 * g.gkDn, 1 - 0.42 * g.gkDn); cx.translate(-(gxx + GW / 2), -102); } /* вратарь упал на ложный замах */
    var gi = img(gh >= 0.66 ? 'goalie_hot.png' : gh >= 0.33 ? 'goalie_warm.png' : 'goalie_cool.png');
    if (gi) { cx.drawImage(gi, Math.round(gxx - 9), 51, 62, 52);
    R(OUT, g.gx + 5, 106, GW - 10, 6); R(gh >= 0.66 ? '#e43b44' : gh >= 0.33 ? '#feae34' : '#63c74d', g.gx + 6, 107, Math.max(2, (GW - 12) * Math.max(0.08, gh)), 4);
    } else {
    var gc = gh >= 0.66 ? '#9e2835' : gh >= 0.33 ? '#b86f50' : '#3b55b8';
    // клюшка и блин (слева), ловушка (справа), щитки, маска с решёткой
    R(OUT, gxx - 4, 80, 4, 22); R('#b86f50', gxx - 3, 81, 2, 20); R(OUT, gxx - 4, 98, 20, 5); R('#b86f50', gxx - 3, 99, 18, 3);
    R(OUT, gxx - 1, 66, GW + 2, 30); R(gc, gxx, 67, GW, 14); R('#ffffff', gxx, 81, GW, 14); R('#feae34', gxx, 79, GW, 2); R(OUT, gxx + 21, 81, 2, 14); R('#c0cbdc', gxx + 2, 92, 17, 2); R('#c0cbdc', gxx + 25, 92, 17, 2);
    R(OUT, gxx - 8, 70, 10, 15); R('#feae34', gxx - 7, 71, 8, 13); R('#b86f50', gxx - 7, 71, 8, 2);
    R(OUT, gxx + GW - 2, 68, 11, 12); R('#c0cbdc', gxx + GW - 1, 69, 9, 10); R(OUT, gxx + GW + 2, 71, 4, 5); R('#8b9bb4', gxx + GW + 3, 72, 2, 3);
    R(OUT, gxx + 13, 53, 18, 16); R(gh >= 0.66 ? '#f6757a' : gh >= 0.33 ? '#feae34' : '#f4f4f4', gxx + 14, 54, 16, 14); R(gc, gxx + 14, 54, 16, 3);
    R(OUT, gxx + 16, 59, 12, 7); R('#8b9bb4', gxx + 17, 60, 10, 5); R(OUT, gxx + 17, 62, 10, 1); R(OUT, gxx + 20, 60, 1, 5); R(OUT, gxx + 23, 60, 1, 5);
    R(OUT, g.gx + 5, 106, GW - 10, 6); R(gh >= 0.66 ? '#e43b44' : gh >= 0.33 ? '#feae34' : '#63c74d', g.gx + 6, 107, Math.max(2, (GW - 12) * Math.max(0.08, gh)), 4);
    }
    cx.restore();
    g.defs.forEach(function (d) { skater(img('defender.png') || spr.def, d.x, d.y - 12, d.ph || 0, !(d.hold > 0), d.y * 0.013); });
    if (g.ch) { skater(img(M.id === 2 || g.shadow ? 'chaser.png' : 'defender.png') || spr.ch, g.ch.x - 25, g.ch.y - 27, (g.an && g.an.ch.ph) || 0, !!(g.an && g.an.ch.on)); if (g.shadow) { R(OUT, g.ch.x - 4, g.ch.y - 44, 9, 15); R('#e43b44', g.ch.x - 2, g.ch.y - 42, 5, 8); R('#e43b44', g.ch.x - 2, g.ch.y - 32, 5, 3); } }
    if (p.s === 'fly') { g.trail.forEach(function (q, k) { R(p.top ? '#2ce8f5' : '#8b9bb4', q[0] - 2, q[1], 4, 4 + k); }); puckAt(p.x, p.y); }
    g.parts.forEach(function (q) { R(q.c, q.x, q.y, 3, 3); });
    if (!g.so && !(g.night && g.night.solo) && !g.la) { cx.globalAlpha = 0.8; skater(img('mate.png') || spr.me, g.mate.x - 25, g.mate.y - 27, (g.an && g.an.mate.ph) || 0, !!(g.an && g.an.mate.on), 0.6); cx.globalAlpha = 1; if (M.id <= 12 && !(g.play && g.puck.s === 'ready')) { cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; var mtn = tr('ШТАНГА'), mtw = cx.measureText(mtn).width + 8; cx.globalAlpha = 0.85; R(OUT, g.mate.x - mtw / 2, g.mate.y + 28, mtw, 12); cx.globalAlpha = 1; cx.fillStyle = '#2ce8f5'; cx.fillText(mtn, g.mate.x, g.mate.y + 30); cx.textAlign = 'left'; }
      if (M.mateHead) { R(OUT, g.mate.x - 18, g.mate.y - 38, 36, 6); R(g.mheat >= 0.66 ? '#e43b44' : g.mheat >= 0.33 ? '#feae34' : '#63c74d', g.mate.x - 17, g.mate.y - 37, Math.max(2, 34 * Math.max(0.08, g.mheat)), 4); } }
    if (p.s === 'in' && (g.faceoff || (p.go && M.id > 3 && WH() > H)) && !g.so && p.t >= 0.45 && !alone()) { var pb = passBlocked(); cx.setLineDash([5, 5]); cx.strokeStyle = pb ? 'rgba(228,59,68,.9)' : 'rgba(99,199,77,.9)'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(mateStick()[0], mateStick()[1]); cx.lineTo(s[0], s[1]); cx.stroke(); cx.setLineDash([]); }
    if (p.s === 'in' && p.t < 0.45 && !g.so) { var pk = Math.max(0, Math.min(1, 1 - p.t / 0.45)), mt3 = mateStick(), mx = mt3[0], my = mt3[1], qx = mx + (s[0] - mx) * pk, qy = my + (s[1] - my) * pk, nw = WH() > H && netCut(mx, my, s[0], s[1]) ? [(s[0] + mx < 320 ? NET_L - 12 : NET_R + 12), GOAL_Y - 12] : null;
      if (nw) { if (pk < 0.5) { qx = mx + (nw[0] - mx) * pk * 2; qy = my + (nw[1] - my) * pk * 2; } else { qx = nw[0] + (s[0] - nw[0]) * (pk * 2 - 1); qy = nw[1] + (s[1] - nw[1]) * (pk * 2 - 1); } }
      cx.strokeStyle = 'rgba(58,68,102,.45)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(mx, my); if (nw && pk >= 0.5) cx.lineTo(nw[0], nw[1]); cx.lineTo(qx, qy); cx.stroke(); puckAt(qx, qy); }
    if (g.play || g.reb) playDraw(g);
    var cj = 0, cs = 1, crot = 0, cox = 0; if (g.cele && g.celA > 0 && typeof poseFig === 'function') { var ck2 = g.celK, ca = (g.celD || 1.5) - g.celA, cdr = g.celDir || 1, co = { legs: 'stand', arms: 'up', smile: 1 }, cz2 = 1.9, ffy = g.py + 27 - jy; cs = 2;
      if (ck2 === 'knee') { if (ca < 0.3) co = { legs: figStride(ca, 12), arms: 'stick', rot: 0.1 * cdr, flip: cdr < 0 }; else if (ca < 1.35) { co = { legs: 'knee', arms: 'pump', pump: Math.floor(ca * 7) % 2, rot: -0.14 * cdr, flip: cdr < 0, smile: 1 }; iceSpray(cx, g.px - cdr * 18, ffy - 6, -cdr, ca * 2.2, 12, 3); cx.fillStyle = 'rgba(143,184,216,.7)'; cx.fillRect(Math.round(cdr > 0 ? g.px - 74 : g.px + 14), Math.round(ffy - 2), 60, 2); }
        else cj = Math.round(Math.abs(Math.sin((ca - 1.35) * 9)) * 6); }
      else if (ck2 === 'ear') { if (ca < 1.45) { co = { legs: 'glide', arms: 'ear', by: Math.floor(ca * 3) % 2, rot: 0.08 * cdr, flip: cdr > 0 }; cx.lineWidth = 3; for (var ke = 0; ke < 3; ke++) { var er = 12 + ((ca * 30 + ke * 12) % 36); cx.strokeStyle = 'rgba(254,231,97,' + (0.9 - er / 54).toFixed(2) + ')'; cx.beginPath(); if (cdr > 0) cx.arc(g.px - 20, ffy - 62, er, Math.PI - 0.8, Math.PI + 0.8); else cx.arc(g.px + 20, ffy - 62, er, -0.8, 0.8); cx.stroke(); } }
        else co = { legs: figStride(ca, 8), arms: 'pump', pump: Math.floor(ca * 6) % 2, smile: 1, flip: cdr > 0 }; }
      else if (ck2 === 'point') { ca = celUp(g, ca); var pfl = g.mate.x < g.px, pdx = g.mate.x - g.px, pdy = (g.mate.y - 20) - (ffy - 40), pdl = Math.hypot(pdx, pdy) || 1; if (ca < CELSH) { co = { legs: 'glide', arms: 'aim', aim: [Math.abs(pdx), pdy], smile: 1, flip: pfl }; cx.strokeStyle = '#fee761'; cx.lineWidth = 3; cx.setLineDash([8, 6]); cx.lineDashOffset = -ca * 60; cx.beginPath(); cx.moveTo(g.px + pdx / pdl * 34, ffy - 40 + pdy / pdl * 34); cx.lineTo(g.mate.x + 4, g.mate.y - 24); cx.stroke(); cx.setLineDash([]); cx.lineDashOffset = 0; }
        else { cj = Math.round(Math.abs(Math.sin((ca - CELSH) * 8)) * 12); co = { legs: cj > 4 ? 'tuck' : 'stand', arms: 'up', smile: 1, flip: pfl }; }
        var pb2 = Math.round(Math.abs(Math.sin(ca * 8)) * 8); R(OUT, g.mate.x - 8, g.mate.y - 58 - pb2, 22, 22); R('#fee761', g.mate.x - 6, g.mate.y - 56 - pb2, 18, 18); }
      else { // прыжок на борт: разгон к ближнему борту, прыжок на него, удар в стекло, обратно
        var jl = g.px < 160, jbx = jl ? 22 - EX : W - 22 + EX, jk = ca < 0.5 ? ca / 0.5 : ca < 1.5 ? 1 : Math.max(0, 1 - (ca - 1.5) / 0.4); jk = jk * jk * (3 - 2 * jk); cox = (jbx - g.px) * jk;
        if (ca < 0.5) co = { legs: figStride(ca, 13), arms: 'stick', rot: jl ? -0.1 : 0.1, flip: jl }; else if (ca < 1.5) { cj = 26 + Math.round(Math.abs(Math.sin((ca - 0.5) * 9.4)) * 8); co = { legs: 'tuck', arms: 'up', smile: 1, flip: jl, rot: jl ? -0.12 : 0.12 }; cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 3; for (var jb2 = 0; jb2 < 3; jb2++) { var jr = 14 + ((ca * 50 + jb2 * 14) % 40); cx.beginPath(); if (jl) cx.arc(jbx - 16, ffy - 60, jr, -0.9, 0.9); else cx.arc(jbx + 16, ffy - 60, jr, Math.PI - 0.9, Math.PI + 0.9); cx.stroke(); } }
        else co = { legs: figStride(ca, 10), arms: 'up', smile: 1, flip: !jl }; }
      cx.fillStyle = 'rgba(58,68,102,.28)'; cx.fillRect(Math.round(g.px + cox - 20), Math.round(ffy - 2), 40, 5);
      co.z = cz2; poseFig(cx, g.px + cox, ffy - 15 * cz2 - cj, co); }
    if (cs > 1) { }
    else if (g.la && typeof laDraw === 'function') laDraw(g);
    else if (g.dkI && typeof dkIceDraw === 'function') dkIceDraw(g, jy);
    else { var him = img(S.role === 'D' ? 'hero_d.png' : 'hero_f.png') || spr.me, ha = g.an ? g.an.me : {};
      if (g.swing > 0) { var swk = 1 - g.swing / 0.26, swa = swk < 0.35 ? -0.16 * (swk / 0.35) : -0.16 + 0.3 * ((swk - 0.35) / 0.65); cx.save(); cx.translate(Math.round(g.px), Math.round(g.py + 20 - jy - cj)); cx.rotate(swa); cx.drawImage(swk >= 0.35 && him.sh ? him.sh : him, -25, -47 - Math.round(4 * Math.sin(swk * Math.PI)), 51, 54); cx.restore(); }
      else skater(him, g.px - 25, g.py - 27 - jy - cj, ha.ph || 0, !!ha.on); }
    if (!M.blind && !g.so) { var hh = g.heat, hc = hh >= 0.66 ? '#e43b44' : hh >= 0.33 ? '#feae34' : '#63c74d', hx0 = g.px - 22, hy0 = g.py - 50 - jy, pulse = hh >= 0.66 && Math.floor(g.T * 6) % 2;
      R(OUT, hx0 - 2, hy0 - 2, 48, 10); R('#262b44', hx0, hy0, 44, 6); R(pulse ? '#ffffff' : hc, hx0, hy0, Math.max(3, Math.round(44 * hh)), 6); R(OUT, hx0 + 14, hy0, 1, 6); R(OUT, hx0 + 29, hy0, 1, 6);
      if (hh >= 0.66) { var fl = Math.floor(g.T * 8) % 3; R('#feae34', g.px - 6, g.py - 34 - jy - fl, 4, 6 + fl); R('#e43b44', g.px - 1, g.py - 37 - jy - (2 - fl), 5, 9); R('#fee761', g.px + 5, g.py - 33 - jy - fl, 3, 5 + fl); }
      if (hh >= 0.33) { cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; var hly = hy0 - 13; if (g.mate && !g.so && Math.abs(g.px - g.mate.x) < 96 && hly > g.mate.y + 16 && hly < g.mate.y + 52) hly = -99; cx.fillStyle = OUT; cx.fillText(tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), g.px + 1, hly + 1); cx.fillStyle = hc; cx.fillText(tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), g.px, hly); cx.textAlign = 'left'; } }
    if (g.grace > 0) { cx.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.5 * (g.grace / 1.25)).toFixed(2) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(g.px, g.py, 31, 0, 6.3); cx.stroke(); }
    if (g.recv > 0) { cx.strokeStyle = 'rgba(254,231,97,' + (g.recv / 0.35).toFixed(2) + ')'; cx.lineWidth = 3; cx.beginPath(); cx.arc(s[0], s[1], 8 + (0.35 - g.recv) * 60, 0, 6.3); cx.stroke(); }
    if (p.s === 'ready') { if (!g.dkI) puckAt(s[0], s[1]);
      R(OUT, g.px - 22, g.py - 41 - jy, 44, 5); R(g.clock < 2.5 ? '#e43b44' : '#c0cbdc', g.px - 21, g.py - 40 - jy, Math.max(0, Math.min(42, 42 * g.clock / CLOCK)), 3); }
    if (cam) cx.translate(0, cam);
    if (zmK) { cx.translate(zmX, zmY); cx.scale(1 / zmS, 1 / zmS); cx.translate(-zmX, -zmY); }
    // нижняя полоса с подсказками только в первом матче; дальше это место для катания
    if (g.strip) {
    cx.fillStyle = S.lefty ? 'rgba(254,174,52,.14)' : 'rgba(0,153,219,.12)'; cx.fillRect(8, ZONE, W / 2 - 9, H - ZONE - 8); cx.fillStyle = S.lefty ? 'rgba(0,153,219,.12)' : 'rgba(254,174,52,.14)'; cx.fillRect(W / 2 + 1, ZONE, W / 2 - 9, H - ZONE - 8); var mvx = S.lefty ? 236 : 84, amx = S.lefty ? 84 : 236;
    cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = '#5a6988';
    if (!PL) { cx.fillText(hands('ЛЕВЫЙ ПАЛЕЦ'), mvx, 414); cx.fillText(tr('ВЕДЁТ'), mvx, 428); }
    if (!PR) { cx.fillText(hands('ПРАВЫЙ ПАЛЕЦ'), amx, 414); cx.fillText(tr('ДЕРЖИ И ВЕДИ'), amx, 428); }
    }
    // пальцы
    if (PL) { cx.strokeStyle = 'rgba(0,153,219,.8)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(PL.ox, PL.oy, 22, 0, 6.3); cx.stroke(); var lx = PL.x - PL.ox, ly = PL.y - PL.oy, ll = Math.hypot(lx, ly) || 1, lk = Math.min(1, 22 / ll); cx.fillStyle = 'rgba(0,153,219,.8)'; cx.beginPath(); cx.arc(PL.ox + lx * lk, PL.oy + ly * lk, 8, 0, 6.3); cx.fill(); }
    if (PR && PR.id !== -1) { var rxx = Math.max(-60, Math.min(60, PR.x - PR.ox)); cx.strokeStyle = 'rgba(254,174,52,.55)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(PR.ox - 60, PR.oy); cx.lineTo(PR.ox + 60, PR.oy); cx.stroke(); cx.beginPath(); cx.moveTo(PR.ox, PR.oy - 7); cx.lineTo(PR.ox, PR.oy + 7); cx.stroke(); cx.fillStyle = 'rgba(254,174,52,.95)'; cx.beginPath(); cx.arc(PR.ox + rxx, PR.oy, 9, 0, 6.3); cx.fill(); }
    cx.setTransform(1, 0, 0, 1, EX, 0);
    // плашка состояния наверху убрана: кнопка «Характер» одна, справа внизу
    if (typeof chrStrip !== 'function' && M.id >= 2 && S.values.length && !g.core && g.pause <= 0 && !M.noHints) { var hv = S.values[Math.floor(g.T / 3.5) % S.values.length]; cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; var hy = g.strip ? 372 : 444; R('rgba(24,20,37,.82)', 8 - EX, hy, W - 16 + 2 * EX, 18); cx.fillStyle = '#2ce8f5'; cx.fillText('ЗАРЯД: ' + shortOf(hv), W / 2, hy + 5, W - 24); }
    if (g.flow > 0) { cx.strokeStyle = 'rgba(44,232,245,' + (0.6 + 0.3 * Math.sin(g.T * 10)).toFixed(2) + ')'; cx.lineWidth = 6; cx.strokeRect(3 - EX, 3, W - 6 + 2 * EX, H - 6); }
    if (g.heat >= 0.66 && !M.blind && g.pause <= 0) { cx.strokeStyle = 'rgba(228,59,68,' + (0.45 + 0.3 * Math.sin(g.T * 7)).toFixed(2) + ')'; cx.lineWidth = 8; cx.strokeRect(4 - EX, 4, W - 8 + 2 * EX, H - 8); }
    if (g.noise > 0) { var na = 0.16 + 0.12 * Math.sin(g.T * 14); for (var nq = 0; nq < 5; nq++) { cx.fillStyle = 'rgba(228,59,68,' + (na * (1 - nq / 5)).toFixed(2) + ')'; cx.fillRect(-EX, nq * 16, W + 2 * EX, 16); } cx.fillStyle = 'rgba(228,59,68,' + na.toFixed(2) + ')'; cx.fillRect(-EX, 0, 12, H); cx.fillRect(W + EX - 12, 0, 12, H);
      if (u3Is('hint', 'chant')) { var ncs = nickChant(), nn = ncs.length, nph = (((g.nzT || 0) / 0.45) % nn + nn) % nn, nsy = Math.min(nn - 1, Math.floor(nph)), nk = nph - nsy, nyy = U3HY - 8 + nk * 16, nxx = W / 2 + (nsy - (nn - 1) / 2) * (nn > 2 ? 84 : 92), nst = tr(ncs[nsy] + (nsy < nn - 1 ? '-' : '!')); /* O2, O5: скандирование стоит в строке подсказки и идёт по слогам прозвища героя */
        cx.font = (nn > 2 ? 16 : 20) + 'px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.globalAlpha = Math.max(0, 1 - nk) * 0.85; cx.fillStyle = OUT; cx.fillText(nst, nxx + 2, nyy + 2); cx.fillStyle = '#e43b44'; cx.fillText(nst, nxx, nyy); cx.globalAlpha = 1; cx.textAlign = 'left'; } }
    if (g.hush > 0) { var hk = 1 - g.hush / 0.7; cx.strokeStyle = 'rgba(44,232,245,' + (1 - hk).toFixed(2) + ')'; cx.lineWidth = 5; cx.beginPath(); cx.arc(g.px, g.py - (g.cam || 0), 20 + hk * 300, 0, 6.3); cx.stroke(); }
    if (g.nudge > 0 && g.core && g.pause <= 0) { cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; var ndt = tr('ГОЛОВА КИПИТ: ТАП-ТАП'), ndw = cx.measureText(ndt).width + 14; R(OUT, W / 2 - ndw / 2 - 2, 70, ndw + 4, 20); R(Math.floor(g.T * 4) % 2 ? '#2ce8f5' : '#ffffff', W / 2 - ndw / 2, 72, ndw, 16); cx.fillStyle = '#181425'; cx.fillText(ndt, W / 2, 76); }
    if (g.wipe > 0) { cx.fillStyle = 'rgba(223,233,245,' + Math.min(1, g.wipe / 0.3).toFixed(2) + ')'; cx.fillRect(-EX, 0, W + 2 * EX, H); }
    if (M.id >= 2 && S.values.length > 0 && !g.fight && !g.so) { var cbx = CB.x(), cbOn = coreBtnOn() && !M.blind, cbp = Math.floor(g.T * 4) % 2; if (cbOn) tipOnce('coreBtn'); cx.globalAlpha = cbOn ? 1 : 0.6; R(OUT, cbx - 3, CB.y - 3, CB.w + 6, CB.h + 6); R(cbOn ? (cbp ? '#2ce8f5' : '#ffffff') : g.core ? '#1b6f7a' : '#3a4466', cbx, CB.y, CB.w, CB.h); cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = cbOn ? OUT : g.core ? '#dfe9f5' : '#8b9bb4'; cx.fillText(tr('ХАРАКТЕР'), cbx + CB.w / 2, CB.y + 10); cx.fillText(tr(cbOn ? 'ЖМИ' : g.core ? 'ГОТОВ' : 'НЕ ГОТОВ'), cbx + CB.w / 2, CB.y + 26); cx.globalAlpha = 1; cx.textAlign = 'left'; }
    if (backOn()) { var bbx = PB.x(), bbk = Math.max(0, g.play.pass.t / g.play.pass.t0); R(OUT, bbx - 3, PB.y - 3, PB.w + 6, PB.h + 6); R('#fee761', bbx, PB.y, PB.w, PB.h); R('#ffffff', bbx, PB.y, PB.w, 4); R('#e43b44', bbx, PB.y + PB.h - 5, Math.round(PB.w * bbk), 5); cx.font = '10px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = OUT; cx.fillText(tr('ОБРАТНО'), bbx + PB.w / 2, PB.y + 19); cx.textAlign = 'left'; }
    if (passOn()) { var pbx = PB.x(), pbp = Math.floor(g.T * 5) % 2; R(OUT, pbx - 3, PB.y - 3, PB.w + 6, PB.h + 6); R(passNet() ? '#8b9bb4' : pbp ? '#2ce8f5' : '#9ff4fa', pbx, PB.y, PB.w, PB.h); R('#ffffff', pbx, PB.y, PB.w, 4); cx.font = '14px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = OUT; cx.fillText(tr('ПАС'), pbx + PB.w / 2, PB.y + 18); cx.textAlign = 'left'; }
    barkDraw(g);
    if (g.dedT > 0 && !g.fight && !(g.bark && g.bark.t > 0 && g.bark.who === 'ДЕД')) { var dw = String(S.reset && S.reset.w ? S.reset.w : 'Здесь').toUpperCase(), dtx = tr('ДЕД') + ': «' + dw + '!»'; cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; var dww = cx.measureText(dtx).width + 16; R(OUT, W / 2 - dww / 2 - 2, 60, dww + 4, 22); R('#fee761', W / 2 - dww / 2, 62, dww, 18); cx.fillStyle = OUT; cx.fillText(dtx, W / 2, 68); cx.textAlign = 'left'; }
    if (g.so) { var vg = cx.createRadialGradient(W / 2, 200, 70, W / 2, 230, 330); vg.addColorStop(0, 'rgba(14,12,24,0)'); vg.addColorStop(1, 'rgba(14,12,24,.82)'); cx.fillStyle = vg; cx.fillRect(-EX, 0, W + 2 * EX, H); var hb = 0.5 + 0.5 * Math.sin(g.T * 5.2); cx.strokeStyle = 'rgba(228,59,68,' + (0.15 + 0.3 * hb).toFixed(2) + ')'; cx.lineWidth = 6; cx.strokeRect(3 - EX, 3, W - 6 + 2 * EX, H - 6); }
    if (g.fight) fightDraw(); if (g.la && typeof laOver === 'function') laOver(g); if (typeof r12Over === 'function') r12Over(g);
    if (g.flash > 0) { cx.fillStyle = 'rgba(255,255,255,' + (g.flash * (g.night ? 0.4 : 1.4)).toFixed(2) + ')'; /* круг 11: во дворе ночью вспышка втрое слабее */ cx.fillRect(-EX, 0, W + 2 * EX, H); }
    cx.textAlign = 'center';
    if (g.msgT > 0 && g.pause <= 0) { cx.font = '14px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(g.msg, W / 2 + 2, 152); cx.fillStyle = g.msgC; cx.fillText(g.msg, W / 2, 150);
      if (g.sub) { cx.font = '8px "Press Start 2P", monospace'; var sw = Math.min(W - 8, cx.measureText(g.sub).width + 14); R('#181425', W / 2 - sw / 2, 172, sw, 18); cx.fillStyle = '#ffffff'; cx.fillText(g.sub, W / 2, 177, W - 16); } }
    uiCutTop(g); if (g.pause > 0 && g.pauseText) uiCard(g);
    cx.textAlign = 'left';
    var left = Math.max(0, Math.ceil(g.segLen - g.t)), tm = '0:' + ('0' + left).slice(-2);
    if (els.time.textContent !== tm) els.time.textContent = tm;
    var bYou = typeof soloOn === 'function' && soloOn() ? g.tops : g.you; if (els.you.textContent !== String(bYou)) els.you.textContent = bYou;
    if (els.riv.textContent !== String(g.riv)) els.riv.textContent = g.riv;
    els.pf.style.width = Math.min(100, g.press * 100) + '%';
    els.fill.style.width = Math.min(100, g.t / g.segLen * 100) + '%';
  }
  function wrap(text, x, y, maxW, lh) { var line = ''; text.split(' ').forEach(function (w) { var tl = line ? line + ' ' + w : w; if (cx.measureText(tl).width > maxW && line) { cx.fillText(line, x, y); y += lh; line = w; } else line = tl; }); if (line) cx.fillText(line, x, y); }
  function loop(now) {
    if (view !== 'play' || !G) return;
    var dt = Math.max(0.001, Math.min(0.05, (now - prev) / 1000)); prev = now;
    if (G.pause > 0 && G.afterPause && G.pause - dt <= 0) { var f = G.afterPause; G.afterPause = null; G.pause = 0; G.pauseText = null; f(); }
    else if (G.stop > 0) G.stop -= dt; else update(dt);
    if (view === 'play' && G) { draw(); raf = requestAnimationFrame(loop); }
  }
  function finish() {
    var g = G, m = M; cancelAnimationFrame(raf); breathSound(false);
    var r = { goalsEnd: g.goalsEnd || 0, firstShotBreath: !!g.firstShotBreath, lossesEnd: g.lossesEnd || 0, flows: g.flows, oneGoals: g.oneGoals, mateHot: g.mateHot, losses: g.losses, trig: g.trig, hotShots: g.hotShots, firstAll: [0, 1, 2].every(function (i) { return g.segFirst[i] === true; }), you: g.you, riv: g.riv, shots: g.shots, goals: g.goals, breathShots: g.breathShots, breathGoals: g.breathGoals, narrow: g.narrow, tops: g.tops, hot: Math.round(g.hot), coreHot: g.coreHot, firstAfterBreath: g.firstAfterBreath,
      cooledAll: g.rivGoals.every(function (x) { return x.cooled; }), rivGoals: g.rivGoals.length, fought: !!g.fought, provHeld: !!g.provHeld, taskDone: !!(g.ls && g.ls.done), soYou: g.so ? g.so.you : null, soRiv: g.so ? g.so.riv : null };
    var s1 = r.cooledAll, s2 = r.shots > 0 && r.narrow / r.shots >= 0.5, s3 = !!m.s3(r) && !(g.fought && (m.noFightStar || (typeof lsOf === 'function' && lsOf(m) === 'provok'))), n = (s1 ? 1 : 0) + (s2 ? 1 : 0) + (s3 ? 1 : 0);
    if (SIM) { SIM.result = { you: r.you, riv: r.riv, stars: n, hot: r.hot, shots: r.shots, narrow: r.narrow, goals: r.goals, how: g.endHow }; G = null; return; }
    if (g.daily && typeof dailyEnd === 'function') return dailyEnd(g, m, r, n);
    var mk0 = modeOf(), lv0 = modeLv(); if (mk0 === 'easy') n = Math.min(n, 2); if (mk0 === 'hard' && r.you > r.riv) { S.s4 = S.s4 || {}; S.s4[m.id] = 1; if (lv0 >= 2) S.rep = Math.min(3, (S.rep || 0) + 1); } S.modeWas = mk0; S.modeLvWas = lv0; if (mk0) S.mode = null;
    S.st3 = S.st3 || {}; var o3 = S.st3[m.id] || [0, 0, 0]; S.st3[m.id] = [o3[0] || (s1 ? 1 : 0), o3[1] || (s2 ? 1 : 0), o3[2] || (s3 ? 1 : 0)];
    var se = null, serOpen = false;
    if (m.series) { S.ser = S.ser || {}; se = S.ser[m.id] || { w: (m.seriesStart || [0, 0])[0], l: (m.seriesStart || [0, 0])[1], g: 0 }; se.g = (se.g || 0) + 1; if (r.you > r.riv) se.w++; else se.l++; se.over = se.w >= m.series || se.l >= m.series; S.ser[m.id] = se; serOpen = !se.over; log(m.id, 'series', { w: se.w, l: se.l, over: se.over }); }
    var first = !S.done[m.id] && !serOpen; if (!serOpen) S.done[m.id] = true; S.stars[m.id] = Math.max(S.stars[m.id] || 0, n); S.core = g.core; if (first) { S.res = S.res || {}; S.res[m.id] = (se ? se.w >= m.series : r.you > r.riv) ? 1 : 0; if (g.hN) { S.hab = S.hab || {}; S.hab[m.id] = [+(g.hSide / g.hN).toFixed(2), +(g.hB / g.hN).toFixed(2), Math.round(g.hY / g.hN)]; } } if (m.record) S.rec = Math.max(S.rec || 0, r.tops); if (first && m.id >= 4) worldAfter(m, r, n, g); S.lp = { id: m.id, win: (se ? se.w >= m.series : r.you > r.riv) ? 1 : 0 }; S.lrow = r.you > r.riv ? 0 : (S.lrow || 0) + 1; S.hotL = r.you < r.riv && r.hot >= 10 ? (S.hotL || 0) + 1 : 0; S.offer = null; var nxo = next(); if (nxo && !m.pool && !se) { if (r.you - r.riv >= 4 && m.id >= 2) S.offer = { id: nxo, k: 'hard', lv: S.modeWas === 'hard' ? (S.modeLvWas >= 2 ? 3 : 2) : 1, again: S.modeLvWas === 3 ? 1 : 0 }; else if (S.lrow >= 2) S.offer = { id: nxo, k: 'easy' }; }
    // первое звено «держится само»: объявленный уговор с Дедом до первого поражения или отказа
    if (!SIM && m.record && S.keep && nxo) S.mode = { id: nxo, k: 'hard', lv: 2 };
    if (!SIM && !m.record) { var wonK = r.you > r.riv; S.keepEnd = 0; var of3 = wonK && S.offer && S.offer.lv === 3 ? S.offer : null; if (S.keep) { S.offer = of3; if (!wonK) { S.keep = null; S.keepEnd = 1; } else if (nxo) S.mode = { id: nxo, k: 'hard', lv: 2 }; } else if (!of3 && wonK && S.modeWas === 'hard' && S.modeLvWas >= 2 && nxo && !m.pool && !se) S.offer = { id: nxo, k: 'hard', lv: 2, again: 1, keep: 1 }; }
    skAfter(g, r); if (typeof weekAfter === 'function') weekAfter(m, r); invWear(); invGive(); save(); log(m.id, 'end', { leftSec: Math.round(g.leftSec), falseTaps: g.falseTaps, you: r.you, riv: r.riv, stars: n, narrowShare: r.shots ? +(r.narrow / r.shots).toFixed(2) : 0, hotSec: r.hot, shots: r.shots, fShare: r.shots ? +((g.breathShots || 0) / r.shots).toFixed(2) : 0, hShare: r.shots ? +((g.hotShots || 0) / r.shots).toFixed(2) : 0 });
    BEST = g.best || null; BOX = { hl: g.hl || [], ev: g.ev || [], lost: r.you < r.riv }; var newNick = first ? aggAfter(g, r) : ''; if (M.id > 20) newNick = ''; /* O5: в путях 2 и 3 прозвище даёт сюжет, трибуны его не меняют */ save();
    if (S.sound && S.music !== false) sndPlay(r.you > r.riv ? 'music_win' : 'music_loss', false, 0.6);
    G = null; view = 'result';
    function star(on, text) { return '<div class="star' + (on ? ' on' : '') + '"><i>★</i><span>' + text + '</span></div>'; }
    var win = r.you > r.riv;
    screen('ИТОГ', '<span class="tag' + (win ? '' : ' tag--red') + '">МАТЧ ' + m.id + ' · ' + (m.record ? 'ТРЕНИРОВКА' : (win ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ') + g.endHow + (g.soFin ? ' ' + g.soFin[0] + ':' + g.soFin[1] : '')) + (se ? ' · СЕРИЯ ' + se.w + ':' + se.l : '') + '</span>' +
      (m.record ? '<div class="final">' + r.tops + '<small>ИДЕАЛЬНЫХ БРОСКОВ · РЕКОРД ' + (S.rec || r.tops) + '</small></div>' : '<div class="final">' + r.you + ' : ' + r.riv + '<small>' + (m.myTeam || TEAM).toUpperCase() + ' · ' + m.team.toUpperCase() + '</small></div>') +
      (!win && !m.record ? '<p class="line">' + lossWhy(g, r) + '</p>' : r.hot >= 20 && !m.record ? '<p class="line">Голова кипела ' + r.hot + ' с. Победа пришла вопреки этому, а не благодаря.</p>' : '') +
      (newNick ? '<p class="line">В раздевалке тебя теперь зовут: ' + newNick + '. Причина: ' + nickWhy(newNick) + '.</p>' : '') + extrasHtml() +
      '<section class="panel panel--hot"><h2 class="h2">ЗВЁЗДЫ ДАЮТ ЗА ГОЛОВУ, А НЕ ЗА СЧЁТ</h2>' +
      star(s1, r.rivGoals ? 'Остудил голову после каждой пропущенной' : 'Голова не перегревалась') +
      star(s2, 'Половина бросков с узкой линией') + star(s3, m.star3) + '</section>' +
      '<section class="panel"><div class="stats"><span>Бросков с узкой линией</span><b>' + r.narrow + ' / ' + r.shots + '</b><span>Голов с выдоха</span><b>' + r.breathGoals + ' / ' + r.goals + '</b><span>Идеальных бросков</span><b>' + r.tops + '</b><span>Секунд с горячей головой</span><b>' + r.hot + '</b></div></section>',
      (serOpen ? '<button class="btn" type="button" data-act="go" data-m="' + m.id + '">СЛЕДУЮЩАЯ ИГРА СЕРИИ ▶</button>' : '<button class="btn" type="button" data-act="after" data-m="' + m.id + '">ДАЛЬШЕ ▶</button>' + (m.once ? '<p class="note">Один шанс: этот матч переиграть нельзя. Он остаётся в истории сезона таким.</p>' : m.id === 40 && m.stepBack ? '<p class="note">Финал сыгран, и его итог остаётся в истории. Сыграть этот матч ещё раз можно из раздевалки.</p>' /* V4 */ : '<button class="btn btn--ghost" type="button" data-act="go" data-m="' + m.id + '">ПЕРЕИГРАТЬ</button>') + (typeof noteHint === 'function' ? noteHint(m) : '')) + skHint(m));
    extrasRun();
  }
  // V140: напоминание о непотраченных очках развития на итоге матча
  function skHint(m) { return !SIM && typeof skPts === 'function' && skPts() > 0 && !m.record && !(m.series && S.ser && S.ser[m.id] && !S.ser[m.id].over) ? '<p class="note" id="skhint">Очков развития накопилось: ' + skPts() + '. Потратить их можно в раздевалке, кнопка «НАВЫКИ».</p>' : ''; }
  function after(id) {
    pick = {};
    if (S.last && S.last.id === id && !S.last.seen) { S.last.seen = true; save(); if ((S.last.d || []).length) return world(id); }
    if (id === 1 && !S.life[1]) return life(1, home);
    if (id === 3 && !S.fix) return review(0, home);
    if (id === 4 && !S.life[4]) return life(4, home);
    if (id > 4 && MATCHES[id - 1].life && !S.life[id]) return life(id, function () { after(id); });
    if (MATCHES[id - 1].pathEnd === true && !S.path1) return pathEnd();
    home();
  }
  // левая половина льда: палец ведёт игрока, два быстрых тапа включают стержень. Правая: оттяжка, выдох, бросок
  function bind() {
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * (W + 2 * EX) - EX, (e.clientY - r.top) / r.height * H]; }
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!G) return; var q = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      if (G.pause > 0 && G.pauseHold) { if (G.pauseAge > 0.9) { G.pauseHold = false; G.pause = 0.12; } return; }
      if (ICE) { iceTap(q); return; }
      if (typeof r12Tap === 'function' && r12Tap(q)) return; if (G.la && typeof laTap === 'function') { laTap(q); return; }
      if (G.fight && (G.fight.ph !== 'prov' ? (fightTap(q), true) : fightTap(q))) return;
      if (coreBtnOn() && q[0] > CB.x() && q[0] < CB.x() + CB.w && q[1] > CB.y && q[1] < CB.y + CB.h) { useCore(); return; }
      var bk0 = backOn(); if (playTap(q)) { if (bk0 && (q[0] < W / 2) === !!S.lefty) PR = { id: e.pointerId, ox: q[0], oy: q[1], x: q[0], y: q[1], mv: 0, sp: 0, t0: performance.now() }; return; }
      if ((q[0] < W / 2) !== !!S.lefty) PL = { id: e.pointerId, ox: q[0], oy: q[1], x: q[0], y: q[1], sx: q[0], sy: q[1], t0: performance.now() };
      else PR = { id: e.pointerId, ox: q[0], oy: q[1], x: q[0], y: q[1], mv: 0, sp: 0, t0: performance.now() }; });
    cv.addEventListener('pointermove', function (e) { if (!G) return; var q = pos(e);
      if (PL && PL.id === e.pointerId) { PL.x = q[0]; PL.y = q[1]; }
      else if (PR && PR.id === e.pointerId) { PR.mv += Math.hypot(q[0] - PR.x, q[1] - PR.y); PR.x = q[0]; PR.y = q[1]; } });
    function up(e, cancel) { if (PL && PL.id === e.pointerId) { var now = performance.now(); if (!cancel && now - PL.t0 < 230 && Math.hypot(PL.x - PL.sx, PL.y - PL.sy) < 10) { if (now - lastL < 420) { lastL = 0; useWord(); } else lastL = now; } PL = null; } else if (PR && PR.id === e.pointerId) { if (G && !cancel) { var bx = PB.x(); if (G.play && !G.play.pass && !G.play.one && G.puck.s === 'ready' && G.recvAge < 0.5) { /* первые полсекунды выхода касание не считается */ } else if (passOn() && ((PR.x > bx - 6 && PR.x < bx + PB.w + 6 && PR.y > PB.y - 6 && PR.y < PB.y + PB.h + 6) || performance.now() - PR.t0 < 220)) playPass(); else shoot(performance.now() - PR.t0 < 220); } PR = null; } }
    cv.addEventListener('pointerup', function (e) { e.preventDefault(); up(e, false); });
    cv.addEventListener('pointercancel', function (e) { up(e, true); });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  /* ---------- мир между матчами: форма, доверие, раздевалка, репутация ---------- */
  // Меняется от решений и от того, как сыгран матч (только первое прохождение). Действует на матчи с пятого.
  function worldAfter(m, r, n, g) {
    if (S.rep == null) S.rep = 0; S.upAt = S.upAt || {};
    var d = [], win = r.you > r.riv;
    function ch(k, name, v, who, quote) { if (v > 0 && S.upAt[k] === m.id - 1) return; var o = S[k] || 0, nv = Math.max(0, Math.min(3, o + v)); if (nv !== o) { S[k] = nv; if (v > 0) S.upAt[k] = m.id; d.push(name + (v > 0 ? ' +1 · ' : ' −1 · ') + who + ': «' + quote + '»'); } }
    // доверие: тренер смотрит на голову и на его задание (третья звезда)
    if (r.hot >= 15) ch('trust', 'Доверие', -1, 'Дед', 'Ты кипел полматча. В концовке посидишь.');
    else if (r.hot < 3 && n === 3 && !g.fought) ch('trust', 'Доверие', 1, 'Дед', 'Голова холодная, задание выполнил. Концовка твоя.');
    // раздевалка: партнёры смотрят, играешь ли ты с ними
    var ran = g.icOwn || 0;
    if (ran >= 2) ch('room', 'Раздевалка', -1, 'Штанга', 'Ты убегал вперёд, а пас ловили чужие. Жди нас.');
    else if (ran === 0 && ((g.oneGoals || 0) >= 1 || (g.five || 0) >= 20)) ch('room', 'Раздевалка', 1, 'Штанга', (g.oneMine || 0) >= 1 ? ['Гол в касание с моего паса. Вот это связка.', 'Я отдал, а ты даже не думал: сразу в ворота. Так и играем.', 'С моего паса и в одно касание. Давай ещё так.'][m.id % 3] : (g.oneGoals || 0) >= 1 ? ['Отдал мне на пустой угол. Вот это связка.', 'Ты увидел меня раньше вратаря. Спасибо за пас.', 'Пас на пустой угол, мне осталось подставить клюшку.'][m.id % 3] : ['Всю скамейку обхлопал. С тобой весело.', 'Ты каждого встретил у борта. Скамейка это любит.'][m.id % 2]); /* V58: одна и та же похвала не звучит слово в слово два матча подряд */
    // репутация: трибуны помнят яркое
    if (g.buzzWin || (g.endHow && win) || (g.fightWin && win)) ch('rep', 'Репутация', 1, 'Трибуны', g.buzzWin ? 'Гол с сиреной, и счёт твой. Запомнили номер.' : g.endHow && win ? 'Вытащил в концовке. Запомнили номер.' : 'И подрался, и выиграл. Запомнили номер.');
    else if (r.riv - r.you >= 4) ch('rep', 'Репутация', -1, 'Трибуны', 'Крупно проиграли. Свистят.');
    S.last = { id: m.id, d: d, seen: false }; if (d.length) log(m.id, 'world', { d: d.join('; ') });
  }
  function worldLines() {
    return ['Доверие: ' + (S.trust >= 2 ? 'в концовке тренер оставляет тебя на льду дольше' : !S.trust ? 'в концовке тренер меняет тебя раньше' : 'обычная смена'),
      'Раздевалка: ' + (S.room >= 2 ? 'партнёры ищут тебя, пас быстрый и его не перехватить' : !S.room ? 'пас запаздывает' : 'пас обычный'),
      'Репутация: ' + ((S.rep || 0) >= 2 ? 'трибуны за тебя, после твоего гола фокус быстрее' : 'трибуны пока присматриваются')];
  }
  function worldBrief(m) { var pg = m.pickG ? m.pickG() : null, sr = m.series ? (S.ser && S.ser[m.id] && !S.ser[m.id].over ? S.ser[m.id] : { w: (m.seriesStart || [0, 0])[0], l: (m.seriesStart || [0, 0])[1], g: 0 }) : null; return (sr ? '<section class="panel panel--hot"><h2 class="h2">СЕРИЯ ' + sr.w + ':' + sr.l + ' · ИГРА ' + (sr.w + sr.l + 1) + '</h2><p>' + (sr.g ? 'Силы не восстановились: выдох длиннее, чем в прошлой игре.' : 'Серия идёт до ' + m.series + ' побед.') + '</p></section>' : '') + (pg ? '<section class="panel panel--hot"><h2 class="h2">В ВОРОТАХ: ' + pg.name.toUpperCase() + '</h2><p>' + pg.why + '</p></section>' : '') + (m.id > 4 ? '<section class="panel"><h2 class="h2">С ЧЕМ ТЫ ВЫХОДИШЬ</h2>' + worldLines().slice(0, 3).map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</section>' : ''); }
  function world(id) {
    view = 'world'; var d = (S.last && S.last.d) || [];
    screen('МЕЖДУ МАТЧАМИ', '<span class="tag">МЕЖДУ МАТЧАМИ</span><h1 class="h1">ЧТО ИЗМЕНИЛОСЬ</h1>' +
      (d.length ? d.map(function (l) { return '<p class="line">' + l + '</p>'; }).join('') : '<p class="lead">Без перемен: всё осталось как было.</p>') +
      '<section class="panel"><div class="meters"><span>ДОВЕРИЕ</span>' + pips(S.trust || 0) + '<span>РАЗДЕВАЛКА</span>' + pips(S.room || 0) + '<span>РЕПУТАЦИЯ</span>' + pips(S.rep || 0) + '</div></section>' +
      /* V57: блок короче. «В следующем матче» говорит только о шкалах, которые сейчас изменились; полный список стоит на карточке матча («С чем ты выходишь») */
      (function () { var dj = d.join(' '), wl = worldLines().filter(function (l, i) { return dj.indexOf(['Доверие', 'Раздевалка', 'Репутация'][i]) >= 0; }); return wl.length ? '<section class="panel"><h2 class="h2">В СЛЕДУЮЩЕМ МАТЧЕ</h2>' + wl.map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</section>' : ''; })(),
      '<button class="btn" type="button" data-act="after" data-m="' + id + '">ДАЛЬШЕ ▶</button>');
  }

  // экран «мои звёзды и развилки»: что взято, что осталось, какие решения приняты
  function starsScreen() {
    view = 'stars'; var h = '<span class="tag">БЛОКНОТ И ЗВЁЗДЫ</span>' + notesHtml(), any = false; save();
    MATCHES.forEach(function (m) {
      if (!S.done[m.id]) return; any = true; var t = (S.st3 || {})[m.id], n = S.stars[m.id] || 0, dk = S.dec || {}, ds = [];
      for (var k in dk) if (k.indexOf(m.id + ':') === 0) ds.push(dk[k]);
      function row(on, text) { return '<div class="star' + (on ? ' on' : '') + '"><i>★</i><span>' + text + '</span></div>'; }
      h += '<section class="panel"><h2 class="h2">' + m.id + ' · ' + m.name + '</h2>' + (t ? row(t[0], 'Остудил голову после каждой пропущенной') + row(t[1], 'Половина бросков с узкой линией') + row(t[2], m.star3) : '<p class="note">Звёзд: ' + n + ' из 3. Какие именно, покажет следующая игра в этом матче.</p>') +
        ds.map(function (d) { return '<p class="line">' + d + '</p>'; }).join('') + '</section>';
    });
    screen('ШКАФЧИК', any ? h + '<p class="note">Серые звёзды можно взять, переиграв матч. Решения при переигровке остаются прежними.</p>' : h + '<p class="lead">Пока пусто. Сыграй первый матч.</p>', '<button class="btn" type="button" data-act="home">НАЗАД</button>');
  }
  // список настроек не прыгает в начало после каждого нажатия: место прокрутки запоминается, с нуля только при входе из раздевалки
  var SETY = 0;
  function settings() { var st0 = document.getElementById('stage'); if (view === 'settings' && st0) SETY = st0.scrollTop; else if (view === 'home' || !view) SETY = 0; settingsDraw(); var st1 = document.getElementById('stage'); if (st1 && SETY) st1.scrollTop = SETY; }
  function settingsDraw() {
    view = 'settings';
    function tg(k, on, a, b) { return '<button class="opt" type="button" data-act="tgl" data-k="' + k + '"><b>' + (on ? a : b) + '</b></button>'; }
    screen('НАСТРОЙКИ', '<span class="tag">НАСТРОЙКИ</span>' + tg('sound', S.sound, 'ЗВУК: ВКЛЮЧЁН', 'ЗВУК: ВЫКЛЮЧЕН') + tg('music', S.music !== false, 'МУЗЫКА: ВКЛЮЧЕНА', 'МУЗЫКА: ВЫКЛЮЧЕНА') +
      tg('fast1', !S.fast1, 'ВХОД: ОБЫЧНЫЙ. Сначала экраны, потом лёд', 'ВХОД ДЛЯ ТЕСТА: сразу на лёд, амплуа после первого отрезка') +
      '<button class="opt" type="button" data-act="celenext"><b>ПРАЗДНОВАНИЕ ГОЛА: ' + CELE.filter(function (q) { return q[0] === celeKind(); })[0][1] + '</b></button>' +
      tg('nofight', !S.nofight, 'СТЫЧКИ: ВКЛЮЧЕНЫ. Примерно в каждом третьем матче соперник цепляет тебя, не чаще раза за матч. Ответить или удержаться, решаешь ты', 'СТЫЧКИ: ВЫКЛЮЧЕНЫ') +
      tg('short', !S.short, 'ПЛОЩАДКА: ДЛИННАЯ. Камера едет за игроком', 'ПЛОЩАДКА: КОРОТКАЯ, как раньше') +
      tg('lefty', !S.lefty, 'РУКИ: ОБЫЧНО. Ведёт левая рука, бросает правая', 'РУКИ: ДЛЯ ЛЕВШИ. Ведёт правая рука, бросает левая') +
      '<button class="btn btn--ghost" type="button" data-act="savecode">ПЕРЕНЕСТИ ПРОГРЕСС</button><button class="btn btn--ghost" type="button" data-act="logs">ЖУРНАЛ ТЕСТА</button><button class="btn btn--ghost" type="button" data-act="parent">ДЛЯ РОДИТЕЛЕЙ</button><button class="btn btn--ghost" type="button" data-act="wipeask">НАЧАТЬ ЗАНОВО</button>',
      '<button class="btn" type="button" data-act="home">ГОТОВО</button>');
  }
  // перенос прогресса: строка-код, без сети. Всё, что приходит из кода, чистится: в строках не остаётся разметки
  function cleanState(o, d) {
    if (d > 5) return null; if (typeof o === 'string') return o.replace(/[<>&"'`]/g, '').slice(0, 60); if (typeof o === 'number') return isFinite(o) ? o : 0; if (typeof o === 'boolean' || o === null) return o;
    if (Array.isArray(o)) return o.slice(0, 40).map(function (x) { return cleanState(x, d + 1); }); if (typeof o !== 'object') return null;
    var r = {}, n = 0; for (var k in o) { if (n++ > 80) break; r[String(k).replace(/[^0-9A-Za-z_:]/g, '').slice(0, 24)] = cleanState(o[k], d + 1); } return r;
  }
  function codeOf() { try { return btoa(unescape(encodeURIComponent(JSON.stringify(S, function (k, v) { return k === 'lf' || k === 'reset' || k === 'name' ? undefined : v; })))); } catch (e) { return ''; } }
  function codeLoad(c) {
    try { var o = cleanState(JSON.parse(decodeURIComponent(escape(atob(String(c).replace(/\s+/g, ''))))), 0); if (!o || typeof o.done !== 'object' || o.done === null) return false;
      var n = blank(); for (var k in o) n[k] = o[k]; n.values = (Array.isArray(n.values) ? n.values : []).filter(function (v) { return VALUES.indexOf(v) >= 0; }).slice(0, 3);
      n.role = n.role === 'D' ? 'D' : n.role === 'F' ? 'F' : null; n.num = n.num == null ? null : String(n.num).replace(/\D/g, '').slice(0, 2) || null; n.trust = Math.max(0, Math.min(3, +n.trust || 0)); n.room = Math.max(0, Math.min(3, +n.room || 0));
      S = n; save(); return true; } catch (e) { return false; }
  }
  function saveCode(msg) {
    view = 'savecode'; var inp = '<textarea class="log" data-inp="code" style="height:' + (CL ? 72 : 120) + 'px" placeholder="' + (CL ? '6 знаков или длинный код' : 'Вставь код сюда') + '" aria-label="Код прогресса">' + esc(pick.code || '') + '</textarea>';
    if (!CL) return screen('ПРОГРЕСС', '<span class="tag">ПЕРЕНОС ПРОГРЕССА</span><p class="lead">Скопируй код и вставь его на другом телефоне. Код никуда не отправляется.</p><textarea class="log" id="logbox" readonly style="height:120px">' + esc(codeOf()) + '</textarea><p class="note" id="logmsg">В коде твои матчи, звёзды и выбор. Имени и других данных в нём нет.</p>' +
      '<h2 class="h2">ВОССТАНОВИТЬ ИЗ КОДА</h2>' + inp + '<p class="note" id="rmsg">' + (msg || 'Текущий прогресс на этом телефоне заменится.') + '</p>',
      '<button class="btn" type="button" data-act="copylog">СКОПИРОВАТЬ КОД</button><button class="btn btn--ghost" type="button" data-act="loadcode">ВОССТАНОВИТЬ</button><button class="btn btn--ghost" type="button" data-act="settings">НАЗАД</button>');
    var ok = shValid(), sh = ok ? '<div class="final shc" id="shcode">' + SHC.c + '</div><button class="btn" type="button" data-act="shcopy">СКОПИРОВАТЬ</button>'
      : '<p class="lead">Получи код из 6 знаков и введи его на другом телефоне.</p><button class="btn" type="button" data-act="shget"' + (SHBUSY ? ' disabled>ПОЛУЧАЮ КОД...' : '>ПОЛУЧИТЬ КОРОТКИЙ КОД') + '</button>';
    screen('ПРОГРЕСС', '<span class="tag">ПЕРЕНОС ПРОГРЕССА</span><h2 class="h2">КОРОТКИЙ КОД</h2>' + sh + '<p class="note" id="shmsg">' + (SHMSG || 'Код работает на любом телефоне с интернетом. В коде только матчи, звёзды и выбор, имени нет.') + '</p>' +
      '<h2 class="h2">ВОССТАНОВИТЬ</h2>' + inp + '<p class="note" id="rmsg">' + (msg || 'Введи 6 знаков или вставь длинный код. Текущий прогресс на этом телефоне заменится.') + '</p><button class="btn btn--ghost" type="button" data-act="loadcode">ВОССТАНОВИТЬ</button>' +
      '<h2 class="h2">ДЛИННЫЙ КОД (БЕЗ ИНТЕРНЕТА)</h2><textarea class="log" id="logbox" readonly style="height:72px">' + esc(codeOf()) + '</textarea><p class="note" id="logmsg">Длинный код пересылай файлом или почтой: Telegram режет длинные сообщения.</p><button class="btn btn--ghost" type="button" data-act="copylog">СКОПИРОВАТЬ ДЛИННЫЙ КОД</button>',
      '<button class="btn btn--ghost" type="button" data-act="settings">НАЗАД</button>');
  }
  function parentGate(bad) {
    view = 'parent'; if (!pick.pa) pick.pa = [12 + Math.floor(Math.random() * 8), 3 + Math.floor(Math.random() * 7)]; pick.pans = null;
    screen('ДЛЯ РОДИТЕЛЕЙ', '<span class="tag tag--mute">ТОЛЬКО ДЛЯ ВЗРОСЛЫХ</span><h1 class="h1">РАЗДЕЛ ДЛЯ РОДИТЕЛЕЙ</h1><p class="lead">Чтобы войти, решите пример.</p><div class="final">' + pick.pa[0] + ' × ' + pick.pa[1] + '</div>' +
      '<input class="inp" data-inp="pans" inputmode="numeric" maxlength="4" placeholder="Ответ" aria-label="Ответ">' + (bad ? '<p class="note">Неверно. Попробуйте ещё раз.</p>' : ''),
      '<button class="btn" type="button" data-act="parentgo">ВОЙТИ</button><button class="btn btn--ghost" type="button" data-act="settings">НАЗАД</button>');
  }
  function parentInfo() {
    view = 'parent'; pick.pa = null;
    screen('ДЛЯ РОДИТЕЛЕЙ', '<span class="tag tag--red">ЧЕРНОВИК ТЕКСТА</span><h1 class="h1">ОТКУДА ЭТА ИГРА</h1>' +
      '<p class="lead">Игра выросла из индивидуальной программы ментальной подготовки спортсменов «Грани Чемпионов».</p>' +
      '<section class="panel"><h2 class="h2">ЧТО ПРОБУЕТ РЕБЁНОК</h2><p>Выдох перед действием, короткий сброс после ошибки, своё слово для фокуса. В игре это приёмы на льду. В программе с ними работают лично, под конкретного спортсмена.</p></section>' +
      '<section class="panel"><h2 class="h2">ДАННЫЕ</h2><p>Игра ничего не собирает и никуда не отправляет. Всё, что ребёнок выбирает и пишет, остаётся на этом телефоне.</p></section>' +
      '<section class="panel"><h2 class="h2">О ПРОГРАММЕ</h2><p>Узнать о программе можно на её сайте: edgechamps.com. Игра сама на сайт не переходит. Условия обсуждаются лично.</p></section>',
      '<button class="btn" type="button" data-act="settings">НАЗАД</button>');
  }

  /* ---------- матчи 5-7: черновик. Названия команд вымышленные и не проверены ---------- */
  var PROVOK = { gain: 0.3, shotGain: 0, cool: 0.06, speed: 1 }, HOT = { gain: 0.6, shotGain: 0, cool: 0.035, speed: 1 };
  function preSet(id, o) { S.pre = S.pre || {}; S.pre[id] = o; }
  MATCHES.push({ id: 5, name: 'ЧУЖИЕ ТРИБУНЫ', team: 'Прибой', rival: 'Провокатор', fight: true,
    about: 'Выезд. Трибуны гудят, и линия броска начинает дрожать. Новый приём: твоё слово. Короткий тап левым пальцем, и шум уходит на несколько секунд.',
    g: PROVOK, riv: [[20], [12, 28], [10, 24]], defs: [2, 2, 2], chase: [30, 36, 40], noise: [1, 1, 1], tune: { topR: 16, rateK: 1.12, push: 0.2, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.4, chaseM: null },
    star3: 'Трижды убрал шум своим словом', s3: function (r) { return r.trig >= 3; },
    life: { h: 'ТРИГГЕР ФОКУСА', t: 'Десять раз за тренировку скажи себе своё слово в тот момент, когда внимание ушло. Слово то же, что в игре.' },
    pre: function (done) { decide(5, 'phone', 'До выхода пять минут. В телефоне пишут про сегодняшний матч и про тебя.', [
      { label: 'ЧИТАЮ, ЧТО ПИШУТ', dots: [['Голова', 2]], vals: ['Любопытство', 'Смелость'], apply: function () { preSet(5, { heat: 0.3 }); return ['Выйдешь с тёплой головой: чужие слова останутся с тобой']; } },
      { label: 'ТЕЛЕФОН НА ДНО СУМКИ', dots: [['Голова', 2]], vals: ['Дисциплина', 'Спокойствие', 'Ответственность'], apply: function () { preSet(5, { heat: 0 }); return ['Выйдешь с холодной головой']; } }], done, 'МАТЧ 5 · ПЕРЕД ВЫХОДОМ'); } });
  MATCHES.push({ id: 6, name: 'НОЧЬ ПЕРЕД ИГРОЙ', team: 'Ледоруб', rival: 'Часы',
    about: 'Как герой провёл вечер, так он и начнёт матч. Вратарь «Часы» ездит ровно и замирает у каждой штанги. Поймай его ритм: бросай в дальний угол, пока он стоит.',
    g: { gain: 0.1, shotGain: 0, cool: 0.16, speed: 1.25, clock: true }, riv: [[14, 30], [12, 26], [10, 22, 32]], defs: [2, 2, 2], chase: [36, 40, 44], tune: { topR: 15, rateK: 0.88, push: 0.2, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.3, chaseM: null },
    star3: 'Ни одного броска с горячей головой', s3: function (r) { return r.shots > 0 && r.hotShots === 0; },
    life: { h: 'ОДНА МИКРОПРИВЫЧКА', t: 'Выбери одну маленькую привычку на неделю и привяжи её к тому, что уже делаешь каждый день. Одну, а не три.' },
    pre: function (done) { decide(6, 'evening', 'Вечер перед игрой. Завтра сильный соперник.', [
      { label: 'ЛОЖУСЬ ВОВРЕМЯ', dots: [['Голова', 2]], vals: ['Дисциплина', 'Ответственность', 'Трудолюбие'], apply: function () { preSet(6, { heat: 0, breathK: 0.95 }); S.form = Math.min(3, (S.form == null ? 1 : S.form) + 1); return ['Холодный старт', 'Форма +1: фокус набирается быстрее']; } },
      { label: 'ДОИГРЫВАЮ В ПРИСТАВКУ ДО НОЧИ', dots: [['Голова', 2]], vals: ['Радость игры'], apply: function () { preSet(6, { heat: 0.35, breathK: 1.1 }); S.form = Math.max(0, (S.form == null ? 1 : S.form) - 1); return ['Тёплый старт', 'Форма −1: герой не выспался, выдох длиннее']; } },
      { label: 'ДО ПОЛУНОЧИ РАЗБИРАЮ СВОИ ОШИБКИ', dots: [['Голова', 1], ['Доверие', 1]], vals: ['Упорство', 'Честность'], apply: function () { preSet(6, { heat: 0.2, breathK: 1.1 }); S.trust = Math.min(3, S.trust + 1); return ['Доверие +1: утром ты пришёл к тренеру с вопросами', 'Но голова тёплая и выдох длиннее']; } }], done, 'МАТЧ 6 · НАКАНУНЕ'); } });
  MATCHES.push({ id: 7, name: 'ДЕРБИ', team: 'Докеры', rival: 'Провокатор и Горячий', fight: true, oneT: true,
    about: 'Городское дерби: «Докеры» тоже из Ледогорска. Главный матч месяца. Три отрезка, три разных условия, и никто не подсказывает. В воротах по очереди Провокатор и Горячий.',
    g: PROVOK, segG: [PROVOK, HOT, HOT], noise: [1, 0, 1], noHints: true, riv: [[12, 28], [10, 24], [8, 20, 30]], defs: [2, 2, 2], chase: [37, 41, 45], tune: { topR: 16, rateK: 0.87, push: 0.22, goalPush: 0.05, gsp: 1.05, segT: 35, paceK: 1.3, chaseM: null },
    star3: 'В каждом отрезке первый бросок был с выдохом', s3: function (r) { return r.firstAll; },
    dec: { 1: { key: 'partner', q: 'Партнёр ошибся, и вам забили. Он садится рядом и молчит.', opts: function () { return [
      { label: '«ЗАБУДЬ. СЛЕДУЮЩАЯ СМЕНА НАША»', dots: [['Раздевалка', 2]], vals: ['Верность команде', 'Уважение', 'Спокойствие', 'Смирение'], apply: function () { S.room = Math.min(3, S.room + 1); G.fast = true; return ['Раздевалка +1', 'Партнёр ожил: пас идёт быстрее']; } },
      { label: '«СОБЕРИСЬ УЖЕ»', dots: [['Раздевалка', 1]], vals: ['Честность', 'Смелость'], apply: function () { S.room = Math.max(0, S.room - 1); return ['Раздевалка −1: он услышал упрёк', 'Пас идёт как раньше']; } }]; } } } });

  /* ---------- матчи 8-12: черновик, сюжетный конец пути «Талант» ---------- */
  var WALL = { gain: 0.1, shotGain: 0, cool: 0.16, speed: 1.05 }, CLOCK1 = { gain: 0.2, shotGain: 0, cool: 0.1, speed: 1 }, CLOCK3 = { gain: 0.15, shotGain: 0, cool: 0.12, speed: 1.3 }, MIRROR = { gain: 0.25, shotGain: 0, cool: 0.08, speed: 1, mirror: true };
  MATCHES.push({ id: 8, name: 'В ЗОНЕ', team: 'Малая Медведица', rival: 'Зеркало', flow: true, oneT: true,
    about: 'Новое: поток. Три идеальных гола подряд, и на восемь секунд выдох и пас становятся быстрее. Любой промах или гол соперника его обрывает. Вратарь «Зеркало» идёт за твоим прицелом.',
    g: MIRROR, riv: [[14, 30], [12, 26], [10, 22, 32]], defs: [2, 2, 2], chase: [36, 40, 44], tune: { topR: 15, rateK: 0.84, push: 0.2, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.3, chaseM: null },
    star3: 'Вошёл в поток', s3: function (r) { return r.flows >= 1; },
    life: { h: 'ТВОЙ ЛУЧШИЙ МАТЧ', t: 'Вспомни свой лучший матч и что ты делал за час до него. Три вещи. Это начало твоего ритуала.' },
    pre: function (done) { function opt(label, vals) { return { label: label, dots: [['Голова', 1]], vals: vals, apply: function () { preSet(8, { heat: 0, breathK: 0.95 }); S.ritual = label; return ['Это теперь твой ритуал перед игрой', 'Холодный старт']; } }; }
      decide(8, 'ritual', 'Что ты делаешь перед игрой, когда всё получается? Собери свой ритуал.', [opt('ОДНА И ТА ЖЕ РАЗМИНКА', ['Дисциплина', 'Трудолюбие']), opt('НАУШНИКИ И ТИШИНА', ['Спокойствие', 'Радость игры']), opt('ТРИ МЕДЛЕННЫХ ВЫДОХА У БОРТА', ['Смирение', 'Упорство'])], done, 'МАТЧ 8 · ПЕРЕД ИГРОЙ'); } });
  MATCHES.push({ id: 9, name: 'ПОСЛЕДНЯЯ МИНУТА', team: 'Полюс', rival: 'Часы', flow: true, oneT: true,
    about: 'Новое: бросок в касание. Поставь палец заранее и отпусти сразу, как принял пас: вратарь не успеет встать. Работает только с холодной головой. Вратарь ровный весь матч и прибавляет в концовке.',
    g: CLOCK1, segG: [CLOCK1, CLOCK1, CLOCK3], riv: [[14, 30], [12, 26], [8, 18, 28]], defs: [2, 2, 2], chase: [36, 40, 44], tune: { topR: 16, rateK: 0.62, push: 0.2, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.3, chaseM: null },
    star3: 'Забил в касание', s3: function (r) { return r.oneGoals >= 1; },
    dec: { 2: { key: 'ask', q: 'Счёт на табло, осталась концовка. Тренер смотрит на скамейку.', opts: function () { return [
      { label: 'ПРОШУСЬ НА ЛЁД', dots: [['Давление', 2]], vals: ['Смелость', 'Ответственность', 'Упорство'], apply: function () { G.press = Math.min(0.99, G.press + 0.3); return ['Ты на льду с первой секунды концовки', 'Соперник это видит: его давление выше']; } },
      { label: 'ЖДУ РЕШЕНИЯ ТРЕНЕРА', dots: [['Голова', 2]], vals: ['Смирение', 'Спокойствие', 'Уважение'], apply: function () { G.heat = Math.max(0, G.heat - 0.3); G.shortEnd = true; return ['Голова холоднее', 'Тренер выпустил тебя не сразу: концовка короче']; } }]; } } } });
  MATCHES.push({ id: 10, name: 'ПАРТНЁР ОШИБСЯ', team: 'Утёс', rival: 'Зеркало', flow: true, oneT: true, mateHead: true,
    about: 'Над партнёром теперь видна его голова. Когда она горячая, его пас идёт дольше и может не дойти. Остужают её твой гол и твоё слово на скамейке. Вратарь идёт за твоим прицелом: после выдоха плавно сдвинь прицел и бросай.',
    g: MIRROR, riv: [[12, 28], [10, 24], [8, 20, 30]], defs: [2, 2, 2], chase: [33, 37, 41], tune: { topR: 16, rateK: 0.57, push: 0.2, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.25, chaseM: null },
    star3: 'Партнёр кипел меньше десяти секунд', s3: function (r) { return r.mateHot < 10; },
    life: { h: 'ЧЕСТНОЕ СЛОВО', t: 'Скажи одному партнёру одно честное и заботливое слово после его ошибки. Не совет, а поддержку.' },
    dec: { 1: { key: 'mate', q: 'Партнёр отдал шайбу сопернику, и вам забили. Он бьёт клюшкой о борт.', opts: function () { return [
      { label: '«ДЫШИ. РАЗБЕРЁМ ПОСЛЕ ИГРЫ»', dots: [['Раздевалка', 2]], vals: ['Спокойствие', 'Верность команде', 'Уважение', 'Смирение'], apply: function () { G.mheat = Math.max(0, G.mheat - 0.5); S.room = Math.min(3, S.room + 1); return ['Голова партнёра остыла', 'Раздевалка +1']; } },
      { label: '«ПРОСТО ОТДАВАЙ ШАЙБУ МНЕ»', dots: [['Раздевалка', 1]], vals: ['Смелость', 'Упорство'], apply: function () { G.mheat = Math.min(1, G.mheat + 0.25); S.room = Math.max(0, S.room - 1); return ['Партнёр закипел сильнее: его пас станет хуже', 'Раздевалка −1']; } }]; } } } });
  MATCHES.push({ id: 11, name: 'БЕЗ ПОДСКАЗОК', team: 'Туман', rival: 'Часы', flow: true, oneT: true, blind: true, noHints: true,
    about: 'Проверка всего, что ты собрал. Линия броска без цвета, пояснений к промахам нет. Голову придётся чувствовать самому.',
    g: CLOCK1, segG: [CLOCK1, CLOCK1, CLOCK3], riv: [[12, 28], [10, 24], [8, 20, 30]], defs: [2, 2, 2], chase: [36, 40, 44], tune: { topR: 16, rateK: 0.7, push: 0.2, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.3, chaseM: null },
    star3: 'Починил выбранное слабое звено', s3: function (r) { var f = (S.pre && S.pre[11] && S.pre[11].focus) || 'cool'; return f === 'cool' ? r.cooledAll : f === 'hot' ? r.shots > 0 && r.hotShots === 0 : r.losses <= 2; },
    life: { h: 'ДВА СТОЛБЦА', t: 'Раздели лист пополам. Слева: что в твоей игре живёт само. Справа: что держится на силе воли. Выбери одно из правого столбца на эту неделю.' },
    pre: function (done) { function opt(label, f, vals, line) { return { label: label, dots: [['Голова', 1]], vals: vals, apply: function () { preSet(11, { focus: f }); MATCHES[10].star3 = line; return ['Третья звезда этого матча: ' + line.toLowerCase()]; } }; }
      decide(11, 'fix', 'Что в твоей игре чаще всего ломается? Выбери одно звено и чини его в этом матче.', [opt('ВЫДОХ ПОСЛЕ ПРОПУЩЕННОЙ', 'cool', ['Спокойствие', 'Дисциплина'], 'Остудил голову после каждой пропущенной'), opt('БРОСКИ В СПЕШКЕ', 'hot', ['Упорство', 'Смирение'], 'Ни одного броска с горячей головой'), opt('ПОТЕРИ ШАЙБЫ', 'loss', ['Ответственность', 'Трудолюбие'], 'Не больше двух потерь за матч')], done, 'МАТЧ 11 · ПЕРЕД ИГРОЙ'); } });
  MATCHES.push({ id: 12, name: 'ПРОСМОТР', team: 'Звезда Столицы', rival: 'Главный соперник', flow: true, oneT: true, mateHead: true, pathEnd: true,
    about: 'Плей-офф, последний матч пути. На трибуне скауты. В воротах тот, кого ты ещё не обыгрывал. Всё, что собрано, пригодится.',
    g: MIRROR, pickG: function () { var r = S.res || {}; return r[10] === 0 ? { g: MIRROR, name: 'Зеркало', why: 'Ему ты проиграл в матче 10.' } : r[9] === 0 || r[11] === 0 ? { g: CLOCK3, name: 'Часы', why: 'Его ты ещё не обыгрывал.' } : r[8] === 0 || r[6] === 0 ? { g: WALL, name: 'Стена', why: 'Её ты ещё не пробил.' } : { g: MIRROR, name: 'Зеркало', why: 'Ты обыграл всех, поэтому в воротах самый трудный.' }; },
    noise: [1, 0, 1], riv: [[12, 28], [10, 24], [8, 20, 30]], defs: [2, 2, 2], chase: [34, 38, 42], tune: { topR: 17, rateK: 0.58, push: 0.22, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.22, chaseM: null },
    star3: 'Показал скаутам поток или гол в касание', s3: function (r) { return r.flows >= 1 || r.oneGoals >= 1; } });
  /* ---------- обычные матчи первого пути: соперник + ситуация + условие. Играются по выбору, сюжет не держат ---------- */
  function pool(id, name, team, rival, about, g, o) { var m = { id: id, pool: true, name: name, team: team, rival: rival, about: about, g: g, flow: true, oneT: true, riv: [[14, 30], [12, 26], [10, 24]], defs: [2, 2, 2], chase: [34, 38, 42],
    tune: { topR: 16, rateK: 0.6, push: 0.2, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.25, chaseM: null }, star3: o.star3, s3: o.s3 }; for (var k in o) if (k !== 'tune') m[k] = o[k]; if (o.tune) for (k in o.tune) m.tune[k] = o.tune[k]; MATCHES.push(m); }
  pool(13, 'ЛИШНИЙ ИГРОК', 'Кометы', 'Горячий', 'Весь матч в большинстве: у соперника на одного меньше, пас идёт быстрее, никто не идёт на тебя. Время забивать.', HOT,
    { sit: ['pp', 'pp', 'pp'], star3: 'Шесть голов с выдохом', s3: function (r) { return r.breathGoals >= 6; }, tune: { rateK: 1.1, paceK: 1.9, segT: 28 } });
  pool(14, 'ВЧЕТВЕРОМ', 'Ледоруб', 'Стена', 'Весь матч в меньшинстве: шайба приходит редко, соперник давит. Каждая потеря стоит дорого.', WALL,
    { sit: ['pk', 'pk', 'pk'], star3: 'Не больше двух потерь', s3: function (r) { return r.losses <= 2; }, tune: { rateK: 0.48 } });
  pool(15, 'ВТОРОЙ ДЕНЬ', 'Прибой', 'Провокатор', 'Второй матч за два дня, и снова на выезде. Герой устал: выдох длиннее. Трибуны гудят.', PROVOK,
    { tired: true, noise: [1, 1, 1], star3: 'Половина голов с выдохом', s3: function (r) { return r.goals > 0 && r.breathGoals * 2 >= r.goals; } });
  pool(16, 'НА СЛЕДУЮЩИЙ ДЕНЬ', 'Полюс', 'Часы', 'Матч на следующий день после поражения. Голова тёплая с первой секунды: вчерашняя игра ещё с тобой.', CLOCK1,
    { segG: [CLOCK1, CLOCK1, CLOCK3], startHeat: 0.45, star3: 'Первый бросок матча был с выдохом', s3: function (r) { return r.firstShotBreath; }, tune: { rateK: 0.8 } });
  pool(17, 'ШЕСТОЙ ПОЛЕВОЙ', 'Вьюга', 'Горячий', 'Если ведёшь перед концовкой, соперник снимает вратаря: ворота пустые, но его давление растёт в полтора раза. Потеря равна голу.', HOT,
    { emptyNet: true, star3: 'Ни одной потери в концовке', s3: function (r) { return r.lossesEnd === 0; }, tune: { rateK: 0.7 } });
  pool(18, 'ЧУЖОЙ ЛЁД', 'Утёс', 'Зеркало', 'Выезд к вратарю, который идёт за твоим прицелом. Трибуны гудят в первом и последнем отрезке.', MIRROR,
    { noise: [1, 0, 1], chase: [32, 36, 40], star3: 'Трижды убрал шум своим словом', s3: function (r) { return r.trig >= 3; } });
  pool(19, 'ШТРАФНОЙ ДЕНЬ', 'Кедры', 'Стена', 'Отрезок в большинстве, отрезок в меньшинстве, отрезок на равных. Каждый раз другая игра.', WALL,
    { sit: ['pp', 'pk', ''], chase: [38, 42, 46], star3: 'Остудил голову после каждой пропущенной', s3: function (r) { return r.cooledAll; }, tune: { rateK: 0.7, paceK: 1.4 } });
  pool(20, 'ТРЕНИРОВКА: РЕКОРД', 'Свои', 'Новичок', 'Тренировка без соперника и без защитников. Сколько идеальных бросков ты сделаешь за минуту? Рекорд сохраняется.', { gain: 0.34, shotGain: 0.14, cool: 0.07, speed: 0.8 },
    { record: true, riv: [[], [], []], defs: [0, 0, 0], chase: [0, 0, 0], star3: 'Восемь идеальных бросков', s3: function (r) { return r.tops >= 8; }, tune: { segT: 20, paceK: 1, rateK: 0 } });
  pool(21, 'СЕРИЯ ДО ДВУХ ПОБЕД', 'Айсберг', 'Стена', 'Серия с одним соперником до двух побед. Между играми силы не восстанавливаются: с каждой игрой выдох длиннее. Матч засчитан, когда серия решена.', WALL,
    { series: 2, star3: 'Остудил голову после каждой пропущенной', s3: function (r) { return r.cooledAll; } });
  // итог пути: карьера идёт дальше при любом исходе, меняется только куда
  function pathEnd() {
    var st = 0, w = 0, k; for (k in S.stars) st += S.stars[k]; for (k in (S.res || {})) w += S.res[k];
    var sc = (S.rep || 0) * 2 + (S.trust || 0) + ((S.res || {})[12] ? 2 : 0) + st / 8;
    var o = sc >= 9 ? ['ДРАФТ: ТЕБЯ ВЫБРАЛИ РАНО', 'Клуб, который давно следил за тобой, называет твоё имя одним из первых. Впереди взрослая лига и совсем другой лёд.']
      : sc >= 6 ? ['КОНТРАКТ', 'Тебя не выбрали в первых рядах, но клуб предлагает контракт. Место в составе придётся забирать самому.']
      : sc >= 3 ? ['ПРИГЛАШЕНИЕ НА ПРОСМОТР', 'Скауты записали твой номер. Летом ты едешь в лагерь, где за место спорят сорок человек.']
      : ['ЕЩЁ СЕЗОН ЗДЕСЬ', 'Этой весной телефон молчит. Тренер говорит: тебя запомнили, приходи сильнее. Карьера продолжается.'];
    S.path1 = { o: o[0], sc: Math.round(sc) }; save(); log(12, 'path_end', { sc: Math.round(sc) }); view = 'world';
    screen('ИТОГ ПУТИ', '<span class="tag">ПУТЬ 1 · ТАЛАНТ · ИТОГ</span><h1 class="h1">' + o[0] + '</h1><p class="lead">' + o[1] + '</p>' +
      '<section class="panel"><div class="stats"><span>Побед</span><b>' + w + ' из 12</b><span>Звёзд за голову</span><b>' + st + ' из 36</b></div></section>' +
      '<section class="panel"><h2 class="h2">ЧТО РЕШИЛО</h2><div class="meters"><span>РЕПУТАЦИЯ</span>' + pips(S.rep || 0) + '<span>ДОВЕРИЕ</span>' + pips(S.trust || 0) + '</div><p>И то, как ты сыграл просмотр. Счёт матчей на исход почти не влиял: скауты смотрели на голову.</p></section>',
      '<button class="btn" type="button" data-act="home">ДАЛЬШЕ ▶</button>');
  }
  /* ---------- путь 2 «Герой»: черновик. Собраны только матчи, которые делаются из готового; остальные шесть на бумаге ---------- */
  var VET = { gain: 0.12, shotGain: 0, cool: 0.14, speed: 1.15 }, VET3 = { gain: 0.3, shotGain: 0, cool: 0.06, speed: 0.85 }, LEGEND = { gain: 0.1, shotGain: 0, cool: 0.16, speed: 1.2, mirror: true };
  function story2(o) { var m = { flow: true, oneT: true, riv: [[12, 28], [10, 24], [8, 20, 30]], defs: [2, 2, 2], chase: [36, 40, 44], tune: { topR: 16, rateK: 0.62, push: 0.2, goalPush: 0.05, gsp: 1, segT: 35, paceK: 1.3, chaseM: null } }; for (var k in o) if (k !== 'tune') m[k] = o[k]; if (o.tune) for (k in o.tune) m.tune[k] = o.tune[k]; MATCHES.push(m); }
  function d3(id, key, q, opts, done, tag) { decide(id, key, q, opts.map(function (o) { return { label: o[0], dots: o[1], vals: o[2], apply: o[3] }; }), done, tag); }
  window.__seasonMatches = MATCHES; window.__seasonLimit = LIMIT;

  /* ---------- боты-тестировщики: матч считается без экрана и без ожидания ---------- */
  function simAim(g, away) { var s = stick(), gc = g.gx + GW / 2, tx = away ? (gc < 160 ? 198 : 122) : 160; return Math.atan2(tx - s[0], s[1] - GOAL_Y); }
  function simWait(g, dt) { var m = SIM.m; if (g.puck.s !== 'ready') { m.r = null; return true; } if (m.r == null) { m.r = 0.5 + Math.random() * 0.7; m.e = (Math.random() - 0.5) * 0.07; } m.r -= dt; return m.r > 0; }
  function simHold(a) { a += SIM.m.e || 0; if (!PR) PR = { id: -1, ox: 240, oy: 380, x: 240, y: 380, mv: 0, sp: 0, t0: 0 }; var hs = stick(), htx = hs[0] + Math.tan(a) * (hs[1] - GOAL_Y), hax = (htx - 160) / AIMK; PR.x = PR.ox + (hax + (hax > 0 ? 4 : hax < 0 ? -4 : 0)); PR.y = PR.oy + 40; PR.mv = 0; if (G) G.aimX = htx; }
  function simFire(slap) { shoot(slap); PR = null; }
  function simGo(g, x, y) { if (g.puck.s === 'in' && WH() > H && !g.faceoff && SY() > 600) { x = 160; y = SY(); } var dx = x - g.px, dy = y - g.py, d = Math.hypot(dx, dy); SIM.man = true; if (d < 6) { SIM.ix = 0; SIM.iy = 0; return true; } var ux = dx / d, uy = dy / d, obs = g.defs.map(function (q) { return [q.x + 25 + q.v * 0.25, q.y + 15]; }); if (g.ch) obs.push([g.ch.x, g.ch.y]);
    obs.forEach(function (o) { var ox = g.px - o[0], oy = g.py - o[1], od = Math.hypot(ox, oy) || 1; if (od < 78) { var k = (78 - od) / 78 * 2.6; ux += ox / od * k + (ox >= 0 ? 0.5 : -0.5) * k * 0.6; uy += oy / od * k * 0.5; } });
    var ul = Math.hypot(ux, uy) || 1; SIM.ix = ux / ul; SIM.iy = uy / ul; return false; }
  // бот в ситуациях: сильные боты читают вратаря и играют стенку, остальные катят как обычно
  function simPlay(g, dt, bot) { var smart = bot === 'ace' ? 1 : bot === 'human' ? 0.9 : bot === 'solid' ? 0.75 : bot === 'panicker' ? 0.8 : 0, pl = g.play, m = SIM.m;
    if (g.reb) { if (!smart && bot !== 'skater') return false; simGo(g, g.reb.x - 20, g.reb.y - 20); return true; }
    if (g.rebShot && g.puck.s === 'ready') { simFire(false); return true; }
    if (!pl || !smart) return false;
    if (pl.pass) { simGo(g, g.px, 330); return true; }
    if (g.puck.s !== 'ready') return false;
    if (pl.one) { m.one = (m.one || 0) + dt; if (m.one > 0.25) { m.one = 0; simFire(false); } return true; }
    if (pl.k === '21') { if (g.py < 640 || g.clock < 9) { if (m.p21 == null) m.p21 = Math.random() < (bot === 'solid' ? T.botPlay : smart); if (m.p21) { m.p21 = null; playPass(); return true; } } else { simGo(g, g.px, 330); return true; } return false; }
    if (pl.k === '20') { if (!pl.gk) { simGo(g, g.px < 160 ? 110 : 210, 330); return true; } var k20 = pl.gk + ':' + (pl.sw || 0) + ':' + g.playN; if (m.g20 !== k20) { m.g20 = k20; m.r20 = T.bot20[0] + Math.random() * T.bot20[1]; m.w20 = Math.random() < (bot === 'solid' ? T.botPlay : smart); } m.r20 -= dt; if (m.r20 > 0) { simGo(g, g.px, 330); return true; } if ((pl.gk === 'me') === m.w20) { playPass(); return true; } return false; }
    return false; }
  var BOTS = {
    // новичок: катается и бросает наугад
    novice: function (g, dt) { var m = SIM.m; m.t = (m.t || 0) - dt; if (m.t <= 0) { m.t = 0.6 + Math.random(); var a = Math.random() * 6.28; SIM.man = Math.random() < 0.6; SIM.ix = Math.cos(a); SIM.iy = Math.sin(a); } if (g.py > 420) { SIM.man = true; SIM.iy = -1; }
      if (g.puck.s !== 'ready') { m.w = null; return; } if (m.w == null) { m.w = 0.3 + Math.random() * 2; m.h = Math.random() * 0.8; m.a = simAim(g, false) + (Math.random() - 0.5) * 0.5; m.sl = Math.random() < 0.3; }
      m.w -= dt; if (m.w > 0) return; if (m.sl) return simFire(true); simHold(m.a); m.h -= dt; if (m.h <= 0) simFire(false); },
    // торопыга: только щелчки, сразу
    spammer: function (g, dt) { if (g.puck.s === 'ready' && g.py > 262) { simGo(g, 160, 250); return; } SIM.man = false; SIM.ix = 0; SIM.iy = 0; if (!simWait(g, dt)) simFire(true); },
    // засадник: встаёт в одну точку и бросает оттуда с половиной выдоха
    camper: function (g, dt) { if (g.noise > 0) useWord(); var at = simGo(g, SIM.cx || 160, SIM.cy || 250); if (simWait(g, dt)) return; if (!at && g.clock > 3) return; simHold(simAim(g, true)); if (g.breath >= 0.55) simFire(false); },
    // катала: всё время в движении, бросает на ходу
    skater: function (g, dt) { var m = SIM.m; m.a = (m.a || 0) + dt * 1.6; SIM.man = true; SIM.ix = Math.cos(m.a); SIM.iy = Math.sin(m.a) * 0.6; if (g.py > 400) { SIM.ix *= 0.4; SIM.iy = -1; } if (simWait(g, dt)) return; simHold(simAim(g, true)); if (g.breath >= 0.6 || g.clock < 2) simFire(false); },
    // отличник: стоит у синей линии, полный выдох перед каждым броском, стержень по делу
    ace: function (g, dt) { if (g.noise > 0) useWord(); simGo(g, 160, 320); if (g.core && g.heat >= 0.5) useCore(); if (simWait(g, dt)) return; simHold(simAim(g, true)); var m = SIM.m; if (g.puck.s === 'ready' && m.lc == null) m.lc = Math.random() < 0.6; if (g.puck.s !== 'ready') m.lc = null; if ((g.wasFull && inZone() && (!m.lc || !laneBlocked(stick(), aim().a, true) || g.over > topW() - 0.15)) || g.clock < 1.5) simFire(false); },
    // живой отличник: настроен по журналу сильного тестировщика (5 декабря). Думает перед броском, целится с малой ошибкой, часть бросков делает раньше полного фокуса
    human: function (g, dt) { var m = SIM.m; if (g.puck.s !== 'ready') { m.q = null; m.e2 = null; m.hw = null; } if (g.noise > 0 && Math.random() < 0.08) useWord(); simGo(g, 160, 320); if (g.core && g.heat >= 0.4) useCore(); if (simWait(g, dt)) return;
      if (m.hw == null) m.hw = T.hum[0] + Math.random() * T.hum[1]; if (m.hw > 0 && g.clock > 1.5) { m.hw -= dt; return; }
      if (m.q == null) { m.q = Math.random(); m.e2 = (Math.random() - 0.5) * T.hum[2]; } simHold(simAim(g, true) + m.e2); if (((m.q > T.hum[3] ? g.wasFull : g.breath >= 0.7) && inZone()) || g.clock < 1.5) simFire(false); },
    // крепкий игрок: похож на сильного живого тестера. Целится с ошибкой, иногда бросает, не дождавшись полного выдоха, не ждёт открытую линию
    solid: function (g, dt) { var m = SIM.m; if (g.puck.s !== 'ready') { m.q = null; m.e2 = null; m.hw = null; } if (g.noise > 0 && Math.random() < 0.04) useWord(); simGo(g, 160, 300); if (g.core && g.heat >= 0.4) useCore(); if (simWait(g, dt)) return;
      if (m.hw == null) m.hw = T.botLag[0] + Math.random() * T.botLag[1]; if (m.hw > 0 && g.clock > 1.5) { m.hw -= dt; return; }
      if (m.q == null) { m.q = Math.random(); m.e2 = (Math.random() - 0.5) * T.botErr; } simHold(simAim(g, m.q > T.botDumb) + m.e2); if (((m.q > 0.45 || g.heat >= 0.3 ? g.wasFull : g.breath >= 0.7) && (inZone() || m.q < 0.12)) || g.clock < 1.5) simFire(false); },
    // паникёр: играет как отличник, но девять секунд после пропущенной только щёлкает
    panicker: function (g, dt) { var lg = g.rivGoals[g.rivGoals.length - 1], pan = lg && g.T - lg.at < 9; simGo(g, 160, 320); if (simWait(g, dt)) return; if (pan) return simFire(true); simHold(simAim(g, true)); if ((g.wasFull && inZone()) || g.clock < 1.5) simFire(false); }
  };
  function simRun(id, bot, cfg) {
    var keepS = S, keepView = view, keepG = G, keepM = M; SIM = { ix: 0, iy: 0, man: false, m: {}, log: {}, result: null, cx: cfg && cfg.cx, cy: cfg && cfg.cy, sx: cfg && cfg.sx };
    S = blank(); S.sound = false; S.role = 'F'; S.num = '9'; S.values = ['Упорство', 'Ответственность', 'Радость игры']; S.core = id >= 2; S.taught = true; S.done = { 1: true }; S.fix = id === 4; S.pre = {}; S.reset = { g: 'x', w: 'Здесь' }; if (id > 4) { S.trust = 1; S.room = 1; S.form = 1; S.rep = 0; }
    if (cfg) for (var k in cfg) if (k in S) S[k] = cfg[k];
    var f = BOTS[bot], dt = 1 / 30, n = 0; startMatch(id);
    while (!SIM.result && G && n++ < 40000) {
      if (G.pause > 0 && G.afterPause && G.pause - dt <= 0) { var fn = G.afterPause; G.afterPause = null; G.pause = 0; G.pauseText = null; fn(); }
      else if (G.stop > 0) G.stop -= dt; else { if (G.pause <= 0 && !simPlay(G, dt, bot)) f(G, dt); update(dt); }
    }
    var r = SIM.result || { hung: true }; r.log = SIM.log; SIM = null; PL = PR = null; S = keepS; view = keepView; G = keepG; M = keepM; return r;
  }
  function simBatch(bot, id, n, cfg) {
    var a = { n: 0, you: 0, riv: 0, win: 0, ot: 0, stars: 0, hot: 0, loss: 0, hung: 0, shots: 0, narrow: 0 };
    for (var i = 0; i < n; i++) { var r = simRun(id, bot, cfg); if (r.hung) { a.hung++; continue; } a.n++; a.you += r.you; a.riv += r.riv; a.win += r.you > r.riv ? 1 : 0; a.ot += r.how ? 1 : 0; a.stars += r.stars; a.hot += r.hot; a.shots += r.shots; a.narrow += r.narrow;
      a.loss += (r.log['miss:steal'] || 0) + (r.log['miss:poke'] || 0) + (r.log['miss:icept'] || 0) + (r.log['miss:late'] || 0); }
    return a;
  }
  window.__T = T; window.__simRun = simRun; window.__ice = function () { return !!ICE && ICE.ph; }; window.__fight = function () { if (G) { G.fightDone = false; fightStart(); } };
  var KMAP = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd' };
  window.addEventListener('keydown', function (e) { if (KMAP[e.code] && view === 'play') { KEYS[KMAP[e.code]] = true; e.preventDefault(); } });
  window.addEventListener('keyup', function (e) { if (KMAP[e.code]) KEYS[KMAP[e.code]] = false; });

