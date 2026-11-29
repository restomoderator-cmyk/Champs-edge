  /* ---------- сцены между матчами: фигурки в раздевалке и в машине, реплики в пузырях ---------- */
  var SCENE = (function () {
    var SKIN = '#e8b796', INK = '#181425';
    function sh(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function k(v) { v = f < 0 ? v * (1 + f) : v + (255 - v) * f; return Math.max(0, Math.min(255, Math.round(v))); } return 'rgb(' + k(r) + ',' + k(g) + ',' + k(b) + ')'; }
    function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function A(c, col, a, x, y, w, h) { c.globalAlpha = a; R(c, col, x, y, w, h); c.globalAlpha = 1; }
    var CAST = {
      you: { name: 'ТЫ', shirt: '#2ce8f5', hair: '#b86f50' },
      sht: { name: 'ШТАНГА', shirt: '#2ce8f5', hair: '#feae34' },
      bat: { name: 'БАТЯ', shirt: '#2ce8f5', hair: '#3e2731', stubble: true },
      ded: { name: 'ДЕД', shirt: '#3a4466', hair: '#c0cbdc', beard: true },
      anya: { name: 'АНЯ', shirt: '#feae34', hair: '#9e2835', long: true }
    };
    function head(c, x, y, s, o) {
      function P(col, px, py, w, h) { R(c, col, x + px * s, y + py * s, w * s, h * s); }
      if (o.long) { P(o.hair, -1, 2, 14, 11); P(sh(o.hair, -0.3), 11, 4, 2, 9); }
      P(SKIN, 0, 1, 12, 11); P(sh(SKIN, -0.18), 10, 1, 2, 11); P(sh(SKIN, -0.18), 1, 11, 10, 1); P(sh(SKIN, 0.25), 1, 3, 1, 4);
      P(o.hair, 0, 0, 12, 3); P(o.hair, 0, 3, 1, 4); P(o.hair, 11, 3, 1, 4); P(sh(o.hair, 0.3), 2, 0, 5, 1); P(sh(o.hair, -0.3), 9, 1, 3, 2);
      var e = o.emo, ey = 5, B = sh(o.hair, -0.4);
      if (e === 'joy') { P(INK, 2, ey + 1, 3, 1); P(INK, 2, ey, 1, 1); P(INK, 4, ey, 1, 1); P(INK, 7, ey + 1, 3, 1); P(INK, 7, ey, 1, 1); P(INK, 9, ey, 1, 1); P(B, 2, 3, 3, 1); P(B, 7, 3, 3, 1); P(INK, 3, 8, 6, 3); P('#ffffff', 3, 8, 6, 1); P('#e43b44', 4, 10, 4, 1); P('#f2a0a0', 1, 7, 2, 1); P('#f2a0a0', 9, 7, 2, 1); }
      else if (e === 'sad') { P('#ffffff', 2, ey, 3, 2); P('#ffffff', 7, ey, 3, 2); P(INK, 3, ey + 1, 2, 1); P(INK, 8, ey + 1, 2, 1); P(B, 2, 4, 1, 1); P(B, 3, 3, 2, 1); P(B, 7, 3, 2, 1); P(B, 9, 4, 1, 1); P(INK, 4, 9, 4, 1); P(INK, 3, 10, 1, 1); P(INK, 8, 10, 1, 1); }
      else if (e === 'stern') { P(INK, 2, 4, 4, 1); P(INK, 6, 4, 4, 1); P(INK, 1, 3, 2, 1); P(INK, 9, 3, 2, 1); P('#ffffff', 2, ey, 3, 1); P('#ffffff', 7, ey, 3, 1); P(INK, 3, ey, 2, 1); P(INK, 7, ey, 2, 1); P(sh(SKIN, -0.3), 5, 6, 2, 2); P(INK, 4, 9, 5, 1); }
      else if (e === 'wow') { P('#ffffff', 2, ey - 1, 3, 3); P('#ffffff', 7, ey - 1, 3, 3); P(INK, 3, ey - 1, 2, 2); P(INK, 8, ey - 1, 2, 2); P(B, 2, 2, 3, 1); P(B, 7, 2, 3, 1); P(INK, 5, 9, 2, 2); }
      else if (e === 'smirk') { P('#ffffff', 2, ey, 3, 2); P('#ffffff', 7, ey, 3, 2); P(INK, 3, ey, 2, 2); P(INK, 8, ey, 2, 2); P(B, 2, 3, 3, 1); P(B, 7, 2, 3, 1); P(INK, 4, 9, 4, 1); P(INK, 8, 8, 1, 1); }
      else { P('#ffffff', 2, ey, 3, 2); P('#ffffff', 7, ey, 3, 2); P(INK, 3, ey, 2, 2); P(INK, 8, ey, 2, 2); P(B, 2, 3, 3, 1); P(B, 7, 3, 3, 1); P(INK, 4, 9, 4, 1); }
      if (o.beard) { P('#c0cbdc', 0, 8, 2, 4); P('#c0cbdc', 10, 8, 2, 4); P('#c0cbdc', 2, 10, 8, 2); P('#8b9bb4', 9, 10, 3, 2); if (e === 'stern') P(INK, 4, 9, 5, 1); }
      if (o.stubble) { A(c, '#3e2731', 0.35, x, y + 9 * s, 12 * s, 3 * s); }
      if (o.talk && e !== 'joy' && e !== 'wow') P(INK, 4, 9, 4, 2);
    }
    function emote(c, kind, x, y) {
      if (kind === 'sweat') { R(c, '#2ce8f5', x + 1, y, 2, 2); R(c, '#2ce8f5', x, y + 2, 4, 3); R(c, '#ffffff', x + 1, y + 2, 1, 1); }
      if (kind === 'laugh') { R(c, '#fee761', x, y + 3, 1, 3); R(c, '#fee761', x + 3, y, 1, 4); R(c, '#fee761', x + 6, y + 3, 1, 3); }
      if (kind === 'bang') { R(c, '#fee761', x, y, 3, 6); R(c, '#fee761', x, y + 8, 3, 3); }
      if (kind === 'dots') { R(c, '#ffffff', x - 2, y + 2, 14, 7); R(c, INK, x, y + 4, 2, 2); R(c, INK, x + 4, y + 4, 2, 2); R(c, INK, x + 8, y + 4, 2, 2); }
      if (kind === 'anger') { R(c, '#e43b44', x, y + 2, 7, 2); R(c, '#e43b44', x + 2, y, 2, 7); }
    }
    function man(c, x, y, o) {
      var S0 = o.shirt, D = sh(S0, -0.3), L = sh(S0, 0.25), P = '#262b44', sit = o.pose === 'sit' || o.pose === 'slump', by = y + 12, hx = x + 2, hy = y;
      A(c, '#000000', 0.3, x - 2, y + (sit ? 33 : 39), 20, 3);
      if (sit) { R(c, P, x + 1, by + 13, 14, 5); R(c, sh(P, 0.2), x + 1, by + 13, 14, 1); R(c, P, x + 2, by + 18, 5, 6); R(c, P, x + 9, by + 18, 5, 6); R(c, INK, x + 1, by + 23, 6, 3); R(c, INK, x + 9, by + 23, 6, 3); }
      else { R(c, P, x + 2, by + 14, 5, 12); R(c, P, x + 9, by + 14, 5, 12); R(c, sh(P, 0.2), x + 2, by + 14, 1, 12); R(c, INK, x + 1, by + 25, 7, 3); R(c, INK, x + 8, by + 25, 7, 3); }
      if (o.pose === 'slump') { by += 3; hy += 5; hx += 1; }
      R(c, S0, x, by, 16, 14); R(c, D, x + 12, by, 4, 14); R(c, L, x, by, 12, 1); R(c, D, x, by + 12, 16, 2); R(c, '#ffffff', x + 5, by + 4, 5, 5); R(c, D, x + 6, by + 5, 3, 3);
      if (o.pose === 'cross') { R(c, D, x - 1, by + 5, 18, 5); R(c, L, x - 1, by + 5, 18, 1); R(c, SKIN, x - 1, by + 6, 3, 3); R(c, SKIN, x + 14, by + 7, 3, 3); }
      else if (o.pose === 'slump') { R(c, S0, x - 3, by + 2, 4, 9); R(c, D, x + 15, by + 2, 4, 9); R(c, SKIN, x + 2, by + 11, 4, 3); R(c, sh(SKIN, -0.18), x + 10, by + 11, 4, 3); }
      else { R(c, S0, x - 3, by + 1, 4, 11); R(c, L, x - 3, by + 1, 4, 1); R(c, SKIN, x - 3, by + 12, 4, 3); if (o.arm === 'up') { R(c, S0, x + 15, by - 6, 4, 8); R(c, SKIN, x + 15, by - 9, 4, 3); } else { R(c, D, x + 15, by + 1, 4, 11); R(c, sh(SKIN, -0.18), x + 15, by + 12, 4, 3); } }
      R(c, sh(SKIN, -0.18), hx + 4, hy + 11, 4, 2);
      head(c, hx, hy, 1, o);
      if (o.emote) emote(c, o.emote, hx + 13, hy - 9);
    }
    function big(c, x, y, o) { c.setTransform(3, 0, 0, 3, x * 2, y * 2); man(c, 0, 0, o); c.setTransform(2, 0, 0, 2, 0, 0); }
    function locker(c, x, col, tone) {
      R(c, sh(tone, -0.45), x, 62, 40, 78); R(c, sh(tone, -0.2), x + 2, 64, 36, 3); R(c, sh(tone, -0.6), x + 2, 67, 36, 71); R(c, '#5a6988', x + 4, 70, 32, 2);
      R(c, col, x + 10, 74, 20, 26); R(c, sh(col, -0.3), x + 25, 74, 5, 26); R(c, sh(col, 0.25), x + 10, 74, 15, 2); R(c, col, x + 6, 76, 4, 12); R(c, sh(col, -0.3), x + 30, 76, 4, 12); R(c, '#ffffff', x + 16, 82, 8, 9);
      R(c, '#feae34', x + 8, 112, 10, 14); R(c, sh('#feae34', -0.35), x + 15, 112, 3, 14); R(c, '#181425', x + 22, 118, 12, 10);
    }
    function room(c, warm) {
      var tone = warm ? '#4a3f5c' : '#2f3d5e';
      var g = c.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, sh(tone, -0.35)); g.addColorStop(0.65, tone); g.addColorStop(1, sh(tone, -0.2)); c.fillStyle = g; c.fillRect(0, 0, 320, 220);
      for (var k = 0; k < 8; k++) locker(c, k * 40, '#2ce8f5', tone);
      R(c, '#b86f50', 0, 140, 320, 7); R(c, sh('#b86f50', 0.25), 0, 140, 320, 1); R(c, sh('#b86f50', -0.4), 0, 147, 320, 3);
      for (var b = 0; b < 4; b++) R(c, sh(tone, -0.55), 20 + b * 90, 150, 5, 22);
      var f = c.createLinearGradient(0, 172, 0, 220); f.addColorStop(0, sh(tone, 0.12)); f.addColorStop(1, sh(tone, -0.3)); c.fillStyle = f; c.fillRect(0, 172, 320, 48);
      for (var t = 0; t < 320; t += 32) A(c, '#000000', 0.12, t, 172, 1, 48); A(c, '#000000', 0.12, 0, 196, 320, 1);
      [70, 230].forEach(function (lx) { var lg = c.createRadialGradient(lx, 20, 4, lx, 110, 150); lg.addColorStop(0, warm ? 'rgba(254,231,97,0.34)' : 'rgba(192,230,255,0.3)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = lg; c.fillRect(0, 0, 320, 220); R(c, '#ffffff', lx - 10, 6, 20, 3); R(c, '#3a4466', lx - 12, 3, 24, 3); });
      R(c, '#181425', 150, 198, 12, 7); R(c, '#c0cbdc', 151, 203, 10, 2);
    }
    // Вечер, дорога до арены пешком
    function street(c) {
      var g = c.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, '#181425'); g.addColorStop(0.7, '#3a2f55'); g.addColorStop(1, '#262b44'); c.fillStyle = g; c.fillRect(0, 0, 320, 220);
      for (var i = 0; i < 26; i++) R(c, '#ffffff', (i * 53) % 320, (i * 29) % 60, 1, 1);
      for (var b = 0; b < 7; b++) { var bx = b * 50 - 10, bh = 40 + (b * 37) % 40; R(c, '#262b44', bx, 150 - bh, 42, bh); for (var w = 0; w < 6; w++) if ((b + w) % 3) R(c, '#feae34', bx + 6 + (w % 3) * 12, 150 - bh + 8 + Math.floor(w / 3) * 14, 5, 6); }
      R(c, '#5a6988', 0, 150, 320, 30); R(c, '#8b9bb4', 0, 150, 320, 2); for (var t = 0; t < 320; t += 26) R(c, '#3a4466', t, 152, 1, 28);
      R(c, '#3a4466', 0, 180, 320, 40); R(c, '#262b44', 0, 180, 320, 3); for (var d = 0; d < 320; d += 40) R(c, '#fee761', d + 6, 200, 20, 2);
      [40, 280].forEach(function (lx) { R(c, '#5a6988', lx, 60, 3, 100); R(c, '#fee761', lx - 6, 56, 15, 5); var lg = c.createRadialGradient(lx, 62, 2, lx, 120, 90); lg.addColorStop(0, 'rgba(254,231,97,0.35)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = lg; c.fillRect(0, 40, 320, 180); });
    }
    // Пузырь: крупный текст, табличка с именем говорящего, хвост тянется к его голове
    function bubble(c, text, name, hx, hy, kind) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.font = '600 36px Handjet, "Arial Narrow", sans-serif'; c.textBaseline = 'top';
      var ls = [], line = ''; text.split(' ').forEach(function (w) { var t = line ? line + ' ' + w : w; if (c.measureText(t).width > 572 && line) { ls.push(line); line = w; } else line = t; }); if (line) ls.push(line);
      c.setTransform(2, 0, 0, 2, 0, 0); var bh = ls.length * 18 + 8, by = 15, col = kind === 'hard' ? '#fee761' : kind === 'low' ? '#c0cbdc' : '#ffffff', tx = Math.max(24, Math.min(296, hx));
      c.fillStyle = '#0e0c18'; c.beginPath(); c.moveTo(tx - 8, by + bh); c.lineTo(tx + 10, by + bh); c.lineTo(hx + 2, hy + 2); c.closePath(); c.fill();
      R(c, '#0e0c18', 10, by + 2, 304, bh); R(c, col, 8, by, 304, bh);
      c.fillStyle = col; c.beginPath(); c.moveTo(tx - 6, by + bh - 1); c.lineTo(tx + 6, by + bh - 1); c.lineTo(hx, hy); c.closePath(); c.fill();
      c.setTransform(1, 0, 0, 1, 0, 0); c.font = '16px "Press Start 2P", monospace'; var nw = c.measureText(name).width + 20; c.setTransform(2, 0, 0, 2, 0, 0);
      R(c, '#0e0c18', 8, 2, nw / 2 + 2, 14); R(c, '#2ce8f5', 8, 2, nw / 2, 13);
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = INK; c.fillText(name, 26, 10); c.font = '600 36px Handjet, "Arial Narrow", sans-serif'; ls.forEach(function (l, n) { c.fillText(l, 30, (by + 3) * 2 + n * 36); }); c.setTransform(2, 0, 0, 2, 0, 0);
    }
    // Реплика: [кто, текст, 'кто=эмоция:значок:поза кто=...', вид пузыря]. Состояние копится от реплики к реплике.
    var DATA = {
      '1a': { title: 'ПЕРВЫЙ ДЕНЬ', bg: 'room', warm: true, cast: { you: [40, 112, 'stand'], sht: [124, 102, 'sit'], bat: [188, 102, 'sit'] }, lines: [
        ['sht', 'О, новенький. Тебя как звать?', 'sht=joy you=wow'],
        ['you', '{name}', 'you=norm sht=norm'],
        ['bat', 'Неважно. Будет Малой.', 'bat=smirk you=sad:dots'],
        ['you', 'Я вообще-то ещё расту.', 'you=stern:anger sht=joy:laugh'],
        ['sht', 'Не обижайся. Меня вообще в честь железки назвали. Я Штанга: попадаю в неё чаще, чем в ворота.', 'sht=joy::sit+up you=norm'],
        ['bat', 'Я Глеб. Для этих детей Батя: мне девятнадцать, я тут самый древний.', 'bat=smirk sht=norm::sit'],
        ['ded', 'Малой. Первая смена твоя. Посмотрим, зачем тебя сюда привезли.', 'ded=stern::cross@262,112 you=wow:bang sht=wow bat=norm', 'hard'],
        ['sht', 'Это он так здоровается.', 'sht=smirk you=norm', 'low']
      ] },
      '2a': { title: 'ВОПРОС ДЕДА', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], sht: [10, 102, 'sit'], ded: [200, 112, 'cross'] }, lines: [
        ['ded', 'Вчера я видел, как ты бросаешь. Теперь вопрос сложнее. Зачем ты команде?', 'ded=stern you=wow sht=norm', 'hard'],
        ['you', 'Ну... забивать?', 'you=sad:sweat'],
        ['ded', 'Забивать хотят все. Я спрашиваю, какой ты, когда не забивается.', 'ded=stern you=wow:dots'],
        ['sht', 'Отвечай честно. Он всё равно узнает.', 'sht=smirk you=norm', 'low']
      ] },
      '3a': { title: 'ПО ДОРОГЕ НА ИГРУ', bg: 'street', cast: { you: [96, 118, 'stand'], anya: [176, 118, 'stand'] }, lines: [
        ['anya', 'Ты молчишь уже четыре светофора.', 'anya=smirk you=sad'],
        ['you', 'Там в составе все на голову выше меня.', 'you=sad:sweat'],
        ['anya', 'В прямом смысле?', 'anya=norm'],
        ['you', 'В прямом.', 'you=stern'],
        ['anya', 'Отлично. Значит, шайбу внизу они видят хуже тебя.', 'anya=joy you=wow:bang'],
        ['you', 'Это так не работает.', 'you=smirk anya=smirk'],
        ['anya', 'Ты проверял?', 'anya=joy:laugh you=norm']
      ] },
      '3b': { title: 'РАЗДЕВАЛКА ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 107, 'slump'], sht: [140, 102, 'sit'], ded: [256, 114, 'cross'] }, lines: [
        ['sht', 'Чего лицо такое? Та шайба вообще не твоя была.', 'sht=norm you=sad:sweat:slump ded=stern'],
        ['you', 'Я мог успеть.', 'you=sad::slump'],
        ['sht', 'Мог. А я в прошлом сезоне забил в свои ворота. Дважды. В одном матче.', 'sht=joy:laugh:sit+up'],
        ['you', 'И что тебе сказали?', 'you=wow::sit sht=joy::sit'],
        ['sht', 'Что у меня хотя бы бросок поставлен.', 'sht=smirk you=smirk'],
        ['ded', 'Пропустили все пятеро. Мне интересно другое: что каждый сделает в следующей смене. Начиная с тебя, Малой.', 'ded=stern you=wow:bang sht=wow', 'hard'],
        ['sht', 'Это он так хвалит. Лет через пять привыкнешь.', 'sht=smirk you=norm', 'low']
      ] },
      '4a': { title: 'СОСТАВ', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], bat: [140, 102, 'sit'], ded: [236, 112, 'cross'] }, lines: [
        ['ded', 'Состав на первый период. Малой, ты пока сидишь.', 'ded=stern you=wow:bang bat=norm', 'hard'],
        ['you', 'За что?', 'you=stern:anger'],
        ['ded', 'Ни за что. Сидишь.', 'ded=stern you=sad:dots'],
        ['bat', 'Двигайся. Я на этой скамейке третий год сижу лучше всех в лиге. Научу.', 'bat=smirk you=sad::slump']
      ] },
      '4b': { title: 'ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], bat: [140, 102, 'sit'], sht: [216, 102, 'sit'] }, lines: [
        ['bat', 'Знаешь, что видно со скамейки? Всё. Кто закипает, кто прячется, у кого вратарь не закрывает левый угол.', 'bat=norm you=norm sht=norm'],
        ['you', 'Ты поэтому не злишься, что мало играешь?', 'you=wow'],
        ['bat', 'Злюсь. Просто сижу при этом с пользой.', 'bat=smirk you=smirk'],
        ['sht', 'Он врёт. Он там семечки ест.', 'sht=joy:laugh:sit+up bat=stern:anger', 'low']
      ] }
    };
    function stateAt(sc, i) {
      var st = {}, k; for (k in sc.cast) { st[k] = { x: sc.cast[k][0], y: sc.cast[k][1], pose: sc.cast[k][2], emo: 'norm', on: true }; for (var q in CAST[k]) st[k][q] = CAST[k][q]; }
      if (!sc.cast.ded) { st.ded = { on: false }; for (var q2 in CAST.ded) st.ded[q2] = CAST.ded[q2]; }
      for (var n = 0; n <= i; n++) { for (k in st) st[k].emote = ''; (sc.lines[n][2] || '').split(' ').forEach(function (tok) { if (!tok) return; var a = tok.split('='), id = a[0], at = a[1].split('@'), p = at[0].split(':'), o = st[id]; if (!o) return;
        o.on = true; o.emo = p[0] || o.emo; o.emote = p[1] || ''; if (p[2]) { var ps = p[2].split('+'); o.pose = ps[0]; o.arm = ps[1] || ''; } if (at[1]) { o.x = +at[1].split(',')[0]; o.y = +at[1].split(',')[1]; } }); }
      for (k in st) st[k].talk = k === sc.lines[i][0];
      return st;
    }
    function draw(c, key, i) {
      var sc = DATA[key], st = stateAt(sc, i), who = sc.lines[i][0], tx;
      c.imageSmoothingEnabled = false; c.setTransform(2, 0, 0, 2, 0, 0);
      if (sc.bg === 'street') street(c); else room(c, sc.warm);
      var ord = Object.keys(st).sort(function (a, b) { return st[a].y - st[b].y; }).filter(function (k) { return st[k].on && st[k].x != null; });
      ord.forEach(function (k) { big(c, st[k].x, st[k].y, st[k]); });
      // говорящий в свету, остальные чуть в тени
      c.fillStyle = 'rgba(14,12,24,.38)'; c.fillRect(0, 0, 320, 220); big(c, st[who].x, st[who].y, st[who]);
      bubble(c, text(key, i), CAST[who].name, st[who].x + 13, st[who].y + (st[who].pose === 'slump' ? 3 : -5), sc.lines[i][3]);
    }
    // раздевалка на главном экране: реплики зависят от того, как идёт сезон
    function homeLines() {
      var L = [], last = S.lp ? S.lp.id : S.last && S.last.id, win = S.lp ? S.lp.win : last && S.res && S.res[last], nk = (typeof nick === 'function') ? nick() : 'Малой';
      if (!S.done || !S.done[1]) return [['sht', 'Новенький? Садись, не съедим. Наверное.', 'sht=joy bat=norm'], ['bat', 'Клюшку держи крюком вниз. Остальному научим.', 'bat=smirk'], ['ded', 'Меньше разговоров. Через десять минут выход.', 'ded=stern::cross', 'hard']];
      if (last) L.push(win ? ['sht', 'Вот это мы вчера! Я, правда, опять в штангу. Но красиво.', 'sht=joy:laugh:sit+up bat=smirk'] : ['sht', 'Проиграли. Зато я нашёл, где у них в буфете пирожки.', 'sht=smirk bat=stern']);
      if (nk !== 'Малой') L.push(['bat', 'Слышал? Тебя уже зовут ' + nk + '. Растёшь.', 'bat=smirk sht=joy']);
      if ((S.trust || 0) >= 2) L.push(['ded', 'Концовку оставляю за тобой. Не заставь пожалеть.', 'ded=stern::cross', 'hard']); else if (!(S.trust || 0) && S.done[4]) L.push(['ded', 'Голову остуди. Потом поговорим про игровое время.', 'ded=stern::cross', 'hard']);
      if ((S.room || 0) >= 2) L.push(['sht', 'С тобой удобно играть. Ты там, куда я отдаю.', 'sht=joy']); else if (S.done[4]) L.push(['sht', 'Ты только не убегай вперёд. Я же пас отдаю, а не открытку шлю.', 'sht=smirk bat=joy:laugh']);
      if ((S.rep || 0) >= 2) L.push(['bat', 'Внизу пацаны автограф просили. Не у меня.', 'bat=smirk sht=wow']);
      if (S.ag && S.ag.fights) L.push(['bat', 'Дрался красиво. Глупо, но красиво.', 'bat=smirk sht=joy:laugh']);
      L.push(['bat', 'Я на этой лавке третий сезон. Знаю, где не дует.', 'bat=smirk sht=norm']);
      L.push(['sht', 'Клею клюшку. Третью за неделю. Штанги, они твёрдые.', 'sht=sad:sweat bat=joy:laugh']);
      L.push(['ded', 'Следующая игра важнее прошлой. Всегда.', 'ded=stern::cross']);
      return L;
    }
    function home(c, i) { DATA.home = { title: 'РАЗДЕВАЛКА', bg: 'room', warm: true, cast: { sht: [44, 102, 'sit'], bat: [128, 102, 'sit'], ded: [244, 112, 'cross'] }, lines: homeLines() }; var n = DATA.home.lines.length; draw(c, 'home', ((i % n) + n) % n); return n; }
    // комната-меню: та же раздевалка, но с предметами, которые нажимаются, и выходом на лёд внизу
    function hub(c, i) {
      DATA.home = { title: 'РАЗДЕВАЛКА', bg: 'room', warm: true, cast: { sht: [128, 102, 'sit'], bat: [174, 102, 'sit'], ded: [218, 112, 'cross'] }, lines: homeLines() };
      var sc = DATA.home, n = sc.lines.length; i = ((i % n) + n) % n; var st = stateAt(sc, i), who = sc.lines[i][0];
      c.imageSmoothingEnabled = false; c.setTransform(2, 0, 0, 2, 0, 0); room(c, true);
      // таблица лиги на стене
      R(c, INK, 4, 64, 72, 68); R(c, '#b86f50', 5, 65, 70, 66); R(c, '#1f4d3a', 8, 68, 64, 60); for (var r = 0; r < 5; r++) { R(c, r === 1 ? '#fee761' : '#c0cbdc', 12, 74 + r * 10, 5, 5); R(c, r === 1 ? '#fee761' : '#8fbfa5', 20, 75 + r * 10, 30 - r * 3, 3); R(c, '#ffffff', 60, 75 + r * 10, 8, 3); }
      // свой шкафчик с номером
      R(c, '#fee761', 80, 62, 40, 2); R(c, '#fee761', 80, 62, 2, 78); R(c, '#fee761', 118, 62, 2, 78); R(c, INK, 88, 103, 24, 12); R(c, '#fee761', 89, 104, 22, 10);
      // расписание матчей
      R(c, INK, 250, 64, 66, 68); R(c, '#ffffff', 252, 66, 62, 64); R(c, '#e43b44', 252, 66, 62, 8); var dn = 0; for (var k in (S.done || {})) if (S.done[k]) dn++;
      for (var q = 0; q < 12; q++) { var qx = 256 + (q % 4) * 14, qy = 80 + Math.floor(q / 4) * 16; R(c, '#c0cbdc', qx, qy, 11, 12); R(c, q < dn ? '#63c74d' : q === dn ? '#feae34' : '#ffffff', qx + 1, qy + 1, 9, 10); }
      // партнёры и тренер
      Object.keys(st).sort(function (a, b) { return st[a].y - st[b].y; }).filter(function (k) { return st[k].on && st[k].x != null; }).forEach(function (k) { big(c, st[k].x, st[k].y, st[k]); });
      // сумка с настройками
      R(c, INK, 15, 187, 52, 26); R(c, '#9e2835', 17, 189, 48, 22); R(c, '#e43b44', 17, 189, 48, 6); R(c, INK, 30, 183, 22, 5); R(c, '#9e2835', 32, 185, 18, 3); R(c, '#c0cbdc', 37, 198, 8, 8); R(c, '#9e2835', 39, 200, 4, 4);
      // коридор и выход на лёд
      R(c, '#1b1a2e', 0, 220, 320, 116); for (var t = 0; t < 320; t += 16) A(c, '#000000', 0.18, t, 220, 1, 116); R(c, '#0e0c18', 0, 220, 320, 4);
      R(c, INK, 34, 230, 252, 106); var gi = c.createLinearGradient(0, 234, 0, 336); gi.addColorStop(0, '#9fc4e8'); gi.addColorStop(0.45, '#dfe9f5'); gi.addColorStop(1, '#ffffff'); c.fillStyle = gi; c.fillRect(40, 234, 240, 102);
      R(c, '#181425', 40, 234, 240, 20); for (var d = 0; d < 26; d++) R(c, ['#e43b44', '#feae34', '#2ce8f5', '#c0cbdc', '#5a6988'][d % 5], 43 + d * 9, 238 + (d % 2) * 6, 6, 6); R(c, '#ffffff', 40, 254, 240, 4); R(c, '#fee761', 40, 258, 240, 2);
      R(c, '#e43b44', 40, 282, 240, 3); R(c, '#0099db', 40, 312, 240, 3); c.fillStyle = 'rgba(254,231,97,.16)'; c.beginPath(); c.moveTo(40, 336); c.lineTo(0, 336); c.lineTo(34, 300); c.closePath(); c.fill(); c.beginPath(); c.moveTo(280, 336); c.lineTo(320, 336); c.lineTo(286, 300); c.closePath(); c.fill();
      for (var w = 0; w < 4; w++) { R(c, '#b86f50', 8 + w * 6, 244, 2, 60); R(c, '#feae34', 6 + w * 6, 302, 6, 3); } R(c, '#5a6988', 4, 240, 28, 3);
      R(c, '#2ce8f5', 296, 292, 6, 12); R(c, '#ffffff', 297, 288, 4, 4); R(c, '#2ce8f5', 306, 294, 6, 10); R(c, '#ffffff', 307, 290, 4, 4);
      bubble(c, text('home', i), CAST[who].name, st[who].x + 13, st[who].y - 5, sc.lines[i][3]);
      c.setTransform(1, 0, 0, 1, 0, 0); c.font = '14px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillStyle = INK; c.fillText(String(S.num || ''), 200, 211); c.textAlign = 'left'; c.setTransform(2, 0, 0, 2, 0, 0);
      return n;
    }
    function text(key, i) { return DATA[key].lines[i][1].replace('{name}', S.name ? S.name + '.' : 'Меня зовут...'); }
    return { data: DATA, draw: draw, cast: CAST, text: text, home: home, hub: hub };
  })();
  var SC = null;
  var HOMEQ = 0;
  function homeRoom() { var c = document.getElementById('homeroom'); if (c) SCENE.hub(c.getContext('2d'), HOMEQ); }
  function scnWant(key) { return !!SCENE.data[key] && !(S.sc && S.sc[key]) && !SIM && !(navigator.webdriver && !window.__scenes); }
  function scnShow() {
    var sc = SCENE.data[SC.key], last = SC.i === sc.lines.length - 1;
    if (view !== 'scene' || !document.getElementById('scn')) { view = 'scene';
      screen(sc.title, '<span class="tag tag--mute">' + sc.title + '</span><canvas id="scn" width="640" height="440" data-act="scn" style="width:100%;height:auto;border:4px solid var(--slate);cursor:pointer" role="img"></canvas><p class="note" id="scnwho"></p>',
        '<div style="display:flex;gap:8px"><button class="btn btn--ghost" type="button" data-act="scnback" id="scnback" style="flex:0 0 36%">◀ НАЗАД</button><button class="btn" type="button" data-act="scn" id="scnbtn">ДАЛЬШЕ ▶</button></div><button class="btn btn--ghost" type="button" data-act="scnskip">ПРОПУСТИТЬ СЦЕНУ</button>'); }
    var cvs = document.getElementById('scn'); SCENE.draw(cvs.getContext('2d'), SC.key, SC.i);
    cvs.setAttribute('aria-label', SCENE.cast[sc.lines[SC.i][0]].name + ': ' + SCENE.text(SC.key, SC.i));
    document.getElementById('scnwho').textContent = SCENE.cast[sc.lines[SC.i][0]].name + ' · ' + (SC.i + 1) + ' из ' + sc.lines.length;
    document.getElementById('scnbtn').textContent = last ? 'ДАЛЬШЕ ▶▶' : 'ДАЛЬШЕ ▶'; document.getElementById('scnback').disabled = SC.i === 0;
  }
  function playScene(key, done) { SC = { key: key, i: 0, done: done }; log(+key.charAt(0), 'scene', { k: key }); scnShow(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (SC && view === 'scene') scnShow(); }); }
  function scnNext() { if (!SC) return; if (SC.i < SCENE.data[SC.key].lines.length - 1) { SC.i++; return scnShow(); } scnEnd(false); }
  function scnBack() { if (SC && SC.i > 0) { SC.i--; scnShow(); } }
  function scnEnd(skipped) { if (!SC) return; var d = SC.done; S.sc = S.sc || {}; S.sc[SC.key] = 1; save(); if (skipped) log(+SC.key.charAt(0), 'scene_skip', { k: SC.key, at: SC.i + 1 }); SC = null; d(); }
