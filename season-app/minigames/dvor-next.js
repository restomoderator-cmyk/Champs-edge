  /* ---------- Живой двор. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Двор одной живой картинкой вместо меню. Места: гаражи (Двор на рекорд), каток у гаражей (3 на 3), пруд (слалом),
     подъезд со столом (аэрохоккей), окно с телевизором (квиз). Нажал на место: ушёл в игру. Свет по часам телефона.

     Вход один: dvorRun(opts) -> { stop(), set(patch), state() }. Всё нужное приходит в opts:
       mount    элемент, в который встаёт двор (обязателен). Двор занимает его ширину, стороны 320 на 480
       tod      'morning' | 'day' | 'evening' | 'night'. Пусто: по часам телефона (сверяется раз в полминуты)
       matches  сколько матчей сыграно
       calm     сколько из них с холодной головой
       lang     'ru' | 'en'
       base     приставка к ссылкам мест (по умолчанию ссылки относительные: slalom.html и так далее)
       onPlace  function (place, open): если не задана, открытое место открывает свою ссылку
       art      рисунки художника, см. ниже
     set({ tod, matches, calm, lang }) меняет состояние на ходу (в песочнице этим пользуются переключатели).

     СЛОИ (снизу вверх). Холст 320 на 480, как фоны художника.
       1. back   неподвижная картинка двора: небо, дом, гаражи, каток, пруд, фонари. Сейчас рисуется кодом (paintSky + paintWorld).
       2. lights свет поверх картинки: окна, фонари, круги света на снегу. Сейчас кодом (paintLights) по таблицам WINS и LAMPS.
       3. live   живое, всегда кодом: ребята, собака, дым, снег, мигание телевизора, облака и звёзды.
       4. front  то, что стоит перед ребятами (кусты внизу). Сейчас кодом (paintFront).
     Рисунок художника встаёт одной заменой:
       art: { back: { morning: img, day: img, evening: img, night: img }, front: img }
     Тогда слои 1 и 2 кодом не рисуются вовсе (свет художник рисует сам на вечерней и ночной картинке), облака и звёзды тоже.
     Если картинка одна (art.back: img), код сам затемнит её под время суток и зажжёт окна и фонари по таблицам.
     art.kids: { sht: img, ... } и art.dog: img заменяют фигурки (низ картинки встаёт на точку ног).
     Места, ребята, подписи и свет привязаны к координатам в таблицах PLACES, KIDS, WINS, LAMPS, TV, SMOKE ниже:
     сдвинул художник гаражи, поправь цифры в одной строке. */
  var DVW = 320, DVH = 480;
  var DVTODS = ['morning', 'day', 'evening', 'night'];
  function dvTod(h) { return h >= 6 && h < 10 ? 'morning' : h >= 10 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'evening' : 'night'; }

  /* Места. rect: куда жать [x, y, ш, в]. label: середина подписи [x, y верха]. need: что надо для открытия. kid: кто говорит про замок */
  var DVPLACES = [
    { id: 'rekord', href: 'rekord.html', rect: [2, 142, 124, 100], label: [58, 147], need: { calm: 3 }, kid: 'val', name: { ru: 'ДВОР НА РЕКОРД', en: 'FOR THE RECORD' } },
    { id: 'r3', href: '3na3.html', rect: [4, 256, 138, 106], label: [74, 338], need: { calm: 3 }, kid: 'val', name: { ru: '3 НА 3', en: '3 ON 3' } },
    { id: 'air', href: 'air2.html', rect: [134, 190, 94, 102], label: [189, 267], need: { matches: 1 }, kid: 'sht', name: { ru: 'АЭРОХОККЕЙ', en: 'AIR HOCKEY' } },
    { id: 'quiz', href: 'quiz.html', rect: [230, 182, 70, 76], label: [265, 229], need: { matches: 1 }, kid: 'knp', name: { ru: 'КВИЗ', en: 'QUIZ' } },
    { id: 'slalom', href: 'slalom.html', rect: [60, 372, 256, 102], label: [190, 446], need: { matches: 3 }, kid: 'bel', name: { ru: 'СЛАЛОМ', en: 'SLALOM' } }
  ];
  function dvNeedText(n, en) {
    if (n.calm) return en ? n.calm + ' GAMES WITH A COOL HEAD' : n.calm + ' МАТЧА С ХОЛОДНОЙ ГОЛОВОЙ';
    return en ? 'AFTER GAME ' + n.matches : 'ПОСЛЕ МАТЧА ' + n.matches;
  }
  function dvOpen(p, st) { return p.need.calm ? (st.calm || 0) >= p.need.calm : (st.matches || 0) >= (p.need.matches || 0); }

  /* Ребята. x, y: точка ног. Фразы: gen (любое время), по времени суток, lock (когда место рядом закрыто). Имена кроме Штанги временные */
  var DVKIDS = [
    { id: 'sht', place: 'air', x: 147, y: 263, big: 1, hat: 'none', hair: '#fee761', coat: '#2ce8f5', coat2: '#0099db', scarf: '#ffffff', pants: '#262b44', boots: '#181425', mit: '#e43b44', grin: 1,
      name: { ru: 'ШТАНГА', en: 'POSTY' },
      ru: { gen: ['Сыграем? Проигравший несёт сумку.', 'Стол тёплый. Шайба ждёт.', 'Я тут чемпион подъезда. Пока.'], morning: 'Рано встал? Уважаю.', day: 'До пяти. Без обид.', evening: 'Ещё партию, и по домам.', night: 'Тихо! Соседи спят. Играем шёпотом.', lock: 'Сначала матч. Потом стол.' },
      en: { gen: ['Wanna play? Loser carries the bag.', 'Table\'s warm. Puck\'s waiting.', 'I\'m the stairwell champ. For now.'], morning: 'Up early? Respect.', day: 'First to five. No hard feelings.', evening: 'One more game, then home.', night: 'Shh! Neighbors are asleep. We play in whispers.', lock: 'Game first. Table later.' } },
    { id: 'val', place: 'r3', x: 112, y: 318, hat: 'ush', hatc: '#5a6988', hat2: '#8b9bb4', hair: '#733e39', coat: '#3e8948', coat2: '#265c42', scarf: '#feae34', pants: '#3a4466', boots: '#8b9bb4', mit: '#733e39', stick: 1,
      name: { ru: 'ВАЛЕНОК', en: 'BOOTS' },
      ru: { gen: ['Валенки вместо штанг. Наши правила.', 'Трое на трое, до пяти.', 'Горячая голова тут мажет.'], morning: 'Лёд за ночь схватился. Звенит!', day: 'Соседний двор опять зовёт на матч.', evening: 'Под фонарём шайбу видно. Играем.', night: 'Последний бросок. Честно.', lock: 'Сюда берут с холодной головой. Три матча.' },
      en: { gen: ['Felt boots for goalposts. Our rules.', 'Three on three, first to five.', 'A hot head misses here.'], morning: 'Ice set overnight. It rings!', day: 'The next yard wants a game again.', evening: 'You can see the puck under the lamp. Let\'s play.', night: 'Last shot. Honest.', lock: 'You need a cool head here. Three games.' } },
    { id: 'bel', place: 'slalom', x: 34, y: 404, hat: 'pom', hatc: '#ffffff', hat2: '#c0cbdc', hair: '#f77622', coat: '#b55088', coat2: '#68386c', scarf: '#fee761', pants: '#262b44', boots: '#ffffff', mit: '#fee761', braids: 1, skates: 1,
      name: { ru: 'БЕЛКА', en: 'RED' },
      ru: { gen: ['Пруд держит. Я проверяла.', 'Объезжай полыньи. Ветки бери прыжком.', 'Мой рекорд тут не побит.'], morning: 'Утром лёд самый быстрый.', day: 'Рыбак опять на том же месте.', evening: 'Успеешь круг до темноты?', night: 'Ночью пруд светится. Смотри.', lock: 'Сыграй три матча. Пруд подождёт.' },
      en: { gen: ['The pond holds. I checked.', 'Go around the ice holes. Jump the branches.', 'Nobody\'s beaten my record here.'], morning: 'Morning ice is the fastest.', day: 'The fisherman\'s in the same spot again.', evening: 'Can you do a lap before dark?', night: 'The pond glows at night. Look.', lock: 'Play three games. The pond will wait.' } },
    { id: 'knp', place: 'quiz', x: 307, y: 265, small: 1, hat: 'pom', hatc: '#0099db', hat2: '#124e89', hair: '#3e2731', coat: '#feae34', coat2: '#f77622', scarf: '#e43b44', pants: '#3a4466', boots: '#733e39', mit: '#0099db',
      name: { ru: 'КНОПКА', en: 'PIP' },
      ru: { gen: ['Там хоккей показывают. Я всё знаю!', 'Спроси меня про счёт. Любой.', 'Кто быстрее ответит, ты или я?'], morning: 'Утренний повтор. Самое важное.', day: 'Перерыв. Сейчас будут вопросы.', evening: 'Вечерний матч! Не шуми.', night: 'Телевизор не спит. Я тоже.', lock: 'Сыграй первый матч. Потом вопросы.' },
      en: { gen: ['They\'re showing hockey in there. I know it all!', 'Ask me any score. Any.', 'Who answers faster, you or me?'], morning: 'Morning replay. The good stuff.', day: 'Intermission. Questions are coming.', evening: 'Evening game! Keep it down.', night: 'The TV never sleeps. Me neither.', lock: 'Play your first game. Then the questions.' } }
  ];
  var DVDOG = { ru: ['Гав!', 'Гав-гав!', 'Р-р-гав!'], en: ['Woof!', 'Woof woof!', 'Arf!'], name: { ru: 'СОБАКА', en: 'DOG' } };

  /* Свет. Окна дома: [x, y, ш, в, вид]. Вид: 0 квартира, 1 лестница (горит всегда, когда темно) */
  var DVWINS = (function () {
    var a = [], f, k, ys = [72, 114, 156], xs = [142, 216, 250, 284];
    for (f = 0; f < 3; f++) for (k = 0; k < 4; k++) a.push([xs[k], ys[f], k ? 22 : 20, 24, 0]);
    a.push([142, 198, 20, 24, 0]); a.push([182, 86, 12, 14, 1]); a.push([182, 128, 12, 14, 1]); a.push([182, 168, 12, 12, 1]);
    return a;
  })();
  var DVLAMPS = [{ x: 122, y: 190, px: 108, py: 266, rx: 46, ry: 13 }, { x: 250, y: 306, px: 246, py: 366, rx: 50, ry: 13 }];   /* лампа и круг света на снегу */
  var DVTV = { glass: [238, 192, 54, 32], screen: [271, 203, 15, 10] };
  var DVSMOKE = [117, 150];
  var DVLIT = { morning: 0.3, day: 0, evening: 0.78, night: 0.42 };                                                      /* доля горящих окон */
  var DVTINT = { morning: 'rgba(246,117,122,.13)', day: '', evening: 'rgba(104,56,108,.36)', night: 'rgba(16,20,58,.68)' };
  var DVTINTL = { morning: 'rgba(246,117,122,.08)', day: '', evening: 'rgba(104,56,108,.22)', night: 'rgba(16,20,58,.46)' };
  var DVSKY = { morning: ['#4a5a8c', '#7a7fae', '#b58fb5', '#e8a6a6', '#f7c79a', '#fee3a6'], day: ['#2f7fc4', '#4496d6', '#63ade3', '#8cc6ee', '#b9def6', '#e4f1fb'],
    evening: ['#262b44', '#3f3566', '#68386c', '#b55088', '#f6757a', '#feae34'], night: ['#0d0b1a', '#11122a', '#151936', '#1a2144', '#1f2a50', '#26335c'] };

  function dvRng(s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function dvCanvas() { var c = document.createElement('canvas'); c.width = DVW; c.height = DVH; return c; }
  /* Кисти: прямоугольник, круг и скруглённый прямоугольник по точкам */
  function dvPen(c) {
    function B(col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function D(col, cx, cy, rx, ry) { c.fillStyle = col; for (var dy = -ry; dy <= ry; dy++) { var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5)))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
    function R(col, x, y, w, h, r) { c.fillStyle = col; for (var i = 0; i < h; i++) { var d = i < r ? r - i : i >= h - r ? i - (h - r - 1) : 0, in_ = d ? Math.round(r - Math.sqrt(r * r - d * d)) : 0; c.fillRect(x + in_, y + i, w - in_ * 2, 1); } }
    return { B: B, D: D, R: R };
  }

  function dvSky(c, tod) {
    var p = dvPen(c), B = p.B, D = p.D, pal = DVSKY[tod], i, x, r = dvRng(7), bh = 27;
    for (i = 0; i < 6; i++) B(pal[i], 0, i * bh, DVW, bh + 1);
    for (i = 1; i < 6; i++) for (x = 0; x < DVW; x += 2) { B(pal[i], x + (i % 2), i * bh - 2, 1, 1); B(pal[i - 1], x + ((i + 1) % 2), i * bh + 1, 1, 1); }
    if (tod === 'night') {
      for (i = 0; i < 46; i++) { var sx = r() * DVW, sy = r() * 96; B(i % 5 ? '#8b9bb4' : '#c0cbdc', sx, sy, 1, 1); }
      D('#c0cbdc', 78, 28, 11, 11); D('#ffffff', 76, 26, 9, 9); D('#c0cbdc', 80, 30, 2, 2); D('#c0cbdc', 73, 23, 1, 1); B('#c0cbdc', 71, 30, 2, 1);
    } else if (tod === 'day') { D('#feae34', 66, 28, 12, 12); D('#fee761', 66, 28, 10, 10); D('#fffbe0', 64, 26, 5, 5); }
    else if (tod === 'morning') { D('#fee3a6', 58, 128, 20, 20); D('#feae34', 58, 128, 14, 14); D('#fee761', 58, 128, 11, 11); }
    else { D('#f77622', 44, 134, 19, 19); D('#e43b44', 44, 134, 15, 15); D('#f77622', 44, 132, 10, 10); }
  }

  function dvTree(p, x, base, h, seed, big) {
    var B = p.B, r = dvRng(seed), i, j, col = '#733e39', dk = '#3e2731', t = big ? 2 : 1;
    B(dk, x - t, base - Math.round(h * 0.6), t * 2 + 1, Math.round(h * 0.6)); B(col, x - t, base - Math.round(h * 0.6), t, Math.round(h * 0.6)); B(dk, x, base - h, 1, Math.round(h * 0.45));
    for (i = 0; i < (big ? 9 : 7); i++) {
      var y0 = base - Math.round(h * 0.28) - Math.round(i * h * (big ? 0.075 : 0.09)), d = i % 2 ? 1 : -1, L = 5 + Math.round(r() * h * 0.2) + (big ? 6 : 0);
      for (j = 0; j < L; j++) {
        var bx = x + d * (j + 1 + (big ? 1 : 0)), by = y0 - Math.round(j * 0.75);
        B(dk, bx, by, 1, j < 3 ? 2 : 1);
        if (j % 3 === 2 && r() < 0.7) B('#ffffff', bx - 1, by - 1, 3, 1);
        if (j === Math.round(L * 0.55)) { B(dk, bx, by - 3, 1, 3); B(dk, bx + d, by - 5, 1, 2); }
      }
    }
    B('#ffffff', x - t - 2, base - 2, t * 2 + 5, 2);
  }

  function dvWindow(p, w) {
    var B = p.B, x = w[0], y = w[1], ww = w[2], h = w[3];
    B('#f1f5fa', x, y, ww, h); B('#3a4466', x + 2, y + 2, ww - 4, h - 4);
    if (w[4]) { B('#5a6988', x + 3, y + 3, 2, 3); }
    else { B('#f1f5fa', x + Math.floor(ww / 2) - 1, y + 2, 2, h - 4); B('#f1f5fa', x + 2, y + 8, ww - 4, 1); B('#5a6988', x + 3, y + 3, 3, 1); B('#5a6988', x + 3, y + 4, 1, 2); B('#5a6988', x + ww - 7, y + 11, 3, 1); }
    B('#b9a388', x - 1, y + h + 2, ww + 2, 1); B('#ffffff', x - 1, y + h, ww + 2, 2); B('#ffffff', x + 2, y + h - 1, 5, 1);
  }

  /* Слой 1: мир в дневных красках на прозрачном холсте (небо отдельно, чтобы тень времени суток его не трогала) */
  function dvWorld(c) {
    var p = dvPen(c), B = p.B, D = p.D, R = p.R, r = dvRng(3), i, j, x, y;
    /* дальние дома */
    [[0, 100, 30], [26, 86, 28], [58, 108, 34], [96, 92, 34], [128, 110, 14]].forEach(function (b, k) {
      B('#8fa3c4', b[0], b[1], b[2], 170 - b[1]); B('#7b8fb3', b[0] + b[2] - 4, b[1], 4, 170 - b[1]); B('#e4f1fb', b[0], b[1] - 2, b[2], 2);
      for (y = b[1] + 5; y < 150; y += 7) for (x = b[0] + 3; x < b[0] + b[2] - 6; x += 5) B('#6f84a8', x, y, 2, 3);
      if (k === 1) { B('#7b8fb3', b[0] + 12, b[1] - 12, 1, 10); B('#7b8fb3', b[0] + 9, b[1] - 10, 7, 1); }
    });
    /* снег */
    B('#e9f1fa', 0, 156, DVW, DVH - 156); B('#f6faff', 0, 156, DVW, 3);
    for (i = 0; i < 150; i++) { x = r() * DVW; y = 160 + r() * 318; B(r() < 0.5 ? '#d5e2f1' : '#ffffff', x, y, 3 + r() * 7, 1); }
    for (i = 0; i < 26; i++) { x = 150 + i * 3.4 + Math.sin(i * 0.7) * 5; y = 292 + i * 3.2; B('#cddaeb', x, y, 5, 2); B('#cddaeb', x + 9, y + 1, 4, 2); }   /* тропинка от подъезда к пруду */
    for (i = 0; i < 14; i++) { B('#cddaeb', 142 - i * 0.2 + Math.sin(i) * 2, 250 + i * 1.2, 6, 2); }
    dvTree(p, 16, 172, 62, 11); dvTree(p, 100, 172, 50, 23);

    /* дом */
    var bx = 136, bw = 184, top = 64;
    B('#d8c3a5', bx, top, bw, 176); B('#b9a388', bx, top, 3, 176);
    for (y = 108; y < 200; y += 42) B('#c4ae90', bx, y, bw, 1);
    for (x = bx + 38; x < DVW; x += 36) B('#cdb799', x, top, 1, 164);
    for (i = 0; i < 40; i++) B('#cdb799', bx + 4 + r() * (bw - 8), top + 4 + r() * 156, 2 + r() * 3, 1);
    B('#3a4466', bx - 2, top - 5, bw + 2, 6); B('#ffffff', bx - 2, top - 8, bw + 2, 3); B('#ffffff', bx + 10, top - 10, 30, 2); B('#ffffff', bx + 84, top - 10, 44, 2); B('#ffffff', bx + 150, top - 9, 26, 1);
    B('#5a6988', 280, 46, 14, 11); B('#3a4466', 280, 46, 14, 2); B('#ffffff', 279, 43, 16, 3);
    B('#3a4466', 205, 38, 1, 19); B('#3a4466', 200, 41, 11, 1); B('#3a4466', 202, 45, 7, 1);
    B('#7f8aa3', bx, 228, bw, 12); B('#6b7691', bx, 228, bw, 1); B('#ffffff', bx, 238, bw, 3);
    DVWINS.forEach(function (w) { dvWindow(p, w); });
    B('#f6757a', 252, 176, 3, 2); B('#3e8948', 252, 178, 3, 2); B('#b86f50', 251, 180, 5, 1);                                   /* цветок на окне */
    /* окно с телевизором */
    var g = DVTV.glass, s = DVTV.screen;
    B('#f1f5fa', g[0] - 2, g[1] - 2, g[2] + 4, g[3] + 4); B('#3a4466', g[0], g[1], g[2], g[3]); B('#4a5878', g[0], g[1] + 20, g[2], g[3] - 20);
    B('#b55088', g[0], g[1], 5, g[3]); B('#b55088', g[0] + g[2] - 4, g[1], 4, g[3]); B('#68386c', g[0] + 4, g[1], 1, g[3]); B('#b55088', g[0], g[1], g[2], 3);
    B('#733e39', s[0] - 5, s[1] + 13, 25, 6); B('#3e2731', s[0] - 5, s[1] + 13, 25, 1);                                           /* тумба */
    B('#181425', s[0] - 2, s[1] - 2, s[2] + 4, s[3] + 5); B('#262b44', s[0], s[1], s[2], s[3]); B('#181425', s[0] + 4, s[1] - 6, 1, 4); B('#181425', s[0] + 10, s[1] - 7, 1, 5);
    B('#3e2731', 245, 209, 17, 15); B('#733e39', 245, 209, 17, 3); D('#181425', 253, 206, 4, 4);                                  /* кресло и затылок */
    B('#f1f5fa', 265, g[1], 1, g[3]);
    B('#b9a388', g[0] - 3, g[1] + g[3] + 4, g[2] + 6, 1); B('#ffffff', g[0] - 3, g[1] + g[3] + 2, g[2] + 6, 2); B('#ffffff', g[0] + 4, g[1] + g[3] + 1, 12, 1);
    /* подъезд */
    B('#3e2731', 166, 196, 46, 44); B('#2a1c24', 166, 196, 46, 8); B('#733e39', 166, 196, 9, 44); B('#5c2f2c', 174, 196, 1, 44); B('#fee761', 171, 218, 2, 3);
    for (i = 0; i < 4; i++) B('#5c3a3a', 178 + i * 2, 232 - i * 5, 34 - i * 2, 1);                                                /* ступени внутри */
    B('#262b44', 190, 208, 12, 9); B('#8b9bb4', 191, 209, 10, 7); B('#262b44', 193, 211, 6, 1); B('#262b44', 193, 213, 4, 1);       /* объявление */
    B('#5a6988', 160, 190, 58, 5); B('#3a4466', 160, 194, 58, 1); B('#ffffff', 159, 186, 60, 4); B('#ffffff', 164, 184, 22, 2); B('#ffffff', 194, 185, 16, 1);
    B('#3a4466', 161, 195, 2, 45); B('#3a4466', 215, 195, 2, 45); B('#c0cbdc', 187, 196, 5, 3);
    B('#c0cbdc', 158, 240, 62, 3); B('#8b9bb4', 158, 243, 62, 1);
    /* стол аэрохоккея */
    B('#262b44', 163, 256, 3, 8); B('#262b44', 212, 256, 3, 8); B('#124e89', 160, 251, 58, 7); B('#0099db', 160, 251, 58, 1);
    B('#0099db', 159, 238, 60, 14); B('#f1f5fa', 161, 240, 56, 10); B('#e43b44', 189, 240, 1, 10); B('#8cc6ee', 186, 243, 7, 1); B('#8cc6ee', 186, 247, 7, 1); B('#8cc6ee', 185, 244, 1, 3); B('#8cc6ee', 193, 244, 1, 3);
    B('#181425', 159, 243, 2, 5); B('#181425', 217, 243, 2, 5); D('#e43b44', 171, 245, 3, 2); B('#a22633', 170, 244, 2, 1); D('#0099db', 207, 245, 3, 2); B('#124e89', 206, 244, 2, 1); B('#181425', 196, 246, 2, 2);
    B('rgba(58,68,102,.25)', 160, 264, 58, 2);

    /* гаражи */
    var G = [['#733e39', '#a22633', '#7a1c28'], ['#265c42', '#3e8948', '#2f6e3a'], ['#3a4466', '#5a6988', '#4a5878']];
    for (i = 0; i < 3; i++) {
      x = 4 + i * 40; B(G[i][0], x, 172, 38, 66); B(G[i][1], x + 4, 186, 30, 52); for (j = 0; j < 5; j++) B(G[i][2], x + 4 + j * 6 + 5, 186, 1, 52);
      B(G[i][2], x + 4, 186, 30, 1); B('#181425', x + 18, 186, 2, 52); B('#fee761', x + 21, 212, 2, 3); B('#181425', x + 5, 192, 3, 1); B('#181425', x + 5, 228, 3, 1);
      B('#262b44', x - 1, 168, 40, 4); B('#ffffff', x - 1, 163, 40, 5); B('#ffffff', x + 3, 161, 13, 2); B('#ffffff', x + 20, 160, 11, 3); B('#c0cbdc', x - 1, 167, 40, 1);
    }
    B('#5a6988', 115, 150, 4, 14); B('#3a4466', 114, 150, 6, 2); B('#c0cbdc', 122, 176, 3, 2);
    D('#ffffff', 23, 210, 9, 9); D('#e43b44', 23, 210, 7, 7); D('#ffffff', 23, 210, 4, 4); D('#e43b44', 23, 210, 1, 1);                 /* мишень на воротах */
    B('#ffffff', 2, 236, 124, 4); D('#ffffff', 6, 238, 7, 4); D('#ffffff', 44, 239, 5, 3); D('#ffffff', 122, 238, 6, 4);
    B('#733e39', 54, 239, 8, 7); B('#3e2731', 54, 239, 8, 1); B('#733e39', 92, 239, 8, 7); B('#3e2731', 92, 239, 8, 1); B('#b86f50', 50, 236, 54, 3); B('#e4a672', 50, 236, 54, 1);   /* доска с банками */
    [[57, '#c0cbdc', '#e43b44'], [71, '#fee761', '#f77622'], [85, '#c0cbdc', '#0099db'], [95, '#8b9bb4', '#3e8948']].forEach(function (q) { B(q[1], q[0], 229, 5, 7); B(q[2], q[0], 231, 5, 2); B('#ffffff', q[0], 229, 5, 1); });
    D('#ffffff', 66, 233, 3, 3); D('#c0cbdc', 67, 234, 1, 1);                                                                       /* снежок */

    /* каток */
    R('#ffffff', 5, 259, 138, 92, 12); R('#d5e2f1', 6, 262, 136, 88, 11);
    R('#733e39', 10, 264, 128, 82, 9); R('#b86f50', 10, 264, 128, 78, 9); R('#fee761', 11, 269, 126, 70, 8); R('#b9def6', 12, 270, 124, 68, 7); R('#cfe9fa', 14, 272, 120, 62, 6);
    B('#e43b44', 73, 271, 1, 66); for (i = 0; i < 12; i++) { var a = i / 12 * 6.283; B('#63ade3', 73 + Math.round(Math.cos(a) * 11), 304 + Math.round(Math.sin(a) * 8), 2, 1); }
    for (i = 0; i < 26; i++) B(i % 3 ? '#ffffff' : '#a9d6f2', 18 + r() * 106, 275 + r() * 56, 4 + r() * 9, 1);
    [[21, 291], [21, 313], [122, 291], [122, 313]].forEach(function (q) { B('rgba(58,68,102,.25)', q[0] - 1, q[1] + 8, 9, 2); B('#8b9bb4', q[0], q[1], 5, 7); B('#5a6988', q[0], q[1] + 5, 7, 3); B('#5a6988', q[0], q[1], 5, 1); });   /* валенки */
    B('#181425', 60, 311, 3, 2); for (i = 0; i < 14; i++) B('#b86f50', 44 + i, 268 - i, 1, 2); B('#262b44', 39, 268, 6, 2);
    D('#ffffff', 10, 346, 8, 4); D('#ffffff', 138, 346, 7, 4); D('#ffffff', 138, 264, 6, 3);

    /* середина двора: снеговик, скамейка, фонари, дерево */
    D('rgba(58,68,102,.22)', 174, 343, 11, 2); D('#ffffff', 172, 334, 9, 8); D('#d5e2f1', 176, 337, 4, 4); D('#ffffff', 172, 321, 7, 6); D('#d5e2f1', 175, 323, 3, 3); D('#ffffff', 172, 311, 5, 4);
    B('#e43b44', 168, 303, 9, 4); B('#a22633', 167, 307, 11, 1); B('#181425', 170, 310, 1, 1); B('#181425', 174, 310, 1, 1); B('#f77622', 172, 312, 4, 1); B('#181425', 172, 320, 1, 1); B('#181425', 172, 324, 1, 1);
    for (i = 0; i < 7; i++) { B('#733e39', 164 - i, 320 - i, 1, 1); B('#733e39', 180 + i, 320 - i, 1, 1); }
    B('rgba(58,68,102,.22)', 200, 336, 42, 2); B('#3a4466', 203, 318, 2, 18); B('#3a4466', 237, 318, 2, 18); B('#b86f50', 200, 316, 42, 3); B('#b86f50', 200, 321, 42, 2); B('#b86f50', 199, 327, 44, 3); B('#733e39', 199, 330, 44, 1);
    B('#ffffff', 199, 325, 26, 2); B('#ffffff', 203, 324, 12, 1); B('#ffffff', 200, 314, 20, 2);
    B('#3a4466', 129, 190, 2, 62); B('#262b44', 127, 251, 6, 3); B('#3a4466', 120, 188, 11, 2); B('#262b44', 117, 186, 10, 3); B('#c0cbdc', 119, 189, 6, 2); B('#ffffff', 117, 185, 10, 1);
    B('#3a4466', 261, 306, 2, 58); B('#262b44', 259, 363, 6, 3); B('#3a4466', 250, 304, 13, 2); B('#262b44', 245, 302, 10, 3); B('#c0cbdc', 247, 305, 6, 2); B('#ffffff', 245, 301, 10, 1);
    D('rgba(58,68,102,.2)', 298, 353, 12, 2); dvTree(p, 296, 352, 84, 41, 1);

    /* пруд */
    D('#ffffff', 190, 426, 130, 50); D('#d5e2f1', 190, 428, 127, 47); D('#63ade3', 190, 426, 124, 44); D('#8cc6ee', 190, 427, 123, 42); D('#a9d6f2', 184, 422, 104, 32);
    for (i = 0; i < 34; i++) { x = 86 + r() * 200; y = 392 + r() * 66; B(i % 4 ? '#cfe9fa' : '#ffffff', x, y, 5 + r() * 12, 1); }
    for (i = 0; i < 9; i++) B('#63ade3', 118 + i * 2, 452 - (i % 3), 2, 1);
    D('#8b9bb4', 272, 446, 9, 4); D('#124e89', 272, 446, 7, 3); B('#0099db', 268, 445, 5, 1);                                         /* полынья */
    for (i = 0; i < 30; i++) { a = i / 29; x = 96 + a * 196; y = 420 + Math.sin(a * 9.4) * 14; B('#ffffff', x, y, 3, 1); }           /* след слалома */
    [[122, 404, '#e43b44'], [160, 436, '#0099db'], [196, 404, '#e43b44'], [232, 436, '#0099db'], [262, 408, '#e43b44']].forEach(function (q) { B('rgba(58,68,102,.3)', q[0], q[1] + 9, 5, 1); B('#262b44', q[0], q[1], 1, 10); B(q[2], q[0] + 1, q[1], 5, 3); B(q[2], q[0] + 1, q[1] + 3, 3, 1); });
    for (i = 0; i < 6; i++) { x = 296 + i * 4; y = 396 + (i % 3) * 3; B('#b86f50', x, y, 1, 14); B('#733e39', x - 1, y - 4, 3, 5); }   /* камыш */
    D('#ffffff', 304, 412, 12, 4); D('#ffffff', 62, 446, 10, 4);
  }

  /* Слой 2: свет. Рисуется поверх уже затемнённого мира */
  function dvLights(c, tod) {
    var p = dvPen(c), B = p.B, D = p.D, r = dvRng(19), lit = DVLIT[tod], dark = tod === 'evening' || tod === 'night', i, x, y;
    if (dark) [[0, 100, 30], [26, 86, 28], [58, 108, 34], [96, 92, 34]].forEach(function (b) { for (y = b[1] + 5; y < 150; y += 7) for (x = b[0] + 3; x < b[0] + b[2] - 6; x += 5) if (r() < (tod === 'night' ? 0.3 : 0.5)) B(r() < 0.8 ? '#feae34' : '#fee761', x, y, 2, 3); });
    DVWINS.forEach(function (w, k) {
      var on = w[4] ? dark : r() < lit, x0 = w[0], y0 = w[1], ww = w[2], h = w[3], kind = Math.floor(r() * 4);
      if (!on) return;
      if (w[4]) { B('#feae34', x0 + 2, y0 + 2, ww - 4, h - 4); B('#f77622', x0 + 2, y0 + h - 5, ww - 4, 3); return; }
      B(kind === 3 ? '#8cc6ee' : '#fee761', x0 + 2, y0 + 2, ww - 4, h - 4);
      if (kind === 0) { B('#feae34', x0 + 2, y0 + 2, 4, h - 4); B('#feae34', x0 + ww - 6, y0 + 2, 4, h - 4); }
      if (kind === 1) B('#feae34', x0 + 2, y0 + 2, ww - 4, 6);
      if (kind === 2) { B('#f77622', x0 + 2, y0 + h - 8, ww - 4, 6); B('#fffbe0', x0 + 5, y0 + 5, 4, 4); }
      if (k === 5) { B('#181425', x0 + 12, y0 + h - 8, 6, 6); B('#181425', x0 + 12, y0 + h - 10, 2, 2); B('#181425', x0 + 16, y0 + h - 10, 2, 2); B('#181425', x0 + 18, y0 + h - 5, 2, 1); }   /* кот на окне */
      B('#3e2731', x0 + Math.floor(ww / 2) - 1, y0 + 2, 2, h - 4); B('#3e2731', x0 + 2, y0 + 8, ww - 4, 1);
    });
    if (!dark) return;
    /* подъезд */
    B('rgba(254,174,52,.5)', 175, 196, 37, 44); B('rgba(254,231,97,.35)', 178, 199, 30, 22); B('#fee761', 187, 196, 5, 3); D('rgba(254,231,97,.2)', 189, 200, 12, 8);
    D('rgba(254,231,97,.16)', 189, 250, 38, 12); D('rgba(254,231,97,.14)', 189, 248, 24, 7);
    DVLAMPS.forEach(function (l) {
      D('rgba(254,231,97,.07)', l.x, l.y + 4, 30, 30); D('rgba(254,231,97,.09)', l.x, l.y + 3, 19, 19); D('rgba(254,231,97,.16)', l.x, l.y + 2, 9, 9);
      B('#fee761', l.x - 3, l.y - 1, 6, 2); B('#fffbe0', l.x - 2, l.y - 1, 4, 1);
      D('rgba(254,231,97,.13)', l.px, l.py, l.rx, l.ry); D('rgba(254,231,97,.13)', l.px, l.py, Math.round(l.rx * 0.62), Math.round(l.ry * 0.62)); D('rgba(255,251,224,.12)', l.px, l.py, Math.round(l.rx * 0.3), Math.round(l.ry * 0.34));
    });
    B('#fee761', 122, 176, 3, 2); D('rgba(254,231,97,.14)', 123, 178, 7, 6);
    if (tod === 'night') { for (i = 0; i < 16; i++) B('rgba(192,203,220,.5)', 110 + r() * 150, 398 + r() * 50, 6 + r() * 10, 1); D('rgba(192,203,220,.12)', 150, 418, 40, 10); }
  }

  /* Слой 4: то, что ближе ребят */
  function dvFront(c) {
    var p = dvPen(c), B = p.B, D = p.D, i;
    D('#ffffff', 2, 474, 26, 10); D('#d5e2f1', 6, 478, 18, 5);
    for (i = 0; i < 5; i++) { B('#3e2731', 6 + i * 5, 452 + (i % 2) * 4, 1, 20); B('#3e2731', 7 + i * 5, 458 + (i % 2) * 3, 3, 1); B('#ffffff', 5 + i * 5, 451 + (i % 2) * 4, 3, 1); }
    D('#ffffff', 318, 476, 16, 7);
  }

  function dvKid(p, k, t, say) {
    var B = p.B, D = p.D, s = k.big ? 1 : 0, sm = k.small ? 1 : 0, bw = 12 + s * 2 - sm * 2, x0 = Math.round(k.x - bw / 2), y = k.y;
    var legs = 5 + s - sm * 2, coatH = 12 + s * 2 - sm * 2, hw = 10 + s - sm, hh = 9 + s - sm, bob = Math.sin(t * 2.1 + k.ph) > 0.55 ? 1 : 0, blink = ((t + k.ph * 3) % 3.4) < 0.13;
    var coatTop = y - 4 - legs - coatH, headTop = coatTop - hh + 1 - bob, hx = Math.round(k.x - hw / 2), ey = headTop + 4 + s;
    D('rgba(58,68,102,.3)', k.x, y, bw / 2 + 3, 2);
    if (k.stick) { B('#b86f50', x0 - 4, coatTop + 5, 1, y - coatTop - 6); B('#262b44', x0 - 9, y - 2, 6, 2); }
    B(k.boots, x0 + 1, y - 4, 4 + s, 4); B(k.boots, x0 + bw - 5 - s, y - 4, 4 + s, 4);
    if (k.skates) { B('#8b9bb4', x0, y, 6, 1); B('#8b9bb4', x0 + bw - 6, y, 6, 1); }
    B(k.pants, x0 + 2, y - 4 - legs, 3 + s, legs); B(k.pants, x0 + bw - 5 - s, y - 4 - legs, 3 + s, legs);
    B(k.coat2, x0 - 2, coatTop + 1, 3, coatH - 4); B(k.mit, x0 - 2, coatTop + coatH - 3, 3, 3);
    if (say) { var wv = Math.floor(t * 6) % 2; B(k.coat2, x0 + bw - 1 + wv, coatTop - 5, 3, 8); B(k.mit, x0 + bw - 1 + wv, coatTop - 8, 3, 3); }
    else { B(k.coat2, x0 + bw - 1, coatTop + 1, 3, coatH - 4); B(k.mit, x0 + bw - 1, coatTop + coatH - 3, 3, 3); }
    B(k.coat, x0, coatTop, bw, coatH); B(k.coat2, x0, coatTop + coatH - 2, bw, 2); B(k.coat2, Math.round(k.x), coatTop + 2, 1, coatH - 4);
    B(k.scarf, x0 + 1, coatTop - 1, bw - 2, 3); B(k.scarf, x0 + 2, coatTop + 2, 3, 4);
    if (k.braids) { B(k.hair, hx - 2, headTop + 4, 2, 9); B(k.hair, hx + hw, headTop + 4, 2, 9); B('#fee761', hx - 2, headTop + 11, 2, 1); B('#fee761', hx + hw, headTop + 11, 2, 1); }
    B('#e8b796', hx, headTop, hw, hh); B('#e4a672', hx, headTop + hh - 1, hw, 1);
    B('#181425', hx + 2, ey, 2, blink ? 1 : 2); B('#181425', hx + hw - 4, ey, 2, blink ? 1 : 2);
    B('#f6757a', hx + 1, ey + 2, 1, 1); B('#f6757a', hx + hw - 2, ey + 2, 1, 1);
    if (say) B('#a22633', Math.round(k.x) - 1, ey + 3, 3, 1 + Math.floor(t * 7) % 2);
    else if (k.grin) { B('#ffffff', Math.round(k.x) - 3, ey + 3, 6, 2); B('#a22633', Math.round(k.x) - 3, ey + 5, 6, 1); }
    else B('#733e39', Math.round(k.x) - 2, ey + 3, 4, 1);
    if (k.hat === 'none') { B(k.hair, hx - 1, headTop - 3, hw + 2, 5); B(k.hair, hx - 1, headTop + 2, 2, 3); B(k.hair, hx + hw - 1, headTop + 2, 2, 3); B(k.hair, hx + 1, headTop - 5, 3, 2); B(k.hair, hx + 5, headTop - 6, 3, 3); B(k.hair, hx + 9, headTop - 4, 2, 1); B('#feae34', hx - 1, headTop + 1, hw + 2, 1); }
    else if (k.hat === 'ush') { B(k.hatc, hx - 1, headTop - 3, hw + 2, 5); B(k.hat2, hx + 1, headTop - 1, hw - 2, 2); B(k.hatc, hx - 2, headTop + 1, 2, 7); B(k.hatc, hx + hw, headTop + 1, 2, 7); B(k.hair, hx, headTop + 2, hw, 1); }
    else { B(k.hair, hx, headTop + 2, hw, 1); B(k.hatc, hx - 1, headTop - 3, hw + 2, 4); B(k.hat2, hx - 1, headTop + 1, hw + 2, 2); B(k.hat2, Math.round(k.x) - 2, headTop - 6, 4, 3); B(k.hatc, Math.round(k.x) - 1, headTop - 6, 2, 1); }
  }

  function dvDog(c, p, d, t) {
    var B = p.B, D = p.D, x = Math.round(d.x), y = Math.round(d.y - d.jump), col = '#b86f50', dk = '#733e39', wag = Math.floor(t * (d.run ? 10 : 6)) % 2, f = Math.floor(t * 9) % 2;
    D('rgba(58,68,102,.3)', x, Math.round(d.y), 9, 2);
    c.save(); c.translate(x, 0); c.scale(d.dir, 1);
    if (d.run || d.jump > 0) {
      B(col, -8, y - 10, 14, 5); B(dk, -5, y - 10, 5, 2); B('#ffffff', 3, y - 7, 3, 2);
      B(col, -7 + (f ? 1 : -1), y - 5, 2, 5); B(col, 3 + (f ? -1 : 1), y - 5, 2, 5); B(dk, -4 + (f ? -1 : 1), y - 5, 2, 4); B(dk, 1 + (f ? 1 : -1), y - 5, 2, 4);
      B(col, -10, y - 13 - wag, 2, 5); B(col, 4, y - 14, 7, 6); B('#e8b796', 9, y - 11, 4, 3); B('#181425', 12, y - 11, 1, 1); B('#181425', 8, y - 12, 1, 1); B(dk, 4, y - 16, 2, 4); B('#e43b44', 4, y - 9, 2, 2);
    } else {
      B(col, -6, y - 9, 9, 9); B(dk, -6, y - 9, 4, 3); B('#ffffff', 1, y - 7, 3, 5); B(col, -8 - wag, y - 3, 3, 2); B(col, 1, y - 3, 2, 3); B(dk, -5, y - 2, 4, 2);
      B(col, -1, y - 16, 7, 7); B('#e8b796', 4, y - 13, 4, 3); B('#181425', 7, y - 13, 1, 1); B('#181425', 3, y - 14, 1, 1); B(dk, -1, y - 18, 2, 4); B('#e43b44', -1, y - 10, 5, 1);
      if (wag && !d.wait) B('#f6757a', 5, y - 10, 2, 2);
    }
    c.restore();
  }

  var DVCSS = '.dv{position:relative;width:100%;aspect-ratio:320/480;overflow:hidden;background:#181425;touch-action:manipulation;-webkit-user-select:none;user-select:none;--u:1px}' +
    '.dv canvas{position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;display:block}' +
    '.dv button{position:absolute;margin:0;padding:0;border:0;background:none;cursor:pointer;color:inherit;font:inherit;-webkit-tap-highlight-color:transparent}' +
    '.dv button:focus-visible{outline:calc(var(--u)*1) dashed #fee761;outline-offset:calc(var(--u)*-2)}' +
    '.dv-pl:active .dv-lb{transform:translateX(-50%) translateY(calc(var(--u)*1))}' +
    '.dv-lb{position:absolute;transform:translateX(-50%);white-space:nowrap;text-align:center;pointer-events:none;font:calc(var(--u)*6.5)/1 "Press Start 2P","Courier New",monospace;padding:calc(var(--u)*3) calc(var(--u)*5) calc(var(--u)*2.5);background:#fee761;color:#181425;box-shadow:0 calc(var(--u)*2) 0 #feae34,0 0 0 calc(var(--u)*1) #181425}' +
    '.dv-pl.dv-off .dv-lb{background:#181425;color:#8b9bb4;box-shadow:0 0 0 calc(var(--u)*1) #5a6988}' +
    '.dv-lb small{display:block;margin-top:calc(var(--u)*2.5);font:calc(var(--u)*11.5)/1 "Handjet","Arial Narrow",sans-serif;letter-spacing:.04em;color:#c0cbdc}' +
    '.dv-lk{display:inline-block;position:relative;width:.75em;height:.6em;margin-right:.55em;background:currentColor;vertical-align:baseline}' +
    '.dv-lk:before{content:"";position:absolute;left:.12em;right:.12em;bottom:100%;height:.36em;border:.13em solid currentColor;border-bottom:0}' +
    '.dv-say{position:absolute;z-index:6;pointer-events:none;max-width:calc(var(--u)*150);padding:calc(var(--u)*4) calc(var(--u)*6) calc(var(--u)*4);background:#ffffff;color:#181425;font:calc(var(--u)*13.5)/0.95 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;box-shadow:0 0 0 calc(var(--u)*1) #181425,0 calc(var(--u)*2) 0 calc(var(--u)*1) rgba(24,20,37,.35);transform:translateY(-100%)}' +
    '.dv-say b{display:block;margin-bottom:calc(var(--u)*2);font:calc(var(--u)*5.5)/1 "Press Start 2P","Courier New",monospace;color:#e43b44}' +
    '.dv-say i{position:absolute;top:100%;width:calc(var(--u)*5);height:calc(var(--u)*3);margin-left:calc(var(--u)*-2.5);background:#ffffff;box-shadow:calc(var(--u)*-1) 0 0 #181425,calc(var(--u)*1) 0 0 #181425,0 calc(var(--u)*1) 0 #181425}' +
    '.dv-kid,.dv-dog{z-index:4}.dv-pl{z-index:2}';

  function dvorRun(o) {
    var st = { tod: o.tod || '', matches: o.matches || 0, calm: o.calm || 0, lang: o.lang === 'en' ? 'en' : 'ru' }, art = o.art || {}, dead = false, raf = 0, t0 = performance.now(), last = t0, t = 0;
    if (!document.getElementById('dv-css')) { var sty = document.createElement('style'); sty.id = 'dv-css'; sty.textContent = DVCSS; document.head.appendChild(sty); }
    var root = document.createElement('div'); root.className = 'dv';
    var cv = dvCanvas(), c = cv.getContext('2d'), pen = dvPen(c), back = dvCanvas(), front = dvCanvas(), live = dvCanvas(), lc = live.getContext('2d'), lpen = dvPen(lc), backTod = '';
    root.appendChild(cv); o.mount.appendChild(root);
    function fit() { root.style.setProperty('--u', (root.clientWidth / DVW) + 'px'); }
    var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null; if (ro) ro.observe(root); window.addEventListener('resize', fit); fit();
    function pct(r) { return 'left:' + (r[0] / DVW * 100) + '%;top:' + (r[1] / DVH * 100) + '%;width:' + (r[2] / DVW * 100) + '%;height:' + (r[3] / DVH * 100) + '%'; }
    function curTod() { return st.tod || dvTod(new Date().getHours()); }
    function isOpen(id) { for (var i = 0; i < DVPLACES.length; i++) if (DVPLACES[i].id === id) return dvOpen(DVPLACES[i], st); return true; }

    /* кнопки мест, ребят и собаки */
    var kids = DVKIDS.map(function (k, i) { var q = {}; for (var a in k) q[a] = k[a]; q.ph = i * 1.7; q.say = 0; q.n = -1; return q; });
    var dog = { x: -30, y: 365, dir: 1, run: true, wait: 0, jump: 0, vy: 0, leg: 0, say: 0 }, DOGWAY = [[232, 2.6], [350, 3], [58, 2.2], [150, 1.4], [-30, 4]];
    var plB = DVPLACES.map(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dv-pl'; b.setAttribute('data-place', p.id); b.style.cssText = pct(p.rect);
      b.innerHTML = '<span class="dv-lb" style="left:calc(var(--u)*' + (p.label[0] - p.rect[0]) + ');top:calc(var(--u)*' + (p.label[1] - p.rect[1]) + ')"></span>';
      b.addEventListener('click', function () { var open = dvOpen(p, st); if (!open) sayKid(p.kid, 'lock'); if (o.onPlace) o.onPlace(p, open); else if (open) location.href = (o.base || '') + p.href; });
      root.appendChild(b); return b;
    });
    var kidB = kids.map(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dv-kid'; b.setAttribute('data-kid', k.id); b.style.cssText = pct([Math.max(0, Math.min(DVW - 40, k.x - 20)), k.y - 48, 40, 50]);
      b.addEventListener('click', function () { sayKid(k.id); }); root.appendChild(b); return b;
    });
    var dogB = document.createElement('button'); dogB.type = 'button'; dogB.className = 'dv-dog'; dogB.setAttribute('data-dog', '1'); dogB.style.cssText = 'width:' + (44 / DVW * 100) + '%;height:' + (40 / DVH * 100) + '%';
    dogB.addEventListener('click', function () { if (dog.jump <= 0) { dog.vy = 62; dog.jump = 0.01; } dog.n = ((dog.n || 0) + 1) % 3; bubble(DVDOG.name[st.lang], DVDOG[st.lang][dog.n], dog.x, dog.y - 22); dog.say = t + 1.4; });
    root.appendChild(dogB);
    var sayEl = document.createElement('div'); sayEl.className = 'dv-say'; sayEl.hidden = true; root.appendChild(sayEl); var sayT = 0, sayWho = '';

    function labels() {
      var en = st.lang === 'en';
      DVPLACES.forEach(function (p, i) {
        var open = dvOpen(p, st), b = plB[i]; b.classList.toggle('dv-off', !open);
        b.firstChild.innerHTML = open ? p.name[st.lang] : '<span class="dv-lk"></span>' + p.name[st.lang] + '<small>' + dvNeedText(p.need, en) + '</small>';
        b.setAttribute('aria-label', p.name[st.lang] + (open ? '' : ': ' + dvNeedText(p.need, en).toLowerCase()));
      });
      kids.forEach(function (k, i) { kidB[i].setAttribute('aria-label', k.name[st.lang]); }); dogB.setAttribute('aria-label', DVDOG.name[st.lang]);
    }
    function bubble(name, text, x, y) {
      sayEl.innerHTML = '<b></b><span></span><i></i>'; sayEl.firstChild.textContent = name; sayEl.childNodes[1].textContent = text; sayEl.hidden = false;
      var u = root.clientWidth / DVW, w = sayEl.offsetWidth / u, left = Math.max(4, Math.min(DVW - 4 - w, x - w / 2));
      sayEl.style.left = (left * u) + 'px'; sayEl.style.top = (y * u) + 'px'; sayEl.lastChild.style.left = ((Math.max(left + 6, Math.min(left + w - 6, x)) - left) * u) + 'px'; sayT = t + 3.2;
    }
    function sayKid(id, kind) {
      var k = kids.filter(function (q) { return q.id === id; })[0]; if (!k) return;
      var T = k[st.lang], text;
      if (kind === 'lock' || (!kind && !isOpen(k.place) && k.n % 2 === 0)) text = T.lock;
      else { var list = [T[curTod()]].concat(T.gen); k.n2 = ((k.n2 === undefined ? -1 : k.n2) + 1) % list.length; text = list[k.n2]; }
      k.n++; k.say = t + 3.2; sayWho = id; bubble(k.name[st.lang], text, k.x, k.y - (k.big ? 46 : k.small ? 36 : 41));
      if (o.onSay) o.onSay(k, text);
    }

    function buildBack() {
      var tod = curTod(), bc = back.getContext('2d'), img = art.back && (art.back[tod] || (art.back.width ? art.back : null));
      backTod = tod; bc.globalCompositeOperation = 'source-over'; bc.clearRect(0, 0, DVW, DVH);
      if (img && art.back[tod]) { bc.drawImage(img, 0, 0, DVW, DVH); }
      else {
        var w = dvCanvas(), wc = w.getContext('2d');
        if (img) wc.drawImage(img, 0, 0, DVW, DVH); else { dvSky(bc, tod); dvWorld(wc); }
        if (DVTINT[tod]) { wc.globalCompositeOperation = 'source-atop'; wc.fillStyle = DVTINT[tod]; wc.fillRect(0, 0, DVW, DVH); wc.globalCompositeOperation = 'source-over'; }
        bc.drawImage(w, 0, 0); dvLights(bc, tod);
      }
      var fc = front.getContext('2d'); fc.globalCompositeOperation = 'source-over'; fc.clearRect(0, 0, DVW, DVH);
      if (art.front) fc.drawImage(art.front[tod] || art.front, 0, 0, DVW, DVH); else dvFront(fc);
      if (DVTINT[tod] && !(art.front && art.front[tod])) { fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = DVTINT[tod]; fc.fillRect(0, 0, DVW, DVH); }
    }

    var fr = dvRng(5), flakes = [], clouds = [[30, 10, 34], [150, 22, 26], [250, 8, 40]], stars = [], i;
    for (i = 0; i < 46; i++) flakes.push([fr() * DVW, fr() * DVH, 7 + fr() * 12, fr() * 6.28, fr() < 0.25 ? 2 : 1]);
    for (i = 0; i < 14; i++) stars.push([fr() * DVW, fr() * 56, fr() * 6.28]);
    var TVC = ['#2ce8f5', '#ffffff', '#0099db', '#8cc6ee', '#f6757a', '#fee761', '#2ce8f5', '#c0cbdc'];

    function step(dt) {
      if (dog.jump > 0 || dog.vy > 0) { dog.jump += dog.vy * dt; dog.vy -= 260 * dt; if (dog.jump <= 0) { dog.jump = 0; dog.vy = 0; } }
      if (dog.wait > 0) { dog.wait -= dt; dog.run = false; if (dog.wait <= 0) dog.leg = (dog.leg + 1) % DOGWAY.length; }
      else if (t > dog.say) { var tg = DOGWAY[dog.leg], dx = tg[0] - dog.x; dog.run = true; dog.dir = dx >= 0 ? 1 : -1; if (Math.abs(dx) < 2) { dog.wait = tg[1]; dog.run = false; } else dog.x += dog.dir * 48 * dt; dog.y = 365 + Math.round(Math.sin(dog.x * 0.05) * 2); }
      else dog.run = false;
      for (var i = 0; i < flakes.length; i++) { var f = flakes[i]; f[1] += f[2] * dt; f[0] += Math.sin(t * 0.8 + f[3]) * 4 * dt; if (f[1] > DVH) { f[1] = -2; f[0] = fr() * DVW; } }
    }
    function draw() {
      var tod = curTod(), B = pen.B, D = pen.D, i, own = !art.back, dark = tod === 'evening' || tod === 'night';
      if (tod !== backTod) buildBack();
      c.drawImage(back, 0, 0);
      if (own) {
        if (tod === 'night') for (i = 0; i < stars.length; i++) { c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + stars[i][2])); B('#ffffff', stars[i][0], stars[i][1], 1, 1); }
        c.globalAlpha = tod === 'night' ? 0.5 : 0.92;
        var cc = tod === 'day' ? ['#ffffff', '#d5e2f1'] : tod === 'morning' ? ['#fff1e8', '#f7c79a'] : tod === 'evening' ? ['#b55088', '#68386c'] : ['#26335c', '#1a2144'];
        for (i = 0; i < clouds.length; i++) { var q = clouds[i], cx = ((q[0] + t * (2 + i)) % (DVW + 80)) - 60, cy = q[1], w = q[2]; B(cc[1], cx + 2, cy + 6, w, 3); B(cc[0], cx, cy + 3, w, 5); B(cc[0], cx + 5, cy, Math.round(w * 0.4), 4); B(cc[0], cx + Math.round(w * 0.5), cy + 1, Math.round(w * 0.3), 3); }
        c.globalAlpha = 1;
      }
      /* телевизор: мигает, если квиз открыт */
      var g = DVTV.glass, s = DVTV.screen;
      if (isOpen('quiz')) {
        var col = TVC[Math.floor(t * 2.6) % TVC.length]; B(col, s[0], s[1], s[2], s[3]); B('rgba(24,20,37,.35)', s[0], s[1] + Math.floor(t * 9) % s[3], s[2], 1);
        c.globalAlpha = (dark ? 0.26 : 0.12) + 0.05 * (Math.floor(t * 5.2) % 2); B(col, g[0], g[1], g[2], g[3]); D(col, s[0] - 14, s[1] + 4, 12, 9); c.globalAlpha = 1;
      }
      /* дым из трубы гаража */
      for (i = 0; i < 5; i++) { var a = ((t * 0.32 + i / 5) % 1); c.globalAlpha = (1 - a) * (dark ? 0.35 : 0.6); D(dark ? '#8b9bb4' : '#ffffff', DVSMOKE[0] + Math.sin(a * 5 + i) * 3 + a * 8, DVSMOKE[1] - a * 30, 2 + Math.round(a * 3), 2 + Math.round(a * 2)); } c.globalAlpha = 1;
      /* ребята и собака: на своём холсте, чтобы затемнить их под время суток */
      lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, DVW, DVH);
      var list = kids.map(function (k) { return { y: k.y, k: k }; }); list.push({ y: dog.y, d: 1 }); list.sort(function (m, n) { return m.y - n.y; });
      list.forEach(function (m) {
        if (m.d) { if (art.dog) lc.drawImage(art.dog, Math.round(dog.x - art.dog.width / 2), Math.round(dog.y - dog.jump - art.dog.height)); else dvDog(lc, lpen, dog, t); }
        else if (art.kids && art.kids[m.k.id]) { var im = art.kids[m.k.id]; lc.drawImage(im, Math.round(m.k.x - im.width / 2), m.k.y - im.height); }
        else dvKid(lpen, m.k, t, m.k.say > t);
      });
      if (DVTINTL[tod]) { lc.globalCompositeOperation = 'source-atop'; lc.fillStyle = DVTINTL[tod]; lc.fillRect(0, 0, DVW, DVH); }
      c.drawImage(live, 0, 0); c.drawImage(front, 0, 0);
      /* фонари чуть дышат */
      if (dark && own) { c.globalAlpha = 0.05 + 0.04 * Math.sin(t * 3.1); DVLAMPS.forEach(function (l) { D('#fee761', l.x, l.y + 2, 12, 12); }); c.globalAlpha = 1; }
      c.globalAlpha = tod === 'day' ? 0.85 : 0.7; for (i = 0; i < flakes.length; i++) B('#ffffff', flakes[i][0], flakes[i][1], flakes[i][4], flakes[i][4]); c.globalAlpha = 1;
      dogB.style.left = ((dog.x - 22) / DVW * 100) + '%'; dogB.style.top = ((dog.y - 34) / DVH * 100) + '%';
      if (!sayEl.hidden && t > sayT) sayEl.hidden = true;
    }
    function loop(now) { if (dead) return; var dt = Math.min(0.1, (now - last) / 1000); last = now; t += dt; step(dt); draw(); raf = requestAnimationFrame(loop); }
    labels(); buildBack(); draw(); raf = requestAnimationFrame(loop);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    return {
      stop: function () { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); window.removeEventListener('resize', fit); if (root.parentNode) root.parentNode.removeChild(root); },
      set: function (q) { for (var k in q) if (k in st) st[k] = q[k]; backTod = ''; sayEl.hidden = true; labels(); },
      state: function () { return { tod: curTod(), forced: !!st.tod, matches: st.matches, calm: st.calm, lang: st.lang, open: DVPLACES.filter(function (p) { return dvOpen(p, st); }).map(function (p) { return p.id; }), dog: { x: dog.x, y: dog.y }, t: t }; },
      say: sayKid, root: root
    };
  }
  if (typeof window !== 'undefined') window.__dvor = { run: dvorRun, tod: dvTod, tods: DVTODS, places: DVPLACES, kids: DVKIDS, isOpen: dvOpen, needText: dvNeedText };
