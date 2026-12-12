  /* ---------- круг 12: форма клубов (решение владельца 12 декабря) ----------
     У каждого клуба героя свой цвет, один и тот же на льду и в раздевалке. У соперников восемь наборов: набор выбирается по названию клуба,
     поэтому один клуб всегда в одной форме. Набор, похожий на форму героя, пропускается. Батя, когда тренирует («Малая Медведица» и путь 3), в тренерской куртке.
     Перекраска кодом: на льду фигурка собирается из тех же частей (mk), в сценах бирюзовая форма художника перекрашивается (TINT в scenes-next.js). */
  var KITS = {
    'Северный Ветер': { j: '#17a7b8', d: '#0b5f6b', t: '#ffffff', tint: '', a: '#0b5f6b' },
    'Звезда Столицы': { j: '#e43b44', d: '#9e2835', t: '#ffffff', tint: 'up', a: '#ffffff' }, /* версия 99 (решение владельца): красно-белая */
    'Малая Медведица': { j: '#7a4bc4', d: '#45287a', t: '#fee761', tint: 'med', a: '#45287a' },
    'Сталевары': { j: '#f77622', d: '#a8431a', t: '#17a7b8', tint: 'stal', a: '#17a7b8' } /* версия 99 (решение владельца): оранжевый плюс бирюзовый цвет команды пути 1 */
  };
  // наборы соперников: свитер, тень, полоса. no: с какими клубами героя набор путается
  var RKITS = [
    { j: '#3b55b8', d: '#1b2a6b', t: '#feae34', no: '' },
    { j: '#e43b44', d: '#9e2835', t: '#ffffff', no: 'Звезда Столицы|Сталевары' },
    { j: '#3e8948', d: '#265c42', t: '#ffffff', no: '' },
    { j: '#262b44', d: '#181425', t: '#f77622', no: '' },
    { j: '#b55088', d: '#68386c', t: '#fee761', no: 'Малая Медведица|Звезда Столицы' },
    { j: '#8b9bb4', d: '#5a6988', t: '#e43b44', no: '' },
    { j: '#feae34', d: '#b86f50', t: '#181425', no: 'Сталевары' },
    { j: '#fee761', d: '#c28a28', t: '#124e89', no: 'Сталевары' }
  ];
  var KITSPR = {};
  function kitHue(h) { var r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; var x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; x *= 60; return x < 0 ? x + 360 : x; }
  function kitHash(s) { var h = 7; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
  function kitOwnName(m, id) { var n = m && m.myTeam; if (n && KITS[n]) return n; if (id <= 20 || typeof TEAM === 'undefined') return 'Северный Ветер'; return KITS[TEAM] ? TEAM : 'Северный Ветер'; }
  // клубы, которые встречаются в игре, закреплены за набором вручную, чтобы наборы не сбивались в один цвет. Клуб героя из другого пути выходит в своей форме
  var RKMAP = { 'Айсберг': 5, 'Буровики': 6, 'Вьюга': 0, 'Докеры': 3, 'Кедры': 2, 'Кометы': 4, 'Ледоруб': 1, 'Полюс': 7, 'Прибой': 0, 'Рудокопы': 3, 'Туман': 5, 'Утёс': 2 };
  function kitRival(team, own) { var hd = KITS[team] && team !== own ? Math.abs(kitHue(KITS[team].j) - kitHue(KITS[own].j)) : 0; if (hd > 180) hd = 360 - hd; /* версия 99: тон считается по кругу, красный и оранжевый рядом */ if (hd > 40) return KITS[team];
    var i = RKMAP[team] != null ? RKMAP[team] : kitHash(team) % RKITS.length, k; for (k = 0; k < RKITS.length; k++) { var r = RKITS[(i + k) % RKITS.length]; if (r.no.split('|').indexOf(own) < 0) return r; } return RKITS[0]; }
  function kitSpr(c, hero) { var pt = hero && typeof spPatchCols === 'function' ? spPatchCols() : null, key = c.j + c.d + c.t + (pt ? pt.join('') : ''); if (!KITSPR[key]) KITSPR[key] = mk({ jersey: c.j, jerseyDark: c.d, trim: c.t, beard: null, letter: null, patch: pt }); return KITSPR[key]; } /* версия 99: у героя на свитере и шлеме нашивка спонсора (SPONSOR в hub-next.js) */
  // зовётся из startMatch сразу после того, как движок собрал фигурки (patch-next.py)
  function kitMatch(id) {
    try { var m = MATCHES[id - 1], own = kitOwnName(m, id), mine = KITS[own], rv = kitRival(m && m.team, own);
      spr.me = kitSpr(mine, true); var ch = spr.ch && spr.ch !== spr.def ? spr.ch : null; spr.def = kitSpr(rv); spr.ch = ch || spr.def;
      if (G) G.kit = { own: own, j: mine.j, rj: rv.j, rt: rv.t, me: { j: mine.j, d: mine.d, t: mine.t }, rv: { j: rv.j, d: rv.d, t: rv.t } }; } catch (e) {}
  }
  // сцены: какой перекраской одет клуб героя в сцене с этим ключом ('' значит бирюзовая форма художника, «Северный Ветер»)
  function kitTint(key) { key = String(key || ''); var n = parseInt(key, 10); if (!n || key.charAt(0) === '0') return '';
    if ((n >= 21 && n <= 32) || n === 39 || n === 40 || key === '33a') return 'up'; if (n >= 33 && n <= 38) return 'med'; return n >= 41 ? 'stal' : ''; }
  function kitTintNow() { try { var t = typeof pxTeamNow === 'function' ? pxTeamNow() : 'Северный Ветер'; return (KITS[t] || {}).tint || ''; } catch (e) { return ''; } }
  // кто в сцене из клуба героя и во что одет: игроки в форме клуба, Батя-тренер в куртке. Кто уже одет по-уличному (coat), так и остаётся
  function kitCast(st, key, isSt) { var n = parseInt(key, 10) || 0, kt = key ? kitTint(key) : kitTintNow(), up = kt === 'up', coach = key ? n >= 33 : (typeof pxNx === 'function' && pxNx() >= 33);
    if (key && String(key).charAt(0) === '0') return;
    if (st.bat && coach && !st.bat.tint) st.bat.tint = 'bcoach';
    if (isSt || !kt) return;
    (up ? ['kep', 'kor'] : ['sht', 'bat', 'mal']).forEach(function (q) { if (st[q] && !st[q].tint && !st[q].suit2) st[q].tint = kt; });
    if (!key && st.you && !st.you.tint) st.you.tint = kt;
  }
