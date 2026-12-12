  /* ---------- Фигурка с позами и сцены празднований. Те же клетки, что у обычной фигурки (34 на 36), но руки, ноги и клюшка двигаются ---------- */
  var FIGCV = null;
  // o: legs 'stand'|'a'|'b'|'glide'|'knee'|'tuck', arms 'stick'|'shoot'|'up'|'ear'|'point'|'pump'|'lift', lift 0..1, by, flip, rot, smile, jersey, dark, trim, z
  // форма героя сейчас: в матче та же, что на льду; в раздевалке и на планшете цвет его клуба
  function figKit() { try { if (G && G.kit && G.kit.me && (view === 'play' || view === 'quit' || view === 'pdraw')) return G.kit.me; var k = KITS[typeof pxTeamNow === 'function' ? pxTeamNow() : 'Северный Ветер'] || KITS['Северный Ветер']; return { j: k.j, d: k.d, t: k.t }; } catch (e) { return { j: '#e43b44', d: '#9e2835', t: '#ffffff' }; } }
  function poseFig(c, x, y, o) {
    o = o || {}; var KT = o.jersey ? null : figKit(), J = o.jersey || KT.j, JD = o.dark || KT.d, TR = o.trim || KT.t, /* круг 13: без заданного цвета фигурка одета в форму героя (в матче форма матча, вне матча цвет его клуба), а не в красное */ K = '#181425', GL = '#262b44', WD = '#b86f50', by = o.by || 0, z = o.z || 1.5, legs = o.legs || 'stand', arms = o.arms || 'stick', i;
    if (!FIGCV) { FIGCV = document.createElement('canvas'); FIGCV.width = 66; FIGCV.height = 66; }
    var f = FIGCV.getContext('2d'); f.clearRect(0, 0, 66, 66);
    function Q(col, rx, ry, w, h) { f.fillStyle = col; f.fillRect(16 + rx, 16 + ry, w, h); }
    function line(col, x0, y0, x1, y1, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), k; for (k = 0; k <= n; k++) Q(col, Math.round(x0 + (x1 - x0) * k / Math.max(1, n)), Math.round(y0 + (y1 - y0) * k / Math.max(1, n)), w || 2, w || 2); }
    function leg(lx, dy) { var ly = 24 + dy; Q(K, lx - 1, ly, 6, 6); Q('#ffffff', lx, ly, 4, 5); Q(J, lx, ly + 2, 4, 1); Q(K, lx - 1, ly + 5, 8, 3); Q('#c0cbdc', lx - 1, ly + 8, 9, 1); }
    if (legs === 'knee') by += 4;
    // клюшка позади тела: когда руки подняты или заняты
    if (arms === 'up') { Q(K, -1, -5 + by, 30, 4); Q(WD, 0, -4 + by, 28, 2); Q(K, 26, -5 + by, 5, 9); Q('#feae34', 27, -4 + by, 3, 7); }
    if (arms === 'ear' || arms === 'pump') { line(WD, 16, 15 + by, 22, 27 + Math.min(by, 2)); Q(K, 22, 26 + Math.min(by, 2), 7, 4); Q('#feae34', 23, 27 + Math.min(by, 2), 5, 2); }
    if (arms === 'point' || arms === 'aim') { line(WD, 4, 14 + by, -2, 27); Q(K, -7, 26, 7, 4); Q('#feae34', -6, 27, 5, 2); }
    if (arms === 'stick' || arms === 'shoot') { var sx = arms === 'shoot' ? 4 : 0; for (i = 0; i < 12; i++) Q(WD, 17 + sx + Math.floor(i * 0.6), 15 + by + i, 2, 1); Q(K, 23 + sx, 26 + by, 7, 4); Q('#feae34', 24 + sx, 27 + by, 5, 2); }
    if (arms === 'lift') { var lf = Math.max(0, Math.min(1, o.lift || 0)), ex = Math.round(24 + 4 * lf), ey = Math.round(27 - 19 * lf) + by; line(WD, 17, 14 + by, ex, ey); Q(K, ex - 1, ey - 1, 7, 4); Q('#feae34', ex, ey, 5, 2); }
    // ноги
    if (legs === 'knee') { Q(K, -9, 29, 14, 5); Q('#ffffff', -8, 30, 12, 3); Q(J, -3, 30, 1, 3); Q(K, -13, 26, 5, 8); Q('#c0cbdc', -14, 26, 1, 8); Q(K, 8, 27, 8, 7); Q('#ffffff', 9, 28, 6, 5); Q(J, 9, 30, 6, 1); }
    else if (legs === 'a') { leg(0, 1); leg(11, -2); } else if (legs === 'b') { leg(3, -2); leg(14, 1); } else if (legs === 'glide') { leg(1, 0); leg(13, -1); } else if (legs === 'tuck') { leg(2, -4); leg(11, -5); } else { leg(3, 0); leg(11, 0); }
    // дальняя рука за телом
    if (arms === 'up') { Q(K, -1, 0 + by, 5, 12); Q(J, 0, 5 + by, 3, 6); Q(GL, 0, 1 + by, 3, 4); }
    if (arms === 'point' || arms === 'aim') { Q(K, 1, 12 + by, 5, 6); Q(GL, 2, 13 + by, 3, 4); }
    // штаны, свитер
    Q(K, 2, 19 + by, 13, 7); Q('#262b44', 3, 19 + by, 11, 6); Q('#3a4466', 3, 19 + by, 11, 1);
    Q(K, 1, 9 + by, 15, 11); Q(J, 2, 10 + by, 13, 9); Q(JD, 2, 10 + by, 2, 9); Q(TR, 2, 16 + by, 13, 2); if (KT && !o.back && typeof spPatchFig === 'function') spPatchFig(Q, by); /* версия 99: нашивка спонсора на форме героя */
    // голова
    if (o.back) { Q(K, 3, 0 + by, 11, 10); Q('#f4f4f4', 4, 1 + by, 9, 8); Q(J, 4, 3 + by, 9, 1); Q('#c0cbdc', 4, 8 + by, 9, 1); Q('#ffffff', 6, 11 + by, 5, 4); Q(K, 8, 11 + by, 1, 4); }
    else { Q(K, 3, 0 + by, 11, 10); Q('#f4f4f4', 4, 1 + by, 9, 5); Q(J, 4, 3 + by, 9, 1); Q('#c0cbdc', 4, 5 + by, 4, 3); Q('#f2c9a0', 8, 6 + by, 5, 3); Q(K, 11, 6 + by, 1, 1); Q('#2ce8f5', 9, 5 + by, 5, 1);
    if (o.smile) { Q('#ffffff', 10, 8 + by, 3, 1); } }
    // ближняя рука
    if (arms === 'stick' || arms === 'shoot') { var s2 = arms === 'shoot' ? 4 : 0; Q(K, 11, 11 + by, 8 + s2, 6); Q(J, 12, 12 + by, 4 + s2, 4); Q(GL, 15 + s2, 12 + by, 3, 4); }
    else if (arms === 'lift') { Q(K, 11, 10 + by, 8, 6); Q(J, 12, 11 + by, 4, 4); Q(GL, 15, 11 + by, 3, 4); }
    else if (arms === 'up') { Q(K, 13, -1 + by, 6, 13); Q(J, 14, 5 + by, 4, 6); Q(GL, 14, 0 + by, 4, 4); }
    else if (arms === 'ear') { Q(K, -1, 3 + by, 7, 11); Q(J, 0, 9 + by, 4, 4); Q(GL, 0, 4 + by, 5, 4); Q('#f2c9a0', 2, 6 + by, 2, 2); Q(K, 12, 12 + by, 6, 6); Q(J, 13, 13 + by, 3, 4); Q(GL, 15, 13 + by, 3, 4); }
    else if (arms === 'point') { Q(K, 11, 10 + by, 15, 6); Q(J, 12, 11 + by, 8, 4); Q(GL, 20, 11 + by, 5, 4); Q(GL, 25, 12 + by, 2, 2); }
    else if (arms === 'aim') { var av = o.aim || [1, 0], al = Math.hypot(av[0], av[1]) || 1, ax = av[0] / al, ay = av[1] / al; line(K, 11, 10 + by, Math.round(11 + ax * 12), Math.round(10 + by + ay * 12), 6); line(J, 12, 11 + by, Math.round(12 + ax * 9), Math.round(11 + by + ay * 9), 4); Q(GL, Math.round(12 + ax * 11), Math.round(11 + by + ay * 11), 5, 5); }
    else if (arms === 'pump') { var pu = o.pump ? 4 : 0; Q(K, 14, -3 + by + pu, 6, 15); Q(J, 15, 4 + by + pu, 4, 7); Q(GL, 15, -2 + by + pu, 4, 5); }
    c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y)); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -1 : 1, 1); c.drawImage(FIGCV, Math.round(-33 * z), Math.round(-34 * z), Math.round(66 * z), Math.round(66 * z)); c.restore();
  }
  function figStride(t, rate) { return ['a', 'glide', 'b', 'glide'][Math.floor(t * (rate || 9)) % 4]; }
  // ледяная крошка из-под конька: без случайных чисел, чтобы кадр не дрожал
  function iceSpray(c, x, y, dir, age, n, seed) { for (var i = 0; i < (n || 8); i++) { var a = Math.sin((i + 1) * 12.9898 + (seed || 0) * 4.1) * 43758.5453; a = a - Math.floor(a); var b = Math.sin((i + 1) * 78.233 + (seed || 0)) * 12543.31; b = b - Math.floor(b); var k = (age * (0.7 + a * 0.8)) % 1, px = x + dir * (4 + k * (14 + a * 26)), py = y - Math.sin(k * Math.PI) * (5 + b * 12) + k * 3; c.fillStyle = 'rgba(255,255,255,' + (0.95 - k * 0.8).toFixed(2) + ')'; c.fillRect(Math.round(px), Math.round(py), b > 0.6 ? 3 : 2, 2); } }
  // трибуна, стекло и борт для сцен празднования. hype 0..1: насколько зрители скачут; boo: чужая трибуна
  function celStands(c, t, hype, boo, slam) {
    function B(cl, x, y, w, h) { c.fillStyle = cl; c.fillRect(Math.round(x), Math.round(y), w, h); }
    var i, r; B('#1b1a2e', -260, -120, 840, 200); for (r = 0; r < 4; r++) B(r % 2 ? '#23213a' : '#2b2946', -260, -72 + r * 30, 840, 30);
    for (r = 0; r < 4; r++) for (i = 0; i < 46; i++) { var sd = Math.sin((i + 1) * 91.7 + r * 13.3) * 1000; sd = sd - Math.floor(sd); if (sd < 0.12) continue;
      var fx = -250 + i * 18 + (r % 2) * 9, up = hype > 0 ? Math.max(0, Math.sin(t * (boo ? 16 : 11) + i * 1.7 + r)) * (boo ? 2 : 6) * hype : 0, fy = -58 + r * 30 - up + (slam && r === 3 ? Math.sin(t * 40 + i) * 1 : 0), sh = boo ? ['#3b55b8', '#1b2a6b', '#5a6988', '#3a4466'][Math.floor(sd * 4)] : ['#e43b44', '#feae34', '#f4f4f4', '#2ce8f5', '#e43b44', '#9e2835'][Math.floor(sd * 6)], hands = hype > 0.3 && Math.sin(t * 9 + i * 2.3 + r * 1.1) > (boo ? 0.2 : -0.3);
      B('#181425', fx - 1, fy + 5, 12, 14); B(sh, fx, fy + 6, 10, 12); B('#181425', fx + 1, fy - 2, 8, 8); B(sd > 0.55 ? '#f2c9a0' : '#d9a066', fx + 2, fy - 1, 6, 6); if (sd > 0.75) B(sh, fx + 2, fy - 2, 6, 2);
      if (hands) { B(sh, fx - 3, fy - 3 + (boo ? 4 : 0), 3, 9); B(sh, fx + 10, fy - 3 + (boo ? 4 : 0), 3, 9); B('#f2c9a0', fx - 3, fy - 5 + (boo ? 4 : 0), 3, 3); B('#f2c9a0', fx + 10, fy - 5 + (boo ? 4 : 0), 3, 3); } }
    // стекло со стойками и бликами
    c.fillStyle = 'rgba(143,184,216,' + (slam ? 0.42 : 0.2) + ')'; c.fillRect(-260, 34, 840, 38); for (i = 0; i < 12; i++) { B('#8b9bb4', -260 + i * 72, 34, 3, 38); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-240 + i * 72, 38, 2, 22); c.fillRect(-234 + i * 72, 44, 2, 10); }
    B('#c0cbdc', -260, 32, 840, 3);
    // борт: белый, жёлтая полоса снизу, реклама блоками
    B('#181425', -260, 71, 840, 2); B('#f4f4f4', -260, 73, 840, 20); for (i = 0; i < 9; i++) { B(['#3b55b8', '#e43b44', '#63c74d'][i % 3], -246 + i * 96, 77, 54, 11); B('#f4f4f4', -240 + i * 96, 80, 42, 2); B('#f4f4f4', -240 + i * 96, 84, 26, 2); }
    B('#fee761', -260, 93, 840, 4); B('#b86f50', -260, 97, 840, 1);
  }
  function celPaint(c, k, t, D, name) {
    var u = Math.max(0, Math.min(1, t / D)), i;
    function B(cl, x, y, w, h) { c.fillStyle = cl; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function L(a, b, v) { return a + (b - a) * Math.max(0, Math.min(1, v)); }
    function seg(a, b) { return (u - a) / (b - a); }
    function ez(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
    function eo(v) { v = Math.max(0, Math.min(1, v)); return 1 - (1 - v) * (1 - v); }
    function shadow(x, y, w) { c.fillStyle = 'rgba(58,68,102,.28)'; c.fillRect(Math.round(x - w / 2), Math.round(y), w, 4); }
    function txt(s, x, y, col, big) { c.font = (big ? 10 : 8) + 'px "Press Start 2P", monospace'; c.fillStyle = '#181425'; c.fillText(tr(s), x + 1, y + 1); c.fillStyle = col; c.fillText(tr(s), x, y); }
    c.imageSmoothingEnabled = false; c.textAlign = 'center'; c.textBaseline = 'top';
    var cfx = 160, cfy = 150, cz = 1.6, shake = 0, cap = '', hype = 0.5, boo = false, slam = false, px, py, o = {}, mate = null, fxs = [];
    if (k === 'knee') {
      if (u < 0.24) { px = L(20, 118, seg(0, 0.24)); py = 140; o = { legs: figStride(t, 12), arms: 'stick', rot: 0.1 }; cap = 'РАЗГОН'; hype = 0.5; }
      else if (u < 0.8) { var s1 = eo(seg(0.24, 0.8)); px = L(118, 318, s1); py = 142; o = { legs: 'knee', arms: 'pump', pump: Math.floor(t * 7) % 2, rot: -0.14, smile: 1 }; cap = 'НА КОЛЕНО!'; hype = 0.9; fxs.push(['trail', 118, px]); if (s1 < 0.92) fxs.push(['spray', px - 16, py + 20, -1, t * 2.2, 12]); }
      else { px = 318; py = 140 - Math.abs(Math.sin(seg(0.8, 1) * Math.PI * 2)) * 6; o = { legs: 'stand', arms: 'up', smile: 1 }; cap = 'ТВОЯ ШАЙБА'; hype = 1; fxs.push(['trail', 118, 318]); }
      cfx = L(80, 300, ez(seg(0.02, 0.8))); cfy = 104; cz = 1.9;
    } else if (k === 'ear') {
      boo = true;
      if (u < 0.3) { px = L(96, 150, seg(0, 0.3)); py = L(236, 134, ez(seg(0, 0.3))); o = { legs: figStride(t, 10), arms: 'stick' }; cap = 'К ИХ ТРИБУНЕ'; hype = 0.7; }
      else if (u < 0.84) { px = L(150, 236, seg(0.3, 0.84)); py = 134; o = { legs: 'glide', arms: 'ear', rot: -0.1, by: Math.floor(t * 3) % 2 }; cap = '«НЕ СЛЫШУ ВАС»'; hype = L(1, 0.25, seg(0.5, 0.84)); fxs.push(['waves', px, py]); }
      else { px = L(236, 262, seg(0.84, 1)); py = L(134, 150, seg(0.84, 1)); o = { legs: figStride(t, 8), arms: 'pump', pump: Math.floor(t * 6) % 2, smile: 1 }; cap = 'ТРИБУНА ЗАМОЛЧАЛА'; hype = 0.1; }
      cfx = L(130, 226, ez(seg(0.1, 0.84))); cfy = L(170, 100, ez(seg(0, 0.3))); cz = 1.9;
    } else if (k === 'point') {
      var mx, my, mo;
      if (u < 0.4) { px = 132; py = 130; mx = L(236, 214, seg(0, 0.4)); my = L(206, 196, seg(0, 0.4)); o = { legs: 'glide', arms: u < 0.08 ? 'up' : 'aim', aim: [mx - px, my - py], smile: 1 }; mo = { legs: figStride(t + 0.3, 10), arms: 'stick', flip: 1 }; cap = '«ЭТО ЕГО ПАС»'; if (u >= 0.08) fxs.push(['aimline', px + 20, py - 2, mx - 14, my - 22]); }
      else if (u < 0.6) { px = L(132, 160, ez(seg(0.4, 0.6))); py = L(130, 146, ez(seg(0.4, 0.6))); mx = L(214, 196, ez(seg(0.4, 0.6))); my = L(196, 146, ez(seg(0.4, 0.6))); o = { legs: figStride(t, 9), arms: 'aim', aim: [mx - px, my - py + 0.01], smile: 1 }; mo = { legs: figStride(t + 0.3, 9), arms: 'up', flip: 1, smile: 1 }; cap = '«ЭТО ЕГО ПАС»'; }
      else { var jb = Math.abs(Math.sin(seg(0.6, 1) * Math.PI * 3)) * 9; px = 162; py = 146 - jb; o = { legs: jb > 3 ? 'tuck' : 'stand', arms: 'up', smile: 1 }; mx = 194; my = 146 - Math.abs(Math.sin(seg(0.6, 1) * Math.PI * 3 + 0.5)) * 8; mo = { legs: 'stand', arms: 'up', flip: 1, smile: 1 }; cap = 'ГОЛ НА ДВОИХ'; hype = 1; if (u < 0.74) fxs.push(['stars', 178, 126, seg(0.6, 0.74)]); }
      mate = [mx, my, mo]; cfx = L(184, 178, ez(seg(0, 0.56))); cfy = L(130, 96, ez(seg(0.4, 0.6))); cz = L(1.6, 2.05, ez(seg(0.2, 0.6)));
    } else {
      if (u < 0.34) { var s2 = seg(0, 0.34); s2 = s2 * s2; px = L(70, 168, s2); py = L(250, 150, s2); o = { legs: figStride(t, 13), arms: 'stick', rot: 0.12 }; cap = 'РАЗГОН К СТЕКЛУ'; hype = 0.7; fxs.push(['speed', px, py]); }
      else if (u < 0.5) { var s3 = seg(0.34, 0.5); px = L(168, 186, s3); py = L(150, 62, s3) - Math.sin(s3 * Math.PI) * 26; o = { legs: 'tuck', arms: 'up', back: 1 }; cap = 'ПРЫЖОК НА БОРТ!'; hype = 0.9; }
      else if (u < 0.84) { var s4 = seg(0.5, 0.84); px = 186; py = 62 - Math.abs(Math.sin(s4 * Math.PI * 4)) * 4; o = { legs: 'stand', arms: 'up', back: 1 }; cap = 'НА БОРТУ, В СТЕКЛО!'; hype = 1; slam = s4 < 0.5; shake = s4 < 0.25 ? Math.round(Math.sin(t * 60) * 3 * (1 - s4 * 4)) : 0; fxs.push(['bang', px, s4]); }
      else { px = L(186, 200, seg(0.84, 1)); py = L(62, 150, eo(seg(0.84, 1))); o = { legs: u < 0.94 ? 'tuck' : 'stand', arms: 'up', smile: 1, flip: 0 }; cap = 'ТВОЯ ШАЙБА'; hype = 1; }
      cfx = L(110, 184, ez(seg(0, 0.4))); cfy = L(180, 72, ez(seg(0.1, 0.5))); cz = L(1.5, 2.05, ez(seg(0.2, 0.5)));
    }
    B('#0e0c18', 0, 0, 320, 340); c.save(); c.beginPath(); c.rect(8, 34, 304, 272); c.clip(); c.translate(160 + shake, 170); c.scale(cz, cz); c.translate(-Math.round(cfx), -Math.round(cfy));
    // лёд, линии, царапины
    B('#dfe9f5', -260, 97, 840, 420); B('#e43b44', -260, 232, 840, 3); for (i = 0; i < 30; i++) { c.fillStyle = 'rgba(143,184,216,.35)'; c.fillRect(-250 + i * 37 + (i % 4) * 9, 112 + (i * 53) % 150, 14 + (i % 3) * 8, 1); }
    celStands(c, t, hype, boo, slam);
    for (i = 0; i < fxs.length; i++) { var q = fxs[i];
      if (q[0] === 'trail') { c.fillStyle = 'rgba(143,184,216,.7)'; c.fillRect(q[1], 168, q[2] - q[1] - 10, 2); c.fillRect(q[1] + 6, 173, q[2] - q[1] - 22, 2); }
      if (q[0] === 'speed') { for (var sl = 0; sl < 5; sl++) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(Math.round(q[1] - 36 - sl * 7 - (t * 90 % 12)), Math.round(q[2] - 14 + sl * 9 + sl * 4), 16 + sl * 3, 2); } } }
    shadow(px, k === 'jump' ? (u < 0.34 ? py + 26 : u < 0.5 ? 150 : u < 0.84 ? 88 : 176) : k === 'ear' || k === 'point' ? py + 26 : k === 'knee' ? 168 : 172, 34);
    if (mate) { shadow(mate[0], mate[1] + 26, 34); var mq = mate[2]; var mk3 = figKit(); mq.jersey = mk3.j; mq.dark = mk3.d; mq.trim = mk3.t; poseFig(c, mate[0], mate[1], mq); }
    poseFig(c, px, py, o);
    for (i = 0; i < fxs.length; i++) { var w = fxs[i];
      if (w[0] === 'spray') iceSpray(c, w[1], w[2], w[3], w[4], w[5], 3);
      if (w[0] === 'waves') { c.lineWidth = 2; for (var a = 0; a < 4; a++) { var rr = 10 + ((t * 26 + a * 11) % 44); c.strokeStyle = 'rgba(254,231,97,' + (0.9 - rr / 54).toFixed(2) + ')'; c.beginPath(); c.arc(w[1] - 8, 30, rr, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); } txt(Math.floor(t * 5) % 2 ? 'У-У-У!' : 'У-У!', w[1] - 40, 40, '#c0cbdc'); }
      if (w[0] === 'arrow') { c.fillStyle = '#fee761'; for (var d = w[1]; d < w[2]; d += 10) c.fillRect(Math.round(d + (t * 40 % 10)), w[3], 5, 2); c.fillRect(w[2] - 2, w[3] - 3, 3, 8); c.fillRect(w[2] + 1, w[3] - 1, 3, 4); }
      if (w[0] === 'aimline') { c.save(); c.strokeStyle = '#fee761'; c.lineWidth = 2; c.setLineDash([6, 5]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(w[1], w[2]); c.lineTo(w[3], w[4]); c.stroke(); c.restore(); }
      if (w[0] === 'stars') { for (var st = 0; st < 8; st++) { var an = st * 0.785, rd = 6 + w[3] * 26; B(st % 2 ? '#fee761' : '#ffffff', w[1] + Math.cos(an) * rd, w[2] + Math.sin(an) * rd, 3, 3); } }
      if (w[0] === 'bang') { if (w[2] < 0.3) { c.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - w[2] / 0.3)).toFixed(2) + ')'; c.fillRect(w[1] - 46, 34, 92, 38); } c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; for (var g2 = 0; g2 < 3; g2++) { var ro = 16 + ((t * 40 + g2 * 14) % 40); c.beginPath(); c.arc(w[1], 60, ro, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } } }
    c.restore();
    B('#0e0c18', 0, 0, 320, 34); B('#0e0c18', 0, 306, 320, 34); c.font = '10px "Press Start 2P", monospace'; c.fillStyle = '#fee761'; c.fillText(tr('ГОЛ! ' + name), 160, 12);
    c.font = '8px "Press Start 2P", monospace'; c.fillStyle = '#c0cbdc'; c.fillText(tr(cap), 160, 318);
    if (u < 0.08) { c.fillStyle = 'rgba(255,255,255,' + (0.8 * (1 - u / 0.08)).toFixed(2) + ')'; c.fillRect(0, 34, 320, 272); }
    if (u > 0.2) { c.fillStyle = '#5a6988'; c.textAlign = 'right'; c.fillText(tr('НАЖМИ: ДАЛЬШЕ'), 308, 294); }
    c.textAlign = 'left';
  }
  var CELN = { knee: 'ПРОЕЗД НА КОЛЕНЕ', ear: 'ЛАДОНЬ К УХУ', point: 'ЭТО ЕГО ПАС', jump: 'ПРЫЖОК НА БОРТ' };
  window.__fx7 = { cel: celPaint, fig: poseFig, dk: typeof dkPaint === 'function' ? dkPaint : null };
