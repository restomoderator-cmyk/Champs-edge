
  /* ---------- Новые уроки путей 2 и 3. Каждый урок: одна механика в одном матче, картинка перед матчем.
     Путь 2: провокатор, туннель, задание вместо счёта, что слышать, призрак ошибки.
     Путь 3: лидер без слов, чёрная работа, перерыв в тихой раздевалке. Плюс обещанное: твой фокус остужает партнёра. ---------- */
  var LS = { 25: 'hear', 26: 'provok', 28: 'tunnel', 30: 'task', 32: 'ghost', 47: 'dirty', 48: 'gesture' }, LSCOOL = { 36: 1, 44: 1, 50: 1 };
  var LSRULE = {
    provok: ['lsProvok', 'Новое: провокатор. Он зацепит тебя нарочно. Ответишь: удалят обоих. Нажмёшь «Удержаться» или замрёшь в фокусе: удалят только его.'],
    tunnel: ['lsTunnel', 'Новое: туннель. Под давлением края льда темнеют, и партнёра не видно. Полный фокус возвращает обзор.'],
    task: ['lsTask', 'Новое: задание вместо счёта. Табло закрыто. Твоё дело на матч: шесть бросков в полном фокусе.'],
    hear: ['lsHear', 'Новое: что слышать. Трибуны кричат красным, тренер говорит белым. Дождись белой реплики и нажми кнопку «УСЛЫШАТЬ ТРЕНЕРА» слева: голова остынет. На красный крик кнопку не нажимай: голова нагреется. Попытка одна. Гул трибун убирают два быстрых нажатия левым пальцем, как раньше.'],
    ghost: ['lsGhost', 'Новое: призрак ошибки. Пропущенная шайба едет за тобой и греет голову, пока не сделаешь полный фокус.'],
    gesture: ['lsGesture', 'Новое: лидер без слов. Партнёр опустил голову: нажми дважды левым пальцем. Стук клюшкой поднимает его быстрее слов.'],
    dirty: ['lsDirty', 'Новое: чёрная работа. Давление высокое: жми «Лечь под бросок». Больно, зато вся пятёрка остывает.'],
    mcool: ['mcool', 'Над партнёром его голова, и греется она быстрее твоей. Пока ты держишь фокус, остывает и он.'] };
  function lsPath(m) { return typeof pxPath === 'function' && m && m.id > 20 ? pxPath(m.id) : 1; }
  function lsOf(m) { return lsPath(m) > 1 ? LS[m.id] || null : null; }
  function lsCool(m) { return lsPath(m) > 1 && !!LSCOOL[m.id]; }
  // картинка к матчу путей 2 и 3: новый урок или то, чем этот матч отличается
  var LSAUTO = { so: 'Один на один с вратарём. Одна попытка.', pp: 'Вы в большинстве: пас быстрее, на тебя никто не идёт.', pk: 'Вы в меньшинстве: шайбу ждать дольше, потеря дорогая.', empty: 'Ведёшь перед концовкой: вратаря снимут, давление вырастет.', tired: 'Ты устал: фокус набирается дольше.',
    mate: 'Голова партнёра горячая: пас не дойдёт. Твой гол её остужает.', noise: 'Трибуны гудят, прицел дрожит: нажми дважды левым пальцем.', hold: 'Голова тёплая с первой секунды: начни с фокуса.', mirror: 'Вратарь идёт за прицелом: поймал фокус, сдвинь и сразу бей.', clock: 'Вратарь замирает у штанги: бей в дальний угол, пока стоит.' };
  function lsRule(m) { if (lsPath(m) < 2) return null; var k = lsOf(m); if (k) return LSRULE[k]; if (lsCool(m)) return LSRULE.mcool;
    var a = m.onlySO ? 'so' : m.sit && m.sit[0] === m.sit[1] && m.sit[1] === m.sit[2] && m.sit[0] ? m.sit[0] : m.emptyNet ? 'empty' : m.tired ? 'tired' : m.mateHead ? 'mate' : m.noise ? 'noise' : m.startHeat ? 'hold' : (m.rival === 'Двойник' || m.rival === 'Зеркало') ? 'mirror' : m.rival === 'Часы' ? 'clock' : null;
    return a && LSAUTO[a] ? [a, LSAUTO[a], 1] : null; }
  // после матча-урока одна строка на итоге: что это был за приём и где он пригодится
  var LSWHY = { hear: 'В шуме важен один голос. Ты учился слышать тренера: пригодится на любом выезде, где трибуны кричат против тебя.',
    provok: 'На зацеп отвечают фокусом, а не ударом. Пригодится каждый раз, когда соперник лезет нарочно: удалят его, а не тебя.',
    tunnel: 'Под давлением взгляд сужается, и партнёра не видно. Полный фокус возвращает обзор: пригодится в концовках и в плей-офф.',
    task: 'Счёт не в твоих руках, а своё дело в твоих. Задание на матч держит голову холодной, когда табло против тебя.',
    ghost: 'Пропущенная шайба едет за тобой, пока её не отпустишь. Один полный фокус, и она позади: пригодится после любой ошибки.',
    gesture: 'Партнёра поднимает стук клюшкой, а не речь. Пригодится всегда, когда рядом кто-то опустил голову.',
    dirty: 'Лечь под бросок больно, зато остывает вся пятёрка. Пригодится, когда давят и забить не дают.',
    mcool: 'Твой фокус остужает и партнёра. Пригодится в матчах, где его голова греется быстрее твоей.' };
  function lsWhy(m) { if (SIM || !m) return ''; var k = lsOf(m) || (lsCool(m) ? 'mcool' : null), pv = S.pvk && S.pvk.id === m.id ? S.pvk.r : '';
    if (k === 'provok' && pv === 'fought') return '<p class="line"><b>ЗАЧЕМ ЭТО БЫЛО.</b> На зацеп ты ответил ударом: удалили обоих, доверие тренера упало, третьей звезды нет. Второй ход был на той же карточке: «Удержаться». Тогда удаляют только его.</p>';
    if (k === 'provok' && pv === 'none') return '<p class="line"><b>ЗАЧЕМ ЭТО БЫЛО.</b> Ты не ответил на зацеп, но и не удержался в фокусе: время вышло, судья развёл обоих. За это нет ни награды, ни штрафа, и третьей звезды тоже нет. Нажмёшь «Удержаться»: удалят только его.</p>';
    /* V64: итог урока «что слышать» говорит, сколько раз из скольких герой услышал тренера */
    var hl = k === 'hear' && typeof G !== 'undefined' && G && G.ls && M && M.id === m.id && G.ls.hwN ? G.ls : null, hn = hl ? hl.got || 0 : 0;
    var hs = hl ? ' Сегодня тренер звал тебя сквозь шум ' + hl.hwN + ' ' + lsPl(hl.hwN, 'раз', 'раза', 'раз') + ', ты услышал ' + (hn === hl.hwN ? (hn === 1 ? 'его' : 'каждый раз') : hn ? hn + ' ' + lsPl(hn, 'раз', 'раза', 'раз') : 'ни разу') + '.' : '';
    return k && LSWHY[k] ? '<p class="line"><b>ЗАЧЕМ ЭТО БЫЛО.</b> ' + LSWHY[k] + hs + '</p>' : ''; }
  function lsPl(n, a, b, c) { var d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d >= 2 && d <= 4 && (h < 12 || h > 14) ? b : c; }
  function lsBrief(m) { var r = lsRule(m); return r ? showTag(r[0], r[1]) : ''; }
  // жест: два быстрых нажатия левым пальцем или кнопка в режиме одной руки. true: урок забрал жест себе
  // V62: урок «что слышать» принимает только свою кнопку (btn). Двойное нажатие в этом матче остаётся «своим словом» против гула трибун и попыткой урока не считается
  function lsWord(btn) { var g = G, k = g && M ? lsOf(M) : null, L = g && g.ls; if (!k || !L || g.pause > 0) return false;
    if (k === 'hear' && L.hw) { if (!btn) return false; var w = L.hw.list[L.hw.i]; if (L.hw.end) return true; /* O13: одна попытка на один раз. Результат уже показан, лишние нажатия ничего не считают */
      if (w && w.c) { L.hw.got = true; L.hw.end = g.T + 0.9; L.got = (L.got || 0) + 1; g.cheer = 8; g.heat = Math.max(0, g.heat - 0.15); say('УСЛЫШАЛ', '#2ce8f5', 1.8, 'ТРЕНЕР: «' + w.t.toUpperCase() + '». ГОЛОВА ОСТЫЛА'); SFX.full(); buzz(15); log(M.id, 'ls_hear', { ok: 1 }); }
      else if (w) { L.hw.bad = true; L.hw.end = g.T + 1.8; heatUp(0.05, 'noise'); say('НЕ ВЫШЛО', '#e43b44', 2.8, L.hw.i < lsHearAt(L.hw) ? 'ТЫ НАЖАЛ КНОПКУ НА КРИК ТРИБУН. ТРЕНЕР ЕЩЁ НЕ ГОВОРИЛ: ЖДИ БЕЛУЮ РЕПЛИКУ' : 'ТЫ НАЖАЛ КНОПКУ НА КРИК ТРИБУН, А ТРЕНЕР ГОВОРИЛ: «' + lsHearT(L.hw).toUpperCase() + '»'); SFX.bad(); log(M.id, 'ls_hear', { ok: 0 }); } return true; }
    if (k === 'gesture' && L.gw > 0) { L.gw = 0; L.up = 4; L.gn = (L.gn || 0) + 1; g.mheat = Math.max(0, g.mheat - 0.4); say('ПАРТНЁР ПОДНЯЛ ГОЛОВУ', '#63c74d', 1.6, 'ЖЕСТ СИЛЬНЕЕ СЛОВ'); SFX.full(); buzz([15, 30, 15]); log(M.id, 'ls_gesture', { ok: 1 }); return true; }
    return false; }
  function lsHearAt(hw) { for (var i = 0; i < hw.list.length; i++) if (hw.list[i].c) return i; return -1; }
  function lsHearT(hw) { var i = lsHearAt(hw); return i < 0 ? '' : hw.list[i].t; }
  function lsDirty() { return lsOf(M) === 'dirty' || (typeof r12Block === 'function' && r12Block(G)); } /* круг 12: кнопка есть в любом меньшинстве пути 3 и в концовке при перевесе в шайбу */
  function lsBtnOn() { var g = G; if (!g || !M || g.fight || g.pause > 0 || g.so || g.r12b) return null; var k = lsOf(M), L = g.ls || {};
    if (lsDirty() && g.press >= 0.6 && !(L.cd > 0)) return ['ЛЕЧЬ ПОД', 'БРОСОК'];
    if (k === 'hear' && L.hw && !L.hw.end) return ['УСЛЫШАТЬ', 'ТРЕНЕРА', !(L.hw.list[L.hw.i] && L.hw.list[L.hw.i].c)]; /* третье поле: сейчас кричат трибуны, кнопка серая и не мигает */
    if (k === 'gesture' && L.gw > 0) return ['СТУКНУТЬ', 'КЛЮШКОЙ'];
    if (S.one && g.noise > 0) return ['ТВОЁ', 'СЛОВО'];
    return null; }
  var LSB = { x: function () { return S.lefty ? W - 118 + EX : 10 - EX; }, y: 342, w: 108, h: 44 };
  function lsTap(q) { var g = G, b = lsBtnOn(); if (!b || !(q[0] > LSB.x() && q[0] < LSB.x() + LSB.w && q[1] > LSB.y && q[1] < LSB.y + LSB.h)) return false; var L = g.ls || (g.ls = {});
    if (lsDirty() && g.press >= 0.6 && !(L.cd > 0)) { g.press = Math.max(0, g.press - 0.35); g.heat = Math.min(1, g.heat + 0.06); L.cd = 10; L.five = 3; L.n = (L.n || 0) + 1; if (M.mateHead) g.mheat = Math.max(0, g.mheat - 0.2); g.cheer = 6; g.shake = 0.2; say('ЛЁГ ПОД БРОСОК', '#63c74d', 1.6, 'ПЯТЁРКА ОСТЫЛА: ФОКУС БЫСТРЕЕ'); SFX.post(); buzz([30, 20, 30]); log(M.id, 'ls_dirty', { n: L.n }); }
    else if (!lsWord(true)) useWord(); return true; }
  function lsFight(kind, f) { if (G && M && !SIM) { G.provHeld = kind === 'walk' && !!f && f.calm >= 1.3; S.pvk = { id: M.id, r: kind !== 'walk' ? 'fought' : G.provHeld ? 'held' : 'none' }; }
    if (G && M && lsOf(M) === 'provok' && kind !== 'walk') log(M.id, 'ls_provok', { ok: 0 });
    if (G && M && lsOf(M) === 'provok' && kind === 'walk' && f && f.calm >= 1.3) { G.ls = G.ls || {}; G.ls.pp = 12; G.ls.ppSay = true; log(M.id, 'ls_provok', { ok: 1 }); } }
  function lsRivGoal(g) { var k = lsOf(M), L = g.ls || (g.ls = {}); if (k === 'ghost') { L.gh = true; L.ghT = 0; } if (k === 'gesture' && !SIM && !(L.gw > 0)) { g.mheat = Math.min(1, g.mheat + 0.1); L.gw = 4; L.up = 0; L.down = 0; } }
  function lsMiss(kind) { var g = G, k = g && M ? lsOf(M) : null; if (k === 'gesture' && kind === 'badpass' && !SIM) { var L = g.ls || (g.ls = {}); if (!(L.gw > 0)) { L.gw = 4; L.up = 0; L.down = 0; } } }
  // V66: тренировка без соперника. Включается флагом матча solo: true или record: true у матчей путей 2-3
  function soloOn() { return !SIM && !!M && !!G && !G.daily && (!!M.solo || (typeof uiTrain === 'function' && uiTrain())); }
  function soloGoal() { return M.topGoal || 5; }
  function soloTick(g) { if (!PL && !KEYS.l && !KEYS.r && !KEYS.u && !KEYS.d) { g.ax = 0; g.ay = 0; } /* на тренировке герой без касания стоит, а не катится сам */ if (g.mate) g.mate.x = g.mate.x < 160 ? -EX - 70 : W + EX + 70; g.playNext = null; g.playAnn = false; g.zoneNext = false; g.ch = null; if (g.defs.length) g.defs = []; g.shadow = false; g.shadowMsg = 0; if (g.streak >= 2) g.streak = 0; g.know = 0; g.press = 0;
    if (!g.soloOk && g.tops >= soloGoal()) { g.soloOk = 1; g.cheer = 8; say('ЦЕЛЬ ВЗЯТА', '#63c74d', 2.2, 'ИДЕАЛЬНЫХ БРОСКОВ: ' + g.tops + '. МОЖНО ЕЩЁ'); SFX.full(); } }
  function soloDraw(g) { if (g.so || g.pause > 0 || g.cn || g.dk) return; var n = g.tops || 0, ok = n >= soloGoal(); cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'top'; R(OUT, W / 2 - 116, 6, 232, 22); R(ok ? '#63c74d' : '#262b44', W / 2 - 114, 8, 228, 18); cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = ok ? OUT : '#fee761'; cx.fillText(tr('ИДЕАЛЬНЫХ: ' + n + ' ИЗ ' + soloGoal()), W / 2, 12, 222); cx.restore(); }
  function lsTick(g, dt) {
    if (soloOn()) soloTick(g);
    if (M.mateHead && lsCool(M) && g.breathing && g.mheat > 0) { g.mheat = Math.max(0, g.mheat - 0.25 * dt); g.mcoolT = 0.4; if (!g.mcoolSaid && !SIM && g.mheat >= 0.3 && g.msgT <= 0) { g.mcoolSaid = true; say('ПАРТНЁР ОСТЫВАЕТ', '#2ce8f5', 1.6, 'ТВОЙ ФОКУС ОСТУЖАЕТ И ЕГО'); } }
    if (g.mcoolT > 0) g.mcoolT -= dt;
    if (g.ls && g.ls.lkSeg != null && g.seg !== g.ls.lkSeg) { g.ls.lkSeg = null; g.lsK = 1; }
    var k = lsOf(M); if (!k) return; var L = g.ls || (g.ls = {}), full = g.wasFull && !L.wf; L.wf = !!g.wasFull; if (g.so || g.soPend) return;
    if (k === 'provok') {
      if (!SIM && !S.nofight && !g.fightDone && !g.fight && g.seg >= 1 && g.t > 5 && g.segLen - g.t > 14 && g.puck.s !== 'fly' && !g.cele) fightStart();
      if (L.ppSay && !g.fight) { L.ppSay = false; g.pause = 4.8; g.pauseHold = false; g.pauseText = ['ЕГО УДАЛИЛИ', 'Ты не ответил. Судья увидел только его. Двенадцать секунд вы в большинстве: соперник давит вдвое слабее.', 'lsProvok']; }
      if (L.pp > 0) { L.pp -= dt; g.lsK = 0.45; if (L.pp <= 0) { g.lsK = 1; if (!SIM) say('СОСТАВЫ РАВНЫ', '#fee761', 1.4, 'ЕГО ВЫПУСТИЛИ'); } } }
    else if (k === 'tunnel') { if (L.clear > 0) L.clear -= dt; var want = (g.press > 0.5 || g.heat >= 0.5) && !(L.clear > 0) ? 1 : 0; L.tk = (L.tk || 0) + (want - (L.tk || 0)) * Math.min(1, dt * (want ? 0.9 : 3.5));
      if (full) { if (L.tk > 0.3 && !SIM) say('ОБЗОР ВЕРНУЛСЯ', '#2ce8f5', 1.3, 'ПОЛНЫЙ ФОКУС РАСКРЫВАЕТ ЛЁД'); L.clear = 7; }
      if (L.tk > 0.5 && !L.said && !SIM) { L.said = true; say('ТУННЕЛЬ', '#e43b44', 2, 'ПОЛНЫЙ ФОКУС ВЕРНЁТ ОБЗОР'); } }
    else if (k === 'task') { if (!SIM && els && els.you && els.you.style && els.you.style.visibility !== 'hidden') { els.you.style.visibility = 'hidden'; els.riv.style.visibility = 'hidden'; }
      if (L.doneT > 0) L.doneT -= dt;
      if (!L.done && g.breathShots >= 6) { L.done = true; g.cheer = 10; if (!SIM) { L.doneT = 3; say('ЗАДАНИЕ СДЕЛАНО', '#63c74d', 2.4, 'ЭТО ТРЕТЬЯ ЗВЕЗДА. СЧЁТ УВИДИШЬ В КОНЦЕ'); SFX.full(); } log(M.id, 'ls_task'); } }
    else if (k === 'hear' && !SIM) { if (L.next == null) L.next = g.T + 7;
      if (!L.hw && g.T >= L.next && g.pause <= 0 && !g.fight && !g.cn && !g.dk && !g.calm && !g.inner && !g.dedSc) { var J = ['МАЗИЛА!', 'ДОМОЙ!', 'КУДА ТЫ БЬЁШЬ!', 'СЛАБАК!', 'УУУУ!', 'НЕ ТВОЙ ДЕНЬ!'], C = ['Жди угол', 'Не спеши', 'Голову выше', 'Сначала фокус'], ci = 1 + Math.floor(Math.random() * 2), list = [];
        /* O13: сначала один или два крика трибун, потом слово тренера. Тренер первым не говорит: есть время понять, что началось */
        for (var i = 0; i <= ci; i++) list.push(i === ci ? { c: 1, t: C[Math.floor(Math.random() * C.length)] } : { t: J[Math.floor(Math.random() * J.length)] }); L.hw = { list: list, i: 0, t: 0 }; L.hwN = (L.hwN || 0) + 1; if (g.bark) g.bark.t = 0; g.barkCd = Math.max(g.barkCd || 0, 8); g.dedT = 0; }
      if (L.hw) { var hw = L.hw, hc = hw.list[hw.i]; hw.t += dt; if (hw.end) { if (g.T >= hw.end) { L.hw = null; L.next = g.T + 13 + Math.random() * 5; } }
        else if (hw.t >= (hc && hc.c ? 2.6 : 1.5)) { if (hc && hc.c) { hw.end = g.T + 1.6; hw.miss = true; say('ТРЕНЕРА НЕ УСЛЫШАЛ', '#feae34', 2.6, 'ОН ГОВОРИЛ: «' + hc.t.toUpperCase() + '». ЖМИ, ПОКА РЕПЛИКА БЕЛАЯ'); log(M.id, 'ls_hear', { ok: 0, miss: 1 }); } else { hw.t = 0; hw.i++; if (hw.i >= hw.list.length) { L.hw = null; L.next = g.T + 13 + Math.random() * 5; } } } } }
    else if (k === 'ghost') { if (L.gh) { L.ghT += dt; if (!SIM && g.heat < 0.75) g.heat = Math.min(0.75, g.heat + 0.015 * dt); if (!L.ghSaid && !SIM && L.ghT > 1.7 && g.msgT <= 0.1) { L.ghSaid = true; /* V91: объяснение сразу, как сойдёт надпись о пропущенной */ say('ПРИЗРАК ОШИБКИ', '#c0cbdc', 2, 'ПОЛНЫЙ ФОКУС ЕГО ОТПУСТИТ'); }
        if (full) { L.gh = false; L.ghOut = 0.8; g.heat = Math.max(0, g.heat - 0.1); if (!SIM) { say('ОТПУСТИЛ', '#2ce8f5', L.ghSaid ? 1.4 : 2.4, L.ghSaid ? 'ПРОПУЩЕННАЯ ОСТАЛАСЬ В ПРОШЛОМ' : 'ЭТО БЫЛ ПРИЗРАК ОШИБКИ: ПОЛНЫЙ ФОКУС ЕГО ОТПУСКАЕТ'); L.ghSaid = true; } log(M.id, 'ls_ghost', { sec: +L.ghT.toFixed(1) }); } } if (L.ghOut > 0) L.ghOut -= dt; }
    else if (k === 'gesture') { if (L.gw > 0) { L.gw -= dt; if (L.gw <= 0) { L.down = 4; g.mheat = Math.min(1, g.mheat + 0.12); log(M.id, 'ls_gesture', { ok: 0 }); } } if (L.up > 0) L.up -= dt; if (L.down > 0) L.down -= dt; }
    else if (k === 'dirty') { if (L.cd > 0) L.cd -= dt; if (L.five > 0) L.five -= dt; if (g.press >= 0.6 && !L.said && !SIM) { L.said = true; say('ЧЁРНАЯ РАБОТА', '#fee761', 2, 'КНОПКА СЛЕВА: ЛЕЧЬ ПОД БРОСОК'); } }
  }
  function lsBubble(t, x, y, col, tag) { cx.font = '10px "Press Start 2P", monospace'; cx.textAlign = 'left'; var tgw = tag ? Math.round(cx.measureText(tr(tag)).width) + 10 : 0, w = Math.round(cx.measureText(tr(t)).width) + 12 + tgw; x = Math.max(4 - EX, Math.min(W + EX - w - 4, x)); y = u3Y(x - 2, y - 2, w + 4, 24, 1) + 2; if (y < -99) { cx.textAlign = 'center'; return; } R(OUT, x - 2, y - 2, w + 4, 24); R(col, x, y, w, 20); if (tag) { R('#e43b44', x, y, tgw, 20); cx.fillStyle = '#ffffff'; cx.fillText(tr(tag), x + 5, y + 5); } cx.fillStyle = tag ? OUT : '#ffffff'; cx.fillText(tr(t), x + 6 + tgw, y + 5); cx.textAlign = 'center'; }
  // рисуется поверх льда, в координатах экрана
  function lsBtnDraw(g, b) { var bl = Math.floor(g.T * 4) % 2; cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'top'; R(OUT, LSB.x() - 3, LSB.y - 3, LSB.w + 6, LSB.h + 6); R(b[2] ? '#8b9bb4' : bl ? '#fee761' : '#ffffff', LSB.x(), LSB.y, LSB.w, LSB.h); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(tr(b[0]), LSB.x() + LSB.w / 2, LSB.y + 11); cx.fillText(tr(b[1]), LSB.x() + LSB.w / 2, LSB.y + 25); cx.restore(); }
  // V83: темнота «туннеля» ложится на лёд ДО кнопок, реплик, полосы задания и подсказок (кадр зовёт её раньше них), поэтому ничего из этого не закрывает
  function lsTunnel(g) { var k = lsOf(M), L = g.ls; if (k !== 'tunnel' || !L || g.so || !(L.tk > 0.02)) return false;
    var tw = Math.round((W / 2 - 46 + EX) * L.tk), gr = cx.createLinearGradient(-EX, 0, -EX + tw, 0); gr.addColorStop(0, 'rgba(14,12,24,.97)'); gr.addColorStop(0.75, 'rgba(14,12,24,.9)'); gr.addColorStop(1, 'rgba(14,12,24,0)'); cx.fillStyle = gr; cx.fillRect(-EX, 0, tw, H);
    var gr2 = cx.createLinearGradient(W + EX, 0, W + EX - tw, 0); gr2.addColorStop(0, 'rgba(14,12,24,.97)'); gr2.addColorStop(0.75, 'rgba(14,12,24,.9)'); gr2.addColorStop(1, 'rgba(14,12,24,0)'); cx.fillStyle = gr2; cx.fillRect(W + EX - tw, 0, tw, H); g.tunDrawn = (g.tunDrawn || 0) + 1; return true; }
  function lsDraw(g) { var cam = WH() > H && g.cam != null ? Math.round(g.cam) : 0, i;
    if (soloOn()) soloDraw(g);
    if (M.mateHead && g.mcoolT > 0 && g.mate) { var my0 = g.mate.y - cam; cx.strokeStyle = '#2ce8f5'; cx.lineWidth = 2; cx.strokeRect(g.mate.x - 21, my0 - 41, 42, 12); if (Math.floor(g.T * 6) % 2) { R('#2ce8f5', g.mate.x - 26, my0 - 46, 3, 3); R('#2ce8f5', g.mate.x + 23, my0 - 34, 3, 3); } }
    var k = lsOf(M), L = g.ls; if (!k || !L || g.so) { var b0 = !g.so && lsBtnOn(); if (b0) lsBtnDraw(g, b0); return; }
    if (k === 'task' && !(L.done && !(L.doneT > 0))) { var n = Math.min(6, g.breathShots || 0); R(OUT, W / 2 - 116, 6, 232, 22); R(L.done ? '#63c74d' : '#262b44', W / 2 - 114, 8, 228, 18); cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = L.done ? OUT : '#fee761'; cx.fillText(tr('ЗАДАНИЕ: ' + n + ' ИЗ 6 В ФОКУСЕ'), W / 2, 12, 222); }
    if (k === 'hear' && L.hw && L.hw.list[L.hw.i]) { var w = L.hw.list[L.hw.i], u = L.hw.t / 1.5, hd = !!L.hw.end, hb = Math.floor(g.T * 4) % 2;
      /* O13: верхняя строка прямо говорит, что делать сейчас; крик трибун красной строкой в зоне подсказки, слово тренера белой репликой в зоне реплики */
      if (u3Is('top', 'ls')) u3Line(tr(hd ? (L.hw.got ? 'УСЛЫШАЛ ТРЕНЕРА' : L.hw.miss ? 'ТРЕНЕР УЖЕ СКАЗАЛ' : 'ЭТО БЫЛИ ТРИБУНЫ') : w.c ? 'ГОВОРИТ ТРЕНЕР: ЖМИ «УСЛЫШАТЬ»' : 'КРИЧАТ ТРИБУНЫ: КНОПКУ НЕ ЖМИ'), U3TOP, hd ? '#262b44' : w.c ? (hb ? '#fee761' : '#ffffff') : '#9e2835', hd ? '#c0cbdc' : w.c ? OUT : '#ffffff');
      if (w.c && !L.hw.bad) lsBubble(w.t.toUpperCase(), 8 - EX + Math.min(1, u * 5) * 16, U3SAY + 6, '#ffffff', typeof pxWho === 'function' ? pxWho(M.id, 'ДЕД') : 'ДЕД'); else if (!w.c && !hd) u3Hint('hear', '«' + tr(w.t) + '»', '#9e2835', '#ffffff'); cx.textAlign = 'center'; }
    if (k === 'ghost' && (L.gh || L.ghOut > 0)) { var a = L.gh ? 0.7 + 0.15 * Math.sin(g.T * 4) : Math.max(0, L.ghOut / 0.8) * 0.6, gx = Math.max(44 - EX, g.px - 40 + Math.sin(g.T * 2) * 6), gy = g.py - cam - 24 + Math.cos(g.T * 2.6) * 4 - (L.gh ? 0 : (0.8 - L.ghOut) * 40); cx.globalAlpha = a; gy -= 6; R(OUT, gx - 21, gy - 14, 42, 27); R('#c0cbdc', gx - 18, gy - 11, 36, 17); R('#e43b44', gx - 18, gy - 11, 36, 6); R(OUT, gx - 6, gy - 2, 12, 4); /* V91: призрак в полтора раза крупнее */ cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#c0cbdc'; cx.fillText(tr('ПРОПУСТИЛ'), gx, gy - 25); cx.globalAlpha = 1; }
    if (k === 'gesture' && g.mate) { var mx = g.mate.x, my = g.mate.y - cam; if (L.gw > 0) { R(OUT, mx - 8, my - 60, 16, 14); R('#c0cbdc', mx - 6, my - 58, 12, 4); R('#c0cbdc', mx - 3, my - 54, 6, 4); R('#c0cbdc', mx - 1, my - 50, 2, 2); if (!S.one && Math.floor(g.T * 3) % 2) { u3Hint('gesture', hands('ДВАЖДЫ ЛЕВЫМ: СТУКНИ КЛЮШКОЙ'), '#262b44', '#fee761'); cx.textAlign = 'center'; } }
      else if (L.up > 0) { R(OUT, mx - 8, my - 62, 16, 14); R('#63c74d', mx - 1, my - 60, 2, 2); R('#63c74d', mx - 3, my - 58, 6, 4); R('#63c74d', mx - 6, my - 54, 12, 4); if (L.up > 3.2) for (i = 0; i < 3; i++) R('#fee761', g.px + 14 + i * 5, g.py - cam + 16 - (i % 2) * 5, 3, 3); }
      else if (L.down > 0) { R(OUT, mx - 8, my - 60, 16, 14); R('#e43b44', mx - 6, my - 58, 12, 4); R('#e43b44', mx - 3, my - 54, 6, 4); R('#e43b44', mx - 1, my - 50, 2, 2); } }
    if (k === 'dirty' && L.five > 0) { for (i = 0; i < 5; i++) { var on = (3 - L.five) * 3 > i; R(OUT, W / 2 - 62 + i * 25, 6, 23, 10); R(on ? '#63c74d' : '#e43b44', W / 2 - 60 + i * 25, 8, on ? 8 : 16, 6); } }
    if (k === 'provok' && L.pp > 0) { R(OUT, W / 2 - 70, 6, 140, 22); R('#63c74d', W / 2 - 68, 8, 136, 18); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(tr('ЕГО УДАЛИЛИ: ' + Math.ceil(L.pp) + ' С'), W / 2, 13); }
    var b = lsBtnOn(); if (b) lsBtnDraw(g, b);
  }
  // перерыв: тихая раздевалка. Один раз за путь 3, когда горим в две шайбы, или в матче 54
  function lsLocker(ns) { if (SIM || !M || !G || G.lsLk || lsPath(M) !== 3 || ns < 1 || ns > 2 || S.lk) return false; if (!(G.riv - G.you >= 2 || (M.id === 54 && ns === 1))) return false;
    var dn = G.riv > G.you; G.lsLk = true; S.lk = 1; save(); pick.lk = { ns: ns }; view = 'locker'; log(M.id, 'ls_locker');
    screen('ПЕРЕРЫВ', '<span class="tag">РАЗДЕВАЛКА · СЧЁТ ' + G.you + ':' + G.riv + '</span><h1 class="h1">В РАЗДЕВАЛКЕ ТИХО</h1>' + showTag('lsLocker', dn ? 'Все смотрят в пол. Говорить никто не хочет. Сделай одно дело, без слов.' : 'Счёт держится, но никто не говорит: все устали. Сделай одно дело, без слов.') +
      [['ПРОЙТИ ПО КРУГУ И СТУКНУТЬ КАЖДОГО ПО ЩИТКАМ'], ['СЕСТЬ РЯДОМ С САМЫМ МЛАДШИМ'], [dn ? 'СМОТРЕТЬ В ПОЛ, КАК ВСЕ' : 'СИДЕТЬ МОЛЧА, КАК ВСЕ']].map(function (o, i) { return '<button class="opt" type="button" data-act="lsl" data-i="' + i + '"><b>' + o[0] + '</b></button>'; }).join(''), ''); return true; }
  function lsLockerPick(i) { var g = G, lk = pick.lk || { ns: 1 }, L = g.ls || (g.ls = {}), t; lk.i = i;
    if (i === 0) { g.mheat = Math.max(0, (g.mheat || 0) - 0.3); S.room = Math.min(3, (S.room || 0) + 1); L.lkK = 0.85; t = 'Пять стуков по щиткам. Головы поднялись у всех. Следующий период соперник давит слабее: вас снова пятеро.'; }
    else if (i === 1) { g.mheat = Math.max(0, (g.mheat || 0) - 0.6); t = 'Ты сел рядом и ничего не сказал. Он выдохнул. Его голова холодная: пас от него дойдёт.'; }
    else { g.heat = Math.max(0, g.heat - 0.15); g.mheat = Math.min(1, (g.mheat || 0) + 0.15); t = 'Ты остыл сам. Раздевалка осталась как была, а младший греется дальше.'; }
    save(); log(M.id, 'ls_locker_pick', { i: i });
    screen('ПЕРЕРЫВ', '<span class="tag">РАЗДЕВАЛКА</span>' + showTag('lsLk' + i, t), '<button class="btn" type="button" data-act="lslgo">НА ЛЁД ▶</button>'); }
  function lsLockerGo() { var lk = pick.lk || { ns: 1 }, L = G.ls || (G.ls = {}); rebuildMatchDom(); between(lk.ns); if (L.lkK) { G.lsK = L.lkK; L.lkSeg = lk.ns; L.lkK = 0; } }
  // картинки уроков
  function shBars(c, n, f) { for (var i = 0; i < n; i++) { var h = f(i); shBox(c, 36 + i * 52, 22, 44, 10, '#262b44'); shN(c, function (R) { R(h >= 0.66 ? '#e43b44' : h >= 0.33 ? '#feae34' : '#63c74d', 36 + i * 52, 22, Math.max(4, Math.round(44 * h)), 10); }); } }
  function shRoom(c) { shN(c, function (R) { R('#3a4466', 4, 4, SHW - 8, 160); R('#262b44', 4, 120, SHW - 8, 44); R('#b86f50', 4, 108, SHW - 8, 10); R('#743f39', 4, 118, SHW - 8, 3); for (var i = 0; i < 6; i++) R('#5a6988', 12 + i * 52, 40, 36, 60); }); }
  function shDbl(c, x, y, t, a) { shFin(c, x, y, (t > a && t < a + 0.13) || (t > a + 0.3 && t < a + 0.43)); shTap(c, x, y, shK(t, a + 0.13, a + 0.45)); shTap(c, x, y, shK(t, a + 0.43, a + 0.85)); }
  SHOWS.lsProvok = [8, function (c, t) { var h2 = t >= 4, u = h2 ? t - 4 : t, k = shK(u, 0.2, 0.9), hit = u > 0.9, cool = h2 ? shK(u, 1.3, 2.6) : 0, boxed = u > (h2 ? 2.7 : 2.0); shGk(c, 66);
    shBox(c, 10, 50, 96, 54, '#262b44'); if (boxed) { shMan(c, 34, 33, '#3a4466'); if (!h2) shMan(c, 14, 33); }
    if (!boxed) shMan(c, shL(124, 100, k) + (hit && u < 1.2 ? Math.sin(u * 60) * 2 : 0), shL(30, 50, k), '#3a4466'); if (!boxed || h2) shMan(c, 88 + (hit && u < 1.2 ? Math.sin(u * 50) * 2 : 0), 52);
    if (!boxed || h2) shHeat(c, hit ? shL(0.9, 0.15, cool) : 0.2, 88, 52);
    if (!h2) { shKey(c, 112, 83, 92, 38, u > 1.5 && u < 1.75 ? '#ffffff' : '#e43b44', 'ОТВЕТИТЬ', 'УДАРОМ'); shFin(c, 112, 86, u > 1.5 && u < 1.75); shTap(c, 112, 86, shK(u, 1.75, 2.2)); if (boxed) shX(c, 30, 30); }
    else { if (u > 1.2 && u < 2.7) shFin(c, 104, 84, true, cool); else shFin(c, 104, 84, false); if (boxed) shT(c, '5 НА 4', 35, 80, '#fee761', 14); } }];
  SHOWS.lsTunnel = [7, function (c, t) { var close = shK(t, 0.3, 2.4), open = shK(t, 3.6, 4.1), tk = close * (1 - open), b = shK(t, 2.6, 3.7); shPress(c, 0.3 + close * 0.5 - open * 0.2); shGk(c, 60); shMan(c, 112, 46); shMan(c, 66, 52); if (t < 4.6) shPuck(c, 70, 57);
    shN(c, function (R) { var w = Math.round(120 * tk); c.fillStyle = 'rgba(14,12,24,.94)'; c.fillRect(4, 4, w, 160); c.fillRect(SHW - 4 - w, 4, w, 160); });
    shFly(c, 70, 57, 108, 51, shK(t, 4.6, 4.9)); if (t >= 4.9 && t < 5.2) shPuck(c, 108, 51); shFly(c, 108, 51, 84, 10, shK(t, 5.2, 5.45)); shGoal(c, shK(t, 5.45, 6.6));
    if (t > 2.5 && t < 4.4) shFin(c, 104, 84, true, b); else shFin(c, 104, 84, false); }];
  SHOWS.lsTask = [6.6, function (c, t) { var n = 3 + (t > 1.45 ? 1 : 0) + (t > 3.05 ? 1 : 0) + (t > 4.65 ? 1 : 0); shGk(c, 63); shMan(c, 70, 50); shShot(c, t, 0.4, { from: 0 }); shShot(c, t, 2.0, { tx: 54, miss: 1 }); shShot(c, t, 3.6);
    shBox(c, 10, 50, 86, 26, '#262b44'); shT(c, '? : ?', 23, 25, '#8b9bb4', 14); shBox(c, 20, 178, 280, 26, n >= 6 ? '#63c74d' : '#262b44'); shT(c, 'ЗАДАНИЕ: ' + n + ' ИЗ 6 В ФОКУСЕ', 70, 81, n >= 6 ? OUT : '#fee761'); }];
  SHOWS.lsHear = [7, function (c, t) { var st = t < 1.6 ? 0 : t < 3.2 ? 1 : t < 5.4 ? 2 : 3, got = t > 4.3; shGk(c, 63); shMan(c, 70, 52); shPuck(c, 74, 57);
    shN(c, function (R) { c.font = '12px "Press Start 2P", monospace'; var who = (typeof pxWho === 'function' ? String(pxWho(25, 'ДЕД')) : 'ДЕД').toUpperCase(); function B(tx, x, y, col, fg, tag) { var tw = tag ? Math.round(c.measureText(tr(tag)).width) + 12 : 0, w = Math.round(c.measureText(tr(tx)).width) + 14 + tw; R(OUT, x - 2, y - 2, w + 4, 28); R(col, x, y, w, 24); if (tag) { R('#e43b44', x, y, tw, 24); shTxt(c, tag, x + tw / 2, y + 6, '#ffffff', 12); } shTxt(c, tx, x + tw + (w - tw) / 2, y + 6, fg, 12); }
      if (st === 0) B('МАЗИЛА!', 60 + Math.round(Math.sin(t * 30) * 2), 60, '#9e2835', '#ffffff'); if (st === 1) B('ДОМОЙ!', 190 + Math.round(Math.sin(t * 30) * 2), 76, '#9e2835', '#ffffff'); if (st === 2) B('ЖДИ УГОЛ', 14, 110, '#ffffff', OUT, who); });
    if (st === 2) shDbl(c, 34, 84, t, 3.9); else shFin(c, 34, 84, false); }];
  SHOWS.lsGhost = [7.4, function (c, t) { var gh = t > 1.4 && t < 5.2, b = shK(t, 3.8, 5.2), h = t < 1.5 ? 0.25 : t < 3.8 ? shL(0.5, 0.72, shK(t, 1.4, 3.8)) : shL(0.72, 0.15, b), mx = 70 + Math.sin(Math.min(t, 3.8) * 1.4) * 14; shGk(c, 63); shMan(c, mx, 50); shPuck(c, mx + 4, 55); shRed(c, shK(t, 0.2, 1.5)); shHeat(c, h, mx, 50);
    if (gh || (t >= 5.2 && t < 5.9)) shN(c, function (R) { var a = gh ? 0.55 : (5.9 - t) / 0.7 * 0.5, X = Math.round((mx - 22) * SHF + Math.sin(t * 3) * 6), Y = Math.round(44 * SHF - (gh ? 0 : (t - 5.2) * 60)); c.globalAlpha = a; R(OUT, X - 12, Y - 8, 24, 16); R('#c0cbdc', X - 10, Y - 6, 20, 9); R('#e43b44', X - 10, Y - 6, 20, 3); c.globalAlpha = 1; });
    if (t > 3.7 && t < 5.3) shFin(c, 104, 84, true, b); else shFin(c, 104, 84, false); }];
  SHOWS.lsGesture = [6.4, function (c, t) { var up = t > 2.9, mh = up ? shL(0.85, 0.2, shK(t, 2.9, 3.8)) : 0.85; shGk(c, 63); shMan(c, 104, 48); shMan(c, 56, 54); shPuck(c, 60, 59);
    shN(c, function (R) { var X = Math.round(104 * SHF), Y = Math.round(48 * SHF); R(OUT, X - 24, Y - 46, 48, 10); R('#262b44', X - 22, Y - 44, 44, 6); R(mh >= 0.66 ? '#e43b44' : mh >= 0.33 ? '#feae34' : '#63c74d', X - 22, Y - 44, Math.round(44 * mh), 6);
      if (!up) { R(OUT, X - 8, Y - 68, 16, 14); R('#c0cbdc', X - 6, Y - 66, 12, 4); R('#c0cbdc', X - 3, Y - 62, 6, 4); R('#c0cbdc', X - 1, Y - 58, 2, 2); } else { R(OUT, X - 8, Y - 70, 16, 14); R('#63c74d', X - 1, Y - 68, 2, 2); R('#63c74d', X - 3, Y - 66, 6, 4); R('#63c74d', X - 6, Y - 62, 12, 4); }
      if (t > 2.4 && t < 3.3 && Math.floor(t * 8) % 2) { R('#fee761', 150, 150, 5, 5); R('#fee761', 160, 142, 5, 5); R('#ffffff', 144, 158, 6, 3); } });
    shDbl(c, 34, 84, t, 2.0); if (!up) shT(c, 'ПАРТНЁР СНИК', 105, 82, '#e43b44'); else shT(c, 'ПОДНЯЛ ГОЛОВУ', 105, 82, '#63c74d'); }];
  SHOWS.lsDirty = [6, function (c, t) { var hit = t > 2.0, pr = hit ? shL(0.85, 0.4, shK(t, 2.0, 2.5)) : shL(0.5, 0.85, shK(t, 0, 1.6)), on = t > 1.0 && !hit, i; shPress(c, pr); shGk(c, 66); shMan(c, 100, 30, '#3a4466'); shMan(c, 70, hit && t < 3.4 ? 58 : 52);
    shFly(c, 96, 36, 72, 54, shK(t, 1.7, 2.0)); if (hit && t < 3.0) shX(c, 72, 46, '#63c74d');
    shKey(c, 28, 83, 100, 38, on ? (Math.floor(t * 5) % 2 ? '#fee761' : '#ffffff') : '#3a4466', 'ЛЕЧЬ ПОД', 'БРОСОК'); shFin(c, 28, 86, t > 1.5 && t < 1.75); shTap(c, 28, 86, shK(t, 1.75, 2.2));
    for (i = 0; i < 5; i++) { var g = hit && (t - 2.2) * 4 > i; shBox(c, 168 + i * 28, 186, 22, 12, '#262b44'); shBox(c, 168 + i * 28, 186, g ? 8 : 18, 12, g ? '#63c74d' : '#e43b44'); } if (hit) shT(c, 'ПЯТЁРКА ОСТЫЛА', 105, 90, '#63c74d'); }];
  function shLk(mode) { return [6, function (c, t) { var i; shRoom(c);
    shBars(c, 5, function (i) { var k = shK(t, 1.2 + i * 0.6, 1.8 + i * 0.6); return mode === 0 ? shL(0.85, 0.25, k) : mode === 1 ? (i === 4 ? shL(0.9, 0.1, shK(t, 1.4, 3.2)) : 0.8) : mode === 2 ? (i === 0 ? shL(0.8, 0.45, shK(t, 1.2, 2.6)) : shL(0.8, 0.95, shK(t, 1.2, 4))) : 0.85; });
    for (i = 0; i < 5; i++) shMan(c, 26 + i * 23, 44 + (i === 4 ? 2 : 0));
    if (mode === 0) { var j = Math.floor((t - 1.2) / 0.6); if (j >= 1 && j <= 4 && Math.floor(t * 8) % 2) shN(c, function (R) { var X = Math.round((26 + j * 23) * SHF); R('#fee761', X - 16, 134, 5, 5); R('#fee761', X - 8, 126, 5, 5); R('#ffffff', X - 20, 142, 6, 3); }); shT(c, t > 3.8 ? 'ВАС СНОВА ПЯТЕРО' : 'СТУК ПО ЩИТКАМ', 70, 80, t > 3.8 ? '#63c74d' : '#fee761'); }
    else if (mode === 1) shT(c, t > 3.2 ? 'ОН ВЫДОХНУЛ' : 'СЕЛ РЯДОМ. МОЛЧА', 70, 80, t > 3.2 ? '#63c74d' : '#fee761');
    else if (mode === 2) shT(c, 'ОСТЫЛ ТОЛЬКО ТЫ', 70, 80, '#e43b44'); else shT(c, 'ВСЕ СМОТРЯТ В ПОЛ', 70, 80, '#c0cbdc'); }]; }
  SHOWS.lsLocker = shLk(3); SHOWS.lsLk0 = shLk(0); SHOWS.lsLk1 = shLk(1); SHOWS.lsLk2 = shLk(2);
  SHOWS.mcool = [6, function (c, t) { var b = shK(t, 1.2, 3.6), h = shL(0.7, 0.15, b), mh = shL(0.9, 0.25, b), hold = t > 1.1 && t < 3.8; shGk(c, 63); shMan(c, 104, 48); shMan(c, 56, 54);
    shN(c, function (R) { var X = Math.round(104 * SHF), Y = Math.round(48 * SHF); R(OUT, X - 24, Y - 46, 48, 10); R('#262b44', X - 22, Y - 44, 44, 6); R(mh >= 0.66 ? '#e43b44' : mh >= 0.33 ? '#feae34' : '#63c74d', X - 22, Y - 44, Math.round(44 * mh), 6);
      if (hold) { c.strokeStyle = '#2ce8f5'; c.lineWidth = 3; c.setLineDash([6, 6]); c.lineDashOffset = -t * 30; c.beginPath(); c.moveTo(56 * SHF + 10, 54 * SHF - 40); c.lineTo(X - 14, Y - 40); c.stroke(); c.setLineDash([]); } });
    shHeat(c, h, 56, 54); if (t < 4.2) shPuck(c, 60, 59); if (hold) shFin(c, 104, 84, true, b); else shFin(c, 104, 84, false); shFly(c, 60, 59, 102, 53, shK(t, 4.2, 4.5)); if (t >= 4.5 && t < 4.8) shPuck(c, 102, 53); shFly(c, 102, 53, 84, 10, shK(t, 4.8, 5.0)); shGoal(c, shK(t, 5.0, 5.9)); if (hold) shT(c, 'ТВОЙ ФОКУС:', 40, 79, '#2ce8f5'); if (hold) shT(c, 'ОСТЫВАЕТ И ОН', 40, 87, '#2ce8f5'); }];
  if (typeof window !== 'undefined') window.__ls = { of: lsOf, rule: lsRule, st: function () { return G && G.ls; }, word: lsWord, tap: lsTap, lb: LSB, pl: function () { return PL; } };
  // путь «Ты теперь Дед»: от чего шкала мальчика падает и растёт
  SHOWS.dedRule = [9, function (c, t) { var st = t < 3 ? 0 : t < 6 ? 1 : 2, u = t - st * 3, v0 = [0.8, 0.55, 0.3][st], v1 = [0.55, 0.3, 0.6][st], v = shL(v0, v1, shK(u, 1.2, 2.2)), i; shGk(c, 63); shMan(c, 70, 52); shPuck(c, 74, 57);
    shBox(c, 20, 174, 280, 12, '#262b44'); shBox(c, 20, 174, Math.round(280 * v), 12, v >= 0.6 ? '#e43b44' : v >= 0.4 ? '#feae34' : '#63c74d');
    if (st === 0) shWord(c, '...', 40, 40);
    else if (st === 1) { shHeat(c, 0.15, 70, 52); for (i = 0; i < 3; i++) if (u > 0.3 + i * 0.3) shStar(c, 96 + i * 12, 40, '#fee761'); }
    else shHeat(c, 0.9, 70, 52); }];
