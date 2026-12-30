  /* ---------- графика PixelLab, нарисованная 19 декабря 2026 днём: раздевалки клубов, арены, матч в 8 сторон, двор, квиз ----------
     Файлы ставит tools/pl_install2.py (art/pixellab-*-19dec -> assets/). Крючки ставит patch-pl2.py, числа (опора, крюк, сдвиги) сборка берёт из json пакетов.
     Везде запасной путь: нет файла (или идёт расчёт ботов SIM), игра рисует как раньше. Расчёт игры не меняется: только картинка. */
  var PL2 = /*PL2DATA*/{}, PL2RM = null, PL2MAP = null;
  function pl2On() { return artOn(); }
  function pl2Im(n) { return pl2On() && AS[n] ? img(n) : null; }

  // ===== раздевалки по клубу: room_<клуб>_<свет>.png, нарисованы сразу в цветах клуба (без перекраски) =====
  function pl2Room(key, kt, warm) {
    if (!pl2On() || !PL2.rooms) return null; var k = key && String(key).charAt(0) === '0' ? 'ded' : kt, q = PL2.rooms[k]; if (!q) return null;
    var im = pl2Im('room_' + k + '_' + (warm ? 'warm' : 'cold') + '.png'); if (!im) return null;
    if (typeof window !== 'undefined' && window.__pl2) window.__pl2.lastRoom = 'room_' + k + '_' + (warm ? 'warm' : 'cold');
    im.__pl2 = { k: k, n: q.n, sx: q.sx, sy: q.sy, c: q.c, le: 'room_' + k + '_locker_empty' + (warm ? '' : '_cold') + '.png' }; return im; }
  function pl2RoomOf(art) { var a = art && (art.__src || art); return (a && a.__pl2) || null; }
  // вторая чужая раздевалка: выезды путей 2 и 3
  function pl2Away(key) { return pl2On() && AS['bg_away2.png'] && typeof kitTint === 'function' && kitTint(key) ? 'bg_away2.png' : ''; }
  // сцены пути Деда у льда (детский каток) и разговор с отцом на трибуне
  function pl2Bgk(key) { if (!pl2On()) return ''; if (key.length === 5 && key.slice(0, 2) === '0d' && key.slice(3) === 's3' && AS['bg_rink_kids.png']) return 'rinkkids'; if (key === '0d2s2' && AS['bg_stands.png']) return 'stands'; return ''; }
  // на этих фонах кадр уже, чем в раздевалке: тренер и отец стояли у самого края и резались
  function pl2Cast(st, key, alt) { if (alt === 'rinkkids') { if (st.dt && st.dt.x > 240) st.dt.x = 240; if (st.otc && st.otc.x < 66) st.otc.x = 66; } else if (alt === 'stands' && key === '0d2s2') { if (st.otc && st.otc.x < 118) st.otc.x = 118; if (st.dt && st.dt.x > 226) st.dt.x = 226; } }
  // «Прощание»: рамка, гвоздики и свеча рисунком, лента поверх лица
  function pl2Farewell(c, fx, f, glow) { var a = pl2Im('room_farewell.png'), b = pl2Im('room_farewell_ribbon.png'); if (!a || !b) return false; var t = fx ? fx.t : 0, fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.7);
    c.fillStyle = 'rgba(14,12,24,.22)'; c.fillRect(0, 0, 320, 480); c.drawImage(a, 216, 128);
    if (f && f.complete && f.naturalWidth) c.drawImage(f, 254, 152, 20, f.naturalHeight / 2); c.fillStyle = '#3a4466'; c.fillRect(256, 168, 16, 13); c.drawImage(b, 216, 128);
    if (glow) glow(c, 288, 170, 34, 'rgba(254,200,120,' + (0.3 * fl).toFixed(3) + ')'); return true; }

  // ===== арены по клубу и матчу: трибуны в трёх настроениях, борта, скамейка, верхний борт =====
  var PL2HOME = { 'Северный Ветер': 'shkola', 'Звезда Столицы': 'zvezda', 'Малая Медведица': 'medved', 'Сталевары': 'stal' };
  // выезд: трибуны гудят (M.noise), перед матчем сцена в гостевой раздевалке или в описании матча сказано про выезд
  function pl2Away1(m) { if (!m) return false; if (m.pl2Aw == null) m.pl2Aw = !!m.noise || [3, 4, 11, 17, 25].indexOf(m.id) >= 0 || /выезд|чужой арен|чужом льду|в гостях/i.test(String(m.about || '') + ' ' + String(m.rule || '') + ' ' + String(m.intro || '')) ? 1 : 0; return !!m.pl2Aw; }
  function pl2Arena(g) {
    if (!pl2On() || !g || g.night || !M || !g.kit) return ''; if (g.pl2Ar != null) return g.pl2Ar; var a = '';
    if (g.daily && g.daily.ded) a = 'ded';
    else { var own = g.kit.own, rvn = M.team, i = -1, k;
      if (pl2Away1(M)) { if (rvn !== own && PL2HOME[rvn] && typeof KITS !== 'undefined' && KITS[rvn] && g.kit.rv && KITS[rvn].j === g.kit.rv.j) a = PL2HOME[rvn];
        else { for (k = 0; k < RKITS.length; k++) if (g.kit.rv && RKITS[k].j === g.kit.rv.j && RKITS[k].t === g.kit.rv.t) i = k; a = 'gosti_' + (pxPath(M.id) > 1 || M.id % 2 ? 'b' : 'a') + (i >= 0 ? '_k' + i : ''); } }
      else a = PL2HOME[own] || 'shkola'; }
    if (!AS['ar_' + a + '_crowd_calm.png']) a = ''; return (g.pl2Ar = a); }
  function pl2ArMap(g) { var a = pl2Arena(g); return a ? { 'crowd_calm.png': 'ar_' + a + '_crowd_calm.png', 'crowd_cheer.png': 'ar_' + a + '_crowd_cheer.png', 'crowd_boo.png': 'ar_' + a + '_crowd_boo.png', 'board_side.png': 'ar_' + a + '_board_side.png', 'bench_board.png': 'ar_' + a + '_bench_board.png' } : null; }
  var pl2Img0 = img; img = function (n) { if (PL2MAP && PL2MAP[n]) { var r = pl2Img0(PL2MAP[n]); if (r) return r; } return pl2Img0(n); };
  function pl2Fest(g) { return !!g && !!g.daily && !g.daily.ded && !g.daily.sz && !g.night && pl2On() && !!AS['fest_garland_a.png']; }
  function pl2Po() { return !!M && ((M.id >= 39 && M.id <= 40) || (M.id >= 55 && M.id <= 60)) && !(G && G.daily); }
  function pl2Tile(im, y, dx) { if (!im) return; for (var x = -320; x < W + EX; x += 320) if (x + 320 > -EX) cx.drawImage(im, x + (dx || 0), y); }
  // поверх трибун, до плакатов: слой плей-офф (ферма, флаги, баннеры), шарфы «арена растёт»
  function pl2CrowdOver(g) { if (!pl2On() || !pl2Arena(g) || (typeof uiTrain === 'function' && uiTrain())) return; var im, i;
    if (pl2Po() && (im = pl2Im('po_over.png'))) pl2Tile(im, -62);
    else if (M && M.id >= 9 && !M.noise && !(g.daily) && !pl2Away1(M)) for (i = 0; i < 7; i++) { im = pl2Im('grow_scarf_' + (1 + i % 3) + '.png'); if (im) { var sx = 22 + i * 46 + (i % 2) * 9, up = (g.cwS || 0) > 0.06 || g.jump > 0; cx.drawImage(im, sx, -44 + (i % 3) * 12 - (up ? 3 + Math.floor(g.T * 9 + i) % 2 * 2 : 0)); } } }
  var pl2Crowd0 = crowd; crowd = function (g) { PL2MAP = pl2ArMap(g); try { pl2Crowd0(g); } finally { PL2MAP = null; }
    var a = pl2Arena(g), top = a ? pl2Im('ar_' + a + '_board_top.png') : null; if (top && !(typeof uiTrain === 'function' && uiTrain())) pl2Tile(top, 0);
    if (pl2Fest(g)) pl2FestTop(g); };
  if (typeof spIce === 'function') { var pl2SpIce0 = spIce; spIce = function (g) { PL2MAP = pl2ArMap(g); try { pl2SpIce0(g); } finally { PL2MAP = null; } if (pl2Fest(g)) pl2FestIce(g); }; }
  var pl2Bench0 = bench; bench = function (g) { PL2MAP = pl2ArMap(g); try { pl2Bench0(g); } finally { PL2MAP = null; } };
  // «арена растёт»: растяжка с номером и баннер с прозвищем рисунком. Возвращает true, если нарисовано
  function pl2GrowNum(g, nbx) { var im = pl2Arena(g) && nbx < 40 ? pl2Im('grow_number.png') : null; if (!im) return false; var x = Math.max(4 - EX, nbx - 8); cx.drawImage(im, x, -27); cx.fillStyle = '#e43b44'; cx.fillText('№' + (S.num || '9'), x + 60, -17); return true; }
  function pl2GrowNick(g, nkR, nk, bj) { var im = pl2Arena(g) ? pl2Im('grow_banner.png') : null; if (!im || nk.length > 13) return false; var x = Math.min(W + EX - 164, nkR - 156); cx.drawImage(im, x, -29 - bj); cx.fillStyle = '#181425'; cx.fillText(nk, x + 80, -17 - bj); return true; }
  // праздничный каток «Матча дня»: гирлянда и флажки над трибунами, ёлка и фонари, гирлянды вдоль бортов, огни над воротами, снежинка в центре, конфетти после гола
  function pl2FestTop(g) { var k = Math.floor(g.T * 2) % 2, im, x;
    pl2Tile(pl2Im(k ? 'fest_garland_b.png' : 'fest_garland_a.png'), -62); pl2Tile(pl2Im('fest_flags.png'), -16);
    for (x = 30 - EX; x < W + EX - 60; x += 86) if ((im = pl2Im(Math.floor(g.T * 1.3 + x) % 5 ? 'fest_lantern_on.png' : 'fest_lantern.png'))) cx.drawImage(im, x, -42);
    if ((im = pl2Im('fest_tree.png'))) cx.drawImage(im, W + EX - 50, -58); }
  function pl2FestIce(g) { var k = Math.floor(g.T * 2) % 2, bd = pl2Im(k ? 'fest_board_b.png' : 'fest_board_a.png'), y, bot = WH() - 8, im;
    if (bd) for (y = 40; y < bot - 120; y += 120) { if (!(y > 400 && y < 770)) cx.drawImage(bd, -EX, y); cx.save(); cx.translate(W + EX, 0); cx.scale(-1, 1); cx.drawImage(bd, 0, y); cx.restore(); }
    if (WH() > H && (im = pl2Im('fest_ice.png'))) { cx.save(); cx.globalAlpha = 0.5; cx.drawImage(im, 120, 540); cx.restore(); } }
  // огни над воротами и конфетти: поверх льда и ворот
  function pl2FestFront(g) { if (!pl2Fest(g)) return; var im = pl2Im('fest_goal.png'), cf = pl2Im('fest_confetti.png'), i;
    if (im) cx.drawImage(im, 110, GOAL_Y - 46);
    if (cf && (g.jump > 0 || (g.cele && g.celA > 0))) for (i = 0; i < 26; i++) { var px = (i * 53 + Math.floor(g.T * 20) * (1 + i % 3)) % (W + 2 * EX) - EX, py = ((i * 97 + g.T * (60 + i % 5 * 14)) % 420) - 40 + (g.cam || 0) * (WH() > H ? 1 : 0), fr = (Math.floor(g.T * 6) + i) % 2; cx.drawImage(cf, (i % 4) * 8, (i % 2 + fr * 2) * 8, 8, 8, Math.round(px), Math.round(py), 8, 8); } }

  // ===== матч в 8 сторон: все на льду смотрят туда, куда едут (ленты ice_<кто>_<движение>_<сторона>, 64 на 64) =====
  // Сторона берётся по скорости (смена, когда угол ушёл от середины нынешней стороны больше чем на 30 градусов, и не при скорости ниже 24 точек в секунду).
  // Все 8 сторон ставятся одинаково: точка опоры кадра (match8.json, opora) встаёт в точку игрока (px, py + 27). Хват левый во всех сторонах, зеркала нет.
  // Шайба у героя лежит на крюке кадра. С 27 декабря 2026 stick() всегда отдаёт точку крюка: и рисунку, и расчёту (бросок, помеха на линии, пас, вратарь). Линия прицела на экране равна настоящему пути шайбы.
  // Кадр и сторона героя считаются только из состояния игры (p8Hero), рисование их не меняет: тот же ввод с нырком и без даёт тот же результат, боты без рисования играют в ту же геометрию.
  var P8 = PL2.m8 || {}, P8A = PL2.alias || {}, P8D = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'], P8S = PL2.snow || {}, P8H = null, P8DRAW = 0, P8LAST = null, P8FLY = null, P8GK = {};
  function p8N(n) { return P8A[n] || n; }
  function p8Has(n) { return !!P8[n] && !!AS[p8N(n) + '.png']; }
  function p8Strip(n, kit) { return plStrip(p8N(n), kit); }
  function p8Dir(o, x, y, T, def) {
    if (o.p8d == null || o.p8T == null || T < o.p8T || T - o.p8T > 0.6) { if (o.p8d == null) o.p8d = def; o.p8x = x; o.p8y = y; o.p8T = T; o.p8vx = o.p8vy = 0; return o.p8d; }
    var dt = T - o.p8T; if (dt < 0.012) return o.p8d;
    var k = Math.min(1, dt / 0.1), vx = (x - o.p8x) / dt, vy = (y - o.p8y) / dt; o.p8x = x; o.p8y = y; o.p8T = T; if (Math.hypot(vx, vy) > 900) return o.p8d;
    o.p8vx += (vx - o.p8vx) * k; o.p8vy += (vy - o.p8vy) * k;
    if (Math.hypot(o.p8vx, o.p8vy) > 24) p8Turn(o, Math.atan2(-o.p8vy, o.p8vx));
    return o.p8d; }
  function p8Turn(o, a) { var c = o.p8d * Math.PI / 4, df = Math.atan2(Math.sin(a - c), Math.cos(a - c)); if (Math.abs(df) > Math.PI / 6) o.p8d = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8; }
  function p8Set(g, im, me) { if (g.daily && g.daily.ded && p8Has('ice_k_skate_n')) return 'k'; if (me && p8Has('ice_hero_skate_n')) return 'hero'; return im.set; }
  // кадр ленты n в точку игрока (px, fy: линия коньков)
  function p8Put(n, k, kit, px, fy) { var st = p8Strip(n, kit), q = P8[n]; if (!st || !q) return false; k = Math.max(0, Math.min(q[0] - 1, k)); cx.drawImage(st, k * 64, 0, 64, 64, Math.round(px) - q[1], Math.round(fy) - 61, 64, 64); return true; }
  function p8Hook(n, k, px, fy) { var q = P8[n], h = q && q[2]; if (!h) return null; k = Math.max(0, Math.min(q[0] - 1, k)); return [Math.round(px) - q[1] + h[k * 2], Math.round(fy) - 61 + h[k * 2 + 1]]; }
  function p8Snow(d, k, px, fy) { var n = 'fx_stop_snow_' + P8D[d], q = P8S[n]; if (!q || k < 1) return; if (!PLF[p8N(n)]) PLF[p8N(n)] = [40, 24, 6, 11, 0]; var im = plSnowImg(p8N(n)); if (im) cx.drawImage(im, Math.min(5, k - 1) * 41, 0, 41, 25, Math.round(px) + q[0], Math.round(fy) + q[1], 41, 25); }
  // движение по состоянию: [лента, кадр, снег торможения]
  function p8Pick(set, d, st) { var D = P8D[d], n, k;
    if (st.shot != null && p8Has(n = 'ice_' + set + '_shot_' + D)) { k = P8[n][0] > 6 ? 5 + Math.min(4, Math.floor(st.shot * 5)) : Math.max(0, Math.min(5, 1 + Math.floor(st.shot * 5))); return [n, k]; }
    if (st.joy && p8Has(n = 'ice_' + set + '_joy_' + D)) return [n, 1 + Math.floor(st.T * 11) % 9];
    if (st.pass != null && p8Has(n = 'ice_' + set + '_pass_' + D)) return [n, Math.min(3, Math.floor(st.pass / 0.09))];
    if (st.stop >= 0 && st.stop < 5 && p8Has(n = 'ice_' + set + '_stop_' + D)) return [n, st.stop, 1];
    n = 'ice_' + set + '_skate_' + D; if (!p8Has(n)) return null; return [n, st.on ? Math.floor(st.T * 1000 / 70 + (st.off || 0) * 7) % 16 : 0, 0, st.on ? 0 : 1]; }
  // герой: сторона и кадр по состоянию игры. Сторона по движению считается в шаге игры (strideOf), при прицеле герой поворачивается к метке
  function p8Data(set) { var q = P8['ice_' + set + '_skate_n']; return !!q && !!q[2] && p8Has('ice_' + set + '_skate_n'); }
  function p8PuckDy(g) { return g && g.daily && g.daily.ded ? 0 : 4; }
  function p8Hero(g) { if (!g || !g.an || !g.an.me) return null; var set = g.daily && g.daily.ded && p8Data('k') ? 'k' : 'hero'; if (!p8Data(set)) return null;
    var ha = g.an.me, T = g.T || 0, p = g.puck, px = g.px, jy = g.jump > 0 ? Math.round(Math.sin(g.jump / 0.5 * Math.PI) * 10) : 0, fy = g.py + 27 - jy, aimOn = (p && p.s === 'ready' && PR && g.pause <= 0) || g.swing > 0;
    if (ha.p8d == null) ha.p8d = 2; if (aimOn) p8Turn(ha, Math.atan2(-(GOAL_Y - g.py), (g.aimX == null ? 160 : g.aimX) - g.px)); var d = ha.p8d;
    var st = { T: T, on: !!ha.on, stop: ha.stopT > 0 ? Math.floor((0.45 - ha.stopT) / 0.09) : -1 }; if (g.swing > 0) st.shot = 1 - g.swing / 0.26; else if (g.jump > 0) st.joy = 1; else if (!aimOn && T - PLPASS < 0.36 && T >= PLPASS) st.pass = T - PLPASS; if (aimOn && !(g.swing > 0)) { st.on = false; st.stop = -1; }
    var r = p8Pick(set, d, st); if (!r) return null; var hk = p8Hook(r[0], r[1], px, g.py + 27) || p8Hook('ice_' + set + '_skate_' + P8D[d], 0, px, g.py + 27); if (!hk) return null;
    return { r: r, d: d, set: set, px: px, fy: fy, hk: hk }; }
  function p8Pre(g) { P8H = null; if (!g || !pl2On() || !g.an || g.la || g.dkI || (g.cele && g.celA > 0)) return; var him = img(S.role === 'D' ? 'hero_d.png' : 'hero_f.png') || spr.me; if (!him || !him.art || !him.set || him !== spr.me) return;
    var q = p8Hero(g), T = g.T || 0, p = g.puck, pose = artPose(g, him); if (!q || (pose && pose === him.five)) return;
    var r = q.r, hk = p && p.s === 'ready' && !(g.swing > 0) ? q.hk : null;
    P8H = { n: r[0], k: r[1], snow: r[2], bob: r[3] && (T % 1.3 < 0.32) ? 1 : 0, d: q.d, kit: him.kit, px: q.px, fy: q.fy, hook: hk, set: q.set };
    if (hk) { var s0 = stick(); P8LAST = { T: T, dx: hk[0] - s0[0], dy: hk[1] - (s0[1] + artPuckDy()) }; }
    if (p && p.s === 'fly') { if (!P8FLY && P8LAST && T - P8LAST.T < 0.25 && T >= P8LAST.T) P8FLY = { T: T, dx: P8LAST.dx, dy: P8LAST.dy }; P8LAST = null; } else P8FLY = null; }
  function p8HeroDraw() { var h = P8H; if (!h || !p8Put(h.n, h.k, h.kit, h.px, h.fy + (h.bob || 0))) return false; if (h.snow) p8Snow(h.d, h.k, h.px, h.fy); return true; }
  // первые 0,12 с полёта шайба уходит с крюка кадра на путь, который считает игра
  function p8Fly(g, ax) { var f = P8FLY; if (g && g.puck && g.puck.vx0) return ax ? 0 : g.puck.vx0; /* конец финта: шайба дорисовывается там же, куда летела */ if (!f || !g) return 0; var k = 1 - ((g.T || 0) - f.T) / 0.12; return k > 0 ? Math.round((ax ? f.dy : f.dx) * k) : 0; }
  var p8Stick0 = stick; stick = function () { var q = p8Hero(G); return q ? [q.hk[0], q.hk[1] - p8PuckDy(G)] : p8Stick0(); };
  // партнёр: его шайба тоже на крюке (ленты партнёра нарисованы по тем же позам, что у героя, точки крюка берутся из лент героя). С шайбой в пасе герою он стоит правым боком (сторона e), в выходах 2 в 1 и 2 в 0 смотрит на ворота (сторона n)
  function p8MateDir(g) { return g.puck && g.puck.s === 'in' ? 0 : 2; }
  if (typeof mateStick === 'function') { var p8Mate0 = mateStick; mateStick = function () { var g = G, ha = g && g.an && g.an.mate; if (!ha || !g.mate || !p8Data('hero')) return p8Mate0();
    var d = p8MateDir(g), r = p8Pick('hero', d, { T: g.T || 0, on: !!ha.on, off: 0.6, stop: ha.stopT > 0 ? Math.floor((0.45 - ha.stopT) / 0.09) : -1 }), hk = (r && p8Hook(r[0], r[1], g.mate.x, g.mate.y + 27)) || p8Hook('ice_hero_skate_' + P8D[d], 0, g.mate.x, g.mate.y + 27);
    return hk || p8Mate0(); }; }
  // сторона героя по движению: считается в шаге игры, там же, где шаг катания
  if (typeof strideOf === 'function') { var p8Stride0 = strideOf; strideOf = function (o, x, y, dt, push, force) { p8Stride0(o, x, y, dt, push, force); if (G && G.an && o === G.an.me) p8Dir(o, x, y, G.T || 0, 2); }; }
  var p8Draw0 = draw; draw = function () { P8DRAW = 1; try { p8Pre(G); } catch (e) { P8H = null; } try { return p8Draw0.apply(this, arguments); } finally { P8DRAW = 0; } };
  var p8Shot0 = plShot; plShot = function (g, him, x, y) { if (P8H && P8H.n && him === spr.me && p8HeroDraw()) return true; return p8Shot0(g, him, x, y); };
  // мальчик пути Деда: свои ленты в свой рост (вместо взрослого кадра, сжатого до 0,8)
  function p8Kid(g) { return !!(P8H && P8H.set === 'k' && p8HeroDraw()); }
  var p8Sk0 = skater; skater = function (im, x, y, ph, on, off, who) {
    if (!who || !im || !im.art || !im.set || !pl2On() || !G) return p8Sk0(im, x, y, ph, on, off, who);
    var g = G, me = im.hero && im === spr.me && who === (g.an && g.an.me);
    if (me) { if (P8H && p8HeroDraw()) return; return p8Sk0(im, x, y, ph, on, off, who); }
    var set = p8Set(g, im, false), T = g.T || 0, px = x + 25, fy = y + 54, mate = who === (g.an && g.an.mate); if (!p8Has('ice_' + set + '_skate_n')) return p8Sk0(im, x, y, ph, on, off, who);
    var d = p8Dir(who, px, fy, T, mate ? 2 : 6), st = { T: T, on: !!on, off: off, stop: -1 };
    if (mate && g.puck && (g.puck.s === 'in' || (g.play && g.play.pass))) d = p8MateDir(g);   // партнёр с шайбой: пас герою уходит с правого крюка, в выходе он смотрит на ворота (та же сторона, что в mateStick)
    if (who.v != null && who.hold != null) { if (who.hold > 0) { if (!(who.plH > 0) || who.hold > who.plH + 0.01) who.plH0 = who.hold; who.plH = who.hold; st.stop = Math.floor(((who.plH0 || who.hold) - who.hold) / 0.09); st.on = false; } else who.plH = 0; }
    else if (who.stopT > 0) st.stop = Math.floor((0.45 - who.stopT) / 0.09);
    var r = p8Pick(set, d, st); if (!r || !p8Put(r[0], r[1], im.kit, px, fy + (r[3] && ((T + (off || 0)) % 1.3 < 0.32) ? 1 : 0))) return p8Sk0(im, x, y, ph, on, off, who);
    if (r[2]) p8Snow(d, r[1], px, fy); };
  // вратарь соперника: стойка, шаг в воротах и выход по стороне к шайбе (лицом, чуть влево, чуть вправо). Сейвы остаются прежними рисунками
  function p8Goalie(g, gh) { if (!pl2On() || !g || !g.puck) return null; var t = gh >= 0.66 ? 'hot' : gh >= 0.33 ? 'warm' : 'cool'; if (!AS['goalie_' + t + '_stand_s.png']) return null;
    var p = g.puck, sx = p.s === 'fly' ? p.x : p.s === 'ready' ? g.px + 20 : g.mate ? g.mate.x : 160, dx = sx - (g.gx + GW / 2), d = g.p8gd || 's'; if (dx < -64) d = 'sw'; else if (dx > 64) d = 'se'; else if (Math.abs(dx) < 46) d = 's'; g.p8gd = d;
    var out = p.s === 'ready' ? outK(g.py + 20) : 0, mv = g.gmv > 0 ? 'move' : out > 0.15 ? 'out' : 'stand', k = mv === 'move' ? Math.floor((g.T || 0) * 9) % 4 : mv === 'out' ? Math.min(3, Math.floor(out * 4)) : 0, n = 'goalie_' + t + '_' + mv + '_' + d, key = n + ':' + k, c = P8GK[key], im;
    if (!c) { im = img(n + '.png'); if (!im) return null; try { c = document.createElement('canvas'); c.width = 62; c.height = 52; c.getContext('2d').drawImage(im, k * 64 + 1, 9, 62, 52, 0, 0, 62, 52); P8GK[key] = c; } catch (e) { return null; } }
    return c; }
  var p8Gk0 = plGoalie; plGoalie = function (g, gh) { return p8Gk0(g, gh) || p8Goalie(g, gh); };
  if (typeof window !== 'undefined' && window.__pl) { window.__pl.p8 = function () { return P8H; }; window.__pl.p8fly = function () { return P8FLY; };
    /* для blokcheck.js: точка шайбы, угол прицела и помеха на линии так, как их считает игра */
    window.__pl.blok = function () { var g = G; if (!g || !g.puck) return null; var s = stick(), a = Math.max(-1.25, Math.min(1.25, Math.atan2((g.aimX == null ? 160 : g.aimX) - s[0], s[1] - GOAL_Y))), lb = typeof laneBlocked === 'function' ? laneBlocked(s, a, isTop() && inZone(), laneFs({ armed: g.aimX != null })) : null; return { s: s, a: a, lb: lb, hook: P8H && P8H.hook ? [P8H.hook[0], P8H.hook[1] - artPuckDy()] : null, mate: g.mate ? mateStick() : null }; }; }

  // ===== двор: фигурки 3 на 3 в 8 сторон, каток за гаражами, «Двор на рекорд» =====
  var PL2R3 = null, PL2RK = null;
  function pl2R3Art(ld) { if (!pl2On() || !PL2.r3 || !AS['r3_sht_me_8dir.png']) return null; if (PL2R3) return PL2R3; var o = { fig: PL2.r3, atlas: {}, strip: {}, back: ld('yard_rink.png'), light: ld('yard_rink_light.png'), boot: ld('r3_boot.png'), fans: [] }, k, i;
    for (k in PL2.r3.chars) { o.atlas[k] = ld('r3_' + k + '_8dir.png'); o.strip[k] = ld('r3_' + k + '_strip.png'); }
    for (i = 0; i < 3; i++) o.fans.push([ld('r3_fan' + i + '_stand.png'), ld('r3_fan' + i + '_up.png')]); return (PL2R3 = o); }
  function pl2RkArt(ld) { if (!pl2On() || !AS['rk_yard.png']) return null; if (PL2RK) return PL2RK; var o = {}, n; for (n in AS) if (n.slice(0, 3) === 'rk_') o[n.slice(0, -4)] = ld(n); return (PL2RK = o); }

  // ===== буллиты: лёд рисунком, бросающий со спины (левый хват: клюшка слева), шайба у крюка =====
  var PL2DS = {};
  function pl2DuelRink(x) { var im = pl2Im('duel_rink.png'); if (!im) return false; x.drawImage(im, 0, 0); return true; }
  function pl2DuelFr(d) { return d.ph === 'fly' ? (d.t > 0.2 ? 'windup' : 'shot') : d.ph === 'res' ? (d.res ? 'joy' : 'sad') : d.ph === 'aim' ? (d.hold >= 0.5 ? 'aim' : 'ready') : 'ready'; }
  // свой бросающий бирюзовый (как герой на льду); в игре вдвоём и у соперника форма красится в цвет стороны (по тону: палитра кадров не точная)
  function pl2DuelShooter(x, d, col, own) { if (!pl2On()) return false; var fr = pl2DuelFr(d), n = 'duel_shooter_l_' + fr + '.png'; if (!AS[n] || !AS['duel_shooter_l_ready.png']) return false; var key = n + (own ? '' : col), c = PL2DS[key], im = img(n);
    if (!c) { if (!im) return false; try { c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var q = c.getContext('2d'); q.drawImage(im, 0, 0);
      if (!own && /^#[0-9a-f]{6}$/i.test(col)) { var id = q.getImageData(0, 0, c.width, c.height), p = id.data, K = artHex(col), i, t, m; for (i = 0; i < p.length; i += 4) { if (!p[i + 3] || !(p[i + 1] > p[i] + 40 && p[i + 2] > p[i] + 40)) continue; t = (p[i + 1] + p[i + 2]) / 2; m = t > 215 ? 1.35 : t < 125 ? 0.62 : 1; p[i] = Math.min(255, Math.round(K[0] * m + (m > 1 ? 40 : 0))); p[i + 1] = Math.min(255, Math.round(K[1] * m + (m > 1 ? 40 : 0))); p[i + 2] = Math.min(255, Math.round(K[2] * m + (m > 1 ? 40 : 0))); } q.putImageData(id, 0, 0); }
      PL2DS[key] = c; } catch (e) { return false; } }
    x.drawImage(c, 124, 315); return true; }
  // шайба до броска лежит у крюка (133, 366); в полёте идёт оттуда к той же точке ворот
  function pl2DuelPuck(x, d) { if (!pl2On() || !AS['duel_shooter_l_ready.png'] || !img('duel_shooter_l_ready.png')) return false; x.fillStyle = '#181425';
    if (d.ph === 'aim' || d.ph === 'ready') { x.fillRect(131, 364, 6, 4); return true; }
    if (d.ph === 'fly') { var k = 1 - Math.max(0, d.t) / 0.36; x.fillRect(Math.round(133 + (d.sx - 133) * k) - 2, Math.round(366 - 310 * k), 5, 5); return true; } return false; }

  // ===== мелочи: картинки для мини-игр двора (наклейки, жители, болельщики, бонусы), неделя, жесты, знаки лиг, кубок =====
  var PL2LD = {};
  function pl2Ld(n) { if (!pl2On() || !AS[n]) return null; var a = PL2LD[n]; if (!a) { a = PL2LD[n] = new Image(); a.src = AS[n]; } return a.complete && a.naturalWidth ? a : null; }
  if (typeof window !== 'undefined') { window.__pl2 = { im: pl2Ld, yd: PL2.yd || {}, data: PL2 }; try { if (pl2On()) for (var pl2k in AS) if (/^(stk_|yd_|air_fan_|air_bon_)/.test(pl2k)) pl2Ld(pl2k); } catch (e) {} }
  if (typeof window !== 'undefined' && window.__pl2) window.__pl2.scn = function () { var o = {}, k; for (k in SCENE.data) o[k] = [SCENE.data[k].bg, SCENE.data[k].warm === false ? 0 : 1]; return o; };   // для обхода экранов
  if (typeof window !== 'undefined' && window.__pl2) window.__pl2.warm = function (k, w) { if (SCENE.data[k]) SCENE.data[k].warm = !!w; };   // для обхода экранов: свет раздевалки в сцене
  if (typeof window !== 'undefined' && window.__pl2) window.__pl2.party = function (cup) { screen('ПРАЗДНИК', partyCanvas(!!cup), ''); partyRun(); };   // для обхода экранов: праздник победы с кубком
  function pl2Pic(n, w, h, st) { return pl2On() && AS[n] ? '<img src="' + AS[n] + '" alt="" width="' + w + '" height="' + h + '" style="image-rendering:pixelated;' + (st || '') + '">' : ''; }
  // «Моя неделя»: три клетки матчей, клетка дела «В жизни», медаль недели
  function pl2Week(w, L) { if (!pl2On() || !AS['wk_cell.png'] || !AS['wk_cell_match.png'] || !AS['wk_cell_life.png']) return ''; var h = '', i;
    for (i = 0; i < 3; i++) h += pl2Pic(i < w.m ? 'wk_cell_match.png' : 'wk_cell.png', 56, 56, 'margin:0 3px;vertical-align:middle');
    h += '<i style="display:inline-block;width:10px"></i>' + pl2Pic(L && L.done ? 'wk_cell_life.png' : 'wk_cell.png', 56, 56, 'margin:0 3px;vertical-align:middle' + (L && L.done ? '' : ';opacity:.6'));
    if (w.m >= 1) h += '<div style="padding-top:8px">' + pl2Pic(w.m >= 3 && L && L.done ? 'wk_medal_gold.png' : w.m >= 3 ? 'wk_medal_silver.png' : 'wk_medal_bronze.png', 56, 56, '') + '</div>';
    return h; }
  // значок жеста в левом верхнем углу кнопки, вдвое мельче рисунка: кнопка не становится выше и шире, стол над кнопками не сжимается
  function pl2Gest(i) { var n = ['gest_0_shot', 'gest_1_wow', 'gest_2_again', 'gest_3_breathe', 'gest_4_thanks'][i]; return n && pl2On() && AS[n + '.png'] ? '<i style="position:relative;display:block;height:0;align-self:stretch">' + pl2Pic(n + '.png', 14, 14, 'position:absolute;left:-2px;top:-7px') + '</i>' : ''; }
  function pl2Lg(lg) { var n = ['lg_0_city', 'lg_1_region', 'lg_2_top', 'lg_3_cup'][lg]; return n ? pl2Pic(n + '.png', 74, 86, 'float:right;margin:0 0 6px 10px') : ''; }

  // ===== планшет финтов, спинорама: защитник лентой ice_d_spin_def (катит на зрителя, выпад, промах, оглядывается) =====
  function pl2SpinDef(c, x, y, u, t) { if (!pl2On() || !AS['ice_d_spin_def.png']) return false; var st = plStrip('ice_d_spin_def', { j: '#3b55b8', d: '#1b2a6b', t: '#feae34' }); if (!st) return false;
    var k = u < 0.3 ? Math.floor(t * 8) % 4 : u < 0.36 ? 3 : u < 0.45 ? 4 : u < 0.6 ? 5 : u < 0.7 ? 6 : u < 0.8 ? 7 : 8; c.drawImage(st, k * 64, 0, 64, 64, Math.round(x) - 32, Math.round(y + 22.5) - 61, 64, 64); return true; }
