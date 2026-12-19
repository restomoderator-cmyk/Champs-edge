  /* ---------- Аэрохоккей 2.0: подъезд. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Основа: air-next.js. Правило головы то же: пропустил шайбу, голова греется, вратарь меньше. Палец на месте одну секунду (выдох): голова остывает.
     Круг 1: пять соперников со своим стилем и лестница до «чемпиона подъезда», бонусы на столе, игра с другом на одном телефоне.
     Круг 2 (решения владельца 14 декабря):
       бита не под пальцем: на сенсорном экране бита стоит выше пальца на 50-70 px к центру стола (у верхнего игрока ниже пальца), палец ходит и по полю под столом;
       секретный босс после чемпиона подъезда: ШЛАГБАУМ, старший брат Штанги. Победа: титул «хозяин подъезда», запись в localStorage (ключ A2KEY);
       коронный удар у каждого соперника раз за матч (у босса два), перед ним вспышка и окрик на полсекунды;
       суперудар игрока: пять отбитых подряд заряжают, два быстрых тапа (или тап вторым пальцем) включают, следующий удар летит в угол;
       лицо соперника над столом с эмоциями и репликами, ребята болеют у стены подъезда, соседка выглядывает: «Не шумите!»;
       игра с другом: имена (тот же фильтр, что у клички собаки во дворе), матч до трёх побед, бонусы и суперудар у обоих;
       наклейки в общий альбом (localStorage ce_stickers, массив id, модуль только дописывает свои air_*): за первую победу над каждым соперником,
       за босса (редкая) и за первый суперудар. Рисунки кодом 24 на 24, как наклейки двора (A2STICK).
     Бонус лежит на средней линии, достаётся тому, кто последним ударил по шайбе, задевшей его. Правило одно для обеих сторон.

     Вход один: air2Run(opts) -> { stop(), state() }. Модуль сам рисует в mount свои экраны: лестницу, правило, имена, стол, итог.
       mount   элемент, в который встаёт модуль (обязателен)
       state   объект прогресса, хранит тот, кто вызывает: { beat, champ, boss, streak, best, n, tip, names }. Модуль меняет его и зовёт save()
       save    function (): сохранить state
       mode    'ladder' (по умолчанию) или 'pvp': сразу игра с другом на одном телефоне
       bonus   false: без бонусов
       lang    'ru' (по умолчанию) или 'en': встроенный словарь A2EN. tr: своя функция перевода вместо словаря
       sound   true/false или функция, которая отвечает, включён ли звук
       sfx     свои звуки { hit, goal, bonus, win, lose, warn, sig, sup, ready, sos }: в игре сюда ставятся звуки игры
       buzz    function (ms): вибрация
       badName function (имя) -> true, если имя плохое: свой фильтр вместо встроенного
       onDone  function (result) после каждой партии, onExit function () при выходе
     result: { mode, rival, win, sc: [ты, соперник], sec, champ, boss, title, streak, best, bonuses, sig, sup, series, names, stickers: [новые id] }

     Подключить во двор потом одной строкой, например:
       air2Run({ mount: el, state: S.air2 || (S.air2 = {}), save: save, sound: function () { return S.sound; }, lang: S.lang, onExit: yardScreen }); */
  var A2W = 320, A2H = 440, A2WALL = 10, A2PR = 8, A2GH = 55, A2GN = 34, A2BIG = 6, A2TO = 5;
  var A2PRE = 200, A2SUP = 5, A2WALLR = 9, A2SER = 3, A2TOP = 72, A2BOT = 26, A2CAP = 720, A2HOT = 960, A2KEY = 'ce-air2-boss';
  // соперники по порядку лестницы, последний: секретный босс. bot: v скорость, gy где стоит в защите, gk как сильно смещается за шайбой, err ошибка, tick как часто передумывает,
  // back сколько отходит после удара, push насколько проходит сквозь шайбу, side смещение удара для отскока от борта, zone до какой линии выходит на шайбу
  // sig: коронный удар (k вид, name надпись, n сколько раз за матч). sg окрик перед коронным, sv дразнится после своего сейва, ps реакция на суперудар игрока.
  // fig: фигурка и лицо кодом, цвета как у ребят во дворе (dvor-next.js DVKIDS)
  var A2RIV = [
    { id: 'shtanga', name: 'ШТАНГА', col: '#3b55b8', style: 'Бьёт прямо и честно.', hi: 'Проиграл: несёшь сумку.', g1: 'Штанга! И в ворота.', g0: 'Ничего. Руки вспомнят.', win: 'Сумку несёшь ты. Реванш?', lose: 'Сумку несу я. Реванш!',
      sg: 'Пушечный! Берегись!', sv: 'Не сегодня!', ps: 'Ого. Это что было?', sig: { k: 'cannon', name: 'ПУШЕЧНЫЙ' },
      fig: { big: 1, hat: 'none', hair: '#fee761', coat: '#2ce8f5', coat2: '#1d979f', scarf: '#ffffff', pants: '#3a4466', boots: '#181425', mit: '#e43b44', grin: 1 },
      bot: { v: 290, gy: 58, gk: 0.4, err: 80, tick: 0.24, back: 0.35, push: 6, side: 0, zone: 226 } },
    { id: 'valenok', name: 'ВАЛЕНОК', col: '#3e8948', style: 'Защитник. Стоит в воротах как шкаф.', hi: 'Мимо меня муха не пролетит.', g1: 'Тихо едешь, дальше будешь.', g0: 'Это был сквозняк.', win: 'Я никуда не спешил. И выиграл.', lose: 'Ладно. Шкаф подвинули.',
      sg: 'Глухая стена!', sv: 'Шкаф на месте.', ps: 'Сквозняк усилился.', sig: { k: 'wall', name: 'ГЛУХАЯ СТЕНА' },
      fig: { hat: 'ush', hatc: '#5a6988', hat2: '#8b9bb4', hair: '#733e39', coat: '#3e8948', coat2: '#265c42', scarf: '#feae34', pants: '#3a4466', boots: '#8b9bb4', mit: '#733e39' },
      bot: { v: 262, gy: 40, gk: 0.6, err: 55, tick: 0.2, back: 0.2, push: 8, side: 0, zone: 200 } },
    { id: 'pushka', name: 'ПУШКА', col: '#f77622', style: 'Нападающий. Бьёт первым и сильно.', hi: 'Я бью первым. Всегда.', g1: 'Ба-бах!', g0: 'Заряжаю ещё.', win: 'Пушка стреляет без промаха.', lose: 'Порох отсырел. Завтра высушу.',
      sg: 'Заряжаю... БА-БАХ!', sv: 'Слабовато!', ps: 'Эй! Ба-бах мой!', sig: { k: 'babah', name: 'БА-БАХ' },
      fig: { hat: 'ush', hatc: '#3a4466', hat2: '#5a6988', hair: '#3e2731', coat: '#f77622', coat2: '#be4a2f', scarf: '#fee761', pants: '#262b44', boots: '#181425', mit: '#181425' },
      bot: { v: 350, gy: 96, gk: 0.5, err: 90, tick: 0.2, back: 0.16, push: 26, side: 0, zone: 226 } },
    { id: 'rikoshet', name: 'РИКОШЕТ', col: '#b55088', style: 'Хитрый. Бьёт в борт, а шайба в воротах.', hi: 'Смотри на борт, а не на меня.', g1: 'От борта и в угол.', g0: 'Ты что, тоже так умеешь?', win: 'Геометрия, пятый класс.', lose: 'Борт сегодня кривой.',
      sg: 'Тройной борт! Считай!', sv: 'Угол посчитан.', ps: 'Так. Это не по учебнику.', sig: { k: 'bank3', name: 'ТРОЙНОЙ БОРТ' },
      fig: { hat: 'pom', hatc: '#262b44', hat2: '#5a6988', hair: '#181425', coat: '#b55088', coat2: '#68386c', scarf: '#2ce8f5', pants: '#3a4466', boots: '#733e39', mit: '#2ce8f5' },
      bot: { v: 385, gy: 60, gk: 0.5, err: 40, tick: 0.2, back: 0.3, push: 10, side: 15, zone: 226 } },
    { id: 'yula', name: 'ЮЛА', col: '#0099db', style: 'Самая быстрая во дворе. Моргнёшь, и гол.', hi: 'Моргнёшь, пропустишь.', g1: 'Уже там!', g0: 'Ой. Не успела.', win: 'Быстро? Это я ещё стояла.', lose: 'Ты быстрее. Ты чемпион подъезда!',
      sg: 'Рывок!', sv: 'Бе-бе-бе!', ps: 'Ой! Быстрее меня?', sig: { k: 'dash', name: 'РЫВОК', warn: 0.45 },
      fig: { small: 1, hat: 'pom', hatc: '#ffffff', hat2: '#c0cbdc', hair: '#feae34', coat: '#0099db', coat2: '#124e89', scarf: '#fee761', pants: '#262b44', boots: '#ffffff', mit: '#fee761', braids: 1 },
      bot: { v: 470, gy: 62, gk: 0.55, err: 110, tick: 0.12, back: 0.22, push: 12, side: 6, zone: 226 } },
    { id: 'shlagbaum', boss: 1, name: 'ШЛАГБАУМ', col: '#feae34', style: 'Старший брат Штанги. Закрывает ворота.', hi: 'Это ты обыграл мелкого?', g1: 'Проезд платный.', g0: 'Кто поднял шлагбаум?!', win: 'Закрыто. Подрасти и приходи.', lose: 'Открыто. Подъезд твой, хозяин.',
      sg: 'Шлагбаум опущен!', sv: 'Проезда нет.', ps: 'Объехал. Уважаю.', sig: { k: 'gate', name: 'ШЛАГБАУМ', n: 2 },
      fig: { big: 2, hat: 'none', hair: '#feae34', coat: '#262b44', coat2: '#181425', scarf: '#e43b44', stripe: 1, pants: '#181425', boots: '#3a4466', mit: '#ffffff', grin: 1, mus: 1 },
      bot: { v: 540, gy: 60, gk: 0.62, err: 36, tick: 0.1, back: 0.2, push: 14, side: 9, zone: 226 } }
  ];
  var A2N = 5, A2BOSS = 5;
  var A2STAR = '<svg viewBox="0 0 7 7" width="14" height="14" shape-rendering="crispEdges" style="vertical-align:-2px" aria-hidden="true"><path fill="currentColor" d="M3 0h1v2h-1zM0 2h7v1h-7zM1 3h5v1h-5zM2 4h3v1h-3zM1 5h2v1h-2zM4 5h2v1h-2zM1 6h1v1h-1zM5 6h1v1h-1z"/></svg>';
  var A2BON = { two: 'ДВЕ ШАЙБЫ', big: 'БИТА БОЛЬШЕ', gate: 'ВОРОТА УЖЕ' }, A2BK = ['two', 'big', 'gate'], A2NOTE = { two: 'ДВЕ ШАЙБЫ', big: 'БИТА БОЛЬШЕ', gate: 'ВОРОТА УЖЕ', sup: 'СУПЕРУДАР' };
  // болельщики: что кричат на гол, и соседка
  var A2FAN = { g: ['ГОЛ!', 'УРА!', 'КРАСАВА!', 'ДАВАЙ!'], o: ['ОГО!', 'ЭХ!', 'У-У-У!', 'ДЕРЖИСЬ!'], save: ['ОГО!', 'ВОТ ЭТО ДА!'], hush: 'Тсс!', sos: ['Не шумите!', 'Тише! Сериал идёт!', 'Я участкового позову!'] };
  /* английский словарь. Имена ребят как во дворе (dvor-next.js DVEN). Черновик: адаптацию проверит Fable вместе с остальным двором */
  var A2EN = {
    'ШТАНГА': 'POSTY', 'ВАЛЕНОК': 'BOOTS', 'ПУШКА': 'CANNON', 'РИКОШЕТ': 'RICOCHET', 'ЮЛА': 'WHIRL', 'ШЛАГБАУМ': 'BARRIER', 'СОСЕДКА': 'NEIGHBOR',
    'Бьёт прямо и честно.': 'Shoots straight and fair.', 'Проиграл: несёшь сумку.': 'Loser carries the bag.', 'Штанга! И в ворота.': 'Off the post and in!', 'Ничего. Руки вспомнят.': 'No worries. Hands remember.', 'Сумку несёшь ты. Реванш?': 'You carry the bag. Rematch?', 'Сумку несу я. Реванш!': 'I carry the bag. Rematch!',
    'Пушечный! Берегись!': 'Cannon shot! Watch out!', 'Не сегодня!': 'Not today!', 'Ого. Это что было?': 'Whoa. What was that?', 'ПУШЕЧНЫЙ': 'CANNON SHOT',
    'Защитник. Стоит в воротах как шкаф.': 'Defender. Stands in goal like a wardrobe.', 'Мимо меня муха не пролетит.': 'Not even a fly gets past me.', 'Тихо едешь, дальше будешь.': 'Slow and steady wins.', 'Это был сквозняк.': 'That was a draft.', 'Я никуда не спешил. И выиграл.': 'I was in no hurry. And I won.', 'Ладно. Шкаф подвинули.': 'Fine. The wardrobe got moved.',
    'Глухая стена!': 'Brick wall!', 'Шкаф на месте.': 'Wardrobe stays put.', 'Сквозняк усилился.': 'That draft got stronger.', 'ГЛУХАЯ СТЕНА': 'BRICK WALL',
    'Нападающий. Бьёт первым и сильно.': 'Forward. Shoots first and hard.', 'Я бью первым. Всегда.': 'I shoot first. Always.', 'Ба-бах!': 'Ka-boom!', 'Заряжаю ещё.': 'Reloading.', 'Пушка стреляет без промаха.': 'The cannon never misses.', 'Порох отсырел. Завтра высушу.': 'Wet powder. Dry by tomorrow.',
    'Заряжаю... БА-БАХ!': 'Loading... KA-BOOM!', 'Слабовато!': 'Too weak!', 'Эй! Ба-бах мой!': 'Hey! Ka-boom is mine!', 'БА-БАХ': 'KA-BOOM',
    'Хитрый. Бьёт в борт, а шайба в воротах.': 'Sly. Shoots at the wall, scores in the net.', 'Смотри на борт, а не на меня.': 'Watch the wall, not me.', 'От борта и в угол.': 'Off the wall, in the corner.', 'Ты что, тоже так умеешь?': 'Wait, you can do that too?', 'Геометрия, пятый класс.': 'Geometry, fifth grade.', 'Борт сегодня кривой.': 'The wall is crooked today.',
    'Тройной борт! Считай!': 'Triple bank! Count them!', 'Угол посчитан.': 'Angle calculated.', 'Так. Это не по учебнику.': 'Hm. Not in the textbook.', 'ТРОЙНОЙ БОРТ': 'TRIPLE BANK',
    'Самая быстрая во дворе. Моргнёшь, и гол.': 'Fastest in the backyard. Blink, and it is a goal.', 'Моргнёшь, пропустишь.': 'Blink and you miss it.', 'Уже там!': 'Already there!', 'Ой. Не успела.': 'Oops. Too slow.', 'Быстро? Это я ещё стояла.': 'Fast? I was standing still.', 'Ты быстрее. Ты чемпион подъезда!': 'You are faster. Stairwell champion!',
    'Рывок!': 'Dash!', 'Бе-бе-бе!': 'Nyah-nyah!', 'Ой! Быстрее меня?': 'Oh! Faster than me?', 'РЫВОК': 'DASH',
    'Старший брат Штанги. Закрывает ворота.': 'Posty\'s big brother. Shuts his goal.', 'Это ты обыграл мелкого?': 'So you beat my kid brother?', 'Проезд платный.': 'Toll road.', 'Кто поднял шлагбаум?!': 'Who raised the barrier?!', 'Закрыто. Подрасти и приходи.': 'Closed. Grow up and come back.', 'Открыто. Подъезд твой, хозяин.': 'Open. The stairwell is yours, boss.',
    'Шлагбаум опущен!': 'Barrier down!', 'Проезда нет.': 'No entry.', 'Объехал. Уважаю.': 'Drove around. Respect.',
    'ДВЕ ШАЙБЫ': 'TWO PUCKS', 'БИТА БОЛЬШЕ': 'BIGGER MALLET', 'ВОРОТА УЖЕ': 'NARROW GOAL', 'СУПЕРУДАР': 'SUPER SHOT', 'СТЕНА': 'WALL',
    'ГОЛ!': 'GOAL!', 'УРА!': 'YAY!', 'КРАСАВА!': 'NICE!', 'ДАВАЙ!': 'GO!', 'ОГО!': 'WHOA!', 'ЭХ!': 'AW!', 'У-У-У!': 'OOOH!', 'ДЕРЖИСЬ!': 'HANG ON!', 'ВОТ ЭТО ДА!': 'WOW!', 'Тсс!': 'Shh!', 'Не шумите!': 'Keep it down!', 'Тише! Сериал идёт!': 'Quiet! My show is on!', 'Я участкового позову!': 'I will call the officer!',
    'ВЫДОХ': 'BREATHE OUT', 'ГОЛОВА КИПИТ': 'HEAD BOILING', 'ГОЛОВА ГРЕЕТСЯ': 'HEAD WARMING', 'ГОЛОВА ХОЛОДНАЯ': 'COOL HEAD', 'ТЫ': 'YOU', 'ДО ПЯТИ': 'FIRST TO FIVE', 'ИГРАЕМ': 'PLAY', 'ГОЛ': 'GOAL', 'КОРОННЫЙ': 'SIGNATURE', 'СУПЕР: ДВА ТАПА': 'SUPER: DOUBLE TAP', 'СУПЕР ВКЛЮЧЁН': 'SUPER IS ON', 'ПАЛЕЦ ТУТ, БИТА ВЫШЕ': 'FINGER HERE, MALLET ABOVE',
    'ПОБЕДА: ': 'WINNER: ', 'ТЫ ПОБЕДИЛ': 'YOU WIN', 'ПАРТИЯ: ': 'GAME: ', 'НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ': 'TAP TO CONTINUE', 'ДО 3 ПОБЕД': 'FIRST TO 3 WINS', 'КРАСНЫЙ': 'RED', 'СИНИЙ': 'BLUE',
    'ДВОР · ПОДЪЕЗД': 'BACKYARD · STAIRWELL', 'АЭРОХОККЕЙ': 'AIR HOCKEY', 'ЧЕМПИОН ПОДЪЕЗДА': 'STAIRWELL CHAMPION', 'ХОЗЯИН ПОДЪЕЗДА': 'BOSS OF THE STAIRWELL', 'Пять соперников, у каждого свой стиль и коронный удар. Победи всех по очереди и стань чемпионом подъезда.': 'Five rivals, each with a style and a signature shot. Beat them one by one and become the stairwell champion.',
    'ПОБЕД ПОДРЯД': 'WINS IN A ROW', 'РЕКОРД': 'BEST', 'ПОБЕЖДЁН': 'BEATEN', 'ТВОЙ ХОД': 'YOUR TURN', 'ЗАКРЫТ': 'LOCKED', 'БОСС': 'BOSS', 'Сначала стань чемпионом подъезда.': 'Become the stairwell champion first.',
    'ПРОЙТИ ЛЕСТНИЦУ ЗАНОВО': 'CLIMB THE LADDER AGAIN', 'ЗАНОВО': 'AGAIN', 'ИГРАТЬ': 'PLAY', 'ВЫЗОВ': 'CHALLENGE', 'С ДРУГОМ': 'WITH A FRIEND', 'ПРАВИЛА': 'RULES', 'ВЫЙТИ': 'EXIT', 'ТОЧНО?': 'SURE?',
    'КАК ИГРАТЬ': 'HOW TO PLAY', 'АЭРОХОККЕЙ В ПОДЪЕЗДЕ': 'AIR HOCKEY IN THE STAIRWELL',
    'Телефон лежит между вами. Красный играет снизу, синий сверху. Води пальцем: твой вратарь стоит чуть дальше пальца, его видно. Игра до пяти, матч до трёх побед.': 'The phone lies between you. Red plays at the bottom, blue at the top. Slide your finger: your goalie stays just past it, in plain sight. A game goes to five, a match to three wins.',
    'Твоя половина нижняя. Води пальцем: твой вратарь стоит чуть выше пальца, его видно. Отбивай шайбу в чужие ворота. Игра до пяти.': 'The bottom half is yours. Slide your finger: your goalie stays just above it, in plain sight. Hit the puck into the other goal. First to five.',
    'ГОЛОВА': 'HEAD', 'Пропустил: голова греется, вратарь меньше. Подержи палец на месте одну секунду: это выдох, голова остывает.': 'Let one in: your head heats up and the goalie shrinks. Hold your finger still for one second: that is a breath out, and the head cools.',
    'БОНУСЫ': 'BONUSES', 'Жёлтый квадрат на средней линии. Задел шайбой: бонус твой. Две шайбы, бита больше или твои ворота уже.': 'A yellow square on the center line. Touch it with the puck and it is yours. Two pucks, a bigger mallet or a narrower goal of your own.',
    'Отбей пять шайб подряд: суперудар заряжен. Два быстрых тапа, и следующий удар летит в угол.': 'Return five pucks in a row to charge the super shot. Double tap, and your next hit flies into the corner.',
    'У соперника свой коронный удар: раз за матч, перед ним вспышка. Успей закрыть ворота.': 'Your rival has a signature shot: once a game, with a flash before it. Cover your goal in time.',
    'У каждого свой суперудар. Правила одни для обоих.': 'Each of you has a super shot. Same rules for both.',
    'ПОНЯТНО, ИГРАТЬ': 'GOT IT, PLAY', 'ПОНЯТНО': 'GOT IT', 'НАЗАД': 'BACK',
    'ИГРА С ДРУГОМ': 'PLAY WITH A FRIEND', 'КТО ИГРАЕТ?': 'WHO IS PLAYING?', 'Матч до трёх побед. Партия до пяти голов.': 'A match goes to three wins. A game goes to five goals.', 'КРАСНЫЙ, СНИЗУ': 'RED, BOTTOM', 'СИНИЙ, СВЕРХУ': 'BLUE, TOP', 'Имя': 'Name', 'До 10 букв. Хранится только на этом телефоне.': 'Up to 10 letters. Stored only on this phone.', 'Такое имя не подойдёт. Придумай другое.': 'That name will not do. Pick another.', 'Имена должны быть разные.': 'The names must differ.',
    'АЭРОХОККЕЙ · ЛЕСТНИЦА': 'AIR HOCKEY · LADDER', 'АЭРОХОККЕЙ · БОСС': 'AIR HOCKEY · BOSS', 'АЭРОХОККЕЙ С ДРУГОМ': 'AIR HOCKEY WITH A FRIEND', 'ТЫ ЧЕМПИОН ПОДЪЕЗДА': 'YOU ARE THE STAIRWELL CHAMPION', 'ТЫ ХОЗЯИН ПОДЪЕЗДА': 'YOU ARE THE BOSS OF THE STAIRWELL',
    'Все пятеро позади. Звезда чемпиона теперь на двери подъезда. А на лестнице кто-то большой ждёт тебя.': 'All five are behind you. The champion star is on the stairwell door now. And someone big is waiting on the ladder.',
    'Шлагбаум поднят. Титул записан: хозяин подъезда. Сумку теперь несёт старший брат.': 'The barrier is up. The title is yours: boss of the stairwell. Big brother carries the bag now.',
    'СЛЕДУЮЩИЙ': 'NEXT UP', 'Проигравший доигрывал с горячей головой: вратарь был меньше. Секунда на месте, и он бы вырос.': 'The loser finished with a hot head: the goalie was smaller. One second of holding still would have fixed it.', 'Оба держали голову холодной. Так и надо.': 'Both kept a cool head. That is the way.',
    'РЕВАНШ': 'REMATCH', 'ДАЛЬШЕ': 'NEXT', 'К ЛЕСТНИЦЕ': 'TO THE LADDER', 'СЧЁТ МАТЧА': 'MATCH SCORE', 'СЛЕДУЮЩАЯ ПАРТИЯ': 'NEXT GAME', 'НОВЫЙ МАТЧ': 'NEW MATCH', 'ИМЕНА': 'NAMES', ' берёт партию.': ' takes the game.', ' выигрывает матч!': ' wins the match!', 'Кто проиграл, тот тащит сумку с формой.': 'The loser carries the kit bag.', 'МАТЧ': 'MATCH', 'ПАРТИЯ': 'GAME',
    'НОВАЯ НАКЛЕЙКА': 'NEW STICKER', 'РЕДКАЯ НАКЛЕЙКА': 'RARE STICKER', 'Она теперь в общем альбоме.': 'It is in the shared album now.', 'СУМКА ШТАНГИ': 'POSTY\'S BAG', 'ШКАФ ВАЛЕНКА': 'BOOTS\' WARDROBE'
  };
  /* фильтр имён: тот же, что у клички собаки во дворе (dvor-next.js DVBAD и dvBadName), скопирован, чтобы модуль не зависел от двора */
  var A2BAD = {
    sub: ['хуй', 'хуе', 'хуи', 'хую', 'хуя', 'пизд', 'пизж', 'бля', 'ебал', 'ебан', 'ебат', 'ебуч', 'ебну', 'ебля', 'ебло', 'ебись', 'заеб', 'уеб', 'выеб', 'наеб', 'съеб', 'долбое', 'мудак', 'мудач', 'мудил', 'мудоз',
      'говн', 'дерьм', 'жоп', 'срак', 'сран', 'ссан', 'сучк', 'сучар', 'шлюх', 'шалав', 'пидор', 'пидар', 'пидр', 'педик', 'гандон', 'гондон', 'залуп', 'нахер', 'похер', 'херн', 'херов', 'дроч', 'трахн', 'трахат',
      'сиськ', 'сись', 'писюн', 'письк', 'пиписк', 'пенис', 'вагин', 'дебил', 'идиот', 'урод', 'кретин', 'тварь', 'мраз', 'гнид', 'ублюд', 'убью', 'убийц', 'сдохн', 'гитлер', 'нацист', 'фашист', 'хохол', 'чурк', 'нигер', 'ниггер', 'жидов',
      'hui', 'huy', 'xuy', 'xui', 'pizd', 'blya', 'blia', 'suka', 'ebat', 'eban', 'mudak', 'gavno', 'govno', 'zhop', 'jopa', 'pidor', 'pidar', 'gandon', 'zalup', 'mraz', 'debil',
      'fuck', 'fuk', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'penis', 'vagin', 'whore', 'slut', 'nigg', 'niger', 'niga', 'fagg', 'asshol', 'arse', 'bastard', 'piss', 'porn', 'rape', 'nazi', 'hitler', 'retard', 'idiot', 'moron', 'wank', 'twat', 'boob', 'crap'],
    exact: ['хер', 'член', 'манда', 'лох', 'чмо', 'жид', 'даун', 'сука', 'сук', 'срать', 'анус', 'секс', 'трах', 'ass', 'fag', 'sex', 'anus', 'anal', 'tits', 'damn', 'cum']
  };
  function a2BadName(v) {
    var s = String(v || '').toLowerCase().replace(/ё/g, 'е'), i, j, f, words, all;
    var cyr = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', '0': 'о', '1': 'и', '3': 'з', '4': 'ч', '6': 'б' };
    var lat = { 'а': 'a', 'в': 'b', 'с': 'c', 'е': 'e', 'н': 'h', 'к': 'k', 'м': 'm', 'о': 'o', 'р': 'p', 'т': 't', 'х': 'x', 'у': 'y', '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't' };
    function map(m) { return s.replace(/./g, function (ch) { return m[ch] || ch; }); }
    function sq(x) { return x.replace(/(.)\1+/g, '$1'); }
    function hit(text, root, whole) { return whole ? text === root : text.indexOf(root) >= 0; }
    function test(text, whole) { var list = whole ? A2BAD.exact : A2BAD.sub, k, r, t2 = sq(text); for (k = 0; k < list.length; k++) { r = list[k]; if (hit(text, r, whole) || (sq(r) === r && hit(t2, r, whole))) return true; } return false; }
    var forms = [s, map(cyr), map(lat)];
    for (i = 0; i < forms.length; i++) {
      f = forms[i]; all = f.replace(/[^a-zа-я]/g, ''); words = f.split(/[^a-zа-я]+/);
      if (test(all, false) || test(all, true)) return true;
      for (j = 0; j < words.length; j++) if (words[j] && test(words[j], true)) return true;
    }
    return false;
  }
  /* НАКЛЕЙКИ аэрохоккея для общего альбома. Формат как у наклеек двора (dvor-next.js DVSTICK): id, name, bg, d(B, D) рисунок 24 на 24 кодом, rare редкая.
     Общий ключ шкафчика ce_stickers: массив id. Модуль только дописывает свои id, чужие не трогает */
  var A2SKEY = 'ce_stickers', A2STICK = [
    { id: 'air_shtanga', name: 'СУМКА ШТАНГИ', bg: '#8cc6ee', d: function (B) { B('#181425', 8, 5, 8, 1); B('#181425', 7, 6, 1, 4); B('#181425', 16, 6, 1, 4); B('#3b55b8', 3, 9, 18, 10); B('#262b44', 3, 17, 18, 2); B('#fee761', 3, 12, 18, 1); B('#ffffff', 10, 14, 4, 2); B('#b86f50', 16, 3, 1, 8); B('#b86f50', 16, 10, 5, 1); } },
    { id: 'air_valenok', name: 'ШКАФ ВАЛЕНКА', bg: '#c8e6a0', d: function (B) { B('#733e39', 5, 2, 14, 19); B('#b86f50', 6, 3, 6, 17); B('#b86f50', 13, 3, 5, 17); B('#733e39', 12, 3, 1, 17); B('#fee761', 10, 11, 1, 3); B('#fee761', 14, 11, 1, 3); B('#3e2731', 5, 21, 3, 2); B('#3e2731', 16, 21, 3, 2); B('#e4a672', 7, 4, 4, 1); B('#e4a672', 14, 4, 3, 1); } },
    { id: 'air_pushka', name: 'ПУШКА', bg: '#fee761', d: function (B, D) { B('#3a4466', 6, 8, 14, 6); B('#262b44', 6, 12, 14, 2); B('#5a6988', 18, 7, 3, 8); B('#181425', 20, 9, 1, 4); D('#733e39', 8, 17, 4, 4); D('#b86f50', 8, 17, 2, 2); B('#f77622', 2, 9, 3, 1); B('#e43b44', 1, 10, 2, 1); B('#feae34', 3, 8, 1, 1); B('#ffffff', 8, 9, 6, 1); } },
    { id: 'air_rikoshet', name: 'ТРОЙНОЙ БОРТ', bg: '#f0c8e0', d: function (B, D) { B('#ffffff', 2, 2, 2, 20); B('#ffffff', 20, 2, 2, 20); B('#c0cbdc', 3, 2, 1, 20); B('#c0cbdc', 20, 2, 1, 20); var i; for (i = 0; i < 8; i++) { B('#b55088', 4 + i * 2, 4 + i, 2, 1); B('#b55088', 18 - i * 2, 11 + i, 2, 1); } for (i = 0; i < 4; i++) B('#b55088', 4 + i * 2, 18 + i, 2, 1); D('#181425', 13, 21, 2, 1); B('#68386c', 19, 11, 1, 1); B('#68386c', 4, 18, 1, 1); } },
    { id: 'air_yula', name: 'ЮЛА', bg: '#8cc6ee', d: function (B) { B('#fee761', 11, 2, 2, 4); B('#e43b44', 8, 6, 8, 2); B('#0099db', 5, 8, 14, 3); B('#ffffff', 5, 9, 14, 1); B('#fee761', 4, 11, 16, 2); B('#0099db', 6, 13, 12, 2); B('#e43b44', 8, 15, 8, 2); B('#124e89', 10, 17, 4, 2); B('#181425', 11, 19, 2, 2); B('#ffffff', 2, 14, 2, 1); B('#ffffff', 20, 9, 2, 1); B('#3a4466', 7, 21, 10, 1); } },
    { id: 'air_boss', rare: 1, name: 'ШЛАГБАУМ', bg: '#124e89', d: function (B, D) { B('#5a6988', 3, 9, 4, 12); B('#3a4466', 3, 19, 4, 2); B('#fee761', 4, 10, 2, 2); var i; for (i = 0; i < 5; i++) { B(i % 2 ? '#ffffff' : '#e43b44', 7 + i * 3, 8 - i, 3, 3); } B('#181425', 7, 11, 1, 1); D('#fee761', 18, 15, 3, 3); B('#feae34', 17, 14, 2, 2); B('#ffffff', 2, 21, 20, 1); } },
    { id: 'air_super', name: 'СУПЕРУДАР', bg: '#fee761', d: function (B, D) { D('#181425', 8, 17, 5, 3); D('#3a4466', 8, 15, 5, 3); B('#e43b44', 12, 2, 6, 2); B('#e43b44', 11, 4, 5, 2); B('#e43b44', 10, 6, 8, 2); B('#e43b44', 14, 8, 3, 2); B('#e43b44', 13, 10, 3, 2); B('#e43b44', 12, 12, 2, 2); B('#ffffff', 13, 3, 3, 1); B('#feae34', 19, 13, 2, 1); B('#feae34', 18, 16, 3, 1); B('#feae34', 19, 19, 2, 1); } }
  ];
  function a2StickRead() { var raw, a; try { raw = localStorage.getItem(A2SKEY); a = raw == null ? [] : JSON.parse(raw); if (!Array.isArray(a)) a = null; } catch (e) { a = null; } return a; }
  // выдать наклейку: true, если она новая. Массив дополняется, чужие id не трогаются; хранилище сломано или занято не массивом: ничего не пишем
  function a2StickGive(id) { var a = a2StickRead(); if (!a || a.indexOf(id) >= 0) return false; a.push(id); try { localStorage.setItem(A2SKEY, JSON.stringify(a)); } catch (e) { return false; } return true; }
  // наклейка на холст 30 на 30, рамка как во дворе (dvSticker)
  function a2StickTo(c, id) {
    var x = c.getContext('2d'), s = null, i; for (i = 0; i < A2STICK.length; i++) if (A2STICK[i].id === id) s = A2STICK[i]; if (!s) return; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); var u = Math.max(1, Math.floor(c.width / 30)); x.setTransform(u, 0, 0, u, 0, 0); x.imageSmoothingEnabled = false; /* 19.12.2026: наклейка во весь холст альбома (была в четверть) */
    function P(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), Math.round(w), Math.round(h)); }
    function Dd(cl, cx, cy, rx, ry) { x.fillStyle = cl; for (var dy = -ry; dy <= ry; dy++) { var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5)))); if (w > 0) x.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
    function Rr(cl, bx, by, w, h, r) { x.fillStyle = cl; for (var k = 0; k < h; k++) { var d = k < r ? r - k : k >= h - r ? k - (h - r - 1) : 0, n = d ? Math.round(r - Math.sqrt(r * r - d * d)) : 0; x.fillRect(bx + n, by + k, w - n * 2, 1); } }
    Rr('#181425', 0, 0, 30, 30, 4); Rr(s.rare ? '#feae34' : '#fffbe0', 1, 1, 28, 28, 3); Rr(s.bg, 3, 3, 24, 24, 2);
    var si = a2Pl('stk_' + s.id + '.png'); if (si) x.drawImage(si, 3, 3); else
    s.d(function (cl, bx, by, w, h) { P(cl, 3 + bx, 3 + by, w, h); }, function (cl, cx, cy, rx, ry) { Dd(cl, 3 + cx, 3 + cy, rx, ry); });
    if (s.rare) { P('#fffbe0', 5, 4, 1, 3); P('#fffbe0', 4, 5, 3, 1); }
  }
  function a2Clean(v) { return String(v || '').replace(/[^0-9A-Za-zА-Яа-яЁё \-]/g, '').replace(/\s+/g, ' ').replace(/^[ \-]+/, '').slice(0, 10); }
  // реплика в пузыре: строки до n знаков
  function a2Wrap(t, n) { var w = String(t).split(' '), out = [], l = '', i; for (i = 0; i < w.length; i++) { if (l && (l + ' ' + w[i]).length > n) { out.push(l); l = w[i]; } else l = l ? l + ' ' + w[i] : w[i]; } if (l) out.push(l); return out; }
  function a2R(a, s) { return 18 - 7 * a.heat[s] + (a.big[s] > 0 ? A2BIG : 0) + (a.wall[s] > 0 ? A2WALLR : 0); }
  function a2Gh(a, s) { return a.nar[s] > 0 ? A2GN : A2GH; }
  // кто стоит у стены: все ребята, кроме того, кто сейчас играет. С боссом и в игре с другом болеют все пятеро
  function a2Fans(a) { var out = [], i; for (i = 0; i < A2N; i++) if (a.mode !== 'ai' || i !== a.riv) out.push(i); return out; }
  function a2New(mode, riv, o) {
    o = o || {}; var R = A2RIV[riv] || A2RIV[0];
    return { mode: mode, riv: riv, sim: o.sim ? 1 : 0, sc: [0, 0], heat: [0, 0], still: [0, 0], cool: [0, 0], big: [0, 0], nar: [0, 0], two: 0, bonOn: o.bonus !== false, bon: null, bonT: 14 + Math.random() * 8, got: [0, 0], bonN: { two: 0, big: 0, gate: 0 },
      m: [{ x: 160, y: 370, vx: 0, vy: 0, tx: 160, ty: 370, id: null }, { x: 160, y: 70, vx: 0, vy: 0, tx: 160, ty: 70, id: null }],
      ps: [{ x: 160, y: 250, vx: 0, vy: 0, hs: -1 }], ph: 'ready', t: o.sim ? 0.2 : 1.6, serve: 0, flash: 0, who: -1, last: 0, hits: 0, T: 0, bots: {},
      cfg: [o.cfg0 || A2RIV[0].bot, R.bot], say: null, note: null, ev: o.ev || null,
      // круг 2: коронный удар соперника, суперудар игрока, стена, шлагбаум, эмоции, болельщики, соседка
      wall: [0, 0], gate: [0, 0], sup: [0, 0], arm: [0, 0], supT: [-9, -9], supN: [0, 0], supG: [0, 0], playT: 0, svT: -9, dash: null,
      sig: { left: mode === 'ai' && o.sig !== false ? (R.sig.n || 1) : 0, t: 0, p: null, next: 9 + Math.random() * 20, show: 0, hold: 0, n: 0, goal: 0 },
      emo: { k: 'norm', t: 0 }, cheer: null, sos: null, noise: 0, sosN: 0, sosAll: 0, names: o.names || null, wins: o.wins || null, off: 0, vt: A2TOP, vb: A2BOT };
  }
  function a2Ev(a, k, x) { if (a.ev) a.ev(k, x); }
  function a2Emo(a, k, t, line) { a.emo = { k: k, t: t }; if (line && a.mode === 'ai' && A2RIV[a.riv]) { a.say = { x: A2RIV[a.riv][line], t: 1.8 }; if (line === 'sv') a.svT = a.T; } }
  // бросок в чужие ворота: how 'mid' прямо по прямой (в створ ворот), 'corner' в угол, дальний от биты соперника
  function a2Shoot(a, p, s, sp, how) {
    var o = 1 - s, gh = a2Gh(a, o) - A2PR - 4, tx = how === 'mid' ? Math.max(160 - gh, Math.min(160 + gh, p.x)) : 160, gy = s ? A2H : 0; if (how === 'corner') tx = a.m[o].x > 160 ? 160 - gh : 160 + gh;
    var dx = tx - p.x, dy = gy - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1; p.vx = dx / d * sp; p.vy = dy / d * sp; p.hs = s; p.hot = 1;
  }
  // тройной борт сверху вниз: три отскока от боковых бортов (первый от ближнего), четвёртый отрезок приходит в середину нижних ворот. Борт гасит боковую скорость на 0.92, это учтено
  function a2Bank(a, p, sp) {
    var xl = A2WALL + A2PR, xr = A2W - A2WALL - A2PR, wd = xr - xl, right = p.x > 160, e = 0.92, d1 = right ? xr - p.x : p.x - xl, d4 = right ? xr - 160 : 160 - xl;
    var hx = d1 + wd / e + wd / (e * e) + d4 / (e * e * e), vy = (A2H - 5 - p.y) / hx, n = Math.sqrt(1 + vy * vy); p.vx = (right ? 1 : -1) / n * sp; p.vy = vy / n * sp; p.hs = 1; p.hot = 1;
  }
  // суперудар: включить можно, когда заряжен. Следующий удар битой в течение четырёх секунд летит в угол; не ударил, заряд остаётся
  function a2Arm(a, s) { if (a.ph === 'end' || a.sup[s] < A2SUP || a.arm[s] > 0) return false; a.arm[s] = 4; a2Ev(a, 'arm', s); return true; }
  function a2Hit(a, s, p, pre) {
    var hum = a.mode === 'pvp' || s === 0;
    if (hum && a.arm[s] > 0) { a2Shoot(a, p, s, 900, 'corner'); a.arm[s] = 0; a.sup[s] = 0; a.supN[s]++; p.sup = s + 1; a.note = { k: 'sup', s: s, t: 1.4 }; if (a.mode === 'ai') a2Emo(a, 'wow', 1.4, 'ps'); a2Ev(a, 'super', s); return; }
    if (pre > A2PRE && a.T - a.supT[s] > 0.3) {
      a.supT[s] = a.T; if (hum && a.sup[s] < A2SUP) { a.sup[s]++; if (a.sup[s] === A2SUP) a2Ev(a, 'ready', s); }
      if (a.mode === 'ai') { if (s === 1 && pre > 260 && p.y < 150) a2Emo(a, 'tease', 1.3, a.T - a.svT > 7 ? 'sv' : null); else if (s === 0 && pre > 300 && p.y > 290) { if (a.emo.t <= 0) a2Emo(a, 'wow', 0.7); a2Ev(a, 'save', 0); } }
    }
  }
  // коронный удар соперника: сначала предупреждение (шайба замирает, лицо хмурится, окрик), потом сам удар
  function a2Sig(a, dt) {
    var g = a.sig, R = A2RIV[a.riv], k = R.sig.k, m = a.m[1], p = null, i, q, sp;
    if (g.hold > 0) g.hold -= dt;
    if (g.t > 0) {
      g.t -= dt; p = g.p; if (k !== 'wall' && a.ps.indexOf(p) < 0) { g.t = 0; g.left++; g.n--; return; }
      if (k !== 'wall') { var f = Math.pow(0.002, dt); p.vx *= f; p.vy *= f; }
      if (g.t <= 0) a2Fire(a, k, p); return;
    }
    if (g.left <= 0 || a.T < g.next || a.playT < 1.2) return;
    if (k === 'wall') { p = a.ps[0]; if (!p || p.y < A2H / 2 || Math.random() > dt * 1.5) return; }
    else {
      for (i = 0; i < a.ps.length; i++) { q = a.ps[i]; sp = Math.abs(q.vx) + Math.abs(q.vy); if (q.y > A2WALL + 34 && q.y < (k === 'dash' ? 214 : k === 'bank3' ? 160 : 190) && sp < 440 && (k === 'dash' || (q.y > m.y + 6 && Math.abs(q.x - m.x) + Math.abs(q.y - m.y) < 130))) p = q; }
      if (!p || Math.random() > dt * 3) return;
    }
    g.left--; g.n++; g.t = R.sig.warn || 0.55; g.p = p; g.show = g.t + 0.9; g.next = a.T + 14 + Math.random() * 16; a2Emo(a, 'sig', g.t + 0.5, 'sg'); a2Ev(a, 'sigwarn', k);
  }
  function a2Fire(a, k, p) {
    var m = a.m[1], g = a.sig, r; g.hold = 0.5;
    if (k === 'wall') a.wall[1] = 6;
    else {
      if (p.y > A2H / 2 + 20) { g.left++; g.n--; return; }
      if (k === 'cannon') a2Shoot(a, p, 1, 860, 'mid');
      else if (k === 'babah') a2Shoot(a, p, 1, 940, 'corner');
      else if (k === 'bank3') { a2Bank(a, p, 880); g.hold = 2; }
      else if (k === 'dash') { r = a2R(a, 1); a.dash = { x: m.x, y: m.y, t: 0.3 }; m.x = m.tx = Math.max(A2WALL + r, Math.min(A2W - A2WALL - r, p.x)); m.y = m.ty = Math.max(A2WALL + r, p.y - r - A2PR - 1); a2Shoot(a, p, 1, 830, 'corner'); }
      else if (k === 'gate') { a.gate[1] = 5; a2Shoot(a, p, 1, 850, 'corner'); }
      p.sig = 1; a.hitS = 1; a.hitAt = a.T;
    }
    a2Ev(a, 'sig', k);
  }
  // один шаг игры: вынесен отдельно, чтобы его могла гонять автопроверка
  function a2Step(a, dt) {
    var s, m, k, i, j, p; a.T += dt; a.t -= dt; if (a.flash > 0) a.flash -= dt; if (a.say && (a.say.t -= dt) <= 0) a.say = null; if (a.note && (a.note.t -= dt) <= 0) a.note = null;
    if (a.emo.t > 0) a.emo.t -= dt; if (a.cheer && (a.cheer.t -= dt) <= 0) a.cheer = null; if (a.dash && (a.dash.t -= dt) <= 0) a.dash = null; if (a.sig.show > 0) a.sig.show -= dt;
    if (a.sos) { if (a.sos.d > 0) { a.sos.d -= dt; if (a.sos.d <= 0) { a.cheer = null; a2Ev(a, 'sos'); } } else if ((a.sos.t -= dt) <= 0) a.sos = null; }
    if (a.mode === 'ai') a2Bot(a, 1, dt); if (a.sim) { a2Bot(a, 0, dt); if (a.sup[0] >= A2SUP && a.arm[0] <= 0 && a.ph === 'play') a2Arm(a, 0); }
    for (s = 0; s < 2; s++) {
      m = a.m[s]; var r = a2R(a, s), x0 = A2WALL + r, x1 = A2W - A2WALL - r, y0 = s ? A2WALL + r : A2H / 2 + r, y1 = s ? A2H / 2 - r : A2H - A2WALL - r;
      var tx = Math.max(x0, Math.min(x1, m.tx)), ty = Math.max(y0, Math.min(y1, m.ty)), dx = tx - m.x, dy = ty - m.y, d = Math.sqrt(dx * dx + dy * dy), mx = 900 * dt, ox = m.x, oy = m.y;
      if (d > mx) { m.x += dx / d * mx; m.y += dy / d * mx; } else { m.x = tx; m.y = ty; }
      m.vx = (m.x - ox) / dt; m.vy = (m.y - oy) / dt;
      // выдох: палец на бите и бита стоит на месте
      var held = a.bots[s] ? a.bots[s].rest : m.id != null, slow = Math.abs(m.vx) + Math.abs(m.vy) < 30;
      if (held && slow) { a.still[s] += dt; if (a.still[s] > 1 && a.heat[s] > 0) { a.heat[s] = Math.max(0, a.heat[s] - dt * 0.5); a.cool[s] = 0.3; } } else a.still[s] = 0;
      if (a.cool[s] > 0) a.cool[s] -= dt;
    }
    if (a.ph === 'ready') { if (a.t <= 0) { a.ph = 'play'; a.playT = 0; } return; }
    if (a.ph === 'goal') { if (a.t <= 0) { if (a.sc[0] >= A2TO || a.sc[1] >= A2TO) { a.ph = 'end'; a.t = 0.8; a.emo = { k: a.sc[1] > a.sc[0] ? 'joy' : 'sad', t: 99 }; } else { a.ph = 'ready'; a.t = 0.9; a.two = 0; a.ps = [{ x: 160, y: a.serve ? 170 : 270, vx: 0, vy: 0, hs: -1 }]; } } return; }
    if (a.ph !== 'play') return;
    a.playT += dt;
    // бонусы, стена, шлагбаум, взведённый суперудар: время идёт только в игре
    for (s = 0; s < 2; s++) { if (a.big[s] > 0) a.big[s] -= dt; if (a.nar[s] > 0) a.nar[s] -= dt; if (a.wall[s] > 0) a.wall[s] -= dt; if (a.gate[s] > 0) a.gate[s] -= dt; if (a.arm[s] > 0) a.arm[s] -= dt; }
    if (a.two > 0) { a.two -= dt; if (a.two <= 0 && a.ps.length > 1) a.ps.length = 1; }
    if (a.bonOn) { if (a.bon) { a.bon.t -= dt; if (a.bon.t <= 0) { a.bon = null; a.bonT = 12 + Math.random() * 8; } } else if ((a.bonT -= dt) <= 0) { a.bon = { k: A2BK[Math.floor(Math.random() * 3)], x: 50 + Math.random() * 220, y: A2H / 2, t: 7 }; if (a.bon.k === 'two' && a.ps.length > 1) a.bon.k = 'big'; a2Ev(a, 'spawn', a.bon.k); } }
    if (a.mode === 'ai') a2Sig(a, dt);
    for (i = 0; i < a.ps.length; i++) {
      p = a.ps[i];
      for (k = 0; k < 4; k++) {
        var h = dt / 4; p.x += p.vx * h; p.y += p.vy * h;
        if (p.x < A2WALL + A2PR) { p.x = A2WALL + A2PR; p.vx = Math.abs(p.vx) * 0.92; p.wb = (p.wb || 0) + 1; } if (p.x > A2W - A2WALL - A2PR) { p.x = A2W - A2WALL - A2PR; p.vx = -Math.abs(p.vx) * 0.92; p.wb = (p.wb || 0) + 1; }
        var gT = a2Gh(a, 1), gB = a2Gh(a, 0), inT = a.gate[1] <= 0 && p.x > 160 - gT + A2PR - 2 && p.x < 160 + gT - A2PR + 2, inB = a.gate[0] <= 0 && p.x > 160 - gB + A2PR - 2 && p.x < 160 + gB - A2PR + 2;
        if (p.y < A2WALL + A2PR) { if (inT) { if (p.y < -A2PR) return a2Goal(a, 0, p); } else { p.y = A2WALL + A2PR; p.vy = Math.abs(p.vy) * 0.92; } }
        if (p.y > A2H - A2WALL - A2PR) { if (inB) { if (p.y > A2H + A2PR) return a2Goal(a, 1, p); } else { p.y = A2H - A2WALL - A2PR; p.vy = -Math.abs(p.vy) * 0.92; } }
        for (s = 0; s < 2; s++) {
          m = a.m[s]; var rr = a2R(a, s) + A2PR, ex = p.x - m.x, ey = p.y - m.y, dd = Math.sqrt(ex * ex + ey * ey);
          if (dd < rr) { if (dd < 0.01) { ex = 0; ey = s ? 1 : -1; dd = 1; } var nx = ex / dd, ny = ey / dd; p.x = m.x + nx * rr; p.y = m.y + ny * rr;
            var rv = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny; if (rv < 0) { var pre = s ? -p.vy : p.vy; p.vx -= 1.9 * rv * nx; p.vy -= 1.9 * rv * ny; a.hits++; a.hitS = s; a.hitAt = a.T; p.hs = s; p.hot = 0; p.sig = 0; p.sup = 0; p.wb = 0; if (a.T - (a.hitT || 0) > 0.08) { a.hitT = a.T; a2Ev(a, 'hit'); } a2Hit(a, s, p, pre); }
            var gl = s ? inT : inB, cx0 = Math.max(A2WALL + A2PR, Math.min(A2W - A2WALL - A2PR, p.x)), cy0 = gl ? p.y : Math.max(A2WALL + A2PR, Math.min(A2H - A2WALL - A2PR, p.y));
            if (cx0 !== p.x || cy0 !== p.y) { p.x = cx0; p.y = cy0; ex = p.x - m.x; ey = p.y - m.y; dd = Math.sqrt(ex * ex + ey * ey) || 1; if (dd < rr) { m.x = p.x - ex / dd * rr; m.y = p.y - ey / dd * rr; } } }
        }
      }
      var f = Math.pow(0.72, dt); p.vx *= f; p.vy *= f; var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy), cap = p.hot ? A2HOT : A2CAP; if (sp > cap) { p.vx *= cap / sp; p.vy *= cap / sp; } if (p.hot && sp < 500) p.hot = 0;
      // шайба задела бонус: он достаётся тому, кто ударил по ней последним
      if (a.bon && p.hs >= 0 && Math.abs(p.x - a.bon.x) < 11 + A2PR && Math.abs(p.y - a.bon.y) < 11 + A2PR) a2Take(a, p.hs, p);
    }
    // две шайбы сталкиваются как равные
    for (i = 0; i < a.ps.length; i++) for (j = i + 1; j < a.ps.length; j++) {
      var q = a.ps[i], w = a.ps[j], bx = w.x - q.x, by = w.y - q.y, bd = Math.sqrt(bx * bx + by * by);
      if (bd < 2 * A2PR && bd > 0.01) { var ux = bx / bd, uy = by / bd, rel = (w.vx - q.vx) * ux + (w.vy - q.vy) * uy; if (rel < 0) { q.vx += rel * ux; q.vy += rel * uy; w.vx -= rel * ux; w.vy -= rel * uy; } var push = (2 * A2PR - bd) / 2; q.x -= ux * push; q.y -= uy * push; w.x += ux * push; w.y += uy * push; }
    }
  }
  function a2Take(a, s, p) {
    var k = a.bon.k, bx = a.bon.x; a.bon = null; a.bonT = 18 + Math.random() * 10; a.got[s]++; a.bonN[k]++;
    if (k === 'big') a.big[s] = 8;
    else if (k === 'gate') a.nar[s] = 10;
    else { a.two = 12; a.ps.push({ x: bx > 160 ? bx - 40 : bx + 40, y: A2H / 2, vx: bx > 160 ? -60 : 60, vy: 0, hs: -1 }); }
    a.note = { k: k, s: s, t: 1.6 }; a2Ev(a, 'bonus', k);
  }
  function a2Goal(a, who, p) {
    a.sc[who]++; var lost = 1 - who, fans = a2Fans(a), n = fans.length, f1 = Math.floor(Math.random() * n), f2 = (f1 + 1 + Math.floor(Math.random() * (n - 1))) % n, ws = A2FAN[who === 0 ? 'g' : 'o'];
    a.heat[lost] = Math.min(1, a.heat[lost] + 0.34); a.serve = lost; a.who = who; a.ph = 'goal'; a.t = 1.1; a.flash = 0.5; a.ps = []; a.two = 0; a.bon = null; if (a.bonT < 5) a.bonT = 5;
    a.sup[lost] = 0; a.arm[0] = a.arm[1] = 0; if (p && p.sig && who === 1) a.sig.goal++; if (p && p.sup === who + 1) a.supG[who]++; a.lastWb = p ? p.wb || 0 : 0;
    if (a.mode === 'ai' && a.riv != null && A2RIV[a.riv]) { a.say = { x: A2RIV[a.riv][who ? 'g1' : 'g0'], t: 1.9 }; a.emo = { k: who ? 'joy' : 'mad', t: 2.2 }; }
    // болельщики кричат; нашумели: выглядывает соседка
    a.cheer = { t: 1.9, who: who, w: [[f1, ws[Math.floor(Math.random() * ws.length)]], [f2, ws[Math.floor(Math.random() * ws.length)]]] };
    a.noise++; if (!a.sos && a.noise >= 3 && (a.noise >= 6 || Math.random() < 0.4)) { a.sos = { d: 2.1, t: 2.8, n: a.sosN++ % A2FAN.sos.length }; a.noise = 0; a.sosAll++; }
    a2Ev(a, 'goal', who);
  }
  // компьютер за сторону s: встаёт между шайбой и своими воротами, бьёт, когда шайба на его половине, после удара отходит. После пропущенной сам делает выдох.
  // Стиль задаётся числами из A2RIV: кто-то стоит глубоко, кто-то лезет вперёд, кто-то бьёт в борт
  function a2Bot(a, s, dt) {
    var c = a.cfg[s], b = a.bots[s] || (a.bots[s] = { t: 0, err: 0, sd: 1 }), m = a.m[s], F = function (y) { return s ? y : A2H - y; }, p = null, i, tx, ty, g = a.sig, v = c.v; b.t -= dt; b.rest = false;
    for (i = 0; i < a.ps.length; i++) if (!p || F(a.ps[i].y) < F(p.y)) p = a.ps[i];
    if (a.ph !== 'play' || !p) { tx = 160; ty = c.gy; b.rest = a.heat[s] > 0 && Math.abs(m.x - 160) < 3; }
    else if (s === 1 && g.t > 0 && a.mode === 'ai' && A2RIV[a.riv].sig.k !== 'wall') {
      // замах перед коронным: встаёт за шайбой (Юла стоит на месте и срывается рывком)
      if (A2RIV[a.riv].sig.k === 'dash' || a.ps.indexOf(g.p) < 0) { tx = m.x; ty = m.y; } else { tx = g.p.x; ty = Math.max(A2WALL + 20, g.p.y - a2R(a, 1) - A2PR - 3); v = Math.max(v, 420); }
    }
    else {
      var py = F(p.y), my = F(m.y), pvy = s ? p.vy : -p.vy;
      if (a.heat[s] > 0.3 && py > A2H / 2 + 40 && pvy >= -40) { tx = m.x; ty = my; b.rest = true; }
      else {
        if (b.t <= 0) { b.t = c.tick + Math.random() * 0.14; b.err = (Math.random() - 0.5) * c.err; b.sd = a.m[1 - s].x > 160 ? 1 : -1; }
        var back = (a.hitS === s && a.T - a.hitAt < c.back) || (s === 1 && g.hold > 0), slowP = Math.abs(p.vx) + Math.abs(p.vy) < 60;
        if (back) { tx = 160 + (p.x - 160) * c.gk; ty = c.gy; }
        else if (py < c.zone || (py < A2H / 2 + 6 && slowP)) { if (py > my + 4) { tx = p.x + b.err * 0.4 + b.sd * c.side; ty = py + c.push; } else if (py < A2WALL + A2PR + 26) { tx = p.x; ty = py; } else { tx = p.x + (p.x < 160 ? 26 : -26); ty = Math.max(A2WALL + 20, py - 30); } }
        else { tx = 160 + (p.x - 160) * c.gk + b.err; ty = c.gy; }
      }
    }
    var lim = v * dt, dx = tx - m.x, dy = F(ty) - m.y, d = Math.sqrt(dx * dx + dy * dy); if (d > lim) { m.tx = m.x + dx / d * lim; m.ty = m.y + dy / d * lim; } else { m.tx = tx; m.ty = F(ty); }
  }
  // вратарь: рисуется один раз на свой холст, потом ставится на лёд нужного размера
  var A2KC = {}, A2IMG = {};
  // рисунки PixelLab (19 декабря): стол, лица соперников, вратари. Берутся из вшитых файлов игры; нет файла: рисует код, как раньше
  function a2Img(n) { var a = (typeof window !== 'undefined' && window.__assets) || {}; if (!a[n] || typeof Image === 'undefined') return null; if (!A2IMG[n]) { A2IMG[n] = new Image(); A2IMG[n].src = a[n]; } var i = A2IMG[n]; return i.complete && i.naturalWidth ? i : null; }
  try { ['air_table.png', 'air_keeper_red.png', 'air_keeper_blue.png'].forEach(a2Img); } catch (e) {}
  function a2Keeper(kc) {
    if (A2KC[kc]) return A2KC[kc]; var c = document.createElement('canvas'); c.width = 60; c.height = 40; var x = c.getContext('2d'), gx = 31, gy = 5;
    var kred = kc === '#e43b44', kim = a2Img(kred ? 'air_keeper_red.png' : 'air_keeper_blue.png');
    if (kim) { try { x.drawImage(kim, 0, 0); if (!kred && kc !== '#3b55b8' && /^#[0-9a-f]{6}$/i.test(kc)) { var kd = x.getImageData(0, 0, 60, 40), kq = kd.data, kr = parseInt(kc.slice(1, 3), 16), kg = parseInt(kc.slice(3, 5), 16), kb = parseInt(kc.slice(5, 7), 16), ki; for (ki = 0; ki < kq.length; ki += 4) if (kq[ki + 3] && kq[ki] === 0x3b && kq[ki + 1] === 0x55 && kq[ki + 2] === 0xb8) { kq[ki] = kr; kq[ki + 1] = kg; kq[ki + 2] = kb; } x.putImageData(kd, 0, 0); } return (A2KC[kc] = c); } catch (e) { x.clearRect(0, 0, 60, 40); } }
    function B(cl, rx, ry, w, h) { x.fillStyle = cl; x.fillRect(rx, ry, w, h); }
    B('#181425', gx - 18, gy + 6, 36, 22); B(kc, gx - 16, gy + 8, 32, 12); B('#f4f4f4', gx - 16, gy + 16, 32, 2);
    B('#181425', gx - 20, gy + 18, 13, 12); B('#f4f4f4', gx - 19, gy + 19, 11, 10); B(kc, gx - 19, gy + 22, 11, 2); B('#181425', gx + 7, gy + 18, 13, 12); B('#f4f4f4', gx + 8, gy + 19, 11, 10); B(kc, gx + 8, gy + 22, 11, 2);
    B('#181425', gx - 24, gy + 8, 8, 10); B('#c0cbdc', gx - 23, gy + 9, 6, 8); B('#181425', gx + 16, gy + 6, 9, 9); B('#b86f50', gx + 17, gy + 7, 7, 7);
    B('#181425', gx - 7, gy - 2, 14, 11); B('#f4f4f4', gx - 6, gy - 1, 12, 9); B(kc, gx - 6, gy + 1, 12, 2); B('#181425', gx - 4, gy + 4, 8, 3); B('#8b9bb4', gx - 3, gy + 5, 2, 1); B('#8b9bb4', gx + 1, gy + 5, 2, 1);
    B('#b86f50', gx - 26, gy + 16, 2, 14); B('#b86f50', gx - 30, gy + 28, 6, 3);
    return (A2KC[kc] = c);
  }
  // фигурка болельщика кодом, как ребята во дворе. x, y: точка ног. up: руки вверх
  /* рисунки PixelLab (19.12.2026): картинка из assets по имени, если она есть и загрузилась (игра отдаёт их через window.__pl2). Нет: рисуется кодом */
  function a2Pl(n) { var f = typeof window !== 'undefined' && window.__pl2 && window.__pl2.im; return f ? f(n) : null; }
  function a2Kid(B, f, x, y, t, ph, up) {
    var s = f.big || 0, sm = f.small ? 1 : 0, bw = 12 + s * 2 - sm * 2, x0 = Math.round(x - bw / 2), legs = 5 + s - sm * 2, coatH = 12 + s * 2 - sm * 2, hw = 10 + s - sm, hh = 9 + s - sm, cx = Math.round(x);
    var blink = ((t + ph * 3) % 3.4) < 0.13, coatTop = y - 4 - legs - coatH, headTop = coatTop - hh + 1, hx = Math.round(x - hw / 2), ey = headTop + 4 + (s ? 1 : 0);
    B(f.boots, x0 + 1, y - 4, 4 + s, 4); B(f.boots, x0 + bw - 5 - s, y - 4, 4 + s, 4);
    B(f.pants, x0 + 2, y - 4 - legs, 3 + s, legs); B(f.pants, x0 + bw - 5 - s, y - 4 - legs, 3 + s, legs);
    if (up) { B(f.coat2, x0 - 3, coatTop - 5, 3, 8); B(f.mit, x0 - 3, coatTop - 8, 3, 3); B(f.coat2, x0 + bw, coatTop - 5, 3, 8); B(f.mit, x0 + bw, coatTop - 8, 3, 3); }
    else { B(f.coat2, x0 - 2, coatTop + 1, 3, coatH - 4); B(f.mit, x0 - 2, coatTop + coatH - 3, 3, 3); B(f.coat2, x0 + bw - 1, coatTop + 1, 3, coatH - 4); B(f.mit, x0 + bw - 1, coatTop + coatH - 3, 3, 3); }
    B(f.coat, x0, coatTop, bw, coatH); B(f.coat2, x0, coatTop + coatH - 2, bw, 2); B(f.coat2, cx, coatTop + 2, 1, coatH - 4);
    B(f.scarf, x0 + 1, coatTop - 1, bw - 2, 3); B(f.scarf, x0 + 2, coatTop + 2, 3, 4); if (f.stripe) { B('#ffffff', x0 + 3, coatTop - 1, 2, 3); B('#ffffff', x0 + 8, coatTop - 1, 2, 3); B('#ffffff', x0 + 2, coatTop + 3, 3, 1); }
    if (f.braids) { B(f.hair, hx - 2, headTop + 4, 2, 9); B(f.hair, hx + hw, headTop + 4, 2, 9); B('#fee761', hx - 2, headTop + 11, 2, 1); B('#fee761', hx + hw, headTop + 11, 2, 1); }
    B('#e8b796', hx, headTop, hw, hh); B('#e4a672', hx, headTop + hh - 1, hw, 1);
    B('#181425', hx + 2, ey, 2, blink ? 1 : 2); B('#181425', hx + hw - 4, ey, 2, blink ? 1 : 2); B('#f6757a', hx + 1, ey + 2, 1, 1); B('#f6757a', hx + hw - 2, ey + 2, 1, 1);
    if (up) B('#a22633', cx - 1, ey + 3, 3, 1 + Math.floor(t * 7) % 2); else if (f.grin) { B('#ffffff', cx - 3, ey + 3, 6, 2); B('#a22633', cx - 3, ey + 5, 6, 1); } else B('#733e39', cx - 2, ey + 3, 4, 1);
    if (f.hat === 'none') { B(f.hair, hx - 1, headTop - 3, hw + 2, 5); B(f.hair, hx - 1, headTop + 2, 2, 3); B(f.hair, hx + hw - 1, headTop + 2, 2, 3); B(f.hair, hx + 1, headTop - 5, 3, 2); B(f.hair, hx + 5, headTop - 6, 3, 3); B(f.hair, hx + 9, headTop - 4, 2, 1); }
    else if (f.hat === 'ush') { B(f.hatc, hx - 1, headTop - 3, hw + 2, 5); B(f.hat2, hx + 1, headTop - 1, hw - 2, 2); B(f.hatc, hx - 2, headTop + 1, 2, 7); B(f.hatc, hx + hw, headTop + 1, 2, 7); B(f.hair, hx, headTop + 2, hw, 1); }
    else { B(f.hair, hx, headTop + 2, hw, 1); B(f.hatc, hx - 1, headTop - 3, hw + 2, 4); B(f.hat2, hx - 1, headTop + 1, hw + 2, 2); B(f.hat2, cx - 2, headTop - 6, 4, 3); B(f.hatc, cx - 1, headTop - 6, 2, 1); }
  }
  // лицо соперника над столом: бюст кодом. e: norm, hot, joy, mad, tease, sig, wow, sad. x середина, y низ плеч
  // лицо соперника рисунком 48 на 48 (середина по x, низ плеч на точке y). x2d: холст; нет файла: лицо из кода
  function a2FaceArt(x2d, B, R, x, y, e, t) {
    var im = R && R.id ? (a2Img('air_face_' + R.id + '_' + e + '.png') || a2Img('air_face_' + R.id + '_norm.png')) : null; if (!im) return a2Face(B, R.fig, x, y, e, t);
    x = Math.round(x) + (e === 'mad' ? (Math.floor(t * 14) % 2 ? 1 : -1) : 0); y = Math.round(y) + (e === 'joy' && Math.floor(t * 6) % 2 ? -2 : 0);
    if (e === 'sig' && Math.floor(t * 12) % 2) B('#fee761', x - 20, y - 48, 40, 48);
    x2d.drawImage(im, x - 24, y - 47);
  }
  function a2Face(B, f, x, y, e, t) {
    x = Math.round(x) + (e === 'mad' ? (Math.floor(t * 14) % 2 ? 1 : -1) : 0); y = Math.round(y) + (e === 'joy' && Math.floor(t * 6) % 2 ? -2 : 0);
    var hw = 26, hh = 24, hx = x - 13, hy = y - 10 - hh, ey = hy + 10, eL = hx + 5, eR = hx + hw - 9, dk = '#181425', skin = e === 'mad' ? '#f0a58c' : '#e8b796', i, blink = (t % 3.1) < 0.12;
    if (e === 'sig' && Math.floor(t * 12) % 2) { B('#fee761', hx - 5, hy - 14, hw + 10, hh + 20); }
    B(dk, x - 23, y - 12, 46, 12); B(f.coat, x - 22, y - 11, 44, 11); B(f.coat2, x - 22, y - 3, 44, 3); B(f.coat2, x, y - 8, 1, 8);
    if (f.braids) { B(f.hair, hx - 4, hy + 10, 4, 20); B(f.hair, hx + hw, hy + 10, 4, 20); B('#fee761', hx - 4, hy + 26, 4, 2); B('#fee761', hx + hw, hy + 26, 4, 2); }
    B(dk, hx - 1, hy - 1, hw + 2, hh + 2); B(skin, hx, hy, hw, hh); B('#e4a672', hx, hy + hh - 2, hw, 2);
    if (f.hat === 'none') { B(f.hair, hx - 2, hy - 6, hw + 4, 9); B(f.hair, hx - 2, hy + 3, 4, 6); B(f.hair, hx + hw - 2, hy + 3, 4, 6); B(f.hair, hx + 3, hy - 10, 6, 4); B(f.hair, hx + 12, hy - 12, 6, 6); B(f.hair, hx + 21, hy - 9, 4, 3); }
    else if (f.hat === 'ush') { B(f.hatc, hx - 2, hy - 7, hw + 4, 11); B(f.hat2, hx + 3, hy - 3, hw - 6, 4); B(f.hatc, hx - 5, hy + 2, 5, 16); B(f.hatc, hx + hw, hy + 2, 5, 16); B(f.hair, hx, hy + 4, hw, 2); }
    else { B(f.hair, hx, hy + 5, hw, 2); B(f.hatc, hx - 2, hy - 7, hw + 4, 9); B(f.hat2, hx - 2, hy + 1, hw + 4, 4); B(f.hat2, x - 4, hy - 13, 8, 6); B(f.hatc, x - 2, hy - 13, 4, 2); }
    B(f.scarf, x - 14, y - 10, 28, 5); B(f.scarf, x - 10, y - 5, 6, 4); if (f.stripe) for (i = 0; i < 4; i++) B('#ffffff', x - 12 + i * 7, y - 10, 3, 5);
    B('#f6757a', hx + 2, ey + 6, 3, 2); B('#f6757a', hx + hw - 5, ey + 6, 3, 2);
    function eyes(h, w) { [eL, eR].forEach(function (q) { B(dk, q, ey + (4 - h), w || 4, h); if (h > 2) B('#ffffff', q, ey + (4 - h), 1, 1); }); }
    if (e === 'joy') { [eL, eR].forEach(function (q) { B(dk, q + 1, ey, 2, 1); B(dk, q, ey + 1, 1, 2); B(dk, q + 3, ey + 1, 1, 2); }); B('#a22633', x - 6, ey + 8, 12, 6); B('#ffffff', x - 6, ey + 8, 12, 2); B('#f6757a', x - 3, ey + 12, 6, 2); }
    else if (e === 'mad') { eyes(3); B(dk, eL - 1, ey - 3, 3, 2); B(dk, eL + 2, ey - 2, 3, 2); B(dk, eR + 2, ey - 3, 3, 2); B(dk, eR - 1, ey - 2, 3, 2); B('#733e39', x - 5, ey + 10, 10, 2); B('#733e39', x - 6, ey + 12, 2, 2); B('#733e39', x + 4, ey + 12, 2, 2);
      var st = Math.floor(t * 10) % 5; B('#ffffff', hx - 7, hy - 2 - st, 3, 3); B('#ffffff', hx + hw + 4, hy - 4 - st, 3, 3); }
    else if (e === 'tease') { B(dk, eL, ey + 2, 4, 1); B(dk, eR, ey, 4, 4); B('#ffffff', eR, ey, 1, 1); B('#733e39', x - 5, ey + 9, 10, 2); B('#f6757a', x - 1, ey + 11, 5, 4 + Math.floor(t * 8) % 2); B('#e43b44', x + 1, ey + 11, 1, 3); }
    else if (e === 'sig') { B(dk, eL - 1, ey - 1, 6, 2); B(dk, eR - 1, ey - 1, 6, 2); eyes(2); B('#733e39', x - 3, ey + 10, 6, 2); }
    else if (e === 'wow') { [eL, eR].forEach(function (q) { B('#ffffff', q - 1, ey - 1, 6, 6); B(dk, q + 1, ey + 1, 2, 3); }); B('#733e39', x - 2, ey + 9, 5, 5); B('#a22633', x - 1, ey + 10, 3, 3); }
    else if (e === 'sad') { eyes(3); B(dk, eL + 2, ey - 3, 3, 2); B(dk, eL - 1, ey - 2, 3, 2); B(dk, eR - 1, ey - 3, 3, 2); B(dk, eR + 2, ey - 2, 3, 2); B('#733e39', x - 4, ey + 10, 8, 2); B('#733e39', x - 5, ey + 12, 2, 1); B('#733e39', x + 3, ey + 12, 2, 1); B('#2ce8f5', eL + 1, ey + 5 + Math.floor(t * 6) % 3, 2, 3); }
    else { if (blink) { B(dk, eL, ey + 2, 4, 1); B(dk, eR, ey + 2, 4, 1); } else eyes(4); if (f.grin) { B('#ffffff', x - 5, ey + 9, 10, 3); B('#a22633', x - 5, ey + 12, 10, 1); } else B('#733e39', x - 4, ey + 10, 8, 2);
      if (e === 'hot') B('#2ce8f5', hx + hw - 2, hy + 3 + Math.floor(t * 8) % 6, 2, 3); }
    if (f.mus) { B('#733e39', x - 6, ey + 7, 5, 1); B('#733e39', x + 1, ey + 7, 5, 1); }
  }
  function a2Paint(a, c, tr) {
    var x = c.getContext('2d'), ai = a.mode === 'ai', R = ai ? A2RIV[a.riv] : null, col = ['#e43b44', R ? R.col : '#3b55b8'], s, i, two = a.mode === 'pvp', vt = a.vt, vb = a.vb, nm = a.names || ['КРАСНЫЙ', 'СИНИЙ'];
    x.setTransform(2, 0, 0, 2, 0, vt * 2); x.imageSmoothingEnabled = false;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), w, h); }
    function disc(cl, cx0, cy0, r) { r = Math.round(r); for (var yy = -r; yy <= r; yy++) { var w = Math.round(Math.sqrt(r * r - yy * yy)); B(cl, cx0 - w, cy0 + yy, w * 2, 1); } }
    function tx(t, px, py, cl, flip, sz, al) { x.save(); x.translate(px, py); if (flip) x.rotate(Math.PI); x.font = (sz || 8) + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillStyle = cl; x.fillText(t, 0, 0); x.restore(); }
    function tw(t, sz) { x.save(); x.font = (sz || 6) + 'px "Press Start 2P", monospace'; var w = Math.ceil(x.measureText(t).width); x.restore(); return w; }
    function plate(t, px, py, cl, flip, sz, bg) { var w = tw(t, sz || 6) + 12; px = Math.max(w / 2 + 2, Math.min(A2W - w / 2 - 2, px)); B(bg || 'rgba(24,20,37,.88)', px - w / 2, py - 8, w, 16); tx(t, px, py + 1, cl, flip, sz || 6); }
    function ring(cl, cx0, cy0, r, lw) { x.strokeStyle = cl; x.lineWidth = lw || 2; x.beginPath(); x.arc(cx0, cy0, r, 0, 6.3); x.stroke(); }
    // ---------- подъезд над столом: побелка, крашеная панель, почтовые ящики, батарея, дверь соседки ----------
    var fans = a2Fans(a), sosOn = a.sos && a.sos.d <= 0, T = a.T;
    B('#c0cbdc', 0, -vt, A2W, vt); B('#aab7cc', 0, -vt, A2W, 3); for (i = 0; i < 7; i++) B('#aab7cc', (i * 97) % 300 + 6, -vt + 8 + (i * 31) % Math.max(8, vt - 60), 10 + (i * 5) % 9, 1);
    B('#265c42', 0, -42, A2W, 42); B('#3e8948', 0, -42, A2W, 2); B('#1e4a36', 0, -6, A2W, 6); B('#181425', 0, -1, A2W, 1);
    if (!two) { B('#3a4466', 108, -68, 46, 20); for (i = 0; i < 4; i++) { B('#5a6988', 110 + i * 11, -66, 9, 16); B('#181425', 112 + i * 11, -62, 5, 1); B('#c0cbdc', 113 + i * 11, -56, 3, 2); } }
    B('#5a6988', 116, -28, 34, 3); for (i = 0; i < 6; i++) { B('#8b9bb4', 117 + i * 6, -26, 4, 18); B('#c0cbdc', 117 + i * 6, -26, 1, 18); } B('#5a6988', 114, -12, 2, 12);
    B('#733e39', 280, -56, 36, 56); B(sosOn ? '#181425' : '#b86f50', 283, -53, 30, 53);
    if (!sosOn) { B('#a05a40', 286, -49, 24, 18); B('#a05a40', 286, -27, 24, 22); B('#fee761', 307, -28, 3, 3); B('#181425', 297, -40, 2, 2); B('#fee761', 294, -51, 8, 1); }
    else { var wg = Math.floor(T * 9) % 2; B('#b86f50', 307, -53, 6, 53);
      B('#b55088', 286, -30, 18, 30); B('#68386c', 286, -30, 18, 2); B('#f6757a', 293, -24, 4, 24); B('#e8b796', 288, -43, 14, 13); B('#e4a672', 288, -32, 14, 2);
      for (i = 0; i < 3; i++) { B('#f6757a', 288 + i * 5, -47, 4, 5); B('#ffffff', 289 + i * 5, -46, 2, 1); }
      B('#181425', 290, -39, 2, 2); B('#181425', 297, -39, 2, 2); B('#181425', 289, -41, 4, 1); B('#181425', 296, -41, 4, 1); B('#a22633', 292, -35, 6, 2 + wg);
      B('#b55088', 280 - wg, -30, 6, 4); B('#e8b796', 277 - wg, -34 - wg, 5, 5); }
    // болельщики
    var fanArt = !!a2Pl('air_fan_shtanga_a.png'), slots = two ? [34, 78, 160, 204, 248] : fans.length > 4 ? (fanArt ? [136, 166, 196, 226, 256] : [166, 189, 212, 235, 258]) : (fanArt ? [166, 196, 226, 256] : [172, 200, 228, 256]), cw = a.cheer; /* рисунки болельщиков шире фигурок кода: шаг мест 30 */
    for (i = 0; i < fans.length; i++) { var jp = cw && !sosOn ? Math.max(0, Math.sin(cw.t * 11 + i * 1.7)) * 4 : 0; var fi = a2Pl('air_fan_' + A2RIV[fans[i]].id + (cw && !sosOn ? '_b' : '_a') + '.png'); if (fi) x.drawImage(fi, slots[i] - 20, -1 - Math.round(jp) - fi.naturalHeight); else a2Kid(B, A2RIV[fans[i]].fig, slots[i], -1 - Math.round(jp), T, i * 0.9, !!cw && !sosOn); }
    if (R) a2FaceArt(x, B, R, 70, -1, a.emo.t > 0 ? a.emo.k : a.heat[1] > 0.6 ? 'hot' : 'norm', T);
    if (two && a.wins) { plate(tr(nm[0]) + ' ' + a.wins[0] + ' : ' + a.wins[1] + ' ' + tr(nm[1]), 160, -vt + 16, '#ffffff', false, 6); tx(tr('ДО 3 ПОБЕД'), 160, -vt + 31, '#3a4466', false, 6); }
    if (cw && !sosOn) for (i = 0; i < cw.w.length; i++) plate(tr(cw.w[i][1]), slots[cw.w[i][0] % slots.length], -52 - i * 9, cw.who === 0 || two ? '#fee761' : '#c0cbdc', false, 6);
    if (sosOn) { var sl = a2Wrap(tr(A2FAN.sos[a.sos.n]), 14), sw = 0, sh = sl.length * 9 + 6; for (i = 0; i < sl.length; i++) sw = Math.max(sw, tw(sl[i], 6)); sw += 10; var sx = 276 - sw, sy = -50;
      B('#181425', sx - 1, sy - 1, sw + 2, sh + 2); B('#ffffff', sx, sy, sw, sh); B('#ffffff', 276, sy + 6, 5, 3); for (i = 0; i < sl.length; i++) tx(sl[i], sx + sw / 2, sy + 8 + i * 9, '#a22633', false, 6); plate(tr(A2FAN.hush), slots[0], -50, '#c0cbdc', false, 6); }
    // реплика соперника: пузырь справа от лица
    if (R && a.say && a.ph !== 'end') { var ls = a2Wrap(tr(a.say.x), 22), bw2 = 0, bh = ls.length * 9 + 7, by2 = -34 - bh; for (i = 0; i < ls.length; i++) bw2 = Math.max(bw2, tw(ls[i], 6)); bw2 += 10;
      B('#181425', 103, by2 - 1, bw2 + 2, bh + 2); B('#ffffff', 104, by2, bw2, bh); B('#181425', 97, by2 + bh - 9, 7, 5); B('#ffffff', 99, by2 + bh - 8, 6, 3); for (i = 0; i < ls.length; i++) tx(ls[i], 109, by2 + 8 + i * 9, '#181425', false, 6, 'left'); }
    // ---------- стол: лёд, сугробы вместо бортов, ворота из двух ботинок ----------
    var tbl = a2Img('air_table.png'); if (tbl) x.drawImage(tbl, 0, 0, A2W, A2H); else {
    B('#dfe9f5', 0, 0, A2W, A2H); for (i = 0; i < 26; i++) B('#cfdcec', (i * 71) % 300 + 10, (i * 113) % 420 + 10, 14 + (i * 7) % 22, 1);
    B('#e43b44', A2WALL, A2H / 2 - 1, A2W - 2 * A2WALL, 2); x.strokeStyle = '#8fb8e0'; x.lineWidth = 2; x.beginPath(); x.arc(160, A2H / 2, 34, 0, 6.3); x.stroke();
    x.beginPath(); x.arc(160, A2WALL, 48, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(160, A2H - A2WALL, 48, Math.PI, 0); x.stroke();
    B('#ffffff', 0, 0, A2W, A2WALL); B('#ffffff', 0, A2H - A2WALL, A2W, A2WALL); B('#ffffff', 0, 0, A2WALL, A2H); B('#ffffff', A2W - A2WALL, 0, A2WALL, A2H);
    for (i = 0; i < 22; i++) { B('#c0cbdc', i * 15 + 3, A2WALL - 2, 9, 2); B('#c0cbdc', i * 15 + 6, A2H - A2WALL, 9, 2); B('#c0cbdc', A2WALL - 2, i * 21 + 4, 2, 12); B('#c0cbdc', A2W - A2WALL, i * 21 + 9, 2, 12); }
    }
    // ---------- пол под столом: сюда уходит палец нижнего игрока ----------
    B('#262b44', 0, A2H, A2W, vb); for (i = 0; i < 12; i++) for (s = 0; s * 28 < vb; s++) if ((i + s) % 2) B('#2e3552', i * 28 - 8, A2H + s * 28, 28, 28); B('#181425', 0, A2H, A2W, 2);
    if (!two && a.off > 0 && a.m[0].id == null && a.T < 6) tx(tr('ПАЛЕЦ ТУТ, БИТА ВЫШЕ'), 160, A2H + Math.min(vb / 2 + 1, 22), '#8b9bb4', false, 6);
    for (s = 0; s < 2; s++) { var gh = a2Gh(a, s), gy = s ? 0 : A2H - A2WALL, g0 = 160 - gh, g1 = 160 + gh;
      B('#181425', g0, gy, g1 - g0, A2WALL);
      if (gh < A2GH) { B('#fee761', 160 - A2GH, gy + (s ? A2WALL - 2 : 0), A2GH - gh, 2); B('#fee761', g1, gy + (s ? A2WALL - 2 : 0), A2GH - gh, 2); }
      [[g0 - 8, gy + 1], [g1, gy + 1]].forEach(function (q) { B('#181425', q[0], q[1], 8, 8); B('#733e39', q[0] + 1, q[1] + 1, 6, 6); B('#b86f50', q[0] + 1, q[1] + 1, 6, 2); });
      // шлагбаум: полосатая перекладина закрывает ворота
      if (a.gate[s] > 0 && (a.gate[s] > 1 || Math.sin(T * 24) > 0)) { var by3 = s ? A2WALL - 3 : A2H - A2WALL - 3; B('#181425', g0 - 9, by3 - 1, g1 - g0 + 18, 8); for (i = 0; i * 10 < g1 - g0 + 16; i++) B(i % 2 ? '#ffffff' : '#e43b44', g0 - 8 + i * 10, by3, Math.min(10, g1 + 8 - (g0 - 8 + i * 10)), 6); } }
    if (a.flash > 0) { x.globalAlpha = Math.min(0.5, a.flash); B(col[a.who], 0, 0, A2W, A2H); x.globalAlpha = 1; }
    // шкала головы, счёт, суперудар и свой бонус у каждого игрока со своей стороны
    for (s = 0; s < 2; s++) {
      var hy = s ? 16 : A2H - 22, h = a.heat[s], hc = h > 0.66 ? '#e43b44' : h > 0.3 ? '#feae34' : '#2ce8f5', fl = !!s && two;
      B('#181425', s ? 228 : 14, hy, 78, 6); B(hc, s ? 229 + Math.round(76 * (1 - h)) : 15, hy + 1, Math.round(76 * h), 4);
      tx(tr(a.cool[s] > 0 ? 'ВЫДОХ' : h > 0.66 ? 'ГОЛОВА КИПИТ' : h > 0.05 ? 'ГОЛОВА ГРЕЕТСЯ' : 'ГОЛОВА ХОЛОДНАЯ'), s ? 306 : 14, s ? 30 : A2H - 30, a.cool[s] > 0 ? '#0099db' : '#5a6988', fl, 6, s ? (fl ? 'left' : 'right') : 'left');
      tx(String(a.sc[s]), s ? 30 : A2W - 30, s ? A2H / 2 - 26 : A2H / 2 + 26, col[s], fl, 24);
      var bt = a.big[s] > 0 ? tr('БИТА БОЛЬШЕ') + ' ' + Math.ceil(a.big[s]) : a.wall[s] > 0 ? tr('СТЕНА') + ' ' + Math.ceil(a.wall[s]) : '', gt = a.nar[s] > 0 ? tr('ВОРОТА УЖЕ') + ' ' + Math.ceil(a.nar[s]) : '';
      if (bt) tx(bt, s ? 14 : A2W - 14, s ? 44 : A2H - 44, '#b86f50', fl, 6, s ? (fl ? 'right' : 'left') : 'right');
      if (gt) tx(gt, s ? 14 : A2W - 14, s ? (bt ? 56 : 44) : A2H - (bt ? 56 : 44), '#b86f50', fl, 6, s ? (fl ? 'right' : 'left') : 'right');
      if (two || s === 0) { var rdy = a.sup[s] >= A2SUP, on = a.arm[s] > 0, py0 = s ? 38 : A2H - 46, bk = Math.sin(T * 12) > 0;
        for (i = 0; i < A2SUP; i++) { var qx = s ? 299 - i * 9 : 14 + i * 9; B('#181425', qx, py0, 8, 6); if (i < a.sup[s]) B(on ? (bk ? '#e43b44' : '#fee761') : rdy ? (bk ? '#fee761' : '#feae34') : '#feae34', qx + 1, py0 + 1, 6, 4); }
        if (rdy) tx(tr(on ? 'СУПЕР ВКЛЮЧЁН' : 'СУПЕР: ДВА ТАПА'), s ? 306 : 14, s ? 52 : A2H - 54, on ? '#e43b44' : bk ? '#b86f50' : '#181425', fl, 6, s ? (fl ? 'left' : 'right') : 'left'); }
      else { var left = a.sig.left; tx(tr('КОРОННЫЙ') + ' x' + left, 306, 42, left ? '#b86f50' : '#aab7cc', false, 6, 'right'); }
    }
    if (R) { tx(tr(R.name), 14, 19, R.col === '#feae34' ? '#b86f50' : R.col, false, 7, 'left'); tx(tr('ТЫ'), A2W - 14, A2H - 19, col[0], false, 7, 'right'); }
    else { tx(tr(nm[0]), A2W - 14, A2H - 19, col[0], false, 7, 'right'); tx(tr(nm[1]), 14, 19, col[1], true, 7, 'right'); }
    // бонус на средней линии
    if (a.bon) { var bb = a.bon, pu = Math.sin(a.T * 7) > 0 ? 1 : 0, bl = bb.t < 2 && Math.sin(a.T * 22) > 0;
      var bi = a2Pl('air_bon_' + bb.k + '.png'); if (!bl && bi) { if (pu) B('#fee761', bb.x - 13, bb.y - 13, 26, 26); x.drawImage(bi, bb.x - 12, bb.y - 12); }
      else if (!bl) { B('#181425', bb.x - 12 - pu, bb.y - 12 - pu, 24 + 2 * pu, 24 + 2 * pu); B('#fee761', bb.x - 10, bb.y - 10, 20, 20); B('#181425', bb.x - 8, bb.y - 8, 16, 16);
        if (bb.k === 'two') { disc('#fee761', bb.x - 3, bb.y + 2, 3); disc('#ffffff', bb.x + 4, bb.y - 3, 3); }
        else if (bb.k === 'big') { disc('#fee761', bb.x, bb.y, 6); B('#181425', bb.x - 3, bb.y - 1, 6, 2); B('#181425', bb.x - 1, bb.y - 3, 2, 6); }
        else { B('#fee761', bb.x - 6, bb.y - 5, 2, 10); B('#fee761', bb.x + 4, bb.y - 5, 2, 10); B('#ffffff', bb.x - 3, bb.y - 1, 2, 2); B('#ffffff', bb.x + 1, bb.y - 1, 2, 2); } } }
    // след рывка Юлы
    if (a.dash) { var dm = a.m[1]; for (i = 1; i <= 3; i++) { x.globalAlpha = 0.14 * i * (a.dash.t / 0.3); disc(col[1], a.dash.x + (dm.x - a.dash.x) * i / 4, a.dash.y + (dm.y - a.dash.y) * i / 4, a2R(a, 1)); } x.globalAlpha = 1; }
    // игроки: два вратаря вместо бит. Размер вратаря равен кругу, которым он отбивает шайбу: голова греется, вратарь меньше
    for (s = 0; s < 2; s++) { var m = a.m[s], r = a2R(a, s); x.globalAlpha = 0.22; disc('#181425', m.x + 1, m.y + 2, r); x.globalAlpha = 1;
      var k = (2 * r + 10) / 56, g = a2Keeper(col[s]); x.save(); x.translate(Math.round(m.x), Math.round(m.y)); if (s) x.rotate(Math.PI); x.drawImage(g, 0, 0, 60, 40, -30 * k, -19 * k, 60 * k, 40 * k); x.restore();
      if (a.big[s] > 0) ring('#fee761', m.x, m.y, r + 2);
      if (a.wall[s] > 0) { ring(col[s], m.x, m.y, r + 1, 3); ring('#181425', m.x, m.y, r + 3, 1); }
      if (a.arm[s] > 0) ring(Math.sin(T * 20) > 0 ? '#e43b44' : '#fee761', m.x, m.y, r + 4 + Math.sin(T * 14) * 2, 3);
      else if (a.sup[s] >= A2SUP && (two || s === 0) && Math.sin(T * 8) > 0) ring('#feae34', m.x, m.y, r + 3, 1);
      if (s === 1 && ai && a.sig.t > 0) ring(Math.sin(T * 30) > 0 ? '#e43b44' : '#fee761', m.x, m.y, r + 4 + (1 - a.sig.t) * 6, 3);
      if (a.cool[s] > 0) ring('#2ce8f5', m.x, m.y, r + 5 + (0.3 - a.cool[s]) * 20); }
    for (i = 0; i < a.ps.length; i++) { var p = a.ps[i]; if (i > 0 && a.two < 2 && Math.sin(a.T * 22) > 0) continue;
      if (p.hot) { for (s = 1; s <= 3; s++) { x.globalAlpha = 0.3 - s * 0.07; disc('#feae34', p.x - p.vx * 0.012 * s, p.y - p.vy * 0.012 * s, A2PR - s); } x.globalAlpha = 1; }
      x.globalAlpha = 0.25; disc('#181425', p.x + 1, p.y + 2, A2PR); x.globalAlpha = 1; disc('#181425', p.x, p.y, A2PR); if (!p.hot && !i && (typeof window !== 'undefined' && typeof window.__ceGold === 'function' && window.__ceGold())) { disc('#feae34', p.x, p.y - 1, A2PR - 2); disc('#fee761', p.x - 1, p.y - 2, A2PR - 5); B('#ffffff', p.x - 4, p.y - 5, 2, 2); } /* подарок первому составу: золотая шайба, только внешний вид */ else disc(p.hot ? '#fee761' : i ? '#b86f50' : '#3a4466', p.x, p.y - 1, A2PR - 2); }
    var first = a.sc[0] + a.sc[1] === 0, rt = tr(first ? 'ДО ПЯТИ' : 'ИГРАЕМ');
    if (a.ph === 'ready') { tx(rt, 160, A2H / 2 + 52, '#181425', false, 10); if (two) tx(rt, 160, A2H / 2 - 52, '#181425', true, 10); }
    if (a.ph === 'goal') { tx(tr('ГОЛ'), 160, A2H / 2 + 52, col[a.who], false, 16); if (two) tx(tr('ГОЛ'), 160, A2H / 2 - 52, col[a.who], true, 16); }
    if (a.note && a.ph === 'play') { var nt = tr(A2NOTE[a.note.k]), ns = a.note.s; if (two) { var nc = ns ? '#8fb8e0' : '#ff8a8f'; plate(nt, 160, A2H / 2 + 26, nc, false, 7); plate(nt, 160, A2H / 2 - 26, nc, true, 7); } else plate(nt + (a.note.k === 'two' ? '' : ': ' + tr(ns ? R.name : 'ТЫ')), 160, ns ? A2H / 2 - 26 : A2H / 2 + 26, '#fee761', false, 7); }
    // предупреждение о коронном ударе
    if (R && a.sig.show > 0 && a.ph === 'play') { var wn = a.sig.t > 0; if (wn) { x.globalAlpha = 0.16 + 0.1 * Math.sin(T * 30); B('#e43b44', A2WALL, A2WALL, A2W - 2 * A2WALL, A2H / 2 - A2WALL); x.globalAlpha = 1; } plate(tr(R.sig.name) + '!', 160, 132, wn && Math.sin(T * 30) > 0 ? '#ffffff' : '#fee761', false, 9, wn ? 'rgba(162,38,51,.95)' : null); }
    // где палец: кольцо под битой и ниточка к ней
    for (s = 0; s < 2; s++) { var mm = a.m[s]; if (mm.id != null && mm.touch && a.off > 0 && mm.fx != null) { x.globalAlpha = 0.5; ring('#ffffff', mm.fx, mm.fy, 9, 2); ring('#181425', mm.fx, mm.fy, 11, 1); for (i = 1; i < 4; i++) B('#181425', mm.fx + (mm.x - mm.fx) * i / 4 - 1, mm.fy + (mm.y - mm.fy) * i / 4 - 1, 2, 2); x.globalAlpha = 1; } }
    if (a.ph === 'end') { x.fillStyle = 'rgba(24,20,37,.92)'; x.fillRect(0, 150, A2W, 140); var w = a.sc[0] > a.sc[1] ? 0 : 1; tx(R ? (w ? tr('ПОБЕДА: ') + tr(R.name) : tr('ТЫ ПОБЕДИЛ')) : tr('ПАРТИЯ: ') + tr(nm[w]), 160, 200, w && R && R.boss ? '#feae34' : col[w] === '#3b55b8' ? '#8fb8e0' : col[w], false, R ? 12 : 9); tx(a.sc[0] + ' : ' + a.sc[1], 160, 232, '#ffffff', false, 20); tx(tr('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ'), 160, 268, '#8b9bb4', false, 7); }
  }
  var A2CSS = '.a2{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;background:#181425;color:#fff;font:19px/1.12 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;-webkit-user-select:none;user-select:none}' +
    '.a2 *{box-sizing:border-box}.a2-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:9px}.a2-foot{flex:none;padding:8px 14px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:7px;border-top:3px solid #3a4466;background:#262b44}' +
    '.a2-tag{align-self:flex-start;background:#fee761;color:#181425;font:8px "Press Start 2P",monospace;padding:5px 7px}.a2 h1{font:14px/1.35 "Press Start 2P",monospace;margin:0;color:#fee761}.a2 h2{font:9px/1.3 "Press Start 2P",monospace;margin:0 0 6px;color:#c0cbdc}.a2 p{margin:0;color:#c0cbdc}' +
    '.a2-panel{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:10px 12px}.a2-panel--hot{box-shadow:inset 0 0 0 2px #e43b44}.a2-note{color:#8b9bb4!important;font-size:17px}' +
    '.a2-btn{min-height:54px;border:0;background:#fee761;color:#181425;font:11px/1.3 "Press Start 2P",monospace;box-shadow:inset 0 -5px 0 #feae34;cursor:pointer;padding:6px 8px}.a2-btn:disabled{opacity:.5}.a2-opt{min-height:42px;border:0;background:#181425;color:#fff;box-shadow:inset 0 0 0 2px #5a6988;font:18px "Handjet","Arial Narrow",sans-serif;letter-spacing:.04em;cursor:pointer;padding:0 2px}' +
    '.a2-row{display:flex;gap:7px}.a2-row>*{flex:1 1 0;min-width:0}' +
    '.a2-riv{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;border:0;background:#262b44;color:#fff;box-shadow:inset 0 0 0 2px #3a4466;padding:8px 10px;font:inherit;letter-spacing:inherit;min-height:56px}' +
    '.a2-riv i{width:34px;height:34px;display:flex;align-items:center;justify-content:center;font:12px "Press Start 2P",monospace;font-style:normal;color:#fff;box-shadow:inset 0 0 0 3px #181425}.a2-riv b{display:block;font:10px/1.3 "Press Start 2P",monospace;font-weight:400}.a2-riv span{display:block;color:#c0cbdc;font-size:17px;line-height:1.05}' +
    '.a2-riv em{font:7px/1.4 "Press Start 2P",monospace;font-style:normal;padding:4px 5px;background:#181425;color:#8b9bb4;text-align:center;white-space:nowrap}.a2-riv.is-now{box-shadow:inset 0 0 0 3px #fee761}.a2-riv.is-now em{background:#fee761;color:#181425}.a2-riv.is-won em{color:#63c74d}.a2-riv.is-lock{opacity:.55}.a2-riv[data-a2]{cursor:pointer}' +
    '.a2-riv.is-boss{box-shadow:inset 0 0 0 3px #feae34;background:#3a2a3a}.a2-riv.is-boss i{color:#181425}.a2-riv.is-boss em{background:#feae34;color:#181425}.a2-riv.is-boss.is-won em{background:#181425;color:#63c74d}' +
    '.a2-stat{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.a2-stat b{font:13px "Press Start 2P",monospace;font-weight:400;color:#fee761}' +
    '.a2-champ{background:#fee761;color:#181425;font:10px/1.4 "Press Start 2P",monospace;padding:9px 10px;text-align:center;box-shadow:inset 0 -4px 0 #feae34}.a2-champ--boss{background:#feae34;box-shadow:inset 0 -4px 0 #f77622}' +
    '.a2-final{font:34px "Press Start 2P",monospace;text-align:center;color:#fff;padding:8px 0 2px}.a2-final small{display:block;font:8px "Press Start 2P",monospace;color:#8b9bb4;margin-top:8px}.a2-lead{font-size:21px;color:#fff!important}' +
    '.a2-in{display:flex;flex-direction:column;gap:5px}.a2-in label{font:8px "Press Start 2P",monospace}.a2-in input{width:100%;min-height:46px;border:0;background:#181425;color:#fff;box-shadow:inset 0 0 0 2px #5a6988;font:22px "Handjet","Arial Narrow",sans-serif;letter-spacing:.06em;padding:0 10px;text-transform:uppercase;border-radius:0;outline:none;-webkit-user-select:text;user-select:text}.a2-in input:focus{box-shadow:inset 0 0 0 2px #fee761}.a2-bad{color:#f6757a!important}' +
    '.a2-st{display:flex;gap:10px;align-items:center;box-shadow:inset 0 0 0 2px #fee761}.a2-st canvas{width:60px;height:60px;flex:none;image-rendering:pixelated}.a2-st h2{color:#fee761;margin-bottom:4px}' +
    '.a2-table{position:relative;flex:1 1 auto;min-height:0;display:flex;align-items:flex-start;justify-content:center;background:#181425}.a2-table canvas{display:block;touch-action:none;background:#262b44}' +
    '.a2-exit{position:absolute;left:8px;top:8px;z-index:5;min-height:32px;min-width:62px;border:0;background:#262b44;color:#c0cbdc;box-shadow:inset 0 0 0 2px #5a6988;font:8px "Press Start 2P",monospace;cursor:pointer;padding:0 8px}.a2-exit.is-ask{background:#e43b44;color:#fff;box-shadow:inset 0 0 0 2px #fff}' +
    '@media (max-height:700px){.a2-body{gap:6px;padding-top:10px}.a2-riv{min-height:44px;padding:4px 10px}.a2-riv i{width:30px;height:30px}.a2-panel{padding:7px 10px}.a2 h2{margin-bottom:3px}.a2-lead{font-size:19px}.a2-btn{min-height:48px}.a2-opt{min-height:40px}.a2-foot{padding-top:6px;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px));gap:6px}.a2-champ{padding:6px 10px}.a2 p{line-height:1.02}}';
  function air2Run(opts) {
    var mount = opts.mount, St = opts.state || {}, lang = opts.lang === 'en' ? 'en' : 'ru', A = null, raf = 0, cv = null, dead = false, view = '', AC = null, startMode = opts.mode === 'pvp' ? 'pvp' : 'ladder', N = A2N, ser = null, askT = 0;
    var tr = opts.tr || function (t) { if (lang !== 'en') return t; if (A2EN[t] != null) return A2EN[t]; if (/[А-Яа-яЁё]/.test(t) && AIR2.miss.indexOf(t) < 0 && !(St.names && St.names.indexOf(t) >= 0)) AIR2.miss.push(t); return t; };
    var bad = opts.badName || a2BadName;
    St.beat = St.beat || 0; St.champ = St.champ || 0; St.boss = St.boss || 0; St.streak = St.streak || 0; St.best = St.best || 0; St.n = St.n || 0;
    if (typeof document !== 'undefined' && !document.getElementById('a2css')) { var st = document.createElement('style'); st.id = 'a2css'; st.textContent = A2CSS; document.head.appendChild(st); }
    function save() { if (opts.save) opts.save(); }
    var gotSt = [];
    function give(id) { if (a2StickGive(id)) { gotSt.push(id); if (opts.onSticker) opts.onSticker(id); return true; } return false; }
    function sndOn() { return typeof opts.sound === 'function' ? !!opts.sound() : opts.sound !== false; }
    function beep(notes, vol) { if (!sndOn()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); var t = AC.currentTime; notes.forEach(function (n) { var o = AC.createOscillator(), g = AC.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0], t); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], t + n[1]); g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[1]); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1]; }); } catch (e) {} }
    var X = opts.sfx || {}, SFX = {
      hit: X.hit || function () { beep([[520, 0.07, 'square', 140]], 0.05); }, goal: X.goal || function () { beep([[659, 0.06], [880, 0.06], [1319, 0.22]], 0.07); },
      bonus: X.bonus || function () { beep([[880, 0.05], [1175, 0.05], [1568, 0.12]], 0.06); }, win: X.win || function () { beep([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]], 0.07); }, lose: X.lose || function () { beep([[330, 0.14], [262, 0.14], [196, 0.3]], 0.06); },
      warn: X.warn || function () { beep([[440, 0.09, 'sawtooth', 880], [440, 0.09, 'sawtooth', 880], [440, 0.12, 'sawtooth', 990]], 0.06); }, sig: X.sig || function () { beep([[180, 0.22, 'sawtooth', 50]], 0.09); },
      sup: X.sup || function () { beep([[392, 0.05], [784, 0.05], [1568, 0.2, 'sawtooth', 400]], 0.08); }, ready: X.ready || function () { beep([[784, 0.06], [988, 0.06], [1175, 0.06], [1568, 0.14]], 0.06); }, sos: X.sos || function () { beep([[140, 0.18, 'sawtooth', 110], [330, 0.08], [294, 0.14]], 0.05); } };
    function buzz(ms) { if (opts.buzz) opts.buzz(ms); else if (sndOn()) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
    function ev(k, x) { if (k === 'hit') { SFX.hit(); buzz(8); } else if (k === 'goal') { SFX.goal(); buzz(30); } else if (k === 'bonus') { SFX.bonus(); buzz(15); } else if (k === 'sigwarn') { SFX.warn(); buzz(40); } else if (k === 'sig') { SFX.sig(); buzz(25); } else if (k === 'super') { SFX.sup(); buzz(35); if (A && (A.mode === 'pvp' || x === 0)) give('air_super'); } else if (k === 'ready' || k === 'arm') { SFX.ready(); buzz(12); } else if (k === 'sos') SFX.sos(); }
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
    function T(t) { return esc(tr(t)); }
    function cap(t) { t = tr(t); return esc(t.charAt(0) + t.slice(1).toLowerCase()); }
    function scr(v, html, foot) { view = v; cancelAnimationFrame(raf); A = null; cv = null; mount.innerHTML = '<div class="a2" data-view="' + v + '"><div class="a2-body">' + html + '</div><div class="a2-foot">' + foot + '</div></div>'; }
    function cur() { return Math.min(St.beat, N - 1); }
    function names() { var n = St.names; return [n && n[0] ? n[0] : 'КРАСНЫЙ', n && n[1] ? n[1] : 'СИНИЙ']; }
    function title() { return St.boss > 0 ? '<div class="a2-champ a2-champ--boss">' + A2STAR + ' ' + T('ХОЗЯИН ПОДЪЕЗДА') + (St.boss > 1 ? ' x' + St.boss : '') + ' ' + A2STAR + '</div>' : St.champ > 0 ? '<div class="a2-champ">' + A2STAR + ' ' + T('ЧЕМПИОН ПОДЪЕЗДА') + (St.champ > 1 ? ' x' + St.champ : '') + '</div>' : ''; }
    function ladder() {
      var h = '<span class="a2-tag">' + T('ДВОР · ПОДЪЕЗД') + '</span><h1>' + T('АЭРОХОККЕЙ') + '</h1>', i, isCh = St.beat >= N, open = St.champ > 0, B = A2RIV[A2BOSS];
      h += title() || '<p>' + T('Пять соперников, у каждого свой стиль и коронный удар. Победи всех по очереди и стань чемпионом подъезда.') + '</p>';
      h += '<section class="a2-panel a2-stat"><span>' + T('ПОБЕД ПОДРЯД') + ': ' + St.streak + '</span><span>' + T('РЕКОРД') + ' <b>' + St.best + '</b></span></section>';
      for (i = 0; i < N; i++) { var R = A2RIV[i], won = i < St.beat, now = !isCh && i === St.beat, lock = i > St.beat, can = !lock;
        h += '<button type="button" class="a2-riv' + (now ? ' is-now' : won ? ' is-won' : ' is-lock') + '"' + (can ? ' data-a2="play" data-r="' + i + '"' : ' disabled') + '><i style="background:' + R.col + '">' + (i + 1) + '</i><div><b>' + T(R.name) + '</b><span>' + T(R.style) + '</span></div><em>' + T(won ? 'ПОБЕЖДЁН' : now ? 'ТВОЙ ХОД' : 'ЗАКРЫТ') + '</em></button>'; }
      // секретный босс: до чемпиона подъезда строка закрыта и без имени
      if (open) h += '<button type="button" class="a2-riv is-boss' + (St.boss ? ' is-won' : '') + '" data-a2="play" data-r="' + A2BOSS + '"><i style="background:' + B.col + '">' + A2STAR + '</i><div><b>' + T(B.name) + '</b><span>' + T(B.style) + '</span></div><em>' + T(St.boss ? 'ПОБЕЖДЁН' : 'БОСС') + '</em></button>';
      else h += '<button type="button" class="a2-riv is-lock" data-boss="0" disabled><i style="background:#3a4466">?</i><div><b>???</b><span>' + T('Сначала стань чемпионом подъезда.') + '</span></div><em>' + T('ЗАКРЫТ') + '</em></button>';
      var main = isCh ? (St.boss ? '<button class="a2-btn" type="button" data-a2="again">' + T('ПРОЙТИ ЛЕСТНИЦУ ЗАНОВО') + '</button>' : '<button class="a2-btn" type="button" data-a2="play" data-r="' + A2BOSS + '">' + T('ВЫЗОВ') + ': ' + T(B.name) + '</button>') : '<button class="a2-btn" type="button" data-a2="play" data-r="' + cur() + '">' + T('ИГРАТЬ') + ': ' + T(A2RIV[cur()].name) + '</button>';
      scr('ladder', h, main + '<div class="a2-row">' + (isCh && !St.boss ? '<button class="a2-opt" type="button" data-a2="again">' + T('ЗАНОВО') + '</button>' : '') + (opts.noPvp ? '' : '<button class="a2-opt" type="button" data-a2="pvp">' + T('С ДРУГОМ') + '</button>') + '<button class="a2-opt" type="button" data-a2="rule">' + T('ПРАВИЛА') + '</button><button class="a2-opt" type="button" data-a2="exit">' + T('ВЫЙТИ') + '</button></div>');
    }
    function rule(next) {
      St.tip = 1; save(); var pvp = next && next.m === 'pvp';
      scr('rule', '<span class="a2-tag">' + T('КАК ИГРАТЬ') + '</span><h1>' + T('АЭРОХОККЕЙ В ПОДЪЕЗДЕ') + '</h1>' +
        '<p class="a2-lead">' + T(pvp ? 'Телефон лежит между вами. Красный играет снизу, синий сверху. Води пальцем: твой вратарь стоит чуть дальше пальца, его видно. Игра до пяти, матч до трёх побед.' : 'Твоя половина нижняя. Води пальцем: твой вратарь стоит чуть выше пальца, его видно. Отбивай шайбу в чужие ворота. Игра до пяти.') + '</p>' +
        '<section class="a2-panel a2-panel--hot"><h2>' + T('ГОЛОВА') + '</h2><p>' + T('Пропустил: голова греется, вратарь меньше. Подержи палец на месте одну секунду: это выдох, голова остывает.') + '</p></section>' +
        '<section class="a2-panel"><h2>' + T('БОНУСЫ') + '</h2><p>' + T('Жёлтый квадрат на средней линии. Задел шайбой: бонус твой. Две шайбы, бита больше или твои ворота уже.') + '</p></section>' +
        '<section class="a2-panel"><h2>' + T('СУПЕРУДАР') + '</h2><p>' + T('Отбей пять шайб подряд: суперудар заряжен. Два быстрых тапа, и следующий удар летит в угол.') + '</p></section>' +
        '<p class="a2-note">' + T(pvp ? 'У каждого свой суперудар. Правила одни для обоих.' : 'У соперника свой коронный удар: раз за матч, перед ним вспышка. Успей закрыть ворота.') + '</p>',
        '<button class="a2-btn" type="button" data-a2="' + (next ? 'go' : 'ladder') + '"' + (next ? ' data-m="' + next.m + '" data-r="' + next.r + '"' : '') + '>' + T(next ? 'ПОНЯТНО, ИГРАТЬ' : 'ПОНЯТНО') + '</button>' + (next ? '<button class="a2-opt" type="button" data-a2="' + (startMode === 'pvp' ? 'exit' : 'ladder') + '">' + T('НАЗАД') + '</button>' : ''));
    }
    // имена для игры с другом: два поля, фильтр плохих слов как у клички собаки во дворе
    function namesScr() {
      var n = St.names || ['', ''], hint = T('До 10 букв. Хранится только на этом телефоне.');
      function field(i, lab, c) { return '<div class="a2-in"><label style="color:' + c + '">' + T(lab) + '</label><input type="text" maxlength="10" autocomplete="off" spellcheck="false" autocapitalize="characters" data-n="' + i + '" placeholder="' + T(i ? 'СИНИЙ' : 'КРАСНЫЙ') + '" aria-label="' + T('Имя') + '" value="' + esc(n[i] || '') + '"></div>'; }
      scr('names', '<span class="a2-tag">' + T('ИГРА С ДРУГОМ') + '</span><h1>' + T('КТО ИГРАЕТ?') + '</h1><p class="a2-lead">' + T('Матч до трёх побед. Партия до пяти голов.') + '</p><section class="a2-panel" style="display:flex;flex-direction:column;gap:10px">' + field(1, 'СИНИЙ, СВЕРХУ', '#8fb8e0') + field(0, 'КРАСНЫЙ, СНИЗУ', '#ff8a8f') + '</section><p class="a2-note" data-hint>' + hint + '</p>',
        '<button class="a2-btn" type="button" data-a2="names-ok">' + T('ИГРАТЬ') + '</button><button class="a2-opt" type="button" data-a2="' + (startMode === 'pvp' ? 'exit' : 'ladder') + '">' + T('НАЗАД') + '</button>');
      var ins = mount.querySelectorAll('.a2-in input'), note = mount.querySelector('[data-hint]');
      Array.prototype.forEach.call(ins, function (inp) { inp.addEventListener('input', function () { var v = a2Clean(inp.value); if (v !== inp.value) inp.value = v; if (note.className.indexOf('a2-bad') >= 0) { note.className = 'a2-note'; note.textContent = tr('До 10 букв. Хранится только на этом телефоне.'); } }); });
    }
    function namesOk() {
      var ins = mount.querySelectorAll('.a2-in input'), note = mount.querySelector('[data-hint]'), v = ['', ''], i, k, fail = '';
      for (i = 0; i < ins.length; i++) { k = +ins[i].getAttribute('data-n'); v[k] = a2Clean(ins[i].value).trim().toUpperCase(); if (v[k] && bad(v[k])) { ins[i].value = ''; fail = 'Такое имя не подойдёт. Придумай другое.'; if (opts.onBadName) opts.onBadName(); } }
      if (!fail && v[0] && v[0] === v[1]) fail = 'Имена должны быть разные.';
      if (fail) { note.className = 'a2-note a2-bad'; note.textContent = tr(fail); return; }
      St.names = v; save(); ser = null; table('pvp', 0);
    }
    function fit() {
      if (!cv) return; var box = cv.parentNode, w = box.clientWidth, h = box.clientHeight, k = Math.min(w / A2W, h / (A2H + A2TOP + A2BOT)); if (!(k > 0)) k = 1;
      var tot = h / k, vt = Math.max(A2TOP, Math.min(120, Math.floor(tot - A2H - 40))), vb = Math.max(A2BOT, Math.floor(tot - A2H - vt)), ch = Math.round((vt + A2H + vb) * 2);
      if (cv.height !== ch) cv.height = ch; cv.style.width = Math.floor(A2W * k) + 'px'; cv.style.height = Math.floor((vt + A2H + vb) * k) + 'px';
      // бита не под пальцем: смещение 50-70 px экрана, по размеру биты; под столом должно хватать места, чтобы бита дошла до своих ворот
      if (A) { A.vt = vt; A.vb = vb; A.k = k; A.offPx = Math.max(50, Math.min(70, 18 * k + 38, (vb + 28) * k)); A.off = A.offPx / k; }
    }
    function table(mode, riv) {
      if (!St.tip) return rule({ m: mode, r: riv });
      if (mode === 'pvp' && !ser) ser = { w: [0, 0], names: names(), g: 0 };
      cancelAnimationFrame(raf); view = 'table'; A = a2New(mode, mode === 'ai' ? riv : null, { bonus: opts.bonus, ev: ev, names: mode === 'pvp' ? ser.names : null, wins: mode === 'pvp' ? ser.w : null }); A.last = performance.now(); gotSt = [];
      if (mode === 'ai') A.say = { x: A2RIV[riv].hi, t: 1.9 };
      mount.innerHTML = '<div class="a2" data-view="table"><div class="a2-table"><canvas width="640" height="1076"></canvas><button class="a2-exit" type="button" data-a2="quit">' + T('ВЫЙТИ') + '</button></div></div>';
      cv = mount.querySelector('canvas'); fit(); var c = cv, tap = [0, 0];
      function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * A2W, (e.clientY - r.top) / r.height * (c.height / 2) - A.vt]; }
      function put(m, s, q) { var off = m.touch ? A.off : 0; m.fx = q[0]; m.fy = q[1]; m.tx = q[0]; m.ty = q[1] + (s ? off : -off); }
      c.addEventListener('pointerdown', function (e) { e.preventDefault(); var a = A; if (!a) return; try { c.setPointerCapture(e.pointerId); } catch (x) {}
        if (a.ph === 'end') { if (a.t <= 0) done(); return; }
        var q = pos(e), s = q[1] > A2H / 2 ? 0 : 1, now = performance.now(); if (a.mode === 'ai') s = 0; var m = a.m[s], dbl = now - tap[s] < 350; tap[s] = now;
        // суперудар одним жестом: два быстрых тапа или тап вторым пальцем на своей половине
        if (m.id != null && m.id !== e.pointerId) { a2Arm(a, s); return; }
        if (dbl) a2Arm(a, s);
        m.id = e.pointerId; m.touch = e.pointerType !== 'mouse'; put(m, s, q); });
      c.addEventListener('pointermove', function (e) { var a = A; if (!a) return; for (var s = 0; s < 2; s++) if (a.m[s].id === e.pointerId) put(a.m[s], s, pos(e)); });
      function up(e) { var a = A; if (!a) return; for (var s = 0; s < 2; s++) if (a.m[s].id === e.pointerId) a.m[s].id = null; }
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      raf = requestAnimationFrame(loop);
    }
    function loop(now) {
      var a = A; if (dead || !a || view !== 'table' || !cv || !cv.isConnected) return; var dt = Math.min(0.033, (now - a.last) / 1000); a.last = now;
      if (dt > 0) a2Step(a, dt); a2Paint(a, cv, tr); raf = requestAnimationFrame(loop);
    }
    function done() {
      var a = A; cancelAnimationFrame(raf); if (!a) return ladder(); var w = a.sc[0] > a.sc[1] ? 0 : 1, ai = a.mode === 'ai', R = ai ? A2RIV[a.riv] : null, boss = ai && a.riv === A2BOSS, champ = false, up = false, lord = false, h, foot, over = false; A = null; cv = null;
      St.n++;
      if (ai && w === 0) give(boss ? 'air_boss' : 'air_' + R.id);
      if (ai) { if (w === 0) { St.streak++; if (St.streak > St.best) St.best = St.streak;
          if (boss) { St.boss++; lord = true; try { localStorage.setItem(A2KEY, JSON.stringify({ title: 'ХОЗЯИН ПОДЪЕЗДА', n: St.boss, at: Date.now() })); } catch (e) {} }
          else if (a.riv === St.beat) { St.beat++; up = true; if (St.beat >= N) { St.champ++; champ = true; } } } else St.streak = 0; }
      else { ser.w[w]++; ser.g++; over = ser.w[w] >= A2SER; }
      save(); if (ai) (w === 0 ? SFX.win : SFX.lose)(); else if (over) SFX.win();
      var res = { mode: a.mode, rival: R ? R.id : null, win: ai ? w === 0 : null, sc: a.sc.slice(), sec: Math.round(a.T), champ: champ, boss: lord, title: St.boss ? 'ХОЗЯИН ПОДЪЕЗДА' : St.champ ? 'ЧЕМПИОН ПОДЪЕЗДА' : '', streak: St.streak, best: St.best, bonuses: a.got.slice(), sig: a.sig.n, sup: a.supN.slice(), series: ai ? null : ser.w.slice(), names: ai ? null : ser.names.slice(), over: over, stickers: gotSt.slice() };
      var head = a.heat[1 - w] > 0.5 ? 'Проигравший доигрывал с горячей головой: вратарь был меньше. Секунда на месте, и он бы вырос.' : 'Оба держали голову холодной. Так и надо.';
      h = '<span class="a2-tag">' + T(boss ? 'АЭРОХОККЕЙ · БОСС' : ai ? 'АЭРОХОККЕЙ · ЛЕСТНИЦА' : 'АЭРОХОККЕЙ С ДРУГОМ') + '</span>' + (lord ? '<div class="a2-champ a2-champ--boss">' + A2STAR + ' ' + T('ТЫ ХОЗЯИН ПОДЪЕЗДА') + ' ' + A2STAR + '</div>' : champ ? '<div class="a2-champ">' + A2STAR + ' ' + T('ТЫ ЧЕМПИОН ПОДЪЕЗДА') + ' ' + A2STAR + '</div>' : '') +
        '<div class="a2-final">' + a.sc[0] + ' : ' + a.sc[1] + '<small>' + (ai ? T('ТЫ') + ' · ' + T(R.name) : T(ser.names[0]) + ' · ' + T(ser.names[1])) + '</small></div>';
      if (ai) h += '<p class="a2-lead">' + cap(R.name) + ': «' + T(w ? R.win : R.lose) + '»</p>';
      else h += '<p class="a2-lead">' + T(ser.names[w]) + T(over ? ' выигрывает матч!' : ' берёт партию.') + (over ? ' ' + T('Кто проиграл, тот тащит сумку с формой.') : '') + '</p><section class="a2-panel a2-stat"><span>' + T('СЧЁТ МАТЧА') + '</span><span><b data-ser>' + ser.w[0] + ' : ' + ser.w[1] + '</b></span></section>';
      if (lord) h += '<section class="a2-panel"><p>' + T('Шлагбаум поднят. Титул записан: хозяин подъезда. Сумку теперь несёт старший брат.') + '</p></section>';
      else if (champ) h += '<section class="a2-panel"><p>' + T('Все пятеро позади. Звезда чемпиона теперь на двери подъезда. А на лестнице кто-то большой ждёт тебя.') + '</p></section>';
      else if (up) h += '<section class="a2-panel"><h2>' + T('СЛЕДУЮЩИЙ') + ': ' + T(A2RIV[St.beat].name) + '</h2><p>' + T(A2RIV[St.beat].style) + '</p></section>';
      if (ai) h += '<section class="a2-panel a2-stat"><span>' + T('ПОБЕД ПОДРЯД') + ': ' + St.streak + '</span><span>' + T('РЕКОРД') + ' <b>' + St.best + '</b></span></section>';
      gotSt.forEach(function (id) { var s = null; A2STICK.forEach(function (q) { if (q.id === id) s = q; }); h += '<section class="a2-panel a2-st"><canvas width="30" height="30" data-st="' + id + '"></canvas><div><h2>' + T(s.rare ? 'РЕДКАЯ НАКЛЕЙКА' : 'НОВАЯ НАКЛЕЙКА') + ': ' + T(s.name) + '</h2><p>' + T('Она теперь в общем альбоме.') + '</p></div></section>'; });
      if (!gotSt.length) h += '<p class="a2-note">' + T(head) + '</p>';
      if (!ai) foot = over ? '<button class="a2-btn" type="button" data-a2="rematch">' + T('НОВЫЙ МАТЧ') + '</button>' : '<button class="a2-btn" type="button" data-a2="go" data-m="pvp" data-r="0">' + T('СЛЕДУЮЩАЯ ПАРТИЯ') + '</button>';
      else if (champ) foot = '<button class="a2-btn" type="button" data-a2="go" data-m="ai" data-r="' + A2BOSS + '">' + T('ВЫЗОВ') + ': ' + T(A2RIV[A2BOSS].name) + '</button>';
      else if (up) foot = '<button class="a2-btn" type="button" data-a2="go" data-m="ai" data-r="' + St.beat + '">' + T('ДАЛЬШЕ') + ': ' + T(A2RIV[St.beat].name) + '</button>';
      else foot = '<button class="a2-btn" type="button" data-a2="go" data-m="ai" data-r="' + a.riv + '">' + T('РЕВАНШ') + '</button>';
      foot += '<div class="a2-row">' + (!ai ? '<button class="a2-opt" type="button" data-a2="pvp">' + T('ИМЕНА') + '</button>' : '') + (startMode === 'pvp' ? '' : '<button class="a2-opt" type="button" data-a2="ladder">' + T('К ЛЕСТНИЦЕ') + '</button>') + '<button class="a2-opt" type="button" data-a2="exit">' + T('ВЫЙТИ') + '</button></div>';
      if (over) ser.over = 1;
      scr('end', h, foot); Array.prototype.forEach.call(mount.querySelectorAll('canvas[data-st]'), function (q) { a2StickTo(q, q.getAttribute('data-st')); }); gotSt = []; if (opts.onDone) opts.onDone(res);
    }
    function stop() { dead = true; cancelAnimationFrame(raf); A = null; mount.removeEventListener('click', click); window.removeEventListener('resize', fit); mount.innerHTML = ''; }
    function click(e) {
      var el = e.target.closest ? e.target.closest('[data-a2]') : null; if (!el || dead) return; var k = el.getAttribute('data-a2'), r = +el.getAttribute('data-r') || 0;
      if (k === 'play') { if (r === A2BOSS ? St.champ > 0 : (r <= St.beat || St.beat >= N)) table('ai', r); }
      else if (k === 'pvp') namesScr();
      else if (k === 'names-ok') namesOk();
      else if (k === 'rematch') { ser = null; table('pvp', 0); }
      else if (k === 'go') { if (el.getAttribute('data-m') === 'pvp') { if (ser && ser.over) ser = null; table('pvp', 0); } else if (r !== A2BOSS || St.champ > 0) table('ai', Math.min(r, A2BOSS)); }
      else if (k === 'rule') rule(null);
      else if (k === 'ladder') { ser = null; ladder(); }
      else if (k === 'again') { St.beat = 0; save(); ladder(); }
      // выход со стола: два нажатия, чтобы не выйти случайно пальцем
      else if (k === 'quit') { var now = performance.now(); if (now - askT < 2500) { askT = 0; ser = null; if (startMode === 'pvp') { stop(); if (opts.onExit) opts.onExit(); } else ladder(); } else { askT = now; el.textContent = tr('ТОЧНО?'); el.className = 'a2-exit is-ask'; setTimeout(function () { if (el.isConnected && performance.now() - askT >= 2400) { el.textContent = tr('ВЫЙТИ'); el.className = 'a2-exit'; } }, 2500); } }
      else if (k === 'exit') { stop(); if (opts.onExit) opts.onExit(); }
    }
    mount.addEventListener('click', click); window.addEventListener('resize', fit);
    if (startMode === 'pvp') namesScr(); else ladder();
    return { stop: stop, state: function () { return A; }, view: function () { return view; }, finish: done, series: function () { return ser; }, open: function (m, r) { table(m, r || 0); } };
  }
  // автопроверка: компьютер играет сам с собой заданное число партий без рисования. Низ: обычный игрок (стиль Штанги, суперудар включает сразу), верх: соперник riv
  function air2Sim(n, riv, o) {
    o = o || {}; var out = { n: 0, top: 0, bottom: 0, goals: 0, sec: 0, hung: 0, spawn: 0, took: [0, 0], kinds: { two: 0, big: 0, gate: 0 }, twoMax: 1, bigSeen: 0, narSeen: 0, sig: 0, sigGoal: 0, sup: 0, supGoal: 0, sos: 0, wallSeen: 0, gateSeen: 0 }, g, i;
    for (g = 0; g < n; g++) {
      var a = a2New('ai', riv || 0, { sim: 1, bonus: o.bonus, sig: o.sig, cfg0: o.cfg0, ev: function (k) { if (k === 'spawn') out.spawn++; } });
      for (i = 0; i < 60 * 600 && a.ph !== 'end'; i++) { a2Step(a, 1 / 60); if (a.ps.length > out.twoMax) out.twoMax = a.ps.length; if (a.big[0] > 0 || a.big[1] > 0) out.bigSeen = 1; if (a2Gh(a, 0) < A2GH || a2Gh(a, 1) < A2GH) out.narSeen = 1; if (a.wall[1] > 0) out.wallSeen = 1; if (a.gate[1] > 0) out.gateSeen = 1; }
      out.n++; if (a.ph !== 'end') out.hung++; else if (a.sc[1] > a.sc[0]) out.top++; else out.bottom++; out.goals += a.sc[0] + a.sc[1]; out.sec += a.T; out.took[0] += a.got[0]; out.took[1] += a.got[1];
      out.kinds.two += a.bonN.two; out.kinds.big += a.bonN.big; out.kinds.gate += a.bonN.gate; out.sig += a.sig.n; out.sigGoal += a.sig.goal; out.sup += a.supN[0]; out.supGoal += a.supG[0]; out.sos += a.sosAll;
    }
    return out;
  }
  // лицо на свой холст: для проверки и для карточек
  function a2FaceTo(c, riv, emo, t) { var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); a2FaceArt(x, function (cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), w, h); }, A2RIV[riv], c.width / 2, c.height - 1, emo, t || 0.5); }
  var AIR2 = { run: air2Run, sim: air2Sim, rivals: A2RIV, ladder: A2N, boss: A2BOSS, bonuses: A2BON, en: A2EN, miss: [], fanWords: A2FAN, key: A2KEY, stickers: A2STICK, stickerKey: A2SKEY, sticker: a2StickTo, giveSticker: a2StickGive, make: a2New, step: a2Step, take: a2Take, R: a2R, gh: a2Gh, arm: a2Arm, fans: a2Fans, badName: a2BadName, wrap: a2Wrap, face: a2FaceTo, paint: a2Paint };
  if (typeof window !== 'undefined') window.__air2 = AIR2;
  if (typeof module !== 'undefined' && module.exports) module.exports = AIR2;
