  // ===== волна 6: пролог. Четыре сцены до первого матча: почему герой оказался в «Северном Ветре» =====
  var PRO6 = null, PRAF6 = 0, PROR = null, PROP = null, PROK = 'prolog',
    PROS = [
      ['ПРОСМОТР', ['Просмотр в Академию. Сорок человек на двенадцать мест.', 'Ты отдал всё. Даже то, чего пока не умел.']],
      ['СПИСОК', ['Через неделю на стене вывесили список.', 'Твоей фамилии в нём нет. В листе просмотра напротив неё два слова: «Не дорастёт».']],
      ['ДОРОГА', ['Через три дня звонок из Ледогорска: «Есть место. Приезжай». Откуда у них твой номер, ты не спросил.', 'Автобус идёт три часа. Всю дорогу одна мысль: это со мной что-то не так или они ошиблись?']],
      ['ЛЕДОГОРСК', ['Команда попроще. Каток постарше. «Северный Ветер».', 'Ладно. Посмотрим, кто тут не дорастёт.']]
    ];
  function proWant() { return !(S.tips && S.tips.prolog) && !S.done[1] && !SIM && !(navigator.webdriver && !window.__scenes); }
  function proPaint(c, si, bi, t, bt) {
    var i, INK = '#181425', man = SCENE.man;
    function B(cl, x, y, w, h) { c.fillStyle = cl; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function Al(cl, a, x, y, w, h) { c.globalAlpha = a; B(cl, x, y, w, h); c.globalAlpha = 1; }
    function fig(x, y, z, o) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(z, z); man(c, 0, 0, o); c.restore(); }
    function glow(x, y, r, col) { var g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    function ez(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
    var YOU = { shirt: '#e43b44', hair: '#b86f50' }, blink = t % 3.4 < 0.14;
    c.imageSmoothingEnabled = false; c.textBaseline = 'top'; c.textAlign = 'center';
    B('#0e0c18', 0, 0, 320, 280);
    if (si === 0) {
      // лёд Академии: трибуна с тремя людьми и листами, герой катается с шайбой
      B('#262b44', 0, 0, 320, 96); for (i = 0; i < 5; i++) B('#1c1a2e', 0, 18 + i * 16, 320, 2);
      B('#3b55b8', 96, 6, 128, 16); c.font = '8px "Press Start 2P", monospace'; c.fillStyle = '#ffffff'; c.fillText(tr('АКАДЕМИЯ'), 160, 10);
      for (i = 0; i < 3; i++) { var sx = 92 + i * 56, wr = Math.floor(t * 3 + i * 1.7) % 4 === 0;
        fig(sx, 34, 1.5, { shirt: '#3a4466', hair: ['#262b44', '#c0cbdc', '#3e2731'][i], emo: 'stern', pose: 'sit', beard: i === 1, blink: (t + i) % 2.9 < 0.12 });
        B(INK, sx + 2, 72, 22, 16); B('#f4f4f4', sx + 3, 73, 20, 14); for (var q = 0; q < 3; q++) B('#8b9bb4', sx + 5, 76 + q * 4, 12 - q * 2, 1); if (wr) B('#e43b44', sx + 17, 76 + (Math.floor(t * 2) % 3) * 4, 3, 2); }
      B('#c0cbdc', 0, 94, 320, 6); B('#f4f4f4', 0, 96, 320, 2);
      B('#dfe9f5', 0, 100, 320, 180); B('#e43b44', 0, 150, 320, 2); B('#3b55b8', 0, 236, 320, 3);
      c.strokeStyle = '#e43b44'; c.lineWidth = 2; c.beginPath(); c.arc(160, 151, 30, 0, 6.3); c.stroke();
      for (i = 0; i < 4; i++) { var ox = ((t * (22 + i * 9) + i * 97) % 380) - 30, oy = 112 + i * 34; c.globalAlpha = 0.35; if (spr.def) c.drawImage(spr.def.fr ? spr.def.fr[Math.floor(t * 6 + i) % 3] : spr.def, Math.round(i % 2 ? 320 - ox : ox), oy, 38, 40); c.globalAlpha = 1; }
      var hx = 160 + Math.sin(t * 1.1) * 96, hy = 186 + Math.sin(t * 2.2) * 26, me = spr.me;
      for (i = 1; i < 6; i++) Al('#8fb8d8', 0.5 - i * 0.08, 160 + Math.sin((t - i * 0.07) * 1.1) * 96 + 20, 186 + Math.sin((t - i * 0.07) * 2.2) * 26 + 50, 8, 2);
      if (me) c.drawImage(me.fr ? me.fr[[1, 0, 2, 0][Math.floor(t * 9) % 4]] : me, Math.round(hx - 4), Math.round(hy), 51, 54);
      B(INK, hx + 40, hy + 46, 7, 4);
      if (bi >= 1) { for (i = 0; i < 3; i++) Al('#2ce8f5', 0.7, hx + 8 + i * 12, hy - 8 - ((t * 20 + i * 5) % 12), 2, 5); }
    } else if (si === 1) {
      // коридор, список на стене; все нашли себя, герой нет
      B('#3a4466', 0, 0, 320, 200); B('#2f3655', 0, 0, 320, 14); B('#262b44', 0, 200, 320, 80); for (i = 0; i < 320; i += 40) Al('#000000', 0.15, i, 200, 1, 80);
      glow(160, 20, 150, 'rgba(254,231,150,.22)'); B('#fff7d6', 140, 4, 40, 3);
      B(INK, 99, 27, 122, 118); B('#b86f50', 100, 28, 120, 116); B('#f4f4f4', 106, 34, 108, 104);
      c.font = '8px "Press Start 2P", monospace'; c.fillStyle = INK; c.fillText(tr('ПРИНЯТЫ'), 160, 40);
      var sh = Math.min(12, Math.floor(t * 5)); for (i = 0; i < 12; i++) { if (i < sh || bi >= 1) { B('#3a4466', 112, 54 + i * 7, 6, 4); B(i === 3 ? '#3b55b8' : '#8b9bb4', 122, 54 + i * 7, 48 + (i * 23) % 36, 4); } }
      var kids = [[36, '#feae34', '#3e2731'], [84, '#63c74d', '#feae34'], [208, '#3b55b8', '#262b44'], [256, '#c0cbdc', '#9e2835']];
      kids.forEach(function (k, n) { var up = bi >= 1 || t > 2.6 + n * 0.3, jy = up ? Math.abs(Math.sin(t * 6 + n)) * 5 : 0; fig(k[0], 160 - jy, 2, { shirt: k[1], hair: k[2], emo: up ? 'joy' : 'norm', arm: up ? 'up' : null, emote: up && n % 2 === 0 ? 'laugh' : null }); });
      var sad = bi >= 1 || t > 3.4; fig(144, 166, 2, { shirt: YOU.shirt, hair: YOU.hair, emo: sad ? 'sad' : 'norm', emote: sad && bi < 1 ? 'dots' : null, blink: blink });
      if (bi >= 1) { // лист просмотра выезжает крупно
        var k1 = ez(bt / 0.5), py = 300 - k1 * 262; c.fillStyle = 'rgba(14,12,24,' + (0.6 * k1).toFixed(2) + ')'; c.fillRect(0, 0, 320, 280);
        c.save(); c.translate(160, py + 100); c.rotate(-0.04); B(INK, -93, -99, 190, 204); B('#f4f4f4', -95, -101, 190, 204); B('#c0cbdc', -95, -101, 190, 22);
        c.fillStyle = INK; c.font = '8px "Press Start 2P", monospace'; c.fillText(tr('ЛИСТ ПРОСМОТРА'), 0, -94);
        c.textAlign = 'left'; c.fillStyle = '#5a6988'; ['КАТАНИЕ', 'БРОСОК', 'ГОЛОВА', 'ИТОГ'].forEach(function (w, n) { c.fillText(tr(w), -84, -64 + n * 26); if (n < 3) for (var z = 0; z < 5; z++) B(z < [4, 3, 2][n] ? '#3a4466' : '#c0cbdc', 10 + z * 14, -65 + n * 26, 10, 8); });
        c.textAlign = 'center'; if (bt > 0.9) { var st = Math.min(1, (bt - 0.9) / 0.12), zz = 2 - st; c.save(); c.translate(0, 52); c.rotate(-0.1); c.scale(zz, zz); c.strokeStyle = '#e43b44'; c.lineWidth = 3; c.strokeRect(-84, -16, 168, 32); c.fillStyle = '#e43b44'; c.font = '10px "Press Start 2P", monospace'; c.fillText(tr('НЕ ДОРАСТЁТ'), 0, -5); c.restore(); }
        c.strokeStyle = '#3a4466'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 88); c.quadraticCurveTo(34, 70, 44, 88); c.quadraticCurveTo(54, 100, 66, 80); c.lineTo(84, 86); c.stroke(); B('#8b9bb4', 16, 94, 72, 1); c.restore(); }
    } else if (si === 2) {
      // ночной автобус: окно, огни плывут назад, герой с сумкой
      var bob = Math.round(Math.sin(t * 9) * 0.6 + (t % 2.3 < 0.1 ? 2 : 0));
      B('#1c1a2e', 0, 0, 320, 280); c.save(); c.translate(0, bob);
      B(INK, 20, 22, 280, 132); var sk = c.createLinearGradient(0, 26, 0, 150); sk.addColorStop(0, '#181425'); sk.addColorStop(1, '#3a2f55'); c.fillStyle = sk; c.fillRect(24, 26, 272, 124);
      c.save(); c.beginPath(); c.rect(24, 26, 272, 124); c.clip();
      for (i = 0; i < 20; i++) B('#ffffff', 24 + (i * 53) % 272, 30 + (i * 29) % 50, 1, 1);
      for (i = 0; i < 6; i++) { var bx = 320 - ((t * 26 + i * 70) % 420), bh = 30 + (i * 37) % 40; B('#262b44', bx, 150 - bh, 46, bh); for (var w = 0; w < 6; w++) if ((i + w) % 3) B('#feae34', bx + 6 + (w % 3) * 13, 150 - bh + 6 + Math.floor(w / 3) * 12, 5, 5); }
      for (i = 0; i < 3; i++) { var lx = 320 - ((t * 120 + i * 190) % 560); B('#5a6988', lx, 60, 3, 90); B('#fee761', lx - 5, 56, 13, 4); glow(lx, 70, 60, 'rgba(254,231,97,.3)'); }
      for (i = 0; i < 14; i++) Al('#ffffff', 0.5, 320 - ((t * 200 + i * 47) % 340), 34 + (i * 31) % 110, 5, 1);
      c.restore(); B(INK, 156, 22, 6, 132); Al('#ffffff', 0.06, 30, 30, 60, 116);
      B('#3a4466', 0, 154, 320, 126); B('#2f3655', 0, 154, 320, 4);
      B(INK, 58, 150, 96, 104); B('#3b55b8', 60, 152, 92, 100); B('#1b2a6b', 60, 152, 92, 8); B(INK, 186, 150, 96, 104); B('#3b55b8', 188, 152, 92, 100); B('#1b2a6b', 188, 152, 92, 8);
      fig(82, 152, 2.4, { shirt: YOU.shirt, hair: YOU.hair, emo: 'sad', pose: 'slump', blink: blink, emote: bi >= 1 && bt % 2 < 1.3 ? 'dots' : null });
      B(INK, 199, 200, 70, 40); B('#9e2835', 201, 202, 66, 36); B('#e43b44', 201, 202, 66, 9); B('#fee761', 212, 220, 40, 2); B(INK, 256, 120, 5, 122); B('#b86f50', 257, 121, 3, 120); B(INK, 250, 114, 14, 8); B('#f4f4f4', 251, 115, 12, 6);
      c.restore(); B('#0e0c18', 0, 262, 320, 18);
    } else {
      // Ледогорск: старый каток, снег, вывеска моргает, герой идёт к двери
      var sk2 = c.createLinearGradient(0, 0, 0, 220); sk2.addColorStop(0, '#181425'); sk2.addColorStop(1, '#3a2f55'); c.fillStyle = sk2; c.fillRect(0, 0, 320, 230);
      for (i = 0; i < 20; i++) B('#ffffff', (i * 53) % 320, (i * 29) % 70, 1, 1);
      B(INK, 38, 66, 244, 150); B('#5a6988', 40, 68, 240, 148); B('#3a4466', 40, 68, 240, 10); for (i = 0; i < 8; i++) B('#4a5578', 44 + i * 30, 80, 1, 136); B('#8b9bb4', 28, 60, 264, 8); B('#f4f4f4', 28, 56, 264, 5);
      var on = !(t % 3.1 < 0.12 || (t % 3.1 > 0.3 && t % 3.1 < 0.36)); B(INK, 74, 84, 172, 26); B('#181425', 76, 86, 168, 22); c.font = '8px "Press Start 2P", monospace'; c.fillStyle = on ? '#2ce8f5' : '#124e89'; c.fillText(tr('СЕВЕРНЫЙ ВЕТЕР'), 160, 93); if (t % 1.7 > 0.9) B('#181425', 196, 90, 20, 14); if (on) glow(160, 96, 90, 'rgba(44,232,245,.14)');
      B(INK, 140, 138, 44, 78); B('#b86f50', 142, 140, 40, 76); B('#fee761', 148, 146, 28, 26); B('#b86f50', 161, 146, 2, 26); B('#feae34', 174, 180, 4, 5); glow(162, 170, 70, 'rgba(254,231,97,.3)');
      B('#f4f4f4', 60, 124, 30, 22); B('#8b9bb4', 60, 124, 30, 2); B('#f4f4f4', 226, 124, 30, 22); B('#8b9bb4', 226, 124, 30, 2);
      B('#dfe9f5', 0, 216, 320, 64); B('#c0cbdc', 0, 216, 320, 2); for (i = 0; i < 9; i++) Al('#8fb8d8', 0.6, (i * 71) % 320, 226 + (i * 17) % 40, 16, 2);
      B('#5a6988', 290, 110, 3, 108); B('#fee761', 282, 106, 14, 5); glow(290, 116, 70, 'rgba(254,231,97,.28)');
      var wk = bi >= 1 ? 1 : ez(t / 4), px = -30 + wk * 112, st2 = wk < 1 ? Math.round(Math.abs(Math.sin(t * 7)) * 3) : 0;
      for (i = 0; i < Math.floor((px + 30) / 16); i++) Al('#8b9bb4', 0.7, -14 + i * 16, 262 + (i % 2) * 5, 6, 3);
      B(INK, px + 40, 150 - st2, 4, 96); B('#b86f50', px + 41, 151 - st2, 2, 94);
      fig(px, 168 - st2, 2.4, { shirt: YOU.shirt, hair: YOU.hair, emo: bi >= 1 ? 'stern' : 'norm', blink: blink });
      B(INK, px - 16, 226 - st2, 26, 18); B('#9e2835', px - 14, 228 - st2, 22, 14); B('#e43b44', px - 14, 228 - st2, 22, 4);
      for (i = 0; i < 46; i++) { var fy = (t * (24 + (i % 5) * 9) + i * 37) % 290, fx = (i * 67 + Math.sin(t * 1.3 + i) * 10 + t * 8) % 330; Al('#ffffff', 0.55 + (i % 3) * 0.2, fx, fy, i % 4 ? 2 : 3, i % 4 ? 2 : 3); }
    }
    // рамка кино: название сцены и точки
    B('#0e0c18', 0, 0, 320, 0); c.textAlign = 'center';
    var a0 = Math.max(0, 1 - t / 0.5); if (a0 > 0) { c.fillStyle = 'rgba(14,12,24,' + a0.toFixed(2) + ')'; c.fillRect(0, 0, 320, 280); }
    if (t < 2.2) { var ta = Math.min(1, t / 0.4, (2.2 - t) / 0.4); c.globalAlpha = Math.max(0, ta); B('rgba(14,12,24,.82)', 0, 124, 320, 34); c.font = '16px "Press Start 2P", monospace'; c.fillStyle = '#fee761'; c.fillText(tr(PROR[si][0]), 160, 133); c.globalAlpha = 1; }
  }
  function proText() { var p = PRO6, el = document.getElementById('pro6t'); if (!p || !el) return; var tx = tr(PROR[p.i][1][p.b]), n = p.full ? tx.length : Math.min(tx.length, Math.floor((Date.now() - p.bt0) / 16)) /* V15: печать вдвое быстрее */; if (n >= tx.length) p.full = true; if (n !== p.shown) { p.shown = n; el.textContent = tx.slice(0, n); } }
  function proFrame() {
    var p = PRO6, cv6 = document.getElementById('pro6'); if (!p || !cv6 || view !== 'prolog') return; var now = Date.now(), c = cv6.getContext('2d');
    c.setTransform(2, 0, 0, 2, 0, 0); (PROP || proPaint)(c, p.i, p.b, p.still ? 5 : (now - p.t0) / 1000, p.still ? 5 : (now - p.bt0) / 1000); proText();
    if (!p.still) PRAF6 = requestAnimationFrame(proFrame);
  }
  function proDots() { var p = PRO6, d = '', el = document.getElementById('pro6d'); if (!el) return; for (var k = 0; k < PROR.length; k++) for (var j = 0; j < PROR[k][1].length; j++) d += '<i' + (k === p.i && j === p.b ? ' class="on"' : k < p.i || (k === p.i && j < p.b) ? ' class="was"' : '') + '></i>'; /* V162: точка на каждый экран текста, а не на сцену */ el.innerHTML = d; var b = document.getElementById('pro6b'); if (b) b.textContent = p.i === PROR.length - 1 && p.b === PROR[p.i][1].length - 1 ? (PROK === 'prolog' ? 'В РАЗДЕВАЛКУ ▶' : PROK === 'reel3' ? 'ДАЛЬШЕ ▶' : 'ИГРАТЬ ▶') : 'ДАЛЬШЕ ▶'; }
  function proPlay(done, key, reel, paint) {
    PROR = reel || PROS; PROP = paint || null; PROK = key || 'prolog';
    cancelAnimationFrame(PRAF6); view = 'prolog'; var now = Date.now();
    if (!spr.me) spr.me = mk({ jersey: '#e43b44', jerseyDark: '#9e2835', trim: '#ffffff', beard: null, letter: null }); if (!spr.def) spr.def = mk({ jersey: '#3b55b8', jerseyDark: '#1b2a6b', trim: '#feae34', beard: null, letter: null });
    PRO6 = { i: 0, b: 0, t0: now, bt0: now, full: false, shown: -1, done: done, still: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) }; if (PRO6.still) PRO6.full = true;
    /* круг 12: заставки путей во весь экран, как сцены сюжета: картинка сверху во всю ширину, под ней текст, внизу кнопки */
    var t6 = PROK === 'reel1' ? 'СЕМЬ ЛЕТ' : PROK === 'reel2' ? 'ТРИ ГОДА' : PROK === 'reel3' ? 'ПОСЛЕДНЯЯ АТАКА' : 'ПРОЛОГ';
    screen(t6, '<div class="cine" id="cine"><div class="cinetop">' + t6 + '</div><div class="cinepic" data-act="pro6n" style="display:flex;flex-direction:column;cursor:pointer"><canvas id="pro6" width="640" height="560" data-act="pro6n" role="img" aria-label="Пролог" style="height:auto;flex:none"></canvas><div class="scndots" id="pro6d" style="position:static;margin:10px auto 0"></div><p class="lead" id="pro6t" data-act="pro6n" style="min-height:4.4em;margin:10px 16px 0;color:#fff"></p></div>' +
      '<div class="cinebot" style="cursor:auto;gap:8px"><button class="btn" type="button" data-act="pro6n" id="pro6b">ДАЛЬШЕ ▶</button><button class="btn btn--ghost" type="button" data-act="pro6s">ПРОПУСТИТЬ ▶▶</button></div></div>', '');
    proDots(); log(1, 'prolog', {}); proFrame();
  }
  function proEnd(skipped) { var p = PRO6; if (!p) return; cancelAnimationFrame(PRAF6); PRO6 = null; S.tips = S.tips || {}; S.tips[PROK] = 1; save(); if (skipped) log(PROK === 'reel1' ? 21 : PROK === 'reel2' ? 41 : PROK === 'reel3' ? 60 : 1, 'prolog_skip', { at: p.i + 1 }); view = ''; p.done(); }
  function proNext() {
    var p = PRO6; if (!p) return; var now = Date.now(); if (now - (p.nt || 0) < 280) return; p.nt = now; /* V163: одно касание не засчитывается дважды (страница не пролетает за 0,3 с) */
    if (!p.full) { p.full = true; proText(); return; }
    if (p.b < PROR[p.i][1].length - 1) { p.b++; p.bt0 = now; } else if (p.i < PROR.length - 1) { p.i++; p.b = 0; p.t0 = p.bt0 = now; } else return proEnd(false);
    p.full = p.still; p.shown = -1; proDots(); if (p.still) proFrame();
  }
  // --- для теста: открыть любой матч. Все матчи до выбранного отмечаются пройденными, чтобы работали финты и характер ---
  // наборы для тестировщиков: короткий кусок игры на 10–15 минут и один вопрос в конце. Ответ уходит в журнал
  var TSETS = [['new', 'НОВИЧОК: МАТЧИ 1–3', 'С самого начала, как первый запуск: заставка, знакомство, обучение. Прогресс на этом телефоне начнётся заново.', 1, 3],
    ['mid', 'СЕРЕДИНА: МАТЧИ 7–9', 'Игра в разгаре: защитники, выходы, шум трибун.', 7, 9], ['fin', 'ФИНАЛ: МАТЧИ 19–20', 'Два последних матча пути и конец истории.', 19, 20]];
  var TANS = [['ok', 'ВСЁ БЫЛО ПОНЯТНО'], ['lost', 'НЕ ПОНИМАЛ, ЧТО ДЕЛАТЬ'], ['hard', 'СЛИШКОМ ТРУДНО'], ['easy', 'СЛИШКОМ ЛЕГКО'], ['bore', 'СКУЧНО ИЛИ ДОЛГО']];
  // список «попробуй»: что стоит попробовать в наборе. Галочки ставятся сами, по событиям журнала
  var TTRY = { 'new': [['top', 'Гол в угол с полным фокусом'], ['slap', 'Щелчок: быстрый тап'], ['play', 'Гол после паса партнёру']],
    mid: [['play', 'Гол в выходе 2 в 1 или 2 в 0'], ['word', 'Своё слово, когда трибуны гудят'], ['deke', 'Коронный финт на льду'], ['lab', 'Планшет: посмотреть финты, нарисовать комбинацию'], ['cele', 'Сменить празднование гола в настройках']],
    fin: [['deke', 'Коронный финт на льду'], ['lab', 'Планшет: выбрать другой финт, нарисовать комбинацию'], ['play', 'Гол в выходе 2 в 1 или 2 в 0'], ['one', 'Бросок в касание'], ['cele', 'Сменить празднование гола в настройках']] };
  var TNOTE = { mid: 'В этом наборе уже открыты лакросс (его можно начать из любой точки зоны соперника), планшет тренера, характер и празднования.', fin: 'В этом наборе открыто всё: три финта, планшет тренера, все навыки и празднования. Зайди на планшет и в настройки до матча.' };
  // путь 2 для тестеров (сборка ONLY_P2=1, patch-next.py ставит TP2 = true): четыре набора по пять матчей и длинный набор на весь путь.
  // Вход в набор пути 2 прогресс не стирает и не откатывает: матчи до начала набора отмечаются пройденными, уже сыгранные остаются как есть. После вопроса кнопка ведёт в следующий набор
  var TP2 = false, TSAVE = 'Прогресс сохраняется на этом телефоне: можно закрыть игру и продолжить с того же матча.';
  var TSP2 = [['p2a', 'ПУТЬ 2 · 1: МАТЧИ 21–25', 'Новая команда наверху: дебют, большинство весь матч, первая слава и серия буллитов.', 21, 25],
    ['p2b', 'ПУТЬ 2 · 2: МАТЧИ 26–30', 'Славу проверяют на прочность: провокатор, два матча за два дня, рекорд клуба, пустые ворота и закрытое табло.', 26, 30],
    ['p2c', 'ПУТЬ 2 · 3: МАТЧИ 31–35', 'Весь матч в меньшинстве, пресс-конференция после разгрома, перемены в карьере и тренировка в шесть утра.', 31, 35],
    ['p2d', 'ПУТЬ 2 · 4: МАТЧИ 36–40', 'Без буквы на свитере, плей-офф нижней лиги, возвращение наверх и седьмой матч финала.', 36, 40],
    ['p2', 'ПУТЬ 2 ЦЕЛИКОМ: МАТЧИ 21–40', 'Длинный набор, около часа: новая команда, новый тренер, слава и её цена. Вопрос в конце пути. ' + TSAVE, 21, 40]];
  TTRY.p2a = [['dec', 'Решение перед матчем: прочитай плашки под вариантами'], ['pp', 'Гол в большинстве (матч 22)'], ['so', 'Забить буллит (матч 24)'], ['hear', 'Услышать тренера сквозь крик трибун (матч 25)'], ['word', 'Своё слово, когда трибуны гудят']];
  TTRY.p2b = [['prov', 'Провокатор: не ответить, удержаться (матч 26)'], ['word', 'Своё слово, когда трибуны гудят'], ['rec', 'Рекорд клуба: три гола в матче 28'], ['task', 'Табло закрыто: шесть бросков в полном фокусе (матч 30)'], ['one', 'Бросок в касание']];
  TTRY.p2c = [['pk', 'Гол в меньшинстве (матч 31)'], ['ghost', 'Отпустить призрак ошибки полным фокусом (матч 32)'], ['dec', 'Решение между матчами: прочитай плашки под вариантами'], ['word', 'Своё слово в маленькой арене (матч 34)'], ['top', 'Идеальный бросок: в угол с полным фокусом']];
  TTRY.p2d = [['mate', 'Гол партнёра с твоего паса'], ['one', 'Бросок в касание'], ['ser', 'Победа в игре серии плей-офф (матчи 37 и 39)'], ['core', '«Характер», когда голова горит'], ['pos', 'Седьмой матч: третий период, в защите или в нападении']];
  TTRY.p2 = [['play', 'Гол в выходе 2 в 1 или 2 в 0'], ['deke', 'Коронный финт на льду'], ['one', 'Бросок в касание'], ['word', 'Своё слово, когда трибуны гудят'], ['lab', 'Планшет: посмотреть финты, нарисовать комбинацию']];
  TNOTE.p2a = 'Матчи 1–20 отмечены пройденными: открыто всё из первого пути. Перед матчами бывают решения: читай плашки под вариантами.';
  TNOTE.p2b = 'В матчах 26, 28 и 30 новые уроки: перед матчем картинка показывает, что делать.';
  TNOTE.p2c = 'Матч 31 весь в меньшинстве. Матч 35 без соперника: только ты, сторож в воротах и ведро шайб.';
  TNOTE.p2d = 'В матчах 36, 39 и 40 над партнёром его голова: твой гол её остужает. Матчи 37 и 39 идут сериями.';
  TNOTE.p2 = 'В этом наборе открыто всё из первого пути. В матчах есть решения: читай плашки под вариантами.';
  if (TP2) TSETS = TSETS.concat(TSP2);
  function tsetP2(k) { return /^p2/.test(k || ''); }
  // галочки наборов пути 2: события журнала, которые уже пишет игра (ls_* пишет lessons-next.js, record и px40_mid paths-next.js)
  function tsetMark2(e, r, ts) { if (!r) r = {}; var m = r.m || 0, inR = m >= ts.from && m <= ts.to, g = typeof G !== 'undefined' ? G : null, L = [];
    if (e === 'end' && inR) { if (!ts.pl) { ts.pl = 1; L.push(''); } if (r.you > r.riv && MATCHES[m - 1] && MATCHES[m - 1].series) L.push('ser'); }
    if (e === 'decision' && inR) L.push('dec'); if (e === 'decision' && r.key === 'back') L.push('pos'); if (e === 'px40_mid' && S.role === 'D') L.push('pos');
    if (e === 'goal' && g) { if (g.so) L.push('so'); if (g.sit === 'pp' && !g.so) L.push('pp'); if (g.sit === 'pk' && !g.so) L.push('pk'); if (r.mate) L.push('mate'); }
    if (e === 'ls_hear' && r.ok) L.push('hear'); if (e === 'ls_provok' && r.ok) L.push('prov'); if (e === 'record') L.push('rec'); if (e === 'ls_task') L.push('task'); if (e === 'ls_ghost') L.push('ghost'); if (e === 'core') L.push('core');
    var nw = false; L.forEach(function (k) { if (!k) { nw = true; return; } if (!ts.ck[k]) { ts.ck[k] = 1; nw = true; } }); return nw; }
  function tsetMark(e, r) { var ts = S.tset; if (!ts || SIM) return; if (tsetP2(ts.k)) { ts.ck = ts.ck || {}; var k2 = e === 'goal' && r && r.top && r.breath ? 'top' : e === 'shot' && r && r.one ? 'one' : e === 'play_goal' ? 'play' : e === 'word' ? 'word' : e === 'deke' ? 'deke' : e === 'lab' ? 'lab' : null, nw = tsetMark2(e, r, ts); if (k2 && !ts.ck[k2]) { ts.ck[k2] = 1; nw = true; } if (nw) save(); return; } var k = e === 'goal' && r && r.top && r.breath ? 'top' : e === 'shot' && r && r.slap ? 'slap' : e === 'shot' && r && r.one ? 'one' : e === 'play_goal' ? 'play' : e === 'word' ? 'word' : e === 'deke' ? 'deke' : e === 'lab' ? 'lab' : e === 'start' && (S.cele || 'knee') !== (ts.c0 || 'knee') ? 'cele' : null; if (!k) return; ts.ck = ts.ck || {}; if (ts.ck[k]) return; ts.ck[k] = 1; if (e === 'lab') save(); }
  function tsetList(done) { var ts = S.tset, L = ts && TTRY[ts.k]; if (!L) return ''; var ck = ts.ck || {}, n = 0, h = ''; L.forEach(function (q) { var on = !!ck[q[0]]; if (on) n++; h += '<p class="line" style="margin:4px 0"><span style="display:inline-block;width:14px;height:14px;margin-right:8px;vertical-align:-2px;border:2px solid ' + (on ? '#63c74d' : '#5a6988') + ';background:' + (on ? '#63c74d' : 'transparent') + '"></span><span style="color:' + (on ? '#63c74d' : '#ffffff') + '">' + q[1] + '</span></p>'; });
    return '<section class="panel"><span class="tag">' + (done ? 'УСПЕЛ ПОПРОБОВАТЬ' : 'ПОПРОБУЙ') + ' · ' + n + ' ИЗ ' + L.length + '</span>' + (!done && TNOTE[ts.k] ? '<p class="note">' + TNOTE[ts.k] + '</p>' : '') + h + (done ? '' : '<p class="note">Галочки ставятся сами.</p>') + '</section>'; }
  function tsetPanel() { return S.tset && !SIM ? tsetList(false) : ''; }
  function tsetOf(k) { var r = null; TSETS.forEach(function (q) { if (q[0] === k) r = q; }); return r; }
  function tsetGo(k, sure) { var q = tsetOf(k); if (!q) return;
    if (k === 'new' && !sure) { view = 'tset6'; return screen('ТЕСТ', '<span class="tag tag--red">НАБОР «НОВИЧОК»</span><h1 class="h1">НАЧАТЬ С НУЛЯ?</h1><p class="lead">Матчи, звёзды и решения на этом телефоне сотрутся. Журнал теста останется.</p>' + (function () { var o = S.tset; S.tset = { k: 'new' }; var l = tsetList(false); S.tset = o; return l; })(), '<button class="btn" type="button" data-act="tset6y">ДА, С НУЛЯ</button><button class="btn btn--ghost" type="button" data-act="any6">НАЗАД</button>'); }
    if (k === 'new') { var snd = S.sound, lang = S.lang, lefty = S.lefty; S = blank(); S.sound = snd; if (lang) S.lang = lang; if (lefty) S.lefty = lefty; }
    var was = tsetP2(k) && S.tset && S.tset.k === k ? S.tset : null; S.tset = { k: k, from: q[3], to: q[4], c0: was ? was.c0 : S.cele || 'knee', ck: was ? was.ck || {} : {} };
    if (tsetP2(k)) { S.tset.d0 = was ? !!was.d0 : !!S.done[q[4]]; if (was && was.pl) S.tset.pl = 1; } save(); log(q[3], 'tset_start', { k: k });
    if (k === 'new') { S.any = 1; save(); return runMatch(1); }
    // перед первым матчем набора: что открыто и что стоит попробовать. Отсюда можно зайти в раздевалку, на планшет и в настройки
    S.tips = S.tips || {}; S.tips.prolog = 1; S.any = 1; if (!S.role) { S.role = 'F'; S.num = S.num || '9'; } if (!S.values || S.values.length < 3) S.values = ['Упорство', 'Ответственность', 'Радость игры']; S.core = true; S.taught = true; S.res = S.res || {}; for (var i = 1; i < q[3]; i++) if (!S.done[i]) { S.done[i] = true; if (S.res[i] == null) S.res[i] = 1; }
    if (typeof SCENE !== 'undefined' && SCENE.data) { S.sc = S.sc || {}; for (var sk in SCENE.data) { var sn = parseInt(sk, 10); if (sn >= 1 && sn < q[3]) S.sc[sk] = 1; } } save();
    var go = q[3], p2n = ''; if (tsetP2(k)) { for (var j = q[4]; j >= q[3]; j--) if (!S.done[j]) go = j; if (S.tset.d0 && !S.tset.pl) p2n = '<p class="note">Матчи ' + q[3] + '–' + q[4] + ' уже пройдены. Повтор ничего не сотрёт, вопрос набора будет после первого сыгранного матча.</p>'; p2n += '<p class="note">' + TSAVE + '</p>'; }
    view = 'tset6s'; screen('ТЕСТ', '<span class="tag">' + q[1] + '</span><h1 class="h1">ПЕРЕД НАЧАЛОМ</h1>' + tsetList(false) + p2n, '<button class="btn" type="button" data-act="any6go" data-m="' + go + '">НА МАТЧ ' + go + ' ▶</button><button class="btn btn--ghost" type="button" data-act="lab">ПЛАНШЕТ И ФИНТЫ</button><button class="btn btn--ghost" type="button" data-act="home">В РАЗДЕВАЛКУ</button>'); }
  function tsetDue() { return !SIM && !!S.tset && !!S.done[S.tset.to] && !(tsetP2(S.tset.k) && S.tset.d0 && !S.tset.pl); }
  function tsetAsk() { var q = tsetOf(S.tset.k) || ['', 'НАБОР']; view = 'tset6q'; var h = '<span class="tag">' + q[1] + '</span><h1 class="h1">НАБОР ПРОЙДЕН</h1>' + tsetList(true) + '<p class="lead">Спасибо. Один вопрос: что мешало больше всего?</p>';
    TANS.forEach(function (a) { h += '<button class="opt" type="button" data-act="tset6a" data-a="' + a[0] + '"><b>' + a[1] + '</b></button>'; });
    h += '<textarea class="log" id="tset6t" maxlength="200" style="height:84px" placeholder="Или напиши своими словами и нажми «Отправить»." aria-label="Ответ своими словами"></textarea><p class="note">Ответ увидит только автор игры. Имя писать не нужно.</p>';
    screen('ТЕСТ', h, '<button class="btn" type="button" data-act="tset6a" data-a="txt">ОТПРАВИТЬ</button>'); }
  function tsetAns(a) { var t = document.getElementById('tset6t'), txt = t ? String(t.value || '').replace(/\s+/g, ' ').trim().slice(0, 200) : '', ts = S.tset || {}; if (a === 'txt' && !txt) { if (t) { t.setAttribute('placeholder', 'Напиши пару слов или выбери готовый ответ выше.'); t.focus(); } return; } var pe = ts.to === 20 && !S.path1 && !!S.done[20], nx = { p2a: 'p2b', p2b: 'p2c', p2c: 'p2d' }[ts.k]; nx = nx ? tsetOf(nx) : null; log(ts.to || 0, 'tset_answer', { k: ts.k, a: a, txt: txt, tried: Object.keys(ts.ck || {}).join(',') }); S.tset = null; save(); view = 'tset6e';
    screen('ТЕСТ', '<span class="tag">ГОТОВО</span><h1 class="h1">ОТВЕТ ЗАПИСАН</h1>' + (function () { var w = a === 'txt' ? txt : ''; TANS.forEach(function (x) { if (x[0] === a) w = x[1]; }); return w ? '<p class="lead">Твой ответ: «' + String(w).replace(/[<>&«»]/g, '') + '».</p>' : ''; })() /* V16: видно, какой ответ записан */ + '<p class="lead">Можно закрыть игру или играть дальше.</p>' + (nx ? '<p class="note">' + TSAVE + '</p>' : ''), nx ? '<button class="btn" type="button" data-act="tset6" data-s="' + nx[0] + '">ДАЛЬШЕ: МАТЧИ ' + nx[3] + '–' + nx[4] + ' ▶</button><button class="btn btn--ghost" type="button" data-act="home">В РАЗДЕВАЛКУ</button>' : pe ? '<button class="btn" type="button" data-act="tset6pe">ДАЛЬШЕ ▶</button>' : '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>'); }
  // круг 11: вход в середину без анкеты раньше молча ставил номер 9, и на плакатах трибун висел чужой номер. Теперь номер спрашивают один раз
  function numNeed() { return !S.numOk && (!S.role || !!S.any); }
  function numAsk(w, v, bad) { view = 'num6'; var cur = S.role && S.num ? String(S.num) : '';
    screen('ТЕСТ', '<span class="tag">ПЕРЕД НАЧАЛОМ</span><h1 class="h1">ТВОЙ НОМЕР</h1><p class="lead">Под каким номером ты играешь? Он будет на свитере, на плакатах трибун и в газете.</p><input class="log" id="num6" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="' + cur + '" placeholder="от 1 до 99" aria-label="Твой номер" style="height:56px;font-size:28px;text-align:center">' + (bad ? '<p class="note" style="color:#fee761">Введи номер цифрами, от 1 до 99.</p>' : '<p class="note">Спросим один раз. Номер из анкеты первого матча уже подставлен, если ты её проходил.</p>'),
      '<button class="btn" type="button" data-act="num6ok" data-w="' + w + '" data-v="' + v + '">ДАЛЬШЕ ▶</button><button class="btn btn--ghost" type="button" data-act="any6">НАЗАД</button>'); }
  function numOk(w, v) { var el = document.getElementById('num6'), n = parseInt(String(el ? el.value : '').replace(/[^0-9]/g, ''), 10);
    if (!(n >= 1 && n <= 99)) return numAsk(w, v, true);
    S.num = String(n); S.numOk = 1; save(); log(0, 'num_set', { n: n }); if (w === 's') tsetGo(v); else anyGo(v); }
  function anyScreen() {
    view = 'any6'; var h = '<span class="tag">ДЛЯ ТЕСТА</span><h1 class="h1">Наборы на 10–15 минут</h1><p class="lead">Короткий кусок игры и один вопрос в конце.</p>';
    TSETS.forEach(function (q) { h += '<button class="opt" type="button" data-act="tset6" data-s="' + q[0] + '"><b>' + q[1] + '</b><span>' + q[2] + '</span></button>'; });
    h += '<h1 class="h1" style="margin-top:14px">Любой матч</h1><p class="lead">Выбери матч. Все матчи до него отметятся как пройденные, чтобы открылись финты, характер и сцены. Звёзды и победы за них не начисляются.</p>';
    MATCHES.forEach(function (m) { if (m.pool || m.id > LIMIT) return; h += '<button class="opt" type="button" data-act="any6go" data-m="' + m.id + '"><b>' + m.id + '. ' + esc(m.name) + '</b><span>' + (S.done[m.id] ? 'пройден' : 'не пройден') + '</span></button>'; });
    screen('ТЕСТ', h, '<button class="btn btn--ghost" type="button" data-act="settings">НАЗАД</button>');
  }
  function anyGo(id) {
    id = parseInt(id, 10); if (!(id >= 1)) return; S.tips = S.tips || {}; S.tips.prolog = 1; S.any = 1;
    if (id > 1) { if (!S.role) { S.role = 'F'; S.num = S.num || '9'; } if (!S.values || S.values.length < 3) S.values = ['Упорство', 'Ответственность', 'Радость игры']; S.core = true; S.taught = true;
      S.res = S.res || {}; for (var i = 1; i < id; i++) if (!S.done[i]) { S.done[i] = true; if (S.res[i] == null) S.res[i] = 1; }
      // вход в середину: сцены пропущенных матчей считаются просмотренными, иначе перед матчем встаёт длинная очередь чужих сцен
      if (typeof SCENE !== 'undefined' && SCENE.data) { S.sc = S.sc || {}; for (var sk in SCENE.data) { var sn = parseInt(sk, 10); if (sn >= 1 && sn < id) S.sc[sk] = 1; } } }
    save(); log(id, 'any_match', {}); runMatch(id);
  }
  function fx6Act(a, el) {
    if (a === 'any6') { anyScreen(); return true; }
    if (a === 'any6go') { var m6 = el.getAttribute('data-m'); if (parseInt(m6, 10) > 1 && numNeed()) numAsk('m', m6); else anyGo(m6); return true; }
    if (a === 'tset6') { var s6 = el.getAttribute('data-s'); if (s6 !== 'new' && numNeed()) numAsk('s', s6); else tsetGo(s6); return true; }
    if (a === 'num6ok') { numOk(el.getAttribute('data-w'), el.getAttribute('data-v')); return true; }
    if (a === 'tset6y') { tsetGo('new', true); return true; }
    if (a === 'tset6pe') { pathEndNew(); return true; }
    if (a === 'tset6a') { tsetAns(el.getAttribute('data-a')); return true; }
    if (a === 'pro6n') { proNext(); return true; }
    if (a === 'pro6s') { proEnd(true); return true; }
    if (a === 'pro6re') { proPlay(starsScreen); return true; }
    return false;
  }
