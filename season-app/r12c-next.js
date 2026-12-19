  /* ---------- Круг 12, заход 3 (решения владельца 12 декабря): древо навыков по путям, откаты навыков у ветерана, подарки своего пути ----------
     Сами правила древа лежат в engine-next.js (skCap, skHurt, skSpent, ITEMS) и extras-next.js (экран навыков, шкафчик). Здесь:
     1. Временные значки подарков 16 на 16 точек, нарисованы в коде до рисунков художника (itIcon).
     2. Откаты навыков на пути 3 после матча: ушиб от шайбы, проигранная драка, две мелкие травмы по ходу сезона (r12cAfter).
     Откаты от решений стоят прямо в решениях матчей 43 и 46 (paths-next.js), ушиб от «Лечь под шайбу» в r12-next.js. */
  var ITPAL = { o: '#181425', w: '#ffffff', l: '#dfe9f5', g: '#8b9bb4', s: '#3a4466', k: '#262b44', y: '#fee761', a: '#feae34', r: '#e43b44', c: '#2ce8f5', t: '#1a9aa5', n: '#63c74d', b: '#b86f50', d: '#733e39', p: '#b55088', e: '#e8b796' };
  var ITPIX = {
    skates: ['', '....ooooo', '....owwwo', '....owwwo', '....owgwo', '....owwwo', '....owgwoo', '....owwwwwooo', '....owgwwwwwwo', '....owwwwwwwwo', '....oooooooooo', '.....o......o', '..ogggggggggggo', '..ooooooooooooo'],
    tape: ['', '.....oooooo', '...oocccccccoo', '..occcccccccco', '..occcooooccco', '.occcokkkkoccco', '.occokkkkkkocco', '.occokkkkkkocco', '.occokkkkkkocco', '.occcokkkkoccco', '..occcooooccco', '..occcccccccctoo', '...ootttttoottto', '.....oooooo.ooo'],
    stick: ['.............oo', '............obo', '...........obo', '..........obo', '.........obo', '........obo', '.......obo', '......obo', '.....obo', '....obo', '...obo', '..obo', '.obboooooo', '.owwwkkkko', '.ooooooooo'],
    helmet: ['', '....oooooooo', '..oocccccccoo', '.occcwwccccco', '.occcccccccccco', 'occcyccycccccco', 'occccyycccccccco', 'occccccccccccco', 'ooooooooocccccco', '.oggggggoocccco', '.ogoogoogocccco', '.oggggggooccco', '..oooooooooooo'],
    gloves: ['', '..oo.oo.oo.oo', '.oyyoyyoyyoyyo', '.oyyoyyoyyoyyo', '.oyyoyyoyyoyyooo', '.oyyyyyyyyyyoyyo', '.oyyyyyyyyyyyyyo', '.oyyaayaayaayyo', '.oyyyaaaaaayoo', '.oyyyyyyyyyyo', '..oooooooooo', '..okkkkkkkko', '..okyykkyyko', '..okkkkkkkko', '..oooooooooo'],
    laces: ['', '', '..oooo....oooo', '.owwwwo..owwwwo', 'owwoowwoowwoowwo', 'owo..owaawo..owo', 'owo..owaawo..owo', 'owwoowwoowwoowwo', '.owwwwoaaowwwwo', '..ooooowwooooo', '.....owoowo', '....owo..owo', '...owo....owo', '...oao....oao', '...ooo....ooo'],
    wax: ['', '', '....oooooooo', '..oopppppppppoo', '.opppwwpppppppo', '.oppppppppppppo', '.oopppppppppoo.', '.owooooooooooowo', '.owwwwwwwwwwwwwo', '.owwyywyywyywwwo', '.owwwyyyyyywwwwo', '.oowwwwwwwwwwwoo', '...ooooooooooo'],
    board: ['', '.....oooooo', '..ooooggggoooo', '..obbooooooobbo', '..obllllllllbo', '..oblrlllllclbo', '..obllrllllllbo', '..obcccccccclbo', '..obllllrllllbo', '..oblllllrrllbo', '..oblclllllrlbo', '..obllllllllbo', '..obbbbbbbbbbo', '..oooooooooooo'],
    thermos: ['......w..w', '.....w..w', '......w..w', '.....oooooo', '.....oggggo', '.....oggggo', '....oooooooo', '....orrrrwro', '....orrrrwro', '....oyyyyyyo', '....orrrrwro', '....orrrrwro', '....orrrrwro', '....orrrrwro', '....oooooooo'],
    whistle: ['', '......rrrr', '.....r....r', '.....r....r', '......r..r', '.......oo', '..ooooooooooooo', '.oyyyyyyyyyyyyo', '.oyyooyyyyyyyyo', '.oyokkoyyoooooo', '.oyokkoyyo', '.oyyooyyyo', '..oyyyyyo', '...ooooo'],
    wrist: ['', '', '....oooooooo', '..ooaaaaaaaaoo', '.oaaooooooooaao', '.oaokkkkkkkkoao', '.oaaooooooooaao', '.owaaaaaaaaaawo', '.oaaaawwwwaaaao', '.oaaawwwwwwaaao', '.owaaawwwwaaawo', '.oaaaaaaaaaaaao', '..ooaaaaaaaaoo', '....oooooooo'],
    mittens: ['....oooooooo', '...o........o', '..ooo......ooo', '.orrro....orrro', '.owrwo....owrwo', '.orwroo..oorwro', '.orrrrroorrrrro', '.orwroo..oorwro', '.orrro....orrro', '.owrwo....owrwo', '.orrro....orrro', '.ooooo....ooooo', '.owwwo....owwwo', '.owwwo....owwwo', '.ooooo....ooooo'] };
  var ITURL = {};
  function itIcon(k) {
    if (SIM || typeof document === 'undefined' || !ITPIX[k]) return '';
    if (typeof AS !== 'undefined' && AS['it_' + k + '.png'] && typeof artOn === 'function' && artOn()) return '<img class="itic" src="' + AS['it_' + k + '.png'] + '" alt="" width="48" height="48">'; /* подарок рисунком PixelLab 24 на 24 (19.12.2026), показ в те же 48 */
    if (!ITURL[k]) { try { var c = document.createElement('canvas'), x = c.getContext('2d'), rows = ITPIX[k], i, j; c.width = c.height = 16; for (i = 0; i < rows.length && i < 16; i++) for (j = 0; j < rows[i].length && j < 16; j++) { var col = ITPAL[rows[i].charAt(j)]; if (col) { x.fillStyle = col; x.fillRect(j, i, 1, 1); } } ITURL[k] = c.toDataURL('image/png'); } catch (e) { return ''; } }
    return '<img class="itic" src="' + ITURL[k] + '" alt="" width="48" height="48">';
  }
  // после матча пути 3: мелкие травмы откатывают навык. Каждая случается один раз за карьеру (метка в S.skOnce), строка идёт на экран «Что изменилось»
  function r12cAfter(m, g) {
    if (SIM || !m || m.record || typeof pxPath !== 'function' || pxPath(m.id) !== 3 || m.id >= 59 || !S.last || S.last.id !== m.id) return;
    var d = S.last.d = S.last.d || [], h;
    function put(h, t) { if (!h) return; d.push(h.name + ' −' + h.n + ' · ' + t + ' Починить можно в «Навыках» за ' + h.cost + ' ' + (h.cost === 1 ? 'очко' : 'очка') + '.'); log(m.id, 'r12c_hurt', { k: h.k, n: h.n }); }
    var hurtNow = !!(g && (g.r12hurtL || (g.fought && !g.fightWin)));
    if (g && g.r12hurtL) put(g.r12hurtL, 'Ушиб после того броска никуда не делся.');
    if (g && g.fought && !g.fightWin) put(skHurt(['pow', 'bal', 'shot'], 1, 'проигранная драка в матче ' + m.id, 'ft' + m.id), 'Драку ты проиграл, и рука после неё слушается хуже.');
    // две мелкие травмы возраста: колено (с матча 47) и спина (с матча 54). Приходят после первого матча, в котором других травм не было
    var o = S.skOnce || {};
    if (!hurtNow && m.id >= 47 && !o.i47) put(skHurt(['burst', 'speed', 'bal'], 1, 'колено после матча ' + m.id, 'i47'), 'После игры ноет колено: возраст напомнил о себе.');
    else if (!hurtNow && m.id >= 54 && !o.i54) put(skHurt(['bal', 'stam', 'pow'], 1, 'спина после матча ' + m.id, 'i54'), 'К концу сезона прихватило спину.');
  }
  var r12cWA0 = worldAfter; worldAfter = function (m, r, n, g) { r12cWA0(m, r, n, g); try { r12cAfter(m, g); } catch (e) {} };
  if (typeof window !== 'undefined') window.__r12c = { icon: itIcon, keys: function () { return Object.keys(ITPIX); }, hurt: skHurt, after: r12cAfter };
