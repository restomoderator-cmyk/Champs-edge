  /* ---------- Правки по разбору тестов 19-26 декабря, части 2 и 3 (27 декабря 2026) ----------
     Модуль ставит patch-pravki.py. Меняются картинка, надписи и кнопки. Правила матча, баланс и случайные числа не тронуты.
     Номера в скобках: номера находок в docs/razbor-testov-19-26dec.md. */
  var SCNOB = false;   // (1.2, 2.4) на экране решения и «Ты выбрал» картинка сцены остаётся, облачко последней реплики не рисуется
  function prNeed() { ['goalie_cool_stand_s', 'goalie_warm_stand_s', 'goalie_hot_stand_s', 'goalie_cool_butterfly', 'goalie_warm_butterfly', 'goalie_hot_butterfly', 'goalie_cool_lost', 'ice_f_skate_l', 'ice_f_skate_r', 'ice_hero_joy_s', 'ice_b_joy_s', 'ice_f_windup', 'ice_f_shot_l', 'ice_f_shot_r', 'ice_hero_cele_ear', 'crowd_calm', 'crowd_cheer', 'crowd_boo'].forEach(function (n) { img(n + '.png'); }); }
  if (typeof window !== 'undefined' && typeof setTimeout === 'function' && !SIM) setTimeout(prNeed, 200);
  // (1.4, 3.4, 1.8) вратарь готовым рисунком: gx левый край ворот вратаря (44 точки), top верх рамки 62 на 52. pose: '' стойка, 'down' на щитках, 'lost' растерян
  function prGk(c, gx, top, hot, pose) {
    var t = hot === 2 ? 'hot' : hot === 1 ? 'warm' : 'cool', im = img(pose === 'down' ? 'goalie_' + t + '_butterfly.png' : pose === 'lost' ? 'goalie_cool_lost.png' : 'goalie_' + t + '_stand_s.png'); if (!im) return false;
    c.save(); c.imageSmoothingEnabled = false; if (pose) c.drawImage(im, Math.round(gx - 9), Math.round(top), 62, 52); else c.drawImage(im, 1, 9, 62, 52, Math.round(gx - 9), Math.round(top), 62, 52); c.restore(); return true; }
  // (2.16, 3.2) кадр ленты: ноги стоят в точке (x, y), z целый множитель
  function prStrip(c, n, k, kit, x, y, z, fl) { var st = plOn() ? plStrip(n, kit) : null; if (!st) return false; c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y)); if (fl) c.scale(-1, 1); c.drawImage(st, k * 64, 0, 64, 64, -32 * z, -61 * z, 64 * z, 64 * z); c.restore(); return true; }
  function prKit(trim) { var k = figKit(); return { j: k.j, d: k.d, t: trim || k.t }; }
  // последняя атака и финал втроём: люди нынешними рисунками
  function prLaMan(c, x, fy, o, big) {
    var t = plNow(), kit = prKit(o.trim), own = !o.trim, z = big || 1;
    if (o.arms === 'up' || o.arms === 'pump') return prStrip(c, own ? 'ice_hero_joy_s' : 'ice_b_joy_s', Math.floor(t * 10 + x) % 10, kit, x, fy + (o.by || 0), z, false);
    if (o.arms === 'lift') { var w = plOn() ? plStrip('ice_f_windup', kit) : null; if (!w) return false; c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(fy)); if (o.flip) c.scale(-1, 1); c.drawImage(w, -25 * z, -51 * z, 51 * z, 54 * z); c.restore(); return true; }
    if (o.arms === 'shoot') return prStrip(c, 'ice_f_shot_r', 3, kit, x, fy, z, !!o.flip);
    if (o.arms === 'ear') return prStrip(c, 'ice_hero_cele_ear', 2 + Math.floor(t * 8) % 8, kit, x, fy, z, !!o.flip);
    return plFig(c, x, fy - 22.5, { legs: 'glide', arms: 'stick', flip: o.flip, z: 1.5, jersey: kit.j, dark: kit.d, trim: kit.t }); }
  // (1.5) трибуны: скамейки стоят, двигаются только люди. Картинка делится на два слоя один раз
  // Слои свои у каждой арены (29 декабря: запоминались только по настроению, и после первого матча все арены сверху показывали трибуны первой).
  // У полос из Blender есть рисунок пустой трибуны ar_<арена>_crowd_empty.png: что от него отличается, то люди
  var PRCR = {};
  function prCrowd(n, im) { var ar = typeof PL2MAP !== 'undefined' && PL2MAP ? String(PL2MAP['crowd_calm.png'] || '').replace('_calm.png', '') : '', en = ar ? ar + '_empty.png' : ''; if (ar && !AS[en]) return null; n = ar + '|' + n; if (PRCR[n]) return PRCR[n]; if (ar) return prCrowdAr(n, im, img(en)); try {
      var w = im.naturalWidth, h = im.naturalHeight, a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = w; a.height = b.height = h; var p = a.getContext('2d'), q = b.getContext('2d'); p.drawImage(im, 0, 0); var id = p.getImageData(0, 0, w, h), d = id.data, x, y, i, v;
      q.fillStyle = '#181425'; q.fillRect(0, 0, w, h);
      for (y = 0; y < h; y++) { var row = 0; for (x = 0; x < w; x++) { i = (y * w + x) * 4; v = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; if (v === 0x181425) d[i + 3] = 0; else if (v === 0x00ffff || v === 0x1d979f || v === 0x3fbabb || v === 0x374f81 || v === 0x5f83a4) { row = '#' + (0x1000000 + v).toString(16).slice(1); d[i + 3] = 0; } } if (row) { q.fillStyle = row; q.fillRect(0, y, w, 1); } }
      p.putImageData(id, 0, 0); PRCR[n] = { p: a, b: b }; return PRCR[n]; } catch (e) { return null; } }
  function prCrowdAr(n, im, em) { if (!em || !em.naturalWidth) return null; try {
      var w = im.naturalWidth, h = im.naturalHeight, K = /boo$/.test(n) ? [1.02, 0.84, 0.84] : [1, 1, 1], cv2 = [0, 1].map(function () { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }), q = cv2.map(function (c) { return c.getContext('2d'); }), i, j, df; q[0].drawImage(im, 0, 0); q[1].drawImage(em, 0, 0);
      var a = q[0].getImageData(0, 0, w, h), b = q[1].getImageData(0, 0, w, h); for (i = 0; i < w * h * 4; i += 4) { df = 0; for (j = 0; j < 3; j++) { b.data[i + j] = Math.min(255, b.data[i + j] * K[j]); df = Math.max(df, Math.abs(b.data[i + j] - a.data[i + j])); } if (df < 3) a.data[i + 3] = 0; }
      q[0].putImageData(a, 0, 0); q[1].putImageData(b, 0, 0); return (PRCR[n] = { p: cv2[0], b: cv2[1] }); } catch (e) { return null; } }
  // (1.12, 2.6) шайба после гола лежит в сетке, первую секунду; вставка празднования ждёт 0,6 с, чтобы шайбу было видно. Часы вставки и матча те же, меняется только то, что нарисовано
  function prIce(g) {
    if (SIM || DVDEEP) return; var n = g.prN; if (n && g.T - n.t < 1.3 && g.puck.s !== 'fly') puckAt(n.x, 57); }
  function prCnH(g) { return S.dvGoal === false ? 0 : g.cn === DVCNS && DVCNH > 0 ? DVCNH : 0.6; }
  // (2.19) карточка перед матчем пути 3: сюжет и правило матча, остальное по кнопке «НОВЫЕ ПРАВИЛА»
  var PRMB = { x: 40, w: 240, h: 34 };
  function prCard(g, tail) {
    g.prMore = null; tail = String(tail || '').trim(); if (SIM || !tail || !g.pauseText || typeof pxPath !== 'function' || pxPath(M.id) !== 3) return; var full = g.pauseText[1], at = full.indexOf(tail); if (at < 0 || full.length < 260) return;
    var pg = tail.split(/\s(?=Метеор теперь|В меньшинстве и в концовке|Малой верит|Когда над Малым|Соперник изучил|Новое: |Малой вырос|Чем больше ведёшь)/), head = full.slice(0, at).trim();
    if (/^(Правило финала|Новое: (слева|справа))/.test(pg[0])) head += ' ' + pg.shift(); if (!pg.length) return;
    g.pauseText[1] = head; g.prMore = { i: -1, pg: pg, cur: g.pauseText }; }
  function prMoreOn(g) { return !!(g && g.prMore && g.pause > 0 && g.pauseHold && g.pauseText === g.prMore.cur); }
  function prMoreY() { return H - 52; }
  function prMoreDraw(g) { if (!prMoreOn(g) || g.prMore.i >= 0) return; var y = prMoreY(), b = PRMB; R(OUT, b.x - 3, y - 3, b.w + 6, b.h + 6); R('#feae34', b.x, y, b.w, b.h); R('#fee761', b.x, y, b.w, 4); cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = OUT; cx.fillText(tr('НОВЫЕ ПРАВИЛА') + ': ' + g.prMore.pg.length, W / 2, y + 13); }
  function prMoreTap(q) {
    var g = G; if (SIM || !prMoreOn(g)) return false; var m = g.prMore, y = prMoreY(); if (m.i < 0) { if (!(q[0] > PRMB.x - 6 && q[0] < PRMB.x + PRMB.w + 6 && q[1] > y - 6 && q[1] < y + PRMB.h + 8)) return false; } else { if (g.pauseAge < 0.5) return true; if (m.i >= m.pg.length - 1) return false; }
    m.i++; g.pauseText = m.cur = [tr('НОВЫЕ ПРАВИЛА') + (m.pg.length > 1 ? ': ' + (m.i + 1) + '/' + m.pg.length : ''), m.pg[m.i]]; g.pauseAge = 0; g.pauseHold = true; g.uiHoldMax = 30; g.pause = Math.max(g.pause, 1); return true; }
  // (2.15) матч 60, сюжетная осада: всё это время видно, что управление отключено по сюжету и когда оно вернётся
  function prSiege(g) { if (!g.r12sg || g.seg !== 2) return; var left = Math.max(1, Math.ceil(g.segLen - g.t)), hot = g.prTap && plNow() - g.prTap < 0.5; r12Plate('ЭТО СЮЖЕТ: ИГРАЕТ КОМАНДА', 'ТЫ СНОВА В ИГРЕ ЧЕРЕЗ ' + left + ' С: В ОВЕРТАЙМЕ', 300, hot ? '#ffffff' : '#2ce8f5'); }
  // (2.11) сирена не обрывает празднование и не переносит его в следующий период: она звучит, когда герой отпраздновал
  function prHold(g) { return !SIM && !!g.cele && g.celA > 0; }
  function prHorn(g) { if (SIM) return; g.cele = null; g.celA = 0; g.cn = null; }
  // (2.12) планшет: убрать комбинацию можно и из паузы
  function prPdDel() { S.pd = null; save(); if (PDPZ) { PDPZ = false; if (G) { G.pdNew = 0; if (G.play && G.play.rt) G.play.rt = null; } log(M ? M.id : 0, 'pause_pd', { n: 0 }); view = 'quit'; quit(); return true; } labScreen(); return true; }
  // (2.3, 3.2) шаг назад в прологе и заставках
  function proPrev() { var p = PRO6; if (!p || (p.i === 0 && p.b === 0)) return; var now = Date.now(); if (now - (p.nt || 0) < 280) return; p.nt = now; if (p.b > 0) { p.b--; p.bt0 = now; } else { p.i--; p.b = PROR[p.i][1].length - 1; p.t0 = p.bt0 = now; } p.full = true; p.shown = -1; proDots(); if (p.still) proFrame(); else proText(); }
