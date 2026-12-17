
  /* ---------- Подарок первому составу (17 декабря) ----------
     Для тех, кто оставил почту на странице ожидания до выхода игры. Код подарка приходит письмом и вводится в настройках.
     Что даёт: звание (плашка «ПЕРВЫЙ СОСТАВ» рядом с именем), золотая шайба (только внешний вид), письмо Деда.
     На игру не влияет: шайба и плашка только рисуются по-другому, счёт, физика и звёзды те же.
     Проверка кода идёт на телефоне, без сервера: в сборке лежит не код, а его отпечаток (SHA-256 с солью, GIFT_N кругов).
       Это защита от случайного подбора и от поиска кода по тексту страницы, а не от взлома: сохранение лежит на телефоне игрока.
     Отпечатки подставляет patch-gift.py из файла gift-hashes.txt (считает их tools/gift_hash.py). Тестовый код есть только в сборке
       с тестовым отпечатком (по умолчанию он есть; сборка для выпуска: SEASON_GIFT_TEST=0).
     Сохранение: S.gift = { on: 1, puck: 1 золотая или 0 обычная, seen: 1 письмо показано, t: когда открыт }.
     Тексты двуязычные сами (как двор и «Матч дня»): gfL(ru, en). */
  var GIFT_SALT = 'ce-first-line', GIFT_N = 3000, GIFT_H = [/*GIFT-HASHES*/], GIFT_MSG = '', GIFT_PN = 0;
  function gfL(ru, en) { return S.lang === 'en' ? en : ru; }
  // SHA-256 строки, ответ шестнадцатеричной строкой. Своя, потому что готовая в браузере работает не везде (файл без сети) и только с ожиданием
  var GFK = null;
  function gfSha(str) {
    var i, j, t; if (!GFK) { GFK = []; var n = 2, c = 0; while (c < 64) { for (t = 1, j = 2; j * j <= n; j++) if (n % j === 0) { t = 0; break; } if (t) { var cb = Math.pow(n, 1 / 3); GFK[c++] = ((cb - Math.floor(cb)) * 4294967296) | 0; } n++; } }
    var s = unescape(encodeURIComponent(String(str))), l = s.length, w = [], bl = l * 8; for (i = 0; i < l; i++) w[i >> 2] |= s.charCodeAt(i) << (24 - (i % 4) * 8);
    w[l >> 2] |= 0x80 << (24 - (l % 4) * 8); var nw = (((l + 8) >> 6) + 1) * 16; for (i = 0; i < nw; i++) w[i] = w[i] | 0; w[nw - 1] = bl; w[nw - 2] = Math.floor(bl / 4294967296);
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], m = [];
    function rr(x, k) { return (x >>> k) | (x << (32 - k)); }
    for (i = 0; i < nw; i += 16) { var a = H[0], b = H[1], cc = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (j = 0; j < 64; j++) { if (j < 16) m[j] = w[i + j]; else { var x = m[j - 15], y = m[j - 2]; m[j] = (m[j - 16] + (rr(x, 7) ^ rr(x, 18) ^ (x >>> 3)) + m[j - 7] + (rr(y, 17) ^ rr(y, 19) ^ (y >>> 10))) | 0; }
        var t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + GFK[j] + m[j]) | 0, t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & cc) ^ (b & cc))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0; }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + cc) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0; }
    for (t = '', i = 0; i < 8; i++) t += ('0000000' + (H[i] >>> 0).toString(16)).slice(-8); return t;
  }
  // код из письма: регистр, пробелы и чёрточки не важны
  function gfNorm(c) { return String(c == null ? '' : c).toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 40); }
  function gfHash(c) { var h = gfSha(GIFT_SALT + ':' + c), i; for (i = 1; i < GIFT_N; i++) h = gfSha(h + ':' + c); return h; }
  function gfOk(code) { var c = gfNorm(code); return c.length >= 6 && GIFT_H.indexOf(gfHash(c)) >= 0; }
  function giftHas() { return !!(S && S.gift && S.gift.on); }
  function giftGold() { return giftHas() && S.gift.puck !== 0; }
  // мини-игры двора и слалом рисуют шайбу сами: они спрашивают про золотую через этот крючок
  try { window.__ceGold = function () { return giftGold(); }; } catch (e) {}
  function giftBadge(cls) { return giftHas() ? ' <i class="gfb' + (cls ? ' ' + cls : '') + '">' + gfL('ПЕРВЫЙ СОСТАВ', 'FIRST LINE') + '</i>' : ''; }
  // итог матча: строка с номером, прозвищем и плашкой
  function giftResLine() { return giftHas() && !SIM ? '<p class="gfres">№ ' + esc(S.num || '9') + ' · ' + esc(String(nickNow()).toUpperCase()) + giftBadge() + '</p>' : ''; }
  // в историях Деда (его молодость) шайба обычная: золотой тогда не было
  function giftGoldIce() { return giftGold() && !(typeof dedIce === 'function' && dedIce(G)); }
  // золотая шайба матча: рисуется кодом на месте обычной (10 на 6 точек), рисунок художницы не трогаем
  function giftPuck(x, y) {
    GIFT_PN++; x = Math.round(x); y = Math.round(y); var k = Math.floor(((G && G.T) || 0) * 5) % 9;
    R(OUT, x - 5, y - 3, 10, 6); R('#feae34', x - 4, y - 2, 8, 3); R('#fee761', x - 4, y - 2, 8, 1); R('#b86f50', x - 4, y, 8, 1);
    if (k < 6) R('#ffffff', x - 3 + k, y - 2, 2, 1);
  }
  // шайба для показа на экране подарка: крупно, кодом
  function gfPuckPic(gold) {
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 44; c.height = 28;
    function B(col, a, b, w, h) { x.fillStyle = col; x.fillRect(a * 4, b * 4, w * 4, h * 4); }
    if (gold) { B('#181425', 1, 1, 9, 5); B('#181425', 0, 2, 11, 3); B('#feae34', 1, 2, 9, 3); B('#fee761', 1, 2, 9, 1); B('#b86f50', 1, 4, 9, 1); B('#ffffff', 3, 2, 2, 1); B('#fee761', 9, 0, 1, 1); B('#fee761', 10, 1, 1, 1); B('#ffffff', 0, 0, 1, 1); }
    else { B('#181425', 1, 1, 9, 5); B('#181425', 0, 2, 11, 3); B('#3a4466', 1, 2, 9, 3); B('#5a6988', 1, 2, 9, 1); B('#262b44', 1, 4, 9, 1); }
    try { return c.toDataURL(); } catch (e) { return ''; }
  }
  var GIFT_LETTER = {
    ru: ['Малой.', 'Ты пришёл, когда лёд ещё не залили. Трибуны пустые, свет горит через одну лампу, а ты уже стоишь у борта. Я таких запоминаю.', 'Тех, кто приходит к полному залу, много. Тех, кто пришёл раньше всех, я знаю по именам.', 'Шайбу возьми. Золотая, блестит. Летит как обычная, так что работать всё равно придётся.', 'Место в первом составе твоё. Не за голы. За то, что был здесь с самого начала.'],
    en: ['Kiddo.', 'You showed up before the ice was even down. Empty stands, every other light out, and there you were at the boards. I remember kids like that.', 'Plenty of people turn up once the building is full. The ones who came early, I know by name.', 'Take the puck. It\'s gold. Shines nice. Flies the same as any other, so you still have to do the work.', 'Your spot on the first line is yours. Not for goals. For being here from the start.']
  };
  function giftSetBtn() {
    return '<button class="opt" type="button" data-act="gift"><b>' + (giftHas() ? gfL('ПЕРВЫЙ СОСТАВ: ПОДАРОК ОТКРЫТ. Шайба, звание, письмо Деда', 'FIRST LINE: GIFT UNLOCKED. Puck, title, a letter from Gramps') : gfL('КОД ПОДАРКА. Ввести код из письма', 'GIFT CODE. Enter the code from your email')) + '</b></button>';
  }
  function giftLockBtn() { return giftHas() ? '<button class="opt" type="button" data-act="giftletter" data-from="stars"><b>' + gfL('ПИСЬМО ДЕДА ▶', 'A LETTER FROM GRAMPS ▶') + '</b><span>' + gfL('Первому составу. Можно перечитать.', 'For the first line. Read it again any time.') + '</span></button>' : ''; }
  function giftScreen() {
    view = 'gift'; var back = '<button class="btn btn--ghost" type="button" data-act="settings">' + gfL('НАЗАД', 'BACK') + '</button>';
    if (!giftHas()) {
      screen(gfL('ПОДАРОК', 'GIFT'), '<span class="tag">' + gfL('ПОДАРОК', 'GIFT') + '</span><h1 class="h1">' + gfL('ПЕРВЫЙ СОСТАВ', 'FIRST LINE') + '</h1>' +
        '<p class="lead">' + gfL('Код пришёл письмом тем, кто записался до выхода игры. Введи его здесь.', 'The code came by email to everyone who signed up before launch. Enter it here.') + '</p>' +
        '<input class="inp gfinp" id="gfcode" data-inp="gift" maxlength="40" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="' + gfL('Код из письма', 'Code from the email') + '" aria-label="' + gfL('Код подарка', 'Gift code') + '" value="' + esc(pick.gift || '') + '">' +
        '<p class="note' + (GIFT_MSG ? ' gfmsg' : '') + '" id="gfmsg" role="status">' + (GIFT_MSG || gfL('Большие или маленькие буквы, с чёрточками или без: неважно.', 'Capitals or not, with dashes or without: it doesn\'t matter.')) + '</p>' +
        '<section class="panel"><h2 class="h2">' + gfL('ЧТО ВНУТРИ', 'WHAT\'S INSIDE') + '</h2><p>' + gfL('Звание «Первый состав» рядом с твоим именем. Золотая шайба: летит так же, блестит сильнее. Письмо от Деда.', 'The First Line title next to your name. A gold puck: flies the same, shines brighter. A letter from Gramps.') + '</p></section>' +
        '<p class="note">' + gfL('В коде нет твоей почты, и он никуда не отправляется: игра сверяет его прямо на телефоне.', 'The code doesn\'t contain your email and isn\'t sent anywhere. The game checks it right on your phone.') + '</p>',
        '<button class="btn" type="button" data-act="giftcode">' + gfL('ОТКРЫТЬ ПОДАРОК', 'OPEN THE GIFT') + '</button>' + back);
      GIFT_MSG = ''; return;
    }
    var gold = giftGold(), nk = String(nickNow()).toUpperCase();
    screen(gfL('ПОДАРОК', 'GIFT'), '<span class="tag">' + gfL('ПОДАРОК ОТКРЫТ', 'GIFT UNLOCKED') + '</span><h1 class="h1">' + gfL('ПЕРВЫЙ СОСТАВ', 'FIRST LINE') + '</h1>' +
      '<section class="panel panel--hot"><h2 class="h2">' + gfL('ЗВАНИЕ', 'TITLE') + '</h2><p class="gfres">№ ' + esc(S.num || '9') + ' · ' + esc(nk) + giftBadge() + '</p><p class="note">' + gfL('Плашка стоит рядом с твоим именем: в раздевалке, в итоге матча, в таблицах.', 'The tag sits next to your name: in the locker room, on the game result, in the tables.') + '</p></section>' +
      '<section class="panel"><h2 class="h2">' + gfL('ШАЙБА', 'PUCK') + '</h2><div class="gfpk"><img src="' + gfPuckPic(gold) + '" alt="' + gfL(gold ? 'Золотая шайба' : 'Обычная шайба', gold ? 'Gold puck' : 'Regular puck') + '" width="88" height="56"><p>' + gfL(gold ? 'Золотая. Летит так же, блестит сильнее.' : 'Обычная. Золотая лежит в шкафчике.', gold ? 'Gold. Flies the same, shines brighter.' : 'Regular. The gold one is in your locker.') + '</p></div>' +
      '<button class="opt" type="button" data-act="giftpuck" aria-pressed="' + gold + '"><b>' + gfL(gold ? 'ШАЙБА: ЗОЛОТАЯ. Нажми, чтобы взять обычную' : 'ШАЙБА: ОБЫЧНАЯ. Нажми, чтобы взять золотую', gold ? 'PUCK: GOLD. Tap to use the regular one' : 'PUCK: REGULAR. Tap to use the gold one') + '</b></button>' +
      '<p class="note">' + gfL('В матчах сезона, в «Матче дня» и во дворе. На игру не влияет.', 'In season games, the Daily Game and the backyard. It doesn\'t change how the game plays.') + '</p></section>' +
      '<button class="opt" type="button" data-act="giftletter" data-from="gift"><b>' + gfL('ПИСЬМО ДЕДА ▶', 'A LETTER FROM GRAMPS ▶') + '</b><span>' + gfL('Лично тебе. Можно перечитать.', 'For you. Read it again any time.') + '</span></button>',
      back);
  }
  var GIFT_FROM = 'gift';
  function giftLetter(from) {
    view = 'giftletter'; GIFT_FROM = from || 'gift'; var L = GIFT_LETTER[S.lang === 'en' ? 'en' : 'ru'], im = (window.__assets || {})['ch_grandfather_note.png'], first = !S.gift.seen;
    if (first) { S.gift.seen = 1; save(); log(0, 'gift_letter'); }
    screen(gfL('ПИСЬМО', 'LETTER'), '<span class="tag">' + gfL('ПИСЬМО ДЕДА · ПЕРВОМУ СОСТАВУ', 'A LETTER FROM GRAMPS · FIRST LINE') + '</span>' +
      '<article class="gflet" id="gflet"><p class="gflet__hi">' + L[0] + '</p>' + L.slice(1).map(function (t) { return '<p>' + t + '</p>'; }).join('') +
      '<p class="gflet__sign">' + (im ? '<img src="' + im + '" alt="" aria-hidden="true">' : '') + '<b>' + gfL('Дед', 'Gramps') + '</b></p></article>' +
      (first ? '<p class="note">' + gfL('Письмо лежит в шкафчике. Золотую шайбу можно сменить на обычную в настройках.', 'The letter stays in your locker. You can swap the gold puck for the regular one in Settings.') + '</p>' : ''),
      '<button class="btn" type="button" data-act="giftback">' + gfL('СПАСИБО, ДЕД', 'THANKS, GRAMPS') + '</button>');
  }
  function giftTry() {
    var el = document.getElementById('gfcode'), code = el ? el.value : pick.gift;
    if (!gfNorm(code)) { GIFT_MSG = gfL('Сначала введи код из письма.', 'Enter the code from your email first.'); return giftScreen(); }
    if (!gfOk(code)) { log(0, 'gift_no'); GIFT_MSG = gfL('Такой код не подошёл. Сверь буквы и цифры с письмом и попробуй ещё раз. Попыток сколько угодно.', 'That code didn\'t work. Check the letters and numbers against your email and try again. Take as many tries as you need.'); return giftScreen(); }
    S.gift = { on: 1, puck: 1, t: Date.now() }; pick.gift = null; GIFT_MSG = ''; save(); log(0, 'gift_on'); giftLetter('gift');
  }
  function giftAct(a, el) {
    if (a === 'gift') { GIFT_MSG = ''; if (giftHas() && !S.gift.seen) giftLetter('gift'); else giftScreen(); return true; }
    if (a === 'giftcode') { giftTry(); return true; }
    if (a === 'giftpuck') { if (giftHas()) { S.gift.puck = S.gift.puck === 0 ? 1 : 0; save(); log(0, 'gift_puck', { gold: S.gift.puck }); } giftScreen(); return true; }
    if (a === 'giftletter') { if (giftHas()) giftLetter(el && el.getAttribute('data-from')); else giftScreen(); return true; }
    if (a === 'giftback') { if (GIFT_FROM === 'stars' && typeof starsScreen === 'function') starsScreen(); else giftScreen(); return true; }
    return false;
  }
  // для проверок: матч бота на заданном зерне, каждый шаг рисуется; считает, сколько раз нарисована золотая шайба
  try { window.__giftSim = function (id, bot, gold, seed) {
    var mr = Math.random, s = (seed >>> 0) || 1, u0 = update, n = 0, err = '', r; GIFT_PN = 0;
    Math.random = function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    update = function (dt) { u0(dt); if (!G) return; var k = S.gift; S.gift = gold ? { on: 1, puck: 1, seen: 1 } : null; try { draw(); } catch (e) { if (!/textContent/.test(String(e && e.message))) err = err || String(e && e.message); /* табло в прогоне бота нет: лёд уже нарисован, падает только запись счёта в табло */ } n++; S.gift = k; };
    try { r = simRun(id, bot); } finally { update = u0; Math.random = mr; }
    return { you: r.you, riv: r.riv, shots: r.shots, narrow: r.narrow, tops: r.tops, hot: r.hot, stars: r.stars, goals: r.goals, hung: !!r.hung, draws: n, goldDraws: GIFT_PN, err: err, rnd: s };
  }; window.__giftHash = function (c) { return gfHash(gfNorm(c)); }; } catch (e) {}

