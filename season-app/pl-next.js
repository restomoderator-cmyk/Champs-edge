  /* ---------- графика PixelLab (19 декабря 2026): игроки и вратарь, эффекты, интерфейс, подарок ----------
     Файлы ставит tools/pl_install.py (art/pixellab-*-19dec -> assets/). Крючки ставит patch-pl.py.
     Везде запасной путь: нет файла (или идёт расчёт ботов SIM), игра рисует как раньше.
     Ленты кадров игроков 64 на 64 (точка опоры на 7 точек левее и выше кадра 51 на 54). Ленты «вправо» зеркалить нельзя (хват станет правым):
     для движения влево берутся свои ленты _l нападающего (у защитника и Штанги своих нет). */
  var PLA = { ice_f_skate_r: [16, 70, 7], ice_f_skate_l: [16, 70, 6], ice_f_shot_r: [6, 80, 7], ice_f_pass_r: [4, 90, 7], ice_f_pass_l: [4, 90, 6], ice_f_stop_r: [5, 90, 7], ice_f_stop_l: [5, 90, 6], ice_f_joy_r: [10, 90, 7], ice_f_joy_l: [10, 90, 6],
    ice_d_skate_r: [16, 70, 7], ice_d_pass_r: [4, 90, 7], ice_d_stop_r: [5, 90, 7], ice_d_joy_r: [10, 90, 7], ice_d_shot_r: [6, 80, 7], ice_b_skate_r: [16, 70, 7], ice_b_pass_r: [4, 90, 7], ice_b_stop_r: [5, 90, 7], ice_b_joy_r: [10, 90, 7],
    ice_hero_spinorama: [9, 80, 7], ice_hero_pump_fake: [10, 80, 7], ice_hero_lacrosse: [9, 90, 7], ice_hero_cele_knee: [11, 90, 7], ice_hero_cele_ear: [10, 100, 7], ice_hero_cele_point: [11, 100, 7], ice_hero_cele_jump: [8, 90, 7], ice_hero_cele_glass: [8, 100, 7], ice_hero_five: [5, 90, 7] };
  // эффекты: [ширина кадра, высота, кадров, кадров в секунду, по кругу]
  var PLF = { fx_goal: [64, 64, 12, 12, 0], fx_goal_top: [64, 64, 12, 16, 0], fx_post: [32, 32, 8, 12, 0], fx_board: [32, 32, 8, 12, 0], fx_snow: [48, 32, 10, 15, 0], fx_trail: [16, 48, 6, 12, 1], fx_trail_top: [16, 48, 6, 12, 1], fx_camera: [16, 16, 6, 12, 0],
    fx_confetti: [64, 64, 16, 12, 0], fx_confetti_rain: [64, 64, 12, 12, 1], fx_firework: [64, 64, 14, 14, 0], fx_stop_snow_r: [40, 24, 6, 11, 0], fx_stop_snow_l: [40, 24, 6, 11, 0] };
  var PLSTR = {}, PLFXL = [], PLSEED = 7, PLLAST = null, PLT0 = 0, PLPASS = -9, PLSNOW = {};
  function plOn() { return artOn(); }
  function plRnd() { PLSEED = (PLSEED * 1664525 + 1013904223) >>> 0; return PLSEED / 4294967296; }   // свои случайные числа: рисунок не трогает Math.random игры
  function plHas(n) { return !!AS[n + '.png']; }
  function plNow() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; }

  // ===== игроки: наборы кадров помнят свой набор (f, d, b) и цвета формы =====
  var plArtSpr0 = artSpr; artSpr = function (set, c, hero) { var b = plArtSpr0(set, c, hero); if (b) { b.set = set; b.kit = c; PLLAST = b; } return b; };
  var plMk0 = mk; mk = function (path) { PLLAST = null; var b = plMk0(path); if (b && b.art && PLLAST) { b.set = PLLAST.set; b.kit = PLLAST.kit; } return b; };
  // лента в цветах формы (холст во всю ленту) или null
  function plStrip(n, kit) { var f = n + '.png'; if (!AS[f]) return null; var k = n + (kit ? kit.j + kit.d + kit.t : ''); if (PLSTR[k]) return PLSTR[k]; var c = artFrame(f, kit || null); if (c) PLSTR[k] = c; return c; }
  // в какую сторону едет и не тормозит ли: считается там же, где шаг катания
  var plStride0 = strideOf; strideOf = function (o, x, y, dt, push, force) { var lx = o.lx, was = o.on, mv = o.mv || 0; plStride0(o, x, y, dt, push, force);
    if (lx != null && dt > 0 && Math.abs(x - lx) / dt > 24) o.dir = x > lx ? 1 : -1;
    if (was && !o.on && mv > 0.85) o.stopT = 0.45; else if (o.on) o.stopT = 0; else if (o.stopT > 0) o.stopT -= dt; };
  function plDraw(c, k, x, y, ax) { cx.drawImage(c, k * 64, 0, 64, 64, Math.round(x) - ax, Math.round(y) - 7, 64, 64); }
  // снежная крошка торможения поверх ленты «стоп»
  function plStopSnow(x, y, left, fr) { var n = left ? 'fx_stop_snow_l' : 'fx_stop_snow_r', im = plSnowImg(n); if (!im || fr < 1) return; var k = Math.min(5, fr - 1); cx.drawImage(im, k * 41, 0, 41, 25, Math.round(x) - (left ? 6 : 7) + (left ? -16 : 40), Math.round(y) - 7 + 40, 41, 25); }
  // снег с голубой тенью справа снизу: на светлом льду белые точки иначе не читаются. Кадр становится на 1 точку шире и выше
  function plSnowImg(n) { if (PLSNOW[n]) return PLSNOW[n]; var im = img(n + '.png'), q = PLF[n]; if (!im || !q) return null;
    try { var c = document.createElement('canvas'), w = q[0] + 1, x, i; c.width = w * q[2]; c.height = q[1] + 1; x = c.getContext('2d'); var m = document.createElement('canvas'); m.width = im.naturalWidth; m.height = im.naturalHeight; var mx = m.getContext('2d'); mx.drawImage(im, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = '#6f93bd'; mx.fillRect(0, 0, m.width, m.height);
      for (i = 0; i < q[2]; i++) { x.drawImage(m, i * q[0], 0, q[0], q[1], i * w + 1, 1, q[0], q[1]); x.drawImage(im, i * q[0], 0, q[0], q[1], i * w, 0, q[0], q[1]); } return (PLSNOW[n] = c); } catch (e) { return null; } }
  var plSk0 = skater; skater = function (im, x, y, ph, on, off, who) {
    if (!im || !im.art || !im.set || !plOn() || !G) return plSk0(im, x, y, ph, on, off);
    var g = G, set = im.set, kit = im.kit, me = im.hero && im === spr.me, T = g.T || 0, dir = 1, stopK = -1, c, n, q, k;
    if (who) { if (who.v != null && who.hold != null) { dir = who.v < 0 ? -1 : 1; if (who.hold > 0) { if (!(who.plH > 0) || who.hold > who.plH + 0.01) who.plH0 = who.hold; who.plH = who.hold; stopK = Math.floor(((who.plH0 || who.hold) - who.hold) / 0.09); } else who.plH = 0; }
      else { dir = who.dir || 1; if (who.stopT > 0) stopK = Math.floor((0.45 - who.stopT) / 0.09); } }
    if (me) { var p = artPose(g, im);
      // с шайбой на крюке и в броске герой всегда лицом вправо: шайба и прицел игры привязаны к правому крюку
      if (g.puck && (g.puck.s === 'ready' || g.puck.s === 'fly') && !g.cele) dir = 1;
      if (p && p === im.up && (c = plStrip('ice_' + set + '_joy_' + (dir < 0 && set === 'f' ? 'l' : 'r'), kit))) { plDraw(c, 1 + Math.floor(T * 11) % 9, x, y, dir < 0 && set === 'f' ? 6 : 7); return; }
      if (p) { cx.drawImage(p, Math.round(x), Math.round(y), 51, 54); return; }
      if (T - PLPASS < 0.36 && T >= PLPASS && (c = plStrip('ice_' + set + '_pass_r', kit))) { plDraw(c, Math.min(3, Math.floor((T - PLPASS) / 0.09)), x, y, 7); return; } }
    else if (who === (g.an && g.an.mate) && g.puck && g.puck.s === 'in') dir = 1;   // партнёр с шайбой: пас уходит с правого крюка
    var L = dir < 0, ls = L ? 'f' : set, sfx = L ? '_l' : '_r', ax = L ? 6 : 7;
    if (stopK >= 0 && stopK < 5 && (c = plStrip('ice_' + ls + '_stop' + sfx, kit))) { plDraw(c, stopK, x, y, ax); plStopSnow(x, y, L, stopK); return; }
    if (on && (c = plStrip('ice_' + ls + '_skate' + sfx, kit))) { plDraw(c, Math.floor(T * 1000 / 70 + (off || 0) * 7 + (ph ? 0 : 0)) % 16, x, y, ax); return; }
    if (L && (c = plStrip('ice_f_skate_l', kit))) { plDraw(c, 0, x, y + (((T + (off || 0)) % 1.3 < 0.32) ? 1 : 0), 6); return; }
    return plSk0(im, x, y, ph, on, off);
  };
  // бросок героя: лента из шести кадров вместо двух кадров с поворотом
  function plShot(g, him, x, y) { if (!him || !him.art || !him.set || !plOn()) return false; var set = him.set === 'b' ? 'f' : him.set, c = plStrip('ice_' + set + '_shot_r', him.kit); if (!c) return false; var k = 1 - g.swing / 0.26; plDraw(c, Math.max(0, Math.min(5, 1 + Math.floor(k * 5))), x, y, 7); return true; }
  if (typeof playPass === 'function') { var plPass0 = playPass; playPass = function () { var r = plPass0.apply(this, arguments); if (r && G) PLPASS = G.T || 0; return r; }; }
  // фигура героя в празднованиях (на льду, заставка гола, праздник победы): лента вместо фигуры из кода poseFig.
  // o: та же поза, что у poseFig (legs, arms, back, flip, rot, z, jersey/dark/trim). Фигура из кода при z = 1.5 ростом как кадр 51 на 54; ленты рисуются в целое число раз.
  // Празднования зеркалить можно (хват не виден); катание берётся своей лентой _l
  function plFig(c, x, y, o) {
    if (!plOn() || !o || typeof figKit !== 'function') return false; var kit = null;
    try { if (o.jersey) kit = { j: o.jersey, d: o.dark || o.jersey, t: o.trim || '#ffffff' }; else { var fk = figKit(); kit = { j: fk.j, d: fk.d, t: fk.t }; } } catch (e) { return false; }
    var t = plNow(), n, k, fl = !!o.flip, z = o.z || 1.5, s = Math.max(1, Math.round(z / 1.5)), legs = o.legs || 'stand', arms = o.arms || 'stick';
    if (legs === 'knee') { n = 'ice_hero_cele_knee'; k = 3 + Math.floor(t * 9) % 8; }
    else if (arms === 'ear') { n = 'ice_hero_cele_ear'; k = 2 + Math.floor(t * 8) % 8; }
    else if (arms === 'aim') { n = 'ice_hero_cele_point'; k = 5 + Math.floor(t * 6) % 6; }
    else if (o.back) { n = 'ice_hero_cele_glass'; k = Math.floor(t * 10) % 8; fl = false; }
    else if (arms === 'up' || arms === 'pump') { if (legs === 'tuck') { n = 'ice_hero_cele_jump'; k = 4; } else { n = fl ? 'ice_f_joy_l' : 'ice_f_joy_r'; k = 1 + Math.floor(t * 11) % 9; fl = false; } }
    else if (arms === 'stick' && (legs === 'a' || legs === 'b' || legs === 'glide')) { n = fl ? 'ice_f_skate_l' : 'ice_f_skate_r'; k = Math.floor(t * 14) % 16; fl = false; }
    else return false;
    var st = plStrip(n, kit); if (!st) return false;
    c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y + 15 * z)); if (o.rot) c.rotate(o.rot); if (fl) c.scale(-1, 1); c.drawImage(st, k * 64, 0, 64, 64, -32 * s, -61 * s, 64 * s, 64 * s); c.restore(); return true;
  }
  // буллиты: вратарь рисунком (тот же вид сверху, что в аэрохоккее), синий цвет красится в цвет соперника
  var PLDGK = {};
  function plDuelGk(x, kc, gxr) { var im = plOn() ? img('air_keeper_blue.png') : null; if (!im) return false; var c = PLDGK[kc];
    if (!c) { try { c = document.createElement('canvas'); c.width = 60; c.height = 40; var q = c.getContext('2d'); q.drawImage(im, 0, 0); if (/^#[0-9a-f]{6}$/i.test(kc) && kc.toLowerCase() !== '#3b55b8') { var id = q.getImageData(0, 0, 60, 40), d = id.data, K = artHex(kc), i; for (i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] === 0x3b && d[i + 1] === 0x55 && d[i + 2] === 0xb8) { d[i] = K[0]; d[i + 1] = K[1]; d[i + 2] = K[2]; } q.putImageData(id, 0, 0); } PLDGK[kc] = c; } catch (e) { return false; } }
    x.drawImage(c, gxr - 31, 33); return true; }
  // плашка реплики в сценах: рамка 9-срезом (белая и жёлтая; серая «вполголоса» остаётся кодом). Координаты в точках холста сцены (1 точка рисунка = 1 точка холста)
  function pl9(c, im, t, r, b, l, x, y, w, h) { var W0 = im.naturalWidth, H0 = im.naturalHeight, mw = W0 - l - r, mh = H0 - t - b, iw = w - l - r, ih = h - t - b; if (iw < 0 || ih < 0) return false;
    c.drawImage(im, 0, 0, l, t, x, y, l, t); c.drawImage(im, l, 0, mw, t, x + l, y, iw, t); c.drawImage(im, W0 - r, 0, r, t, x + w - r, y, r, t);
    c.drawImage(im, 0, t, l, mh, x, y + t, l, ih); c.drawImage(im, l, t, mw, mh, x + l, y + t, iw, ih); c.drawImage(im, W0 - r, t, r, mh, x + w - r, y + t, r, ih);
    c.drawImage(im, 0, H0 - b, l, b, x, y + h - b, l, b); c.drawImage(im, l, H0 - b, mw, b, x + l, y + h - b, iw, b); c.drawImage(im, W0 - r, H0 - b, r, b, x + w - r, y + h - b, r, b); return true; }
  function plBubble(c, col, x, y, w, h) { if (!plOn()) return false; var n = col === '#fee761' ? 'ui_dialog_yellow.png' : col === '#ffffff' ? 'ui_dialog.png' : '', im = n ? img(n) : null; if (!im) return false; var s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; var ok = pl9(c, im, 6, 6, 8, 6, x - 2, y - 2, w + 4, h + 6); c.imageSmoothingEnabled = s0; return ok; }
  function plNameTag(c, x, y, w, h) { var im = plOn() ? img('ui_tag_cyan.png') : null; if (!im) return false; var s0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; var ok = pl9(c, im, 4, 4, 5, 4, x, y - 1, w + 2, h + 2); c.imageSmoothingEnabled = s0; return ok; }

  // ===== вратарь: позы сейва, «бабочка», пропустил =====
  function plGkPose(g) { if (!g || !plOn()) return ''; if (g.gkDn > 0.3) return '_butterfly'; if (g.glg && g.glg.t > 0.08) return g.glg.ok ? (g.glg.d > 0 ? '_glove' : '_pad') : ''; if (g.net > 0.05 && !g.empty) return '_lost'; if (g.done && g.riv > g.you) return '_joy'; return ''; }
  function plGoalie(g, gh) { var t = gh >= 0.66 ? 'hot' : gh >= 0.33 ? 'warm' : 'cool', p = plGkPose(g); return (p && img('goalie_' + t + p + '.png')) || null; }
  function plGkFlat(g) { var p = plGkPose(g); return p === '_butterfly' && !!AS['goalie_cool_butterfly.png']; }

  // ===== эффекты: один проигрыватель лент. Список { n, x, y, t, rot, flip, z } в координатах льда =====
  function plFx(n, x, y, o) { if (!plOn() || !PLF[n] || !img(n + '.png')) return false; o = o || {}; PLFXL.push({ n: n, x: x, y: y, t: -(o.wait || 0), rot: o.rot || 0, flip: !!o.flip, z: o.z || 1, ay: o.ay == null ? 0.5 : o.ay }); if (PLFXL.length > 40) PLFXL.shift(); return true; }
  function plFxDraw(g) { var now = plNow(), dt = Math.min(0.1, Math.max(0, now - PLT0)); PLT0 = now; if (!PLFXL.length) return;
    PLFXL = PLFXL.filter(function (e) { var q = PLF[e.n], im = img(e.n + '.png'); e.t += dt; if (e.t < 0) return true; var k = Math.floor(e.t * q[3]); if (k >= q[2]) return false; if (!im) return false;
      cx.save(); cx.translate(Math.round(e.x), Math.round(e.y)); if (e.rot) cx.rotate(e.rot); if (e.flip) cx.scale(-1, 1); cx.drawImage(im, k * q[0], 0, q[0], q[1], -Math.round(q[0] * e.z / 2), -Math.round(q[1] * e.z * e.ay), q[0] * e.z, q[1] * e.z); cx.restore(); return true; }); }
  // всплески гола: лента вместо квадратиков. 16 обычный гол, 30 гол в верхний угол, 40 и больше гол с сиреной и кубок, 14 удар в штангу
  var plBurst0 = burst; burst = function (x, y, n, cols) {
    if (!plOn() || !G) return plBurst0(x, y, n, cols); var ok = false, i;
    if (n === 16) ok = plFx('fx_goal', x, y + 6, { z: 1.5 });
    else if (n === 30) ok = plFx('fx_goal_top', x, y - 4, { z: 1.5 });
    else if (n >= 40) { ok = plFx('fx_goal_top', x, y - 4, { z: 2 }); plFx('fx_confetti', x - 50, y + 60, { ay: 1, wait: 0.1 }); plFx('fx_confetti', x + 50, y + 60, { ay: 1, wait: 0.25, flip: true }); }
    else if (n === 14) ok = plFx('fx_post', x, y, { z: 2 });
    if (!ok) return plBurst0(x, y, n, cols);
    // вспышки фотокамер на трибунах
    if (n >= 16 && !G.night && plHas('fx_camera')) for (i = 0; i < 5; i++) plFx('fx_camera', -EX + 10 + plRnd() * (W + 2 * EX - 20), -52 + plRnd() * 40, { wait: 0.08 + i * 0.13, z: 1 });
  };
  // след шайбы: лента по направлению полёта, вдвое шире рисунка (в одну точку он тоньше прежней полоски)
  function plTrail(g, p) { var n = p.top ? 'fx_trail_top' : 'fx_trail', im = plOn() ? img(n + '.png') : null, tr = g.trail; if (!im || !tr || tr.length < 2) return false;
    var a = tr[0], dx = p.x - a[0], dy = p.y - a[1], len = Math.hypot(dx, dy); if (len < 6) return true; var k = Math.floor((g.T || 0) * 12) % 6, L = Math.max(30, Math.min(96, len + 8));
    cx.save(); cx.translate(Math.round(p.x), Math.round(p.y)); cx.rotate(Math.atan2(dy, dx) + Math.PI / 2); cx.globalAlpha = 0.95; cx.drawImage(im, k * 16, 0, 16, 48, -16, -2, 32, L); cx.restore(); return true; }
  // ледяная крошка из-под конька: лента вместо точек из кода (age идёт по кругу 0..1, как и раньше)
  var plSpray0 = iceSpray; iceSpray = function (c, x, y, dir, age, n, seed) { var im = plOn() ? plSnowImg('fx_snow') : null; if (!im || !c || !c.drawImage) return plSpray0(c, x, y, dir, age, n, seed);
    var k = Math.floor((((age % 1) + 1) % 1) * 10); c.save(); c.translate(Math.round(x), Math.round(y)); if (dir < 0) c.scale(-1, 1); c.drawImage(im, k * 49, 0, 49, 33, 0, -30, 49, 33); c.restore(); };
  // праздник кубка: конфетти сверху плиткой вместо квадратиков из кода (c: холст экрана победы 320 на Hh). Салют fx_firework лежит в запасе: тёмного экрана победы в игре нет
  function plParty(c, t, cup, Hh) { if (!plOn() || !cup) return false; var r = img('fx_confetti_rain.png'), i, j, k; if (!r) return false; if (t < 2.5) return true;
    k = Math.floor(t * 12) % 12; c.save(); c.globalAlpha = Math.min(1, (t - 2.5) * 2); for (i = 0; i < 5; i++) for (j = 0; j * 64 < Hh; j++) c.drawImage(r, k * 64, 0, 64, 64, i * 64, j * 64, 64, 64); c.restore(); return true; }

  // ===== подарок первому составу: золотая шайба матча рисунком =====
  function plGoldPuck(x, y, k) { var im = plOn() ? img('puck_gold_shine.png') : null; if (!im) return false; cx.drawImage(im, (k % 9) * 10, 0, 10, 6, x - 5, y - 3, 10, 6); return true; }
  function plPuckPic(gold) { var f = gold ? 'puck_gold_big.png' : 'puck_big.png'; return plOn() && AS[f] ? AS[f] : ''; }

  // ===== говорящий рот: на спокойном лице при речи кадры идут по кругу (110-130 мс), у остальных эмоций пара «закрыт / открыт» =====
  function plMouth(base, emo, o) {
    if (!o.speak || emo !== 'norm' || !plOn()) return '';
    var p = 'fc_' + base + '_norm_', seq = AS[p + 'rot1.png'] ? ['c', 'rot1', 'o', AS[p + 'rot2.png'] ? 'rot2' : 'o', 'o', 'rot1'] : AS[p + 'm.png'] ? ['c', 'm', 'o', 'm'] : AS[p + 'rot_small_open.png'] ? ['c', 'rot_small_open', 'o', 'rot_small_open'] : null; if (!seq) return '';
    var f = p + seq[Math.floor(Date.now() / 120) % seq.length] + '.png'; return AS[f] && img(f) ? f : '';
  }

  // ===== интерфейс: кнопки и рамки 9-срезом (1 точка рисунка = 2 точки экрана), значки и звёзды картинками =====
  function plU(n) { return 'url(' + AS[n + '.png'] + ')'; }
  function plBi(n, t, r, b, l) { return 'border-style:solid;border-color:transparent;border-width:' + t * 2 + 'px ' + r * 2 + 'px ' + b * 2 + 'px ' + l * 2 + 'px;border-image:' + plU(n) + ' ' + t + ' ' + r + ' ' + b + ' ' + l + ' fill stretch;background:none;box-shadow:none;image-rendering:pixelated;'; }
  function plCss() {
    if (!plOn() || document.getElementById('plcss')) return; var s = '', R = 'html body ';
    if (plHas('ui_btn')) { s += R + '.btn{' + plBi('ui_btn', 8, 8, 10, 8) + 'padding:0 2px;min-height:52px}' + R + '.btn:active{' + plBi('ui_btn_down', 8, 8, 10, 8) + '}' + R + '.btn:disabled,' + R + '.btn[aria-disabled="true"]{' + plBi('ui_btn_off', 8, 8, 10, 8) + '}'; }
    if (plHas('ui_btn2')) { s += R + '.btn.btn--ghost{' + plBi('ui_btn2', 10, 10, 10, 10) + 'padding:0}' + R + '.btn.btn--ghost:active{' + plBi('ui_btn2_down', 10, 10, 10, 10) + '}' + R + '.btn.btn--ghost:disabled{' + plBi('ui_btn2_off', 10, 10, 10, 10) + '}'; }
    if (plHas('ui_panel')) s += R + '.panel{' + plBi('ui_panel', 10, 10, 10, 10) + 'padding:0}' + R + '.panel.panel--hot{' + plBi('ui_panel_hot', 10, 10, 10, 10) + '}';
    if (plHas('ui_chip')) { s += R + '.opt{' + plBi('ui_chip', 6, 6, 8, 6) + 'padding:2px 4px}' + R + '.opt[aria-pressed="true"]{' + plBi('ui_chip_on', 6, 6, 8, 6) + '}' + R + '.opt:disabled{' + plBi('ui_chip_off', 6, 6, 8, 6) + '}';
      s += R + '.hib,' + R + '.chip{' + plBi('ui_chip', 6, 6, 8, 6) + 'padding:0}' + R + '.chip[aria-pressed="false"]{' + plBi('ui_chip_off', 6, 6, 8, 6) + '}' + R + '.hib img.plhi{width:24px;height:24px;image-rendering:pixelated;display:block}';
      s += R + '.card{' + plBi('ui_chip', 6, 6, 8, 6) + 'padding:4px 2px}' + R + '.card[aria-pressed="true"]{' + plBi('ui_chip_on', 6, 6, 8, 6) + 'color:#fff}'; }
    if (plHas('ui_tag')) s += R + '.tag{' + plBi('ui_tag', 4, 4, 5, 4) + 'padding:0 2px}' + R + '.tag.tag--red{' + plBi('ui_tag_red', 4, 4, 5, 4) + '}' + R + '.tag.tag--mute{' + plBi('ui_tag_mute', 4, 4, 5, 4) + '}';
    // плашка со своим цветом в разметке (неактивная строка характера): серая рамка, иначе светлый текст ложится на жёлтое
    if (plHas('ui_tag_mute')) s += R + '.tag[style*="background"]{' + plBi('ui_tag_mute', 4, 4, 5, 4) + 'border-left-width:5px;border-right-width:5px}';
    // кнопка паузы в матче была жёлтой: рамка выбранного
    if (plHas('ui_chip_on')) s += R + '#pausebtn{' + plBi('ui_chip_on', 6, 6, 8, 6) + '}';
    if (plHas('ui_chip')) s += R + '.opt{justify-content:center}';
    // мини-игры двора, квиз: те же кнопки, что в игре (главная золотая, вторая тёмная)
    if (plHas('ui_btn')) s += R + '.a2-btn,' + R + '.rk-btn,' + R + '.r3-btn,' + R + '.cq-btn:not(.cq-btn--ghost):not(.cq-story):not([disabled]),' + R + '.dv-row button:not(.dv-b2){' + plBi('ui_btn', 8, 8, 10, 8) + 'padding:0 2px}' + R + '.a2-btn:active,' + R + '.rk-btn:active,' + R + '.r3-btn:active{' + plBi('ui_btn_down', 8, 8, 10, 8) + '}';
    if (plHas('ui_btn2')) s += R + '.a2-opt,' + R + '.r3-opt,' + R + '.rk-opt,' + R + '.cq-btn.cq-btn--ghost,' + R + '.dv-row button.dv-b2,' + R + '.ydbar button{' + plBi('ui_btn2', 10, 10, 10, 10) + 'padding:0}';
    if (plHas('ui_star')) s += R + '.star i{font-size:0;width:30px;height:30px;background:' + plU('ui_star_off') + ' center/24px 24px no-repeat;image-rendering:pixelated;display:block}' + R + '.star.on i{background-image:' + plU('ui_star') + '}';
    if (plHas('ui_paper')) s += R + '.gflet{' + plBi('ui_paper', 14, 14, 14, 14) + 'padding:0 2px}';
    if (plHas('gf_badge')) s += R + '.gfb{background:' + plU('gf_badge') + ' 2px center/16px 16px no-repeat #fee761;padding-left:20px;image-rendering:pixelated}';
    if (plHas('gf_seal')) s += R + '.gflet .gflet__sign::before{content:"";width:32px;height:32px;margin-right:auto;align-self:center;background:' + plU('gf_seal') + ' center/32px 32px no-repeat;image-rendering:pixelated}';
    if (plHas('gf_envelope')) s += R + '.opt[data-act="giftletter"]{position:relative;padding-right:62px}' + R + '.opt[data-act="giftletter"]::after{content:"";position:absolute;right:4px;top:50%;width:52px;height:42px;margin-top:-21px;background:' + plU('gf_envelope') + ' center/52px 42px no-repeat;image-rendering:pixelated}';
    if (plHas('ic_back')) s += R + '.chip.chip--back{font-size:0;background:' + plU('ic_back') + ' center/24px 24px no-repeat;image-rendering:pixelated}';
    // значки вместо символов системного шрифта: сам символ остаётся в тексте (его читают проверки и экранный диктор), но не виден
    s += '.plg{display:inline-block;overflow:hidden;color:transparent!important;text-shadow:none!important;background:center/contain no-repeat;image-rendering:pixelated;vertical-align:middle;width:12px;height:12px;line-height:12px;font-size:8px;letter-spacing:0;font-style:normal;text-indent:0;flex:none}.plg.plg--b{width:24px;height:24px;line-height:24px}.plg.plg--a{width:16px;height:16px;line-height:16px}.plg.plg--a.plg--s{width:8px;height:8px;line-height:8px}.dch .plg{margin:0 4px}.cinebtn .plg{width:8px;height:8px;line-height:8px}';
    var st = document.createElement('style'); st.id = 'plcss'; st.textContent = s; document.head.appendChild(st);
  }
  // значки шапки: шестерёнка и динамик
  if (typeof hubIc === 'function') { var plHubIc0 = hubIc; hubIc = function (n, s, mute) { var f = n === 'gear' ? 'ic_gear' : n === 'sound' ? 'ic_sound' : n === 'mute' || n === 'sound_off' ? 'ic_sound_off' : ''; if (f && plOn() && plHas(f)) return '<img class="hpx plhi" src="' + AS[f + '.png'] + '" alt="" width="24" height="24">'; return plHubIc0(n, s, mute); }; }
  // символы, которых нет в шрифтах игры: телефон берёт их из своего шрифта, и на разных телефонах они разные. Заменяются рисунками
  var PLG = { '\u25b6': 'ic_play_w', '\u25c0': 'ic_back', '\u2190': 'ic_back', '\u2605': 'ui_star', '\u2606': 'ui_star_off', '\u2714': 'ic_check', '\u2713': 'ic_check', '\ud83d\udd12': 'ic_lock', '\u25b2': 'ic_up', '\u25bc': 'ic_down' }, PLGRX = /\u25b6|\u25c0|\u2190|\u2605|\u2606|\u2714|\u2713|\ud83d\udd12|\u25b2|\u25bc/, PLGBUSY = false, PLGQ = false;
  function plLum(col) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(col || ''); return m ? (+m[1] * 0.3 + +m[2] * 0.59 + +m[3] * 0.11) : 255; }
  function plGlyphNode(t) {
    var p = t.parentNode; if (!p || p.nodeType !== 1 || (p.classList && p.classList.contains('plg')) || /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|TITLE)$/.test(p.tagName)) return; var v = t.nodeValue, m = PLGRX.exec(v); if (!m) return;
    var cs = getComputedStyle(p), fs = parseFloat(cs.fontSize) || 12; if (fs < 1) return; var frag = document.createDocumentFragment(), dark = plLum(cs.color) < 110;
    while (m) { var g = m[0], n = PLG[g], arrow = n === 'ic_up' || n === 'ic_down'; if (m.index) frag.appendChild(document.createTextNode(v.slice(0, m.index)));
      if (n === 'ic_play_w' && dark) n = 'ic_play'; if (arrow) { var c = cs.color; n = n === 'ic_up' ? (/\((228|247|254), ?(59|118|174)/.test(c) ? 'ic_up_hot' : /\(99, ?199/.test(c) ? 'ic_up_good' : 'ic_up') : (/\((44|0), ?(232|149)/.test(c) ? 'ic_down_cool' : /\(228, ?59/.test(c) ? 'ic_down_bad' : 'ic_down'); }
      if (AS[n + '.png']) { var e = document.createElement('i'); e.className = 'plg' + (arrow ? ' plg--a' + (fs < 12 ? ' plg--s' : '') : fs >= 20 ? ' plg--b' : ''); e.style.backgroundImage = 'url(' + AS[n + '.png'] + ')'; e.setAttribute('aria-hidden', 'true'); e.textContent = g; frag.appendChild(e); } else frag.appendChild(document.createTextNode(g));
      v = v.slice(m.index + g.length); m = PLGRX.exec(v); }
    if (v) frag.appendChild(document.createTextNode(v)); p.replaceChild(frag, t);
  }
  function plGlyphs() { PLGQ = false; if (PLGBUSY || !document.body) return; PLGBUSY = true; try { var w = document.createTreeWalker(document.body, 4, null), l = [], t; while ((t = w.nextNode())) if (PLGRX.test(t.nodeValue)) l.push(t); l.forEach(plGlyphNode); } catch (e) {} PLGBUSY = false; }
  function plGlyphsOn() { if (!plOn() || typeof MutationObserver === 'undefined' || !plHas('ic_play')) return; new MutationObserver(function () { if (PLGBUSY || PLGQ) return; PLGQ = true; setTimeout(plGlyphs, 0); }).observe(document.body, { childList: true, subtree: true, characterData: true }); plGlyphs(); }
  try { if (plOn()) { plCss(); plGlyphsOn(); } } catch (e) {}
  // ===== финты лентами PixelLab (19.12.2026): на льду (dkIceDraw) и на планшете (dkPaint) =====
  // Расчёт финта не меняется: путь героя, время, исход и полёт шайбы считает игра. Здесь только картинка: кадр ленты
  // выбирается по фазе финта, а шайба, пока она у героя, ставится на крюк этого кадра. Точки крюка нашёл tools/finty/kryuk.py
  // по пикселям (assets/*.kryuk.json), сборка вшивает их сюда: PLHK[лента][кадр] = [x, y шайбы в кадре 64 на 64, 1 если кадр спиной (шайба за телом)].
  // Нет ленты или точек, или идёт расчёт ботов: финт рисуется кодом, как раньше.
  var PLHK = /*PLHK*/{}, PLDKP = null;
  function plDkHas(n) { return plHas(n) && !!PLHK[n]; }
  function plDkKit(o) { try { if (o && o.jersey) return { j: o.jersey, d: o.dark || o.jersey, t: o.trim || '#ffffff' }; var fk = figKit(); return { j: fk.j, d: fk.d, t: fk.t }; } catch (e) { return null; } }
  // рисует кадр k ленты n, ноги на y + 15 z (как у poseFig). wm: мир уже отражён (планшет, лакросс с другой стороны), кадр рисуется без отражения.
  // Возвращает точку шайбы на крюке в координатах холста и признак «за телом»
  function plDkDraw(c, n, k, x, y, z, wm, kit) { var st = plStrip(n, kit), h = PLHK[n] && PLHK[n][k]; if (!st || !h) return null;
    var fy = Math.round(y + 15 * z), ax = plDkAx(n); c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), fy); if (wm) c.scale(-1, 1); c.drawImage(st, k * 64, 0, 64, 64, ax, -61, 64, 64); c.restore();
    var lx = ax + h[0] + 0.5; return [Math.round(x) + (wm ? -lx : lx), fy - 61 + h[1] + 0.5, h[2] || 0]; }
  // ленты влево стоят на 1 точку правее (точка опоры 6, а не 7)
  function plDkAx(n) { return /_l$/.test(n) ? -31 : -32; }
  function plDkHook(n, k, x, y, z, wm) { var h = PLHK[n] && PLHK[n][k]; if (!h) return null; var lx = plDkAx(n) + h[0] + 0.5, fy = Math.round(y + 15 * z); return [Math.round(x) + (wm ? -lx : lx), fy - 61 + h[1] + 0.5]; }
  function plDkL(a, b, v) { v = Math.max(0, Math.min(1, v)); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; }
  function plDkSeq(sq, v) { return sq[Math.max(0, Math.min(sq.length - 1, Math.floor(v * sq.length)))]; }
  var PLDK_SPIN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4], PLDK_SPINB = [4, 3, 2, 1, 0, 7, 6, 5, 4], PLDK_WIND = [0, 1, 2, 3, 4, 5], PLDK_REL = [6, 7, 8, 9], PLDK_LACREL = [7, 8];
  function plDkLac(left) { return left ? 'ice_hero_lacrosse_l' : 'ice_hero_lacrosse'; }
  function plDkSk(left, t) { return { n: left ? 'ice_f_skate_l' : 'ice_f_skate_r', k: Math.floor(t * 1000 / 70) % 16, m: 'hook' }; }
  // нужные ленты есть? Для лакросса нужна лента той стороны, куда герой смотрит в броске
  function plDkOk(k, finL) { if (!plOn() || !plDkHas('ice_f_skate_r') || !plDkHas('ice_f_skate_l')) return false;
    if (k === 'lac') return plDkHas(plDkLac(finL)); return plDkHas('ice_hero_spinorama') && plDkHas('ice_f_shot_l') && (k === 'spin' || plDkHas('ice_hero_pump_fake')); }
  // замах: кадры 0-5 ленты броска влево, шайба лежит на льду у крюка первого кадра; бросок: кадры 6-9, шайба летит от этой точки к цели игры
  function plDkWind(v) { return { n: 'ice_f_shot_l', k: plDkSeq(PLDK_WIND, v), m: 'rest', from: ['ice_f_shot_l', 0] }; }
  function plDkRel(v, T, arc) { return { n: 'ice_f_shot_l', k: plDkSeq(PLDK_REL, v), m: 'fly', from: ['ice_f_shot_l', 0], f: v, T: T, arc: arc || 0 }; }
  // ложный замах: кадры 1-9 ленты; в кадрах 2-5 клюшка в воздухе, шайба на льду едет от крюка кадра 1 к крюку кадра 6 (игра толкает её вперёд)
  function plDkPump(v) { var s = v * 9, k = Math.min(9, 1 + Math.floor(s)); if (k >= 2 && k <= 5) return { n: 'ice_hero_pump_fake', k: k, m: 'slide', a: ['ice_hero_pump_fake', 1], b: ['ice_hero_pump_fake', 6], f: Math.max(0, Math.min(1, (s - 1) / 5)) }; return { n: 'ice_hero_pump_fake', k: k, m: 'hook' }; }
  // лакросс: подъём шайбы на крюке (кадры 2-6: крюк от льда до плеча) по lift игры. В кадрах 7-8 клюшка уходит вверх: это уже бросок
  function plDkLift(left, lift) { return { n: plDkLac(left), k: 2 + Math.max(0, Math.min(4, Math.round(lift * 4))), m: 'hook' }; }
  // бросок лакросса: шайба лежит на крюке у плеча (кадр 6), потом клюшка уходит вверх (кадры 7, 8), шайба летит от крюка к цели игры.
  // scoop: за воротами шайбу не поднимали (нет ленты той стороны), подъём (кадры 2-6) в начале броска
  function plDkLacShot(left, v, T, scoop) { var n = plDkLac(left); if (scoop) { if (v < 0.45) return { n: n, k: 2 + Math.min(4, Math.floor(v / 0.45 * 5)), m: 'hook' }; v = (v - 0.45) / 0.55; }
    if (v < 0.3) return { n: n, k: 6, m: 'hook' }; var f = (v - 0.3) / 0.7; return { n: n, k: plDkSeq(PLDK_LACREL, f), m: 'fly', from: [n, 6], f: f, T: T, arc: 8 }; }
  // шайба по выбору кадра: на крюке, лежит, едет по льду или летит
  function plDkPuckAt(r, hk, x, y, z, wm) { if (!r || !hk) return null; if (r.m === 'hook') return [hk[0], hk[1]];
    if (r.m === 'slide') { var a = plDkHook(r.a[0], r.a[1], x, y, z, wm), b = plDkHook(r.b[0], r.b[1], x, y, z, wm); return a && b ? plDkL(a, b, r.f) : null; }
    var s = plDkHook(r.from[0], r.from[1], x, y, z, wm); if (!s) return null; if (r.m === 'rest') return s;
    var p = plDkL(s, r.T, r.f); p[1] -= Math.sin(Math.max(0, Math.min(1, r.f)) * Math.PI) * (r.arc || 0); return p; }
  function plDkPuckDraw(c, p, big) { var w = big ? 12 : 10, h = big ? 7 : 6; c.fillStyle = '#181425'; c.fillRect(Math.round(p[0] - w / 2), Math.round(p[1] - (big ? 4 : 3)), w, h); c.fillStyle = '#3a4466'; c.fillRect(Math.round(p[0] - w / 2 + 1), Math.round(p[1] - (big ? 3 : 2)), w - 2, 3); }
  // --- на льду. q: g.dkI, o: поза игры (flip, lift), x, y: точка фигуры (как у poseFig), z: масштаб фигуры кода (ленты рисуются 1 к 1, как игроки на льду)
  function plDkIce(g, q, o, x, y, z) {
    if (!q || !o) return false; var L = !!o.flip, T = q.t, u = Math.min(1, q.t / q.D), r = null, a;
    if (q.plOk == null) q.plOk = plDkOk(q.k, q.k === 'lac' ? !!q.mir : true); if (!q.plOk) return false;
    if (q.k === 'lac') { var um = Math.min(1, q.t / q.mv), sh = Math.max(0, (q.t - q.mv) / (q.D - q.mv));
      if (um < 1) { if ((o.lift || 0) > 0.08 && plDkHas(plDkLac(L))) { r = plDkLift(L, o.lift); if (o.lift > 0.6) q.plUp = 1; } else r = plDkSk(L, T); }
      else { var F = !!q.mir, Tl = [q.sv ? (q.mir ? NET_R - 20 : NET_L + 20) : (q.mir ? NET_R - 9 : NET_L + 9), q.sv ? 68 : 52];
        if (sh < 0.3) r = q.plUp ? { n: plDkLac(F), k: 6, m: 'hook' } : { n: plDkLac(F), k: 2 + Math.min(4, Math.floor(sh / 0.3 * 5)), m: 'hook' };
        else { a = dkE((sh - 0.3) / 0.5); r = plDkLacShot(F, a, Tl, false); } } }
    else if (q.k === 'fake') { var Tf = [NET_L + 8 + DKIN, GOAL_Y + 12];
      if (u < 0.3) r = plDkSk(false, T);
      else if (u < 0.6) r = plDkPump((u - 0.3) / 0.3);
      else if (u < 0.84) { a = (u - 0.6) / 0.24; r = a < 0.5 ? { n: 'ice_hero_spinorama', k: 1 + Math.min(3, Math.floor(a / 0.5 * 4)), m: 'hook' } : plDkWind((a - 0.5) / 0.5); }
      else r = plDkRel((u - 0.84) / 0.16, Tf, 0); }
    else { var sd = q.side || 1, Ts = [NET_L + 8 + DKIN, GOAL_Y + 12];
      if (u < 0.26) r = plDkSk(sd < 0, T);
      else if (u < 0.72) r = { n: 'ice_hero_spinorama', k: plDkSeq(sd < 0 ? PLDK_SPINB : PLDK_SPIN, (u - 0.26) / 0.46), m: 'hook' };
      else { a = (u - 0.72) / 0.28; r = a < 0.4 ? plDkWind(a / 0.4) : plDkRel((a - 0.4) / 0.6, Ts, 0); } }
    if (!r) return false; var kit = plDkKit(o), hk = plDkHook(r.n, r.k, x, y, z, false), pk = plDkPuckAt(r, hk, x, y, z, false); if (!hk || !pk || !kit) return false;
    var beh = PLHK[r.n][r.k][2] && r.m === 'hook';
    if (beh) plDkPuckDraw(cx, pk, true);
    if (!plDkDraw(cx, r.n, r.k, x, y, z, false, kit)) return false;
    q.plHide = beh ? 1 : 0; q.plPk = [pk[0], pk[1], q.pk ? q.pk[2] : 0]; q.plFr = r.n + ':' + r.k; try { var tf = cx.getTransform(); q.plTf = [tf.a, tf.b, tf.c, tf.d, tf.e, tf.f]; } catch (e) {} return true;
  }
  // --- на планшете: dkPaint сообщает фазу (PLDKP), man() спрашивает здесь, puck() берёт точку шайбы отсюда
  function plDkPad(k, t, u, mir, fail, sl) { PLDKP = { k: k, t: t, u: u, mir: !!mir, fail: !!fail, sl: sl || 0, pk: null, hide: 0, on: plDkOk(k, k === 'lac' ? !!mir : true) }; }
  function plDkMan(c, x, y, o) { var P = PLDKP; if (!P || !P.on || !o) return false; P.pk = null; P.hide = 0;
    var k = P.k, u = P.u, t = P.t, wm = P.mir, Lv = !!o.flip !== wm, r = null, s;
    function sg(a, b) { return (u - a) / (b - a); }
    if (o.arms === 'up') { if (typeof plFig === 'function' && plFig(c, x, y, o)) { P.cel = 1; return true; } return false; }
    if (k === 'lac') {
      if (u < 0.3) r = plDkSk(Lv, t);
      else if (u < 0.62) { var lf = Math.max(0, Math.min(1, sg(0.42, 0.58))); if (lf > 0.08 && plDkHas(plDkLac(Lv))) r = plDkLift(Lv, lf); else r = plDkSk(Lv, t); }
      else { s = sg(0.62, 0.84); r = plDkLacShot(Lv, s, [137, 70], !plDkHas(plDkLac(!Lv))); /* за воротами шайбу не поднимали (нет ленты той стороны): подъём в начале броска */ } }
    else if (k === 'spin') {
      if (u < 0.28) r = plDkSk(Lv, t);
      else if (u < 0.62) r = { n: 'ice_hero_spinorama', k: plDkSeq(PLDK_SPIN, sg(0.28, 0.62)), m: 'hook' };
      else if (u < 0.68) r = plDkWind(sg(0.62, 0.68));
      else r = plDkRel(sg(0.68, 0.84), [138, 74], 0); }
    else {
      if (u < 0.22) r = plDkSk(Lv, t);
      else if (u < 0.52) r = plDkPump(sg(0.22, 0.52));
      else if (u < 0.58) r = { n: 'ice_hero_spinorama', k: 1 + Math.min(3, Math.floor(sg(0.52, 0.58) * 4)), m: 'hook' };
      else if (u < 0.66) r = plDkWind(sg(0.58, 0.66));
      else r = plDkRel(sg(0.66, 0.84), [138, 76], 0); }
    var kit = plDkKit(o), hk = r && plDkHook(r.n, r.k, x, y, 1.5, wm), pk = plDkPuckAt(r, hk, x, y, 1.5, wm); if (!hk || !pk || !kit) return false;
    c.fillStyle = 'rgba(58,68,102,.28)'; c.fillRect(Math.round(x - 17), Math.round(y + 26), 34, 4);
    var beh = PLHK[r.n][r.k][2] && r.m === 'hook';
    if (beh) plDkPuckDraw(c, [pk[0] + P.sl * 70, pk[1] + P.sl * 46], false);
    if (!plDkDraw(c, r.n, r.k, x, y, 1.5, wm, kit)) return false;
    P.pk = pk; P.hide = beh ? 1 : 0; P.fr = r.n + ':' + r.k; return true; }
  // точка шайбы для puck() планшета: null: оставить точку игры; hide: шайба уже нарисована за телом
  function plDkPuck() { var P = PLDKP; if (!P || !P.on || P.cel || !P.pk) return null; return P.hide ? { hide: 1 } : P.pk; }
  if (typeof window !== 'undefined') window.__pl = { dk: function () { return PLDKP; }, hk: function () { return PLHK; }, fx: plFx, list: function () { return PLFXL; }, strips: function () { return Object.keys(PLSTR); } };
