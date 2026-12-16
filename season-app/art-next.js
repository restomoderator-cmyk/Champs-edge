  /* ---------- рисунки художницы на льду и в меню (сдачи 14 и 15 декабря 2026) ----------
     Файлы ставит tools/art_install.py (art/ -> assets/). Нет файла: игра рисует кодом, как раньше.
     Игроки на льду: кадры 51 на 54 в бирюзовой форме «Северного Ветра». Игра перекрашивает только форму (свитер, тень, полоса)
     в цвета клуба, как и было решено; лица, шлемы, клюшки не трогает. Соперники: та же фигура (кадры героя-защитника) в цветах соперника,
     как раньше одна нарисованная кодом фигурка служила всем. Партнёр первого пути: кадры Штанги.
     Лёд rink_long, борт board_side, скамейка bench_board, трибуны crowd_calm / crowd_cheer / crowd_boo, знаки sp_board / sp_ice / sp_jersey.
     Чего художница ещё не сдала (остаётся старое): пас героя, кадры финтов, партнёр у скамейки, вратарь, своя зона защитника. */
  var ARTJ = 0x17a7b8, ARTD = 0x0b5f6b, ARTSPR = {}, ARTTRIM = {};
  function artOn() { return typeof document !== 'undefined' && !(typeof SIM !== 'undefined' && SIM); }
  function artHex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  // какие белые точки кадра это полоса на свитере, а не шлем и не коньки: белое пятно, которое с двух противоположных сторон касается свитера
  // (или касается свитера с одной стороны и лежит на высоте пояса). Считается один раз на кадр
  function artTrim(name, d, w, h) {
    if (ARTTRIM[name]) return ARTTRIM[name]; var seen = new Uint8Array(w * h), out = new Uint8Array(w * h), x, y;
    function col(i) { return d[i * 4 + 3] ? (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2] : -1; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var i0 = y * w + x; if (seen[i0] || col(i0) !== 0xffffff) continue;
      var st = [i0], comp = [], fl = [0, 0, 0, 0], y0 = h, y1 = 0; seen[i0] = 1;
      while (st.length) { var i = st.pop(), a = i % w, b = (i - a) / w; comp.push(i); if (b < y0) y0 = b; if (b > y1) y1 = b;
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (q, k) { var u = a + q[0], v = b + q[1]; if (u < 0 || v < 0 || u >= w || v >= h) return; var j = v * w + u, c = col(j); if (c === 0xffffff) { if (!seen[j]) { seen[j] = 1; st.push(j); } } else if (c === ARTJ || c === ARTD) fl[k]++; }); }
      if ((fl[0] && fl[1]) || (fl[2] && fl[3]) || ((fl[0] || fl[1]) && y0 >= 17 && y1 <= 43 && comp.length >= 20)) comp.forEach(function (j) { out[j] = 1; }); }
    return (ARTTRIM[name] = out);
  }
  // кадр в цветах формы c = { j, d, t }. Возвращает холст 51 на 54 или null, если картинка ещё не загрузилась
  function artFrame(name, c, flip) {
    var im = img(name); if (!im) return null;
    try { var cv = document.createElement('canvas'), w = im.naturalWidth, h = im.naturalHeight; cv.width = w; cv.height = h; var x = cv.getContext('2d'); if (flip) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(im, 0, 0); if (flip) x.setTransform(1, 0, 0, 1, 0, 0);
      var same = !c || (c.j.toLowerCase() === '#17a7b8' && c.d.toLowerCase() === '#0b5f6b' && c.t.toLowerCase() === '#ffffff'); if (same) return cv;
      var id = x.getImageData(0, 0, w, h), d = id.data, J = artHex(c.j), D = artHex(c.d), T = artHex(c.t), tr0 = c.t.toLowerCase() === '#ffffff' ? null : artTrim(name + (flip ? '|f' : ''), d, w, h), i, k, q;
      for (i = 0; i < w * h; i++) { k = i * 4; if (!d[k + 3]) continue; q = (d[k] << 16) | (d[k + 1] << 8) | d[k + 2]; var o = q === ARTJ ? J : q === ARTD ? D : tr0 && tr0[i] ? T : null; if (o) { d[k] = o[0]; d[k + 1] = o[1]; d[k + 2] = o[2]; } }
      x.putImageData(id, 0, 0); return cv; } catch (e) { return null; }
  }
  // набор кадров: set 'f' нападающий, 'd' защитник, 'b' Штанга. Тот же вид, что у фигурки из кода (mk): сам холст это стойка, fr три кадра катания, sh бросок, idle
  function artSpr(set, c, hero) {
    if (!artOn() || !AS['ice_' + set + '_stand.png']) return null; var key = set + c.j + c.d + c.t + (hero ? 'h' : ''); if (ARTSPR[key]) return ARTSPR[key];
    function f(n) { return AS['ice_' + set + '_' + n + '.png'] ? artFrame('ice_' + set + '_' + n + '.png', c) : null; }
    var b = f('stand'), pl = f('pl'), pr = f('pr'); if (!b || !pl || !pr) return null;
    b.fr = [b, pl, pr]; b.idle = b; b.sh = f('shot') || b; b.wu = f('windup') || b; b.squat = f('squat'); b.up = f('up'); b.five = f('five'); b.pass = f('pass'); b.art = 1; b.hero = !!hero; b.kit = c;
    return (ARTSPR[key] = b);
  }
  function artRole() { return S.role === 'D' ? 'd' : 'f'; }
  // фигурки матча: герой в кадрах своего амплуа, соперники в кадрах защитника. Запасной ход: фигурка из кода
  if (typeof kitSpr === 'function') { var artKit0 = kitSpr; kitSpr = function (c, hero) { return artSpr(hero ? artRole() : 'd', c, hero) || artKit0(c, hero); }; }
  var artMk0 = mk; mk = function (path) { var me = path.jersey === '#e43b44' && path.trim === '#ffffff', s = path.beard || path.letter ? null : artSpr(me ? artRole() : 'd', { j: path.jersey, d: path.jerseyDark, t: path.trim }, me); if (!s) return artMk0(path);
    // свежая копия: часть кода дорисовывает на фигурке свои точки (новенький в пути Деда), общий набор трогать нельзя
    function cp(q) { var c = document.createElement('canvas'); c.width = q.width; c.height = q.height; c.getContext('2d').drawImage(q, 0, 0); return c; }
    var b = cp(s); b.fr = [b, cp(s.fr[1]), cp(s.fr[2])]; b.idle = cp(s); b.sh = cp(s.sh); b.wu = s.wu; b.squat = s.squat; b.up = s.up; b.five = s.five; b.art = 1; b.hero = s.hero; return b; };
  // партнёр на льду: в первом пути это Штанга (свои кадры художницы), дальше игрок в форме клуба
  function artMate() { if (!artOn() || !G || !G.kit || !G.kit.me) return null; var p1 = M && pxPath(M.id) === 1 && !(G.daily && G.daily.ded) && !G.night; return (p1 && artSpr('b', G.kit.me)) || artSpr('f', G.kit.me); }
  var artImg0 = img; img = function (n) { if (n === 'mate.png' && !AS[n]) { var m = artMate(); if (m) return m; } return artImg0(n); };
  // какая поза у героя сейчас: пятюня у скамейки, руки вверх после гола, низкая стойка под бросок
  function artPose(g, im) {
    if (!g || g.done) return null;
    if (g.cele && im.five && g.px < 140 - EX && g.py > 440 && g.py < 700) return im.five;
    if (g.jump > 0 && im.up) return im.up;
    if (PR && PR.id !== -1 && g.puck && g.puck.s === 'ready' && g.pause <= 0 && im.squat && !g.dkI) return im.squat;
    return null;
  }
  var artSk0 = skater; skater = function (im, x, y, ph, on, off) {
    if (!im || !im.art) return artSk0(im, x, y, ph, on, off);
    var f = on ? im.fr[[1, 0, 2, 0][Math.floor(ph) % 4]] : im, bob = !on && ((G ? G.T : 0) + (off || 0)) % 1.3 < 0.32 ? 1 : 0, p = im.hero && im === spr.me ? artPose(G, im) : null; if (p) { f = p; bob = 0; }
    cx.drawImage(f, Math.round(x), Math.round(y) + bob, 51, 54); };
  // шайба на крюке: у кадров художницы крюк лежит на 4 точки ниже, чем у фигурки из кода
  // находка 118: кто-то из игроков стоит под кнопкой на льду: кнопка просвечивает, игрока видно
  function artUnder(g, x, y, w, h) { var cam = g.cam || 0, hit = function (px, py) { return px != null && px > x - 22 && px < x + w + 22 && py - cam > y - 24 && py - cam < y + h + 24; };
    var on = hit(g.px, g.py) || (g.mate && !g.so && hit(g.mate.x, g.mate.y)) || (g.defs || []).some(function (d) { return hit(d.x, d.y); });
    g.artCbA = (g.artCbA == null ? 1 : g.artCbA) + ((on ? 0.38 : 1) - (g.artCbA == null ? 1 : g.artCbA)) * 0.2; return g.artCbA; }
  function artPuckDy() { return spr.me && spr.me.art && !(G && G.daily && G.daily.ded) ? 4 : 0; }

  // ===== лёд длинной площадки =====
  var ARTNET = null;
  function artRinkOn(g) { return artOn() && !!g && !g.night && WH() > H && !!img('rink_long.png'); }
  // лёд целиком из рисунка: разметка, зона вратаря, ворота. На широком экране лёд дотягивается до бортов крайним столбцом рисунка
  function artRink(g) {
    if (!artRinkOn(g)) return false; var im = img('rink_long.png'), hh = Math.min(im.naturalHeight - 4, WH() - 10);
    R('#dfe9f5', 8 - EX, -28, W - 16 + 2 * EX, WH() + 20);
    cx.drawImage(im, 8, 2, 304, hh, 8, 2, 304, hh);
    if (EX > 0) { cx.drawImage(im, 8, 2, 1, hh, 8 - EX, 2, EX, hh); cx.drawImage(im, 311, 2, 1, hh, 312, 2, EX, hh); }
    return true;
  }
  // вместо короткого рисунка rink.png: пустой слой (верх льда уже нарисован), на нём сетка ворот в момент гола
  function artRk(g, nk) {
    if (!artRinkOn(g)) return img('rink.png'); var im = img('rink_long.png');
    if (!ARTNET || ARTNET.width !== W + 2 * EX) { ARTNET = document.createElement('canvas'); ARTNET.width = W + 2 * EX; ARTNET.height = H; ARTNET.nk = 0; }
    if (nk || ARTNET.nk) { var c = ARTNET.getContext('2d'); c.clearRect(0, 0, ARTNET.width, H); if (nk) { c.fillStyle = '#dfe9f5'; c.fillRect(EX + 104, 40, 112, 38); c.drawImage(im, 104, 44, 112, 34, EX + 104 + nk, 44 - Math.abs(nk), 112, 34 + Math.abs(nk)); } ARTNET.nk = nk; }
    return ARTNET;
  }
  // борта и знак в центре: рисунки board_side, sp_board, sp_ice
  if (typeof SPONSOR !== 'undefined') { if (AS['sp_board.png']) SPONSOR.boards.img = 'sp_board.png'; if (AS['sp_ice.png']) SPONSOR.ice.img = 'sp_ice.png'; /* sp_jersey художницы: пустая рамка под знак, без букв. На свитерах в раздевалке остаются буквы CE */ }
  if (typeof spIce === 'function') { var artSpIce0 = spIce; spIce = function (g) {
    var bd = artOn() && g && !g.night ? img('board_side.png') : null; if (!bd || typeof cx === 'undefined') return artSpIce0(g);
    var top = -28, bot = WH() - 8, y, sb = img('sp_board.png'), si = img('sp_ice.png');
    [[-EX, 1], [W - 8 + EX, -1]].forEach(function (s) { var x = s[0];
      for (y = top; y < bot; y += bd.naturalHeight) { var hh = Math.min(bd.naturalHeight, bot - y); cx.save(); if (s[1] > 0) { cx.translate(x + 8, 0); cx.scale(-1, 1); cx.drawImage(bd, 0, 0, 8, hh, 0, y, 8, hh); } else cx.drawImage(bd, 0, 0, 8, hh, x, y, 8, hh); cx.restore(); }
      if (sb) for (y = 190; y < bot - 70; y += 250) { if (s[1] > 0 && y > 400 && y < 770) continue; /* слева в средней зоне стоит скамейка */
        cx.save(); cx.translate(x + 4, y); cx.rotate(s[1] > 0 ? -Math.PI / 2 : Math.PI / 2); cx.drawImage(sb, -Math.round(sb.naturalWidth / 2), -4); cx.restore(); } });
    if (si) { cx.save(); cx.globalAlpha = (SPONSOR.ice && SPONSOR.ice.alpha) || 0.2; cx.drawImage(si, 160 - Math.round(si.naturalWidth / 2), 560 - Math.round(si.naturalHeight / 2)); cx.restore(); }
    else { var q0 = SPONSOR.boards; SPONSOR.boards = null; artSpIce0(g); SPONSOR.boards = q0; }
  }; }

  // ===== трибуны: три полосы 320 на 64, стыкуются сами с собой =====
  var artCrowd0 = crowd; crowd = function (g) {
    var calm = artOn() && !g.night && !(typeof uiTrain === 'function' && uiTrain()) ? img('crowd_calm.png') : null, cheer = img('crowd_cheer.png'), boo = img('crowd_boo.png');
    if (!calm || !cheer || !boo) return artCrowd0(g);
    var mood = (g.cwS = (g.cwS || 0) + ((g.cw || 0) - (g.cwS || 0)) * 0.1), joy = mood > 0.06 ? Math.min(1, mood) : 0, low = mood < -0.06 ? Math.min(1, -mood) : 0, nzOn = g.noise > 0, hushOn = !nzOn && g.shield > 0 && !!M.noise && !(joy > 0) && !(g.jump > 0) && !g.done, tense = !joy && !low && g.press > 0.7 && g.puck.s !== 'in', wave = g.wave > 0 ? (1.6 - g.wave) / 1.6 * 420 - 40 : -999;
    function strip(im, dy, a) { cx.globalAlpha = a; for (var x = -320; x < W + EX; x += 320) if (x + 320 > -EX) cx.drawImage(im, x, -62 + dy); cx.globalAlpha = 1; }
    R('#0e0c18', -EX, -62, W + 2 * EX, 70);
    var up = joy > 0 || g.jump > 0 || !!g.fight, hop = Math.floor(g.T * 9) % 2;
    if (nzOn) strip(boo, -(Math.floor((g.nzT || 0) / 0.225) % 2) * 2, 1);
    else { strip(calm, hushOn || low ? 1 : tense ? Math.floor(g.T * 7) % 2 : 0, 1); if (up) strip(cheer, -hop * 2, g.jump > 0 || g.fight ? 1 : Math.min(1, 0.35 + joy)); }
    // волна: над проходящим местом люди встают
    if (!nzOn && !up && wave > -900) { cx.save(); cx.beginPath(); cx.rect(wave - 26, -64, 52, 66); cx.clip(); strip(cheer, -2, 1); cx.restore(); }
    cx.fillStyle = 'rgba(14,12,24,' + (hushOn ? 0.6 : nzOn ? 0 : low ? 0.2 + 0.25 * low : joy ? 0.12 - 0.12 * joy : 0.12).toFixed(3) + ')'; cx.fillRect(-EX, -62, W + 2 * EX, 64);
    if (joy && Math.floor(g.T * 10) % 3 === 0) { cx.fillStyle = 'rgba(255,255,255,.9)'; for (var fz = 0; fz < 3; fz++) cx.fillRect(Math.floor(Math.random() * (W + 2 * EX)) - EX, -58 + Math.floor(Math.random() * 54), 3, 3); }
    fxBanners(g);
    if (g.chant > 0 && !(typeof fxNickOn === 'function' && fxNickOn())) { var cn = nickNow().toUpperCase() + '!', cb = Math.floor(g.T * 6) % 2; cx.save(); cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; var cwd = Math.min(W - 8, cn.length * 8 + 14); R('#181425', W / 2 - cwd / 2, -40 - cb, cwd, 15); R('#fee761', W / 2 - cwd / 2, -40 - cb, cwd, 1); R('#fee761', W / 2 - cwd / 2, -26 - cb, cwd, 1); cx.fillStyle = '#fee761'; cx.fillText(cn, W / 2, -32 - cb); cx.restore(); }
    R('#c0cbdc', -EX, 0, W + 2 * EX, 2); R('#ffffff', -EX, 2, W + 2 * EX, 6); R('#fee761', -EX, 6, W + 2 * EX, 2);
  };

  // ===== скамейка у левого борта: рисунок борта bench_board, партнёры тянут руку на лёд (кадр «пятюня» героя, отражённый: своего кадра партнёра пока нет) =====
  var ARTBM = {};
  function artBenchMan(c) { var k = c.j + c.d + c.t; if (!(k in ARTBM)) ARTBM[k] = AS['ice_f_five.png'] ? artFrame('ice_f_five.png', c, true) : null; if (!ARTBM[k]) delete ARTBM[k]; return ARTBM[k] || null; }
  var artBench0 = bench; bench = function (g) {
    var bb = artOn() && !g.night ? img('bench_board.png') : null, man = bb && g.kit && g.kit.me ? artBenchMan(g.kit.me) : null; if (!bb || !man) return artBench0(g);
    var k = g.benchK || 0, e = k * k * (3 - 2 * k);
    cx.drawImage(bb, -EX, 466); if (e <= 0.01) return;
    BENCH.forEach(function (y, i) { var b = g.bump && g.bump[i] > 0 ? Math.round(Math.sin(g.bump[i] / 0.3 * Math.PI) * 5) : 0, x = Math.round(-64 + 40 * e) - EX; cx.drawImage(man, x, y - 30 - b); });
    cx.drawImage(bb, -EX, 466);
  };

  // ===== значки художницы: нижняя панель, шторки, навыки =====
  // Значки панели (навыки, шкафчик, двор, с другом, ещё) красятся в цвета клуба героя: бирюзовый художницы -> основной цвет клуба,
  // красный -> второй цвет клуба. Дерево, фонарь, белая сетка не меняются. Неактивные значки серые у всех (свои файлы _off)
  var ARTIC = {}, HUBART = { skills: 'ic_skills', locker: 'ic_locker', yard: 'ic_lyard', online: 'ic_online', more: 'ic_more', phone1: 'ic_duo', friend: 'ic_duel', scene: 'ic_scene', x: 'ic_close' };
  function artKitNow() { try { var t = typeof pxTeamNow === 'function' ? pxTeamNow() : 'Северный Ветер'; return (typeof KITS !== 'undefined' && KITS[t]) || null; } catch (e) { return null; } }
  function artIcSrc(f, club) {
    var kit = club ? artKitNow() : null; if (!kit) return AS[f]; var key = f + kit.j + kit.a; if (ARTIC[key]) return ARTIC[key]; var im = img(f); if (!im) return AS[f];
    try { var cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; var x = cv.getContext('2d'); x.drawImage(im, 0, 0); var id = x.getImageData(0, 0, cv.width, cv.height), d = id.data, J = artHex(kit.j), D = artHex(kit.d), A2 = artHex(kit.a), i, q, o;
      for (i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; q = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; o = q === 0x2ce8f5 || q === 0x44d0cf ? J : q === 0x1d979f ? D : q === 0xe43b44 || q === 0xbf2e35 ? A2 : null; if (o) { d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; } }
      x.putImageData(id, 0, 0); return (ARTIC[key] = cv.toDataURL()); } catch (e) { return AS[f]; }
  }
  // картинка могла не успеть загрузиться к первому показу меню: как загрузится, значки на экране перекрашиваются
  function artIcFix() { try { var l = document.querySelectorAll('img[data-club]'); for (var i = 0; i < l.length; i++) { var f = l[i].getAttribute('data-ic'), s = artIcSrc(f, true); if (l[i].getAttribute('src') !== s) l[i].setAttribute('src', s); } } catch (e) {} }
  if (artOn()) ['ic_skills.png', 'ic_locker.png', 'ic_lyard.png', 'ic_online.png', 'ic_more.png'].forEach(function (f) { if (AS[f] && !img(f) && IMG[f]) IMG[f].addEventListener('load', artIcFix); });
  if (typeof hubIc === 'function') { var artHubIc0 = hubIc; hubIc = function (n, s, mute) {
    var a = HUBART[n], f = a ? (mute && AS[a + '_off.png'] ? a + '_off.png' : a + '.png') : ''; if (!a || !AS[f] || !artOn()) return artHubIc0(n, s, mute);
    var club = !mute && /^ic_(skills|locker|lyard|online|more)$/.test(a), m = Math.max(0, Math.round((s - 24) / 2));
    return '<img class="hpx hart" data-ic="' + f + '"' + (club ? ' data-club="1"' : '') + ' src="' + artIcSrc(f, club) + '" alt="" width="24" height="24" style="margin:' + m + 'px' + (mute && !/_off\.png$/.test(f) ? ';filter:grayscale(1);opacity:.45' : '') + '">'; }; }
  // значок навыка слева от названия
  function artSk(k) { var f = 'sk_' + k + '.png'; return artOn() && AS[f] ? '<img class="skic" src="' + AS[f] + '" alt="" width="24" height="24">' : ''; }
  // «Слава» и «Зеркало» (путь 2): значки перед словами
  if (typeof pxFameRow === 'function') { var artFame0 = pxFameRow; pxFameRow = function () { var r = artFame0.apply(this, arguments);
    try { [['pxfame', 'ic_fame.png'], ['pxmir', 'ic_mirror.png']].forEach(function (q) { var e = document.getElementById(q[0]); if (e && AS[q[1]] && !e.querySelector('img.hart16')) e.insertAdjacentHTML('afterbegin', '<img class="hart16" src="' + AS[q[1]] + '" alt="" width="16" height="16">'); }); } catch (e) {} return r; }; }
