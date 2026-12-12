  /* ---------- Круг 12, заход 1 (решения владельца 12 декабря): механики матча в пути 3 и финал ----------
     1. Соперник растёт вместе с героем, но чуть слабее: давление в матчах 41-60 зависит от суммы навыков героя (r12Riv).
     2. Метеор: после действия головы кипят у всех, трибуны скандируют втрое дольше, до конца периода партнёры играют без героя.
        Второй Метеор за матч кончается стычкой и предупреждением тренера, третий удалением на полпериода (после круга 13: не поместилось до сирены, досиживается в следующем периоде).
     3. Горячая голова Малого: знак над ним, в выходах он бросает не глядя, может схватить удаление (раз за матч).
     4. «Лечь под шайбу»: кнопка в меньшинстве и в концовке при перевесе в шайбу, раз за матч момент с замедлением и ушибом.
     5. Матч 60: отрыв не больше двух, в конце третьего периода соперник снимает вратаря и сравнивает, овертайм решает выход 2 в 1 (p3-next.js, la*).
     Всё, что меняет игру, написано на экране или в карточке матча. Автопроверка (SIM) играет без кнопок и моментов. */
  var R12A = 0.2, R12PK = { 49: 1, 53: 1, 56: 1 }, R12PV = { 55: 1, 57: 1, 58: 1 }, R12BB = { x: 50, y: 266, w: 220, h: 60 };
  function r12On() { return !!M && !!G && !SIM && typeof pxPath === 'function' && pxPath(M.id) === 3 && !G.daily && !G.night && !M.record; }
  function r12Share() { var s = 0; SKORDER.forEach(function (k) { s += SIM ? SK(k) : (S.sk && S.sk[k]) || 0; }); return Math.min(1, s / (SKORDER.length * 3)); }
  // рост идёт от матча 41 к матчу 50; в плей-офф (55-58, 60) прибавка меньше: там соперник и так сильнее по лестнице сложности
  function r12Base(id) { return id > 40 && id < 59 ? 1 + R12A * r12Share() * (id >= 55 ? 0.8 : 0.6 + 0.4 * Math.min(1, (id - 41) / 9)) : 1; }
  // множитель давления соперника. Вызывается из движка каждый кадр (и у бота тоже)
  function r12Riv(g) {
    if (!M || !(M.id > 40) || M.record || g.daily || g.night) return 1;
    if (g.r12K == null) g.r12K = r12Base(M.id);
    var k = g.r12K, d = g.you - g.riv;
    if (g.metT > g.T) k *= 0.3;
    if (M.id === 60 && g.seg < 3) { if (g.r12sg) return 0; if (d >= 2) k *= 2.4; else if (d === 1) k *= 1.35; }
    return k;
  }
  // матч 60: при перевесе в две шайбы их вратарь берёт всё (значение 2 меняет подпись сейва)
  function r12Cap(g) { return !!M && M.id === 60 && !g.so && g.seg < 3 && g.you - g.riv >= 2; }
  function r12Dt(g, dt) { if (SIM || !g) return dt; if (g.r12b) { g.r12b.rt += dt; return dt * 0.1; } if (g.r12out && g.pause <= 0 && !g.fight) return dt * 2.2; return dt; }
  function r12Coach() { return typeof uiCoachName === 'function' ? uiCoachName() : 'ДЕД'; }
  function r12Say(text, t) { var g = G; if (!g || SIM) return; g.bark = { who: M.flash ? 'ДЕД' : r12Coach(), text: text, t: t || 3.4 }; g.barkCd = 6; }
  // в матче 60 все выкрики идут голосом Деда (флешбеки): реплики партнёров молчат
  function r12Bark(who) { if (!M || !M.flash || SIM) return who; return who === r12Coach() || who === 'ДЕД' ? 'ДЕД' : ''; }
  function r12Free(g) { return !g.so && !g.soPend && !g.fight && g.pause <= 0 && !g.la && !g.calm && !g.inner && !g.dkI && !g.cn && !g.rew && g.lesson >= 9; }
  function r12Block(g) { return r12On() && M.id >= 47 && !g.so && !g.soPend && (g.sit === 'pk' || (g.seg === 2 && g.segLen - g.t <= Math.min(15, g.segLen * 0.5) && g.you - g.riv === 1)); }
  function r12PlayN() { if (!r12On() || !M.mateHead) return 4; var lv = malLv(); return lv >= 4 ? 2 : lv >= 2 ? 3 : 4; }
  function r12Ask() { return r12On() && malLv() >= 3; }
  function r12MalK() { return r12Ask() ? 0.08 * malLv() : 0; }
  // Малой кипит дольше двух с половиной секунд: его бросок в выходе идёт прямо во вратаря
  function r12MateShot(g, pl) { if (!r12On() || !M.mateHead || g.malSelf || !(g.r12mh >= 2.5) || g.mheat < 0.5 || !g.puck) return; g.puck.hotS = true; g.puck.open = false; if (pl) pl.msg = 'МАЛОЙ КИПЕЛ И БРОСИЛ НЕ ГЛЯДЯ: СНАЧАЛА ОСТУДИ ЕГО ФОКУСОМ'; log(M.id, 'r12_matehot', { h: +g.mheat.toFixed(2) }); }
  function r12Pk(g, t, who) { g.r12pk = { t: t, rate: g.rate, sit: g.sit }; g.sit = 'pk'; g.rate *= 1.3; say(who ? 'МАЛОЙ УДАЛЁН' : 'У ВАС УДАЛЕНИЕ', '#e43b44', 2.6, (who ? 'ОН СОРВАЛСЯ НА СОПЕРНИКА. ' : '') + 'МЕНЬШИНСТВО: ' + t + ' СЕКУНД'); SFX.bad(); buzz([30, 20, 30]); log(M.id, 'r12_pk', { who: who ? 'mal' : 'team', t: t }); }
  // круг 13: расплата за Метеор. Сначала короткая карточка «ЦЕНА МЕТЕОРА» (r13-next.js), потом события по одному: трибуны, через три секунды шум, стычка после второго, удаление после третьего.
  // Шесть секунд после карточки «Характер» голову не остужает, соперник в эти секунды не забивает, тренер и партнёры молчат
  // после круга 13 (решение владельца): удаление за третий Метеор длится полпериода. Не поместилось до сирены: остаток герой досиживает в начале следующего периода (в овертайме тоже). Матч кончился: остаток сгорает
  function r12OutLen(g) { return Math.max(6, Math.round(((g && g.segLen) || 24) / 2)); }
  function r12MetAfter(g) {
    var n = g.metN || 1; g.r12met = 0; g.r12mp = 0; g.heat = 1; g.mheat = 1; g.r12no = true; g.chant = 7.8; g.cheer = 8; g.shield = 0; g.shake = 0.3; if (typeof roar === 'function') roar(1); log(M.id, 'r12_met', { n: n });
    g.r13T = g.T + 6; g.r13lock = g.T + 6; g.barkCd = Math.max(g.barkCd || 0, 4.5); if (g.bark) g.bark.t = 0; g.noise = 0; g.dedSeg = g.seg; g.dedT = 0; g.nz = Math.max(g.nz || 0, 12);
    if (n === 1) { say('ТРИБУНЫ СКАНДИРУЮТ: «МЕТЕОР!»', '#fee761', 2.4, 'ГОЛОВЫ КИПЯТ У ВСЕХ'); g.r13nz = g.T + 3; }
    else if (n === 2) { say('ВТОРОЙ МЕТЕОР ЗА МАТЧ', '#e43b44', 2.2, 'СОПЕРНИК ТАКОГО НЕ ПРОЩАЕТ: СЕЙЧАС БУДЕТ СТЫЧКА'); g.r12ft = g.T + 2.4; g.r13nz = -1; }
    else { g.r13nz = 0; var od = r12OutLen(g), ol = Math.max(0, g.segLen - g.t); g.r12out = { seg: g.seg, end: g.t + od, carry: Math.max(0, od - ol) }; playEnd(); g.puck = { s: 'wait' }; PL = PR = null; breathSound(false); g.breathing = false; say('УДАЛЕНИЕ', '#e43b44', 2.8, g.r12out.carry > 0.5 ? 'ТРЕТИЙ МЕТЕОР ЗА МАТЧ: ' + od + ' С НА СКАМЕЙКЕ, ЧАСТЬ ДОСИДИШЬ В СЛЕДУЮЩЕМ ПЕРИОДЕ' : 'ТРЕТИЙ МЕТЕОР ЗА МАТЧ: ' + od + ' С НА СКАМЕЙКЕ ШТРАФНИКОВ'); r12Say('Я тебя предупреждал. Сиди и остывай, команда пока сыграет без тебя.', 4); log(M.id, 'r12_out', { sec: od, carry: Math.round(g.r12out.carry) }); SFX.bad(); buzz([60, 40, 60]); }
  }
  function r12Tick(g, dt) {
    if (!M || !(M.id > 40) || typeof pxPath !== 'function') return false;
    // бот не играет последнюю атаку: овертайм финала для него сразу решён, как и для игрока, который дошёл до выхода 2 в 1
    if (SIM) { if (M.id === 60 && g.seg === 3 && !g.done && !M.record) { g.you = g.riv + 1; g.done = true; g.endHow = ' В ОВЕРТАЙМЕ'; g.pause = 0.01; g.pauseText = ['', '']; return true; } return false; }
    if (!r12On()) return false;
    if (g.r12seg !== g.seg) { g.r12seg = g.seg; if (g.metT > g.T) g.metT = 0; /* Метеор, который не успел закончиться до сирены, сгорает вместе с периодом; расплата придёт в новом периоде */ var oc = g.r12out && g.r12out.carry > 0.5 && g.r12out.seg !== g.seg ? g.r12out.carry : 0; g.r12out = oc ? { seg: g.seg, end: oc, carry: 0, cont: 1 } : null; if (oc) { playEnd(); g.puck = { s: 'wait' }; PL = PR = null; g.px = 22 - EX; g.py = WH() > H ? 566 : 300; say('ДОСИЖИВАЕШЬ УДАЛЕНИЕ', '#e43b44', 2.4, 'ЕЩЁ ' + Math.ceil(oc) + ' С НА СКАМЕЙКЕ ШТРАФНИКОВ'); } g.r12pk = null; g.r12no = false; if (!M.mateHead) g.mheat = Math.min(g.mheat || 0, 0.3); }
    if (g.so || g.soPend) { g.r12out = null; g.r12b = null; return false; }
    // Метеор: расплата приходит, когда бросок сделан и шайба долетела
    if (g.r13card) { g.r13card = null; if (typeof r13BtnVis === 'function') r13BtnVis(true); } /* карточка «ЦЕНА МЕТЕОРА» перед матчем закрыта */
    if (typeof r13PreCard === 'function' && r13PreCard(g)) return true; /* перед первым матчем с кнопкой «МЕТЕОР»: карточка цены (r13-next.js) */
    if (g.r12met && !(g.metT > g.T) && g.puck.s !== 'fly' && !g.cele) { if (!g.r12metT) g.r12metT = g.T + 0.7; else if (g.T >= g.r12metT && r12Free(g)) { g.r12metT = 0; r12MetAfter(g); return true; } } /* после круга 13: карточки-паузы в матче нет, расплата идёт событиями по одному */
    if (g.r13nz === -1 && !g.fight && !g.r12ft && !g.r12warn) g.r13nz = g.T + 3;
    if (g.r13nz > 0 && g.T >= g.r13nz && r12Free(g) && !g.r12out && g.msgT <= 0.2) { g.r13nz = 0; g.noise = 8; g.nzT = 0; say('ТРИБУНЫ НЕ УНИМАЮТСЯ', '#e43b44', 1.6, 'НАЖМИ ДВАЖДЫ ЛЕВЫМ: ТВОЁ СЛОВО'); SFX.riv(); }
    if (g.r12ft && g.T >= g.r12ft && g.puck.s !== 'fly' && r12Free(g)) { g.r12ft = 0; g.r12warn = 1; fightStart(); fightAnswer(); return true; }
    if (g.r12warn && !g.fight) { g.r12warn = 0; r12Say('Ещё раз так сделаешь, и пойдёшь остывать на скамейку штрафников.', 4.2); }
    if (g.r12out && g.r12out.end != null && g.t >= g.r12out.end && !(g.r12out.carry > 0.5)) { g.r12out = null; g.puck = { s: 'in', t: 0.6 }; g.px = 160; g.py = SY(); g.vx = 0; g.vy = 0; say('УДАЛЕНИЕ КОНЧИЛОСЬ', '#63c74d', 1.8, 'ТЫ СНОВА НА ЛЬДУ'); SFX.full(); }
    if (g.r12out) { PL = PR = null; if (g.puck.s !== 'wait') { playEnd(); g.puck = { s: 'wait' }; } g.breathing = false; g.px += (22 - EX - g.px) * Math.min(1, dt * 3); g.py += ((WH() > H ? 566 : 300) - g.py) * Math.min(1, dt * 3); g.vx = 0; g.vy = 0; }
    if (!M.mateHead && g.mheat > 0) g.mheat = Math.max(0, g.mheat - 0.02 * dt);
    // голова Малого: фокус героя остужает её в любом матче, где она показана
    if (M.mateHead) {
      g.r12mh = g.mheat >= 0.5 ? (g.r12mh || 0) + dt : 0; g.r12mp = g.mheat >= 0.85 ? (g.r12mp || 0) + dt : 0;
      if (!(typeof lsCool === 'function' && lsCool(M)) && g.breathing && g.mheat > 0) { g.mheat = Math.max(0, g.mheat - 0.25 * dt); g.mcoolT = 0.4; if (!g.mcoolSaid && g.mheat >= 0.3 && g.msgT <= 0) { g.mcoolSaid = true; say('МАЛОЙ ОСТЫВАЕТ', '#2ce8f5', 1.6, 'ТВОЙ ФОКУС ОСТУЖАЕТ И ЕГО'); } }
      if (R12PV[M.id] && !g.r12pv && g.seg === 1 && g.t > g.segLen * 0.25 && g.segLen - g.t > 13 && r12Free(g) && g.puck.s !== 'fly' && g.msgT <= 0) { g.r12pv = 1; g.mheat = Math.max(g.mheat, 0.95); g.r12mp = 0; say('МАЛОГО ПРОВОЦИРУЮТ', '#e43b44', 2.6, 'ОН ЗАКИПАЕТ. ПОЙМАЙ ФОКУС: ОН ОСТУЖАЕТ И ЕГО'); SFX.bad(); log(M.id, 'r12_prov'); }
      if (!g.r12pen && g.r12mp >= 7 && !g.sit && !g.empty && !g.r12pk && !g.r12sg && !g.r12out && g.seg < 3 && g.segLen - g.t > 12 && r12Free(g) && g.puck.s !== 'fly') { g.r12pen = 1; g.mheat = 0.45; g.r12mp = 0; r12Pk(g, 10, true); r12Say('Малой сорвался. Теперь выручайте его все вместе.', 3.6); }
    }
    if (R12PK[M.id] && !g.r12sc && g.seg === 1 && g.t > g.segLen * 0.3 && g.segLen - g.t > 12 && !g.sit && !g.empty && !g.r12pk && r12Free(g) && g.puck.s !== 'fly') { g.r12sc = 1; r12Pk(g, 10, false); }
    if (g.r12pk) { g.r12pk.t -= dt; if (g.r12pk.t <= 0) { g.sit = g.r12pk.sit; g.rate = g.r12pk.rate; g.r12pk = null; say('СНОВА ВПЯТЕРОМ', '#63c74d', 1.6, 'МЕНЬШИНСТВО ВЫСТОЯЛИ'); } }
    if (g.ls && typeof lsOf === 'function' && lsOf(M) !== 'dirty' && g.ls.cd > 0) g.ls.cd -= dt;
    if (r12Block(g) && !g.r12b && typeof lsOf === 'function' && lsOf(M) !== 'dirty' && g.press >= 0.6 && g.press < 0.88 && g.msgT <= 0 && !(g.r12bs > g.T)) { g.r12bs = g.T + 25; say('МОЖНО ЛЕЧЬ ПОД БРОСОК', '#fee761', 2, 'КНОПКА ' + (S.lefty ? 'СПРАВА' : 'СЛЕВА') + ': ДАВЛЕНИЕ СОПЕРНИКА УПАДЁТ'); }
    // «лечь под шайбу»: раз за матч, когда давление почти полное
    if (g.r12b) { PL = PR = null; if (g.r12b.rt > 3) { g.r12b = null; g.press = 1; log(M.id, 'r12_block', { ok: 0 }); } }
    else if (M.id >= 47 && !g.r12bm && !g.r12out && !g.r12sg && g.press >= 0.9 && g.press < 1 && g.puck.s !== 'fly' && !g.play && r12Free(g) && (r12Block(g) || (P3PO.indexOf(M.id) >= 0 && M.id !== 60 && g.seg === 2 && (g.you - g.riv === 0 || g.you - g.riv === 1)))) { g.r12bm = 1; g.r12b = { rt: 0 }; g.msgT = 0; PL = PR = null; breathSound(false); SFX.bad(); buzz([20, 20, 20]); log(M.id, 'r12_moment'); }
    // матч 60
    if (M.flash && !g.r12h0 && g.T > 1.4 && g.pause <= 0) { g.r12h0 = 1; if (g.heat >= 0.6) r12Say('Голова у тебя горит. Задержи фокус подольше, и она остынет.', 4.4); }
    if (M.id === 60 && g.seg === 2) {
      var left = g.segLen - g.t, sg = g.r12sg;
      if (!sg && left <= Math.min(14, g.segLen * 0.45) && left >= 2.5 && g.you > g.riv && g.puck.s !== 'fly' && r12Free(g)) { var n = g.you - g.riv, i; sg = g.r12sg = { at: [] }; for (i = 0; i < n; i++) sg.at.push(g.t + (left - 1.6) * (i + 1) / n); playEnd(); g.puck = { s: 'wait' }; PL = PR = null; breathSound(false); g.breathing = false; g.r12b = null; say('ОНИ СНЯЛИ ВРАТАРЯ', '#e43b44', 2.8, 'ШЕСТЕРО В ВАШЕЙ ЗОНЕ: «ЗВЕЗДА СТОЛИЦЫ» ИДЁТ ВА-БАНК'); SFX.bad(); buzz([40, 30, 40]); log(M.id, 'r12_siege', { n: n }); }
      if (sg) { PL = PR = null; if (g.puck.s !== 'wait' && g.puck.s !== 'fly') { playEnd(); g.puck = { s: 'wait' }; } if (g.you > g.riv && sg.at.length && g.t >= sg.at[0]) { sg.at.shift(); g.press = 1; } }
    }
    return false;
  }
  function r12BlockOk(g) {
    // заход 3: ушиб стал настоящим откатом навыка на уровень (скорость или бросок), чинится за очки на экране навыков. Раз за матч карьеры
    var hurt = Math.random() < 0.4, h = hurt && typeof skHurt === 'function' ? skHurt(Math.random() < 0.5 ? ['speed', 'shot'] : ['shot', 'speed'], 1, 'ушиб от шайбы в матче ' + M.id, 'blk' + M.id) : null;
    g.r12b = null; g.press = 0.1; S.room = Math.min(3, (S.room || 0) + 1); g.mheat = Math.max(0, (g.mheat || 0) - 0.5); g.cheer = 8; g.shake = 0.35; g.flash = 0.2; g.r12down = 1.4; if (h) g.r12hurtL = h; save();
    say('ЛЁГ ПОД ШАЙБУ', '#63c74d', h ? 3.6 : 2.8, h ? 'ГОЛА НЕТ, РАЗДЕВАЛКА +1. УШИБ: ' + h.name.toUpperCase() + ' −1. ПОЧИНИШЬ В НАВЫКАХ ЗА ' + h.cost : 'ГОЛА НЕТ. ПАРТНЁРЫ СТУЧАТ КЛЮШКАМИ: РАЗДЕВАЛКА +1'); SFX.post(); buzz([40, 20, 40]); log(M.id, 'r12_block', { ok: 1, hurt: h ? h.k : 0 });
  }
  function r12Tap(q) { var g = G; if (!g || SIM || !r12On()) return false;
    if (g.r12b) { if (g.r12b.rt > 0.25 && q[0] > R12BB.x - 10 && q[0] < R12BB.x + R12BB.w + 10 && q[1] > R12BB.y - 10 && q[1] < R12BB.y + R12BB.h + 10) r12BlockOk(g); return true; }
    if ((g.r12out || g.r12sg) && g.pause <= 0 && !g.fight && !g.la && !g.so) return true;
    return false; }
  function r12Plate(t1, t2, y, c1) { cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.font = '10px "Press Start 2P", monospace'; t1 = tr(t1); t2 = tr(t2 || ''); var w = cx.measureText(t1).width + 22; cx.font = '8px "Press Start 2P", monospace'; w = Math.min(W - 8, Math.max(w, cx.measureText(t2).width + 18)); var h = t2 ? 40 : 24;
    R(OUT, 160 - w / 2 - 2, y - 2, w + 4, h + 4); R(c1, 160 - w / 2, y, w, h); R('#181425', 160 - w / 2 + 2, y + 2, w - 4, h - 4); cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = c1; cx.fillText(t1, 160, y + 7); if (t2) { cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#ffffff'; cx.fillText(t2, 160, y + 24, w - 8); } cx.restore(); }
  // поверх льда, в координатах экрана
  function r12Over(g) {
    if (SIM || !r12On() || g.pause > 0 || g.fight || g.la || g.so) return; var cam = WH() > H && g.cam != null ? Math.round(g.cam) : 0, bl = Math.floor(g.T * 5) % 2, i;
    if (M.mateHead && g.mate && g.mheat >= 0.5 && !g.r12out) { var mx = g.mate.x, my = g.mate.y - cam - 58; if (my > 4 && my < H - 20) { for (i = 0; i < 3; i++) { var sy = (g.T * 26 + i * 9) % 22; cx.globalAlpha = 0.75 * (1 - sy / 22); R('#ffffff', mx - 12 + i * 10 + Math.round(Math.sin(g.T * 4 + i) * 2), my + 14 - sy, 4, 4); } cx.globalAlpha = 1; R(OUT, mx - 8, my - 6, 16, 18); R(bl ? '#e43b44' : '#feae34', mx - 6, my - 4, 12, 14); R('#ffffff', mx - 1, my - 2, 3, 6); R('#ffffff', mx - 1, my + 6, 3, 2); } }
    if (g.play && !g.play.pass && g.puck.s === 'ready' && g.mate && M.mateHead && r12Ask() && g.mheat < 0.5) { var ax = Math.max(56 - EX, Math.min(W - 56 + EX, g.mate.x)), ay = g.mate.y - cam - 76; if (ay > 4) { cx.save(); cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.textBaseline = 'top'; var at = tr('МАЛОЙ: «ДАЙ!»'), aw = cx.measureText(at).width + 10; R(OUT, ax - aw / 2 - 1, ay - 1, aw + 2, 15); R(bl ? '#fee761' : '#ffffff', ax - aw / 2, ay, aw, 13); cx.fillStyle = OUT; cx.fillText(at, ax, ay + 3); cx.restore(); } }
    if (g.r12pk) r12Plate('МЕНЬШИНСТВО: ' + Math.max(1, Math.ceil(g.r12pk.t)) + ' С', '', 58, '#e43b44');
    if (g.r12out && g.msgT <= 0) { var orl = Math.max(1, Math.ceil(Math.min(g.r12out.end, g.segLen) - g.t)), oc2 = g.r12out.carry > 0.5; r12Plate('ТЫ УДАЛЁН: ЕЩЁ ' + (oc2 ? orl + ' С ДО СИРЕНЫ' : orl + ' С'), oc2 ? 'ЕЩЁ ' + Math.ceil(g.r12out.carry) + ' С ДОСИДИШЬ В СЛЕДУЮЩЕМ ПЕРИОДЕ' : 'КОМАНДА ИГРАЕТ БЕЗ ТЕБЯ', 196, '#e43b44'); }
    if (g.r12sg && g.msgT <= 0) r12Plate(g.you > g.riv ? 'У НИХ ПУСТЫЕ ВОРОТА' : 'СЧЁТ СРАВНЯЛСЯ', g.you > g.riv ? 'ШЕСТЕРО ПОЛЕВЫХ ДАВЯТ ВАШУ ПЯТЁРКУ' : 'ВПЕРЕДИ ОВЕРТАЙМ', 196, '#e43b44');
    if (g.r12down > 0) { g.r12down -= 1 / 60; var hx = g.px, hy = g.py - cam + 14; R('rgba(58,68,102,.3)', hx - 26, hy + 8, 52, 5); R(OUT, hx - 24, hy - 4, 48, 14); R('#2ce8f5', hx - 22, hy - 2, 34, 10); R('#e8b796', hx + 12, hy - 2, 10, 10); R('#262b44', hx - 22, hy + 4, 34, 4); }
    if (g.r12b) { var k = Math.max(0, 1 - g.r12b.rt / 3), b = R12BB; cx.fillStyle = 'rgba(14,12,24,.55)'; cx.fillRect(-EX, 0, W + 2 * EX, H); r12Plate('БРОСОК ПО ВАШИМ ВОРОТАМ!', 'ШАЙБА ЛЕТИТ. РЕШАЙ СЕЙЧАС', 214, '#e43b44');
      R(OUT, b.x - 4, b.y - 4, b.w + 8, b.h + 8); R(bl ? '#fee761' : '#ffffff', b.x, b.y, b.w, b.h); R('#e43b44', b.x, b.y + b.h - 7, Math.round(b.w * k), 7); cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.font = '14px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(tr('ЛЕЧЬ ПОД ШАЙБУ'), 160, b.y + 12, b.w - 10); cx.font = '8px "Press Start 2P", monospace'; cx.fillText(tr('ЖМИ, ПОКА ИДЁТ ПОЛОСКА'), 160, b.y + 36); cx.restore(); }
  }
  // праздник сразу после сирены финала: скамейка на льду, шапки, кубок над головой. Газета после финала не выходит: сначала рукопожатие
  function r12Fin(m, r, first) { if (SIM || !m || m.id !== 60 || !(r.you > r.riv) || typeof partyCanvas !== 'function') return ''; if (S.last && S.last.id === 60) S.last.seen = true; if (typeof setTimeout === 'function') setTimeout(function () { if (typeof partyRun === 'function') partyRun(); }, 30);
    return partyCanvas(true) + '<h1 class="h1" style="color:#fee761">КУБОК НАШ</h1><p class="lead">Сирена. Скамейка высыпала на лёд, с трибун летят шапки, кубок плывёт над головами.</p>'; }
  // карточка перед матчем: что нового в правилах круга 12
  function r12About() {
    if (!M || typeof pxPath !== 'function' || pxPath(M.id) !== 3 || M.record) return ''; var s = '', k = Math.round((r12Base(M.id) - 1) * 100), lv = malLv(), q = P3();
    if (k >= 3) s += ' Соперник изучил тебя: чем сильнее твои навыки, тем быстрее его давление. Сегодня оно на ' + k + '% быстрее.';
    if (M.id === 60) return ' Чем больше ведёшь, тем злее соперник: при двух шайбах перевеса их вратарь берёт всё, а в конце третьего периода они снимут вратаря.';
    if (M.id >= 46 && M.id !== 60 && !q.metTip) { q.metTip = 1; s += ' Метеор теперь стоит дороже: после него головы кипят у всех, трибуны долго скандируют, а партнёры до конца периода играют без тебя. Шесть секунд после Метеора «Характер» голову не остудит. Второй Метеор за матч кончится стычкой, третий удалением на полпериода.'; }
    if (M.id >= 47 && M.id !== 60 && !q.blkTip) { q.blkTip = 1; s += ' В меньшинстве и в концовке при перевесе в одну шайбу есть кнопка «Лечь под бросок». Раз за матч игра замедлится: успеешь лечь под шайбу, гола не будет, но можно получить ушиб. Ушиб откатывает скорость или бросок на уровень, пока не починишь навык за очки.'; }
    if (M.mateHead && M.id !== 60 && lv >= 2 && q.mvA !== lv) { q.mvA = lv; s += lv >= 4 ? ' Малой верит тебе и сам открывается под пас: выходы случаются вдвое чаще.' : ' Малой верит тебе и сам открывается под пас: выходы случаются чаще.'; if (lv >= 3) s += ' В выходах он просит шайбу и с шансом ' + Math.round(r12MalK() * 100) + '% забьёт, даже когда вратарь ждал пас.'; }
    if (M.mateHead && M.id !== 60 && !q.mhTip) { q.mhTip = 1; s += ' Когда над Малым горит красный знак, он бросает не глядя и может схватить удаление. Поймай фокус: твой фокус остужает и его.'; }
    return s;
  }
  if (typeof window !== 'undefined') window.__r12 = { riv: r12Riv, base: r12Base, tick: r12Tick, blockOk: r12BlockOk, metAfter: r12MetAfter, pk: r12Pk };
