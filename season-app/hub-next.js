  /* ---------- версия 99: главный экран с нижней панелью (решения владельца 12 декабря, макет menu-final) ----------
     Под картинкой раздевалки панель: НАВЫКИ, ШКАФЧИК, ДВОР, С ДРУГОМ, ЕЩЁ. Три последние открывают шторку снизу.
     Над панелью полоса «НОВАЯ СЦЕНА» (только когда сцена есть). ИГРАТЬ остаётся в двери на картинке. Настройки и звук значками в шапке.
     Картинка нажимается без подписей: шкафчик, клюшки с чемоданчиком, доска-планшет, календарь, таблица.
     Каждое открытие раздела пишется в журнал событием hub_open (k: раздел, w: откуда: bar панель, sheet шторка, room картинка, top шапка).
     Здесь же места под спонсора (SPONSOR): борта и центр льда, нашивка на форме героя, свитер в раздевалке. */

  // ===== места под спонсора. Сейчас везде свой бренд «Грани Чемпионов», рекламы третьих лиц нет. =====
  // Чтобы поставить спонсора: положи картинку в assets/ и впиши её имя в img нужного места (или поменяй text). Картинка заменяет текст.
  //   boards: борт вдоль длинной площадки (полоса 8 точек шириной, картинка кладётся вдоль борта, до 120 на 8 точек)
  //   ice:    центр льда, бледно (картинка до 80 на 44 точки)
  //   patch:  нашивка на свитере и шлеме героя на льду (две точки цвета: фон и знак)
  //   jersey: эмблема на свитерах, висящих в раздевалке (картинка 9 на 7 точек)
  var SPONSOR = {
    name: 'ГРАНИ ЧЕМПИОНОВ',
    boards: { text: 'ГРАНИ ЧЕМПИОНОВ', img: '', bg: '#f4f4f4', fg: '#e43b44' },
    ice: { text: 'CE', sub: 'ГРАНИ ЧЕМПИОНОВ', img: '', fg: '#124e89', alpha: 0.2 },
    patch: { text: 'CE', img: '', bg: '#ffffff', fg: '#e43b44' },
    jersey: { text: 'CE', img: '' }
  };
  function spImg(pos) { var q = SPONSOR[pos]; return q && q.img && typeof img === 'function' ? img(q.img) : null; }
  // мелкий шрифт 3 на 5 точек для латиницы и цифр (эмблема на свитере)
  var SPF = 'A25755B65656C74447D65556E74647F74644G74557H55755I72227J11157K55655L44447M57755N65555O75557P75744Q75571R75655S74717T72222U55557V55552W55775X55255Y55222Z71247075557126227271747371717455711574717674757771111875757975717';
  function spMini(c, t, x, y, col) { t = String(t).toUpperCase(); c.fillStyle = col; for (var i = 0; i < t.length; i++) { var k = -1, j; for (j = 0; j < SPF.length; j += 6) if (SPF.charAt(j) === t.charAt(i)) { k = j; break; } if (k < 0) { x += 4; continue; } for (var r = 0; r < 5; r++) { var b = +SPF.charAt(k + 1 + r); for (var q = 0; q < 3; q++) if (b & (4 >> q)) c.fillRect(x + q, y + r, 1, 1); } x += 4; } }
  function spPatchCols() { var q = SPONSOR.patch; return q ? [q.bg, q.fg] : null; }
  // нашивка на большой фигуре героя (празднования, вставки): зовётся из poseFig
  function spPatchFig(Q, by) { var q = SPONSOR.patch; if (!q) return; Q(q.bg, 5, 11 + by, 4, 3); Q(q.fg, 6, 12 + by, 2, 1); }
  // лёд длинной площадки: борта слева и справа и бледный знак в центральном круге. Зовётся из draw() перед скамейкой, в координатах льда
  function spIce(g) {
    if (SIM || !g || g.night || typeof cx === 'undefined') return; var q = SPONSOR.boards, top = -28, bot = WH() - 8, y, im;
    if (q) { im = spImg('boards');
      [[-EX, 1], [W - 8 + EX, -1]].forEach(function (s) { var x = s[0];
        R('#8b9bb4', x, top, 8, bot - top); R(q.bg, x + (s[1] > 0 ? 0 : 1), top, 7, bot - top); R('#fee761', x + (s[1] > 0 ? 7 : 0), top, 1, bot - top);
        for (y = 190; y < bot - 70; y += 250) { if (s[1] > 0 && y > 400 && y < 770) continue; /* слева в средней зоне стоит скамейка */
          cx.save(); cx.translate(x + (s[1] > 0 ? 3.5 : 4.5), y); cx.rotate(s[1] > 0 ? -Math.PI / 2 : Math.PI / 2);
          if (im) cx.drawImage(im, -Math.round(im.width / 2), -4);
          else { cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = q.fg; cx.fillText(q.text, 0, 1); }
          cx.restore(); } });
      cx.textAlign = 'left'; cx.textBaseline = 'top'; }
    var c2 = SPONSOR.ice; if (c2) { im = spImg('ice'); cx.save(); cx.globalAlpha = c2.alpha || 0.2;
      if (im) cx.drawImage(im, 160 - Math.round(im.width / 2), 540 - Math.round(im.height / 2));
      else { cx.fillStyle = c2.fg; cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.font = '16px "Press Start 2P", monospace'; cx.fillText(c2.text, 161, 535); if (c2.sub) { cx.font = '8px "Press Start 2P", monospace'; cx.fillText(c2.sub, 160, 574); } }
      cx.restore(); cx.textAlign = 'left'; cx.textBaseline = 'top'; }
  }
  // свитера на крючках в раздевалке: в рамке на груди знак спонсора на втором цвете клуба
  function spJersey(c, key) {
    var q = SPONSOR.jersey; if (!q) return; var tn = typeof kitTint === 'function' ? (key ? kitTint(key) : kitTintNow()) : '', kt = null, k, im = spImg('jersey');
    if (typeof KITS !== 'undefined') for (k in KITS) if ((KITS[k].tint || '') === tn) kt = KITS[k];
    var bg = kt ? kt.a : '#0b5f6b', fg = bg === '#ffffff' ? (kt ? kt.j : '#e43b44') : '#ffffff';
    [141, 185, 229].forEach(function (x) { c.fillStyle = '#ffffff'; c.fillRect(x, 99, 10, 9); c.fillStyle = bg; c.fillRect(x + 1, 100, 8, 7); if (im) c.drawImage(im, x, 100, 9, 7); else spMini(c, q.text, x + 1, 101, fg); });
  }

  // ===== раздевалка главного экрана на нынешнем фоне: чемоданчик стоит рядом с клюшками, доска-планшет слева, тренер отдельно =====
  var HUBP = { board: [14, 190], cas: [244, 16] }; // board: где стоит доска; cas: на сколько точек сдвинут чемоданчик
  function hubArt(art) {
    if (art.__hub) return art.__hub;
    try { var cv = document.createElement('canvas'); cv.width = 320; cv.height = 480; var x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(art, 0, 0);
      // чемоданчик со старого места убран: на его месте пол, взятый с рисунка ниже
      x.drawImage(art, 8, 246, 78, 44, 8, 202, 78, 44);
      // доска со старого места убрана: лавка и пол продолжены с рисунка левее, правая ножка лавки дорисована копией левой
      x.drawImage(art, 176, 186, 54, 62, 228, 186, 54, 62); x.drawImage(art, 100, 196, 12, 18, 266, 196, 12, 18);
      cv.complete = true; cv.naturalWidth = 320; cv.naturalHeight = 480; cv.__src = art; art.__hub = cv; return cv; } catch (e) { return art; }
  }
  // чемоданчик рисуется поверх людей: он стоит на полу ближе к зрителю, у стойки с клюшками
  function hubFront(c, art) { var src = art.__src || art, dx = HUBP.cas[0], dy = HUBP.cas[1];
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(12 + dx + 2, 243 + dy, 58, 3);
    c.drawImage(src, 27, 205, 28, 4, 27 + dx, 205 + dy, 28, 4); c.drawImage(src, 27, 209, 4, 3, 27 + dx, 209 + dy, 4, 3); c.drawImage(src, 51, 209, 4, 3, 51 + dx, 209 + dy, 4, 3);
    c.drawImage(src, 12, 212, 58, 31, 12 + dx, 212 + dy, 58, 31); }

  // ===== значки (черновые, 12 на 12 точек, из макета; потом заменит художник) =====
  var HPAL = { k: '#181425', w: '#ffffff', y: '#fee761', g: '#feae34', r: '#e43b44', c: '#2ce8f5', n: '#63c74d', s: '#5a6988', m: '#c0cbdc', b: '#b86f50', d: '#262b44', t: '#1b9aa3' };
  var HIC = {
    locker: ['.bbbbbbbbbb.', '.bddddddddb.', '.bdccddccdb.', '.bdccccccdb.', '.bddccccddb.', '.bddccccddb.', '.bddddddddb.', '.bbbbbbbbbb.', '.bddddddddb.', '.bdyyyydddb.', '.bddddddddb.', '.bbbbbbbbbb.'],
    skills: ['............', '.........nn.', '.........nn.', '......nn.nn.', '......nn.nn.', '...nn.nn.nn.', '...nn.nn.nn.', 'nn.nn.nn.nn.', 'nn.nn.nn.nn.', 'nn.nn.nn.nn.', '............', 'mmmmmmmmmmmm'],
    matches: ['..m......m..', '.rrrrrrrrrr.', '.rrrrrrrrrr.', '.wwwwwwwwww.', '.wnnwnnwnnw.', '.wnnwnnwnnw.', '.wwwwwwwwww.', '.wnnwnnwyyw.', '.wnnwnnwyyw.', '.wwwwwwwwww.', '............', '............'],
    table: ['............', '.yy.wwwwwww.', '.yy.wwwwwww.', '............', '.mm.wwwwww..', '.mm.wwwwww..', '............', '.bb.wwwww...', '.bb.wwwww...', '............', '.ss.wwww....', '.ss.wwww....'],
    seasons: ['..gggggggg..', 'ggyyyyyyyygg', 'g.yyyyyyyy.g', 'g.yyyyyyyy.g', '.ggyyyyyygg.', '...yyyyyy...', '....yyyy....', '.....gg.....', '.....gg.....', '...gggggg...', '..gggggggg..', '............'],
    daily: ['...mmmmmm...', '..mwwwwwwm..', '.mwwwwrwwwm.', '.mwwwwrwwwm.', 'mwwwwwrwwwwm', 'mwwwwwrrrwwm', 'mwwwwwwwwwwm', '.mwwwwwwwwm.', '.mwwwwwwwwm.', '..mwwwwwwm..', '...mmmmmm...', '............'],
    friend: ['............', '..cc....rr..', '.cccc..rrrr.', '.cccc..rrrr.', '..cc....rr..', '............', '.cccc..rrrr.', 'cccccc.rrrrr', 'cccccc.rrrrr', 'cccccc.rrrrr', '............', '............'],
    week: ['............', '..........nn', '.........nnn', '........nnn.', '.......nnn..', 'nn....nnn...', 'nnn..nnn....', '.nnnnnn.....', '..nnnn......', '...nn.......', '............', '............'],
    lab: ['bbbbbbbbbbbb', 'bwwwwwwwwwwb', 'bwrwrwwwwwwb', 'bwwrwwwcccwb', 'bwrwrwwcwcwb', 'bwwwwwwcccwb', 'bwwwkwwwwwwb', 'bwwwwkkkkwwb', 'bwwwwwwwkwwb', 'bwwwwwwwwwwb', 'bbbbbbbbbbbb', '............'],
    gear: ['....mmmm....', '.mm.mmmm.mm.', '.mmmmmmmmmm.', '..mmmmmmmm..', 'mmmm....mmmm', 'mmm......mmm', 'mmm......mmm', 'mmmm....mmmm', '..mmmmmmmm..', '.mmmmmmmmmm.', '.mm.mmmm.mm.', '....mmmm....'],
    sound: ['............', '.....mm...m.', '....mmm....m', '...mmmm.m..m', 'mmmmmmm..m.m', 'mmmmmmm..m.m', 'mmmmmmm..m.m', 'mmmmmmm..m.m', '...mmmm.m..m', '....mmm....m', '.....mm...m.', '............'],
    more: ['............', '............', 'mmmmmmmmmmmm', 'mmmmmmmmmmmm', '............', 'mmmmmmmmmmmm', 'mmmmmmmmmmmm', '............', 'mmmmmmmmmmmm', 'mmmmmmmmmmmm', '............', '............'],
    scene: ['.kkkkkkkkkk.', 'kkkkkkkkkkkk', 'kkkkkyykkkkk', 'kkkkkyykkkkk', 'kkkkkyykkkkk', 'kkkkkkkkkkkk', 'kkkkkyykkkkk', 'kkkkkkkkkkkk', '.kkkkkkkkkk.', '...kkk......', '...kk.......', '...k........'],
    yard: ['....yy......', '...yyyy.....', '...yyyy.....', '....mm......', '....mm......', '....mm.rrrrr', '....mm.rwwwr', '....mm.rwwwr', '....mm.rwwwr', '....mm.rwwwr', 'mmmmmmmmmmmm', '............'],
    online: ['...cccccc...', '..c..cc..c..', '.c...cc...c.', '.cccccccccc.', '.c...cc...c.', '..c..cc..c..', '...cccccc...', '............', '.yy..yy..yy.', '.yy..yy..yy.', '............', '............'],
    air: ['mmmmmmmmmmmm', 'm....cc....m', 'm...cccc...m', 'm....cc....m', 'm..........m', 'mmmm.kk.mmmm', 'm....yy....m', 'm..........m', 'm....rr....m', 'm...rrrr...m', 'm....rr....m', 'mmmmmmmmmmmm'],
    solo: ['............', '....cccc....', '....cccc....', '....cccc....', '.....cc.....', '...cccccc...', '..cccccccc..', '..cccccccc..', '..cccccccc..', '..cccccccc..', '............', '............'],
    team: ['............', '.cc..cc..cc.', '.cc..cc..cc.', '............', 'cccc.cc.cccc', 'cccccccccccc', 'cccccccccccc', 'cccccccccccc', 'cccccccccccc', '............', '............', '............'],
    star: ['.....yy.....', '.....yy.....', '....yyyy....', 'yyyyyyyyyyyy', '.yyyyyyyyyy.', '..yyyyyyyy..', '...yyyyyy...', '..yyyyyyyy..', '..yyy..yyy..', '.yyy....yyy.', '.yy......yy.', '............'],
    phones: ['.mmmm..mmmm.', '.mccm..mrrm.', '.mccm..mrrm.', '.mccm..mrrm.', '.mccm..mrrm.', '.mccmyymrrm.', '.mccmyymrrm.', '.mccm..mrrm.', '.mccm..mrrm.', '.mmmm..mmmm.', '.mmmm..mmmm.', '............'],
    phone1: ['...mmmmmm...', '...mrrrrm...', '...mrrrrm...', '...mwwwwm...', '...mwwwwm...', '...mwkkwm...', '...mwwwwm...', '...mwwwwm...', '...mccccm...', '...mccccm...', '...mmmmmm...', '............'],
    code: ['............', '.yy.yy.yy.y.', '.yy.yy.yy.y.', '............', '.mmmmmmmmmm.', '.m........m.', '.m.ww.ww..m.', '.m.ww.ww..m.', '.m........m.', '.mmmmmmmmmm.', '............', '............'],
    ded: ['...mmmmmm...', '..mmmmmmmm..', '..mbbbbbbm..', '..bkbbbbkb..', '..bbbbbbbb..', '..bmmmmmmb..', '..mmmkkmmm..', '..mmmmmmmm..', '...mmmmmm...', '....mmmm....', '............', '............'],
    x: ['............', '.mm......mm.', '.mmm....mmm.', '..mmm..mmm..', '...mmmmmm...', '....mmmm....', '....mmmm....', '...mmmmmm...', '..mmm..mmm..', '.mmm....mmm.', '.mm......mm.', '............']
  };
  function hubIc(n, s, mute) { if (n === 'ded' && typeof AS !== 'undefined' && AS['fc_grandfather_norm_c.png']) return '<img class="hpx hface' + (mute ? ' hface--lk' : '') + '" src="' + AS['fc_grandfather_norm_c.png'] + '" alt="" style="height:' + s + 'px">'; var g = HIC[n] || HIC.more, o = '<svg class="hpx" width="' + s + '" height="' + s + '" viewBox="0 0 12 12" aria-hidden="true">'; for (var y = 0; y < g.length; y++) for (var x = 0; x < 12; x++) { var ch = g[y].charAt(x); if (ch && ch !== '.') o += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + (mute ? '#5a6988' : HPAL[ch]) + '"/>'; } return o + '</svg>'; }

  // ===== разделы: как называется в журнале =====
  var HUBN = { skills: 'Навыки', locker: 'Шкафчик', gear: 'Шкафчик (клюшки и чемоданчик)', yard: 'Двор', friend: 'С другом', more: 'Ещё', matches: 'Матчи', table: 'Таблица', lab: 'Планшет', season: 'Сезоны', week: 'Неделя', ded: 'Дед', daily: 'Матч дня', night1: 'За гаражами: один', night2: 'За гаражами: с ребятами', night3: 'Двор на рекорд', airai: 'Аэрохоккей против Штанги', airpvp: 'Аэрохоккей вдвоём на одном телефоне', airnet: 'Аэрохоккей по сети', duel: 'Вызов по коду', code: 'Ввести код друга', scene: 'Новая сцена', settings: 'Настройки', chr: 'Характер' };
  var HUBK = '';
  function hubDedCut() { return typeof HUB_NODED !== 'undefined' && HUB_NODED; }
  function hubNew() { // что сейчас новое: метки на панели и в шторках
    var f = S.ft || {}, day = typeof dayKey === 'function' ? dayKey() : 0, q = {};
    q.skills = (skPts() > 0 && f.sk !== skPts()) || !!S.skNews;
    q.locker = !!(S.noteNew || S.invNew);
    q.daily = !!S.done[4] && !(S.daily || {})[day];
    q.friendNew = !!S.done[2] && !f.friend && !f.air && !f.duel && !f.netair;
    q.night = !!S.night && !f.night;
    q.lab = !!S.done[4] && !f.lab;
    q.season = typeof szOpen === 'function' && szOpen() && !f.sz;
    q.week = !!S.done[1] && typeof weekNew === 'function' && (weekNew() || !f.week);
    q.ded = typeof dedOpen === 'function' && dedOpen() && !f.dedhub;
    return q;
  }
  function hubBadge(t) { return '<i class="hbdg">' + t + '</i>'; }
  // шапка главного экрана: номер, прозвище, клуб; справа настройки и звук значками
  function hubHud() {
    var who = '<span class="hud__ce">CE</span><span class="hud__t">СЕЗОН</span><span class="hsp"></span>';
    if (S.role) { var nk = typeof pxNick === 'function' ? pxNick() : 'МАЛОЙ', cut = nk.split('</span><span class="hrole" id="pxstat">'), st = cut[1] || '', chip = typeof chrChip === 'function' ? chrChip() : '';
      if (!st && crowdNick() !== 'Малой' && !(typeof pxNx === 'function' && pxNx() > 20)) st = '<span style="color:#fee761">ТРИБУНЫ ЗОВУТ: ' + crowdNick().toUpperCase() + '</span>';
      who = '<div class="hcard" data-act="chr" data-hub="chr" role="button" tabindex="0" aria-label="Твой характер"><b class="hnum">' + esc(S.num) + '</b><div class="hwho"><span class="hnick">' + cut[0] + '</span><span class="hrole">' + (S.role === 'D' ? 'ЗАЩИТНИК' : 'НАПАДАЮЩИЙ') + ' · ' + TEAM.toUpperCase() + '</span>' + (chip || st ? '<span class="hline3">' + chip + (st ? '<span class="hrole" id="pxstat">' + st + '</span>' : '') + '</span>' : '') + '</div></div>'; }
    return '<header class="hud gut hud--home">' + who + '<button class="hib" data-act="settings" data-hub="settings" type="button" aria-label="Настройки">' + hubIc('gear', 24) + '</button><button class="hib" data-act="sound" type="button" aria-label="Звук" aria-pressed="' + !!S.sound + '">' + hubIc('sound', 24) + '</button></header>';
  }
  function hubHome(nx, sn, rid) {
    var W0 = 320, H0 = 480, nw = hubNew(), sht = { yard: 1, friend: 1, more: 1 }[HUBK] ? HUBK : ''; HUBK = sht;
    function zone(x, y, w, h, cls, attrs, aria, txt) { return '<button class="hs hz ' + cls + '" type="button" ' + attrs + ' aria-label="' + aria + '" style="left:' + (x / W0 * 100).toFixed(2) + '%;top:' + (y / H0 * 100).toFixed(2) + '%;width:' + (w / W0 * 100).toFixed(2) + '%;height:' + (h / H0 * 100).toFixed(2) + '%"><i></i><span>' + (txt || '') + '</span></button>'; }
    var h = S.role ? '<div class="hstat"><div class="hpips"><span>ДОВЕРИЕ' + pips(S.trust) + '</span><span>РАЗДЕВАЛКА' + pips(S.room) + '</span><span>РЕПУТАЦИЯ' + pips(S.rep || 0) + '</span></div></div>' : '';
    h += '<div class="hub hub99"><div class="hubin"><canvas id="homeroom" width="640" height="960" role="img" aria-label="Раздевалка команды"></canvas>' +
      zone(112, 116, 156, 108, '', 'data-act="roomtap"', 'Послушать, о чём говорят в раздевалке') +
      zone(4, 66, 72, 94, '', 'data-act="table" data-hub="table"', 'Таблица лиги') +
      zone(77, 64, 48, 124, nw.locker ? 'hs--new' : '', 'data-act="stars" data-hub="locker"', 'Твой шкафчик: блокнот, вещи и звёзды', S.noteNew ? 'ШКАФЧИК · ЗАДАНИЕ' : S.invNew ? 'ШКАФЧИК · ПОДАРОК' : 'ШКАФЧИК') +
      zone(258, 64, 60, 66, '', 'data-act="matches" data-hub="matches"', 'Все матчи') +
      (S.done[4] ? zone(6, 184, 64, 68, '', 'data-act="lab" data-hub="lab"', 'Планшет тренера и финты') : '') +
      zone(250, 186, 70, 92, '', 'data-act="stars" data-hub="gear"', 'Клюшки и чемоданчик: твои вещи в шкафчике') + '</div>';
    // дверь на лёд. Кнопки «ПЕРЕИГРАТЬ матч 60» после финала третьего пути больше нет (решение владельца): переиграть можно из раздела «Матчи»
    var dedGo = !nx && typeof dedOpen === 'function' && dedOpen() && (S.dedHist || []).length < 3;
    if (rid && (nx || !S.done[60])) h += '<button class="hdoor" type="button" data-act="match" data-m="' + rid + '"' + (nx ? '' : ' data-replay="1"') + ' aria-label="Выйти на лёд: матч ' + rid + '"><b>▶ ' + (nx ? 'ИГРАТЬ' : rid === 40 ? 'СЫГРАТЬ ЕЩЁ РАЗ' : 'ПЕРЕИГРАТЬ') + '</b><span>' + ((typeof pxDoorTag === 'function' && pxDoorTag(rid)) || 'МАТЧ ' + rid + ' · ' + MATCHES[rid - 1].name) + '</span></button>';
    else if (dedGo) h += '<button class="hded hded--door" type="button" data-act="dedhub" data-hub="ded" aria-label="Ты теперь Дед: три истории, 18 игр"><b>ТЫ ТЕПЕРЬ ДЕД ▶</b><span>СЕЗОН ПРОЙДЕН · ТРИ ИСТОРИИ · 18 ИГР</span></button>';
    if (!nx && !dedGo) h += '<p class="note hdone' + (rid && !S.done[60] ? ' hdone--top' : '') + '">' + (typeof dedOpen === 'function' && dedOpen() ? 'Сезон пройден. Дальше: «Ты теперь Дед», три истории и 18 игр.' : HUB_END) + '</p>';
    h += '</div>';
    var ex = (typeof nightBtn === 'function' ? nightBtn() : '') + (typeof fx4Home === 'function' ? fx4Home() : ''); if (ex) h += '<div class="hextra gut">' + ex + '</div>';
    // низ: полоса новой сцены и панель
    var f = '';
    if (sn.length) { var sid = parseInt(sn[0], 10) || 0; f += '<button class="hscene" type="button" data-act="scnplay" data-k="' + sn[0] + '" data-hub="scene" aria-label="Новая сцена сюжета">' + hubIc('scene', 22) + '<b>НОВАЯ СЦЕНА ▶</b><small>' + (sid ? (S.done[sid] ? 'после матча ' + sid : 'перед матчем ' + sid) : '') + '</small></button>'; }
    else f += '<p class="hhint" id="roomwhy">Нажми на игроков: послушаешь, о чём говорят в раздевалке.</p>';
    function bb(ic, t, attrs, lock, badge, act) { return '<button type="button" class="' + (act ? 'act' : '') + (lock ? ' lk' : '') + '" ' + (lock ? 'disabled aria-label="' + t + ': откроется ' + lock + '"' : attrs) + '>' + hubIc(ic, 26, !!lock) + '<span>' + t + '</span>' + (lock ? '<em>' + lock + '</em>' : '') + (badge && !lock ? hubBadge(badge) : '') + '</button>'; }
    var pts = skPts(), moreNew = nw.lab || nw.season || nw.week || nw.ded;
    f += '<div class="hbarw">' + hubSheets(nw) + '<nav class="hbar" aria-label="Разделы">' +
      bb('skills', 'НАВЫКИ', 'data-act="skills" data-hub="skills" aria-label="Навыки: очков развития ' + pts + '"', S.done[1] ? '' : 'после матча 1', pts > 0 ? String(pts) : nw.skills ? '!' : '') +
      bb('locker', 'ШКАФЧИК', 'data-act="stars" data-hub="locker" aria-label="Твой шкафчик: блокнот, вещи и звёзды"', '', nw.locker ? '!' : '') +
      bb('yard', 'ДВОР', 'data-act="hubsheet" data-k="yard" aria-label="Двор: игра для себя"', S.done[2] ? '' : 'после матча 2', nw.night ? '!' : '', sht === 'yard') +
      bb('online', 'С ДРУГОМ', 'data-act="hubsheet" data-k="friend" aria-label="С другом: матч дня, аэрохоккей и вызов по коду"', S.done[2] ? '' : 'после матча 2', nw.daily || nw.friendNew ? '!' : '', sht === 'friend') +
      bb('more', 'ЕЩЁ', 'data-act="hubsheet" data-k="more" aria-label="Ещё: матчи, таблица, планшет, сезоны, неделя, Дед"', '', moreNew ? '!' : '', sht === 'more') + '</nav></div>';
    screen('СЕЗОН', h, f); homeRoom(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(homeRoom); hubFit();
  }
  // шторки лежат в странице всегда, закрытые спрятаны: панель не прыгает, а вход в раздел остаётся одним нажатием из открытой шторки
  function hubSheets(nw) {
    function big(ic, t, s, attrs, o) { o = o || {}; var lk = o.lock; return '<button type="button" class="hbig' + (o.wide ? ' hbig--wide' : '') + (o.hl && !lk ? ' hbig--hl' : '') + (lk ? ' hbig--lk' : '') + '" ' + (lk ? 'disabled' : attrs) + '>' + hubIc(ic, 32, !!lk) + '<b>' + t + '</b><small>' + (lk || s) + '</small>' + (o.chip && !lk ? '<i class="hchip">' + o.chip + '</i>' : '') + '</button>'; }
    function sheet(k, title, sub, cols, inner) { return '<section class="hsheet" id="hsheet-' + k + '" role="dialog" aria-label="' + title + '"' + (HUBK === k ? '' : ' hidden') + '><h3>' + title + '<button class="hcls" type="button" data-act="hubx" aria-label="Закрыть">' + hubIc('x', 18) + '</button></h3>' + (sub ? '<p class="hsub">' + sub + '</p>' : '') + '<div class="hgrid" style="grid-template-columns:repeat(' + cols + ',1fr)">' + inner + '</div></section>'; }
    var day = typeof dayKey === 'function' ? dayKey() : 0, dd = (S.daily || {})[day], nl = S.night ? '' : 'после трёх матчей подряд с холодной головой', d2 = S.done[2] ? '' : 'после матча 2', dedIn = !hubDedCut();
    return '<div class="hdim" data-act="hubx"' + (HUBK ? '' : ' hidden') + '></div>' +
      sheet('yard', 'ДВОР', 'Играешь для себя. В сюжет и в таблицу не идёт.', 2,
        (typeof ydHubBtn === 'function' ? ydHubBtn(big) : '') +
        big('solo', 'ЗА ГАРАЖАМИ: ОДИН', 'ты, ворота, вратарь', 'data-act="night1" data-hub="night1"', { lock: nl, hl: nw.night, chip: nw.night ? 'НОВОЕ' : '' }) +
        big('team', 'ЗА ГАРАЖАМИ: С РЕБЯТАМИ', 'Штанга пасует, выходы 2 в 1', 'data-act="night2" data-hub="night2"', { lock: nl }) +
        big('star', 'ДВОР НА РЕКОРД', 'серия идеальных бросков', 'data-act="night3" data-hub="night3"', { lock: nl, chip: S.yardRec ? 'РЕКОРД ' + S.yardRec : '' }) +
        big('air', 'АЭРОХОККЕЙ', 'против Штанги, до пяти голов', 'data-act="air" data-m="ai" data-hub="airai"', { lock: d2 })) +
      sheet('friend', 'С ДРУГОМ', 'Без чата и без регистрации. Видно только амплуа и номер.', 2,
        big('daily', 'МАТЧ ДНЯ', 'один матч в сутки, общая таблица', 'data-act="daily" data-hub="daily"', { wide: 1, hl: !dd, lock: S.done[4] ? '' : 'после матча 4', chip: dd ? 'СЕГОДНЯ СЫГРАН' : 'СЕГОДНЯ НЕ СЫГРАН !' }) +
        big('phones', 'АЭРОХОККЕЙ ПО СЕТИ', 'два телефона, код из 4 цифр', 'data-act="nethub" data-hub="airnet"', { lock: d2 }) +
        big('phone1', 'АЭРОХОККЕЙ ВДВОЁМ', 'один телефон между вами', 'data-act="air" data-m="pvp" data-hub="airpvp"', { lock: d2 }) +
        big('friend', 'ВЫЗОВ ПО КОДУ', 'пять буллитов, код для друга', 'data-act="duel" data-m="make" data-hub="duel"', { lock: d2 }) +
        big('code', 'ВВЕСТИ КОД ДРУГА', 'принять вызов', 'data-act="friend" data-hub="code"', { lock: d2 })) +
      sheet('more', 'ЕЩЁ', '', 3,
        big('matches', 'МАТЧИ', 'календарь', 'data-act="matches" data-hub="matches"') +
        big('table', 'ТАБЛИЦА', 'место в лиге', 'data-act="table" data-hub="table"') +
        big('lab', 'ПЛАНШЕТ', 'тактика, финты', 'data-act="lab" data-hub="lab"', { lock: S.done[4] ? '' : 'после матча 4', hl: nw.lab, chip: nw.lab ? 'НОВОЕ' : '' }) +
        big('seasons', 'СЕЗОНЫ', 'сезон за сезоном', 'data-act="season" data-hub="season"', { lock: typeof szOpen === 'function' && szOpen() ? '' : 'после матча 20', hl: nw.season, chip: nw.season ? 'НОВОЕ' : '' }) +
        big('week', 'НЕДЕЛЯ', 'три матча и дело', 'data-act="week" data-hub="week"', { lock: S.done[1] ? '' : 'после матча 1', hl: nw.week, chip: nw.week ? 'НОВОЕ' : '' }) +
        (dedIn ? big('ded', 'ДЕД', 'три истории, 18 игр', 'data-act="dedhub" data-hub="ded"', { lock: typeof dedOpen === 'function' && dedOpen() ? '' : 'после матча 60', hl: nw.ded, chip: nw.ded ? 'НОВОЕ' : '' }) : ''));
  }
  function hubSheet(k) {
    if (typeof document === 'undefined') return; if (k && k === HUBK) k = ''; HUBK = k || '';
    ['yard', 'friend', 'more'].forEach(function (q) { var e = document.getElementById('hsheet-' + q); if (e) e.hidden = q !== HUBK; var b = document.querySelector('.hbar [data-k="' + q + '"]'); if (b) b.classList.toggle('act', q === HUBK); });
    var d = document.querySelector('.hdim'); if (d) d.hidden = !HUBK;
    if (HUBK) log(0, 'hub_open', { k: HUBK, w: 'bar' });
  }
  // нажатия главного экрана. true: нажатие обработано здесь. Вход в раздел пишется в журнал и идёт дальше обычным путём
  function hubAct(a, el) {
    if (a === 'hubsheet') { hubSheet(el.getAttribute('data-k')); return true; }
    if (a === 'hubx') { hubSheet(''); return true; }
    var hk = el.getAttribute('data-hub'); if (hk && view === 'home' && !SIM) { var cl = function (s) { return el.closest && el.closest(s); }; log(0, 'hub_open', { k: hk, w: cl('.hsheet') ? 'sheet' : cl('.hbar') ? 'bar' : cl('.hub') ? 'room' : cl('.hud') ? 'top' : 'strip' }); HUBK = ''; }
    return false;
  }
  function hubLogText(r) { return 'открыл раздел «' + (HUBN[r.k] || r.k) + '»' + (r.w === 'room' ? ' (нажал на картинку)' : r.w === 'sheet' ? ' (из шторки)' : r.w === 'bar' ? ' (нижняя панель)' : ''); }
  // раздевалка в край телефона и до панели: что не влезло по высоте, обрезается снизу, кнопка двери остаётся на виду.
  // Кнопка либо целиком ниже таблички «ВЫХОД НА ЛЁД», либо закрывает её целиком
  function hubFit() {
    try { var hub = document.querySelector('.hub99'); if (!hub) return false; var st = document.getElementById('stage'), si = hub.parentNode, cv = hub.querySelector('canvas'), dr = hub.querySelector('.hdoor, .hded'), ex = si.querySelector('.hextra');
      if (st) st.classList.toggle('stage--hubx', !!ex);
      // под раздевалкой есть ещё что-то (список «попробуй» у тестера): первый экран тот же, раздевалка с дверью целиком на виду, остальное листается
      var sb = si.querySelector('.hstat'); hub.style.height = ex && st ? Math.max(200, Math.min(cv.clientHeight, st.clientHeight - (sb ? sb.offsetHeight : 0))) + 'px' : '';
      var ch = cv.clientHeight, hh = hub.clientHeight; if (!ch || !hh) return true;
      if (dr) { var dh = dr.offsetHeight, bot = Math.max(6, hh - ch + Math.round(ch * 0.05)), top = hh - bot - dh, sT = ch * 343 / 480, sB = ch * 364 / 480;
        if (top < sB + 2 && top > sT - 2) { bot = Math.max(4, Math.round(hh - dh - (sT - 2))); }
        dr.style.bottom = bot + 'px'; }
      var dn = hub.querySelector('.hdone'); if (dn) { if (dn.classList.contains('hdone--top') && dr) dn.style.bottom = (parseFloat(dr.style.bottom) + dr.offsetHeight + 8) + 'px'; else dn.style.bottom = Math.max(8, hh - ch + Math.round(ch * 0.07)) + 'px'; }
      return true; } catch (e) { return true; }
  }
