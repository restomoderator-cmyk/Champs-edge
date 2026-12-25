  /* ---------- Матч 3 на 3 во дворе, второй круг. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Ночной каток за гаражами, фонарь, валенки вместо штанг, вратаря нет. Маленький матч до 5 голов, фонарь мигает через 2,5 минуты.
     Бросок и выдох как в обычном матче (engine-next.js): правый палец держит выдох (линия броска сужается, голова остывает),
     ведёшь правый палец вбок: прицел едет по воротам, отпустил: бросок. Числа те же: скорость 190, полёт шайбы 620, выдох 0.9 с, «горячая голова» с 0.66.

     Что нового во втором круге (решения владельца, docs/voprosy-vladeltsu-14dec.md):
     1. Цвета команд: шапки, шарфы и варежки своих жёлтые, соперников красные, у дворников оранжевые жилеты (r3Wear). Под ногами диск цвета команды.
     2. Два режима управления (opts.mode или state.mode): 'A' ведёшь того, у кого шайба, в защите ближайшего к шайбе (q.ctl), над ним маркер;
        'B' ведёшь только героя, тап: «дай пас», партнёр отдаёт сразу. Голы героя вдвое дороже в очках двора.
     3. Партнёров выбирает игрок: двое из пяти (state.pair). У каждого характер (R3KIDS.trait). Трое невыбранных: соперники «своего двора».
     4. Комбинации: бросок с лёта (принял пас и сразу бросил: точнее и сильнее) и стенка от сугроба (быстрый мазок пальцем вбок: шайба от сугроба партнёру или себе).
     5. Праздник гола без повтора: замедление, валенки подпрыгивают, берег орёт, вспышка.
     6. Финал: последние 30 секунд фонарь мигает, темп быстрее. При 4:4 «гол решает».
     7. Приёмы соперников (R3TIER.tricks) и двор (собака, мама, погода): вместе 1–2 события за матч (r3Plan).
     8. «Голова»: пропустил, и голова кипит (q.fire): броски кривые, пасы улетают. Снимается долгим выдохом: держать палец 2 секунды. Берег подкалывает, редко кричит ложные подсказки.
     9. Отбор: тап рядом с соперником с шайбой: тычок клюшкой. Наезд тоже работает.
     10. Выход посреди матча: пауза, матч сохраняется в state.saved (r3Snap, r3Wake).
     11. Наклейка за каждую новую ступень: localStorage ce_stickers (массив id, дополняется): r3_own, r3_next, r3_big, r3_jan.

     Вход один: run3na3(opts) -> { stop(), state(), view() }. Модуль сам рисует в mount экран перед матчем, каток и итог.
       mount   элемент, в который встаёт модуль (обязателен)
       state   объект прогресса, хранит тот, кто вызывает: { streak, best, n, tip, mode, pair, saved, won, pts }. Модуль меняет его и зовёт save()
       save    function (): сохранить state
       mode    'A' | 'B': режим управления, если его нет в state.mode. По умолчанию 'A'
       hero, heroUp  картинки героя ch_hero_stand.png и ch_hero_up.png (Image). Нет: модуль сам грузит их из папки art (по умолчанию '../assets/')
       lang    'ru' | 'en'; tr функция перевода игры (если её нет или она не знает строку, модуль берёт свой словарь R3EN)
       lefty   true: пальцы меняются местами, как в игре
       sound   true/false или функция, которая отвечает, включён ли звук
       weather 'blizzard' | 'thaw' | 'frost' | 'clear' | 'snow'. Нет: модуль читает localStorage ce_weather_today, нет и там: погода случайная
       sfx, buzz, onDone(result), onExit(), onSticker(id, все)
       tut     false: без обучения; true: обучение и для бота. state.tips хранит, какие подсказки уже показаны
       shake   true/false или функция: тряска экрана (по умолчанию да)
       frames  кадры художницы по позам: { hero: { stand: Image, skate_a: Image, ... }, sht: {...}, next: {...} }. Нет кадра: фигурка рисуется кодом (см. r3Fig)

     Третий круг (отзыв владельца: «игроки скользят картинками», «не понял, как переключаться»):
     12. Анимация кодом поверх нынешних фигурок: шаг конькобежца, наклон в повороте и на торможении, замах (пока держишь палец) и бросок, пас, приём, тычок, падение, праздник гола.
         Одна функция на игрока r3Fig, позы по именам R3POSES. Снег из-под коньков, след коньков, шайба крутится (r3Fx).
     13. Кого ведёшь: крупная стрелка и двойное кольцо; при смене вспышка, пунктир от прежнего игрока и звук.
     14. Ручная смена в режиме А: тап по партнёру или кнопка «СМЕНА» (r3Swap). С шайбой та же кнопка: «ПАС». После ручной смены игра 3 секунды не переключает сама.
     15. Обучение: подсказки по шагам (r3Tut), каждая один раз, крестик убирает все.
     16. Отклик: тряска (умеренная, отключается), короткая остановка кадра на сильном броске и голе, искры и звон от валенка, звуки паса, приёма, смены.
     result: { win, sc, how: 'five' | 'lamp' | 'gold' | 'quit', level, rival, streak, best, isRec, sec, shots, goals, mateGoals, passes, steals, lost, hotShots, topShots, pts, oneTimers, walls, mode, sticker } */
  /* Четвёртый круг (решения владельца 15 декабря, docs/3na3-krug3-predlozheniya.md):
     17. Пас выгоден. Везёшь шайбу один дольше R3LONE секунд: клюшки соперников достают дальше, отбирают увереннее, в отбор идут двое (q.lone, надпись «ОТДАЙ ПАС!»).
         После нашего паса сторож соперника полсекунды стоит, где стоял (late). Сторож читает прицел одиночки (read), поэтому в одиночку у сильных команд забить трудно.
     18. Открытый у ворот партнёр (r3Ready, зелёная стрелка) после паса игрока бьёт с лёта сам, управление остаётся на пасующем (puck.auto). В обоих режимах.
     19. Стенка от сугроба и мазок вбок убраны.
     20. Тычок без случайности (r3Poke, r3Covered): достал до неприкрытой шайбы: она твоя. Соперник прикрывает шайбу полсекунды после приёма, стоя спиной и корпусом (shield, над ним щит). Мимо: секунду стоишь.
     21. Перехват на линии паса: у того, кого ведёшь, клюшка чуть длиннее, надпись «ПЕРЕХВАТ!», подсказка cut в обучении и строка в «Как играть».
     22. Каток длиннее: 378 вместо 352 (ширина и так во весь экран). */
  var R3W = 320, R3H = 500, R3XL = 18, R3XR = 302, R3YT = 100, R3YB = 478, R3MID = 289, R3GH = 27, R3GHW = 46, R3TO = 5, R3LAMP = 150, R3FIN = 30;
  var R3FLY = 620, R3PASSV = 400, R3SPEED = 190, R3BREATH = 0.9, R3BT = 1.0, R3HOT = 0.66, R3AIMK = 1.15, R3QUICK = 0.22, R3OUT = '#181425';
  // R3CALM сколько секунд держать палец, чтобы потушить голову; R3ONE окно броска с лёта после приёма паса; R3POKE длина тычка клюшкой;
  // круг 4: R3LONE сколько секунд можно везти шайбу одному, потом её отбирают всё увереннее; R3LATE на сколько сторож соперника опаздывает после нашего паса; R3MISS сколько стоишь после тычка мимо
  var R3CALM = 2, R3ONE = 0.6, R3POKE = 36, R3LONE = 2, R3LONEUP = 1.2, R3LONER = 6, R3LONEK = 2.5, R3LONEV = 0.4, R3LATE = 0.5, R3MISS = 1, R3SHON = 0.9, R3SHGAP = 2.4;
  /* круг 5, дворовое хулиганство. Рывок: быстрый мазок правым пальцем (R3SWIPE точек быстрее R3SWIPET секунд). R3DASHCD перерыв между рывками у игрока, R3OUTT сколько рывок держит вне игры,
     R3BANKCD перерыв «в сугроб» на команду, R3PILECD перерыв кучи-малы, R3SAFE сколько лежачего не трогают, R3WIND за сколько над соперником вспыхивает «!», R3NEAR ближний рывок, R3FAR дальний (подкат), R3EDGE полоса у сугроба,
     R3BOOTT сколько стоит сдвинутый валенок, R3BOOTSH на сколько он сдвинут */
  /* круг 6, приём паса. R3CATCH: радиус клюшки принимающего (шайба с паса в этом радиусе поймана), R3MAG: с какого расстояния шайба чуть доворачивает к крюку и как быстро (R3MAGK),
     R3LEADK: какая доля хода принимающего идёт в упреждение паса */
  var R3CATCH = 24, R3MAG = 60, R3MAGK = 6, R3LEADK = 0.75;
  var R3SWIPE = 22, R3SWIPET = 0.3, R3DASHCD = 3, R3OUTT = 0.6, R3BANKCD = 8, R3PILECD = 30, R3SAFE = 1.5, R3WIND = 0.33, R3NEAR = 34, R3FAR = 80, R3EDGE = 72, R3BOOTT = 15, R3BOOTSH = 10;
  /* характер в рубилове. r: как охотно лезет (раз в секунду, когда соперник с шайбой рядом), spin: шанс ответить вертушкой, sl: умеет подкат на пузе, tow: цепляется прицепом,
     hat: натягивает шапку на глаза, snow: снег в лицо, stout: стоит как стена, wind: за сколько секунд виден замах. Свои почти не толкаются, соседи хитрят, старшие толкаются, дворники метут и ныряют */
  var R3ROUGH = { own: { r: 0.2, spin: 0.1, wind: 0.45 }, next: { r: 0.5, spin: 0.15, hat: 1, wind: 0.45 }, big: { r: 1.6, spin: 0.1, tow: 1, wind: 0.33 }, jan: { r: 0.8, spin: 0.2, sl: 1, snow: 1, firm: 1, wind: 0.33 },
    mate: { r: 0.6, spin: 0.2 }, sht: { r: 2.4, spin: 0.05, stout: 1, tow: 1 }, val: { r: 0.9, spin: 0.1, sl: 1 }, push: { r: 0, spin: 0.1 }, rik: { r: 0.7, spin: 0.3, hat: 1 }, yula: { r: 0.5, spin: 0.6, snow: 1 } };
  // куча-мала: на сколько раньше встают соперники (игрок встаёт раньше, если тапает)
  var R3PILEUP = { own: 0.1, next: 0.18, big: 0.26, jan: 0.32 }, R3BOOTSEE = { own: 12, next: 10, big: 8, jan: 6 };
  var R3RST = ['dash', 'shove', 'bank', 'spin', 'slide', 'trip', 'tow', 'hat', 'snowf', 'shield', 'pile', 'ball', 'boots', 'cry', 'rough0', 'rough1', 'warn0', 'warn1', 'foul0', 'foul1', 'rivRough', 'passOk', 'passCut', 'pOpen', 'pOpenOk'];
  var R3COL = { me: ['#fee761', '#feae34'], riv: ['#e43b44', '#a22633'], jan: ['#f77622', '#be4a2f'] };
  /* Соперники по ступеням серии. bot: v скорость, kv скорость сторожа у валенок, kd как далеко сторож выходит от ворот, read насколько сторож читает прицел,
     steal отборов в секунду вплотную, guard как бережёт шайбу от игрока, slop как неточно стоит сторож, sd где стоит второй защитник, iq как часто бьёт мимо сторожа, reach длина клюшки (у дворников метла), err ошибка броска, range дальность броска, tick как часто думает, pass охота пасовать, pow сила броска.
     tricks: приёмы команды (1 за матч): fake ложный пас, trip подножка, shove толчок, taunt задирают, sweep метла, boots сдвинутый валенок, look «тебя мама зовёт» */
  var R3TIER = [
    { id: 'own', name: 'СВОЙ ДВОР', short: 'СВОИ', hi: 'Свои своих не жалеют. Играем!', win: 'Свой двор обыгран. Соседи уже лезут через сугроб.', lose: 'Свои обыграли. Бывает. Ещё раз?', tricks: [],
      bot: { v: 116, kv: 70, kd: 28, sd: 60, slop: 8, read: 0.15, steal: 0.3, guard: 0.66, anti: 0.3, reach: 9.5, err: 0.2, range: 120, tick: 0.5, pass: 0.4, pow: 0.8, iq: 0.2 } },
    { id: 'next', name: 'СОСЕДНИЙ ДВОР', short: 'СОСЕДИ', hi: 'Ваш каток будет наш.', win: 'Соседи ушли к себе. Каток наш.', lose: 'Соседний двор сегодня сильнее.', g: 'Наш двор сильнее!', tricks: ['fake', 'trip', 'boots', 'look'],
      bot: { v: 122, kv: 82, kd: 30, sd: 64, slop: 8, read: 0.3, steal: 0.42, guard: 0.7, anti: 0.5, reach: 10, err: 0.19, range: 130, tick: 0.4, pass: 0.5, pow: 0.86, iq: 0.25 } },
    { id: 'big', name: 'СТАРШИЕ РЕБЯТА', short: 'СТАРШИЕ', hi: 'Малышня, на пять минут. Потом лёд наш.', win: 'Старшие молча ушли. Такого двор не видел.', lose: 'Старшие забрали лёд. Вернём.', g: 'Учись, малышня.', tricks: ['shove', 'taunt', 'boots'],
      bot: { v: 138, kv: 98, kd: 32, sd: 66, slop: 9, read: 0.45, steal: 0.66, guard: 0.76, anti: 0.8, reach: 10, err: 0.15, range: 145, tick: 0.3, pass: 0.55, pow: 0.94, iq: 0.4, lateK: 0.7 } },
    { id: 'jan', name: 'ДВОРНИКИ С МЁТЛАМИ', short: 'ДВОРНИКИ', hi: 'Нам лёд чистить. Проиграете: берёте лопаты!', win: 'Дворники сняли шапки. Лёд ваш до утра.', lose: 'Дворники победили. Лопаты в руки.', g: 'Чисто сработано!', tricks: ['sweep'],
      bot: { v: 150, kv: 116, kd: 34, sd: 68, slop: 5, read: 0.6, steal: 0.95, guard: 0.8, anti: 0.9, reach: 10.5, err: 0.1, range: 160, tick: 0.3, pass: 0.7, pow: 1, iq: 0.5, lateK: 0.5 } }
  ];
  /* Ребята двора, одна компания на всё (решение владельца). Фигурки один в один из minigames/dvor-next.js (DVKIDS) и rekord-next.js (RKKIDS).
     trait: характер на льду (к общим числам R3MATE). mv скорость, когда ведёт игрок; fly сила броска игрока; acc точность броска игрока; hold как трудно отнять шайбу;
     shoot сам бьёт при первой возможности; wall пасует от сугроба; boot шайба от валенка идёт в ворота; keeper стоит у валенок */
  var R3KIDS = {
    sht: { id: 'sht', big: 1, hat: 'none', hair: '#fee761', coat: '#2ce8f5', coat2: '#1d979f', scarf: '#ffffff', pants: '#3a4466', boots: '#181425', mit: '#e43b44', grin: 1, stick: 1, name: 'ШТАНГА', what: 'надёжный: шайбу у него не отнять', trait: { err: 0.07, pow: 1, hold: 0.5, acc: 0.75, mv: 186 },
      g: 'Штанга! И в ворота.', c: 'Вот это бросок!' },
    val: { id: 'val', hat: 'ush', hatc: '#5a6988', hat2: '#8b9bb4', hair: '#733e39', coat: '#3e8948', coat2: '#265c42', scarf: '#feae34', pants: '#3a4466', boots: '#8b9bb4', mit: '#733e39', stick: 1, name: 'ВАЛЕНОК', what: 'стоит у валенок как шкаф', trait: { kv: 112, reach: 14, v: 128, keeper: 1, mv: 172, hold: 0.25 },
      g: 'Я никуда не спешил.', c: 'Наш человек!' },
    push: { id: 'push', hat: 'ush', hatc: '#3a4466', hat2: '#5a6988', hair: '#3e2731', coat: '#f77622', coat2: '#be4a2f', scarf: '#fee761', pants: '#262b44', boots: '#181425', mit: '#181425', stick: 1, name: 'ПУШКА', what: 'бьёт сам, издалека и сильно', trait: { range: 180, pow: 1.2, err: 0.13, pass: 0.15, shoot: 1, fly: 1.2, mv: 184 },
      g: 'Ба-бах!', c: 'Ба-бах! Вот так!' },
    rik: { id: 'rik', hat: 'pom', hatc: '#262b44', hat2: '#5a6988', hair: '#181425', coat: '#b55088', coat2: '#68386c', scarf: '#2ce8f5', pants: '#3a4466', boots: '#733e39', mit: '#2ce8f5', stick: 1, name: 'РИКОШЕТ', what: 'хитрит: бьёт в угол, забивает от валенка', trait: { pass: 0.95, tick: 0.2, iq: 0.85, wall: 1, boot: 1, mv: 190 },
      g: 'От валенка и в угол.', c: 'В самый угол!' },
    yula: { id: 'yula', small: 1, hat: 'pom', hatc: '#ffffff', hat2: '#c0cbdc', hair: '#feae34', coat: '#0099db', coat2: '#124e89', scarf: '#fee761', pants: '#262b44', boots: '#ffffff', mit: '#fee761', braids: 1, skates: 1, stick: 1, name: 'ЮЛА', what: 'самая быстрая, сразу отдаёт пас', trait: { v: 176, steal: 1.3, pass: 0.9, mv: 208 },
      g: 'Уже там!', c: 'Ещё! Ещё!' }
  };
  var R3IDS = ['sht', 'val', 'push', 'rik', 'yula'], R3PAIRS = [['sht', 'val'], ['push', 'yula'], ['rik', 'val'], ['sht', 'yula'], ['push', 'rik']];
  var R3MATE = { v: 144, kv: 96, kd: 30, sd: 64, slop: 8, read: 0, steal: 0.6, guard: 0, reach: 11, err: 0.17, range: 130, tick: 0.3, pass: 0.6, pow: 0.95, iq: 0.3 };
  // герой: когда его ведёт игра (режим А, шайба не у него), он играет как крепкий партнёр
  var R3ME = { v: 150, kv: 96, kd: 30, sd: 64, slop: 8, read: 0, steal: 0.7, guard: 0, reach: 12, err: 0.14, range: 130, tick: 0.3, pass: 0.6, pow: 1, iq: 0.4, mv: R3SPEED };
  // временные фигурки соперников: тем же кодом, что ребята двора. У дворников жилет и метла
  var R3LOOK = {
    next: [{ hat: 'pom', hair: '#3e2731', coat: '#5a6988', coat2: '#3a4466', pants: '#262b44', boots: '#181425', stick: 1 },
      { hat: 'ush', hair: '#181425', coat: '#b86f50', coat2: '#733e39', pants: '#3a4466', boots: '#181425', stick: 1 },
      { hat: 'pom', hair: '#feae34', coat: '#ffffff', coat2: '#c0cbdc', pants: '#262b44', boots: '#733e39', stick: 1, grin: 1 }],
    big: [{ big: 1, tall: 1, hat: 'ush', hair: '#181425', coat: '#3a4466', coat2: '#262b44', pants: '#181425', boots: '#181425', stick: 1 },
      { big: 1, tall: 1, hat: 'pom', hair: '#733e39', coat: '#68386c', coat2: '#3e2731', pants: '#262b44', boots: '#181425', stick: 1, grin: 1 },
      { big: 1, tall: 1, hat: 'pom', hair: '#3e2731', coat: '#124e89', coat2: '#0c2a52', pants: '#181425', boots: '#733e39', stick: 1 }],
    jan: [{ big: 1, tall: 1, hat: 'ush', hatc: '#5a6988', hat2: '#8b9bb4', hair: '#8b9bb4', coat: '#f77622', coat2: '#be4a2f', scarf: '#3a4466', pants: '#3a4466', boots: '#8b9bb4', mit: '#733e39', broom: 1, vest: 1 },
      { big: 1, tall: 1, hat: 'ush', hatc: '#733e39', hat2: '#b86f50', hair: '#181425', coat: '#f77622', coat2: '#be4a2f', scarf: '#262b44', pants: '#262b44', boots: '#181425', mit: '#181425', broom: 1, vest: 1, grin: 1 },
      { big: 1, tall: 1, hat: 'pom', hatc: '#3a4466', hat2: '#5a6988', hair: '#c0cbdc', coat: '#f77622', coat2: '#be4a2f', scarf: '#c0cbdc', pants: '#3a4466', boots: '#8b9bb4', mit: '#c0cbdc', broom: 1, vest: 1 }]
  };
  // малышня на сугробе за воротами: стоит всегда, орёт на голах и подкалывает. Одежда не жёлтая и не красная, чтобы не путать с командами
  var R3FANS = [{ small: 1, hat: 'pom', hatc: '#63c74d', hat2: '#3e8948', hair: '#733e39', coat: '#8b9bb4', coat2: '#5a6988', scarf: '#63c74d', pants: '#262b44', boots: '#181425', mit: '#63c74d' },
    { small: 1, hat: 'ush', hatc: '#b55088', hat2: '#68386c', hair: '#feae34', coat: '#124e89', coat2: '#0c2a52', scarf: '#ffffff', pants: '#3a4466', boots: '#733e39', mit: '#ffffff', braids: 1 },
    { small: 1, hat: 'pom', hatc: '#2ce8f5', hat2: '#0099db', hair: '#181425', coat: '#733e39', coat2: '#3e2731', scarf: '#2ce8f5', pants: '#262b44', boots: '#8b9bb4', mit: '#2ce8f5', grin: 1 }];
  var R3FANX = [44, 76, 250];
  // дворовые правила: коротко, чтобы понял ребёнок 8–14 лет
  var R3RULES = ['Трое на трое, до пяти голов.', 'Ворота: два валенка. Вратаря нет, ворота бережёт вся тройка.', 'Гол считается только с чужой половины. Через весь каток не считается.',
    'От сугроба шайба отскакивает. Игра не стоит.', 'Пропустил: начинаешь с шайбой.', 'Фонарь мигнул: победил тот, кто впереди. Ничья: валенки шире, играем до гола.', 'Победил: остаёшься на льду. Выходит команда сильнее.'];
  // круг 5: дворовые приёмы, по одной строке
  var R3MOVES = ['Рывок: быстрый мазок пальцем в сторону соперника. Раз в три секунды.', 'Мазнул в соперника с шайбой: толчок плечом, шайба отлетает.', 'Толкнул у края катка: соперник летит в сугроб, шапка остаётся на льду.',
    'Над соперником щит: рывок сбивает щит. Потом тычок.', 'Мазнул издалека: подкат на пузе, шайба выбита. Мимо: лежишь секунду.', 'Мазнул сбоку: подножка. Одна за матч.', 'Мазнул вдогонку: прицеп, соперник едет медленнее.',
    'Мазнул в соперника без шайбы: шапка ему на глаза.', 'Над соперником «!»: он сейчас рванёт на тебя. Мазни: вертушка, он проедет мимо.', 'Резко встал перед соперником: снег ему в лицо.',
    'Тап по своим на сугробе: снежок в соперника с шайбой. Один за матч.', 'Куча-мала: тапай, чтобы встать первым.', 'Валенок сдвинули, ворота уже: тапни по валенку.',
    'Лежачего и сторожа у валенок не трогают. В спину не толкают.', 'Грубишь без остановки: двор крикнет «Эй, полегче!», а потом отдаст шайбу сопернику.', 'Соперники умеют всё то же самое.'];
  var R3SAD = ['Ничего. Выдохни.', 'Отыграемся.', 'Остуди голову.'];
  // берег: радость, подколки и ложные подсказки (на них не надо отвлекаться)
  var R3YAY = ['ГОООЛ!', 'Ура-а-а!', 'Красота!'], R3JEER = ['Мазила!', 'Дырка!', 'Горячая голова!', 'Клюшку переверни!'], R3LIE = ['Бей со своей половины!', 'Не дыши, бей сразу!', 'Отдай шайбу чужим!'];
  // наклейки за ступени, впервые пройденные
  var R3STK = { own: { id: 'r3_own', name: 'ДВА ВАЛЕНКА', bg: '#0099db' }, next: { id: 'r3_next', name: 'КАТОК НАШ', bg: '#3e8948' }, big: { id: 'r3_big', name: 'МАЛЫШНЯ СИЛЬНЕЕ', bg: '#68386c' }, jan: { id: 'r3_jan', name: 'ЗОЛОТАЯ МЕТЛА', bg: '#f77622' } };
  // очки двора: гол партнёра 100, гол героя 200, с лёта +100, идеальный +50
  var R3PTS = { goal: 100, hero: 200, one: 100, top: 50 };
  // расстановка от своих ворот: с шайбой (первый с шайбой) и без шайбы (первый сторож у валенок). У героя в защите место третье: сторожит партнёр
  // режим А: игрок один ведёт всю атаку и весь отбор, поэтому соперник чуть мягче
  var R3EASE = { steal: 0.95, err: 1.05 }, R3LUNGE = 10;
  var R3ATT = [[160, 100], [92, 130], [226, 44]], R3DEF = [[160, 30], [122, 86], [204, 124]];

  function r3Rng(s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function r3Hyp(x, y) { return Math.sqrt(x * x + y * y); }
  function r3Cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  // ступень серии -> числа соперника. После дворников каждая новая смена чуть сильнее
  function r3Cfg(level) {
    var i = Math.min(level, R3TIER.length - 1), b = R3TIER[i].bot, c = {}, k, x = Math.min(5, level - i);
    for (k in b) c[k] = b[k];
    if (x > 0) { c.v += 6 * x; c.kv += 7 * x; c.steal += 0.14 * x; c.anti = Math.min(1, c.anti + 0.1 * x); c.guard += 0.03 * x; c.guard = Math.min(0.92, c.guard); c.read += 0.04 * x; c.iq += 0.08 * x; c.reach += 0.4 * x; c.err *= Math.pow(0.9, x); c.range += 4 * x; c.slop = Math.max(0, c.slop - x); c.lateK = Math.min(1, (c.lateK == null ? 1 : c.lateK) + 0.1 * x); }
    return c;
  }
  function r3TierOf(level) { return R3TIER[Math.min(level, R3TIER.length - 1)]; }
  function r3Shift(level) { return Math.max(1, level - R3TIER.length + 2); }
  function r3Rest(pair) { return R3IDS.filter(function (id) { return pair.indexOf(id) < 0; }); }
  // пара партнёров из сохранения: двое разных ребят из пяти, иначе Штанга и Валенок
  function r3Pair(p) { return p && p.length === 2 && p[0] !== p[1] && R3IDS.indexOf(p[0]) >= 0 && R3IDS.indexOf(p[1]) >= 0 ? [p[0], p[1]] : R3PAIRS[0].slice(); }
  /* цвета команд: шапка, шарф и варежки цвета команды, остальная одежда домашняя. У дворников вместо этого оранжевый жилет.
     Штанга дома ходит без шапки: на матч надевает командную */
  function r3Wear(look, team) {
    var o = {}, k, c = team === 0 ? R3COL.me : R3COL.riv; for (k in look) o[k] = look[k]; o.team = team;
    if (look.vest) { o.coat = R3COL.jan[0]; o.coat2 = R3COL.jan[1]; o.teamc = R3COL.jan[0]; return o; }
    if (o.hat === 'none') o.hat = 'pom'; o.hatc = c[0]; o.hat2 = c[1]; o.scarf = c[0]; o.mit = c[0]; o.teamc = c[0]; return o;
  }
  /* события матча: приёмы соперников и двор, вместе одно или два. Погода дня решает, что случится со льдом:
     метель и снег: сугроб на льду; оттепель и мороз: скользко; ясно: без погоды; погоды нет: случайно */
  function r3Plan(q, o) {
    if (o.plan) return o.plan.map(function (e) { return { k: e.k, t: e.t, done: 0 }; });
    if (o.events === false) return [];
    var r = q.rnd, tr = r3TierOf(q.level).tricks || [], wx = q.wx, yard = ['dog', 'mom', 'lump'], n = r() < 0.5 ? 1 : 2, a, y, t;
    if (q.tier === 'own' || q.pair.indexOf('val') >= 0) yard.push('boots');
    if (wx === 'blizzard' || wx === 'snow') yard.push('drift', 'drift', 'lump'); else if (wx === 'thaw' || wx === 'frost') yard.push('slip', 'slip'); else if (wx !== 'clear') yard.push('drift', 'slip');
    y = yard[Math.floor(r() * yard.length)]; t = tr.length ? tr[Math.floor(r() * tr.length)] : '';
    if (n === 1) a = [t && r() < 0.5 ? t : y];
    else if (t) a = r() < 0.5 ? [t, y] : [y, t];
    else { var y2 = yard.filter(function (e) { return e !== y; }); a = [y, y2[Math.floor(r() * y2.length)]]; }
    if (a.length === 2 && a[0] === 'mom') a.reverse();
    return a.map(function (k, i) { return { k: k, t: a.length === 1 ? 15 + r() * 30 : i ? 45 + r() * 30 : 10 + r() * 20, done: 0 }; });
  }
  function r3New(o) {
    o = o || {}; var lv = o.level || 0, tier = r3TierOf(lv), pair = r3Pair(o.pair), rest = r3Rest(pair), rc = r3Cfg(lv), i, k, q;
    q = { v: 2, T: 0, left: o.lamp || R3LAMP, lamp: o.lamp || R3LAMP, level: lv, tier: tier.id, to: o.to || R3TO, sc: [0, 0], ph: 'ready', phT: 1.2, gold: false, gh: R3GH, win: null, how: '',
      mode: o.mode === 'B' ? 'B' : 'A', ui: o.ui === 'deck' ? 'deck' : 'old', passTo: -1, ctl: 0, ctlT: 0, heat: 0, breath: 0, wasFull: false, over: 0, breathing: false, fire: false, calm: 0, PR: null, ix: 0, iy: 0, aimX: null, aim: { x: 160, a: 0, armed: false }, pend: null,
      onet: 0, oneQ: 0, oneX: 160, pokeT: 0, pokeFx: null, pts: 0, lastPts: 0, final: false, decider: false, slow: 0, flash: 0, bootJ: null, dog: null, drift: null, slip: 0, mom: 0, hint: null, hintN: 0, jeerT: 0, lieT: 0,
      wx: o.weather || '', plan: [], log: [],
      s: [], puck: { own: 0, x: 160, y: 330, vx: 0, vy: 0, shot: false, pass: -1, by: 0, who: 0, fromY: 330, top: false, gone: false, wall: 0, one: false, pow: 1, dog: false, boot: false }, roleT: 0, scorer: -1, scT: -1,
      msg: null, bub: [], parts: [], shake: 0, pair: pair, rest: rest, tipT: o.tip ? 7 : 0,
      st: { shots: 0, goals: 0, mate: 0, passes: 0, steals: 0, lost: 0, hot: 0, top: 0, blocks: 0, noGoal: 0, posts: 0, rivShots: 0, onet: 0, oneGoals: 0, wall: 0, wallGoals: 0, poke: 0, pokeOk: 0, tricks: 0, yard: 0, calm: 0, fires: 0, jeers: 0, lies: 0, mateOne: 0, heroG: 0, kidG: 0 },
      rnd: o.rnd || Math.random, ev: o.ev || null, sim: o.sim ? 1 : 0 };
    for (i = 0; i < 6; i++) {
      var s = { i: i, t: i < 3 ? 0 : 1, man: i === 0, hero: i === 0, x: 0, y: 0, vx: 0, vy: 0, tvx: 0, tvy: 0, fx: 0, fy: i < 3 ? -1 : 1, role: '', think: 0, prot: 0, stun: 0, noPick: 0, carry: 0, side: i % 2 ? 1 : -1, st: i * 1.3, up: 0, spd: 0, one: 0, act: '', actT: 0, actD: 0, fall: 0, fallD: 0, stm: 0, bmp: 0, id: '', look: null, cfg: null };
      if (i === 0) { s.id = 'hero'; s.cfg = R3ME; }
      else if (i < 3) { var kid = R3KIDS[pair[i - 1]]; s.id = kid.id; s.look = r3Wear(kid, 0); s.cfg = {}; for (k in R3MATE) s.cfg[k] = R3MATE[k]; for (k in kid.trait) s.cfg[k] = kid.trait[k]; }
      else { s.cfg = rc; if (q.mode === 'A') { s.cfg = {}; for (k in rc) s.cfg[k] = rc[k]; for (k in R3EASE) s.cfg[k] *= R3EASE[k]; } if (tier.id === 'own') { s.id = rest[i - 3]; s.look = r3Wear(R3KIDS[s.id], 1); } else { s.id = tier.id + (i - 3); s.look = r3Wear(R3LOOK[tier.id][i - 3], 1); } }
      q.s.push(s);
    }
    q.plan = r3Plan(q, o);
    r3Fix(q); r3Place(q, 0); return q;
  }
  // расстановка: шайба у команды team (в начале у героя, потом у того, кто пропустил)
  function r3Place(q, team) {
    var p = q.puck, i, s;
    for (i = 0; i < 6; i++) { s = q.s[i]; var mine = s.t === team, j = i % 3, a = mine ? R3ATT : R3DEF, kp = q.s[1].cfg.keeper ? 1 : 0;
      if (s.t === 0) j = mine ? (i === 0 ? 0 : i === 1 ? 1 + kp : 2 - kp) : (i === 0 ? 2 : i === 1 ? 1 - kp : kp);
      s.x = a[j][0]; s.y = s.t ? R3YT + a[j][1] : R3YB - a[j][1]; s.vx = s.vy = s.tvx = s.tvy = 0; s.fx = 0; s.fy = s.t ? 1 : -1; s.prot = 1.6; s.stun = 0; s.slop = 0; s.slopT = 0; s.noPick = 0; s.carry = 0; s.think = 0.3 + 0.1 * i; s.role = ''; s.up = 0; s.one = 0; s.man = i === 0; s.act = ''; s.actT = 0; s.fall = 0; s.stm = 0; s.bmp = 0;
      s.dash = s.wind = s.blind = s.bank = s.tow = s.belly = s.spinT = s.safe = s.noHat = s.pile = s.fly = s.open = 0; s.towing = s.towBy = s.bellyTo = -1; s.fallK = ''; }
    q.pile = null; q.hats = []; q.balls = []; p.pile = false; p.lump = 0;
    p.own = team ? 3 : 0; p.vx = p.vy = 0; p.shot = false; p.pass = -1; p.by = team; p.who = p.own; p.gone = false; p.top = false; p.wall = 0; p.one = false; p.pow = 1; p.dog = false; p.boot = false; s = q.s[p.own]; p.x = s.x; p.y = s.y + s.fy * 6; p.fromY = s.y;
    q.ctl = 0; q.ctlT = 0; q.lock = 0; q.breath = 0; q.wasFull = false; q.over = 0; q.breathing = false; q.aimX = null; q.pend = null; q.roleT = 0; q.scorer = -1; q.onet = 0; q.oneQ = 0;
    if (q.dog) q.dog.st = 'out';
  }
  function r3Ev(q, k, x) { if (q.ev) q.ev(k, x); }
  // короткое действие игрока для анимации: shot, pass, recv, poke. На игру не влияет
  function r3Act(s, a, t) { s.act = a; s.actT = t; s.actD = t; }
  function r3Fall(s, t) { s.fall = t; s.fallD = t; }
  function r3Say(q, t, c, sec, sub) { q.msg = { a: t, b: sub || '', c: c || '#fee761', t: sec || 1.6 }; }
  function r3Bub(q, who, t) { if (q.sim) return; q.bub = q.bub.filter(function (b) { return b.who !== who; }); q.bub.push({ who: who, x: t, t: 2.2 }); }
  function r3Pick(q, a) { return a[Math.floor(q.rnd() * a.length)]; }
  // кто-то с берега кричит
  function r3Shore(q, t) { r3Bub(q, 'fan' + Math.floor(q.rnd() * R3FANS.length), t); }
  function r3Jeer(q) { if (q.T < q.jeerT) return; q.jeerT = q.T + 5; q.st.jeers++; r3Shore(q, r3Pick(q, R3JEER)); }
  function r3HeatUp(q, v) { q.heat = Math.min(1, q.heat + v); q.shake = 0.25; }
  function r3Cool(q, v) { q.heat = Math.max(q.fire ? 0.8 : 0, q.heat - v); }
  function r3Spread(q) { var b = Math.min(1, q.breath), e = (1 - (1 - b) * (1 - b)) * (q.s[q.ctl].y < R3MID ? 1 : 0.5); return Math.max(0.008, (0.035 + q.heat * 0.5) * (1 - 0.85 * e * (1 - 0.6 * q.heat))); }
  function r3Top(q) { return q.wasFull && q.over <= R3BT && q.s[q.ctl].y < R3MID; }
  // темп: в последние 30 секунд, при «гол решает» и в игре до гола всё быстрее (музыка и мигание фонаря)
  function r3Tempo(q) { return q.final || q.decider || q.gold ? 1.6 : 1; }
  // прицел: как aim() в игре. Палец не ведёшь: бросок в центр ворот. Ведёшь вбок: метка едет по воротам
  function r3Aim(q) {
    var h = q.s[q.ctl], P = q.PR, tx = 160, armed = false;
    if (P) { var ax = P.x - P.ox; if (Math.abs(ax) >= 4 || q.T - P.t0 > 0.2) { var ax2 = Math.abs(ax) < 4 ? 0 : ax - (ax > 0 ? 4 : -4); tx = r3Cl(160 + ax2 * R3AIMK, 160 - q.gh - 14, 160 + q.gh + 14); q.aimX = q.aimX == null ? tx : q.aimX + (tx - q.aimX) * 0.4; tx = q.aimX; armed = true; } else q.aimX = null; } else q.aimX = null;
    q.aim = { x: tx, a: Math.atan2(tx - h.x, Math.max(8, h.y - 8 - R3YT)), armed: armed }; return q.aim;
  }
  /* пальцы. Левый: r3Stick(ix, iy) от -1 до 1. Правый: r3Down, r3Move, r3Up.
     Правый палец: держишь: выдох и прицел, отпустил: бросок. Быстрый тап: пас, «дай пас» или тычок клюшкой. Быстрый мазок вбок: стенка от сугроба.
     r3TapAt: тап любым пальцем прямо по партнёру или по сопернику с шайбой */
  function r3Stick(q, ix, iy) { q.ix = ix; q.iy = iy; }
  function r3Down(q, x, y, k) { q.PR = { ox: x, oy: y, x: x, y: y, mv: 0, sp: 0, t0: q.T, k: k || '' }; }
  function r3Move(q, x, y) { var P = q.PR; if (!P) return; P.mv += r3Hyp(x - P.x, y - P.y); P.x = x; P.y = y; }
  function r3Up(q, cancel) {
    var P = q.PR; if (!P) return ''; var quick = q.T - P.t0 < R3QUICK, r = '';
    // круг 5: быстрый мазок: рывок в сторону мазка. Рывок не готов: ничего не случится (ни паса, ни броска)
    var sx = P.x - P.ox, sy = P.y - P.oy, sw = r3Hyp(sx, sy);
    if (!cancel && q.ph === 'play' && sw >= R3SWIPE && q.T - P.t0 < R3SWIPET) r = r3Dash(q, q.ctl, sx / sw, sy / sw) || 'wait';
    // круг 6: главная кнопка под большим пальцем (P.k === 'A'). С шайбой (или пас летит тебе): бросок, и по быстрому касанию тоже. Без шайбы: тычок, «дай пас», куча-мала
    else if (!cancel && q.ph === 'play' && P.k === 'A') { var pk = q.puck, mine = pk.own === q.ctl || (pk.own < 0 && pk.pass === q.ctl && pk.by === 0 && !pk.dog); if (mine && !q.pile) { r3Aim(q); r = r3Shoot(q); } else r = r3Tap(q); }
    else if (!cancel && q.ph === 'play') { r3Aim(q); r = !quick ? r3Shoot(q) : r3Tap(q, P.x, P.y); }
    q.PR = null; q.aimX = null; q.calm = 0; return r;
  }
  function r3TapAt(q, x, y) {
    if (q.ph !== 'play') return ''; var p = q.puck, c = p.own >= 0 ? q.s[p.own] : null, i, dc = c && c.t === 1 ? r3Hyp(c.x - x, c.y - 16 - y) : 1e9;
    // круг 5: куча-мала: любой тап помогает встать. Сдвинутый валенок соперника: тап по нему возвращает ворота. Тап по своим на сугробе: снежок
    if (q.pile) { q.pile.n++; return 'pile'; }
    if (q.boots && q.boots.top) { var mo = r3Mouth(q, true); if (r3Hyp((q.boots.side < 0 ? mo[0] : mo[1]) - x, R3YT - 2 - y) < 24) { q.boots = null; q.pts += 50; q.st.boots++; r3Say(q, 'ЗАМЕТИЛ!', '#fee761', 1.4, 'ВОРОТА НА МЕСТЕ: +50'); r3Ev(q, 'full'); return 'boots'; } }
    var sh = r3ShoreAt(q, x, y); if (sh) return r3Ball(q, 0, sh);
    // режим А, шайба не у нас: тап по своему партнёру забирает управление на него. Партнёр вплотную к сопернику с шайбой: решает, к кому тап ближе
    if (r3CanSwap(q)) { var b = -1, bd = 28; for (i = 0; i < 3; i++) { if (i === q.ctl) continue; var dm = r3Hyp(q.s[i].x - x, q.s[i].y - 16 - y); if (dm < bd) { bd = dm; b = i; } } if (b >= 0 && bd < dc) return r3Swap(q, b); }
    if (dc < 34) return r3Poke(q);
    if (c && c.t === 0 && !c.man && r3Hyp(c.x - x, c.y - 16 - y) < 30) return r3Call(q);
    if (c && c.man) for (i = 0; i < 3; i++) if (i !== q.ctl && r3Hyp(q.s[i].x - x, q.s[i].y - 16 - y) < 30) return r3HeroPass(q, q.s[i]) ? 'pass' : '';
    return '';
  }
  // быстрый тап: с шайбой пас партнёру; шайба у партнёра: «дай пас!», он отдаёт сразу; шайба у соперника: тычок клюшкой
  function r3Tap(q, x, y) {
    if (q.pile && q.ph === 'play') { q.pile.n++; return 'pile'; }
    var p = q.puck, r = x == null ? '' : r3TapAt(q, x, y); if (r) return r;
    if (p.own === q.ctl) return r3HeroPass(q) ? 'pass' : '';
    if (p.own >= 0 && p.own < 3) return r3Call(q);
    if (p.own >= 3) return r3Poke(q);
    return '';
  }
  function r3Call(q) { var p = q.puck, m = p.own >= 0 ? q.s[p.own] : null; if (!m || m.t !== 0 || m.man) return ''; r3PassGo(q, m, q.s[q.ctl]); q.st.calls = (q.st.calls || 0) + 1; return 'call'; }
  /* тычок клюшкой, круг 4: без случайности. Достал клюшкой (R3POKE) и соперник шайбу не прикрыл: шайба твоя.
     Прикрывает: полсекунды после приёма (prot), когда стоит к тебе спиной и когда нарочно закрыл шайбу корпусом (shield). Мимо или в прикрытую: секунду стоишь (R3MISS) */
  function r3Covered(q, c, h) { var d = r3Hyp(h.x - c.x, h.y - c.y) || 1; if (c.open > 0) return c.prot > 0.2; return c.prot > 0.2 || c.shield > 0 || (c.fx * (h.x - c.x) + c.fy * (h.y - c.y)) / d < -0.3; }
  function r3Poke(q) {
    var p = q.puck, h = q.s[q.ctl], c = p.own >= 3 ? q.s[p.own] : null; if (!c || q.pokeT > 0 || h.stun > 0 || h.blind > 0 || h.dash > 0 || h.towing >= 0) return '';
    var d = r3Hyp(c.x - h.x, c.y - h.y); if (d > R3POKE * 1.5) return 'far';
    q.pokeT = R3MISS; q.st.poke++; q.pokeFx = { x: c.x, y: c.y, t: 0.25, ok: 0 }; h.fx = (c.x - h.x) / (d || 1); h.fy = (c.y - h.y) / (d || 1); r3Act(h, 'poke', 0.28);
    if (d <= R3POKE && !r3Covered(q, c, h)) { p.own = -1; r3Take(q, h.i, 'steal'); c.stun = 0.5; c.stm = 0.5; r3Act(h, 'poke', 0.28); q.pokeT = 0.3; q.st.steals++; q.st.pokeOk++; q.pokeFx.ok = 1; r3Ev(q, 'steal'); return 'poke'; }
    h.stun = Math.max(h.stun, R3MISS); h.frz = R3MISS; if (d <= R3POKE) { q.pokeFx.cov = 1; r3Say(q, 'ПРИКРЫЛ ШАЙБУ', '#e43b44', 0.9); } r3Ev(q, 'block'); return 'miss';
  }
  function r3Release(q, k, dx, dy, v, o) {
    var p = q.puck, s = q.s[k]; p.own = -1; p.x = r3Cl(s.x + dx * 9, R3XL + 3, R3XR - 3); p.y = r3Cl(s.y + dy * 9, R3YT + 2, R3YB - 2); if (p.lump > 0) v = Math.min(v, 230); p.vx = dx * v; p.vy = dy * v; p.shot = !!o.shot; p.pass = o.pass == null ? -1 : o.pass; p.by = s.t; p.who = k; p.fromY = s.y; p.top = !!o.top;
    p.wall = 0; p.hp = 0; p.auto = o.auto ? 1 : 0; p.one = !!o.one; p.pow = o.pow || 1; p.boot = !!(o.shot && s.cfg.boot);
    s.noPick = 0.35; s.carry = 0; s.fx = dx; s.fy = dy; r3Act(s, o.shot ? 'shot' : 'pass', o.shot ? 0.34 : 0.22);
    if (o.one && Math.abs(dy) > 0.2) for (var i = 0; i < 6; i++) { var g = q.s[i]; if (g.t === s.t || g.role !== 'keep' || g.stun > 0 || !g.cfg.anti) continue; var lx = p.x + dx * (g.y - p.y) / dy, e = lx - g.x, m = Math.min(Math.abs(e), g.cfg.anti * R3LUNGE); g.x += (e > 0 ? 1 : -1) * m; }
  }
  /* бросок того, кого ведёт игрок. С лёта (принял пас и бросил за 0.6 с): разброс вдвое уже, шайба на 20% быстрее.
     Отпустил палец, пока пас ещё летит к тебе: бросок сам случится в момент приёма */
  function r3Shoot(q) {
    var h = q.s[q.ctl], p = q.puck; if (q.ph !== 'play') return '';
    if (p.own !== h.i) { if (p.own < 0 && p.pass === h.i && p.by === 0 && !p.dog) { q.oneQ = 0.7; q.oneX = q.aim.armed ? q.aim.x : 160; return 'wait'; } return ''; }
    var A = q.aim, b = Math.min(1, q.breath), one = q.onet > 0, top = r3Top(q), sp = top ? 0 : r3Spread(q) * (one ? 0.6 : 1) * (h.cfg.acc || 1), ang = A.a + (q.rnd() * 2 - 1) * sp, pow = (top ? 1.25 : 1) * (one ? 1.15 : 1) * (h.cfg.fly || 1);
    q.pend = { breath: b >= 0.5, top: top, hot: q.heat >= R3HOT, far: h.y >= R3MID, one: one };
    r3Release(q, h.i, Math.sin(ang), -Math.cos(ang), R3FLY * pow, { shot: 1, top: top, one: one, pow: pow });
    q.st.shots++; if (top) q.st.top++; if (one) q.st.onet++; if (q.heat >= R3HOT) q.st.hot++; q.breath = 0; q.over = 0; q.wasFull = false; q.breathing = false; q.onet = 0; q.oneQ = 0; r3Ev(q, one ? 'one' : 'shot', { pow: pow, top: top, man: 1 }); return one ? 'one' : 'shot';
  }
  // расстояние от точки до отрезка
  function r3Seg(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? r3Cl(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return r3Hyp(px - ax - dx * t, py - ay - dy * t); }
  function r3Lane(q, team, ax, ay, bx, by, add) { for (var i = 0; i < 6; i++) { var o = q.s[i]; if (o.t === team || o.stun > 0) continue; if (r3Seg(o.x, o.y, ax, ay, bx, by) < o.cfg.reach + (add || 3)) return false; } return true; }
  function r3Open(q, s, tx, ty, add) { return r3Lane(q, s.t, s.x, s.y, tx, ty, add); }
  function r3Near(q, s) { var b = null, bd = 1e9; for (var i = 0; i < 6; i++) { var o = q.s[i]; if (o.t === s.t) continue; var d = r3Hyp(o.x - s.x, o.y - s.y); if (d < bd) { bd = d; b = o; } } return { s: b, d: bd }; }
  // пас. Голова кипит: пас улетает в сторону
  /* круг 4. auto: пас игрока открытому партнёру (r3Ready): партнёр бьёт с лёта сам, управление остаётся на пасующем.
     После нашего паса сторож соперника полсекунды стоит, где стоял (late). Не чаще раза в полторы секунды, чтобы перепасовка на месте не замораживала его навсегда */
  function r3Ready(q, m) { return m.t === 0 && !m.man && !(m.stun > 0) && m.y < R3MID - 10 && r3Hyp(160 - m.x, R3YT - m.y) < Math.max(130, m.cfg.range || 0) && r3Open(q, m, 160, R3YT, 1); }
  function r3PassGo(q, s, m, auto) {
    // режим А: принимающего сразу ведёт игрок, сам он дальше не едет: упреждение маленькое
    var ld = q.mode === 'A' && m.t === 0 ? 0.08 : 0.22, lx = m.x + m.vx * ld - s.x, ly = m.y + m.vy * ld - s.y, d, dx, dy;
    // круг 6: наш пас летит туда, где принимающий окажется, когда шайба долетит. Того, кого после паса поведёт игрок, считаем по левому пальцу
    if (s.t === 0 && m.t === 0) { var L = r3Lead(q, s, m, auto); lx = L[0] - s.x; ly = L[1] - s.y; }
    d = r3Hyp(lx, ly) || 1; dx = lx / d; dy = ly / d;
    if ((s.man && q.fire) || s.blind > 0) { var a = (q.rnd() < 0.5 ? -1 : 1) * (0.25 + 0.3 * q.rnd()), ca = Math.cos(a), sa = Math.sin(a), nx = dx * ca - dy * sa; dy = dx * sa + dy * ca; dx = nx; }
    r3Release(q, s.i, dx, dy, R3PASSV, { pass: m.i, auto: auto }); r3Ev(q, 'pass');
    if (s.t === 0) for (var i = 3; i < 6; i++) { var g = q.s[i]; if (g.role === 'keep' && !(g.lateCd > 0)) { g.late = R3LATE * (g.cfg.lateK == null ? 1 : g.cfg.lateK); g.lateCd = 1.5; } }
  }
  function r3Lead(q, s, m, auto) {
    var vx = m.vx, vy = m.vy, x = m.x, y = m.y, k, t, im, mv;
    if (q.mode === 'A' && !auto && s.man) { im = r3Hyp(q.ix, q.iy); mv = m.cfg.mv || R3SPEED; if (im < 0.18) { vx = vy = 0; } else { vx = q.ix / Math.max(1, im) * mv; vy = q.iy / Math.max(1, im) * mv; } }
    for (k = 0; k < 3; k++) { t = Math.min(0.8, r3Hyp(x - s.x, y - s.y) / (R3PASSV * 0.85)); x = r3Cl(m.x + vx * t * R3LEADK, R3XL + 10, R3XR - 10); y = r3Cl(m.y + vy * t * R3LEADK, R3YT + 10, R3YB - 8); }
    return [x, y];
  }
  // куда ехать принимающему: ближайшая точка на пути шайбы; шайба уже проехала или почти стоит: к самой шайбе. miss: сколько до пути
  function r3RecvAim(q, s) {
    var p = q.puck, v = r3Hyp(p.vx, p.vy), ux, uy, pr, cx, cy; if (v < 40) return { x: p.x, y: p.y, miss: r3Hyp(p.x - s.x, p.y - s.y), ux: 0, uy: 0 };
    ux = p.vx / v; uy = p.vy / v; pr = (s.x - p.x) * ux + (s.y - p.y) * uy; if (pr < 0) return { x: p.x + p.vx * 0.1, y: p.y + p.vy * 0.1, miss: r3Hyp(p.x - s.x, p.y - s.y), ux: 0, uy: 0 };
    cx = r3Cl(p.x + ux * pr, R3XL + 6, R3XR - 6); cy = r3Cl(p.y + uy * pr, R3YT + 6, R3YB - 2); return { x: cx, y: cy, miss: r3Hyp(cx - s.x, cy - s.y), ux: ux, uy: uy };
  }
  /* круг 6, автопас: кому уйдёт пас, игра выбирает сама и показывает заранее (жёлтое кольцо). Важнее всего: открыт ли партнёр (линия паса свободна), стоит ли он под бросок с лёта,
     ближе ли он к чужим воротам и куда смотрит левый палец (или куда едет игрок). Прошлый выбор чуть липкий, чтобы кольцо не прыгало */
  function r3PassPick(q, h, prev) {
    var ix = q.ix, iy = q.iy, im = r3Hyp(ix, iy), best = null, bs = -1e9, i;
    for (i = 0; i < 3; i++) { if (i === h.i) continue; var m = q.s[i], dx = m.x - h.x, dy = m.y - h.y, d = r3Hyp(dx, dy) || 1, sc = (h.y - m.y) * 0.4 - d * 0.1 + (r3Open(q, h, m.x, m.y) ? 60 : 0) + (m.hero ? 12 : 0) + (r3Ready(q, m) ? 45 : 0);
      if (im > 0.3) sc += (dx * ix + dy * iy) / d / im * 70; if (m.stun > 0.3 || m.bank > 0 || m.pile) sc -= 80; if (prev === i) sc += 10; if (sc > bs) { bs = sc; best = m; } }
    return best;
  }
  function r3HeroPass(q, to) {
    var h = q.s[q.ctl], ix = q.ix, iy = q.iy, im = r3Hyp(ix, iy), best = to || null, bs = -1e9, i;
    if (q.puck.own !== h.i) return false;
    if (!best) best = r3PassPick(q, h, q.passTo);
    if (!best) return false; var auto = r3Ready(q, best), lane = r3Open(q, h, best.x, best.y); r3PassGo(q, h, best, auto); q.puck.hp = lane ? 2 : 1; if (lane) q.st.pOpen++; q.st.passes++; if (auto) q.st.autoPass = (q.st.autoPass || 0) + 1; q.pend = null; return true;
  }
  // шайбу взял игрок k
  function r3Take(q, k, how) {
    var p = q.puck, s = q.s[k], was = p.by, auto = p.auto && how === 'recv' && s.t === 0 && !s.man; r3ShotEnd(q, false); p.auto = 0; if (p.hp) { if (s.t === 0) { q.st.passOk++; if (p.hp === 2) q.st.pOpenOk++; } else q.st.passCut++; p.hp = 0; }
    if (how === 'icept' && s.man) { q.st.steals++; if (p.pass >= 3) { q.st.icept = (q.st.icept || 0) + 1; r3Say(q, 'ПЕРЕХВАТ!', '#2ce8f5', 0.9); } r3Ev(q, 'steal'); }
    p.own = k; p.shot = false; p.pass = -1; p.vx = p.vy = 0; p.by = s.t; p.wall = 0; p.one = false; p.boot = false; s.prot = how === 'block' ? 1.2 : 0.7; s.clear = how === 'block' ? 1 : 0; s.carry = 0; s.side = q.rnd() < 0.5 ? -1 : 1; s.think = Math.min(s.think, 0.25); q.roleT = 0; s.one = 0;
    if (s.t === 0 && q.mode === 'A' && !auto) r3SetCtl(q, k);
    if (how === 'recv' || how === 'get') { r3Act(s, 'recv', 0.24); if (how === 'recv' && s.t === 0) r3Ev(q, 'recv'); } else r3Act(s, 'poke', 0.2);
    if (s.man) { q.breath = 0; q.wasFull = false; q.over = 0; if (how === 'recv') { q.onet = R3ONE; if (q.oneQ > 0) { q.oneQ = 0; q.aim = { x: q.oneX, a: Math.atan2(q.oneX - s.x, Math.max(8, s.y - 8 - R3YT)), armed: true }; r3Shoot(q); } } }
    else if (auto) { s.one = 1; s.prot = 0.3; s.think = 0.06; }
    else if (how === 'recv' && s.t === 0) {
      // партнёр принял пас в зоне броска: может ударить с лёта сам (Пушка почти всегда)
      var d = r3Hyp(160 - s.x, R3YT - s.y); if (s.y < R3MID - 10 && d < s.cfg.range && q.rnd() < (s.cfg.shoot ? 0.9 : 0.35) && r3Open(q, s, 160, R3YT, 1)) { s.one = 1; s.prot = 0.3; s.think = 0.1; }
    }
    return was;
  }
  // бросок игрока кончился: гол или мимо. Мимо без выдоха греет голову сильнее. Горячая голова промазала: берег подкалывает
  function r3ShotEnd(q, goal) { var e = q.pend; if (!e) return; q.pend = null; if (goal) { r3Cool(q, e.breath ? 0.12 : 0.04); return; } r3HeatUp(q, e.breath ? 0.05 : 0.13); if (e.hot || q.fire) r3Jeer(q); }
  function r3Goal(q, team) {
    var p = q.puck, i, sc = q.s[p.who], tier = r3TierOf(q.level), mine = team === 0, e = q.pend, byMan = !!e;
    var top = !!(e && e.top), one = p.one, boot = p.boot === 2;
    q.lastT = team; q.sc[team]++; p.gone = false; p.shot = false; p.pass = -1; p.vx *= 0.5; p.vy *= 0.5; q.ph = 'goal'; q.phT = 3.6; q.scorer = sc && sc.t === team ? sc.i : -1; q.scT = q.T; q.aimX = null; q.breath = 0; q.wasFull = false; q.breathing = false; q.onet = 0; q.oneQ = 0;
    q.slow = 0.9; q.flash = 0.4; q.bootJ = { top: mine ? 1 : 0, t: 1.4 }; q.hint = null;
    for (i = 0; i < 6; i++) if (q.s[i].t === team) q.s[i].up = 2.4;
    if (mine) {
      var hero = q.scorer === 0, pts = (hero ? R3PTS.hero : R3PTS.goal) + (one ? R3PTS.one : 0) + (top ? R3PTS.top : 0);
      r3ShotEnd(q, byMan); if (byMan || q.scorer === 0) q.st.goals++; else q.st.mate++; if (hero) q.st.heroG++; else q.st.kidG++; if (one) q.st.oneGoals++; q.pts += pts; q.lastPts = pts;
      r3Say(q, 'ГОЛ!', '#fee761', 2.2, boot ? 'ОТ ВАЛЕНКА И В ВОРОТА' : one ? 'С ЛЁТА!' : top ? 'ИДЕАЛЬНЫЙ БРОСОК' : hero ? 'ЗАБИЛ ГЕРОЙ' : sc && sc.look && q.scorer > 0 ? sc.look.name : '');
      if (q.scorer > 0) r3Bub(q, q.scorer, q.s[q.scorer].look.g); else { var m = q.s[1 + Math.floor(q.rnd() * 2)]; r3Bub(q, m.i, m.look.c); }
      r3Shore(q, r3Pick(q, R3YAY)); r3Ev(q, 'goal');
    } else {
      // пропустили: голова кипит, пока не выдохнешь долго
      q.pend = null; q.fire = true; q.calm = 0; q.st.fires++; r3HeatUp(q, 0.25); q.heat = Math.max(q.heat, 0.8); q.lieT = q.T + 8 + 6 * q.rnd();
      r3Say(q, 'ПРОПУСТИЛИ', '#e43b44', 2.4, 'ГОЛОВА КИПИТ. ДЕРЖИ ПАЛЕЦ: ДОЛГИЙ ВЫДОХ');
      var r = q.scorer >= 3 ? q.scorer : 3; r3Bub(q, r, q.s[r].look.g || tier.g || 'Гол!'); r3Bub(q, 1, r3Pick(q, R3SAD)); q.jeerT = 0; r3Jeer(q); r3Ev(q, 'rival');
    }
    for (i = 0; i < 22; i++) q.parts.push({ x: p.x, y: mine ? R3YT : R3YB, vx: -110 + q.rnd() * 220, vy: (mine ? 1 : -1) * (30 + q.rnd() * 150), l: 0.9, c: i % 2 ? '#ffffff' : mine ? '#fee761' : '#e43b44' });
    if (q.sc[team] >= q.to || q.gold) { q.win = mine; q.how = q.gold ? 'gold' : 'five'; }
    else if (q.sc[0] === q.to - 1 && q.sc[1] === q.to - 1) q.decider = true;
  }
  function r3End(q, win, how) { q.win = win; q.how = how; q.ph = 'end'; q.phT = 2.4; q.PR = null; q.hint = null; r3Say(q, win ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ', win ? '#fee761' : '#e43b44', 3, how === 'lamp' ? 'ФОНАРЬ МИГНУЛ: ПО ДОМАМ' : ''); r3Ev(q, win ? 'win' : 'lose'); }
  /* кого ведёт игрок. Режим Б: всегда героя. Режим А: того, у кого шайба; пас летит своему: принимающего;
     шайба у соперника или ничья: ближайшего к шайбе (смена не чаще раза в полсекунды и только если другой заметно ближе) */
  function r3SetCtl(q, k, hand) { if (q.ctl === k) return; q.ctlFrom = q.ctl; q.ctl = k; q.ctlT = q.T; q.ctlFx = q.T; q.ctlHand = hand ? 1 : 0; q.roleT = 0; for (var i = 0; i < 3; i++) q.s[i].man = i === k; q.breath = 0; q.wasFull = false; q.over = 0; q.aimX = null; r3Ev(q, hand ? 'swap' : 'ctl'); }
  /* ручная смена (режим А). Можно, пока шайба не у нас и пас нам не летит: с шайбой смена это пас.
     r3Swap(q, k): взять партнёра k. Без k: ближайшего к шайбе из двух других. После ручной смены игра 3 секунды не переключает сама (q.lock) */
  function r3CanSwap(q) { var p = q.puck; return q.mode === 'A' && q.ph === 'play' && !(p.own >= 0 && p.own < 3) && !(p.own < 0 && p.pass >= 0 && p.pass < 3 && p.by === 0 && !p.dog); }
  function r3Swap(q, k) {
    if (!r3CanSwap(q)) return ''; var p = q.puck, i, d, bd = 1e9;
    if (k == null) for (i = 0; i < 3; i++) { if (i === q.ctl) continue; d = r3Hyp(q.s[i].x - p.x, q.s[i].y - p.y) + (q.s[i].stun > 0.3 ? 400 : 0); if (d < bd) { bd = d; k = i; } }
    if (k == null || k === q.ctl || k < 0 || k > 2) return '';
    r3SetCtl(q, k, 1); q.lock = q.T + 3; q.st.swaps = (q.st.swaps || 0) + 1; return 'swap';
  }
  /* кнопка под катком, рядом с паузой: одна на «другого игрока». Она вне льда, поэтому не спорит с пальцами (выдох, тап, мазок вбок). Режим А: с шайбой «ПАС», без шайбы «СМЕНА». Режим Б: с шайбой «ПАС», шайба у партнёра «ДАЙ ПАС», иначе кнопки нет */
  function r3Btn(q) { var p = q.puck; if (q.ph !== 'play') return q.mode === 'A' ? 'СМЕНА' : ''; if (p.own === q.ctl) return 'ПАС'; if (q.mode === 'A') return 'СМЕНА'; return p.own > 0 && p.own < 3 ? 'ДАЙ ПАС' : ''; }
  /* круг 6, управление «кнопки под пальцами» (q.ui === 'deck'). Главная кнопка под большим пальцем: с шайбой «БРОСОК» (держи: выдох и прицел, отпусти: бросок), без шайбы «ОТБОР» (тычок),
     шайба у партнёра «ДАЙ ПАС», в куче «ТАПАЙ!». Быстрый мазок от неё: рывок. Вторая кнопка прежняя: «ПАС / СМЕНА / ДАЙ ПАС» */
  function r3Main(q) { var p = q.puck; if (q.pile && q.ph === 'play') return 'ТАПАЙ!'; if (p.own === q.ctl || (p.own < 0 && p.pass === q.ctl && p.by === 0 && !p.dog)) return 'БРОСОК'; if (p.own >= 0 && p.own < 3) return 'ДАЙ ПАС'; return 'ОТБОР'; }
  function r3MainOn(q) { var p = q.puck, b = r3Main(q), h = q.s[q.ctl]; if (q.ph !== 'play') return false; if (b !== 'ОТБОР') return true; return p.own >= 3 && !(q.pokeT > 0) && r3Hyp(q.s[p.own].x - h.x, q.s[p.own].y - h.y) <= R3POKE * 1.5; }
  function r3BtnDo(q) { var b = r3Btn(q); if (q.ph !== 'play' || !b) return ''; return b === 'СМЕНА' ? r3Swap(q) : r3Tap(q); }
  function r3Ctl(q) {
    if (q.mode !== 'A') { if (q.ctl !== 0) r3SetCtl(q, 0); return; }
    var p = q.puck, i, b = q.ctl, bd, d, tx = p.x + p.vx * 0.12, ty = p.y + p.vy * 0.12;
    if (p.own >= 0 && p.own < 3) { if (q.s[p.own].one && !q.s[p.own].man) return; return r3SetCtl(q, p.own); }
    if (p.own < 0 && p.pass >= 0 && p.pass < 3 && p.by === 0 && !p.dog) { if (p.auto) return; return r3SetCtl(q, p.pass); }
    if (p.own < 0 && p.shot && p.one && p.by === 0 && p.who < 3 && p.who !== q.ctl) return;   // партнёр бьёт с лёта: управление не прыгает на него
    if (q.T - q.ctlT < 0.5 || q.T < q.lock) return;
    bd = r3Hyp(q.s[b].x - tx, q.s[b].y - ty) - 26;
    for (i = 0; i < 3; i++) { if (i === q.ctl || q.s[i].stun > 0.3 || q.s[i].role === 'keep') continue; d = r3Hyp(q.s[i].x - tx, q.s[i].y - ty); if (d < bd) { bd = d; b = i; } }
    r3SetCtl(q, b);
  }
  // роли тех, кого ведёт игра. С шайбой: car ведёт, wing открывается, back страхует. Без шайбы: keep сторожит валенки, chase идёт в отбор, cover закрывает пас
  function r3Roles(q) {
    var p = q.puck, own = p.own, ot = own >= 0 ? q.s[own].t : -1, t;
    function dist(s, x, y) { return r3Hyp(s.x - x, s.y - y); }
    for (t = 0; t < 2; t++) {
      var a = q.s.filter(function (s) { return s.t === t && !s.man; }), gy = t ? R3YT : R3YB, ay = t ? R3YB : R3YT, hero = t === 0 ? q.s[q.ctl] : null, rest, k;
      a.forEach(function (s) { s.role = ''; });
      if (ot === t) {
        rest = a.filter(function (s) { if (s.i === own) { s.role = 'car'; return false; } return true; }).sort(function (u, v) { return dist(u, 160, ay) + (u.cfg.keeper ? 200 : 0) - dist(v, 160, ay) - (v.cfg.keeper ? 200 : 0); });
        if (rest.length === 2) { rest[0].role = 'wing'; rest[1].role = 'back'; } else if (rest.length === 1) rest[0].role = hero && own !== hero.i ? 'back' : 'wing';
        if (hero && own === hero.i && q.mode === 'A' && rest.length === 2 && hero.y < R3MID + 10) { rest[0].role = 'wing'; rest[1].role = rest[1].cfg.keeper ? 'back' : 'wing2'; }
      } else if (ot >= 0) {
        var c = q.s[own]; rest = a.slice().sort(function (u, v) { return dist(u, 160, gy) - (u.cfg.keeper ? 90 : 0) - dist(v, 160, gy) + (v.cfg.keeper ? 90 : 0); });
        k = rest.shift(); k.role = q.gold ? 'chase' : 'keep'; rest.sort(function (u, v) { return dist(u, c.x, c.y) - dist(v, c.x, c.y); });
        if (rest[0]) rest[0].role = 'chase'; if (rest[1]) rest[1].role = q.gold ? 'chase' : 'cover';
      } else {
        rest = a.slice(); if (p.pass >= 0 && q.s[p.pass].t === t && !q.s[p.pass].man) { q.s[p.pass].role = 'recv'; rest = rest.filter(function (s) { return s.i !== p.pass; }); }
        var mineP = p.pass >= 0 && q.s[p.pass].t === t;
        rest.sort(function (u, v) { return dist(u, p.x, p.y) - dist(v, p.x, p.y); });
        if (rest.length && !mineP) { var g = rest[0], hd = hero ? dist(hero, p.x, p.y) : 1e9; if (!hero || dist(g, p.x, p.y) < hd - 20 || hd > 110 || (p.y - R3MID) * (t ? -1 : 1) > 60) { g.role = 'get'; rest.shift(); } }
        rest.sort(function (u, v) { return dist(u, 160, gy) - (u.cfg.keeper ? 90 : 0) - dist(v, 160, gy) + (v.cfg.keeper ? 90 : 0); });
        if (rest[0]) rest[0].role = mineP ? 'wing' : q.gold ? 'cover' : 'keep'; if (rest[1]) rest[1].role = mineP ? 'back' : 'cover';
      }
    }
  }
  // куда едет игрок, которого ведёт игра
  function r3Go(q, s) {
    var p = q.puck, c = s.cfg, dir = s.t ? 1 : -1, ag = s.t ? R3YB : R3YT, og = s.t ? R3YT : R3YB, tx = s.x, ty = s.y, v = c.v, car = p.own >= 0 ? q.s[p.own] : null, n, dx, dy, d;
    if (s.role === 'car') { tx = 160 + s.side * 34; ty = ag - dir * 80; n = r3Near(q, s); if (n.s && n.d < 48 && (n.s.y - s.y) * dir > -8) tx += (s.x >= n.s.x ? 1 : -1) * 62; v *= 0.9; }
    else if (s.role === 'wing') { tx = (car ? car.x : p.x) > 160 ? 98 : 222; ty = ag - dir * 72; }
    else if (s.role === 'wing2') { tx = (car ? car.x : p.x) > 160 ? 196 : 124; ty = ag - dir * 128; }
    else if (s.role === 'back') { dx = p.x - 160; dy = p.y - og; d = r3Hyp(dx, dy) || 1; var bd = Math.min(96, Math.max(c.kd, d * 0.4)); tx = 160 + dx / d * bd; ty = og + dy / d * bd; }
    else if (s.role === 'keep' && s.late > 0) { s.tvx = 0; s.tvy = 0; return; }
    else if (s.role === 'keep') {
      var kx = p.x, ky = p.y; if (c.anti && p.own < 0 && p.pass >= 0 && q.s[p.pass].t !== s.t) { kx += (q.s[p.pass].x - kx) * c.anti; ky += (q.s[p.pass].y - ky) * c.anti; }
      dx = kx - 160; dy = ky - og; d = r3Hyp(dx, dy) || 1; tx = 160 + dx / d * c.kd + s.slop; ty = og + dy / d * c.kd; if (r3Hyp(tx - s.x, ty - s.y) < 26 && kx === p.x) v = c.kv;
      if (s.t === 1 && p.own === q.ctl && q.aim.armed) tx += c.read * (q.aim.x - 160) * 1.4;
      tx = r3Cl(tx, 160 - q.gh - 8, 160 + q.gh + 8);
      if (p.own < 0 && !p.shot && !p.dog && r3Hyp(p.x - s.x, p.y - s.y) < 46) { tx = p.x; ty = p.y; v = c.v; }
    }
    else if (car && (s.role === 'chase' || (s.role === 'cover' && s.t === 1 && car.man && q.lone >= 1))) { tx = car.x + car.vx * 0.15; ty = car.y + car.vy * 0.15; if (s.t === 1 && car.man && q.lone > 0) v *= 1 + R3LONEV * q.lone; }
    else if (s.role === 'cover') { dx = p.x - 160; dy = p.y - og; d = r3Hyp(dx, dy) || 1; var cd = Math.min(c.sd || 66, d * 0.6); tx = 160 + dx / d * cd; ty = og + dy / d * cd;
      if (s.t === 1 && c.anti && car && car.t === 0) { var wm = null, wi; for (wi = 0; wi < 3; wi++) { var w0 = q.s[wi]; if (w0 !== car && w0.y < R3MID - 10 && (!wm || w0.y < wm.y)) wm = w0; } if (wm) { var wl = r3Hyp(160 - wm.x, og - wm.y) || 1, wk = Math.min(1, 26 / wl), mx = wm.x + (160 - wm.x) * wk, my = wm.y + (og - wm.y) * wk; tx += (mx - tx) * c.anti; ty += (my - ty) * c.anti; } } }
    else if (s.role === 'recv' && s.t === 0 && p.by === 0) { var ra = r3RecvAim(q, s); tx = ra.x; ty = ra.y; }
    else if (s.role === 'get' || s.role === 'recv') { tx = p.x + p.vx * 0.12; ty = p.y + p.vy * 0.12; }
    dx = tx - s.x; dy = ty - s.y; d = r3Hyp(dx, dy);
    if (d < 3) { s.tvx = 0; s.tvy = 0; } else { var k = d < 14 ? d / 14 : 1; s.tvx = dx / d * v * k; s.tvy = dy / d * v * k; }
  }
  // решение того, кто с шайбой: бросить, отдать или ехать дальше
  function r3Think(q, s) {
    var p = q.puck; if (p.own !== s.i) return; var c = s.cfg, dir = s.t ? 1 : -1, ag = s.t ? R3YB : R3YT, d = r3Hyp(160 - s.x, ag - s.y), inHalf = (s.y - R3MID) * dir > 10, n = r3Near(q, s), h = q.s[0], i;
    function shoot(one) {
      var k = null, kd = 1e9; for (i = 0; i < 6; i++) { var o = q.s[i]; if (o.t === s.t) continue; var e = r3Hyp(o.x - 160, o.y - ag); if (e < kd) { kd = e; k = o; } }
      var ax = q.rnd() < (one && s.t === 0 ? 0.9 : c.iq || 0) ? 160 + (k && k.x > 160 ? -1 : 1) * (q.gh - 8) * (0.4 + 0.6 * q.rnd()) : 160 + (q.rnd() * 2 - 1) * (q.gh - 6), a = Math.atan2(ax - s.x, Math.abs(ag - s.y)) + (q.rnd() * 2 - 1) * c.err * (one ? 0.6 : 1), pw = (c.pow || 0.9) * (one ? 1.15 : 1);
      r3Release(q, s.i, Math.sin(a), dir * Math.cos(a), R3FLY * pw, { shot: 1, one: one, pow: pw }); if (s.t) q.st.rivShots++; else if (one) q.st.mateOne++; r3Ev(q, one ? 'one' : 'shot', { pow: pw });
    }
    if (s.one) { s.one = 0; return shoot(true); }
    if (s.t === 1 && !(s.shield > 0) && !(s.shCd > 0)) { var mn = q.s[q.ctl]; if (r3Hyp(mn.x - s.x, mn.y - s.y) < 60) { s.shield = R3SHON; s.shCd = R3SHON + Math.max(0.3, R3SHGAP * (1 - (c.guard || 0)) - 0.1); } }
    // у своих ворот под давлением или после пойманного броска: пас вперёд, а если некому, выброс к сугробу
    var og = s.t ? R3YT : R3YB, dOwn = r3Hyp(s.x - 160, s.y - og);
    if (dOwn < 100 && (n.d < 44 || s.clear)) {
      s.clear = 0; var fw = null, fd = dOwn + 36; for (i = 0; i < 6; i++) { var w = q.s[i]; if (w.t !== s.t || w === s) continue; var wd = r3Hyp(w.x - 160, w.y - og) + (w.man ? 30 : 0); if (wd > fd && r3Open(q, s, w.x, w.y)) { fd = wd; fw = w; } }
      if (fw) { r3PassGo(q, s, fw); return; }
      var cx = s.x < 160 ? R3XL + 20 : R3XR - 20, cy = R3MID + dir * 40, cl = r3Hyp(cx - s.x, cy - s.y) || 1; r3Release(q, s.i, (cx - s.x) / cl, (cy - s.y) / cl, 430, {}); r3Ev(q, 'pass'); return;
    }
    if (inHalf && (d < c.range || q.gold)) { var open = r3Open(q, s, 160, ag, 1); if (q.rnd() < (open ? (c.shoot ? 0.95 : 0.75) : (c.shoot ? 0.5 : 0.22)) || s.carry > 3) return shoot(); }
    if (inHalf && s.carry > 4.5) return shoot();
    var want = (n.d < 36 && q.rnd() < c.pass) || s.carry > 6;
    // круг 6: наши партнёры пасуют сами: кто-то открыт ближе к воротам, а сам не под бросок; под давлением отдают почти всегда
    if (s.t === 0) {
      var rd = null, rdd = d - 16; for (i = 0; i < 3; i++) { var m2 = q.s[i]; if (m2 === s || m2.stun > 0 || m2.y > R3MID - 10) continue; var gd = r3Hyp(160 - m2.x, ag - m2.y); if (gd < rdd && gd < 135 && r3Open(q, m2, 160, ag, 1) && r3Open(q, s, m2.x, m2.y)) { rdd = gd; rd = m2; } }
      if (rd && s.carry > 0.4 && (!inHalf || d > c.range || !r3Open(q, s, 160, ag, 1)) && q.rnd() < 0.8) { r3PassGo(q, s, rd); q.st.matePass = (q.st.matePass || 0) + 1; return; }
      if (n.d < 40 && q.rnd() < 0.75) want = true;
    }
    if (s.t === 0 && h.man && s.carry > 1 && r3Hyp(160 - h.x, ag - h.y) < d - 24 && r3Open(q, s, h.x, h.y) && q.rnd() < (c.shoot ? 0.2 : 0.55)) { r3PassGo(q, s, h); return; }
    if (want) {
      var best = null, bs = -1e9; for (i = 0; i < 6; i++) { var m = q.s[i]; if (m.t !== s.t || m === s || !r3Open(q, s, m.x, m.y)) continue; var sc = (m.y - s.y) * dir + (m.man ? 30 : 0) + q.rnd() * 20; if (sc > bs) { bs = sc; best = m; } }
      if (best) r3PassGo(q, s, best);
    }
  }
  // шайба выбита у игрока c: катится сама
  function r3Drop(q, c, vx, vy) {
    var p = q.puck; p.own = -1; p.x = c.x; p.y = c.y; p.vx = vx; p.vy = vy; p.shot = false; p.pass = -1; p.by = c.t; p.who = c.i; p.fromY = c.y; p.wall = 0; p.auto = 0; p.one = false; p.boot = false; c.noPick = 0.7; c.carry = 0;
    if (c.man) { q.st.lost++; r3HeatUp(q, 0.08); r3Ev(q, 'lost'); }
  }
  /* ---------- круг 5: дворовое хулиганство (решение владельца 16 декабря) ----------
     Один жест: рывок (r3Dash), быстрый мазок правым пальцем в сторону соперника. Что выйдет, игра решает по месту:
     с шайбой и на тебя летят («!» над соперником): вертушка, он проедет мимо и сядет;
     издалека в соперника с шайбой: подкат на пузе, шайба выбита, соперник на ногах; мимо: лежишь секунду;
     вплотную: над соперником щит: щит сбит; соперник без шайбы: шапка ему на глаза; вдогонку сзади: прицеп (стоячего в спину не толкают);
     сбоку, раз за матч на команду: подножка; иначе толчок плечом, а у края катка (раз в 8 с на команду): в сугроб.
     Все приёмы одни и те же у обеих команд, охота до них по характеру (s.rg из R3ROUGH). Соперник перед рывком замахивается (wind): над ним «!».
     Доброта: лежачего полторы секунды не трогают (safe), сторожа у валенок не толкают, секунду после вбрасывания приёмы выключены (q.noTrick).
     Дворовая справедливость (r3Rude): три грубости команды за 20 с: «Эй, полегче!»; ещё одна за 10 с: «Э, без грубостей!», шайба сопернику. Полосок на экране нет */
  function r3Og(s) { return s.t ? R3YT : R3YB; }
  function r3Fix(q) {
    var i, k, s, d = { bankCd: [0, 0], pileCd: 8, noTrick: 0, trip: [0, 0], ball: [1, 1], cry: 0, pile: null, boots: null, hats: [], balls: [], snowCd: 0, bounceT: -9, pim: 0, lone: 0 };
    for (k in d) if (q[k] == null) q[k] = d[k];
    if (!q.rough) q.rough = [{ a: [], warn: -99 }, { a: [], warn: -99 }];
    for (i = 0; i < R3RST.length; i++) if (q.st[R3RST[i]] == null) q.st[R3RST[i]] = 0;
    for (i = 0; i < 6; i++) {
      s = q.s[i]; if (s.rg) continue; var g = {}, a = i < 3 ? R3ROUGH.mate : R3ROUGH[q.tier] || R3ROUGH.own, b = R3ROUGH[s.id];
      for (k in a) g[k] = a[k]; if (b) for (k in b) g[k] = b[k];
      if (i >= 3 && q.tier === 'own') { g.r *= 0.5; g.wind = R3ROUGH.own.wind; }
      s.rg = g; if (s.towing == null) s.towing = -1; if (s.towBy == null) s.towBy = -1;
    }
    return q;
  }
  // упал: лежачего не трогают. kind 'sit': сел на лёд, шапка на месте; иначе шапка слетела и лежит на льду
  function r3Tumble(q, s, t, kind) {
    if (s.towing >= 0) { var o = q.s[s.towing]; s.towing = -1; o.tow = 0; o.towBy = -1; }
    if (s.tow > 0) r3TowEnd(q, s);
    s.stun = Math.max(s.stun, t); r3Fall(s, t); s.fallK = kind || ''; s.safe = Math.max(s.safe || 0, R3SAFE); s.wind = 0; s.shield = 0; s.dash = 0;
    if (kind !== 'sit') r3HatOff(q, s, s.x + (q.rnd() * 2 - 1) * 14, s.y - 3 + (q.rnd() * 2 - 1) * 6);
  }
  function r3HatOff(q, s, x, y) {
    if (s.hero || !s.look || s.noHat > 0) return; s.noHat = 4;
    q.hats.push({ i: s.i, x: r3Cl(x, R3XL + 8, R3XR - 8), y: r3Cl(y, R3YT + 10, R3YB - 6), t: 4, c: s.look.hatc || '#5a6988', c2: s.look.hat2 || '#3a4466' });
  }
  function r3TowEnd(q, o) { var t = o.towBy >= 0 ? q.s[o.towBy] : null; o.tow = 0; o.towBy = -1; if (t && t.towing === o.i) { t.towing = -1; r3Tumble(q, t, 0.7, 'sit'); } }
  // двор считает грубости команды t. Отдаёт 0 ничего, 1 предупредили, 2 шайбу отдали сопернику
  function r3Rude(q, t, w) {
    var J = q.rough[t], T = q.T, i; q.st[t ? 'rough1' : 'rough0'] += w;
    for (i = 0; i < w; i++) J.a.push(T); while (J.a.length && T - J.a[0] > 20) J.a.shift();
    if (T - J.warn < 10) { J.warn = -99; J.a = []; r3Foul(q, t); return 2; }
    if (J.a.length >= 3) { J.warn = T; J.a = []; q.st[t ? 'warn1' : 'warn0']++; r3Shore(q, 'Эй, полегче!'); r3Say(q, 'ЭЙ, ПОЛЕГЧЕ!', '#feae34', 1.6, t === 0 ? 'ЕЩЁ РАЗ, И ШАЙБУ ОТДАДУТ' : 'ДВОР ВСЁ ВИДИТ'); r3Ev(q, 'warn'); return 1; }
    return 0;
  }
  function r3Foul(q, t) {
    var p = q.puck, o = 1 - t, b = null, bs = 1e9, i, s, d, c = p.own >= 0 ? q.s[p.own] : null;
    q.st[t ? 'foul1' : 'foul0']++; r3Shore(q, 'Э, без грубостей!'); r3Say(q, 'Э, БЕЗ ГРУБОСТЕЙ!', t === 0 ? '#e43b44' : '#63c74d', 1.9, t === 0 ? 'ДВОР ОТДАЛ ШАЙБУ СОПЕРНИКУ' : 'ДВОР ОТДАЛ ШАЙБУ НАМ'); r3Ev(q, 'foul');
    if (p.dog || q.pile || (c && c.t === o)) return;
    for (i = 0; i < 6; i++) { s = q.s[i]; if (s.t !== o || s.stun > 0.3 || s.bank > 0) continue; d = r3Hyp(s.x - p.x, s.y - p.y) + ((o ? s.y > R3MID : s.y < R3MID) ? 300 : 0); if (d < bs) { bs = d; b = s; } }
    if (!b) return;
    if (c) { c.carry = 0; c.noPick = 0.8; if (c.tow > 0) r3TowEnd(q, c); if (c.man) { q.st.lost++; r3Ev(q, 'lost'); } }
    p.own = -1; p.x = b.x; p.y = b.y; r3Take(q, b.i, 'get'); b.prot = 1.5; b.safe = Math.max(b.safe || 0, 1.5);
  }
  function r3DashOk(q, s) { return q.ph === 'play' && !(q.noTrick > 0) && !q.pile && !(s.dashCd > 0) && !(s.stun > 0) && !(s.fall > 0) && !(s.dash > 0) && !(s.bank > 0) && !(s.blind > 0) && !(s.belly > 0) && !(s.towing >= 0) && !s.fly; }
  // в кого рывок: соперник по ходу мазка, ближний важнее, тот, кто с шайбой, важнее
  function r3DashAim(q, s, ux, uy) {
    var p = q.puck, b = null, bs = 1e9, i, o, dx, dy, d, dot, sc;
    for (i = 0; i < 6; i++) { o = q.s[i]; if (o.t === s.t || o.bank > 0 || o.pile) continue; dx = o.x - s.x; dy = o.y - s.y; d = r3Hyp(dx, dy) || 1; if (d > R3FAR + 8) continue; dot = (dx * ux + dy * uy) / d; if (dot < 0.4 && d > 16) continue; sc = d * (1.7 - dot) - (p.own === i ? 24 : 0); if (sc < bs) { bs = sc; b = o; } }
    return b;
  }
  // c крутанулся с шайбой, a проехал мимо и сел на лёд
  function r3SpinWin(q, c, a) {
    var dx = c.x - a.x, dy = c.y - a.y, d = r3Hyp(dx, dy) || 1; a.dashCd = R3DASHCD; a.vx = dx / d * 220; a.vy = dy / d * 220; r3Tumble(q, a, 0.8, 'sit');
    c.spinT = 0.45; c.prot = Math.max(c.prot, 0.8); if (c.man) q.st.spin++; r3Bub(q, a.i, 'Ну погоди!');
  }
  function r3Spin(q, s) {
    var i, o, hit = null; for (i = 0; i < 6; i++) { o = q.s[i]; if (o.t !== s.t && o.wind > 0 && o.windTo === s.i && r3Hyp(o.x - s.x, o.y - s.y) < R3FAR) hit = o; }
    s.spinT = 0.45; r3Ev(q, 'spin', { x: s.x, y: s.y });
    if (!hit) return 'spin0';
    r3SpinWin(q, s, hit); if (!r3Rude(q, hit.t, 1)) r3Say(q, 'ВЕРТУШКА!', s.t === 0 ? '#2ce8f5' : '#e43b44', 1.2, s.t === 0 ? 'ОН ПРОЕХАЛ МИМО' : ''); return 'spin';
  }
  /* рывок игрока k в сторону (ux, uy). opt.snow: вместо толчка снег в лицо (у соперников: Юла и дворники с метлой).
     Отдаёт, что вышло: '' рывок не готов, air мимо, spin и spin0 вертушка, belly подкат, shield, hat, snow, tow, back, prot, spun, trip, bank, wall, shove, safe, keep */
  function r3Dash(q, k, ux, uy, opt) {
    var s = q.s[k], p = q.puck, team = s.t, mine = team === 0, l = r3Hyp(ux, uy) || 1, o, d, has, og, r = '', w = 0, a = '', b = '', col = mine ? '#2ce8f5' : '#e43b44';
    if (!r3DashOk(q, s)) return ''; ux /= l; uy /= l; opt = opt || {};
    s.dashCd = R3DASHCD; if (s.man) q.st.dash++; else if (team === 1) q.st.rivRough++;
    if (p.own === k) return r3Spin(q, s);
    s.dash = R3OUTT; s.dvx = ux * 250; s.dvy = uy * 250; s.noPick = Math.max(s.noPick, R3OUTT); s.fx = ux; s.fy = uy; r3Act(s, 'shove', 0.3); r3Ev(q, 'dash', { x: s.x, y: s.y, ux: ux, uy: uy });
    o = r3DashAim(q, s, ux, uy); if (!o) return 'air';
    d = r3Hyp(o.x - s.x, o.y - s.y); has = p.own === o.i; og = r3Og(o);
    if (o.safe > 0) { r = 'safe'; if (s.man) { a = 'ЛЕЖАЧЕГО НЕ ТРОГАЕМ'; col = '#c0cbdc'; } }
    else if (!o.man && (o.role === 'keep' || has) && r3Hyp(o.x - 160, o.y - og) < 44) { r = 'keep'; s.stm = 0.3; if (s.man) { a = 'СТОРОЖА НЕ ТОЛКАЕМ'; col = '#c0cbdc'; } }
    else if (d > R3NEAR) {
      if (!has) return 'air';
      // подкат на пузе: скользит к шайбе, целит только в шайбу
      var lx = o.x + o.vx * 0.2 - s.x, ly = o.y + o.vy * 0.2 - s.y, ll = r3Hyp(lx, ly) || 1; s.dash = 0; s.belly = 1; s.bellyD = 1; s.bellyTo = o.i; s.dvx = lx / ll * 340; s.dvy = ly / ll * 340; s.fx = lx / ll; s.fy = ly / ll; s.stun = 1; s.safe = R3SAFE; s.act = ''; s.actT = 0; s.wind = 0;
      if (s.man) q.st.slide++; r3Ev(q, 'belly', { x: s.x, y: s.y }); r = 'belly'; w = 1;
    }
    else if (opt.snow) { o.blind = 1; o.blindK = 'snow'; o.shield = 0; r = 'snow'; a = 'СНЕГ В ЛИЦО'; r3Ev(q, 'snowface', { x: (s.x + o.x) / 2, y: (s.y + o.y) / 2, vx: ux * 150, vy: uy * 150 }); }
    else if (!has) { o.blind = 1; o.blindK = 'hat'; o.shield = 0; r = 'hat'; a = 'ШАПКА НА ГЛАЗА'; if (s.man) q.st.hat++; }
    else {
      var bh = o.fx * ux + o.fy * uy, edge = o.x < R3XL + R3EDGE ? -1 : o.x > R3XR - R3EDGE ? 1 : 0, bankOk = edge && ux * edge > 0 && !(q.bankCd[team] > 0) && !o.rg.stout;
      if (bankOk && (o.shield > 0 || (bh <= 0.55 && !(o.prot > 0.2)))) {
        // в сугроб: у края катка, не чаще раза в 8 с на команду. Летит к краю, шапка остаётся на льду
        q.bankCd[team] = R3BANKCD; if (o.tow > 0) r3TowEnd(q, o); r3Drop(q, o, -edge * 50, uy * 40); o.fly = edge; o.stun = 2.2; o.stm = 0.4; o.safe = 2.6; o.wind = 0; o.shield = 0; if (o.man) o.frz = 2.2;
        r3HatOff(q, o, o.x, o.y - 2); r = 'bank'; w = 2; a = 'В СУГРОБ!'; if (s.man) q.st.bank++; q.shake = 0.3; r3Bub(q, o.i, 'Ну погоди!');
      }
      else if (o.shield > 0 && o.rg.firm && q.rnd() < 0.5) { s.stm = 0.3; s.dash = 0.3; s.dvx = s.dvy = 0; r = 'firm'; if (s.man) { a = 'ДЕРЖИТ КРЕПКО'; b = 'ДВОРНИКА ТАК НЕ СБИТЬ'; col = '#c0cbdc'; } }
      else if (o.shield > 0) { o.shield = 0; o.shCd = 1.2; o.stm = 0.25; o.open = 1; if (!o.man) o.think = Math.min(o.think, 0.12); s.dash = 0.22; s.dvx = s.dvy = 0; s.noPick = 0.22; r = 'shield'; a = 'ЩИТ СБИТ'; b = mine ? 'ТЕПЕРЬ ТЫЧОК' : ''; if (s.man) q.st.shield++; }
      else if (bh > 0.55 && (o.spd || 0) > 60) { o.tow = 1.5; o.towBy = k; s.towing = o.i; s.dash = 0; s.act = ''; s.actT = 0; r = 'tow'; w = 1; a = 'ПРИЦЕП'; b = mine ? 'ЕДЕТ МЕДЛЕННЕЕ' : 'ТЕБЯ ДЕРЖАТ ЗА КУРТКУ'; if (s.man) q.st.tow++; }
      else if (bh > 0.55) { s.stm = 0.4; s.vx = -ux * 120; s.vy = -uy * 120; s.dash = 0.3; s.dvx = s.dvy = 0; r = 'back'; w = 2; a = 'В СПИНУ НЕ ТОЛКАЕМ'; col = '#feae34'; r3Shore(q, 'В спину не толкаем!'); }
      else if (o.prot > 0.2) { s.stm = 0.3; r = 'prot'; w = 1; if (s.man) { a = 'ПРИКРЫТ'; b = 'ТОЛЬКО ЧТО ПРИНЯЛ ПАС'; col = '#c0cbdc'; } }
      else if (!o.man && q.rnd() < (o.rg.spin || 0)) { r3SpinWin(q, o, s); r = 'spun'; w = 1; a = 'ВЕРТУШКА!'; b = mine ? 'ТЫ ПРОЕХАЛ МИМО' : ''; col = mine ? '#e43b44' : '#2ce8f5'; r3Ev(q, 'spin', { x: o.x, y: o.y }); }
      else if (Math.abs(bh) < 0.45 && !q.trip[team]) { q.trip[team] = 1; r3Tumble(q, o, 0.8); r3Drop(q, o, ux * 90, uy * 90); r = 'trip'; w = 1; a = 'ПОДНОЖКА'; b = 'СУДЬИ ВО ДВОРЕ НЕТ'; if (s.man) q.st.trip++; r3Bub(q, o.i, 'Ну погоди!'); }
      else {
        var lone = o.man ? (q.lone || 0) : o.carry > 2.5 ? 1 : 0;
        if (o.rg.stout) { o.stm = 0.25; s.stm = 0.3; s.vx = -ux * 100; s.vy = -uy * 100; s.dash = 0.3; s.dvx = s.dvy = 0; r = 'wall'; w = 1; a = 'КАК В СТЕНУ'; col = mine ? '#e43b44' : '#2ce8f5'; }
        else {
          // шайба отлетает по ходу толчка; у тех, кого ведёт игра, ещё и в сторону чужих ворот, к своим
          var fwd = s.man ? 0 : (team ? 1 : -1) * 70; r3Drop(q, o, ux * (s.man ? 60 + 40 * lone : 40), uy * (s.man ? 60 + 40 * lone : 40) + fwd); o.stun = Math.max(o.stun, 0.5 + 0.2 * lone); o.stm = 0.5; o.vx += ux * 140; o.vy += uy * 140; o.wind = 0; if (o.man) o.frz = 0.3;
          r = 'shove'; w = 1; a = mine ? 'ТОЛЧОК ПЛЕЧОМ' : 'ТОЛКНУЛИ'; if (s.man) q.st.shove++;
        }
      }
    }
    if (r === 'shove' || r === 'trip' || r === 'bank') { s.dash = Math.min(s.dash, 0.25); s.noPick = 0.25; }
    r3Ev(q, 'rough', { k: r === 'bank' ? 'shove' : r, x: o.x, y: o.y, ux: ux, uy: uy });
    if (!(w && r3Rude(q, team, w)) && a) r3Say(q, a, col, 1.2, b);
    return r;
  }
  // тот, кого ведёт игра, решает, лезть ли в рубилово. Сначала замах (wind): над ним «!», потом рывок
  function r3RoughAI(q, s, dt) {
    var rg = s.rg, p = q.puck, c, d, k = '', tg = null, i, o;
    if (!rg || !rg.r || s.wind > 0 || s.role === 'keep' || p.own === s.i || p.dog || !r3DashOk(q, s)) return;
    c = p.own >= 0 && q.s[p.own].t !== s.t ? q.s[p.own] : null;
    if (c) {
      if (c.safe > 0) return; d = r3Hyp(c.x - s.x, c.y - s.y);
      if (d < 30 && !(c.prot > 0.2)) { tg = c; k = rg.snow && q.rnd() < 0.4 ? 'snow' : 'near'; }
      else if (rg.sl && d > 42 && d < 74 && (c.y - s.y) * (s.t ? -1 : 1) > 10 && Math.abs(c.y - r3Og(s)) < 190) { tg = c; k = 'far'; }
    } else if (rg.hat && p.own >= 0) {
      for (i = 0; i < 6; i++) { o = q.s[i]; if (o.t !== s.t && !(o.safe > 0) && !(o.stun > 0) && !(o.blind > 0) && o.role !== 'keep' && r3Hyp(o.x - s.x, o.y - s.y) < 24) { tg = o; k = 'near'; } }
    }
    if (!tg) return;
    if (q.rnd() < rg.r * (tg.man ? 1 + 0.5 * (q.lone || 0) : 1) * (k === 'far' ? 0.6 : 1) * dt) { s.wind = rg.wind || R3WIND; s.windD = s.wind; s.windTo = tg.i; s.windK = k; r3Ev(q, 'wind'); }
  }
  // таймеры и движение рубилова для одного игрока: до общего шага скорости
  function r3RoughMove(q, s, dt) {
    var p = q.puck, o, k;
    if (s.dashCd > 0) s.dashCd -= dt; if (s.safe > 0) s.safe -= dt; if (s.spinT > 0) s.spinT -= dt; if (s.noHat > 0) s.noHat -= dt;
    if (s.wind > 0 && (s.wind -= dt) <= 0) { s.wind = 0; o = q.s[s.windTo]; if (!s.man && !(s.stun > 0) && o) r3Dash(q, s.i, o.x + o.vx * 0.08 - s.x, o.y + o.vy * 0.08 - s.y, { snow: s.windK === 'snow' }); }
    if (s.blind > 0) { s.blind -= dt; k = Math.max(70, Math.min(s.spd || 0, 150)); s.tvx = s.fx * k; s.tvy = s.fy * k; }
    if (s.dash > 0) { s.dash -= dt; if (s.dash > R3OUTT - 0.16) { s.tvx = s.vx = s.dvx; s.tvy = s.vy = s.dvy; } else { s.tvx = 0; s.tvy = 0; } }
    if (s.belly > 0) {
      s.belly -= dt; k = r3Cl((s.belly - (s.bellyD - 0.28)) / 0.28, 0, 1); s.tvx = s.vx = s.dvx * k; s.tvy = s.vy = s.dvy * k; s.stun = Math.max(s.stun, s.belly);
      o = s.bellyTo >= 0 ? q.s[s.bellyTo] : null;
      if (o && k > 0 && p.own === o.i && !(o.prot > 0.2) && !(o.safe > 0) && r3Hyp(o.x - s.x, o.y - s.y) < 18) {
        var sd = (o.x - s.x) * s.dvy - (o.y - s.y) * s.dvx > 0 ? 1 : -1, l = r3Hyp(s.dvx, s.dvy) || 1; r3Drop(q, o, (-s.dvy / l * sd) * 230 + s.dvx / l * 60, (s.dvx / l * sd) * 230 + s.dvy / l * 60); o.stm = 0.3; o.shield = 0;
        s.bellyTo = -1; s.belly = Math.min(s.belly, 0.6); s.bellyD = 0.6 + 0.28; s.stun = s.belly; if (!q.msg || q.msg.a !== 'Э, БЕЗ ГРУБОСТЕЙ!') r3Say(q, 'ПОДКАТ!', s.t === 0 ? '#2ce8f5' : '#e43b44', 1.1, 'ШАЙБА ВЫБИТА'); r3Ev(q, 'rough', { k: 'bellyhit', x: o.x, y: o.y });
      }
      if (s.belly <= 0) s.bellyTo = -1;
    }
    if (s.open > 0) s.open -= dt;
    if (s.fly) { s.tvx = s.vx = s.fly * 430; s.tvy = s.vy = 0; if (s.fly < 0 ? s.x <= R3XL + 9 : s.x >= R3XR - 9) { s.bank = 1.5; s.bankD = 1.5; s.bankE = s.fly; s.bankDust = 0; s.fly = 0; s.stun = 1.5; s.x = s.bankE < 0 ? R3XL + 6 : R3XR - 6; r3Ev(q, 'rough', { k: 'bank', x: s.x, y: s.y, e: s.bankE }); } }
    if (s.bank > 0) { s.bank -= dt; s.tvx = s.tvy = s.vx = s.vy = 0; if (s.bank <= 0.4 && !s.bankDust) { s.bankDust = 1; s.stm = 0.4; s.x -= (s.bankE || 0) * 6; r3Ev(q, 'dust', { x: s.x, y: s.y }); } }
    if (s.tow > 0) { s.tow -= dt; s.tvx *= 0.67; s.tvy *= 0.67; o = s.towBy >= 0 ? q.s[s.towBy] : null; if (s.tow <= 0 || p.own !== s.i || !o || o.towing !== s.i) r3TowEnd(q, s); }
    if (s.towing >= 0) { o = q.s[s.towing]; s.tvx = s.vx = o.vx; s.tvy = s.vy = o.vy; s.x = r3Cl(o.x - o.fx * 14, R3XL + 6, R3XR - 6); s.y = r3Cl(o.y - o.fy * 14, R3YT + 6, R3YB - 2); s.fx = o.fx; s.fy = o.fy; s.noPick = 0.3; }
    if (s.pile) { s.tvx = s.tvy = s.vx = s.vy = 0; }
  }
  // снег в лицо: тот, кого ведёт игрок, резко встал на полном ходу перед соперником
  function r3SnowFace(q, h) {
    var i, o, d, b = null, bd = 26, sp = h.spd || 1;
    for (i = 3; i < 6; i++) { o = q.s[i]; if (o.stun > 0 || o.safe > 0 || o.blind > 0 || o.bank > 0 || o.role === 'keep') continue; d = r3Hyp(o.x - h.x, o.y - h.y) || 1; if (d < bd && ((o.x - h.x) * h.vx + (o.y - h.y) * h.vy) / d / sp > 0.5) { bd = d; b = o; } }
    if (!b) return false; q.snowCd = 8; b.blind = 1; b.blindK = 'snow'; b.shield = 0; b.wind = 0; q.st.snowf++; r3Say(q, 'СНЕГ В ЛИЦО', '#2ce8f5', 1); r3Ev(q, 'snowface', { x: (h.x + b.x) / 2, y: (h.y + b.y) / 2, vx: h.vx, vy: h.vy }); return true;
  }
  // куча-мала: у ничьей шайбы сошлись трое и больше. Через секунду шайба вылетает в случайную сторону. Кто быстрее тапает, раньше встаёт
  function r3PileTry(q) {
    var p = q.puck, i, s, a = [], n0 = 0, n1 = 0;
    if (q.pile || q.pileCd > 0 || q.noTrick > 0 || q.gold || p.own >= 0 || p.shot || p.dog || r3Hyp(p.vx, p.vy) > 240 || p.y < R3YT + 70 || p.y > R3YB - 70) return false;
    for (i = 0; i < 6; i++) { s = q.s[i]; if (s.stun > 0 || s.bank > 0 || s.belly > 0) continue; if (r3Hyp(s.x - p.x, s.y - p.y) < 30) { a.push(i); if (s.t) n1++; else n0++; } }
    if (a.length < 3 || !n0 || !n1) return false;
    q.pile = { x: p.x, y: p.y, t: 1, n: 0, ids: a }; q.pileCd = R3PILECD; p.vx = p.vy = 0; p.pass = -1; p.pile = true; q.st.pile++;
    for (i = 0; i < a.length; i++) { s = q.s[a[i]]; if (s.tow > 0) r3TowEnd(q, s); if (s.towing >= 0) r3TowEnd(q, q.s[s.towing]); s.pile = 1; s.stun = 2; s.wind = 0; s.dash = 0; s.fall = 0; }
    r3Say(q, 'КУЧА-МАЛА!', '#fee761', 1.2, 'ТАПАЙ: ВСТАНЕШЬ ПЕРВЫМ'); r3Shore(q, 'Куча-мала!'); r3Ev(q, 'pile', { x: p.x, y: p.y }); return true;
  }
  function r3PileStep(q, dt) {
    var P = q.pile, p = q.puck, i, s, k = Math.min(1, dt * 7); P.t -= dt; p.x = P.x; p.y = P.y;
    for (i = 0; i < P.ids.length; i++) { s = q.s[P.ids[i]]; s.x += (P.x + (i - (P.ids.length - 1) / 2) * 5 - s.x) * k; s.y += (P.y + (i % 2 ? 3 : -2) - s.y) * k; }
    if (P.t > 0) return;
    var a = q.rnd() * 6.283, up = R3PILEUP[q.tier] || 0.2;
    p.pile = false; p.vx = Math.cos(a) * 210; p.vy = Math.sin(a) * 210; p.by = -1; p.who = -1; p.fromY = R3MID; p.shot = false; p.pass = -1;
    for (i = 0; i < P.ids.length; i++) { s = q.s[P.ids[i]]; s.pile = 0; s.stun = s.t === 0 ? Math.max(0.05, 0.55 - 0.13 * P.n) : 0.55 - up; s.stm = s.stun; s.noPick = s.stun; s.safe = 0.6; }
    q.pile = null; r3Ev(q, 'pileEnd', { x: P.x, y: P.y });
  }
  // ворота от валенка до валенка. Сдвинутый валенок (q.boots) делает одни ворота уже
  function r3Mouth(q, top) { var b = q.boots, l = 160 - q.gh, r = 160 + q.gh; if (b && !!b.top === !!top) { if (b.side < 0) l += b.sh; else r -= b.sh; } return [l, r]; }
  // берег: малышня на сугробе и запасные. Тап по ним: снежок
  function r3ShoreAt(q, x, y) {
    var i, sp; for (i = 0; i < R3FANX.length; i++) if (r3Hyp(R3FANX[i] - x, 84 - y) < 22) return [R3FANX[i], 80];
    if (q.tier !== 'own') for (i = 0; i < q.rest.length; i++) { sp = r3Spot(q, q.rest[i]); if (r3Hyp(sp[0] - x, sp[1] - 18 - y) < 24) return [sp[0], sp[1] - 22]; }
    return null;
  }
  // снежок с сугроба в соперника с шайбой: один на команду за матч. Шапка слетает, щит пропадает
  function r3Ball(q, team, from) {
    var p = q.puck, c = p.own >= 0 && q.s[p.own].t !== team ? q.s[p.own] : null; if (!q.ball[team] || !c || q.ph !== 'play' || q.noTrick > 0 || c.safe > 0 || q.pile) return '';
    q.ball[team] = 0; q.balls.push({ x: from[0], y: from[1], to: c.i, t: 0, d: 0.45, team: team }); if (team === 0) q.st.ball++; r3Say(q, 'СНЕЖОК!', team === 0 ? '#2ce8f5' : '#e43b44', 1.1, team === 0 ? '' : 'С БЕРЕГА КИНУЛИ'); r3Ev(q, 'throw'); return 'ball';
  }
  // «Смотри, собака!»: Рикошет хитрит сам, раз за матч. Соперник с шайбой оборачивается и теряет щит
  function r3Cry(q) {
    var p = q.puck, c = p.own >= 3 ? q.s[p.own] : null, i, s; if (q.cry || !c || q.T < 6 || q.noTrick > 0 || c.safe > 0 || c.stun > 0 || q.pile) return;
    for (i = 1; i < 3; i++) { s = q.s[i]; if (s.id === 'rik' && !(s.stun > 0) && r3Hyp(s.x - c.x, s.y - c.y) < 70) { q.cry = 1; c.stun = 0.5; c.stm = 0.5; c.shield = 0; c.shCd = 1.2; c.wind = 0; q.st.cry = (q.st.cry || 0) + 1; r3Bub(q, s.i, q.dog ? 'Гляди, ворона!' : 'Смотри, собака!'); r3Ev(q, 'cry'); return; } }
  }
  // двор за один шаг: перерывы, шапки на льду, снежки, сдвинутый валенок
  function r3YardStep(q, dt) {
    var p = q.puck, i, h, s, b;
    if (q.noTrick > 0) q.noTrick -= dt; if (q.pileCd > 0) q.pileCd -= dt; if (q.bankCd[0] > 0) q.bankCd[0] -= dt; if (q.bankCd[1] > 0) q.bankCd[1] -= dt; if (q.snowCd > 0) q.snowCd -= dt; if (p.lump > 0) p.lump -= dt;
    for (i = q.hats.length - 1; i >= 0; i--) {
      h = q.hats[i]; s = q.s[h.i]; h.t -= dt; var up = !(s.stun > 0) && !(s.bank > 0);
      if (h.t < 0.7 && up) { var hk = Math.min(1, dt * 9); h.x += (s.x - h.x) * hk; h.y += (s.y - 8 - h.y) * hk; }
      if (h.t <= 0 || (up && r3Hyp(s.x - h.x, s.y - h.y) < 15)) { s.noHat = 0; q.hats.splice(i, 1); }
    }
    for (i = q.balls.length - 1; i >= 0; i--) {
      b = q.balls[i]; b.t += dt; if (b.t < b.d) continue; s = q.s[b.to]; q.balls.splice(i, 1);
      if (s.safe > 0 || s.bank > 0 || s.pile) continue;
      s.shield = 0; s.shCd = 1.2; s.stm = 0.35; s.wind = 0; if (s.man) s.frz = 0.3; else s.stun = Math.max(s.stun, 0.3); r3HatOff(q, s, s.x + (s.x < 160 ? 14 : -14), s.y - 2); r3Ev(q, 'snowhit', { x: s.x, y: s.y - 24 });
    }
    if (q.boots && (q.boots.t -= dt) <= 0) { if (q.boots.top) r3Shore(q, 'Валенок на место!'); else r3Bub(q, 3 + Math.floor(q.rnd() * 3), 'Ворота верни!'); q.boots = null; }
    // соперники: их запасной кидает снежок, когда мы ведём в два гола
    if (q.ball[1] && q.sc[0] - q.sc[1] >= 2 && p.own >= 0 && p.own < 3 && q.rnd() < 0.5 * dt) r3Ball(q, 1, [R3FANX[2], 80]);
    r3Cry(q);
  }
  /* одно событие матча. Приёму нужна своя минута: если её нет, вернёт false и попробует в следующий шаг.
     Приёмы: соседи хитрят (ложный пас, подножка), старшие толкаются и задирают, дворники метут шайбу. Двор: собака, сугроб, скользко, мама */
  function r3Do(q, e) {
    var p = q.puck, k = e.k, c = p.own >= 0 ? q.s[p.own] : null, n, i, o, d;
    if (k === 'dog') {
      if (q.dog || p.shot) return false; var L = q.rnd() < 0.5; q.dog = { x: L ? R3XL - 8 : R3XR + 8, y: R3MID + (q.rnd() * 2 - 1) * 70, st: 'in', has: 0, t: 0, tx: 0, ty: 0, f: L ? 1 : -1, run: 0 };
      r3Say(q, 'СОБАКА!', '#feae34', 1.6, 'УНЕСЁТ ШАЙБУ'); r3Shore(q, 'Держи её!'); r3Ev(q, 'dog'); q.st.yard++; return true;
    }
    if (k === 'drift') { q.drift = { x: 84 + q.rnd() * 152, y: R3MID + (q.rnd() * 2 - 1) * 50, r: 24, t: 28 }; r3Say(q, 'СУГРОБ НА ЛЬДУ', '#c0cbdc', 1.8, q.wx === 'blizzard' ? 'МЕТЕЛЬ НАМЕЛА' : 'СНЕГУ НАМЕЛО'); r3Ev(q, 'drift'); q.st.yard++; return true; }
    if (k === 'slip') { q.slip = 14; r3Say(q, 'СКОЛЬЗКО!', '#2ce8f5', 1.8, q.wx === 'thaw' ? 'ОТТЕПЕЛЬ: ЛЁД В ЛУЖАХ' : q.wx === 'frost' ? 'МОРОЗ: ЛЁД КАК СТЕКЛО' : 'ЛЁД КАК СТЕКЛО'); r3Ev(q, 'slip'); q.st.yard++; return true; }
    if (k === 'mom') {
      // мама зовёт домой: по одному игроку с каждой стороны оглядывается
      q.mom = 3.2; var a = q.s.filter(function (s) { return s.t === 0 && !s.man && !s.hero && p.own !== s.i; }), b = q.s.filter(function (s) { return s.t === 1 && p.own !== s.i; });
      if (a.length) { o = r3Pick(q, a); o.stun = 1.5; r3Bub(q, o.i, 'Ну мам!'); } if (b.length) { o = r3Pick(q, b); o.stun = 1.5; r3Bub(q, o.i, 'Ещё пять минут!'); }
      r3Say(q, 'МАМА ЗОВЁТ ДОМОЙ', '#feae34', 2, 'ФОНАРЬ СКОРО МИГНЁТ'); r3Ev(q, 'mom'); q.st.yard++; return true;
    }
    if (k === 'fake') {
      if (!c || c.t !== 1 || c.prot > 0.3) return false; n = r3Near(q, c); if (n.d > 60) return false;
      n.s.stun = 0.9; n.s.stm = 0.7; c.prot = 1.2; c.side = -c.side; q.parts.push({ x: c.x, y: c.y, vx: (n.s.x > c.x ? -1 : 1) * 260, vy: 0, l: 0.4, c: '#181425' });
      r3Bub(q, c.i, 'Обманул!'); r3Say(q, 'ЛОЖНЫЙ ПАС', '#e43b44', 1.4, 'СОСЕДИ ХИТРЯТ'); r3Ev(q, 'trick'); q.st.tricks++; return true;
    }
    if (k === 'trip' || k === 'shove') {
      if (!c || c.t !== 0 || c.prot > 0 || c.safe > 0 || q.pile) return false; n = r3Near(q, c); if (n.d > 28) return false;
      var ux = (c.x - n.s.x) / (n.d || 1), uy = (c.y - n.s.y) / (n.d || 1);
      if (k === 'trip') { r3Tumble(q, c, 0.8); r3Drop(q, c, ux * 90, uy * 90 - 40); r3Bub(q, n.s.i, 'Сам упал!'); r3Say(q, 'ПОДНОЖКА', '#e43b44', 1.4, 'СУДЬИ ВО ДВОРЕ НЕТ'); }
      else { r3Tumble(q, c, 0.9); c.vx = ux * 300; c.vy = uy * 300; r3Drop(q, c, -ux * 60, 120); r3Act(n.s, 'poke', 0.3); r3Bub(q, n.s.i, 'Подвинься!'); r3Say(q, 'ТОЛКНУЛИ', '#e43b44', 1.4, 'СТАРШИЕ ТОЛКАЮТСЯ'); q.shake = 0.3; }
      n.s.noPick = 0.5; r3Ev(q, 'trick'); q.st.tricks++; return true;
    }
    if (k === 'taunt') {
      if (!c || !c.man) return false; n = r3Near(q, c); if (n.d > 80) return false;
      r3Bub(q, n.s.i, 'Промажешь, малышня!'); r3HeatUp(q, 0.22); r3Say(q, 'ЗАДИРАЮТ', '#e43b44', 1.6, 'НЕ СЛУШАЙ. ВЫДОХНИ'); r3Ev(q, 'trick'); q.st.tricks++; return true;
    }
    if (k === 'sweep') {
      // дворник метёт шайбу метлой в угол к нашим воротам: и ничью, и из-под клюшки
      if (p.shot || p.dog || (c && (c.t !== 0 || c.prot > 0))) return false;
      for (i = 3, o = null; i < 6; i++) { d = r3Hyp(q.s[i].x - p.x, q.s[i].y - p.y); if (q.s[i].stun <= 0 && d < (c ? 26 : 34)) o = q.s[i]; }
      if (!o) return false;
      var gx = p.x < 160 ? R3XL + 30 : R3XR - 30, gy = R3YB - 30, l = r3Hyp(gx - p.x, gy - p.y) || 1;
      if (c) { c.stun = 0.4; c.stm = 0.4; r3Drop(q, c, 0, 0); } r3Act(o, 'shot', 0.34); p.vx = (gx - p.x) / l * 520; p.vy = (gy - p.y) / l * 520; p.by = 1; p.who = o.i; p.fromY = R3YT; p.pass = -1; p.shot = false; o.noPick = 0.5; o.fx = (gx - p.x) / l; o.fy = (gy - p.y) / l;
      for (i = 0; i < 10; i++) q.parts.push({ x: p.x, y: p.y, vx: p.vx * 0.2 + (q.rnd() * 2 - 1) * 60, vy: p.vy * 0.2 + (q.rnd() * 2 - 1) * 60, l: 0.5, c: '#ffffff' });
      r3Bub(q, o.i, 'Мусор со льда!'); r3Say(q, 'МЕТЛОЙ!', '#f77622', 1.4, 'ДВОРНИК ВЫМЕЛ ШАЙБУ'); r3Ev(q, 'trick'); q.st.tricks++; return true;
    }
    if (k === 'boots') {
      // сдвинутый валенок: хитрая команда делает свои ворота уже. Игрок замечает и тапает по валенку. Мы ведём и с нами Валенок: он двигает наш
      if (q.boots) return false; if (q.gold) return true;
      var vk = null, rv = r3TierOf(q.level).tricks.indexOf('boots') >= 0, our; for (i = 1; i < 6; i++) if (q.s[i].id === 'val') { if (i < 3) vk = q.s[i]; else rv = true; }
      our = !!vk && q.sc[0] > q.sc[1]; if (!our && !rv) return !vk;
      q.boots = { top: our ? 0 : 1, side: q.rnd() < 0.5 ? -1 : 1, sh: R3BOOTSH, t: our ? R3BOOTSEE[q.tier] || 8 : R3BOOTT };
      if (our) { r3Bub(q, vk.i, 'Тсс!'); r3Say(q, 'ВАЛЕНОК ХИТРИТ', '#63c74d', 1.6, 'НАШИ ВОРОТА СТАЛИ УЖЕ'); q.st.yard++; }
      else { r3Shore(q, 'Ворота верни!'); r3Say(q, 'ВАЛЕНОК СДВИНУЛИ', '#e43b44', 1.8, 'ТАП ПО ВАЛЕНКУ: ВЕРНИ ВОРОТА'); q.st.tricks++; }
      r3Ev(q, 'trick'); return true;
    }
    if (k === 'look') {
      // «Тебя мама зовёт!»: наш игрок на миг тормозит
      var m = q.s[q.ctl]; n = r3Near(q, m); if (n.d > 110 || m.stun > 0 || q.pile) return false;
      m.frz = 0.6; m.stm = 0.5; r3Bub(q, n.s.i, 'Тебя мама зовёт!'); r3Say(q, 'ОБМАНУЛИ', '#e43b44', 1.4, 'МАМА НЕ ЗВАЛА'); r3Ev(q, 'trick'); q.st.tricks++; return true;
    }
    if (k === 'lump') {
      // снежный ком: шайба отскочила от сугроба вся в снегу. Три секунды она большая и медленная: легко перехватить, сильно не бросить
      if (p.own >= 0 || p.dog || q.pile || q.T - q.bounceT > 0.2) return false;
      p.lump = 3; p.shot = false; if (q.pend) r3ShotEnd(q, false); r3Say(q, 'СНЕЖНЫЙ КОМ', '#c0cbdc', 1.6, 'ШАЙБА В СНЕГУ: ЛОВИ'); r3Ev(q, 'drift'); q.st.yard++; return true;
    }
    return true;
  }
  // собака: выбегает из-за сугроба, хватает шайбу (и ничью, и из-под клюшки), уносит и бросает у середины катка
  function r3Dog(q, dt) {
    var g = q.dog, p = q.puck, tx, ty, v = 250, dx, dy, d;
    g.t += dt;
    if (g.st === 'in') {
      tx = p.x; ty = p.y; if (r3Hyp(tx - g.x, ty - g.y) < 13 && !p.shot) {
        var c = p.own >= 0 ? q.s[p.own] : null; if (c) { c.stun = 0.4; c.stm = 0.4; r3Drop(q, c, 0, 0); } r3ShotEnd(q, false);
        p.own = -1; p.dog = true; p.vx = p.vy = 0; p.pass = -1; p.shot = false; p.wall = 0; g.has = 1; g.st = 'run'; g.t = 0; g.tx = 70 + q.rnd() * 180; g.ty = R3MID + (q.rnd() * 2 - 1) * 40; if (r3Hyp(g.tx - g.x, g.ty - g.y) < 90) g.tx = g.x < 160 ? 236 : 84;
        r3Say(q, 'СОБАКА!', '#feae34', 1.4, 'УНЕСЛА ШАЙБУ'); r3Ev(q, 'dogtake');
      }
      if (g.t > 6) g.st = 'out';
    }
    if (g.st === 'run') { tx = g.tx; ty = g.ty; v = 230; if (r3Hyp(tx - g.x, ty - g.y) < 8 || g.t > 2.6) { g.has = 0; g.st = 'out'; p.dog = false; p.x = r3Cl(g.x, R3XL + 8, R3XR - 8); p.y = g.y; p.vx = p.vy = 0; p.by = -1; p.who = -1; p.fromY = R3MID; for (var i = 0; i < 6; i++) q.s[i].noPick = Math.max(q.s[i].noPick, 0.25); } }
    if (g.st === 'out') { tx = g.x < 160 ? R3XL - 30 : R3XR + 30; ty = g.y; if (Math.abs(tx - g.x) < 6) { q.dog = null; return; } }
    dx = tx - g.x; dy = ty - g.y; d = r3Hyp(dx, dy) || 1; g.x += dx / d * v * dt; g.y = r3Cl(g.y + dy / d * v * dt, R3YT + 8, R3YB - 6); g.f = dx >= 0 ? 1 : -1; g.run += dt;
    if (g.has) { p.x = r3Cl(g.x + g.f * 10, R3XL, R3XR); p.y = g.y - 2; }
  }
  /* выдох: правый палец держится ровно. Голова остывает только так. Работает и в игре, и пока команды встают после гола.
     Голова кипит (q.fire): короткий выдох не тушит. Надо держать палец 2 секунды подряд (R3CALM) */
  function r3Breath(q, dt) {
    var P = q.PR, h = q.s[q.ctl];
    if (P) {
      P.sp = P.sp * 0.75 + (P.mv / dt) * 0.25; P.mv = 0;
      var steady = r3Cl(1 - (P.sp - 25) / 90, 0, 1), rate = steady * (0.85 + 0.45 * Math.min(1, (h.spd || 0) / 170));
      if (P.sp > 140) { q.breath = Math.max(0, q.breath - 2 * dt); q.wasFull = false; q.over = 0; q.breathing = false; q.calm = 0; }
      else {
        if (q.fire && steady > 0.5) { q.calm += dt; if (q.calm >= R3CALM) { q.fire = false; q.calm = 0; q.heat = Math.min(q.heat, 0.2); q.hint = null; q.st.calm++; r3Say(q, 'ГОЛОВА ОСТЫЛА', '#2ce8f5', 1.3); r3Ev(q, 'calm'); } }
        if (q.wasFull) { q.over += dt; q.breath = q.over <= R3BT ? 1 : Math.max(0.5, 1 - (q.over - R3BT) * 0.5); q.breathing = false; }
        else if (rate > 0.05) { q.breathing = true; q.breath += rate * dt / R3BREATH; r3Cool(q, 0.08 * rate * dt); if (q.breath >= 1) { q.breath = 1; q.wasFull = true; q.over = 0; r3Cool(q, 0.3); r3Ev(q, 'full'); } }
        else q.breathing = false;
      }
    } else { q.breath = Math.max(0, q.breath - 3 * dt); q.wasFull = false; q.over = 0; q.breathing = false; q.calm = 0; }
    if (q.fire && q.heat < 0.8) q.heat = 0.8;
  }
  // один шаг игры: вынесен отдельно, чтобы его могла гонять автопроверка
  function r3Step(q, dt) {
    var p = q.puck, i, j, s, o, d, h, slow = q.ph === 'goal' && q.slow > 0, sdt = slow ? dt * 0.25 : dt;
    q.T += dt; if (q.msg && (q.msg.t -= dt) <= 0) q.msg = null; if (q.shake > 0) q.shake -= dt; if (q.tipT > 0) q.tipT -= dt; if (q.flash > 0) q.flash -= dt; if (q.pokeT > 0) q.pokeT -= dt; if (q.mom > 0) q.mom -= dt;
    if (q.bootJ && (q.bootJ.t -= dt) <= 0) q.bootJ = null; if (q.pokeFx && (q.pokeFx.t -= dt) <= 0) q.pokeFx = null; if (q.hint && (q.hint.t -= dt) <= 0) q.hint = null;
    for (i = q.bub.length - 1; i >= 0; i--) if ((q.bub[i].t -= dt) <= 0) q.bub.splice(i, 1);
    for (i = q.parts.length - 1; i >= 0; i--) { var pa = q.parts[i]; pa.l -= sdt; pa.x += pa.vx * sdt; pa.y += pa.vy * sdt; if (pa.l <= 0) q.parts.splice(i, 1); }
    if (q.ph === 'done') return;
    if (q.ph === 'ready') { if (q.sc[0] + q.sc[1]) q.left -= dt; if ((q.phT -= dt) <= 0) { q.ph = 'play'; q.noTrick = 1; if (q.PR) q.PR.t0 = q.T - 1; } r3Breath(q, dt); r3Aim(q); return; }
    if (q.ph === 'end') { if ((q.phT -= dt) <= 0) q.ph = 'done'; return; }
    if (q.ph === 'goal') {
      // праздник гола: первые мгновения всё замедлено, шайба влетает в сугроб за валенками
      q.phT -= dt; q.left -= dt; if (q.slow > 0) q.slow -= dt;
      for (i = 0; i < 6; i++) { s = q.s[i]; if (!slow) { s.vx *= Math.pow(0.05, dt); s.vy *= Math.pow(0.05, dt); } s.x = r3Cl(s.x + s.vx * sdt, R3XL + 6, R3XR - 6); s.y = r3Cl(s.y + s.vy * sdt, R3YT + 6, R3YB - 2); if (s.up > 0) s.up -= dt; if (s.actT > 0) s.actT -= dt; if (s.fall > 0) s.fall -= dt; if (s.stm > 0) s.stm -= dt; s.spd = r3Hyp(s.vx, s.vy); s.st += s.spd * dt * 0.09;
        // свои съезжаются к тому, кто забил
        if (!slow && q.scorer >= 0 && s.up > 0 && i !== q.scorer && q.phT > 0.5) { var hs = q.s[q.scorer], hdx = hs.x - s.x, hdy = hs.y - s.y, hd = r3Hyp(hdx, hdy); if (hd > 26) { s.vx = hdx / hd * 120; s.vy = hdy / hd * 120; } s.tvx = s.vx; s.tvy = s.vy; } else { s.tvx = s.tvy = 0; } }
      if (!p.gone) { p.x += p.vx * sdt; p.y += p.vy * sdt; if (p.y < R3YT - 12 || p.y > R3YB + 12 || !slow) { p.gone = true; p.vx = p.vy = 0; } }
      if (q.dog) { if (q.dog.st === 'in') q.dog.st = 'out'; r3Dog(q, dt); }
      r3Breath(q, dt);
      if (q.phT <= 0) { if (q.win != null) r3End(q, q.win, q.how); else { r3Place(q, q.lastT === 0 ? 1 : 0); q.ph = 'ready'; q.phT = 1.5; if (q.decider) { r3Say(q, 'ГОЛ РЕШАЕТ', '#feae34', 1.8, 'КТО ЗАБЬЁТ, ТОТ ПОБЕДИЛ'); r3Ev(q, 'decider'); } } }
      return;
    }
    // фонарь: время идёт и в игре, и пока команды встают после гола
    q.left -= dt;
    if (!q.final && !q.gold && q.left <= R3FIN && q.left > 0) {
      q.final = true; var mom = null; for (i = 0; i < q.plan.length; i++) if (q.plan[i].k === 'mom' && !q.plan[i].done) mom = q.plan[i];
      if (mom) { mom.done = 1; q.log.push('mom'); r3Do(q, mom); } else r3Say(q, '30 СЕКУНД', '#feae34', 1.8, 'ФОНАРЬ СКОРО МИГНЁТ');
      r3Ev(q, 'final');
    }
    if (q.left <= 0 && !q.gold) {
      if (q.sc[0] !== q.sc[1]) return r3End(q, q.sc[0] > q.sc[1], 'lamp');
      q.gold = true; q.gh = R3GHW; r3Say(q, 'НИЧЬЯ', '#fee761', 2.6, 'ВАЛЕНКИ ШИРЕ. ИГРАЕМ ДО ГОЛА'); r3Ev(q, 'lamp');
    }
    // ничья затянулась: валенки едут всё шире
    if (q.gold) q.gh = Math.min(132, q.gh + (q.left < -5 ? 9 : 3) * dt);
    if (q.left < -30) return r3End(q, false, 'lamp');
    r3YardStep(q, dt);
    // события матча: приём соперника или двор. Приём ждёт своей минуты до 18 секунд, потом вместо него выбегает собака
    for (i = 0; i < q.plan.length; i++) { var e = q.plan[i]; if (e.done || e.k === 'mom' || q.T < e.t) continue; if (r3Do(q, e)) { e.done = 1; q.log.push(e.k); } else if (q.T > e.t + 18) e.k = 'dog'; break; }
    if (q.drift && (q.drift.t -= dt) <= 0) q.drift = null; if (q.slip > 0) q.slip -= dt;
    // ложная подсказка с берега: только пока голова кипит, одна за матч
    if (q.fire && q.hintN < 1 && q.T > q.lieT && !q.hint) { q.hintN++; q.st.lies++; q.lieT = q.T + 9; q.hint = { x: r3Pick(q, R3LIE), t: 2.6, who: Math.floor(q.rnd() * R3FANS.length) }; r3Ev(q, 'lie'); }
    r3Ctl(q); h = q.s[q.ctl];
    // тот, кого ведёт игрок: левый палец
    var ix = q.ix, iy = q.iy, im = r3Hyp(ix, iy); if (im > 1) { ix /= im; iy /= im; } if (im < 0.18) { ix = 0; iy = 0; }
    var hk = h.frz > 0 ? 0 : h.stun > 0 ? 0.35 : 1, mv = h.cfg.mv || R3SPEED; h.tvx = ix * mv * hk; h.tvy = iy * mv * hk;
    // круг 6: пас летит тому, кого ведёт игрок: он не уезжает от шайбы. Вдоль пути шайбы палец слушается, поперёк игрока подтягивает на путь
    if (p.own < 0 && p.pass === h.i && p.by === 0 && !p.dog && hk > 0) { var ra = r3RecvAim(q, h); if (ra.miss > 6) { var al = h.tvx * ra.ux + h.tvy * ra.uy, pk = Math.min(mv, ra.miss * 9) * hk / ra.miss; h.tvx = ra.ux * al * 0.7 + (ra.x - h.x) * pk; h.tvy = ra.uy * al * 0.7 + (ra.y - h.y) * pk; } else { var al2 = h.tvx * ra.ux + h.tvy * ra.uy; h.tvx = ra.ux * al2 * 0.7; h.tvy = ra.uy * al2 * 0.7; } }
    // кому уйдёт пас: считаем заранее, рисуем кольцом
    if (p.own === h.i && q.ph === 'play') { var pt = r3PassPick(q, h, q.passTo); q.passTo = pt ? pt.i : -1; } else q.passTo = -1;
    // круг 5, снег в лицо: резко отпустил палец на полном ходу перед соперником
    if (q.pim > 0.6 && im < 0.18 && (h.spd || 0) > 140 && !(q.snowCd > 0) && !(q.noTrick > 0) && !q.pile) r3SnowFace(q, h); q.pim = im;
    // остальные
    if ((q.roleT -= dt) <= 0) { q.roleT = 0.2; r3Roles(q); }
    for (i = 0; i < 6; i++) { s = q.s[i]; if (s.man) continue; r3Go(q, s); r3RoughAI(q, s, dt); if (s.stun > 0) { s.tvx *= 0.3; s.tvy *= 0.3; } if ((s.slopT -= dt) <= 0) { s.slopT = 0.7 + 0.6 * q.rnd(); s.slop = (q.rnd() * 2 - 1) * (s.cfg.slop || 0); } if ((s.think -= dt) <= 0) { s.think = s.cfg.tick * (0.7 + 0.6 * q.rnd()); if (p.own === s.i && s.prot <= 0.35) r3Think(q, s); } }
    var grip = q.slip > 0 ? 2.2 : 9, dr = q.drift;
    for (i = 0; i < 6; i++) {
      s = q.s[i]; r3RoughMove(q, s, dt); var kk = Math.min(1, dt * grip), sl = dr && r3Hyp(s.x - dr.x, s.y - dr.y) < dr.r ? 0.5 : 1; s.vx += (s.tvx * sl - s.vx) * kk; s.vy += (s.tvy * sl - s.vy) * kk;
      s.x = r3Cl(s.x + s.vx * dt, R3XL + 6, R3XR - 6); s.y = r3Cl(s.y + s.vy * dt, R3YT + 6, R3YB - 2);
      var sp = r3Hyp(s.vx, s.vy); s.spd = sp; s.st += sp * dt * 0.09; if (sp > 25) { var fk = Math.min(1, dt * 10); s.fx += (s.vx / sp - s.fx) * fk; s.fy += (s.vy / sp - s.fy) * fk; }
      if (s.prot > 0) s.prot -= dt; if (s.stun > 0) s.stun -= dt; if (s.noPick > 0) s.noPick -= dt; if (s.up > 0) s.up -= dt; if (p.own === i) s.carry += dt;
      if (s.actT > 0) s.actT -= dt; if (s.fall > 0) s.fall -= dt; if (s.stm > 0) s.stm -= dt; if (s.bmp > 0) s.bmp -= dt;
      if (s.late > 0) s.late -= dt; if (s.lateCd > 0) s.lateCd -= dt; if (s.frz > 0) s.frz -= dt; if (s.shCd > 0) s.shCd -= dt;
      if (s.shield > 0) { s.shield -= dt; if (p.own !== i) s.shield = 0; else { var mn2 = q.s[q.ctl], sdx = s.x - mn2.x, sdy = s.y - mn2.y, sdd = r3Hyp(sdx, sdy) || 1; s.fx = sdx / sdd; s.fy = sdy / sdd; } }
    }
    for (i = 0; i < 6; i++) for (j = i + 1; j < 6; j++) { s = q.s[i]; o = q.s[j]; var ex = o.x - s.x, ey = o.y - s.y; d = r3Hyp(ex, ey); if (d < 15 && d > 0.01) { if (s.t !== o.t && !(s.bmp > 0) && !(o.bmp > 0) && r3Hyp(s.vx - o.vx, s.vy - o.vy) > 150) { s.bmp = o.bmp = 0.28; r3Ev(q, 'bump', { x: (s.x + o.x) / 2, y: (s.y + o.y) / 2 }); } var push = (15 - d) / 2; ex /= d; ey /= d; s.x -= ex * push; s.y -= ey * push; o.x += ex * push; o.y += ey * push; } }
    if (p.own < 0 && p.pass >= 0 && p.pass < 3 && p.by === 0 && !p.dog) { var rc = q.s[p.pass], rdx = p.x - rc.x, rdy = p.y - rc.y, rdd2 = r3Hyp(rdx, rdy); if (rdd2 > 4 && rdd2 < 120 && !(rc.stun > 0)) { var rk = Math.min(1, dt * 12); rc.fx += (rdx / rdd2 - rc.fx) * rk; rc.fy += (rdy / rdd2 - rc.fy) * rk; } }
    r3Breath(q, dt);
    if (q.onet > 0) q.onet -= dt; if (q.oneQ > 0) q.oneQ -= dt;
    r3Aim(q);
    if (q.dog) r3Dog(q, dt);
    if (p.dog) return;
    if (q.pile || r3PileTry(q)) { r3PileStep(q, dt); return; }
    // шайба
    if (p.own < 0) q.lone = 0;
    if (p.own >= 0) {
      var c = q.s[p.own]; p.x = r3Cl(c.x + c.fx * 8, R3XL + 3, R3XR - 3); p.y = r3Cl(c.y + c.fy * 6 - 1, R3YT + 2, R3YB - 2);
      // круг 4: везёшь шайбу один дольше R3LONE секунд: клюшки соперников достают дальше и отбирают увереннее
      var lone = c.man ? r3Cl((c.carry - R3LONE) / R3LONEUP, 0, 2) : 0; q.lone = lone;
      if (c.prot <= 0) for (i = 0; i < 6; i++) {
        o = q.s[i]; if (o.t === c.t || o.stun > 0 || o.dash > 0 || o.blind > 0 || o.towing >= 0) continue; d = r3Hyp(o.x - c.x, o.y - c.y); if (d > o.cfg.reach + 7 + lone * R3LONER) continue;
        var rate2 = o.man ? 5 * (1 - (c.cfg.guard || 0)) * (c.shield > 0 ? 0.3 : 1) : o.cfg.steal * (c.man ? (1 + q.heat * 0.8) * (1 + lone * R3LONEK) : 1.15) * (1 - (c.cfg.hold || 0));
        if (q.rnd() < rate2 * dt) { p.own = -1; r3Take(q, i, 'steal'); c.stun = 0.45; c.stm = 0.45; if (c.man) { q.st.lost++; r3HeatUp(q, 0.1); r3Ev(q, 'lost'); r3Say(q, 'ОТОБРАЛИ', '#e43b44', 1.1); if (q.fire) r3Jeer(q); q.ctlT = -9; } if (o.man) { q.st.steals++; r3Ev(q, 'steal'); } break; }
      }
      return;
    }
    if (p.lump > 0) { var lv = r3Hyp(p.vx, p.vy); if (lv > 200) { p.vx *= 200 / lv; p.vy *= 200 / lv; } }
    for (var k = 0; k < 4; k++) {
      var hh = dt / 4, gy;
      // круг 6: наш пас у самого крюка принимающего чуть доворачивает к нему
      if (p.pass >= 0 && p.pass < 3 && p.by === 0) { var mr = q.s[p.pass], mx2 = mr.x - p.x, my2 = mr.y - 2 - p.y, md = r3Hyp(mx2, my2), ms = r3Hyp(p.vx, p.vy); if (md < R3MAG && md > 1 && ms > 1 && !(mr.stun > 0) && mx2 * p.vx + my2 * p.vy > 0) { var mk = Math.min(1, R3MAGK * hh), nvx = p.vx / ms * (1 - mk) + mx2 / md * mk, nvy = p.vy / ms * (1 - mk) + my2 / md * mk, nl = r3Hyp(nvx, nvy) || 1; p.vx = nvx / nl * ms; p.vy = nvy / nl * ms; } }
      p.x += p.vx * hh; p.y += p.vy * hh;
      // сугроб на льду: шайба в нём вязнет
      if (dr && r3Hyp(p.x - dr.x, p.y - dr.y) < dr.r) { var fd = Math.pow(0.0005, hh); p.vx *= fd; p.vy *= fd; }
      if (p.x < R3XL + 3 || p.x > R3XR - 3) {
        var left = p.x < R3XL + 3, rk = 0.6; p.x = left ? R3XL + 3 : R3XR - 3; p.vx = (left ? 1 : -1) * Math.abs(p.vx) * rk; q.bounceT = q.T;
      }
      if (p.y < R3YT || p.y > R3YB) {
        var topG = p.y < R3YT, team = topG ? 0 : 1, mo2 = r3Mouth(q, topG), gx = q.gh - Math.min(p.x - mo2[0], mo2[1] - p.x), okFrom = topG ? p.fromY < R3MID : p.fromY > R3MID;
        if (gx < q.gh - 2 && okFrom) return r3Goal(q, team);
        // Рикошет: шайба от валенка идёт в ворота
        if (p.boot && p.shot && okFrom && gx >= q.gh - 2 && gx < q.gh + 4) { p.boot = 2; q.st.posts++; r3Ev(q, 'post', { x: p.x, y: topG ? R3YT : R3YB, boot: 1 }); return r3Goal(q, team); }
        gy = topG ? R3YT : R3YB; p.y = gy; p.vy = (topG ? 1 : -1) * Math.abs(p.vy) * 0.55;
        if (gx < q.gh - 2) { q.st.noGoal++; p.vy = (topG ? 1 : -1) * Math.max(60, Math.abs(p.vy)); p.vx *= 0.5; r3Say(q, 'НЕ СЧИТАЕТСЯ', '#feae34', 1.8, 'ГОЛ ТОЛЬКО С ЧУЖОЙ ПОЛОВИНЫ'); r3Ev(q, 'post'); }
        else if (gx < q.gh + 4) { q.st.posts++; p.vx += (p.x < 160 ? -1 : 1) * 60 * (gx < q.gh ? -1 : 1); r3Say(q, 'ВАЛЕНОК!', '#feae34', 1.1); r3Ev(q, 'post', { x: p.x, y: gy, boot: 1 }); }
        if (p.shot) { p.shot = false; if (q.pend) r3ShotEnd(q, false); }
      }
      var v = r3Hyp(p.vx, p.vy);
      for (i = 0; i < 6; i++) {
        s = q.s[i]; if (s.stun > 0 || s.noPick > 0 || s.blind > 0) continue; d = r3Hyp(p.x - s.x, p.y - s.y + 2);
        // сильный бросок (Пушка, бросок с лёта) закрыть труднее
        if (p.shot && v > 250) { if (s.t === p.by || d >= s.cfg.reach * (p.top ? 0.5 : p.pow > 1.1 ? 0.8 : 1) * (s.role === 'keep' || s.man ? 1 : 0.7)) continue; if (s.man) q.st.blocks++; r3Ev(q, 'block'); if (q.rnd() < (s.role === 'keep' ? 0.6 : 0.35)) { r3Take(q, i, 'block'); return; } p.vx = (p.vx > 0 ? -1 : 1) * (q.rnd() < 0.75 ? 1 : -1) * (170 + q.rnd() * 150); p.vy = -p.vy * 0.2; p.shot = false; s.noPick = 0.3; if (q.pend) r3ShotEnd(q, false); break; }
        // круг 6: наш пас в радиусе клюшки принимающего пойман, на любой скорости шайбы
        if (i === p.pass && s.t === 0 && p.by === 0 && d < R3CATCH) { r3Take(q, i, 'recv'); return; }
        if (p.pass >= 0 && v > 150) { if (i === p.pass) { if (d < 15) { r3Take(q, i, 'recv'); return; } } else if (s.t !== p.by && d < s.cfg.reach - 1 + (s.man ? 4 : 0) + (p.lump > 0 ? 6 : 0)) { r3Take(q, i, 'icept'); return; } continue; }
        if (d < 12) { r3Take(q, i, s.t !== p.by ? 'icept' : 'get'); return; }
      }
    }
    var f = Math.pow(p.shot ? 0.72 : 0.4, dt); p.vx *= f; p.vy *= f; if (p.shot && r3Hyp(p.vx, p.vy) < 250) { p.shot = false; if (q.pend) r3ShotEnd(q, false); }
  }
  /* матч целиком в сохранение и обратно: выход посреди матча это пауза. Функции и палец не сохраняются.
     После возврата матч начинается с короткой паузы «играем!» с того же места */
  function r3Snap(q) { var o = {}, k; for (k in q) if (typeof q[k] !== 'function' && k !== 'PR' && k !== 'bub' && k !== 'parts' && k !== 'msg') o[k] = q[k]; return JSON.parse(JSON.stringify(o)); }
  function r3Wake(snap, o) {
    if (!snap || snap.v !== 2 || !snap.s || snap.s.length !== 6 || !snap.puck || snap.ph === 'done' || snap.ph === 'end') return null;
    var q = JSON.parse(JSON.stringify(snap)); o = o || {}; q.rnd = o.rnd || Math.random; q.ev = o.ev || null; q.sim = o.sim ? 1 : 0; q.PR = null; q.bub = []; q.parts = []; q.msg = null; q.ix = q.iy = 0; q.aimX = null; q.tipT = 0;
    if (q.ph === 'play') { q.ph = 'ready'; q.phT = 1.6; for (var i = 0; i < 6; i++) q.s[i].prot = Math.max(q.s[i].prot, 0.6); }
    return r3Fix(q);
  }
  /* Боты для автопроверки. Играют теми же «пальцами», что и человек (r3Stick, r3Down, r3Move, r3Up), в обоих режимах управления.
     ace: едет к воротам, всегда выдыхает до конца, целит точно в угол от сторожа, зовёт пас, бьёт с лёта, тычет клюшкой, тушит голову. Так не играет никто, это верхняя планка.
     good: то же, но как хороший игрок: прицел гуляет на несколько точек, каждый четвёртый бросок без полного выдоха.
     mid: едет и бросает без выдоха и без прицела, в отбор идёт лениво, тычет клюшкой редко, голову после пропущенной тушит через раз.
     rush: бросает сразу, откуда угодно.  idle: стоит.
     У ботов есть задержка, как у живых пальцев: шайба сменила хозяина, и бот соображает 0.35 с (ace), 0.45 с (good) или 0.6 с (mid, rush) */
  var R3BX = 300, R3BY = 497;
  function r3Bot(q, style, b) { r3BotGo(q, style, b); b.lx = q.ix; b.ly = q.iy; }
  function r3BotGo(q, style, b) {
    var h = q.s[q.ctl], p = q.puck, P = q.PR, i, o; q.ix = q.iy = 0;
    var ace = style === 'ace', smart = ace || style === 'good' || style === 'thug', mid = style === 'mid', NO = b.no || {};
    function press() { r3Down(q, R3BX, R3BY); b.t = q.T; P = q.PR; }
    function drop() { if (q.PR) r3Up(q, true); P = null; b.one = 0; }
    function tap() { if (NO.pass && p.own >= 0 && p.own < 3) return ''; if (NO.poke && p.own >= 3) return ''; drop(); r3Down(q, R3BX, R3BY); return r3Up(q); }
    // круг 5: рывок тем же пальцем: быстрый мазок в сторону (ux, uy)
    function swipe(ux, uy) { var l = r3Hyp(ux, uy) || 1; if (NO.dash) return ''; q.ix = b.lx || 0; q.iy = b.ly || 0; drop(); r3Down(q, R3BX, R3BY); r3Move(q, R3BX + ux / l * 30, R3BY + uy / l * 30); return r3Up(q); }
    var thug = style === 'thug'; if (thug) { style = 'good'; }
    if (b.fires !== q.st.fires) { b.fires = q.st.fires; b.rem = q.rnd() < 0.5; }
    if (q.ph !== 'play') {
      // пауза после гола: голова кипит: умный бот держит палец, средний вспоминает через раз
      if (q.fire && (smart || (mid && b.rem))) { if (!P) press(); b.hold = 1; } else if (P) drop();
      return;
    }
    if (b.hold) { b.hold = 0; drop(); }
    if (style === 'idle') return;
    // круг 5. Куча-мала: тапает, чтобы встать (умный чаще). Сдвинутый валенок соперника: умный замечает через 2 с, средний через 8 с
    if (q.pile) { if (style !== 'rush' && q.T - (b.plT || -9) > (ace ? 0.12 : smart ? 0.18 : 0.4)) { b.plT = q.T; drop(); r3Tap(q); } return; }
    if (q.boots && q.boots.top && style !== 'rush') { if (!b.btT) b.btT = q.T + (smart ? 2 : 8); else if (q.T > b.btT) { var bm = r3Mouth(q, true); r3TapAt(q, q.boots.side < 0 ? bm[0] : bm[1], R3YT - 2); } } else b.btT = 0;
    // на тебя летят («!» над соперником): вертушка. Умный успевает чаще
    if (p.own === h.i && !NO.dash && !(h.dashCd > 0)) { var wd = null; for (i = 3; i < 6; i++) if (q.s[i].wind > 0 && q.s[i].windTo === h.i) wd = q.s[i];
      if (!wd) b.spK = 0; else { if (b.spK !== wd.i + 1) { b.spK = wd.i + 1; b.spAt = q.rnd() < (ace ? 0.9 : smart ? 0.6 : mid ? 0.2 : 0) ? q.T + (ace ? 0.1 : smart ? 0.18 : 0.26) : 1e9; } if (q.T >= b.spAt) { b.spAt = 1e9; swipe(wd.x - h.x, wd.y - h.y); return; } } }
    var key = p.own === h.i ? 4 : p.own < 0 ? 3 : p.own < 3 ? 2 : 1, lag = ace ? 0.35 : smart ? 0.45 : 0.6; if (b.key !== key) { b.key = key; b.keyT = q.T; }
    // пас летит тому, кого ведёшь: умный бот заранее прижимает палец, чтобы ударить с лёта
    var mineFly = p.own < 0 && p.pass === h.i && p.by === 0 && !p.dog;
    if (mineFly && !P && !b.one && !b.flyT) { b.flyT = 1; if (!NO.one && (smart || (mid && q.mode === 'A' && q.rnd() < 0.4))) { press(); b.one = 1; } }
    if (!mineFly) b.flyT = 0;
    if (q.T - b.keyT < lag && !(b.one && p.own === h.i)) { q.ix = b.lx || 0; q.iy = b.ly || 0; return; }
    function go(x, y, k) { var dx = x - h.x, dy = y - h.y, d = r3Hyp(dx, dy); if (d > 4) { q.ix = dx / d * (k || 1); q.iy = dy / d * (k || 1); } }
    var n = r3Near(q, h), kp = null, kd = 1e9; for (i = 3; i < 6; i++) { o = q.s[i]; var e = r3Hyp(o.x - 160, o.y - R3YT); if (e < kd) { kd = e; kp = o; } }
    if (p.own === h.i) {
      if (style === 'rush') { go(160, R3YT + 70); if (!P) press(); else if (q.T - b.t > 0.26) r3Up(q); return; }
      if (!b.side) b.side = kp.x > 160 ? -1 : 1;
      var sx = 160 + b.side * 44, sy = R3YT + 92; if (n.d < 46 && n.s.y < h.y + 8) sx += (h.x >= n.s.x ? 1 : -1) * 64;
      go(sx, sy, mid ? 0.85 : 1);
      var inR = h.y < R3MID - 34 && r3Hyp(160 - h.x, R3YT - h.y) < 150;
      if (b.one) {
        // бросок с лёта: палец уже прижат, отпустить сразу после приёма
        if (!P) { b.one = 0; return; }
        if (h.y >= R3MID - 10) { drop(); return; }
        if (smart) { var ox = (kp.x > 160 ? -1 : 1) * (q.gh - 10) / R3AIMK; P.x = P.ox + ox + (ox > 0 ? 4 : -4); }
        if (q.T - b.t > R3QUICK + 0.03) { r3Up(q); b.one = 0; b.side = 0; }
        return;
      }
      if (smart) {
        if (inR && !P) { press(); b.jit = ace ? 0 : (q.rnd() * 2 - 1) * 8; b.part = !ace && q.rnd() < 0.25; b.aimS = kp.x > 160 ? -1 : 1; }
        if (P) { var tx = 160 + (b.aimS || 1) * (q.gh - 9) + (b.jit || 0), off = (tx - 160) / R3AIMK; P.x = P.ox + off + (off > 0 ? 4 : -4);
          if (q.wasFull || (b.part && q.breath > 0.6) || (n.d < 20 && q.T - b.t > 0.35)) { r3Up(q); b.side = 0; } }
        else if (q.T - (b.pt || -9) > 0.8) {
          // открытый партнёр у ворот: пас, он ударит с лёта сам. Прижали или везёшь слишком долго: пас тому, кто открыт впереди
          var m = null, rd = null; for (i = 0; i < 3; i++) { o = q.s[i]; if (o === h || !r3Open(q, h, o.x, o.y)) continue; if (r3Ready(q, o)) rd = o; if (o.y < h.y - 20) m = o; }
          if (rd && !NO.pass && h.y < R3MID + 40) { b.pt = q.T; drop(); r3TapAt(q, rd.x, rd.y - 16); }
          else if ((n.d < 30 && n.s.y < h.y) || (h.carry > R3LONE - 0.3 && n.d < 60)) { b.pt = q.T; if (m || h.y > R3MID - 20) tap(); }
        }
      } else {
        if (inR && !P) { press(); b.aim = q.rnd() < 0.5 ? (kp.x > 160 ? -1 : 1) * (q.gh - 12) + (q.rnd() * 2 - 1) * 10 : 0; }
        if (P && b.aim) P.x = P.ox + b.aim / R3AIMK + (b.aim > 0 ? 4 : -4);
        if (P && q.T - b.t > 0.3) { r3Up(q); b.side = 0; }
        else if (!P && mid && q.T - (b.pt || -9) > 0.9) {
          // средний игрок: отдаёт пас тому, кто открыт и ближе к воротам. В режиме А это его главный приём, в режиме Б только когда прижали
          b.pt = q.T; var mo = null, hd = r3Hyp(160 - h.x, R3YT - h.y); for (i = 0; i < 3; i++) { o = q.s[i]; if (o !== h && r3Hyp(160 - o.x, R3YT - o.y) < hd - 30 && r3Open(q, h, o.x, o.y)) mo = o; }
          if (mo && (q.mode === 'A' ? (n.d < 50 || !inR) && q.rnd() < 0.6 : (n.d < 22 || h.carry > R3LONE) && !inR && q.rnd() < 0.5)) tap();
        }
      }
      return;
    }
    b.side = 0;
    if (b.one && !mineFly) drop();
    if (style === 'rush') { if (P) drop(); if (p.own < 0) go(p.x, p.y); else if (p.own >= 3) go(q.s[p.own].x, q.s[p.own].y); return; }
    var k = mid ? 0.75 : 1, c = p.own >= 3 ? q.s[p.own] : null, cd = c ? r3Hyp(c.x - h.x, c.y - h.y) : 1e9; if (!c || r3Covered(q, c, h)) b.opT = 0;
    // круг 5, рывок в защите. Хулиган (thug) толкает любого рядом, как только рывок готов, и клюшкой не тычет. Умный сбивает рывком щит, ныряет подкатом за убегающим; средний изредка толкается
    if (thug) { if (!(h.dashCd > 0) && n.s && n.d < 32 && !(n.s.safe > 0)) { swipe(n.s.x - h.x, n.s.y - h.y); return; } }
    else if (c && !(h.dashCd > 0) && !(c.safe > 0) && !NO.dash) {
      if (smart && cd < 30 && c.shield > 0 && q.pokeT <= 0) { swipe(c.x - h.x, c.y - h.y); return; }
      if (smart && cd > 44 && cd < 68 && c.y > h.y + 24 && c.y > R3MID + 60 && !(c.prot > 0.2)) { swipe(c.x + c.vx * 0.2 - h.x, c.y + c.vy * 0.2 - h.y); return; }
      if (mid && cd < 28 && q.rnd() < 0.012) { swipe(c.x - h.x, c.y - h.y); return; }
    }
    // тычок клюшкой: соперник с шайбой рядом
    if (!thug && c && cd < R3POKE - 4 && q.pokeT <= 0 && !(h.stun > 0) && q.T > (b.pk || 0) && (smart ? !r3Covered(q, c, h) && (b.opT = b.opT || q.T) && q.T - b.opT > (ace ? 0.12 : 0.2) : true)) { b.opT = 0; b.pk = q.T + (smart ? 0.3 : 1.6); if (smart || q.rnd() < 0.5) tap(); }
    else if (smart) { if (!P && !b.one && (q.fire || q.heat > 0.3) && c) press(); else if (P && !b.one && !q.fire && (q.wasFull || q.heat < 0.05)) drop(); }
    else if (P && !b.one) drop();
    if (p.own < 0) { if (p.pass < 0 || p.pass === h.i || q.s[p.pass].t === 1) go(p.x + p.vx * 0.1, p.y + p.vy * 0.1, k); else go(q.s[p.pass].x > 160 ? 110 : 210, R3YT + 96, k); }
    else if (p.own < 3) { var mm = q.s[p.own]; go(mm.x > 160 ? 112 : 208, R3YT + 92, k); if (smart && !P && h.y < R3MID && q.T - (b.ct || -9) > 1.2) { b.ct = q.T; tap(); } }
    else go(c.x + c.vx * 0.18, c.y + c.vy * 0.18, k);
  }
  // один матч без рисования. o: mode 'A' | 'B', pair, plan, weather, events
  function r3Match(style, level, o) {
    o = o || {}; var q = r3New({ sim: 1, level: level, pair: o.pair || R3PAIRS[(o.n || 0) % R3PAIRS.length], rnd: o.rnd, lamp: o.lamp, to: o.to, mode: o.mode, plan: o.plan, weather: o.weather, events: o.events }), b = { no: o.no }, n = 0, dt = 1 / 60;
    while (q.ph !== 'done' && n++ < 60 * 400) { r3Bot(q, style, b); r3Step(q, dt); }
    return { win: q.win === true, hung: q.ph !== 'done', sec: q.T, sc: q.sc.slice(), how: q.how, st: q.st, heat: q.heat, pts: q.pts, log: q.log.slice(), plan: q.plan.length };
  }
  // n матчей на одной ступени
  function r3Sim(n, style, level, o) {
    o = o || {}; var r = { n: n, wins: 0, hung: 0, sec: 0, minSec: 1e9, maxSec: 0, gf: 0, ga: 0, five: 0, lamp: 0, gold: 0, in90: 0, pts: 0, ev0: 0, ev3: 0, evs: 0, kinds: {}, secs: [] }, i, m, k;
    var KS = ['shots', 'goals', 'mate', 'passes', 'steals', 'lost', 'hot', 'top', 'noGoal', 'posts', 'blocks', 'onet', 'oneGoals', 'wall', 'wallGoals', 'poke', 'pokeOk', 'tricks', 'yard', 'calm', 'fires', 'jeers', 'lies', 'mateOne'].concat(R3RST); KS.forEach(function (x) { r[x] = 0; });
    for (i = 0; i < n; i++) {
      m = r3Match(style, level, { n: i, rnd: o.rnd, mode: o.mode, weather: o.weather, no: o.no, pair: o.pair }); if (m.hung) r.hung++; if (m.win) r.wins++; r.sec += m.sec; r.secs.push(Math.round(m.sec)); r.minSec = Math.min(r.minSec, m.sec); r.maxSec = Math.max(r.maxSec, m.sec); r.gf += m.sc[0]; r.ga += m.sc[1]; r[m.how]++;
      if (m.sec >= 90 && m.sec <= 180) r.in90++; r.pts += m.pts; for (k = 0; k < KS.length; k++) r[KS[k]] += m.st[KS[k]];
      r.evs += m.log.length; if (m.log.length === 0) r.ev0++; if (m.log.length > 2) r.ev3++; m.log.forEach(function (x) { r.kinds[x] = (r.kinds[x] || 0) + 1; });
    }
    return r;
  }
  // n серий: играем, пока не проиграем
  function r3Series(n, style, cap, rnd, mode) {
    var r = { n: n, sum: 0, max: 0, hist: [] }, i, lv; for (i = 0; i < n; i++) { lv = 0; while (lv < (cap || 12) && r3Match(style, lv, { n: lv + i, rnd: rnd, mode: mode }).win) lv++; r.sum += lv; r.max = Math.max(r.max, lv); r.hist[lv] = (r.hist[lv] || 0) + 1; }
    return r;
  }

  /* ---------- рисование ---------- */
  function r3Pen(c) {
    function B(col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function D(col, cx, cy, rx, ry) { c.fillStyle = col; for (var dy = -ry; dy <= ry; dy++) { var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5)))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
    return { B: B, D: D, c: c };
  }
  /* Фигурка двора: код из minigames/dvor-next.js (dvKid). Добавлено для катка: шаг на коньках (k.step), поднятые руки (k.up), метла и жилет дворника, тень убрана (её рисует каток).
     Круг 3: поза k.ps (её считает r3Limbs): ноги по отдельности, наклон корпуса и головы, присед, руки на клюшке, в стороны или вверх. Без k.ps фигурка рисуется как раньше (берег, выбор тройки) */
  function r3Kid(p, k, t, say) {
    var B = p.B, s = k.big ? 1 : 0, sm = k.small ? 1 : 0, bw = 12 + s * 2 - sm * 2, xb = Math.round(k.x - bw / 2), y = k.y, stp = k.step ? 1 : 0, ps = k.ps || null;
    var la = ps ? ps.ly[0] : stp, lb = ps ? ps.ly[1] : (k.step === 0 ? 1 : 0), xa = ps ? ps.lx[0] : 0, xc = ps ? ps.lx[1] : 0, tl = ps ? ps.tl : 0, hl = ps ? ps.hl : 0, dip = ps ? ps.dip : 0, arms = ps ? ps.arms : (k.up ? 2 : 0);
    var legs = 5 + s - sm * 2, coatH = 12 + s * 2 - sm * 2, hw = 10 + s - sm, hh = 9 + s - sm, bob = ps ? 0 : k.step != null ? stp : Math.sin(t * 2.1 + k.ph) > 0.55 ? 1 : 0, blink = ((t + k.ph * 3) % 3.4) < 0.13;
    var x0 = xb + tl, coatTop = y - 4 - legs - coatH + dip, headTop = coatTop - hh + 1 - bob + (ps ? ps.hd : 0), hx = Math.round(k.x - hw / 2) + hl, cx = Math.round(k.x) + hl, ey = headTop + 4 + s;
    function arm(ax, ay, bx, by) { var m = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (var n = 0; n <= m; n++) B(k.coat2, ax + (bx - ax) * n / m, ay + (by - ay) * n / m, 3, 3); B(k.mit, bx, by, 3, 3); }
    if (!ps) { if (k.broom) { B('#b86f50', xb - 5, coatTop - 2, 1, y - coatTop); B('#feae34', xb - 8, y - 4, 7, 2); B('#f77622', xb - 9, y - 2, 9, 3); }
      else if (k.stick) { B('#b86f50', xb - 4, coatTop + 5, 1, y - coatTop - 6); B('#262b44', xb - 9, y - 2, 6, 2); } }
    B(k.boots, xb + 1 + xa, y - 4 - la, 4 + s, 4); B(k.boots, xb + bw - 5 - s + xc, y - 4 - lb, 4 + s, 4);
    if (k.skates) { B('#8b9bb4', xb + xa, y - la, 6, 1); B('#8b9bb4', xb + bw - 6 + xc, y - lb, 6, 1); }
    B(k.pants, xb + 2 + Math.round((xa + tl) / 2), y - 4 - legs - la, 3 + s, legs); B(k.pants, xb + bw - 5 - s + Math.round((xc + tl) / 2), y - 4 - legs - lb, 3 + s, legs);
    // руки: 0 вдоль тела, 1 ближняя к клюшке держит её, дальняя свободна и качается на шаге (ps.sw), 2 вверх, 3 в стороны. Грудь открыта: цвет команды и жилет видны
    if (arms === 2) { var wl = Math.floor(t * 6) % 2; B(k.coat2, x0 - 2 - wl, coatTop - 5, 3, 8); B(k.mit, x0 - 2 - wl, coatTop - 8, 3, 3); }
    else if (arms === 3) { B(k.coat2, x0 - 6, coatTop + 1, 6, 3); B(k.mit, x0 - 8, coatTop, 3, 3); }
    else if (arms === 1 && ps.gx < 0) arm(x0 - 2, coatTop + 1, k.x + ps.gx - 1, y + ps.gy - 1);
    else { B(k.coat2, x0 - 2, coatTop + 1, 3, coatH - 4); B(k.mit, x0 - 2, coatTop + coatH - 3, 3, 3); }
    if (arms === 2 || (say && arms === 0)) { var wv = Math.floor(t * 6) % 2; B(k.coat2, x0 + bw - 1 + wv, coatTop - 5, 3, 8); B(k.mit, x0 + bw - 1 + wv, coatTop - 8, 3, 3); }
    else if (arms === 3) { B(k.coat2, x0 + bw, coatTop + 1, 6, 3); B(k.mit, x0 + bw + 5, coatTop, 3, 3); }
    else if (arms === 1 && ps.gx >= 0) arm(x0 + bw - 1, coatTop + 1, k.x + ps.gx - 1, y + ps.gy - 1);
    else if (arms === 0 || arms === 1) { B(k.coat2, x0 + bw - 1, coatTop + 1, 3, coatH - 4 - (ps ? ps.sw : 0)); B(k.mit, x0 + bw - 1, coatTop + coatH - 3 - (ps ? ps.sw : 0), 3, 3); }
    B(k.coat, x0, coatTop, bw, coatH); B(k.coat2, x0, coatTop + coatH - 2, bw, 2); B(k.coat2, Math.round(k.x) + tl, coatTop + 2, 1, coatH - 4);
    if (k.vest) { B('#ffffff', x0, coatTop + 4, bw, 2); B('#c0cbdc', x0, coatTop + 9, bw, 1); }
    B(k.scarf, x0 + 1, coatTop - 1, bw - 2, 3); B(k.scarf, x0 + 2, coatTop + 2, 3, 4);
    if (k.braids) { B(k.hair, hx - 2, headTop + 4, 2, 9); B(k.hair, hx + hw, headTop + 4, 2, 9); B('#fee761', hx - 2, headTop + 11, 2, 1); B('#fee761', hx + hw, headTop + 11, 2, 1); }
    B('#e8b796', hx, headTop, hw, hh); B('#e4a672', hx, headTop + hh - 1, hw, 1);
    B('#181425', hx + 2, ey, 2, blink ? 1 : 2); B('#181425', hx + hw - 4, ey, 2, blink ? 1 : 2);
    B('#f6757a', hx + 1, ey + 2, 1, 1); B('#f6757a', hx + hw - 2, ey + 2, 1, 1);
    if (say || (ps && ps.mouth)) B('#a22633', cx - 1, ey + 3, 3, 1 + Math.floor(t * 7) % 2);
    else if (k.grin) { B('#ffffff', cx - 3, ey + 3, 6, 2); B('#a22633', cx - 3, ey + 5, 6, 1); }
    else B('#733e39', cx - 2, ey + 3, 4, 1);
    if (k.nohat) { B(k.hair, hx - 1, headTop - 2, hw + 2, 4); B(k.hair, hx - 1, headTop + 2, 2, 2); B(k.hair, hx + hw - 1, headTop + 2, 2, 2); B(k.hair, hx + 2, headTop - 4, 3, 2); if (k.blind === 'snow') { B('#ffffff', hx + 1, ey - 1, hw - 2, 3); B('#c0cbdc', hx + 2, ey + 2, 3, 1); } return; }
    if (k.hat === 'none') { B(k.hair, hx - 1, headTop - 3, hw + 2, 5); B(k.hair, hx - 1, headTop + 2, 2, 3); B(k.hair, hx + hw - 1, headTop + 2, 2, 3); B(k.hair, hx + 1, headTop - 5, 3, 2); B(k.hair, hx + 5, headTop - 6, 3, 3); B(k.hair, hx + 9, headTop - 4, 2, 1); B('#feae34', hx - 1, headTop + 1, hw + 2, 1); }
    else if (k.hat === 'ush') { B(k.hatc, hx - 1, headTop - 3, hw + 2, 5); B(k.hat2, hx + 1, headTop - 1, hw - 2, 2); B(k.hatc, hx - 2, headTop + 1, 2, 7); B(k.hatc, hx + hw, headTop + 1, 2, 7); B(k.hair, hx, headTop + 2, hw, 1); }
    else { B(k.hair, hx, headTop + 2, hw, 1); B(k.hatc, hx - 1, headTop - 3, hw + 2, 4); B(k.hat2, hx - 1, headTop + 1, hw + 2, 2); B(k.hat2, cx - 2, headTop - 6, 4, 3); B(k.hatc, cx - 1, headTop - 6, 2, 1); }
    // круг 5: шапка натянута на глаза или снег на лице
    if (k.blind === 'hat') { B(k.hatc || '#5a6988', hx - 1, headTop, hw + 2, 6); B(k.hat2 || '#3a4466', hx - 1, headTop + 5, hw + 2, 2); }
    else if (k.blind === 'snow') { B('#ffffff', hx + 1, ey - 1, hw - 2, 3); B('#c0cbdc', hx + 2, ey + 2, 3, 1); }
  }
  /* ---------- позы и анимация, круг 3 ----------
     Одна функция на игрока: r3Fig(x, P, V, q, s, T). Она спрашивает позу у r3Pose и рисует фигурку с клюшкой.
     Позы по именам (R3POSES): stand стоит, skate_a толчок левой, glide катится, skate_b толчок правой, brake тормозит, windup замах, shot бросок, pass пас, recv приём,
     poke тычок клюшкой, stumble качнулся после отбора или толчка, fall упал, cheer празднует, sad пропустили.
     У позы есть: n имя, k ход позы от 0 до 1, lean наклон вбок (от -2 до 2), dx, dy куда смотрит клюшка, has шайба на крюке.
     Как заменить на кадры художницы: положить картинки в V.art[ключ][имя позы] (ключ: 'hero', id ребёнка 'sht', 'val'..., или id команды 'next', 'big', 'jan').
     Кадр рисуется ногами в точку игрока; есть кадр: код фигурки и клюшки для этой позы не рисуется. Нет кадра позы: берётся V.art[ключ].stand, нет и его: фигурка кодом, как сейчас */
  var R3POSES = ['stand', 'skate_a', 'glide', 'skate_b', 'brake', 'windup', 'shot', 'pass', 'recv', 'poke', 'stumble', 'fall', 'cheer', 'sad', 'shove', 'spin', 'belly', 'sit', 'tow', 'bank'];
  /* круг 5, позы рубилова (пока кодом, список для художницы в docs/3na3-huliganstvo-predlozheniya.md): shove плечом вперёд, spin вертушка, belly на пузе, sit сел на лёд, tow держится за куртку, bank ноги из сугроба.
     Ещё два состояния поверх любой позы: шапка на глазах или снег на лице (blind) и без шапки (nohat); шапка лежит на льду отдельно. Куча-мала: игроков не видно, рисуется облако */
  function r3Pose(q, s) {
    var p = q.puck, sp = s.spd || 0, ax = (s.tvx || 0) - s.vx, ay = (s.tvy || 0) - s.vy, along = sp > 1 ? (ax * s.vx + ay * s.vy) / sp : 0, has = p.own === s.i && !p.dog, P = q.PR;
    var o = { n: 'stand', k: 0, lean: r3Cl(s.vx / 170 + ax / 320, -2, 2), dx: s.fx, dy: s.fy, has: has }, c;
    o.blind = s.blind > 0 ? s.blindK : ''; o.nohat = s.noHat > 0;
    if (s.pile) { o.n = 'pile'; return o; }
    if (s.bank > 0.4) { o.n = 'bank'; o.k = 1 - s.bank / (s.bankD || 1.5); o.e = s.bankE; return o; }
    if (s.belly > 0) { o.n = 'belly'; o.k = 1 - s.belly / (s.bellyD || 1); o.dx = s.dvx || s.fx; return o; }
    if (s.fall > 0) { o.n = s.fallK === 'sit' ? 'sit' : 'fall'; o.k = 1 - s.fall / (s.fallD || 1); return o; }
    if (q.ph === 'goal' || q.ph === 'end' || q.ph === 'done') {
      var wonT = q.ph === 'goal' ? q.lastT : q.win ? 0 : 1;
      if (s.actT > 0 && s.act === 'shot' && q.ph === 'goal') { o.n = 'shot'; o.k = 1 - s.actT / (s.actD || 1); return o; }
      o.n = s.t === wonT ? 'cheer' : 'sad'; o.k = s.i === q.scorer ? 1 : 0; return o;
    }
    if (s.spinT > 0) { o.n = 'spin'; o.k = 1 - s.spinT / 0.45; return o; }
    if (s.towing >= 0) { o.n = 'tow'; return o; }
    if (s.stm > 0 || s.bmp > 0) { o.n = 'stumble'; o.k = Math.max(s.stm || 0, s.bmp || 0); return o; }
    if (s.actT > 0 && s.act) { o.n = s.act; o.k = 1 - s.actT / (s.actD || 1); return o; }
    // замах: держишь палец с шайбой (выдох и есть замах) или ждёшь пас под бросок с лёта; партнёр, который сейчас ударит с лёта
    if (s.man && P && q.ph === 'play' && q.T - P.t0 > 0.12 && (has || (p.own < 0 && p.pass === s.i && p.by === s.t))) { o.n = 'windup'; o.k = has ? r3Cl(0.35 + 0.65 * q.breath, 0, 1) : 1; if (has) { o.dx = Math.sin(q.aim.a); o.dy = -Math.cos(q.aim.a); } return o; }
    if (s.one && has) { o.n = 'windup'; o.k = 1; return o; }
    if (sp > 55 && along < -120) { o.n = 'brake'; o.k = r3Cl(-along / 300, 0.3, 1); return o; }
    if (sp > 28) { c = (s.st * 0.085) % 1; o.k = c; o.n = r3Hyp(s.tvx || 0, s.tvy || 0) < sp * 0.5 ? 'glide' : c < 0.3 ? 'skate_a' : c < 0.5 ? 'glide' : c < 0.8 ? 'skate_b' : 'glide'; return o; }
    return o;
  }
  /* поза в числа для фигурки: ноги lx, ly (левая, правая), наклон корпуса tl и головы hl, присед dip, голова вниз hd, руки arms,
     клюшка: хват g и крюк b в точках экрана от ног игрока, lift поднята ли клюшка надо льдом. sd: с какой стороны клюшка (-1 слева, 1 справа), hs рост */
  function r3Limbs(po, s, sd, hs, T) {
    var n = po.n, k = po.k, ln = po.lean, dx = po.dx || 0, dy = po.dy || 0, u, w;
    var L = { lx: [0, 0], ly: [0, 0], tl: Math.round(ln * 1.1), hl: Math.round(ln * 2), dip: 0, hd: 0, arms: 1, sw: 0, mouth: 0, jump: 0, g: [sd * 6 * hs, -14 * hs], b: [sd * 11 + dx * 3, -1 + dy * 2], lift: 0 };
    if (po.has && n !== 'windup' && n !== 'shot') { w = Math.sin(T * 11 + s.i * 2) * ((s.spd || 0) > 30 ? 2.4 : 0.8); L.b = [sd * 8 + dx * 6 + w, -1 + dy * 4]; }
    if (n === 'stand') { L.dip = Math.sin(T * 2.3 + s.i * 1.7) > 0.5 ? 1 : 0; }
    else if (n === 'skate_a') { L.lx = [-3, 0]; L.ly = [1, 0]; L.tl += 1; L.hl += 1; L.dip = 1; L.sw = 2; }
    else if (n === 'skate_b') { L.lx = [0, 3]; L.ly = [0, 1]; L.tl -= 1; L.hl -= 1; L.dip = 1; }
    else if (n === 'glide') { L.lx = [-1, 1]; L.dip = 0; }
    else if (n === 'brake') { w = s.vx >= 0 ? 1 : -1; L.lx = [w * 2 - 1, w * 2 + 1]; L.ly = [0, 0]; L.tl = -w * Math.round(1 + k); L.hl = -w * Math.round(2 + 2 * k); L.dip = 2; }
    else if (n === 'windup') { L.b = [sd * (12 + 6 * k) - dx * 5 * k, -1 - 15 * k]; L.g = [sd * 7 * hs, -(14 + 4 * k) * hs]; L.tl = -Math.round(dx * 1.5 * k) + sd * (k > 0.5 ? 1 : 0); L.hl = L.tl; L.dip = k > 0.4 ? 2 : 1; L.lx = [-2, 2]; L.lift = 1; }
    else if (n === 'shot') {
      if (k < 0.3) { u = k / 0.3; L.b = [sd * 18 * (1 - u) + (sd * 6 + dx * 10) * u - dx * 5 * (1 - u), -16 * (1 - u) + (-1 + dy * 5) * u]; L.lift = u < 0.7 ? 1 : 0; L.dip = 2; }
      else { u = (k - 0.3) / 0.7; L.b = [sd * 6 * (1 - u) + dx * (10 + 8 * u), -1 + dy * 5 - 11 * u]; L.lift = 1; L.dip = 1; }
      L.tl = Math.round(dx * 2.4); L.hl = Math.round(dx * 4); L.lx = [dx > 0 ? -3 : -1, dx > 0 ? 1 : 3]; L.ly = [dx > 0 ? 1 : 0, dx > 0 ? 0 : 1];
    }
    else if (n === 'pass') { u = Math.sin(k * Math.PI); L.b = [sd * 9 + dx * (4 + 10 * u), -1 + dy * (3 + 5 * u) - 2 * u]; L.tl = Math.round(dx * 1.5 * u); L.hl = Math.round(dx * 2.5 * u); L.dip = 1; }
    else if (n === 'recv') { u = 1 - k; L.b = [sd * (8 - 3 * u) + dx * 5, -1 + dy * 3]; L.dip = u > 0.4 ? 2 : 1; L.lx = [-2, 2]; }
    else if (n === 'poke') { u = Math.sin(k * Math.PI); L.b = [sd * 8 * (1 - u) + dx * (6 + 17 * u), -1 + dy * (4 + 13 * u)]; L.g = [sd * 5 * hs + dx * 4 * u, -13 * hs + dy * 3 * u]; L.tl = Math.round(dx * 2.5 * u); L.hl = Math.round(dx * 4 * u); L.dip = u > 0.3 ? 2 : 1; L.lx = [dx > 0 ? -3 : 0, dx > 0 ? 0 : 3]; }
    else if (n === 'stumble') { w = Math.sin(T * 26 + s.i) > 0 ? 1 : -1; L.tl = w * 2; L.hl = w * 4; L.lx = [-2 - w, 2 - w]; L.ly = [w > 0 ? 2 : 0, w > 0 ? 0 : 2]; L.arms = 3; L.b = [sd * 17, -3]; L.g = [sd * 11 * hs, -17 * hs]; L.lift = 1; L.dip = 1; L.mouth = 1; }
    else if (n === 'cheer') { L.jump = Math.round(Math.abs(Math.sin(T * 8 + s.i * 1.3)) * (k ? 6 : 4)); L.arms = 2; L.tl = 0; L.hl = 0; L.g = [sd * 8 * hs, -27 * hs]; L.b = [sd * 12 + Math.round(Math.sin(T * 10 + s.i) * 3), -44 * hs]; L.lift = 1; L.lx = L.jump > 2 ? [-2, 2] : [0, 0]; L.ly = L.jump > 2 ? [1, 1] : [0, 0]; L.mouth = 1; }
    else if (n === 'sad') { L.tl = 0; L.hl = 0; L.dip = 1; L.hd = 2; L.arms = 0; L.g = [sd * 8 * hs, -10 * hs]; L.b = [sd * 12, -1]; }
    else if (n === 'fall' || n === 'belly' || n === 'bank') { L.arms = 3; L.tl = 0; L.hl = 0; L.mouth = 1; L.b = [sd * 20, -2]; L.g = [sd * 10, -6]; L.lx = [-2, 2]; if (n === 'belly') L.arms = 2; if (n === 'bank') L.ly = [2, 0]; }
    else if (n === 'shove') { u = Math.sin(k * Math.PI); w = dx >= 0 ? 1 : -1; L.tl = w * Math.round(1 + 2 * u); L.hl = w * Math.round(2 + 3 * u); L.dip = 1 + Math.round(u); L.lx = [w > 0 ? -3 : 1, w > 0 ? -1 : 3]; L.ly = [w > 0 ? 1 : 0, w > 0 ? 0 : 1]; L.arms = 0; L.b = [-w * 11, -9]; L.g = [-w * 3 * hs, -15 * hs]; L.lift = 1; }
    else if (n === 'spin') { L.arms = 3; L.dip = 1; L.lx = [-1, 1]; L.tl = 0; L.hl = 0; L.b = [sd * 14, -2]; L.tw = Math.cos(k * 6.283); }
    else if (n === 'sit') { L.dip = 7; L.hd = 1; L.arms = 3; L.tl = 0; L.hl = 0; L.lx = [-5, 5]; L.mouth = 1; L.b = [sd * 19, -1]; L.g = [sd * 9 * hs, -8 * hs]; }
    else if (n === 'tow') { w = dx >= 0 ? 1 : -1; L.tl = w * 2; L.hl = w * 3; L.dip = 2; L.lx = [-2, 2]; L.g = [w * 12 * hs, -15 * hs]; L.b = [w * 13, -13]; L.lift = 1; L.mouth = 1; L.ns = 1; }
    L.gx = L.g[0] / hs; L.gy = L.g[1] / hs; return L;
  }
  // точечная линия без сглаживания: клюшка
  function r3Line(B, col, x1, y1, x2, y2, w) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))), i; for (i = 0; i <= n; i++) B(col, x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, w, w); }
  function r3StickPic(B, sx, sy, L, broom, sd) {
    var gx = sx + L.g[0], gy = sy + L.g[1], bx = sx + L.b[0], by = sy + L.b[1];
    if (L.lift) r3Line(B, 'rgba(14,12,24,.28)', sx + L.g[0] * 0.8, sy, sx + L.b[0], sy + 1, 1);
    r3Line(B, R3OUT, gx - 1, gy - 5, bx - 1, by - 1, 3); r3Line(B, '#b86f50', gx, gy - 4, bx, by, 1);
    if (broom) { B(R3OUT, bx - 5, by - 3, 11, 6); B('#feae34', bx - 4, by - 2, 9, 2); B('#f77622', bx - 4, by, 9, 2); }
    else { var bl = L.b[0] - L.g[0] >= 0 ? 1 : -1; B(R3OUT, bx - (bl > 0 ? 1 : 7), by - 2, 9, 4); B('#3a4466', bx - (bl > 0 ? 0 : 6), by - 1, 7, 2); B('#5a6988', bx - (bl > 0 ? 0 : 6), by - 1, 7, 1); }
  }
  // герой: спрайт художника 20x42 режется на три полосы (голова, корпус, ноги), полосы сдвигаются по позе. Сам рисунок не меняется
  function r3HeroPic(x, im, sx, sy, L) {
    if (!(im && im.complete !== false && (im.naturalWidth || im.width))) return;
    var X = sx - 10, Y = sy - 41 + L.dip, up = L.dip < 0 ? -L.dip : 0;
    x.drawImage(im, 0, 76, 20, 8, X + L.lx[0], sy - 3 - L.ly[0] - up, 10, 4 + up); x.drawImage(im, 20, 76, 20, 8, X + 10 + L.lx[1], sy - 3 - L.ly[1] - up, 10, 4 + up);
    x.drawImage(im, 0, 42, 40, 34, X + L.tl, Y + 21, 20, 17); x.drawImage(im, 0, 0, 40, 42, X + L.hl, Y + L.hd, 20, 21);
  }
  /* один игрок на льду: клюшка и фигурка в позе. Отдаёт { top: верх головы, bx, by: крюк клюшки (там лежит шайба), n: имя позы } */
  function r3Fig(x, P, V, q, s, T, say) {
    var B = P.B, sx = Math.round(s.x), sy = Math.round(s.y), po = r3Pose(q, s), hero = !!s.hero, look = s.look, sc = hero ? 1 : look.tall ? 1.45 : 1.3, hs = hero ? 1.15 : sc;
    /* рисунки PixelLab в 8 сторон (19.12.2026): атлас r3_<кто>_8dir.png, строка = сторона по направлению игрока, столбец = кадр; редкие позы из ленты «лицом» r3_<кто>_strip.png.
       Хват левый: у кадров лицом клюшка справа на экране, поэтому sd = 1. Ключ набора свой у каждого соперника. Нет рисунка: фигурка кодом, как раньше */
    var a8 = V.art8, k8 = hero || !a8 ? '' : look.id ? look.id + (look.team ? '_riv' : '_me') : s.id, at8 = k8 && a8.atlas[k8], fg8 = k8 && a8.fig.chars[k8]; if (!(at8 && fg8 && at8.complete && at8.naturalWidth)) at8 = null;
    var sd = hero || at8 ? 1 : -1;
    var L = r3Limbs(po, s, sd, hs, T), h = hero ? 44 : Math.round((look.big ? 39 : look.small ? 30 : 35) * sc) + 2, key = hero ? 'hero' : look.id || q.tier, art = V.art && V.art[key], fr = art && (art[po.n] || art.stand), jy = L.jump || 0;
    var bl = L.b[0] - L.g[0] >= 0 ? 1 : -1, out = { top: sy - h - jy, bx: sx + L.b[0], by: sy + L.b[1], n: po.n, lift: L.lift, px: L.lift ? sx + sd * 8 + po.dx * 6 : sx + L.b[0] + bl * 3, py: L.lift ? sy - 1 + po.dy * 4 : sy + L.b[1] + 1 };
    if (at8 && po.n !== 'pile' && !(po.n === 'bank')) {
      var F8 = a8.fig, a0 = Math.atan2(s.fx || 0, s.fy == null ? 1 : s.fy), c8 = (s.r8 == null ? Math.round(a0 / (Math.PI / 4)) : s.r8) * Math.PI / 4, d8 = Math.atan2(Math.sin(a0 - c8), Math.cos(a0 - c8));
      if (s.r8 == null || Math.abs(d8) > Math.PI / 6) s.r8 = (Math.round(a0 / (Math.PI / 4)) + 8) % 8; var row = (s.r8 + 8) % 8, fn = '', pn = po.n;
      if (pn === 'stand' || pn === 'windup' || pn === 'shot' || pn === 'pass') fn = pn; else if (pn === 'skate_a' || pn === 'glide' || pn === 'skate_b') fn = 'run_' + (Math.floor((s.st || 0) * 0.085 * 8) % 8);
      else if (pn === 'fall') fn = 'fall_' + (po.k < 0.3 ? Math.min(7, Math.floor(po.k / 0.3 * 8)) : po.k > 0.8 ? Math.max(0, Math.min(7, Math.floor((1 - po.k) / 0.2 * 8))) : 7);
      var col = fn ? F8.frames.indexOf(fn) : -1;
      if (col >= 0) { x.drawImage(at8, col * 96, row * 80, 96, 80, sx - 48, sy - 66 - jy, 96, 80); var hk = fg8.h[row], hi = (pn === 'windup' ? 0 : col) * 2; if (hk && pn.slice(0, 4) !== 'fall') { out.px = sx + hk[hi]; out.py = sy + hk[hi + 1]; } return out; }
      var st8 = a8.strip[k8], pi = F8.poses.indexOf(pn); if (st8 && st8.complete && st8.naturalWidth && pi >= 0) { var cw = fg8.c[0], ch = fg8.c[1], tw8 = pn === 'spin' && L.tw != null ? (Math.abs(L.tw) < 0.2 ? (L.tw < 0 ? -0.2 : 0.2) : L.tw) : 1;
        x.save(); x.translate(sx, sy - jy); if (tw8 !== 1) x.scale(tw8, 1); x.drawImage(st8, pi * cw, 0, cw, ch, -fg8.c[2], -fg8.c[3], cw, ch); x.restore(); return out; }
    }
    if (fr && (fr.naturalWidth || fr.width)) { var fw = fr.naturalWidth || fr.width, fh = fr.naturalHeight || fr.height, kf = hero ? 0.5 : 1; x.drawImage(fr, sx - Math.round(fw * kf / 2), sy + 1 - Math.round(fh * kf) - jy, Math.round(fw * kf), Math.round(fh * kf)); return out; }
    function body() {
      if (hero) { r3HeroPic(x, po.n === 'cheer' ? V.heroUp : V.hero, 0, 0, L); if (po.blind) { x.fillStyle = po.blind === 'snow' ? '#ffffff' : '#fee761'; x.fillRect(-6 + L.hl, -37 + L.dip + L.hd, 12, 4); x.fillStyle = po.blind === 'snow' ? '#c0cbdc' : '#feae34'; x.fillRect(-6 + L.hl, -33 + L.dip + L.hd, 12, 1); } }
      else { var o = {}, a; for (a in look) o[a] = look[a]; o.x = 0; o.y = 0; o.ph = s.i * 1.9; o.ps = L; o.blind = po.blind; o.nohat = po.nohat; x.save(); x.scale(sc, sc); r3Kid(P, o, T, say); x.restore(); }
    }
    if (po.n === 'pile') { out.top = sy - 12; out.hid = 1; return out; }
    if (po.n === 'bank') {
      // в сугробе: из снега торчат ноги в валенках и болтаются
      var be = po.e || (sx < 160 ? -1 : 1), bx0 = be < 0 ? R3XL - 1 : R3XR + 1, wg = Math.sin(T * 15) > 0 ? 1 : 0, pc2 = (look && look.pants) || '#124e89', bc2 = (look && look.boots) || '#262b44';
      P.D('#8b9bb4', bx0, sy + 1, 15, 6); P.D('#dfe9f5', bx0, sy - 2, 14, 7);
      B(R3OUT, bx0 - 8 - wg, sy - 27, 7, 21); B(pc2, bx0 - 7 - wg, sy - 20, 5, 13); B(bc2, bx0 - 7 - wg, sy - 26, 5, 7); B(R3OUT, bx0 - 10 - wg, sy - 28, 9, 3); B(bc2, bx0 - 9 - wg, sy - 27, 7, 2);
      B(R3OUT, bx0 + 2 + wg, sy - 25, 7, 19); B(pc2, bx0 + 3 + wg, sy - 18, 5, 11); B(bc2, bx0 + 3 + wg, sy - 24, 5, 7); B(R3OUT, bx0 + 2 + wg, sy - 26, 9, 3); B(bc2, bx0 + 3 + wg, sy - 25, 7, 2);
      P.D('#ffffff', bx0, sy - 3, 11, 4); B('#ffffff', bx0 - 12, sy - 9 - wg, 3, 3); B('#ffffff', bx0 + 11, sy - 11 + wg, 2, 2);
      out.top = sy - 30; return out;
    }
    if (po.n === 'fall' || po.n === 'belly') {
      // упал: сначала валится набок, лежит, в конце встаёт с колена. На пузе: то же, но клюшка вперёд, к шайбе
      var k = po.k, dir = (po.n === 'belly' ? po.dx : (s.vx || s.fx)) >= 0 ? 1 : -1, ang = k < 0.15 ? k / 0.15 : k > 0.75 ? Math.max(0, 1 - (k - 0.75) / 0.2) : 1;
      if (po.n === 'belly') r3StickPic(B, sx + dir * 12, sy, { g: [dir * 2, -3], b: [dir * 22, 1], lift: 0 }, look && look.broom, dir); else r3StickPic(B, sx - dir * 4, sy, { g: [-dir * 2, -4], b: [-dir * 18, 2], lift: 0 }, look && look.broom, -dir);
      x.save(); x.translate(sx, sy - (ang >= 1 ? 5 : 0)); if (ang >= 1) x.rotate(dir * Math.PI / 2); else { L.tl = dir * Math.round(3 * ang); L.hl = dir * Math.round(7 * ang); L.dip = Math.round(4 * ang); L.hd = Math.round(2 * ang); } body(); x.restore();
      out.top = sy - (ang >= 1 ? 18 : h); return out;
    }
    var tw = L.tw == null ? 1 : Math.abs(L.tw) < 0.2 ? (L.tw < 0 ? -0.2 : 0.2) : L.tw;
    if (!L.ns) { if (tw !== 1) r3StickPic(B, sx, sy - jy, { g: [L.g[0] * tw, L.g[1]], b: [L.b[0] * tw, L.b[1]], lift: L.lift }, look && look.broom, sd); else r3StickPic(B, sx, sy - jy, L, look && look.broom, sd); }
    x.save(); x.translate(sx, sy - jy); if (tw !== 1) x.scale(tw, 1); body(); x.restore();
    return out;
  }
  /* ---------- отклик, круг 3: только для глаз, на игру не влияет. Живёт в V.fx, в сохранение матча не попадает ----------
     снег из-под коньков на торможении и рывке, след коньков, искры от валенка, кольцо при смене игрока, тряска и короткая остановка кадра */
  function r3FxNew() { return { parts: [], trail: [], rings: [], spin: 0, shake: 0, amp: 0, stop: 0, tT: 0, on: true, sp: [0, 0, 0, 0, 0, 0] }; }
  function r3FxSnow(F, x, y, vx, vy, n, col) { for (var i = 0; i < n && F.parts.length < 160; i++) F.parts.push({ x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 2, vx: vx * (0.4 + Math.random() * 0.8) + (Math.random() - 0.5) * 50, vy: vy * (0.4 + Math.random() * 0.8) - Math.random() * 26, l: 0.25 + Math.random() * 0.3, c: col || (Math.random() < 0.6 ? '#ffffff' : '#c0cbdc'), g: 90 }); }
  function r3Fx(q, F, dt) {
    var i, s, a, sp, p = q.puck, play = q.ph === 'play';
    function due(k, rate) { F.sp[k] += rate * dt; if (F.sp[k] >= 1) { F.sp[k] -= 1; return true; } return false; }
    if (F.shake > 0) F.shake -= dt; if (F.stop > 0) F.stop -= dt;
    for (i = F.parts.length - 1; i >= 0; i--) { a = F.parts[i]; a.l -= dt; a.x += a.vx * dt; a.y += a.vy * dt; a.vy += (a.g || 0) * dt; a.vx *= 1 - Math.min(1, dt * 3); if (a.l <= 0) F.parts.splice(i, 1); }
    for (i = F.rings.length - 1; i >= 0; i--) if ((F.rings[i].t -= dt) <= 0) F.rings.splice(i, 1);
    for (i = F.trail.length - 1; i >= 0; i--) if ((F.trail[i].l -= dt) <= 0) F.trail.splice(i, 1);
    F.spin += (p.own < 0 ? r3Hyp(p.vx, p.vy) * 0.06 : 3) * dt; F.tT -= dt;
    for (i = 0; i < 6; i++) {
      s = q.s[i]; sp = s.spd || 0; var ax = (s.tvx || 0) - s.vx, ay = (s.tvy || 0) - s.vy, along = sp > 1 ? (ax * s.vx + ay * s.vy) / sp : 0, want = r3Hyp(s.tvx || 0, s.tvy || 0);
      if (play) {
        // торможение: снег летит вперёд по ходу; рывок с места: снег назад
        if (sp > 55 && along < -120) { if (due(i, 45)) r3FxSnow(F, s.x + s.vx / sp * 7, s.y, s.vx * 0.55, s.vy * 0.55, 2); }
        else if (want > 100 && sp < want * 0.55 && sp > 8) { if (due(i, 26)) r3FxSnow(F, s.x, s.y, -s.tvx * 0.3, -s.tvy * 0.3, 1); }
        // резкий разворот
        else if (sp > 90 && Math.abs(ax * s.vy - ay * s.vx) / sp > 170) { if (due(i, 22)) r3FxSnow(F, s.x, s.y, s.vx * 0.3, s.vy * 0.3, 1); }
      }
      if (F.tT <= 0 && sp > 45 && F.trail.length < 220 && !(s.fall > 0)) { var c2 = ((s.st * 0.085) % 1) < 0.5 ? -3 : 3, nx = -s.vy / sp, ny = s.vx / sp; F.trail.push({ x: s.x + nx * c2, y: s.y + ny * c2 * 0.4 + 1, dx: s.vx / sp * 5, dy: s.vy / sp * 5, l: 4, m: 4 }); }
    }
    if (F.tT <= 0) F.tT = 0.07;
  }
  // событие игры для отклика. k как в звуках, o: место или сила
  function r3FxEv(F, q, k, o) {
    var p = q.puck, i, a; o = o || {};
    function shake(t, amp) { if (F.on && (F.shake <= 0 || amp >= F.amp)) { F.shake = t; F.amp = amp; F.sT = t; } }
    function sparks(x, y, n, cols) { for (i = 0; i < n && F.parts.length < 200; i++) { a = Math.random() * 6.283; var v = 60 + Math.random() * 130; F.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 30, l: 0.2 + Math.random() * 0.35, c: cols[i % cols.length], g: 160 }); } }
    if (k === 'post') { sparks(o.x == null ? p.x : o.x, o.y == null ? p.y : o.y, 14, ['#fee761', '#ffffff', '#feae34']); F.rings.push({ x: o.x == null ? p.x : o.x, y: o.y == null ? p.y : o.y, t: 0.3, d: 0.3, c: '#fee761', r: 16 }); shake(0.16, 1.5); }
    else if (k === 'goal') { shake(0.45, 3); F.stop = 0.1; }
    else if (k === 'rival') { shake(0.35, 2.5); F.stop = 0.08; }
    else if (k === 'one' || (k === 'shot' && (o.top || o.pow > 1.1))) { shake(0.14, o.top || k === 'one' ? 2 : 1.5); F.stop = 0.07; r3FxSnow(F, p.x, p.y, -p.vx * 0.12, -p.vy * 0.12, 6); }
    else if (k === 'shot') r3FxSnow(F, p.x, p.y, -p.vx * 0.08, -p.vy * 0.08, 3);
    else if (k === 'steal' || k === 'lost') { sparks(p.x, p.y, 7, k === 'steal' ? ['#fee761', '#ffffff'] : ['#e43b44', '#ffffff']); shake(0.1, 1); }
    else if (k === 'block') r3FxSnow(F, p.x, p.y, 0, -20, 4);
    else if (k === 'bump') { r3FxSnow(F, o.x, o.y, 0, -30, 5); shake(0.1, 1); }
    else if (k === 'trick') shake(0.22, 2);
    // круг 5
    else if (k === 'dash') r3FxSnow(F, o.x, o.y, -o.ux * 90, -o.uy * 90, 5);
    else if (k === 'rough') {
      if (o.k === 'bank') { for (i = 0; i < 4; i++) r3FxSnow(F, o.x, o.y - 6, -(o.e || 0) * 110, -60, 6); shake(0.3, 3); F.stop = 0.08; }
      else if (o.k === 'shove' || o.k === 'trip' || o.k === 'wall' || o.k === 'bellyhit') { r3FxSnow(F, o.x, o.y, (o.ux || 0) * 70, (o.uy || 0) * 70 - 20, 7); shake(0.16, 2); F.stop = 0.05; F.rings.push({ x: o.x, y: o.y - 12, t: 0.22, d: 0.22, c: '#ffffff', r: 14 }); }
      else if (o.k === 'shield') { sparks(o.x, o.y - 30, 8, ['#c0cbdc', '#ffffff']); shake(0.1, 1); }
      else if (o.k === 'hat' || o.k === 'tow') F.rings.push({ x: o.x, y: o.y - 26, t: 0.2, d: 0.2, c: '#fee761', r: 10 });
    }
    else if (k === 'spin') { for (i = 0; i < 10; i++) { a = i / 10 * 6.283; F.parts.push({ x: o.x + Math.cos(a) * 9, y: o.y + Math.sin(a) * 4, vx: Math.cos(a) * 90, vy: Math.sin(a) * 40 - 12, l: 0.35, c: '#ffffff', g: 40 }); } }
    else if (k === 'belly') r3FxSnow(F, o.x, o.y, 0, -20, 8);
    else if (k === 'snowface') { for (i = 0; i < 3; i++) r3FxSnow(F, o.x, o.y - 14, (o.vx || 0) * 0.6, (o.vy || 0) * 0.6 - 40, 6); }
    else if (k === 'snowhit') { r3FxSnow(F, o.x, o.y, 0, -30, 10); shake(0.1, 1); }
    else if (k === 'dust') { for (i = 0; i < 3; i++) r3FxSnow(F, o.x, o.y - 18, (Math.random() - 0.5) * 120, -50, 5); }
    else if (k === 'pile') { for (i = 0; i < 5; i++) r3FxSnow(F, o.x, o.y - 6, (Math.random() - 0.5) * 160, -70, 6); shake(0.3, 2.5); }
    else if (k === 'pileEnd') { for (i = 0; i < 4; i++) r3FxSnow(F, o.x, o.y - 6, (Math.random() - 0.5) * 200, -50, 6); shake(0.14, 1.5); }
    else if (k === 'foul') shake(0.2, 2);
    else if (k === 'recv') F.rings.push({ x: p.x, y: p.y, t: 0.18, d: 0.18, c: '#ffffff', r: 9 });
  }
  var R3NOFX = { parts: [], trail: [], rings: [], spin: 0, shake: 0, amp: 0, stop: 0, on: true };
  // стрелка над тем, кого ведёшь: крупная, с тёмной обводкой
  function r3Mark(B, sx, ty, col) {
    var i; for (i = 0; i < 7; i++) B(R3OUT, sx - i - 1, ty - i - 1, i * 2 + 3, 2); B(R3OUT, sx - 7, ty - 8, 15, 1); B(R3OUT, sx - 3, ty - 13, 7, 6);
    for (i = 0; i < 7; i++) B(col, sx - i, ty - i - 1, i * 2 + 1, 1); B(col, sx - 2, ty - 12, 5, 5); B('#ffffff', sx - 2, ty - 12, 5, 1); B('#feae34', sx - 1, ty - 2, 3, 1);
  }
  /* ---------- обучение, круг 3: подсказки по шагам в первом матче ----------
     Подсказка появляется в ту минуту, когда нужна, и уходит, когда игрок сделал действие или посмотрел на неё 6 секунд (R3TIPSEC). Каждая показывается один раз:
     tips это объект в state ({ move: 1, shoot: 1, ... }), его хранит тот, кто вызывает модуль. Пропустить всё: r3TutSkip.
     move веди, shoot бросай, pass пасуй, steal отбирай, swap переключайся (режим А), call проси пас (режим Б), cut перехват на линии паса (круг 4) */
  var R3TIPS = { move: ['ВЕДИ', 'ЛЕВЫЙ ПАЛЕЦ: ВОДИ ПО ЛЬДУ', 'ПРАВЫЙ ПАЛЕЦ: ВОДИ ПО ЛЬДУ'], shoot: ['БРОСАЙ', 'ПРАВЫЙ ПАЛЕЦ: ДЕРЖИ, ПОТОМ ОТПУСТИ', 'ЛЕВЫЙ ПАЛЕЦ: ДЕРЖИ, ПОТОМ ОТПУСТИ'], pass: ['ПАСУЙ', 'БЫСТРЫЙ ТАП. ОТКРЫТЫЙ ПАРТНЁР БЬЁТ САМ'],
    steal: ['ОТБИРАЙ', 'ТАП РЯДОМ: ТЫЧОК. ЩИТ: ШАЙБА ПРИКРЫТА'], cut: ['ПЕРЕХВАТ', 'ВСТАНЬ НА ЛИНИЮ ПАСА: ШАЙБА ТВОЯ'], swap: ['ПЕРЕКЛЮЧАЙСЯ', 'ТАП ПО ПАРТНЁРУ ИЛИ КНОПКА «СМЕНА»'], call: ['ПРОСИ ПАС', 'ТАП ИЛИ КНОПКА «ДАЙ ПАС»'],
    dash: ['РЫВОК', 'БЫСТРЫЙ МАЗОК ПАЛЬЦЕМ В СОПЕРНИКА'], spin: ['ВЕРТУШКА', 'НАД НИМ «!»: МАЗНИ, ОН ПРОЕДЕТ МИМО'] };
  // круг 6: те же шаги для управления кнопками. Основных четыре (веди, бросай, пасуй, отбирай), рывок и вертушка приходят по случаю. «Переключайся», «проси пас» и «перехват» не показываются: кнопки подписаны, смена сама
  var R3TIPSD = { move: ['ВЕДИ', 'ПАЛЕЦ СЛЕВА ВНИЗУ: ВОДИ КУДА ЕХАТЬ', 'ПАЛЕЦ СПРАВА ВНИЗУ: ВОДИ КУДА ЕХАТЬ'], shoot: ['БРОСАЙ', 'ДЕРЖИ «БРОСОК»: ВЫДОХ. ОТПУСТИ: БРОСОК'], pass: ['ПАСУЙ', '«ПАС»: ШАЙБА ЛЕТИТ ТОМУ, КТО В КОЛЬЦЕ'],
    steal: ['ОТБИРАЙ', 'ПОДЪЕДЬ К СОПЕРНИКУ И ЖМИ «ОТБОР»'], dash: ['РЫВОК', 'БЫСТРЫЙ МАЗОК ОТ КНОПКИ В СОПЕРНИКА'], spin: ['ВЕРТУШКА', 'НАД НИМ «!»: МАЗНИ, ОН ПРОЕДЕТ МИМО'] };
  var R3TIPKEYSD = ['move', 'shoot', 'pass', 'steal', 'dash', 'spin'];
  var R3TIPSEC = 6, R3TIPKEYS = ['move', 'shoot', 'pass', 'steal', 'swap', 'call', 'cut', 'dash', 'spin'];
  function r3TutWant(q, tips) {
    var p = q.puck, man = q.s[q.ctl], c = p.own >= 3 ? q.s[p.own] : null, d, i;
    if (q.ui === 'deck') tips = { move: tips.move, shoot: tips.shoot, pass: tips.pass, steal: tips.steal, dash: tips.dash, spin: tips.spin, swap: 1, call: 1, cut: 1 };
    if (p.own === man.i) {
      if (!tips.move) return 'move';
      if (!tips.spin && !(man.dashCd > 0)) for (i = 3; i < 6; i++) if (q.s[i].wind > 0 && q.s[i].windTo === man.i) return 'spin';
      if (!tips.shoot && man.y < R3MID - 6) return 'shoot';
      if (!tips.pass && (tips.shoot || man.carry > 2.5 || r3Near(q, man).d < 60)) return 'pass';
      return '';
    }
    if (c) {
      d = r3Hyp(c.x - man.x, c.y - man.y);
      if (!tips.swap && q.mode === 'A' && d > 90) for (i = 0; i < 3; i++) if (i !== q.ctl && r3Hyp(q.s[i].x - c.x, q.s[i].y - c.y) < d - 30) return 'swap';
      if (!tips.steal && d < R3POKE + 6) return 'steal';
      if (!tips.dash && tips.steal && d < R3NEAR && r3DashOk(q, man) && !(c.safe > 0)) return 'dash';
      if (!tips.swap && q.mode === 'A' && tips.steal && d > 50) return 'swap';
      if (!tips.cut && tips.steal && (tips.swap || q.mode !== 'A') && d > R3POKE + 14) return 'cut';
    }
    if (q.mode === 'B' && !tips.call && p.own > 0 && p.own < 3) return 'call';
    return '';
  }
  // шаг обучения. Отдаёт 'show' (появилась новая), 'done' (игрок сделал), 'seen' (время вышло) или ''
  function r3Tut(q, tips, dt) {
    var u = q.tut || (q.tut = { k: '', t: 0, gap: 1.2, used: {}, base: null, slow: 0, n: 0, mv: 0 }), st = q.st, man = q.s[q.ctl], k = u.k, b = u.base, done;
    if (!tips || q.ph === 'end' || q.ph === 'done') { u.k = ''; u.slow = 0; return ''; }
    if (k) {
      if (q.ph === 'play') { u.t += dt; u.used[k] = (u.used[k] || 0) + dt; u.mv += (man.spd || 0) * dt; }
      done = k === 'move' ? u.mv > 60 : k === 'shoot' ? st.shots > b.shots : k === 'pass' ? st.passes > b.passes : k === 'steal' ? st.poke > b.poke || st.steals > b.steals : k === 'swap' ? (st.swaps || 0) > b.swaps : k === 'cut' ? (st.icept || 0) > b.icept : k === 'dash' || k === 'spin' ? st.dash > b.dash : (st.calls || 0) > b.calls;
      if (done || u.used[k] >= R3TIPSEC) { tips[k] = 1; u.k = ''; u.gap = done ? 1 : 2; u.slow = 0; return done ? 'done' : 'seen'; }
      // минута прошла, а игрок не успел: подсказка прячется и вернётся в следующий раз. Шайба перешла к другой команде или игра встала (гол): прячется сразу
      var att = k === 'move' || k === 'shoot' || k === 'pass' || k === 'spin', ours = q.puck.own >= 0 && q.puck.own < 3;
      if (q.ph !== 'play' || (att ? q.puck.own >= 3 : ours && k !== 'call') || (u.t > 1.6 && r3TutWant(q, tips) !== k)) { u.k = ''; u.gap = 0.8; u.slow = 0; }
      return '';
    }
    if (q.ph !== 'play' || (u.gap -= dt) > 0) return '';
    k = r3TutWant(q, tips); if (!k) return '';
    u.k = k; u.t = 0; u.mv = 0; u.base = { shots: st.shots, passes: st.passes, poke: st.poke, steals: st.steals, swaps: st.swaps || 0, calls: st.calls || 0, icept: st.icept || 0, dash: st.dash || 0 }; u.slow = !u.used[k] && (k === 'steal' || k === 'swap' || k === 'call' || k === 'dash' || k === 'spin') ? 1.2 : 0; u.n++; return 'show';
  }
  function r3TutSkip(q, tips) { for (var i = 0; i < R3TIPKEYS.length; i++) tips[R3TIPKEYS[i]] = 1; if (q && q.tut) { q.tut.k = ''; q.tut.slow = 0; } }
  // крестик на подсказке: попал ли в него палец
  function r3Hit(q, x, y) { return q.tut && q.tut.k && x >= 262 && x <= 304 && y >= 38 && y <= 84 ? 'skip' : ''; }
  var R3YH = [[58, 74, 30, '#1d2140', '#2a3058'], [138, 86, 36, '#241c33', '#3a2c4d'], [230, 88, 28, '#1a2a3c', '#27405a']];
  // ночной двор: дома, гаражи, сугробы, лёд. Рисуется один раз
  function r3Back() {
    var c = document.createElement('canvas'), x, p, B, i, r, k; c.width = R3W * 2; c.height = R3H * 2; x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); p = r3Pen(x); B = p.B;
    B('#080b22', 0, 0, R3W, 46); for (i = 0; i < 16; i++) B(i % 4 ? '#8b9bb4' : '#ffffff', (i * 67 + 23) % R3W, 2 + (i * 37) % 22, 1, 1);
    R3YH.forEach(function (h, hi) { var hx = h[0], hy = 42 - h[2], cols = Math.floor((h[1] - 8) / 12), rows = Math.floor((h[2] - 4) / 11);
      B('#0c0e1e', hx - 1, hy - 1, h[1] + 2, h[2] + 1); B(h[3], hx, hy, h[1], h[2]); B(h[4], hx, hy, 3, h[2]); B('#dfe9f5', hx - 2, hy - 3, h[1] + 4, 3); B('#ffffff', hx + 6, hy - 5, 20, 2);
      for (r = 0; r < rows; r++) for (k = 0; k < cols; k++) { var wx = hx + 7 + k * 12, wy = hy + 5 + r * 11, w = (hi * 31 + r * 17 + k * 7 + r * k * 3) % 9;
        if (w < 4) { B(w === 1 ? '#feae34' : w === 3 ? '#f6ca9f' : '#fee761', wx, wy, 6, 6); B('#b86f50', wx, wy + 3, 6, 1); } else B('#0e1228', wx, wy, 6, 6); B('#0c0e1e', wx + 3, wy, 1, 6); } });
    for (i = 0; i < 6; i++) { var gx = -2 + i * 54, gy = 42 + (i % 2) * 2, dk = i % 3;
      B('#12152a', gx, gy, 52, 34); B(dk === 0 ? '#3f2832' : dk === 1 ? '#253a5e' : '#3e3546', gx + 2, gy + 6, 48, 28); B('#181425', gx + 7, gy + 12, 38, 22); B(dk === 0 ? '#5d3a47' : dk === 1 ? '#3a5a80' : '#5a4f66', gx + 8, gy + 13, 36, 21);
      B('#181425', gx + 25, gy + 13, 1, 21); B('#181425', gx + 8, gy + 24, 36, 1); B('#c0cbdc', gx + 39, gy + 23, 2, 3);
      B('#dfe9f5', gx - 1, gy, 54, 5); B('#ffffff', gx + 3, gy - 2, 20, 3); B('#ffffff', gx + 29, gy - 1, 16, 2); B('#c0cbdc', gx + 40, gy + 5, 2, 4); }
    // сугроб за воротами, лёд, сугроб внизу
    B('#c0cbdc', 0, 76, R3W, 28); B('#ffffff', 0, 74, R3W, 22); B('#dfe9f5', 24, 72, 44, 3); B('#dfe9f5', 230, 72, 52, 3); B('#dfe9f5', 0, 94, R3W, 6); B('#c0cbdc', 0, 100, R3W, 4);
    B('#4b5270', R3XL - 2, R3YT, R3XR - R3XL + 4, R3YB - R3YT); B('#8b9bb4', R3XL - 2, R3YT, R3XR - R3XL + 4, 1);
    for (i = 0; i < 46; i++) B(i % 3 ? '#555c7b' : '#5f6788', (i * 67) % 250 + 26, (i * 131) % 356 + 108, 8 + (i * 7) % 20, 1);
    // середина катка прочерчена коньком
    for (i = 0; i < 24; i++) B('#6b4a5e', R3XL + 2 + i * 12, R3MID, 8, 1);
    x.strokeStyle = 'rgba(107,74,94,.6)'; x.lineWidth = 1; x.beginPath(); x.arc(160, R3MID, 34, 0, 6.3); x.stroke(); B('#6b4a5e', 158, R3MID - 2, 4, 4);
    x.strokeStyle = 'rgba(139,155,180,.35)'; x.beginPath(); x.arc(160, R3YT, 62, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(160, R3YB, 62, Math.PI, 0); x.stroke();
    B('#c0cbdc', 0, R3YB, R3W, 6); B('#ffffff', 0, R3YB + 4, R3W, R3H - R3YB - 4); B('#dfe9f5', 0, R3YB + 14, R3W, 3); B('#c0cbdc', 40, R3YB + 24, 60, 2); B('#c0cbdc', 200, R3YB + 30, 80, 2);
    // сугробы вдоль катка
    B('#c0cbdc', 0, R3YT, R3XL - 2, R3YB - R3YT); B('#c0cbdc', R3XR + 2, R3YT, R3W - R3XR - 2, R3YB - R3YT);
    for (i = 0; i < 13; i++) { var by = 96 + i * 31; B('#ffffff', 0, by, 13 + (i % 3) * 2, 20); B('#dfe9f5', 2, by + 14, 9, 4); B('#ffffff', R3W - 13 - ((i + 1) % 3) * 2, by + 12, 16, 20); B('#dfe9f5', R3W - 10, by + 26, 8, 4); }
    B('#8b9bb4', R3XL - 2, R3YT, 1, R3YB - R3YT); B('#8b9bb4', R3XR + 1, R3YT, 1, R3YB - R3YT);
    // фонарь
    B('#0c0e1e', 299, 30, 4, 74); B('#262b44', 300, 30, 2, 74); B('#0c0e1e', 284, 28, 18, 3); B('#262b44', 285, 29, 16, 1); B('#0c0e1e', 280, 30, 10, 5); B('#ffffff', 292, 98, 18, 8);
    return c;
  }
  function r3LampLight() {
    var c = document.createElement('canvas'), x; c.width = R3W; c.height = R3H; x = c.getContext('2d');
    var g = x.createRadialGradient(285, 40, 4, 230, 210, 300); g.addColorStop(0, 'rgba(254,231,97,.5)'); g.addColorStop(0.5, 'rgba(254,231,97,.14)'); g.addColorStop(1, 'rgba(254,231,97,0)');
    x.fillStyle = g; x.fillRect(0, 30, R3W, R3H - 30); return c;
  }
  // собака двора на бегу: рисунок из minigames/dvor-next.js (dvDog)
  function r3DogPic(c, P, g, T) {
    var B = P.B, x = Math.round(g.x), y = Math.round(g.y), col = '#b86f50', dk = '#733e39', wag = Math.floor(T * 10) % 2, f = Math.floor(T * 9) % 2;
    P.D('rgba(14,12,24,.35)', x, y, 9, 2);
    c.save(); c.translate(x, 0); c.scale(g.f, 1);
    B(col, -8, y - 10, 14, 5); B(dk, -5, y - 10, 5, 2); B('#ffffff', 3, y - 7, 3, 2);
    B(col, -7 + (f ? 1 : -1), y - 5, 2, 5); B(col, 3 + (f ? -1 : 1), y - 5, 2, 5); B(dk, -4 + (f ? -1 : 1), y - 5, 2, 4); B(dk, 1 + (f ? 1 : -1), y - 5, 2, 4);
    B(col, -10, y - 13 - wag, 2, 5); B(col, 4, y - 14, 7, 6); B('#e8b796', 9, y - 11, 4, 3); B('#181425', 12, y - 11, 1, 1); B('#181425', 8, y - 12, 1, 1); B(dk, 4, y - 16, 2, 4); B('#e43b44', 4, y - 9, 2, 2);
    if (g.has) { B('#181425', 10, y - 10, 5, 2); B('#5a6988', 11, y - 10, 3, 1); }
    c.restore();
  }
  // огонь над горячей головой
  function r3Flame(B, x, y, T) {
    var f = Math.floor(T * 9) % 3;
    B('#e43b44', x - 5, y - 4, 10, 5); B('#e43b44', x - 4 + f, y - 8, 4, 4); B('#e43b44', x + 1 - f, y - 7, 3, 3); B('#f77622', x - 3, y - 3, 6, 4); B('#f77622', x - 2 + f, y - 6, 3, 3); B('#fee761', x - 1, y - 2, 3, 3); B('#fee761', x - 1 + (f ? 1 : 0), y - 4, 1, 2);
  }
  // звезда героя
  function r3Star(B, x, y) { B(R3OUT, x - 1, y - 4, 3, 2); B(R3OUT, x - 4, y - 2, 9, 3); B(R3OUT, x - 3, y, 7, 3); B('#fee761', x, y - 3, 1, 1); B('#fee761', x - 1, y - 2, 3, 1); B('#fee761', x - 3, y - 1, 7, 1); B('#fee761', x - 2, y, 5, 1); B('#feae34', x - 2, y + 1, 2, 1); B('#feae34', x + 1, y + 1, 2, 1); B('#ffffff', x, y - 1, 1, 1); }
  // наклейка за ступень: значок 24x24 в рамке, как вкладыш
  function r3Sticker(P, id) {
    var B = P.B, D = P.D, s = R3STK[id]; if (!s) return;
    B('#ffffff', 0, 0, 30, 30); B(s.bg, 2, 2, 26, 26); B('rgba(255,255,255,.25)', 2, 2, 26, 3);
    var si = typeof window !== 'undefined' && window.__pl2 && window.__pl2.im ? window.__pl2.im('stk_r3_' + id + '.png') : null; if (si && P.c) { P.c.drawImage(si, 3, 3); return; } /* наклейка рисунком PixelLab (19.12.2026) */
    if (id === 'own') { [7, 18].forEach(function (x) { B(R3OUT, x - 1, 7, 7, 15); B(R3OUT, x - 1, 17, 10, 6); B('#8b9bb4', x, 8, 5, 13); B('#c0cbdc', x, 8, 2, 12); B('#8b9bb4', x, 18, 8, 4); }); B('#ffffff', 4, 23, 22, 2); }
    else if (id === 'next') { B('#ffffff', 4, 18, 22, 6); B('#c0cbdc', 4, 22, 22, 2); B(R3OUT, 12, 6, 7, 5); B('#262b44', 13, 7, 5, 3); B('#5a6988', 14, 7, 3, 1); B('#b86f50', 8, 10, 1, 10); B('#b86f50', 21, 10, 1, 10); B('#fee761', 9, 10, 12, 2); B('#feae34', 9, 12, 12, 1); }
    else if (id === 'big') { D('#e8b796', 15, 16, 6, 6); B('#181425', 12, 15, 2, 2); B('#181425', 17, 15, 2, 2); B('#ffffff', 12, 19, 7, 2); B('#fee761', 8, 7, 14, 5); B('#feae34', 8, 11, 14, 2); B('#feae34', 13, 4, 4, 3); }
    else { for (var i = 0; i < 14; i++) B('#b86f50', 20 - Math.round(i * 0.7), 4 + i, 2, 1); B('#fee761', 6, 17, 10, 3); B('#feae34', 5, 20, 12, 5); B('#fee761', 7, 20, 1, 5); B('#fee761', 10, 20, 1, 5); B('#fee761', 13, 20, 1, 5); B('#ffffff', 22, 6, 2, 2); B('#ffffff', 8, 8, 1, 1); }
  }
  // место зрителя: малышня на сугробе за воротами ('fan0'...), ребята двора по бокам катка
  function r3Spot(q, who) {
    if (typeof who === 'number') return null; if (who.slice(0, 3) === 'fan') return [R3FANX[+who.slice(3)] || 44, 97];
    var n = q.rest.indexOf(who); return [n === 1 ? 309 : 11, n === 0 ? 220 : n === 1 ? 258 : 334];
  }
  function r3Paint(q, c, V) {
    var x = c.getContext('2d'), tr = V.tr, i, T = q.T, F = V.fx || R3NOFX, p = q.puck, man = q.s[q.ctl], fast = r3Tempo(q) > 1, figs = [];
    // тряска: умеренная (до 3 точек), гаснет; выключается настройкой (V.fx.on)
    var sk = F.on === false ? 0 : Math.max(q.shake > 0 ? 1.5 * Math.min(1, q.shake / 0.25) : 0, F.shake > 0 ? F.amp * F.shake / (F.sT || 1) : 0), sh = sk ? Math.round((Math.random() - 0.5) * 2 * sk) : 0, shy = sk ? Math.round((Math.random() - 0.5) * 1.2 * sk) : 0;
    var lamp = q.ph === 'end' && q.how === 'lamp' ? (Math.sin(T * 38) > 0 ? 1 : 0.15) : q.final && !q.gold && q.ph !== 'end' && Math.sin(T * (q.left < 10 ? 30 : 14)) > 0.45 ? 0.35 : 1;
    x.setTransform(2, 0, 0, 2, sh * 2, shy * 2); x.imageSmoothingEnabled = false; x.globalAlpha = 1;
    var P = r3Pen(x), B = P.B, D = P.D, rivC = q.tier === 'jan' ? R3COL.jan[0] : R3COL.riv[0];
    function tx(t, px, py, cl, sz, al) { x.font = (sz || 8) + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillStyle = cl; x.fillText(t, px, py); }
    function tw(t, sz) { x.font = (sz || 8) + 'px "Press Start 2P", monospace'; return Math.ceil(x.measureText(t).width); }
    function plate(t, py, cl, sz, cxp) { var w = tw(t, sz) + 12, px = Math.round((cxp == null ? 160 : cxp) - w / 2); px = r3Cl(px, 2, R3W - w - 2); B('rgba(14,12,24,.86)', px, py - 8, w, 16); tx(t, px + w / 2, py + 1, cl, sz || 8); }
    function boot(bx, by) { var bi = V.art8 && V.art8.boot; if (bi && bi.complete && bi.naturalWidth) { x.drawImage(bi, bx - 30, by - 40); return; } B(R3OUT, bx - 4, by - 11, 8, 12); B(R3OUT, bx - 4, by - 4, 11, 5); B('#8b9bb4', bx - 3, by - 10, 6, 10); B('#c0cbdc', bx - 3, by - 10, 2, 9); B('#8b9bb4', bx - 3, by - 3, 9, 3); B('#262b44', bx - 3, by, 9, 1); B('#5a6988', bx - 3, by - 10, 6, 1); }
    function talks(who) { return q.bub.some(function (b) { return b.who === who; }); }
    var bk8 = V.art8 && V.art8.back, lt8 = V.art8 && V.art8.light; x.drawImage(bk8 && bk8.complete && bk8.naturalWidth ? bk8 : V.back, 0, 0, R3W, R3H);
    B(['#2ce8f5', '#0099db', '#8be9fd', '#3a5a80'][Math.floor(T * 5) % 4], 169, 22, 6, 6);
    // мама в окне зовёт домой
    if (q.mom > 0) { B('#fffbe0', 157, 23, 6, 6); B('#e8b796', 159, 24, 3, 3); B('#e43b44', 158, 27, 5, 2); }
    // свет фонаря
    B(lamp > 0.5 ? '#fee761' : '#5a6988', 281, 34, 8, 3); if (lamp > 0.5) B('#ffffff', 283, 34, 4, 2);
    x.globalAlpha = lamp; x.drawImage(bk8 && bk8.complete && bk8.naturalWidth && lt8 && lt8.complete && lt8.naturalWidth ? lt8 : V.light, 0, 0); x.globalAlpha = 1;
    // снег идёт, если погода дня такая
    if (q.wx === 'snow' || q.wx === 'blizzard') for (i = 0; i < (q.wx === 'blizzard' ? 46 : 22); i++) B('rgba(255,255,255,.75)', (i * 71 + T * (q.wx === 'blizzard' ? 90 : 14) * (1 + i % 3 * 0.3)) % R3W, (i * 53 + T * (30 + i % 5 * 9)) % R3H, 1 + i % 2, 1 + i % 2);
    // берег: малышня на сугробе за воротами и те из ребят, кто сейчас не на льду. Наши забили: руки вверх
    var party = q.ph === 'goal' && q.lastT === 0;
    R3FANS.forEach(function (f, n) { var o = {}, a; for (a in f) o[a] = f[a]; o.x = R3FANX[n]; o.y = 97 - (party ? Math.abs(Math.round(Math.sin(T * 12 + n) * 3)) : 0); o.ph = n * 1.7; o.up = party ? 1 : 0; var fi = V.art8 && V.art8.fans && V.art8.fans[n] && V.art8.fans[n][party ? 1 : 0]; if (fi && fi.complete && fi.naturalWidth) x.drawImage(fi, o.x - Math.round(fi.naturalWidth / 2), o.y + 1 - fi.naturalHeight); else r3Kid(P, o, T, talks('fan' + n) || (q.hint && q.hint.who === n)); });
    if (q.tier !== 'own') q.rest.forEach(function (id, n) { var kd = R3KIDS[id], o = {}, a, sp = r3Spot(q, id); for (a in kd) o[a] = kd[a]; o.x = sp[0]; o.y = sp[1] - (party ? Math.abs(Math.round(Math.sin(T * 12 + n) * 3)) : 0); o.ph = n * 2.1; o.stick = 0; o.up = party ? 1 : 0;
      D('rgba(58,68,102,.3)', sp[0], sp[1], 9, 2); r3Kid(P, o, T, talks(id)); });
    // скользко: лёд блестит. Сугроб на льду
    if (q.slip > 0) { x.globalAlpha = 0.35 + 0.2 * Math.sin(T * 6); for (i = 0; i < 16; i++) B('#c0f4ff', 30 + (i * 67) % 250, 116 + (i * 131 + Math.floor(T * 20)) % 330, 14 + (i * 7) % 16, 1); x.globalAlpha = 1; }
    if (q.drift) { var dr = q.drift, da = Math.min(1, dr.t, 28 - dr.t + 0.3); x.globalAlpha = r3Cl(da, 0, 1); D('#8b9bb4', dr.x, dr.y + 3, dr.r, Math.round(dr.r * 0.55)); D('#dfe9f5', dr.x, dr.y, dr.r - 1, Math.round(dr.r * 0.55)); D('#ffffff', dr.x - 4, dr.y - 3, dr.r - 9, Math.round(dr.r * 0.3)); x.globalAlpha = 1; }
    // след коньков: тонкие штрихи, тают за несколько секунд
    for (i = 0; i < F.trail.length; i++) { var tl = F.trail[i]; x.globalAlpha = 0.26 * tl.l / tl.m; r3Line(B, '#a9b4cc', tl.x, tl.y, tl.x + tl.dx, tl.y + tl.dy, 1); } x.globalAlpha = 1;
    // ворота: два валенка. После гола валенки подпрыгивают
    function jump(top, n) { var j = q.bootJ; return j && !!j.top === top ? Math.round(Math.abs(Math.sin((1.4 - j.t) * 13 + n * 1.4)) * 9 * Math.min(1, j.t * 1.5)) : 0; }
    var mT = r3Mouth(q, true), mB = r3Mouth(q, false);
    B('rgba(228,59,68,.55)', mT[0], R3YT + 1, mT[1] - mT[0], 1); B('rgba(254,231,97,.55)', mB[0], R3YB - 1, mB[1] - mB[0], 1);
    boot(mT[0], R3YT + 3 - jump(true, 0)); boot(mT[1], R3YT + 3 - jump(true, 1));
    // круг 5: шапки, слетевшие на лёд
    for (i = 0; i < q.hats.length; i++) { var ht = q.hats[i], hx2 = Math.round(ht.x), hy2 = Math.round(ht.y); D('rgba(14,12,24,.3)', hx2, hy2 + 2, 6, 2); B(R3OUT, hx2 - 6, hy2 - 4, 12, 7); B(ht.c, hx2 - 5, hy2 - 3, 10, 3); B(ht.c2, hx2 - 5, hy2, 10, 2); B(R3OUT, hx2 - 2, hy2 - 7, 4, 3); B(ht.c2, hx2 - 1, hy2 - 6, 2, 2); }
    // игроки по порядку сверху вниз. Героя не закрывают те, кто стоит вплотную
    var ord = q.s.slice().sort(function (a, b) { return a.y + (a.hero ? 16 : 0) - b.y - (b.hero ? 16 : 0); });
    // линия броска: как в игре, сужается на выдохе
    if (p.own === man.i && q.ph === 'play') {
      var A = q.aim, spr = r3Top(q) ? 0.004 : r3Spread(q) * (q.onet > 0 ? 0.6 : 1), dy = man.y - 8 - R3YT, col = q.heat >= R3HOT ? '228,59,68' : q.heat >= 0.33 ? '254,174,52' : '99,199,77', al = q.PR ? 1 : 0.3;
      var x1 = man.x + Math.tan(A.a - spr) * dy, x2 = man.x + Math.tan(A.a + spr) * dy, xc = man.x + Math.tan(A.a) * dy;
      x.fillStyle = 'rgba(' + col + ',' + (0.16 * al) + ')'; x.beginPath(); x.moveTo(man.x, man.y - 8); x.lineTo(x1, R3YT); x.lineTo(x2, R3YT); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(' + col + ',' + (0.85 * al) + ')'; x.lineWidth = 1; x.beginPath(); x.moveTo(man.x, man.y - 8); x.lineTo(x1, R3YT); x.moveTo(man.x, man.y - 8); x.lineTo(x2, R3YT); x.stroke();
      if (q.PR) { B(R3OUT, xc - 3, R3YT - 6, 7, 7); B(r3Top(q) ? '#ffffff' : '#fee761', xc - 2, R3YT - 5, 5, 5); }
      if (man.y >= R3MID && q.PR) plate(tr('СО СВОЕЙ ПОЛОВИНЫ ГОЛ НЕ СЧИТАЕТСЯ'), R3MID - 14, '#feae34', 6);
    }
    var age = T - (q.ctlFx == null ? -9 : q.ctlFx), canSw = r3CanSwap(q);
    ord.forEach(function (s) {
      if (s.pile) { figs[s.i] = null; return; }
      var sx = Math.round(s.x), sy = Math.round(s.y), mine = s.t === 0, has = p.own === s.i, tc = mine ? R3COL.me[0] : rivC, top, fig;
      // диск цвета команды под ногами: свой или чужой видно сразу
      D('rgba(14,12,24,.35)', sx, sy + 1, 12, 4); x.globalAlpha = 0.5; D(tc, sx, sy, 11, 4); x.globalAlpha = 1;
      x.strokeStyle = tc; x.lineWidth = has ? 2 : 1; x.beginPath(); x.ellipse(sx, sy, 11, 4.5, 0, 0, 6.3); x.stroke();
      if (s.man) {
        // кого ведёшь: двойное кольцо под ногами. Сразу после смены кольцо стягивается к игроку снаружи, от прежнего игрока бежит пунктир
        var pu = Math.floor(T * 4) % 2; x.strokeStyle = '#fee761'; x.lineWidth = 2; x.beginPath(); x.ellipse(sx, sy, 15, 7, 0, 0, 6.3); x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = 1; x.beginPath(); x.ellipse(sx, sy, 18 + pu, 8.5 + pu * 0.5, 0, 0, 6.3); x.stroke();
        if (age < 0.4 && age >= 0) {
          var ak = age / 0.4, rr = 16 + 30 * (1 - ak); x.globalAlpha = 0.9 * (1 - ak * 0.5); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.ellipse(sx, sy - 8, rr, rr * 0.75, 0, 0, 6.3); x.stroke(); x.globalAlpha = 1;
          var fs = q.ctlFrom != null ? q.s[q.ctlFrom] : null; if (fs && fs !== s) for (var di = 1; di < 8; di++) if (di / 8 > ak * 0.8) B('#fee761', fs.x + (s.x - fs.x) * di / 8 - 1, fs.y - 10 + (s.y - fs.y) * di / 8, 3, 3);
        }
      }
      fig = r3Fig(x, P, V, q, s, T, talks(s.i)); figs[s.i] = fig; top = fig.top;
      if (s.hero) { if (fig.n !== 'fall') { if (q.fire && s.man) r3Flame(B, sx, top + 2, T); else r3Star(B, sx, top - 3); } top -= q.fire && s.man ? 10 : 9; }
      else {
        if ((s.stun > 0 || s.stm > 0) && fig.n !== 'cheer') { var sa = T * 9; B('#ffffff', sx + Math.cos(sa) * 8 - 1, top + 3 + Math.sin(sa) * 2, 2, 2); B('#fee761', sx - Math.cos(sa) * 8 - 1, top + 3 - Math.sin(sa) * 2, 2, 2); }
        if (q.fire && s.man && fig.n !== 'fall') { r3Flame(B, sx, top, T); top -= 9; }
      }
      // круг 5: «!» над тем, кто сейчас рванёт (успей ответить вертушкой); перерыв рывка: полоска под ногами того, кого ведёшь; прицеп: рука держит за куртку
      if (q.ph === 'play' && s.wind > 0) { var wb = Math.floor(T * 16) % 2, wy = top - (s.t === 1 && p.own === s.i ? 28 : 16); B(R3OUT, sx - 4, wy - 1, 9, 15); B(wb ? '#e43b44' : '#fee761', sx - 2, wy + 1, 5, 7); B(wb ? '#e43b44' : '#fee761', sx - 2, wy + 10, 5, 3); }
      if (q.ph === 'play' && s.man && s.dashCd > 0) { B(R3OUT, sx - 9, sy + 7, 18, 4); B('#2ce8f5', sx - 8, sy + 8, Math.round(16 * (1 - s.dashCd / R3DASHCD)), 2); }
      // круг 4: над открытым у ворот партнёром зелёная стрелка (пас ему: ударит с лёта сам); над соперником, который прикрыл шайбу, щит; опоздавший сторож с вопросом
      if (q.ph === 'play' && s.t === 0 && !s.man && p.own === q.ctl && r3Ready(q, s)) { r3Mark(B, sx, top - 3 + (Math.floor(T * 4) % 2) * 2, '#63c74d'); plate(tr('ОТКРЫТ'), top - 24, '#63c74d', 5, sx); }
      if (q.ph === 'play' && s.t === 1 && p.own === s.i && r3Covered(q, s, man)) { B(R3OUT, sx - 5, top - 11, 11, 10); B('#8b9bb4', sx - 4, top - 10, 9, 6); B('#c0cbdc', sx - 4, top - 10, 9, 1); B('#8b9bb4', sx - 3, top - 4, 7, 1); B('#8b9bb4', sx - 2, top - 3, 5, 1); B('#ffffff', sx - 1, top - 8, 3, 3); }
      if (q.ph === 'play' && s.t === 1 && s.late > 0) tx('?', sx + 9, top + 2, '#2ce8f5', 8);
      if (s.man) {
        if (q.ph === 'play' && p.own === s.i && q.lone > 0 && Math.floor(T * 5) % 2) plate(tr('ОТДАЙ ПАС!'), top - 24, '#e43b44', 6, sx);
        // стрелка над тем, кого ведёшь: падает сверху при смене и мигает белым; кольцо выдоха, а пока голова кипит: кольцо долгого выдоха
        var drop = age < 0.22 && age >= 0 ? Math.round((1 - age / 0.22) * 16) : 0, ty = top - 3 - drop + (Math.floor(T * 3) % 2) * 2;
        r3Mark(B, sx, ty, age < 0.36 && age >= 0 && Math.floor(T * 20) % 2 ? '#ffffff' : '#fee761');
        if (q.mode === 'A' && q.ph !== 'end' && ((age >= 0 && age < 1) || (q.T < 3.2 && q.sc[0] + q.sc[1] === 0))) plate(tr('ТЫ'), ty - 22, '#fee761', 6, sx);
        if (q.PR && q.ph !== 'end') {
          if (q.fire) { x.strokeStyle = 'rgba(228,59,68,.6)'; x.lineWidth = 2; x.beginPath(); x.arc(sx, sy - 20, 19, 0, 6.3); x.stroke(); x.strokeStyle = '#2ce8f5'; x.beginPath(); x.arc(sx, sy - 20, 19, -1.57, -1.57 + 6.283 * Math.min(1, q.calm / R3CALM)); x.stroke(); }
          else { var br = Math.min(1, q.breath); x.strokeStyle = q.wasFull ? '#ffffff' : '#2ce8f5'; x.lineWidth = 2; x.beginPath(); x.arc(sx, sy - 20, 17, -1.57, -1.57 + 6.283 * br); x.stroke(); }
        }
        if (has && q.onet > 0 && q.ph === 'play' && s.y < R3MID && Math.floor(T * 10) % 2) plate(tr('БЕЙ С ЛЁТА!'), ty - 22, '#ffffff', 6, sx);
      } else if (mine && canSw && fig.n !== 'fall') {
        // режим А без шайбы: над партнёрами маленькая галочка «можно взять тапом»
        var cy = top - 2 + (Math.floor(T * 3 + s.i) % 2); B(R3OUT, sx - 4, cy - 4, 9, 3); B(R3OUT, sx - 2, cy - 2, 5, 3); B('#ffffff', sx - 3, cy - 3, 7, 1); B('#ffffff', sx - 2, cy - 2, 5, 1); B('#ffffff', sx - 1, cy - 1, 3, 1);
      }
    });
    boot(mB[0], R3YB + 4 - jump(false, 0)); boot(mB[1], R3YB + 4 - jump(false, 1));
    // круг 5: куча-мала: облако снега, из него торчат клюшки и валенки; снежки с берега
    if (q.pile) { var pl = q.pile, plx = Math.round(pl.x), ply = Math.round(pl.y), pw = Math.floor(T * 12) % 2, pj = Math.floor(T * 9) % 3;
      D('rgba(14,12,24,.3)', plx, ply + 4, 30, 6); r3Line(B, R3OUT, plx - 26, ply - 30 + pw * 2, plx - 8, ply - 8, 3); r3Line(B, '#b86f50', plx - 25, ply - 29 + pw * 2, plx - 8, ply - 8, 1); r3Line(B, R3OUT, plx + 28, ply - 26 - pw * 2, plx + 6, ply - 6, 3); r3Line(B, '#b86f50', plx + 27, ply - 25 - pw * 2, plx + 6, ply - 6, 1);
      B(R3OUT, plx - 4 + pj * 3, ply - 37 + pw, 7, 11); B('#8b9bb4', plx - 3 + pj * 3, ply - 36 + pw, 5, 9); B(R3OUT, plx + 14 - pj * 2, ply - 30 - pw, 9, 6); B('#262b44', plx + 15 - pj * 2, ply - 29 - pw, 7, 4);
      D('#8b9bb4', plx, ply - 6, 27, 12); D('#dfe9f5', plx - 9 + pw, ply - 12, 15, 10); D('#ffffff', plx + 10 - pw, ply - 9, 15, 11); D('#ffffff', plx - 2, ply - 16 + pw, 13, 8); D('#dfe9f5', plx + 1, ply - 2, 20, 7);
      B(R3COL.me[0], plx - 15 + pj * 2, ply - 15 - pw, 4, 3); B(rivC, plx + 9 - pj * 2, ply - 19 + pw, 4, 3); B('#fee761', plx - 20 + pj * 7, ply - 27 - pw * 3, 2, 2); B('#ffffff', plx + 18 - pj * 6, ply - 30 + pw * 2, 2, 2); }
    for (i = 0; i < q.balls.length; i++) { var sb = q.balls[i], sk2 = Math.min(1, sb.t / sb.d), st2 = q.s[sb.to], sbx = sb.x + (st2.x - sb.x) * sk2, sby = sb.y + (st2.y - 26 - sb.y) * sk2 - Math.sin(sk2 * 3.1416) * 26; B(R3OUT, sbx - 3, sby - 3, 7, 7); B('#ffffff', sbx - 2, sby - 2, 5, 5); B('#c0cbdc', sbx, sby + 1, 3, 2); }
    if (q.dog) r3DogPic(x, P, q.dog, T);
    // шайба. У того, кто ведёт, она лежит на крюке клюшки (на замахе остаётся на льду). В полёте за ней тянется след, сама шайба крутится
    if (!p.gone && !p.dog && !p.pile) { var px = Math.round(p.x), py = Math.round(p.y), pc = p.own >= 0 ? q.s[p.own] : null, pf = pc ? figs[pc.i] : null, pv = r3Hyp(p.vx, p.vy);
      if (pf) { px = Math.round(pf.px); py = Math.round(pf.py); }
      if (!pc && pv > 180) for (i = 3; i >= 1; i--) B(p.one || p.top ? 'rgba(254,231,97,' + (0.6 - i * 0.14) + ')' : 'rgba(255,255,255,' + (0.5 - i * 0.12) + ')', px - p.vx / pv * i * 5 - 2, py - p.vy / pv * i * 5 - 1, 4, 3);
      /* подарок первому составу: золотая шайба, только внешний вид */
      if ((typeof window !== 'undefined' && typeof window.__ceGold === 'function' && window.__ceGold())) { B(R3OUT, px - 4, py - 3, 9, 6); B('#feae34', px - 3, py - 2, 7, 4); B('#fee761', px - 3, py - 2, 7, 1); B('#b86f50', px - 3, py + 1, 7, 1); B('#ffffff', px - 2 + Math.floor(F.spin % 5), py - 2, 2, 1); }
      else { B('#ffffff', px - 4, py - 3, 9, 6); B('#c0cbdc', px - 4, py + 2, 9, 1); B(R3OUT, px - 3, py - 2, 7, 4); B('#3a4466', px - 2, py - 2, 5, 1);
      B('#8b9bb4', px - 2 + Math.floor(F.spin % 5), py - 1 + (Math.floor(F.spin % 10) > 4 ? 1 : 0), 1, 1); }
      // круг 5, снежный ком: шайба облеплена снегом
      if (p.lump > 0) { var lr = p.lump < 0.5 ? 4 : 7; D('#8b9bb4', px, py + 1, lr + 1, lr - 1); D('#dfe9f5', px, py - 1, lr, lr - 1); D('#ffffff', px - 1, py - 2, lr - 2, lr - 3); B(R3OUT, px - 1, py, 3, 1); } }
    // тычок клюшкой: вспышка у шайбы
    if (q.pokeFx) { var pf = q.pokeFx, pr = Math.round((0.25 - pf.t) * 40); B(pf.ok ? '#fee761' : '#ffffff', pf.x - pr, pf.y - 1, 3, 2); B(pf.ok ? '#fee761' : '#ffffff', pf.x + pr, pf.y - 1, 3, 2); B(pf.ok ? '#fee761' : '#ffffff', pf.x, pf.y - 1 - pr, 2, 3); B(pf.ok ? '#fee761' : '#ffffff', pf.x, pf.y + pr, 2, 3); }
    q.parts.forEach(function (a) { B(a.c, a.x, a.y, 2, 2); });
    for (i = 0; i < F.parts.length; i++) { var fp = F.parts[i]; x.globalAlpha = Math.min(1, fp.l * 5); B(fp.c, fp.x, fp.y, 2, 2); } x.globalAlpha = 1;
    for (i = 0; i < F.rings.length; i++) { var fr = F.rings[i], fk = 1 - fr.t / fr.d; x.globalAlpha = 1 - fk; x.strokeStyle = fr.c; x.lineWidth = 2; x.beginPath(); x.arc(fr.x, fr.y, 3 + fr.r * fk, 0, 6.3); x.stroke(); } x.globalAlpha = 1;
    // реплики
    q.bub.forEach(function (b) {
      var bx, by, s = null, sp = r3Spot(q, b.who); if (sp) { bx = sp[0]; by = sp[1] - 36; } else { s = q.s[b.who]; bx = s.x; by = s.y - (s.hero ? 56 : 50); }
      var t = tr(b.x), w = tw(t, 6) + 8, lx = r3Cl(Math.round(bx - w / 2), 2, R3W - w - 2); by = Math.max(46, by);
      B(R3OUT, lx - 1, by - 7, w + 2, 14); B('#ffffff', lx, by - 6, w, 12); B('#ffffff', r3Cl(bx, lx + 3, lx + w - 5), by + 6, 3, 2); tx(t, lx + w / 2, by + 1, R3OUT, 6);
    });
    if (q.mom > 0) { var mt = tr('Домой!'), mw = tw(mt, 6) + 8; B(R3OUT, 165, 9, mw + 2, 14); B('#ffffff', 166, 10, mw, 12); B('#ffffff', 166, 22, 3, 2); tx(mt, 166 + mw / 2, 17, '#a22633', 6); }
    // последние 30 секунд и «гол решает»: рамка катка мигает
    if (fast && q.ph !== 'end' && Math.floor(T * 4) % 2) { x.strokeStyle = 'rgba(254,174,52,.8)'; x.lineWidth = 2; x.strokeRect(R3XL - 1, R3YT + 1, R3XR - R3XL + 2, R3YB - R3YT - 2); }
    // вспышка гола
    if (q.flash > 0) B('rgba(255,255,255,' + Math.min(0.75, q.flash * 2.2).toFixed(2) + ')', 0, 0, R3W, R3H);
    // табло: голова слева, счёт по центру, фонарь под счётом. Правый верхний угол свободен под кнопку «двор»
    var hc = q.heat >= R3HOT ? '#e43b44' : q.heat > 0.3 ? '#feae34' : '#2ce8f5';
    B('rgba(14,12,24,.86)', 3, 4, 82, 30); B(R3OUT, 7, 8, 74, 8); B('#262b44', 8, 9, 72, 6); B(hc, 8, 9, Math.round(72 * q.heat), 6); B('#e43b44', 8 + Math.round(72 * R3HOT), 8, 1, 8);
    if (q.fire) { B(Math.floor(T * 6) % 2 ? '#e43b44' : '#f77622', 3, 4, 82, 2); B(Math.floor(T * 6) % 2 ? '#e43b44' : '#f77622', 3, 32, 82, 2); }
    tx(tr(q.fire ? (q.PR ? 'ДЕРЖИ, ДЕРЖИ...' : 'ДЕРЖИ ПАЛЕЦ 2 С') : q.breathing ? 'ВЫДОХ' : q.wasFull ? 'ПОЛНЫЙ ВЫДОХ' : q.heat >= R3HOT ? 'ГОЛОВА КИПИТ' : q.heat > 0.05 ? 'ГОЛОВА ГРЕЕТСЯ' : 'ГОЛОВА ХОЛОДНАЯ'), 7, 26, q.fire ? (q.PR ? '#2ce8f5' : '#fee761') : q.breathing || q.wasFull ? '#2ce8f5' : q.heat >= R3HOT ? '#e43b44' : '#c0cbdc', 5, 'left');
    B('rgba(14,12,24,.86)', 88, 4, 160, 30);
    B(R3COL.me[0], 91, 10, 3, 8); B(rivC, 243, 10, 3, 8);
    tx(tr('МЫ'), 126, 14, R3COL.me[0], 6, 'right'); tx(q.sc[0] + ':' + q.sc[1], 156, 14, '#ffffff', 12); tx(tr(r3TierOf(q.level).short), 188, 14, rivC, 6, 'left');
    var lf = Math.max(0, Math.ceil(q.left)), lt = q.gold ? tr('ДО ГОЛА') : q.decider ? tr('ГОЛ РЕШАЕТ') : tr('ФОНАРЬ') + ' ' + Math.floor(lf / 60) + ':' + ('0' + lf % 60).slice(-2);
    tx(lt, 168, 28, fast ? (Math.floor(T * 4) % 2 ? '#e43b44' : '#feae34') : '#8b9bb4', 5);
    // круг 6: кому уйдёт пас: кольцо под партнёром и пунктир до него. Жёлтое: линия свободна. Красное: на линии соперник
    if (q.ph === 'play' && q.passTo >= 0 && p.own === man.i && !q.pile) { var pm = q.s[q.passTo], pc = r3Open(q, man, pm.x, pm.y) ? '#fee761' : '#e43b44', pdx = pm.x - man.x, pdy = pm.y - man.y, pl = r3Hyp(pdx, pdy) || 1, pn = Math.max(1, Math.floor(pl / 10)), po = (T * 3) % 1;
      for (i = 1; i < pn; i++) { var pf = (i + po) / pn; if (pf * pl > 14 && (1 - pf) * pl > 14) B(pc, Math.round(man.x + pdx * pf) - 1, Math.round(man.y - 3 + pdy * pf) - 1, 2, 2); }
      x.strokeStyle = R3OUT; x.lineWidth = 4; x.beginPath(); x.ellipse(pm.x, pm.y, 14, 7, 0, 0, 6.3); x.stroke(); x.strokeStyle = pc; x.lineWidth = 2; x.beginPath(); x.ellipse(pm.x, pm.y, 14, 7, 0, 0, 6.3); x.stroke();
      var pw = tw(tr('ПАС'), 5) + 6; B(R3OUT, Math.round(pm.x - pw / 2), pm.y + 9, pw, 9); tx(tr('ПАС'), pm.x, pm.y + 14, pc, 5); }
    // подсказки по делу: под рабочим пальцем. Пока идёт обучение, молчат (кроме кипящей головы)
    var dk = q.ui === 'deck', rx = V.lefty ? 84 : 236, c2 = p.own >= 3 ? q.s[p.own] : null, tut = q.tut && q.tut.k ? q.tut.k : '', blink = Math.floor(T * 3) % 2;
    if (q.hint && q.ph === 'play') plate(tr(q.hint.x), R3YB + 14, '#fee761', 6, 160);
    else if (q.ph === 'play' && q.fire && !q.PR) plate(tr(dk ? 'ДЕРЖИ КНОПКУ: ДОЛГИЙ ВЫДОХ' : 'ДЕРЖИ ПАЛЕЦ: ДОЛГИЙ ВЫДОХ'), R3YB + 14, '#e43b44', 6, rx);
    else if (q.pile && q.ph === 'play') plate(tr('ТАПАЙ! ВСТАНЕШЬ ПЕРВЫМ'), R3YB + 14, blink ? '#fee761' : '#ffffff', 6, rx);
    else if (tut) { }
    else if (q.ph === 'play' && p.own === man.i && !(man.dashCd > 0) && q.s.some(function (o) { return o.t === 1 && o.wind > 0 && o.windTo === man.i; })) plate(tr('МАЗОК: ВЕРТУШКА!'), R3YB + 14, '#fee761', 6, rx);
    else if (dk && !(q.ph === 'play' && c2 && c2.shield > 0)) { }
    else if (q.ph === 'play' && p.own > 0 && p.own < 3 && !q.s[p.own].man) plate(tr('ТАП: ДАЙ ПАС!'), R3YB + 14, '#2ce8f5', 6, rx);
    else if (q.ph === 'play' && c2 && r3Hyp(c2.x - man.x, c2.y - man.y) < R3POKE + 8) { var cov = r3Covered(q, c2, man), kn = cov && c2.shield > 0 && r3DashOk(q, man); plate(tr(kn ? 'МАЗОК: СБЕЙ ЩИТ' : cov ? 'ПРИКРЫЛ: ЖДИ' : 'ТАП: ТЫЧОК КЛЮШКОЙ'), R3YB + 14, kn ? '#2ce8f5' : cov || q.pokeT > 0 ? '#5a6988' : '#fee761', 6, rx); }
    // обучение: подсказка шага над катком (там нет игры), крестик справа убирает все подсказки; кружок показывает, каким пальцем и что делать
    if (tut && q.ph !== 'end') {
      var tp = (dk && R3TIPSD[tut]) || R3TIPS[tut], sub = tr(tp[V.lefty && tp[2] ? 2 : 1]), bw2 = 244, bx2 = 18;
      B(R3OUT, bx2 - 2, 40, bw2 + 44, 40); B(blink ? '#fee761' : '#feae34', bx2 - 1, 41, bw2 + 42, 38); B('#181425', bx2, 42, bw2 + 40, 36);
      tx(tr(tp[0]), bx2 + bw2 / 2, 53, '#fee761', 9); tx(sub, bx2 + bw2 / 2, 68, '#ffffff', tw(sub, 6) > bw2 - 6 ? 5 : 6);
      B('#3a4466', bx2 + bw2 + 6, 46, 28, 28); for (i = 0; i < 12; i++) { B('#ffffff', bx2 + bw2 + 14 + i, 54 + i, 2, 2); B('#ffffff', bx2 + bw2 + 25 - i, 54 + i, 2, 2); }
      var zx = tut === 'move' ? (V.lefty ? 236 : 84) : (V.lefty ? 84 : 236), zy = 392, zt = T * 2 % 1;
      if (tut === 'swap') { for (i = 0; i < 3; i++) if (i !== q.ctl) { x.strokeStyle = blink ? '#ffffff' : '#fee761'; x.lineWidth = 2; x.beginPath(); x.arc(q.s[i].x, q.s[i].y - 16, 20 + zt * 4, 0, 6.3); x.stroke(); } }
      else if ((tut === 'steal' || tut === 'dash') && c2) { x.strokeStyle = blink ? '#ffffff' : '#fee761'; x.lineWidth = 2; x.beginPath(); x.arc(c2.x, c2.y - 16, 22 + zt * 4, 0, 6.3); x.stroke(); }
      if (!dk && tut !== 'swap' && !(tut === 'steal' && c2)) {
        x.strokeStyle = 'rgba(254,231,97,.9)'; x.lineWidth = 2; x.beginPath(); x.arc(zx, zy, 20, 0, 6.3); x.stroke(); x.fillStyle = 'rgba(254,231,97,.85)'; x.beginPath();
        if (tut === 'move') x.arc(zx + Math.cos(T * 3) * 12, zy + Math.sin(T * 3) * 8, 7, 0, 6.3);             // палец водит
        else if (tut === 'shoot') x.arc(zx, zy, zt < 0.75 ? 4 + zt * 14 : 3, 0, 6.3);                         // держи и отпусти
        else if (tut === 'dash' || tut === 'spin') x.arc(zx - 14 + Math.min(1, zt * 2.2) * 28, zy + 8 - Math.min(1, zt * 2.2) * 16, 7, 0, 6.3);   // быстрый мазок
        else x.arc(zx, zy, zt < 0.3 ? 11 : 5, 0, 6.3);                                                      // быстрый тап
        x.fill();
      }
    }
    // левый палец: кольцо, как в игре
    if (V.PL && !V.PL.dom) { x.strokeStyle = 'rgba(0,153,219,.8)'; x.lineWidth = 2; x.beginPath(); x.arc(V.PL.ox, V.PL.oy, 22, 0, 6.3); x.stroke(); var lx2 = V.PL.x - V.PL.ox, ly2 = V.PL.y - V.PL.oy, ll = r3Hyp(lx2, ly2) || 1, lk = Math.min(1, 22 / ll); x.fillStyle = 'rgba(0,153,219,.8)'; x.beginPath(); x.arc(V.PL.ox + lx2 * lk, V.PL.oy + ly2 * lk, 8, 0, 6.3); x.fill(); }
    if (q.ph === 'ready' && !q.msg) plate(tr(q.sc[0] + q.sc[1] || q.T > 3 ? 'ИГРАЕМ!' : 'ДО ПЯТИ ГОЛОВ'), R3MID - 40, '#ffffff', 8);
    if (q.msg) {
      var big = q.ph === 'goal' && q.lastT === 0, pop = big ? Math.max(0, q.phT - 3.3) * 14 : 0;
      // круг 6: плашка с названием приёма не ложится на игроков: выбирается полоса льда, где под ней никого нет (один раз на плашку)
      var my0 = R3MID - 40; if (!big && q.ph === 'play') { if (V.msgO !== q.msg) { var cand = [R3MID - 40, R3YT + 52, R3YB - 64, R3MID - 104, R3MID + 46, R3YT + 20], hw = Math.max(tw(tr(q.msg.a), 12), q.msg.b ? tw(tr(q.msg.b), 6) : 0) / 2 + 16, bn = 99, bj = 0, j, n2;
          for (j = 0; j < cand.length; j++) { n2 = 0; for (i = 0; i < 6; i++) { var ms2 = q.s[i]; if (Math.abs(ms2.x - 160) < hw + 10 && ms2.y + 6 > cand[j] - 10 && ms2.y - 38 < cand[j] + 30) n2++; } if (Math.abs(p.x - 160) < hw && Math.abs(p.y - cand[j] - 8) < 22) n2++; if (n2 < bn) { bn = n2; bj = j; } }
          V.msgO = q.msg; V.msgY = cand[bj]; } my0 = V.msgY; }
      plate(tr(q.msg.a), my0 - (big ? 4 : 0), q.msg.c, big ? 16 + Math.round(pop) : 12); if (q.msg.b) plate(tr(q.msg.b), my0 + 20 + (big ? 4 : 0), '#ffffff', 6);
      if (big && q.lastPts) plate('+' + q.lastPts, R3MID + (q.msg.b ? 2 : -16), '#fee761', 8);
    }
  }


  /* ---------- английский словарь модуля ---------- */
  var R3EN = {
    'СВОЙ ДВОР': 'HOME BACKYARD', 'СВОИ': 'HOME', 'СОСЕДНИЙ ДВОР': 'THE NEXT BACKYARD', 'СОСЕДИ': 'NEIGHBORS', 'СТАРШИЕ РЕБЯТА': 'THE BIG KIDS', 'СТАРШИЕ': 'BIG KIDS', 'ДВОРНИКИ С МЁТЛАМИ': 'JANITORS WITH BROOMS', 'ДВОРНИКИ': 'JANITORS',
    'Свои своих не жалеют. Играем!': 'No mercy among friends. Game on!', 'Свой двор обыгран. Соседи уже лезут через сугроб.': 'The home backyard is beaten. The next backyard is already climbing over the snowbank.', 'Свои обыграли. Бывает. Ещё раз?': 'Your own backyard beat you. It happens. Again?',
    'Ваш каток будет наш.': 'Your rink will be ours.', 'Соседи ушли к себе. Каток наш.': 'The next backyard went home. The rink is ours.', 'Соседний двор сегодня сильнее.': 'The next backyard is stronger today.', 'Наш двор сильнее!': 'Our backyard is stronger!',
    'Малышня, на пять минут. Потом лёд наш.': 'Five minutes, little ones. Then the ice is ours.', 'Старшие молча ушли. Такого двор не видел.': 'The big kids left without a word. The backyard has never seen that.', 'Старшие забрали лёд. Вернём.': 'The big kids took the ice. We will take it back.', 'Учись, малышня.': 'Watch and learn, little ones.',
    'Нам лёд чистить. Проиграете: берёте лопаты!': 'We have ice to clear. Lose, and you take the shovels!', 'Дворники сняли шапки. Лёд ваш до утра.': 'The janitors took their hats off. The ice is yours till morning.', 'Дворники победили. Лопаты в руки.': 'The janitors won. Grab the shovels.', 'Чисто сработано!': 'A clean job!',
    'ШТАНГА': 'POSTY', 'ВАЛЕНОК': 'BOOTS', 'ПУШКА': 'CANNON', 'РИКОШЕТ': 'RICOCHET', 'ЮЛА': 'WHIRL',
    'бьёт прямо и честно': 'shoots straight and fair', 'стоит у валенок как шкаф': 'stands at the boots like a wardrobe', 'бьёт издалека и сильно': 'shoots hard from far away', 'хитро пасует': 'passes cleverly', 'самая быстрая во дворе': 'the fastest in the backyard',
    'Штанга! И в ворота.': 'Off the post! And in.', 'Вот это бросок!': 'What a shot!', 'Я никуда не спешил.': 'I was in no hurry.', 'Наш человек!': 'One of us!', 'Ба-бах!': 'Ka-boom!', 'Ба-бах! Вот так!': 'Ka-boom! Just like that!',
    'От валенка и в угол.': 'Off the boot and in.', 'В самый угол!': 'Right in the corner!', 'Уже там!': 'Already there!', 'Ещё! Ещё!': 'More! More!', 'Гол!': 'Goal!',
    'Ничего. Выдохни.': 'It is fine. Breathe out.', 'Отыграемся.': 'We will get it back.', 'Остуди голову.': 'Cool your head.',
    'Трое на трое, до пяти голов.': 'Three on three, first to five goals.', 'Ворота: два валенка. Вратаря нет, ворота бережёт вся тройка.': 'The goal is two felt boots. No goalie: all three guard the goal.',
    'Гол считается только с чужой половины. Через весь каток не считается.': 'A goal counts only from the other half. Across the whole rink does not count.', 'От сугроба шайба отскакивает. Игра не стоит.': 'The puck bounces off the snowbank. The game does not stop.',
    'Пропустил: начинаешь с шайбой.': 'Let one in: you start with the puck.', 'Фонарь мигнул: победил тот, кто впереди. Ничья: валенки шире, играем до гола.': 'The lamp blinks: whoever leads wins. A tie: boots wider, next goal wins.',
    'Победил: остаёшься на льду. Выходит команда сильнее.': 'Win: you stay on the ice. A stronger team comes out.',
    'ГОЛ!': 'GOAL!', 'ИДЕАЛЬНЫЙ БРОСОК': 'PERFECT SHOT', 'ПРОПУСТИЛИ': 'THEY SCORED', 'ВЫДОХНИ: ГОЛОВА ОСТЫНЕТ': 'BREATHE OUT: YOUR HEAD WILL COOL', 'ПОБЕДА': 'WIN', 'ПОРАЖЕНИЕ': 'LOSS', 'ФОНАРЬ МИГНУЛ: ПО ДОМАМ': 'THE LAMP BLINKED: TIME TO GO HOME',
    'НИЧЬЯ': 'TIE', 'ВАЛЕНКИ ШИРЕ. ИГРАЕМ ДО ГОЛА': 'BOOTS WIDER. NEXT GOAL WINS', 'ОТОБРАЛИ': 'PUCK LOST', 'НЕ СЧИТАЕТСЯ': 'NO GOAL', 'ГОЛ ТОЛЬКО С ЧУЖОЙ ПОЛОВИНЫ': 'GOALS COUNT ONLY FROM THE OTHER HALF', 'ВАЛЕНОК!': 'OFF THE BOOT!',
    'СО СВОЕЙ ПОЛОВИНЫ ГОЛ НЕ СЧИТАЕТСЯ': 'NO GOAL FROM YOUR OWN HALF', 'ВЫДОХ': 'BREATHE', 'ПОЛНЫЙ ВЫДОХ': 'FULL BREATH', 'ГОЛОВА КИПИТ': 'HEAD BOILING', 'ГОЛОВА ГРЕЕТСЯ': 'HEAD WARMING', 'ГОЛОВА ХОЛОДНАЯ': 'COOL HEAD',
    'ПРИКРЫЛ ШАЙБУ': 'PUCK COVERED',
    'ПЕРЕХВАТ!': 'PICKED OFF!',
    'ОТКРЫТ': 'OPEN',
    'ОТДАЙ ПАС!': 'PASS IT!',
    'ПРИКРЫЛ: ЖДИ': 'COVERED: WAIT',
    'БЫСТРЫЙ ТАП. ОТКРЫТЫЙ ПАРТНЁР БЬЁТ САМ': 'QUICK TAP. AN OPEN TEAMMATE SHOOTS',
    'ТАП РЯДОМ: ТЫЧОК. ЩИТ: ШАЙБА ПРИКРЫТА': 'TAP NEARBY: POKE. SHIELD: COVERED',
    'ПЕРЕХВАТ': 'PICK-OFF',
    'ВСТАНЬ НА ЛИНИЮ ПАСА: ШАЙБА ТВОЯ': 'STAND IN THE PASSING LANE',
    'ТЫ': 'YOU', 'ДО ГОЛА': 'NEXT GOAL WINS', 'ФОНАРЬ': 'LAMP', 'ПРАВЫЙ ПАЛЕЦ ВЕДЁТ': 'RIGHT FINGER MOVES', 'ЛЕВЫЙ ПАЛЕЦ ВЕДЁТ': 'LEFT FINGER MOVES', 'ДЕРЖИ: ВЫДОХ': 'HOLD: BREATHE', 'ОТПУСТИ: БРОСОК': 'RELEASE: SHOOT', 'ТАП: ПАС': 'TAP: PASS', 'ТАП: ДАЙ ПАС!': 'TAP: PASS TO ME!',
    'ИГРАЕМ!': 'PLAY!', 'ДО ПЯТИ ГОЛОВ': 'FIRST TO FIVE',
    '3 НА 3 ВО ДВОРЕ': '3 ON 3 IN THE BACKYARD', 'КАТОК ЗА ГАРАЖАМИ': 'RINK BEHIND THE GARAGES', 'Ночь, фонарь, валенки вместо штанг. Победил: остаёшься на льду, а соперник выходит сильнее.': 'Night, a street lamp, felt boots for goalposts. Win and you stay on the ice, and a stronger team comes out.',
    'ПОБЕД ПОДРЯД': 'WINS IN A ROW', 'РЕКОРД СЕРИИ': 'BEST STREAK', 'КТО ВЫХОДИТ': 'WHO IS NEXT', 'СЕЙЧАС': 'NOW', 'ПОБИТЫ': 'BEATEN', 'СМЕНА ': 'SHIFT ', 'С ТОБОЙ НА ЛЬДУ': 'ON THE ICE WITH YOU',
    'ПРАВИЛА ДВОРА': 'BACKYARD RULES', 'КАК ИГРАТЬ': 'HOW TO PLAY', 'Левый палец ведёт героя.': 'The left finger moves the hero.', 'Правый палец ведёт героя.': 'The right finger moves the hero.',
    'Правый палец: держи, идёт выдох, линия броска сужается. Веди вбок: прицел. Отпусти: бросок.': 'Right finger: hold to breathe out, the shot line narrows. Slide sideways to aim. Release to shoot.',
    'Левый палец: держи, идёт выдох, линия броска сужается. Веди вбок: прицел. Отпусти: бросок.': 'Left finger: hold to breathe out, the shot line narrows. Slide sideways to aim. Release to shoot.',
    'Быстрый тап: пас. Шайба у партнёра: тап, и он отдаст тебе.': 'A quick tap is a pass. If a teammate has the puck, tap and they pass to you.', 'Без шайбы въезжай в соперника: шайба твоя.': 'Without the puck, skate into the rival: the puck is yours.',
    'Горячая голова мажет. Пропустил или потерял шайбу: выдохни.': 'A hot head misses. Let one in or lost the puck: breathe out.',
    'НА ЛЁД': 'ONTO THE ICE', 'ВЫЙТИ': 'EXIT', 'ЗАКОНЧИТЬ МАТЧ': 'END THE MATCH', 'ЕЩЁ РАЗ': 'AGAIN', 'ДАЛЬШЕ: ': 'NEXT: ', 'СЕРИЯ ОБОРВАЛАСЬ': 'THE STREAK IS OVER', 'НОВЫЙ РЕКОРД СЕРИИ': 'NEW BEST STREAK',
    'Серия: ': 'Streak: ', 'Рекорд: ': 'Record: ', 'Было побед подряд: ': 'Wins in a row before: ', 'бросков': 'shots', 'твоих голов': 'your goals', 'голов ребят': 'goals by the kids', 'пасов': 'passes', 'отборов': 'steals', 'потерь': 'pucks lost',
    'По пяти голам.': 'First to five.', 'Фонарь мигнул: впереди был ты.': 'The lamp blinked: you were ahead.', 'Фонарь мигнул: впереди были они.': 'The lamp blinked: they were ahead.', 'Ничья, играли до гола.': 'A tie, next goal won it.', 'Ты ушёл с катка. Это поражение.': 'You left the rink. That is a loss.',
    'Голова кипела: бросков с горячей головы ': 'Your head was boiling: hot-headed shots ', '. Держи правый палец до полного выдоха.': '. Hold the right finger for a full breath.',
    'Шайбу часто отбирали. Не вези её один дольше двух секунд: отдай пас быстрым тапом.': 'They kept taking the puck. Do not carry it alone for more than two seconds: pass with a quick tap.', 'Бросай с выдохом: линия уже, шайба точнее.': 'Shoot with a breath: the line is narrower, the puck is more accurate.',
    'Ребята забили больше тебя. Зови пас тапом и бросай сам.': 'The kids scored more than you. Call for a pass with a tap and shoot yourself.', 'Сторож закрывает середину. Веди палец вбок и бей в угол.': 'The guard covers the middle. Slide your finger sideways and hit the corner.', 'Голова была холодной. Так и держи.': 'Your head stayed cool. Keep it that way.',
    'Выйти сейчас: матч проигран, серия оборвётся.': 'Leave now: the match is lost and the streak ends.', 'УЙТИ С КАТКА': 'LEAVE THE RINK', 'ИГРАТЬ ДАЛЬШЕ': 'KEEP PLAYING'
    ,
    // второй круг
    'надёжный: шайбу у него не отнять': 'reliable: you cannot rob him', 'бьёт сам, издалека и сильно': 'shoots himself, hard and from far away', 'хитрит: бьёт в угол, забивает от валенка': 'tricky: picks corners, scores off the boot', 'самая быстрая, сразу отдаёт пас': 'the fastest, passes right away',
    'ГОООЛ!': 'GOOOAL!', 'Ура-а-а!': 'Hooraaay!', 'Красота!': 'Beautiful!', 'Мазила!': 'Butterfingers!', 'Дырка!': 'Sieve!', 'Горячая голова!': 'Hothead!', 'Клюшку переверни!': 'Flip your stick over!',
    'Бей со своей половины!': 'Shoot from your own half!', 'Не дыши, бей сразу!': 'No breathing, just shoot!', 'Отдай шайбу чужим!': 'Give them the puck!',
    'ДВА ВАЛЕНКА': 'TWO FELT BOOTS', 'КАТОК НАШ': 'OUR RINK', 'МАЛЫШНЯ СИЛЬНЕЕ': 'LITTLE ONES WIN', 'ЗОЛОТАЯ МЕТЛА': 'GOLDEN BROOM',
    'ОТ ВАЛЕНКА И В ВОРОТА': 'OFF THE BOOT AND IN', 'С ЛЁТА!': 'ONE-TIMER!', 'ЗАБИЛ ГЕРОЙ': 'THE HERO SCORED',
    'ГОЛОВА КИПИТ. ДЕРЖИ ПАЛЕЦ: ДОЛГИЙ ВЫДОХ': 'HEAD BOILING. HOLD: A LONG BREATH', 'СОБАКА!': 'THE DOG!', 'УНЕСЁТ ШАЙБУ': 'AFTER THE PUCK', 'УНЕСЛА ШАЙБУ': 'RAN OFF WITH THE PUCK', 'Держи её!': 'Catch the dog!',
    'СУГРОБ НА ЛЬДУ': 'SNOWDRIFT ON THE ICE', 'МЕТЕЛЬ НАМЕЛА': 'THE BLIZZARD BLEW IT IN', 'СНЕГУ НАМЕЛО': 'THE SNOW PILED UP', 'СКОЛЬЗКО!': 'SLIPPERY!', 'ОТТЕПЕЛЬ: ЛЁД В ЛУЖАХ': 'THAW: PUDDLES ON THE ICE', 'МОРОЗ: ЛЁД КАК СТЕКЛО': 'FROST: ICE LIKE GLASS', 'ЛЁД КАК СТЕКЛО': 'ICE LIKE GLASS',
    'Ну мам!': 'Aw, Mom!', 'Ещё пять минут!': 'Five more minutes!', 'МАМА ЗОВЁТ ДОМОЙ': 'MOM IS CALLING', 'ФОНАРЬ СКОРО МИГНЁТ': 'THE LAMP WILL BLINK SOON', 'Домой!': 'Come home!',
    'Обманул!': 'Fooled you!', 'ЛОЖНЫЙ ПАС': 'FAKE PASS', 'СОСЕДИ ХИТРЯТ': 'THE NEXT BACKYARD PLAYS TRICKS', 'Сам упал!': 'You fell by yourself!', 'ПОДНОЖКА': 'TRIPPED', 'СУДЬИ ВО ДВОРЕ НЕТ': 'NO REFEREE IN THE BACKYARD',
    'Подвинься!': 'Move over!', 'ТОЛКНУЛИ': 'SHOVED', 'СТАРШИЕ ТОЛКАЮТСЯ': 'THE BIG KIDS SHOVE', 'Промажешь, малышня!': 'You will miss, little one!', 'ЗАДИРАЮТ': 'THEY TEASE YOU', 'НЕ СЛУШАЙ. ВЫДОХНИ': 'DO NOT LISTEN. BREATHE OUT',
    'Мусор со льда!': 'Litter off the ice!', 'МЕТЛОЙ!': 'BROOMED!', 'ДВОРНИК ВЫМЕЛ ШАЙБУ': 'THE JANITOR SWEPT THE PUCK AWAY',
    'ГОЛОВА ОСТЫЛА': 'HEAD IS COOL', 'ГОЛ РЕШАЕТ': 'NEXT GOAL DECIDES', 'КТО ЗАБЬЁТ, ТОТ ПОБЕДИЛ': 'WHOEVER SCORES WINS', '30 СЕКУНД': '30 SECONDS', 'БЕЙ С ЛЁТА!': 'ONE-TIME IT!',
    'ДЕРЖИ, ДЕРЖИ...': 'HOLD, HOLD...', 'ДЕРЖИ ПАЛЕЦ 2 С': 'HOLD FOR 2 S', 'МЫ': 'US', 'ДЕРЖИ ПАЛЕЦ: ДОЛГИЙ ВЫДОХ': 'HOLD: A LONG BREATH', 'ТАП: ТЫЧОК КЛЮШКОЙ': 'TAP: POKE CHECK',
    'Правый палец ведёт того, над кем жёлтый маркер: у кого шайба, а в защите того, кто ближе к шайбе.': 'The right finger moves whoever has the yellow marker: the one with the puck, and on defense the one closest to the puck.',
    'Левый палец ведёт того, над кем жёлтый маркер: у кого шайба, а в защите того, кто ближе к шайбе.': 'The left finger moves whoever has the yellow marker: the one with the puck, and on defense the one closest to the puck.',
    'Быстрый тап: пас. Партнёр открыт у ворот (над ним зелёная стрелка): он сам ударит с лёта. Иначе дальше ты ведёшь того, кто принял.': 'Quick tap: pass. If a teammate is open by the net (green arrow above), they one-time it on their own. Otherwise you take over whoever received it.', 'Быстрый тап: пас. Партнёр открыт у ворот (над ним зелёная стрелка): он сам ударит с лёта. Шайба у партнёра: тап, и он сразу отдаст тебе.': 'Quick tap: pass. If a teammate is open by the net (green arrow above), they one-time it on their own. A teammate has the puck: tap, and they pass to you at once.',
    'КОМБИНАЦИИ': 'COMBOS', 'С лёта: принял пас и сразу бросил. Шайба летит точнее и сильнее.': 'One-timer: take a pass and shoot at once. The puck flies straighter and harder.',
    'После паса сторож соперника полсекунды стоит на месте: шайба летит в пустой угол. Один шайбу дольше двух секунд не вези: налетят и отберут.': 'After a pass their guard stands still for half a second: the puck goes into the empty corner. Do not carry the puck alone for more than two seconds: they swarm you and take it.',
    'Отбор: тап рядом с соперником с шайбой, это тычок клюшкой. Достал до открытой шайбы: она твоя. Над соперником щит или он к тебе спиной: шайба прикрыта, ткнёшь мимо и секунду простоишь. Перехват: встань на линию паса, и шайба твоя.': 'Stealing: tap near the opponent with the puck for a poke check. Reach an open puck and it is yours. A shield above them, or their back to you: the puck is covered, you miss and stand still for a second. Pick-off: stand in the passing lane and the puck is yours.', 'Гол героя стоит вдвое больше очков двора.': 'A goal by the hero is worth twice the backyard points.',
    'Пропустил: голова кипит. Броски кривые, пасы улетают. Держи палец 2 секунды: долгий выдох её остудит. С берега будут кричать: не слушай.': 'Let one in: your head is boiling. Shots go wide, passes fly off. Hold your finger for 2 seconds: a long breath cools it down. The kids on the bank will shout: do not listen.',
    'УПРАВЛЕНИЕ': 'CONTROLS', 'А: ВСЯ ТРОЙКА': 'A: ALL THREE', 'Б: ТОЛЬКО ГЕРОЙ': 'B: HERO ONLY', 'Ведёшь того, у кого шайба. В защите: того, кто ближе к шайбе.': 'You move whoever has the puck. On defense: whoever is closest to the puck.', 'Ведёшь только героя. Тап: партнёр сразу отдаёт пас.': 'You move only the hero. Tap: a teammate passes at once.',
    'МАТЧ НА ПАУЗЕ': 'MATCH ON PAUSE', 'С тобой: ': 'With you: ', 'Сдался: матч проигран, серия оборвётся.': 'Give up: the match is lost and the streak ends.', 'ДОИГРАТЬ МАТЧ': 'FINISH THE MATCH', 'СДАТЬСЯ': 'GIVE UP', 'В ТРОЙКЕ': 'PICKED',
    'ВЫБЕРИ ДВОИХ В ТРОЙКУ': 'PICK TWO FOR YOUR LINE', 'Трое остальных выйдут против тебя за свой двор.': 'The other three will play against you for the home yard.', 'Трое остальных болеют за тебя на сугробе.': 'The other three cheer for you from the snowbank.',
    'ПАУЗА': 'PAUSE', 'Ты сдался. Это поражение.': 'You gave up. That is a loss.', 'Голова кипела после пропущенных. Держи палец 2 секунды: долгий выдох её остужает.': 'Your head was boiling after their goals. Hold your finger for 2 seconds: a long breath cools it down.',
    'Попробуй пас открытому партнёру у ворот: он ударит с лёта сам.': 'Try a pass to an open teammate by the net: they will one-time it on their own.', 'Попробуй перехват: встань между соперниками, на линию их паса.': 'Try a pick-off: stand between the opponents, right in their passing lane.',
    'НОВАЯ НАКЛЕЙКА': 'NEW STICKER', 'Ищи её на шкафчике во дворе.': 'Look for it on the locker in the yard.', 'БЫЛО ПОБЕД ПОДРЯД': 'WINS IN A ROW BEFORE', 'ОЧКИ ДВОРА: РЕКОРД': 'BACKBACKYARD POINTS: RECORD', 'ОЧКИ ДВОРА': 'BACKYARD POINTS',
    // третий круг: кнопка, смена игрока, обучение
    'СМЕНА': 'SWITCH', 'ПАС': 'PASS', 'ДАЙ ПАС': 'TO ME!', 'БЕЗ ПОДСКАЗОК': 'HINTS OFF', 'В защите: тап по партнёру или кнопка «СМЕНА», и ты ведёшь его.': 'On defense: tap a teammate or the SWITCH button, and you move them.',
    'ВЕДИ': 'SKATE', 'ЛЕВЫЙ ПАЛЕЦ: ВОДИ ПО ЛЬДУ': 'LEFT FINGER: DRAG ON THE ICE', 'ПРАВЫЙ ПАЛЕЦ: ВОДИ ПО ЛЬДУ': 'RIGHT FINGER: DRAG ON THE ICE',
    'БРОСАЙ': 'SHOOT', 'ПРАВЫЙ ПАЛЕЦ: ДЕРЖИ, ПОТОМ ОТПУСТИ': 'RIGHT FINGER: HOLD, THEN RELEASE', 'ЛЕВЫЙ ПАЛЕЦ: ДЕРЖИ, ПОТОМ ОТПУСТИ': 'LEFT FINGER: HOLD, THEN RELEASE',
    'ПАСУЙ': 'PASS', 'БЫСТРЫЙ ТАП ИЛИ КНОПКА «ПАС»': 'QUICK TAP OR THE PASS BUTTON', 'ОТБИРАЙ': 'STEAL', 'ТАП РЯДОМ С СОПЕРНИКОМ: ТЫЧОК КЛЮШКОЙ': 'TAP NEAR THE RIVAL: POKE CHECK',
    'ПЕРЕКЛЮЧАЙСЯ': 'SWITCH PLAYER', 'ТАП ПО ПАРТНЁРУ ИЛИ КНОПКА «СМЕНА»': 'TAP A TEAMMATE OR THE SWITCH BUTTON', 'ПРОСИ ПАС': 'CALL FOR A PASS', 'ТАП ИЛИ КНОПКА «ДАЙ ПАС»': 'TAP OR THE TO ME! BUTTON',
    'голов героя': 'hero goals', 'с лёта': 'one-timers', 'перехватов': 'pick-offs', 'Можно выйти: матч сохранится, доиграешь потом.': 'You can leave: the match is saved, finish it later.', 'ВЫЙТИ. МАТЧ СОХРАНИТСЯ': 'EXIT. THE MATCH IS SAVED',
    // пятый круг: дворовое хулиганство
    'Рывок: быстрый мазок пальцем в сторону соперника. Раз в три секунды.': 'Dash: a quick swipe of your finger toward a rival. Once every three seconds.',
    'Мазнул в соперника с шайбой: толчок плечом, шайба отлетает.': 'Swipe at the rival with the puck: a shoulder shove, the puck pops loose.',
    'Толкнул у края катка: соперник летит в сугроб, шапка остаётся на льду.': 'Shove by the edge of the rink: the rival flies into the snowbank, the hat stays on the ice.',
    'Над соперником щит: рывок сбивает щит. Потом тычок.': 'A shield above the rival: a dash knocks the shield off. Then poke.',
    'Мазнул издалека: подкат на пузе, шайба выбита. Мимо: лежишь секунду.': 'Swipe from afar: a belly slide knocks the puck away. Miss, and you lie there for a second.',
    'Мазнул сбоку: подножка. Одна за матч.': 'Swipe from the side: a trip. One per match.',
    'Мазнул вдогонку: прицеп, соперник едет медленнее.': 'Swipe from behind: you hitch a ride, the rival skates slower.',
    'Мазнул в соперника без шайбы: шапка ему на глаза.': 'Swipe at a rival without the puck: hat over the eyes.',
    'Над соперником «!»: он сейчас рванёт на тебя. Мазни: вертушка, он проедет мимо.': 'A "!" above a rival: they are about to dash at you. Swipe: a spin move, and they slide past.',
    'Резко встал перед соперником: снег ему в лицо.': 'Stop hard in front of a rival: snow in the face.',
    'Тап по своим на сугробе: снежок в соперника с шайбой. Один за матч.': 'Tap your friends on the snowbank: a snowball at the rival with the puck. One per match.',
    'Куча-мала: тапай, чтобы встать первым.': 'Pile-up: tap to get up first.',
    'Валенок сдвинули, ворота уже: тапни по валенку.': 'They moved a boot, the goal is narrower: tap the boot.',
    'Лежачего и сторожа у валенок не трогают. В спину не толкают.': 'Never touch a kid who is down or the guard at the boots. No shoving in the back.',
    'Грубишь без остановки: двор крикнет «Эй, полегче!», а потом отдаст шайбу сопернику.': 'Keep playing rough and the backyard shouts "Hey, easy!", then gives the puck to the other team.',
    'Соперники умеют всё то же самое.': 'The rivals can do all the same things.',
    'ДВОРОВЫЕ ПРИЁМЫ': 'BACKYARD MOVES',
    'ЭЙ, ПОЛЕГЧЕ!': 'HEY, EASY!',
    'ЕЩЁ РАЗ, И ШАЙБУ ОТДАДУТ': 'ONCE MORE AND THEY GET THE PUCK',
    'ДВОР ВСЁ ВИДИТ': 'THE BACKYARD SEES IT ALL',
    'Э, БЕЗ ГРУБОСТЕЙ!': 'HEY, NO ROUGH STUFF!',
    'ДВОР ОТДАЛ ШАЙБУ СОПЕРНИКУ': 'THE BACKYARD GAVE THEM THE PUCK',
    'ДВОР ОТДАЛ ШАЙБУ НАМ': 'THE BACKYARD GAVE US THE PUCK',
    'ВЕРТУШКА!': 'SPIN MOVE!',
    'ОН ПРОЕХАЛ МИМО': 'THEY SLID PAST',
    'ТЫ ПРОЕХАЛ МИМО': 'YOU SLID PAST',
    'ЛЕЖАЧЕГО НЕ ТРОГАЕМ': 'NOT WHEN THEY ARE DOWN',
    'СТОРОЖА НЕ ТОЛКАЕМ': 'NO SHOVING THE GUARD',
    'СНЕГ В ЛИЦО': 'SNOW IN THE FACE',
    'ШАПКА НА ГЛАЗА': 'HAT OVER THE EYES',
    'ЩИТ СБИТ': 'SHIELD DOWN', 'ДЕРЖИТ КРЕПКО': 'HOLDS TIGHT', 'ДВОРНИКА ТАК НЕ СБИТЬ': 'JANITORS HOLD FIRM',
    'ТЕПЕРЬ ТЫЧОК': 'NOW POKE',
    'ПРИЦЕП': 'HITCHED A RIDE',
    'ЕДЕТ МЕДЛЕННЕЕ': 'THEY SLOW DOWN',
    'ТЕБЯ ДЕРЖАТ ЗА КУРТКУ': 'THEY HOLD YOUR JACKET',
    'В СПИНУ НЕ ТОЛКАЕМ': 'NO SHOVING IN THE BACK',
    'ПРИКРЫТ': 'COVERED',
    'ТОЛЬКО ЧТО ПРИНЯЛ ПАС': 'JUST TOOK A PASS',
    'КАК В СТЕНУ': 'LIKE A WALL',
    'В СУГРОБ!': 'INTO THE SNOWBANK!',
    'ТОЛЧОК ПЛЕЧОМ': 'SHOULDER SHOVE',
    'ПОДКАТ!': 'BELLY SLIDE!',
    'ШАЙБА ВЫБИТА': 'PUCK KNOCKED AWAY',
    'КУЧА-МАЛА!': 'PILE-UP!',
    'ТАПАЙ: ВСТАНЕШЬ ПЕРВЫМ': 'TAP TO GET UP FIRST',
    'СНЕЖОК!': 'SNOWBALL!',
    'С БЕРЕГА КИНУЛИ': 'FROM THE SNOWBANK',
    'ЗАМЕТИЛ!': 'SPOTTED!',
    'ВОРОТА НА МЕСТЕ: +50': 'THE GOAL IS BACK: +50',
    'ВАЛЕНОК ХИТРИТ': 'BOOTS PLAYS A TRICK',
    'НАШИ ВОРОТА СТАЛИ УЖЕ': 'OUR GOAL GOT NARROWER',
    'ВАЛЕНОК СДВИНУЛИ': 'THEY MOVED A BOOT',
    'ТАП ПО ВАЛЕНКУ: ВЕРНИ ВОРОТА': 'TAP THE BOOT: FIX THE GOAL',
    'ОБМАНУЛИ': 'FOOLED YOU',
    'МАМА НЕ ЗВАЛА': 'MOM DID NOT CALL',
    'СНЕЖНЫЙ КОМ': 'SNOW LUMP',
    'ШАЙБА В СНЕГУ: ЛОВИ': 'THE PUCK IS ALL SNOW: GRAB IT',
    'Эй, полегче!': 'Hey, easy!',
    'Э, без грубостей!': 'Hey, no rough stuff!',
    'Ну погоди!': 'Just you wait!',
    'В спину не толкаем!': 'No shoving in the back!',
    'Куча-мала!': 'Pile-up!',
    'Гляди, ворона!': 'Look, a crow!',
    'Смотри, собака!': 'Look, the dog!',
    'Валенок на место!': 'Boot back in place!',
    'Ворота верни!': 'Fix the goal!',
    'Тсс!': 'Shh!',
    'Тебя мама зовёт!': 'Your mom is calling!',
    'ТАПАЙ! ВСТАНЕШЬ ПЕРВЫМ': 'TAP! GET UP FIRST',
    'БРОСОК': 'SHOOT', 'ОТБОР': 'STEAL', 'ТАПАЙ!': 'TAP!', 'ДЕРЖИ КНОПКУ: ДОЛГИЙ ВЫДОХ': 'HOLD THE BUTTON: A LONG BREATH', 'КНОПКИ ПОД ПАЛЬЦАМИ': 'THUMB BUTTONS', 'ЖЕСТЫ ПО ЛЬДУ': 'ON-ICE GESTURES',
    'Под катком пульт: слева палец ведёт, справа кнопки «БРОСОК» и «ПАС». Пальцы не закрывают лёд.': 'A pad sits under the rink: your left thumb skates, SHOOT and PASS are on the right. Your thumbs never cover the ice.',
    'Как раньше: пальцы водят прямо по льду, тап это пас, держишь это бросок.': 'The old way: fingers go right on the ice, a tap is a pass, a hold is a shot.',
    'ПАЛЕЦ СЛЕВА ВНИЗУ: ВОДИ КУДА ЕХАТЬ': 'LEFT THUMB, DOWN LOW: DRAG TO SKATE', 'ПАЛЕЦ СПРАВА ВНИЗУ: ВОДИ КУДА ЕХАТЬ': 'RIGHT THUMB, DOWN LOW: DRAG TO SKATE', 'ДЕРЖИ «БРОСОК»: ВЫДОХ. ОТПУСТИ: БРОСОК': 'HOLD SHOOT: BREATHE OUT. LET GO: SHOT',
    '«ПАС»: ШАЙБА ЛЕТИТ ТОМУ, КТО В КОЛЬЦЕ': 'PASS: THE PUCK GOES TO THE RINGED KID', 'ПОДЪЕДЬ К СОПЕРНИКУ И ЖМИ «ОТБОР»': 'SKATE UP TO HIM AND HIT STEAL', 'БЫСТРЫЙ МАЗОК ОТ КНОПКИ В СОПЕРНИКА': 'FLICK FROM THE BUTTON AT HIM',
    'Палец справа внизу ведёт того, над кем жёлтый маркер: у кого шайба, а в защите того, кто ближе к шайбе.': 'Your right thumb, down low, moves whoever has the yellow marker: the puck carrier, or on defense whoever is closest to the puck.',
    'Палец слева внизу ведёт того, над кем жёлтый маркер: у кого шайба, а в защите того, кто ближе к шайбе.': 'Your left thumb, down low, moves whoever has the yellow marker: the puck carrier, or on defense whoever is closest to the puck.',
    'Палец справа внизу ведёт героя.': 'Your right thumb, down low, moves the hero.', 'Палец слева внизу ведёт героя.': 'Your left thumb, down low, moves the hero.',
    'Красная кнопка «БРОСОК»: держи, идёт выдох, линия броска сужается. Веди палец вбок: прицел. Отпусти: бросок.': 'The red SHOOT button: hold it to breathe out, and the shot line narrows. Slide sideways to aim. Let go to shoot.',
    'Жёлтая кнопка «ПАС»: шайба летит тому, под кем кольцо. Партнёр открыт у ворот (над ним зелёная стрелка): он сам ударит с лёта. Иначе дальше ты ведёшь того, кто принял.': 'The yellow PASS button: the puck goes to the teammate with the ring. If he is open by the net (green arrow), he one-times it himself. Otherwise you now move whoever caught it.',
    'Жёлтая кнопка «ПАС»: шайба летит тому, под кем кольцо. Партнёр открыт у ворот (над ним зелёная стрелка): он сам ударит с лёта. Шайба у партнёра: «ДАЙ ПАС», и он сразу отдаст тебе.': 'The yellow PASS button: the puck goes to the teammate with the ring. If he is open by the net (green arrow), he one-times it himself. When a teammate has the puck, hit TO ME! and he passes right back.',
    'Без шайбы кнопки другие: «ОТБОР» и «СМЕНА». Быстрый мазок от кнопки в сторону соперника: рывок.': 'Without the puck the buttons change to STEAL and SWITCH. A quick flick from the button toward an opponent is a dash.',
    'Без шайбы красная кнопка это «ОТБОР». Быстрый мазок от кнопки в сторону соперника: рывок.': 'Without the puck the red button is STEAL. A quick flick from the button toward an opponent is a dash.',
    'Отбор: подъедь к сопернику с шайбой и жми «ОТБОР», это тычок клюшкой. Достал до открытой шайбы: она твоя. Над соперником щит или он к тебе спиной: шайба прикрыта, ткнёшь мимо и секунду простоишь. Перехват: встань на линию паса, и шайба твоя.': 'Stealing: skate up to the puck carrier and hit STEAL, that is a poke check. Reach an open puck and it is yours. If he has a shield up or his back to you, the puck is covered: you miss and stand still for a second. Interception: get into the passing lane and the puck is yours.',
    'Пропустил: голова кипит. Броски кривые, пасы улетают. Держи «БРОСОК» 2 секунды: долгий выдох её остудит. С берега будут кричать: не слушай.': 'You got scored on: your head is boiling. Shots go crooked, passes fly wide. Hold SHOOT for 2 seconds: a long breath out cools it down. The kids on the bank will yell. Do not listen.',
    'МАЗОК: ВЕРТУШКА!': 'SWIPE: SPIN MOVE!',
    'МАЗОК: СБЕЙ ЩИТ': 'SWIPE: KNOCK THE SHIELD',
    'РЫВОК': 'DASH',
    'БЫСТРЫЙ МАЗОК ПАЛЬЦЕМ В СОПЕРНИКА': 'QUICK SWIPE TOWARD THE RIVAL',
    'ВЕРТУШКА': 'SPIN MOVE',
    'НАД НИМ «!»: МАЗНИ, ОН ПРОЕДЕТ МИМО': '"!" ABOVE THEM: SWIPE, THEY SLIDE PAST'
  };
  var R3CSS = '.r3{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;background:#181425;color:#fff;font:19px/1.12 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;-webkit-user-select:none;user-select:none}' +
    '.r3 *{box-sizing:border-box}.r3-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:8px}.r3-foot{flex:none;padding:8px 14px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:7px;border-top:3px solid #3a4466;background:#262b44}' +
    '.r3-tag{align-self:flex-start;background:#fee761;color:#181425;font:8px "Press Start 2P",monospace;padding:5px 7px;margin-right:96px}.r3 h1{font:14px/1.35 "Press Start 2P",monospace;margin:0;color:#fee761}.r3 h2{font:9px/1.3 "Press Start 2P",monospace;margin:0 0 5px;color:#c0cbdc}.r3 p{margin:0;color:#c0cbdc}' +
    '.r3-panel{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:9px 12px}.r3-panel--gold{box-shadow:inset 0 0 0 2px #feae34}.r3-panel--hot{box-shadow:inset 0 0 0 2px #e43b44}.r3-note{color:#8b9bb4!important;font-size:17px}.r3-lead{font-size:20px;color:#fff!important}' +
    '.r3-btn{min-height:54px;border:0;background:#fee761;color:#181425;font:11px/1.3 "Press Start 2P",monospace;box-shadow:inset 0 -5px 0 #feae34;cursor:pointer;padding:6px 8px}.r3-opt{min-height:42px;border:0;background:#181425;color:#fff;box-shadow:inset 0 0 0 2px #5a6988;font:18px "Handjet","Arial Narrow",sans-serif;letter-spacing:.04em;cursor:pointer}' +
    '.r3-two{display:flex;gap:7px}.r3-two div{flex:1 1 0;background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:8px 6px;text-align:center;color:#c0cbdc;font-size:17px;line-height:1}.r3-two b{display:block;font:16px "Press Start 2P",monospace;font-weight:400;color:#fee761;margin-bottom:6px}' +
    '.r3-lad{display:flex;flex-direction:column;gap:4px}.r3-riv{display:flex;align-items:center;gap:8px;padding:6px 9px;background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;color:#8b9bb4}.r3-riv i{flex:none;width:18px;font:9px "Press Start 2P",monospace;font-style:normal}.r3-riv span{flex:1 1 auto;line-height:1}.r3-riv em{flex:none;font:7px "Press Start 2P",monospace;font-style:normal}' +
    '.r3-riv.on{box-shadow:inset 0 0 0 2px #fee761;color:#fff}.r3-riv.on em{color:#fee761}.r3-riv.ok{color:#63c74d}.r3 ol{margin:0;padding-left:22px;color:#c0cbdc}.r3 li{margin:0 0 3px;line-height:1.05}' +
    '.r3-final{font:40px "Press Start 2P",monospace;text-align:center;color:#fff;padding:8px 0 2px}.r3-final small{display:block;font:8px/1.5 "Press Start 2P",monospace;color:#8b9bb4;margin-top:10px}' +
    '.r3-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;text-align:center}.r3-grid div{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:8px 4px}.r3-grid b{display:block;font:14px "Press Start 2P",monospace;font-weight:400;color:#fee761;margin-bottom:6px}.r3-grid span{font-size:16px;color:#c0cbdc;line-height:1}' +
    '.r3-rink{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#080b22}.r3-rink canvas{display:block;touch-action:none;background:#4b5270}' +
    '.r3-bar{flex:none;display:flex;gap:6px;height:calc(61px + env(safe-area-inset-bottom,0px));padding:5px 6px calc(5px + env(safe-area-inset-bottom,0px));border-top:3px solid #3a4466;background:#262b44}.r3-bar.lefty{flex-direction:row-reverse}' +
    '.r3-exit{flex:1 1 0;min-width:0;border:0;background:#181425;box-shadow:inset 0 0 0 2px #3a4466;color:#c0cbdc;font:17px "Handjet","Arial Narrow",sans-serif;letter-spacing:.05em;cursor:pointer}' +
    '.r3-act{flex:1.7 1 0;min-width:0;border:0;background:#fee761;color:#181425;box-shadow:inset 0 -5px 0 #feae34;font:12px "Press Start 2P",monospace;cursor:pointer;touch-action:none}.r3-act.off{background:#181425;color:#5a6988;box-shadow:inset 0 0 0 2px #3a4466}.r3-act.none{visibility:hidden}.r3-act.hot{background:#fff}.r3-act.blink{box-shadow:inset 0 -5px 0 #feae34,0 0 0 3px #fff}' +
    '.r3-deck{position:relative;display:block;flex:1 1 auto;height:auto;min-height:calc(104px + env(safe-area-inset-bottom,0px));padding:0;touch-action:none;overflow:hidden}' +
    '.r3-pad{position:absolute;left:0;top:0;bottom:0;width:38%;touch-action:none}.r3-zone{position:absolute;right:0;top:0;bottom:0;left:calc(38% + 50px);touch-action:none}.r3-deck.lefty .r3-pad{left:auto;right:0}.r3-deck.lefty .r3-zone{right:calc(38% + 50px);left:0}' +
    '.r3-pad i{position:absolute;left:50%;top:calc(50% - env(safe-area-inset-bottom,0px)/2);width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;box-shadow:inset 0 0 0 3px #3a4466;pointer-events:none}.r3-pad b{position:absolute;left:50%;top:calc(50% - env(safe-area-inset-bottom,0px)/2);width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#5a6988;pointer-events:none}' +
    '.r3-pad.on i{box-shadow:inset 0 0 0 3px #0099db}.r3-pad.on b{background:#0099db}.r3-pad.blink i{box-shadow:inset 0 0 0 3px #fee761}.r3-pad.blink b{background:#fee761}' +
    '.r3-deck .r3-exit{position:absolute;left:38%;top:8px;width:46px;height:34px;flex:none;font-size:13px;letter-spacing:0;padding:0;z-index:2}.r3-deck.lefty .r3-exit{left:auto;right:38%}' +
    '.r3-deck .r3-act,.r3-main{position:absolute;border-radius:50%;padding:0;border:0;cursor:pointer;touch-action:none;font:8px/1.2 "Press Start 2P",monospace}' +
    '.r3-main{right:8px;bottom:calc(10px + env(safe-area-inset-bottom,0px));width:84px;height:84px;background:#e43b44;color:#fff;box-shadow:inset 0 -6px 0 #a22633,inset 0 0 0 3px #181425;font-size:9px}.r3-main.off{background:#181425;color:#5a6988;box-shadow:inset 0 0 0 3px #3a4466}.r3-main.hot{background:#fff;color:#181425}.r3-main.blink{box-shadow:inset 0 -6px 0 #a22633,inset 0 0 0 3px #181425,0 0 0 3px #fff}.r3-main.blue:not(.off){background:#0099db;box-shadow:inset 0 -6px 0 #124e89,inset 0 0 0 3px #181425}' +
    '.r3-deck .r3-act{right:98px;bottom:calc(10px + env(safe-area-inset-bottom,0px));width:66px;height:66px;flex:none;box-shadow:inset 0 -5px 0 #feae34,inset 0 0 0 3px #181425}.r3-deck .r3-act.off{box-shadow:inset 0 0 0 3px #3a4466}' +
    '.r3-deck.lefty .r3-main{right:auto;left:8px}.r3-deck.lefty .r3-act{right:auto;left:98px}' +
    '.r3-deck.tall .r3-main{width:96px;height:96px;right:12px;bottom:calc(50% - 60px)}.r3-deck.tall .r3-act{width:74px;height:74px;right:104px;bottom:calc(50% + 4px)}.r3-deck.tall.lefty .r3-main{right:auto;left:12px}.r3-deck.tall.lefty .r3-act{right:auto;left:104px}' +
    '.r3-ask{position:absolute;z-index:5;left:0;right:0;bottom:0;padding:12px 14px calc(12px + env(safe-area-inset-bottom,0px));background:#262b44;border-top:3px solid #fee761;display:flex;flex-direction:column;gap:7px}' +
    '.r3-kids{display:flex;flex-direction:column;gap:4px}.r3-kid{display:flex;align-items:center;gap:9px;min-height:52px;padding:4px 9px 4px 5px;border:0;background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;color:#c0cbdc;text-align:left;font:17px/1.05 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;cursor:pointer}' +
    '.r3-kid canvas{flex:none;width:28px;height:44px}.r3-kid span{flex:1 1 auto;min-width:0}.r3-kid b{display:block;font:8px "Press Start 2P",monospace;font-weight:400;color:#fff;margin-bottom:4px}.r3-kid em{flex:none;font:7px "Press Start 2P",monospace;font-style:normal;color:#fee761}.r3-kid.on{background:#3a4466;box-shadow:inset 0 0 0 2px #fee761}' +
    '.r3-mode{display:flex;gap:6px;margin-bottom:6px}.r3-mode button{flex:1 1 0;min-height:42px;border:0;background:#181425;color:#c0cbdc;box-shadow:inset 0 0 0 2px #5a6988;font:7px/1.4 "Press Start 2P",monospace;cursor:pointer;padding:4px}.r3-mode button.on{background:#fee761;color:#181425;box-shadow:inset 0 -4px 0 #feae34}' +
    '.r3-stk{display:flex;gap:12px;align-items:center}.r3-stk canvas{flex:none;width:60px;height:60px;transform:rotate(-4deg)}.r3-ask h2{color:#fee761;margin:0}';

  function run3na3(opts) {
    var mount = opts.mount, en = opts.lang === 'en', Q = null, raf = 0, cv = null, dead = false, view = '', AC = null, last = 0, bot = opts.bot || '', botS = {}, V = null, lefty = !!opts.lefty, KEYS = {}, paused = false, askDown = false, mus = 0, beat = 0, autoT = 4;
    var S = opts.state || {}; S.streak = S.streak || 0; S.best = S.best || 0; S.n = S.n || 0; S.pts = S.pts || 0; S.won = S.won || {};
    S.mode = S.mode === 'A' || S.mode === 'B' ? S.mode : opts.mode === 'B' ? 'B' : 'A'; if (opts.ui === 'old' || opts.ui === 'deck') S.ui = opts.ui; if (S.ui !== 'old') S.ui = 'deck'; S.pair = r3Pair(S.pair); if (!S.tips || typeof S.tips !== 'object') S.tips = {};
    // обучение: подсказки по шагам. Бот в них не нуждается (opts.tut === true включает и для бота, false выключает совсем). Тряска: opts.shake (true/false или функция)
    var tutOn = opts.tut === true || (opts.tut !== false && !bot);
    function shakeOn() { return typeof opts.shake === 'function' ? !!opts.shake() : opts.shake !== false; }
    if (S.saved && !r3Wake(S.saved)) delete S.saved;
    function save() { if (opts.save) opts.save(); }
    function tr(t) { var r = opts.tr ? opts.tr(t) : t; return en && r === t && R3EN[t] != null ? R3EN[t] : r; }
    if (typeof document !== 'undefined' && !document.getElementById('r3css')) { var st = document.createElement('style'); st.id = 'r3css'; st.textContent = R3CSS; document.head.appendChild(st); }
    function img(v, name) { if (v) return v; var im = new Image(); im.src = (opts.art || '../assets/') + name; return im; }
    function sndOn() { return typeof opts.sound === 'function' ? !!opts.sound() : opts.sound !== false; }
    function ac() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
    function beep(notes, vol) { if (!sndOn()) return; try { var A = ac(), t = A.currentTime; notes.forEach(function (n) { var o = A.createOscillator(), g = A.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0], t); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], t + n[1]); g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[1]); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1]; }); } catch (e) {} }
    function noise(sec, freq, vol) { if (!sndOn()) return; try { var A = ac(), n = Math.floor(A.sampleRate * sec), buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(A.destination); s.start(); } catch (e) {} }
    var X = opts.sfx || {}, SFX = {
      shot: X.shot || function () { beep([[520, 0.07, 'square', 140]], 0.05); noise(0.1, 2200, 0.05); },
      one: X.one || function () { beep([[760, 0.05, 'square', 180], [1175, 0.06, 'square']], 0.06); noise(0.14, 2600, 0.08); },
      pass: X.pass || function () { beep([[660, 0.05, 'triangle', 440]], 0.05); },
      wall: X.wall || function () { noise(0.09, 900, 0.14); beep([[300, 0.05, 'triangle', 180]], 0.05); },
      wallok: X.wallok || function () { beep([[880, 0.05, 'triangle'], [1320, 0.08, 'triangle']], 0.05); },
      goal: X.goal || function () { beep([[523, 0.08, 'square'], [659, 0.08, 'square'], [784, 0.08, 'square'], [1047, 0.22, 'square']], 0.06); noise(0.9, 1400, 0.07); noise(0.5, 700, 0.05); },
      rival: X.rival || function () { beep([[330, 0.12, 'sawtooth'], [247, 0.14, 'sawtooth'], [196, 0.24, 'sawtooth']], 0.05); },
      post: X.post || function () { beep([[240, 0.08, 'triangle', 120]], 0.07); noise(0.1, 600, 0.12); beep([[1865, 0.32, 'sine', 1760]], 0.05); beep([[2794, 0.16, 'sine']], 0.025); },
      ctl: X.ctl || function () { beep([[990, 0.035, 'triangle']], 0.03); },
      swap: X.swap || function () { beep([[660, 0.04, 'square'], [990, 0.07, 'square']], 0.045); },
      recv: X.recv || function () { beep([[520, 0.03, 'triangle', 660]], 0.04); noise(0.03, 1800, 0.04); },
      bump: X.bump || function () { noise(0.08, 300, 0.12); },
      tip: X.tip || function () { beep([[1047, 0.06, 'sine'], [1319, 0.1, 'sine']], 0.05); },
      block: X.block || function () { noise(0.1, 500, 0.16); },
      steal: X.steal || function () { beep([[880, 0.04, 'square'], [1175, 0.07, 'square']], 0.05); },
      lost: X.lost || function () { beep([[220, 0.12, 'sawtooth', 110]], 0.05); },
      full: X.full || function () { beep([[784, 0.07, 'sine'], [1175, 0.14, 'sine']], 0.06); },
      calm: X.calm || function () { beep([[523, 0.1, 'sine'], [784, 0.1, 'sine'], [1047, 0.22, 'sine']], 0.06); },
      lamp: X.lamp || function () { beep([[1568, 0.05, 'triangle'], [0.01, 0.05, 'sine'], [1568, 0.05, 'triangle']], 0.05); },
      final: X.final || function () { beep([[1568, 0.06, 'triangle'], [0.01, 0.06, 'sine'], [1568, 0.06, 'triangle'], [0.01, 0.06, 'sine'], [1976, 0.12, 'triangle']], 0.05); },
      decider: X.decider || function () { beep([[392, 0.1, 'square'], [392, 0.1, 'square'], [784, 0.25, 'square']], 0.05); },
      dog: X.dog || function () { beep([[420, 0.07, 'square', 300], [0.01, 0.06, 'sine'], [460, 0.08, 'square', 320]], 0.06); },
      dogtake: X.dogtake || function () { beep([[500, 0.06, 'square', 340]], 0.06); },
      dash: X.dash || function () { noise(0.07, 1400, 0.07); },
      rough: X.rough || function () { noise(0.1, 260, 0.16); beep([[150, 0.07, 'triangle', 90]], 0.06); },
      spin: X.spin || function () { beep([[520, 0.04, 'triangle', 880], [880, 0.05, 'triangle', 1320]], 0.045); },
      belly: X.belly || function () { noise(0.3, 900, 0.07); },
      wind: X.wind || function () { beep([[1320, 0.04, 'square']], 0.03); },
      pile: X.pile || function () { noise(0.35, 300, 0.16); beep([[196, 0.06, 'square'], [147, 0.06, 'square'], [220, 0.08, 'square']], 0.04); },
      pileEnd: X.pileEnd || function () { noise(0.12, 700, 0.1); },
      snowface: X.snowface || function () { noise(0.16, 2400, 0.08); },
      snowhit: X.snowhit || function () { noise(0.07, 500, 0.14); },
      throw: X.throw || function () { beep([[700, 0.09, 'sine', 1100]], 0.035); },
      warn: X.warn || function () { beep([[494, 0.09, 'triangle'], [392, 0.14, 'triangle']], 0.055); },
      foul: X.foul || function () { beep([[392, 0.1, 'square'], [311, 0.1, 'square'], [233, 0.2, 'square']], 0.05); },
      cry: X.cry || function () { beep([[880, 0.05, 'triangle'], [1047, 0.07, 'triangle']], 0.04); },
      trick: X.trick || function () { beep([[311, 0.08, 'sawtooth'], [233, 0.14, 'sawtooth']], 0.05); },
      mom: X.mom || function () { beep([[988, 0.14, 'triangle'], [784, 0.22, 'triangle']], 0.06); },
      slip: X.slip || function () { beep([[1200, 0.25, 'sine', 500]], 0.04); },
      drift: X.drift || function () { noise(0.5, 400, 0.1); },
      lie: X.lie || function () { beep([[700, 0.05, 'triangle'], [700, 0.05, 'triangle']], 0.03); },
      win: X.win || function () { beep([[523, 0.09, 'square'], [659, 0.09, 'square'], [784, 0.09, 'square'], [1047, 0.12, 'square'], [784, 0.08, 'square'], [1047, 0.3, 'square']], 0.06); },
      lose: X.lose || function () { beep([[392, 0.12, 'triangle'], [330, 0.12, 'triangle'], [262, 0.3, 'triangle']], 0.06); } };
    function buzz(ms) { if (opts.buzz) opts.buzz(ms); else if (sndOn()) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
    function ev(k, o) {
      // смена игрока сама собой: звук только в защите. Когда шайба пришла к нашему, уже звучит приём или отбор
      if (SFX[k] && !(k === 'ctl' && Q && Q.puck.own === Q.ctl)) SFX[k]();
      if (k === 'goal' || k === 'rival') buzz(60); else if (k === 'full' || k === 'steal' || k === 'calm' || k === 'wallok' || k === 'swap') buzz(15); else if (k === 'lost' || k === 'post' || k === 'trick' || k === 'dogtake' || k === 'rough' || k === 'pile' || k === 'foul') buzz(25);
      if (Q && V && V.fx) r3FxEv(V.fx, Q, k, o);
    }
    // музыка матча: простой бас. В финале, при «гол решает» и в игре до гола темп в 1,6 раза быстрее и добавляется верхняя нота
    var BASS = [110, 0, 165, 0, 147, 0, 165, 196];
    function music(q, dt) {
      if (opts.music === false || q.ph === 'end' || q.ph === 'done') return; var k = r3Tempo(q); if ((mus -= dt * k) > 0) return; mus += 0.42; if (mus < 0) mus = 0.42; beat++;
      var f = BASS[beat % 8]; if (f) beep([[f, 0.11, 'triangle']], 0.035); if (k > 1 && beat % 2 === 0) beep([[880, 0.03, 'square']], 0.012);
    }
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function T(t) { return esc(tr(t)); }
    function rivName(lv) { var n = tr(r3TierOf(lv).name), sh = r3Shift(lv); return sh > 1 ? n + '. ' + tr('СМЕНА ') + sh : n; }
    // погода дня: из параметра или из общего ключа двора ce_weather_today (только на сегодня)
    function weather() {
      if (opts.weather) return opts.weather;
      try { var w = JSON.parse(localStorage.getItem('ce_weather_today') || 'null'), d = new Date(), day = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); if (w && w.date === day && /^(blizzard|thaw|frost|clear|snow)$/.test(w.kind)) return w.kind; } catch (e) {}
      return '';
    }
    /* наклейка за ступень, пройденную впервые. Общий ключ шкафчика ce_stickers: массив id. Модуль только дописывает свой id, чужие не трогает.
       Если под ключом лежит не массив, модуль его не трогает и помнит наклейку у себя (state.won) */
    function award(tier) {
      var s = R3STK[tier], a = null, had = !!S.won[tier], raw; if (!s) return '';
      try { raw = localStorage.getItem('ce_stickers'); a = raw == null ? [] : JSON.parse(raw); if (!Array.isArray(a)) a = null; } catch (e) { a = null; }
      if (a && a.indexOf(s.id) >= 0) had = true;
      S.won[tier] = 1; if (had) return '';
      if (a) { a.push(s.id); try { localStorage.setItem('ce_stickers', JSON.stringify(a)); } catch (e) {} }
      if (opts.onSticker) opts.onSticker(s.id, a ? a.slice() : [s.id]); return s.id;
    }
    function scr(v, html, foot) { view = v; cancelAnimationFrame(raf); Q = null; cv = null; paused = false; mount.innerHTML = '<div class="r3" data-view="' + v + '"><div class="r3-body">' + html + '</div><div class="r3-foot">' + foot + '</div></div>'; }
    function pics() {
      Array.prototype.forEach.call(mount.querySelectorAll('canvas[data-r3-pic]'), function (c) { var x = c.getContext('2d'), id = c.getAttribute('data-r3-pic'), o = {}, a, kd = R3KIDS[id]; x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false; for (a in kd) o[a] = kd[a]; o.x = 14; o.y = 41; o.ph = 0; o.stick = 0; r3Kid(r3Pen(x), o, 1, false); });
      Array.prototype.forEach.call(mount.querySelectorAll('canvas[data-r3-stk]'), function (c) { var x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false; r3Sticker(r3Pen(x), c.getAttribute('data-r3-stk')); });
    }
    function rulesHtml() { return '<section class="r3-panel r3-panel--gold" data-r3-rules="1"><h2>' + T('ПРАВИЛА ДВОРА') + '</h2><ol>' + R3RULES.map(function (r) { return '<li>' + T(r) + '</li>'; }).join('') + '</ol></section>' +
      '<section class="r3-panel" data-r3-moves="1"><h2>' + T('ДВОРОВЫЕ ПРИЁМЫ') + '</h2><ol>' + R3MOVES.map(function (r) { return '<li>' + T(r) + '</li>'; }).join('') + '</ol></section>'; }
    function howHtml() {
      var A = S.mode === 'A';
      if (S.ui === 'deck') return '<section class="r3-panel" data-r3-how="' + S.mode + '" data-r3-howui="deck"><h2>' + T('КАК ИГРАТЬ') + '</h2><p>' +
        T(A ? (lefty ? 'Палец справа внизу ведёт того, над кем жёлтый маркер: у кого шайба, а в защите того, кто ближе к шайбе.' : 'Палец слева внизу ведёт того, над кем жёлтый маркер: у кого шайба, а в защите того, кто ближе к шайбе.') : (lefty ? 'Палец справа внизу ведёт героя.' : 'Палец слева внизу ведёт героя.')) + ' ' +
        T('Красная кнопка «БРОСОК»: держи, идёт выдох, линия броска сужается. Веди палец вбок: прицел. Отпусти: бросок.') + ' ' +
        T(A ? 'Жёлтая кнопка «ПАС»: шайба летит тому, под кем кольцо. Партнёр открыт у ворот (над ним зелёная стрелка): он сам ударит с лёта. Иначе дальше ты ведёшь того, кто принял.' : 'Жёлтая кнопка «ПАС»: шайба летит тому, под кем кольцо. Партнёр открыт у ворот (над ним зелёная стрелка): он сам ударит с лёта. Шайба у партнёра: «ДАЙ ПАС», и он сразу отдаст тебе.') + ' ' +
        T(A ? 'Без шайбы кнопки другие: «ОТБОР» и «СМЕНА». Быстрый мазок от кнопки в сторону соперника: рывок.' : 'Без шайбы красная кнопка это «ОТБОР». Быстрый мазок от кнопки в сторону соперника: рывок.') + '</p></section>' +
        '<section class="r3-panel"><h2>' + T('КОМБИНАЦИИ') + '</h2><p>' + T('С лёта: принял пас и сразу бросил. Шайба летит точнее и сильнее.') + ' ' + T('После паса сторож соперника полсекунды стоит на месте: шайба летит в пустой угол. Один шайбу дольше двух секунд не вези: налетят и отберут.') + ' ' +
        T('Отбор: подъедь к сопернику с шайбой и жми «ОТБОР», это тычок клюшкой. Достал до открытой шайбы: она твоя. Над соперником щит или он к тебе спиной: шайба прикрыта, ткнёшь мимо и секунду простоишь. Перехват: встань на линию паса, и шайба твоя.') + ' ' + T('Гол героя стоит вдвое больше очков двора.') + '</p></section>' +
        '<section class="r3-panel r3-panel--hot"><p>' + T('Пропустил: голова кипит. Броски кривые, пасы улетают. Держи «БРОСОК» 2 секунды: долгий выдох её остудит. С берега будут кричать: не слушай.') + '</p></section>';
      return '<section class="r3-panel" data-r3-how="' + S.mode + '"><h2>' + T('КАК ИГРАТЬ') + '</h2><p>' +
        T(A ? (lefty ? 'Правый палец ведёт того, над кем жёлтый маркер: у кого шайба, а в защите того, кто ближе к шайбе.' : 'Левый палец ведёт того, над кем жёлтый маркер: у кого шайба, а в защите того, кто ближе к шайбе.') : (lefty ? 'Правый палец ведёт героя.' : 'Левый палец ведёт героя.')) + ' ' +
        T(lefty ? 'Левый палец: держи, идёт выдох, линия броска сужается. Веди вбок: прицел. Отпусти: бросок.' : 'Правый палец: держи, идёт выдох, линия броска сужается. Веди вбок: прицел. Отпусти: бросок.') + ' ' +
        T(A ? 'Быстрый тап: пас. Партнёр открыт у ворот (над ним зелёная стрелка): он сам ударит с лёта. Иначе дальше ты ведёшь того, кто принял.' : 'Быстрый тап: пас. Партнёр открыт у ворот (над ним зелёная стрелка): он сам ударит с лёта. Шайба у партнёра: тап, и он сразу отдаст тебе.') + (A ? ' ' + T('В защите: тап по партнёру или кнопка «СМЕНА», и ты ведёшь его.') : '') + '</p></section>' +
        '<section class="r3-panel"><h2>' + T('КОМБИНАЦИИ') + '</h2><p>' + T('С лёта: принял пас и сразу бросил. Шайба летит точнее и сильнее.') + ' ' + T('После паса сторож соперника полсекунды стоит на месте: шайба летит в пустой угол. Один шайбу дольше двух секунд не вези: налетят и отберут.') + ' ' +
        T('Отбор: тап рядом с соперником с шайбой, это тычок клюшкой. Достал до открытой шайбы: она твоя. Над соперником щит или он к тебе спиной: шайба прикрыта, ткнёшь мимо и секунду простоишь. Перехват: встань на линию паса, и шайба твоя.') + ' ' + T('Гол героя стоит вдвое больше очков двора.') + '</p></section>' +
        '<section class="r3-panel r3-panel--hot"><p>' + T('Пропустил: голова кипит. Броски кривые, пасы улетают. Держи палец 2 секунды: долгий выдох её остудит. С берега будут кричать: не слушай.') + '</p></section>';
    }
    function modeHtml() {
      return '<section class="r3-panel"><h2>' + T('УПРАВЛЕНИЕ') + '</h2><div class="r3-mode"><button type="button" class="' + (S.mode === 'A' ? 'on' : '') + '" data-r3="modeA">' + T('А: ВСЯ ТРОЙКА') + '</button><button type="button" class="' + (S.mode === 'B' ? 'on' : '') + '" data-r3="modeB">' + T('Б: ТОЛЬКО ГЕРОЙ') + '</button></div><p class="r3-note" data-r3-modenote="1">' +
        T(S.mode === 'A' ? 'Ведёшь того, у кого шайба. В защите: того, кто ближе к шайбе.' : 'Ведёшь только героя. Тап: партнёр сразу отдаёт пас.') + '</p>' +
        '<div class="r3-mode" data-r3-ui="' + S.ui + '" style="margin-top:8px"><button type="button" class="' + (S.ui === 'deck' ? 'on' : '') + '" data-r3="uiDeck">' + T('КНОПКИ ПОД ПАЛЬЦАМИ') + '</button><button type="button" class="' + (S.ui === 'old' ? 'on' : '') + '" data-r3="uiOld">' + T('ЖЕСТЫ ПО ЛЬДУ') + '</button></div><p class="r3-note">' +
        T(S.ui === 'deck' ? 'Под катком пульт: слева палец ведёт, справа кнопки «БРОСОК» и «ПАС». Пальцы не закрывают лёд.' : 'Как раньше: пальцы водят прямо по льду, тап это пас, держишь это бросок.') + '</p></section>';
    }
    // экран перед матчем: серия, кто выходит, выбор двух партнёров, режим управления, правила. Если есть матч на паузе: сначала он
    function pre(full) {
      var lv = S.streak, i, lad = '', tier = r3TierOf(lv), cur = Math.min(lv, R3TIER.length - 1), sv = S.saved, head;
      head = '<span class="r3-tag">' + T('КАТОК ЗА ГАРАЖАМИ') + '</span><h1>' + T('3 НА 3 ВО ДВОРЕ') + '</h1>' + (full ? '<p class="r3-lead">' + T('Ночь, фонарь, валенки вместо штанг. Победил: остаёшься на льду, а соперник выходит сильнее.') + '</p>' : '') +
        '<div class="r3-two"><div><b data-r3-streak="1">' + S.streak + '</b>' + T('ПОБЕД ПОДРЯД') + '</div><div><b data-r3-best="1">' + S.best + '</b>' + T('РЕКОРД СЕРИИ') + '</div></div>';
      if (sv) {
        var lf = Math.max(0, Math.ceil(sv.left));
        scr('pre', head + '<section class="r3-panel r3-panel--gold" data-r3-saved="1"><h2>' + T('МАТЧ НА ПАУЗЕ') + '</h2><div class="r3-final" style="font-size:30px">' + sv.sc[0] + ':' + sv.sc[1] + '<small>' + esc(rivName(sv.level)) + '</small></div><p style="text-align:center">' +
          (sv.gold ? T('ДО ГОЛА') : T('ФОНАРЬ') + ' ' + Math.floor(lf / 60) + ':' + ('0' + lf % 60).slice(-2)) + '. ' + T('С тобой: ') + sv.pair.map(function (id) { return T(R3KIDS[id].name); }).join(', ') + '.</p></section>' +
          '<p class="r3-note">' + T('Сдался: матч проигран, серия оборвётся.') + '</p>' + (full ? rulesHtml() + howHtml() : ''),
          '<button class="r3-btn" type="button" data-r3="resume">' + T('ДОИГРАТЬ МАТЧ') + '</button><div style="display:flex;gap:7px"><button class="r3-opt" style="flex:1" type="button" data-r3="giveup">' + T('СДАТЬСЯ') + '</button><button class="r3-opt" style="flex:1" type="button" data-r3="exit">' + T('ВЫЙТИ') + '</button></div>');
        return;
      }
      for (i = 0; i < R3TIER.length; i++) lad += '<div class="r3-riv' + (i === cur ? ' on' : i < cur ? ' ok' : '') + '" data-r3-riv="' + i + '"><i>' + (i + 1) + '</i><span>' + (i === cur ? esc(rivName(lv)) : T(R3TIER[i].name)) + '</span><em>' + (i === cur ? T('СЕЙЧАС') : i < cur ? T('ПОБИТЫ') : '') + '</em></div>';
      var kids = R3IDS.map(function (id) { var k = R3KIDS[id], on = S.pair.indexOf(id) >= 0; return '<button type="button" class="r3-kid' + (on ? ' on' : '') + '" data-r3="kid" data-r3-kid="' + id + '"><canvas data-r3-pic="' + id + '" width="56" height="88"></canvas><span><b>' + T(k.name) + '</b>' + T(k.what) + '</span><em>' + (on ? T('В ТРОЙКЕ') : '') + '</em></button>'; }).join('');
      scr('pre', head + '<h2 style="margin:4px 0 0">' + T('КТО ВЫХОДИТ') + '</h2><div class="r3-lad">' + lad + '</div><p class="r3-note">«' + T(tier.hi) + '»</p>' +
        '<h2 style="margin:4px 0 0">' + T('ВЫБЕРИ ДВОИХ В ТРОЙКУ') + '</h2><div class="r3-kids">' + kids + '</div><p class="r3-note" data-r3-restnote="1">' + T(tier.id === 'own' ? 'Трое остальных выйдут против тебя за свой двор.' : 'Трое остальных болеют за тебя на сугробе.') + '</p>' +
        modeHtml() + (full ? rulesHtml() + howHtml() : ''),
        '<button class="r3-btn" type="button" data-r3="go">' + T('НА ЛЁД') + '</button><div style="display:flex;gap:7px">' + (full ? '' : '<button class="r3-opt" style="flex:1" type="button" data-r3="rules">' + T('ПРАВИЛА ДВОРА') + '</button>') + '<button class="r3-opt" style="flex:1" type="button" data-r3="exit">' + T('ВЫЙТИ') + '</button></div>');
      pics();
    }
    function fit() { if (!cv) return; var box = cv.parentNode, root = box.parentNode, deck = root.querySelector('.r3-deck'), w = box.clientWidth, h = box.clientHeight, k;
      // круг 6: под катком пульт для больших пальцев (не ниже 104 точек). Каток занимает всё остальное, пульт растёт на высоких экранах
      if (deck) { var mh = parseFloat(getComputedStyle(deck).minHeight) || 104; w = root.clientWidth; h = root.clientHeight - mh; box.style.flex = 'none'; }
      k = Math.min(w / R3W, h / R3H); if (!(k > 0)) k = 1; cv.style.width = Math.floor(R3W * k) + 'px'; cv.style.height = Math.floor(R3H * k) + 'px';
      if (deck) { box.style.height = Math.floor(R3H * k) + 'px'; deck.classList.toggle('tall', root.clientHeight - Math.floor(R3H * k) >= 170); } }
    function rink(resume) {
      cancelAnimationFrame(raf); view = 'rink'; paused = false; Q = resume && S.saved ? r3Wake(S.saved, { ev: ev, rnd: opts.rnd }) : null;
      if (!Q) Q = r3New({ level: S.streak, pair: S.pair, mode: S.mode, ui: S.ui, ev: ev, rnd: opts.rnd, lamp: opts.lamp, to: opts.to, tip: !S.tip, weather: weather(), plan: opts.plan, events: opts.events });
      delete S.saved; last = performance.now(); botS = {}; KEYS = {}; mus = 0.5; beat = 0;
      if (!S.tip) S.tip = 1; save();
      if (!V) V = { tr: tr, back: r3Back(), light: r3LampLight(), hero: img(opts.hero, 'ch_hero_stand.png'), heroUp: img(opts.heroUp, 'ch_hero_up.png'), PL: null, lefty: lefty, art: opts.frames || null, art8: opts.art8 || null };
      V.PL = null; V.fx = r3FxNew(); V.btnT = null;
      Q.ui = S.ui; var dk = Q.ui === 'deck';
      mount.innerHTML = '<div class="r3" data-view="rink" data-mode="' + Q.mode + '" data-ui="' + Q.ui + '"><div class="r3-rink"><canvas width="640" height="1000"></canvas></div><div class="r3-bar' + (dk ? ' r3-deck' : '') + (lefty ? ' lefty' : '') + '">' +
        (dk ? '<div class="r3-pad" data-r3-pad="1"><i></i><b></b></div>' : '') + '<button class="r3-exit" type="button" data-r3="quit">' + T('ПАУЗА') + '</button>' +
        (dk ? '<div class="r3-zone" data-r3-zone="1"><button class="r3-act" type="button" data-r3-act=""></button><button class="r3-main" type="button" data-r3-main=""></button></div>' : '<button class="r3-act" type="button" data-r3-act=""></button>') + '</div></div>';
      cv = mount.querySelector('canvas'); fit(); var c = cv, rid = null; act = mount.querySelector('.r3-act'); mainB = mount.querySelector('.r3-main'); padB = mount.querySelector('.r3-pad'); actKey = null; mainKey = null; actBtn();
      // кнопка «ПАС / СМЕНА / ДАЙ ПАС»: срабатывает сразу по касанию
      act.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Q || paused) return; V.btnT = performance.now(); r3BtnDo(Q); actBtn(); });
      act.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * R3W, (e.clientY - r.top) / r.height * R3H]; }
      // левая половина льда: палец ведёт. Правая: выдох, прицел, бросок, быстрый тап, мазок вбок. Короткий тап левым прямо по игроку тоже считается
      c.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Q || paused) return; var p = pos(e), hit = r3Hit(Q, p[0], p[1]); try { c.setPointerCapture(e.pointerId); } catch (x) {}
        // крестик подсказки: палец на нём не ведёт игрока и не начинает выдох
        if (hit === 'skip') { r3TutSkip(Q, S.tips); save(); r3Say(Q, 'БЕЗ ПОДСКАЗОК', '#c0cbdc', 1.2); return; }
        if ((p[0] < R3W / 2) !== lefty) { if (!V.PL) V.PL = { id: e.pointerId, ox: p[0], oy: p[1], x: p[0], y: p[1], t0: performance.now(), mv: 0 }; }
        else if (rid == null) { rid = e.pointerId; r3Down(Q, p[0], p[1]); } });
      c.addEventListener('pointermove', function (e) { if (!Q) return; var p = pos(e); if (V.PL && V.PL.id === e.pointerId) { V.PL.mv += r3Hyp(p[0] - V.PL.x, p[1] - V.PL.y); V.PL.x = p[0]; V.PL.y = p[1]; } else if (rid === e.pointerId) r3Move(Q, p[0], p[1]); });
      function up(e, cancel) {
        if (V.PL && V.PL.id === e.pointerId) { var L = V.PL; V.PL = null; if (L.dom) padDraw(); else if (!cancel && Q && !paused && performance.now() - L.t0 < 220 && L.mv < 8) r3TapAt(Q, L.x, L.y); }
        else if (rid === e.pointerId) { rid = null; if (Q) r3Up(Q, cancel || paused); }
      }
      c.addEventListener('pointerup', function (e) { e.preventDefault(); up(e, false); }); c.addEventListener('pointercancel', function (e) { up(e, true); }); c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      // круг 6: пульт. Слева палец ведёт: кольцо появляется там, куда палец встал. Справа вся зона это главная кнопка: держи, отпусти, быстрый мазок
      if (padB) {
        padB.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Q || paused || V.PL) return; try { padB.setPointerCapture(e.pointerId); } catch (x) {} var p = pos(e), r = padB.getBoundingClientRect(), ir = padB.firstChild.getBoundingClientRect();
          V.PL = { id: e.pointerId, ox: p[0], oy: p[1], x: p[0], y: p[1], t0: performance.now(), mv: 0, dom: 1, o0: [p[0], p[1]], px0: [e.clientX - (ir.left + ir.width / 2) + (V.padO ? V.padO[0] : 0), e.clientY - (ir.top + ir.height / 2) + (V.padO ? V.padO[1] : 0)], kpx: c.getBoundingClientRect().width / R3W }; padB.classList.add('on'); padDraw(); });
        padB.addEventListener('pointermove', function (e) { if (!Q) return; var p = pos(e); if (V.PL && V.PL.id === e.pointerId) { V.PL.mv += r3Hyp(p[0] - V.PL.x, p[1] - V.PL.y); V.PL.x = p[0]; V.PL.y = p[1]; } });
        padB.addEventListener('pointerup', function (e) { e.preventDefault(); up(e, false); }); padB.addEventListener('pointercancel', function (e) { up(e, true); }); padB.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        var zone = mount.querySelector('.r3-zone');
        zone.addEventListener('pointerdown', function (e) { if (e.target === act) return; e.preventDefault(); if (!Q || paused || rid != null) return; try { zone.setPointerCapture(e.pointerId); } catch (x) {} var p = pos(e); rid = e.pointerId; r3Down(Q, p[0], p[1], 'A'); actBtn(); });
        zone.addEventListener('pointermove', function (e) { if (!Q) return; if (rid === e.pointerId) { var p = pos(e); r3Move(Q, p[0], p[1]); } });
        zone.addEventListener('pointerup', function (e) { if (e.target === act && rid !== e.pointerId) return; e.preventDefault(); up(e, false); }); zone.addEventListener('pointercancel', function (e) { up(e, true); }); zone.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      }
      raf = requestAnimationFrame(loop);
    }
    // кольцо и шарик под левым пальцем на пульте: едут за пальцем
    function padDraw() { if (!padB) return; var L = V.PL, r = padB.firstChild, k = r.nextSibling; if (!L || !L.dom) { if (V.padO) { V.padO = null; r.style.transform = k.style.transform = ''; padB.classList.remove('on'); } return; }
      var ox = L.px0[0] + (L.ox - L.o0[0]) * L.kpx, oy = L.px0[1] + (L.oy - L.o0[1]) * L.kpx, dx = L.x - L.ox, dy = L.y - L.oy, d = r3Hyp(dx, dy) || 1, m = Math.min(1, 34 / d) * L.kpx; V.padO = [ox, oy];
      r.style.transform = 'translate(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px)'; k.style.transform = 'translate(' + (ox + dx * m).toFixed(1) + 'px,' + (oy + dy * m).toFixed(1) + 'px)'; }
    // подпись и вид кнопки под катком: меняется вместе с игрой
    var act = null, actKey = null, mainB = null, mainKey = null, padB = null;
    function actBtn() {
      if (!act || !Q) return;
      if (mainB) { var mb = r3Main(Q), mon = r3MainOn(Q), held = Q.PR && Q.PR.k === 'A' ? 1 : 0, tk2 = Q.tut && Q.tut.k, mbl = tk2 === 'shoot' || tk2 === 'steal' || tk2 === 'dash' || tk2 === 'spin' ? Math.floor(Q.T * 5) % 2 : 0, mk2 = mb + '|' + (mon ? 1 : 0) + held + mbl;
        if (mk2 !== mainKey) { mainKey = mk2; mainB.textContent = tr(mb); mainB.setAttribute('data-r3-main', mb); mainB.className = 'r3-main' + (mb === 'ОТБОР' || mb === 'ДАЙ ПАС' ? ' blue' : '') + (mon ? '' : ' off') + (held ? ' hot' : '') + (mbl ? ' blink' : ''); }
        var pbl = tk2 === 'move' && Math.floor(Q.T * 5) % 2 ? 1 : 0; if (padB && pbl !== V.padBl) { V.padBl = pbl; padB.classList.toggle('blink', !!pbl); } padDraw(); } var b = r3Btn(Q), on = Q.ph === 'play' && (b !== 'СМЕНА' || r3CanSwap(Q)), tk = Q.tut && Q.tut.k, bl = (tk === 'swap' && b === 'СМЕНА') || (tk === 'call' && b === 'ДАЙ ПАС') || (tk === 'pass' && b === 'ПАС') ? Math.floor(Q.T * 5) % 2 : 0, hot = V.btnT != null && performance.now() - V.btnT < 160 ? 1 : 0, key = b + '|' + (on ? 1 : 0) + bl + hot;
      if (key === actKey) return; actKey = key; act.textContent = b ? tr(b) : ''; act.setAttribute('data-r3-act', b); act.className = 'r3-act' + (b ? '' : ' none') + (on ? '' : ' off') + (bl ? ' blink' : '') + (hot && on ? ' hot' : '');
    }
    function stick() {
      var q = Q, ix = 0, iy = 0, L = V.PL;
      if (L) { var dx = L.x - L.ox, dy = L.y - L.oy, d = r3Hyp(dx, dy); if (d > 34) { L.ox = L.x - dx / d * 34; L.oy = L.y - dy / d * 34; } ix = (L.x - L.ox) / 34; iy = (L.y - L.oy) / 34; }
      if (KEYS.l) ix -= 1; if (KEYS.r) ix += 1; if (KEYS.u) iy -= 1; if (KEYS.d) iy += 1; r3Stick(q, ix, iy);
    }
    function loop(now) {
      var q = Q; if (dead || !q || view !== 'rink' || !cv || !cv.isConnected) return; var dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (dt > 0 && !paused) {
        // отклик: короткая остановка кадра на сильном броске и голе. Обучение: подсказка в защите (отбирай, переключайся, проси пас) на секунду замедляет игру, чтобы её успели прочесть; подсказки с шайбой игру не тормозят
        var rdt = dt, F = V.fx, tk; F.on = shakeOn(); if (F.stop > 0) dt *= 0.15; if (q.tut && q.tut.slow > 0) { q.tut.slow -= rdt; dt *= 0.45; }
        if (bot) r3Bot(q, bot, botS); else stick(); r3Step(q, dt); r3Fx(q, F, rdt); if (tutOn) { tk = r3Tut(q, S.tips, dt); if (tk === 'show') SFX.tip(); else if (tk) save(); } music(q, dt); if ((autoT -= dt) <= 0 && q.ph === 'play') { autoT = 4; S.saved = r3Snap(q); save(); } } actBtn(); r3Paint(q, cv, V); if (q.ph === 'done') return finish(); raf = requestAnimationFrame(loop);
    }
    function finish(quit, quiet) {
      var q = Q; cancelAnimationFrame(raf); if (!q) return; Q = null; cv = null; paused = false;
      var win = !quit && q.win === true, how = quit ? 'quit' : q.how, lv = q.level, old = S.streak, oldBest = S.best, s = q.st, tier = r3TierOf(lv), oldPts = S.pts, stk = '';
      S.n++; if (win) { S.streak = old + 1; if (S.streak > S.best) S.best = S.streak; stk = award(tier.id); } else S.streak = 0; if (q.pts > S.pts) S.pts = q.pts; delete S.saved; save();
      var isRec = S.best > oldBest, res = { win: win, sc: q.sc.slice(), how: how, level: lv, rival: tier.id, streak: S.streak, best: S.best, isRec: isRec, sec: Math.round(q.T), shots: s.shots, goals: s.goals, mateGoals: s.mate, passes: s.passes, steals: s.steals, lost: s.lost, hotShots: s.hot, topShots: s.top,
        pts: q.pts, oneTimers: s.onet + s.mateOne, icepts: s.icept || 0, mode: q.mode, sticker: stk, events: q.log.slice() };
      if (quiet) { if (opts.onDone) opts.onDone(res); return; }
      var why = how === 'quit' ? 'Ты сдался. Это поражение.' : how === 'five' ? 'По пяти голам.' : how === 'gold' ? 'Ничья, играли до гола.' : win ? 'Фонарь мигнул: впереди был ты.' : 'Фонарь мигнул: впереди были они.';
      var tip = s.fires > s.calm ? T('Голова кипела после пропущенных. Держи палец 2 секунды: долгий выдох её остужает.') : s.hot >= 2 ? T('Голова кипела: бросков с горячей головы ') + s.hot + T('. Держи правый палец до полного выдоха.') : s.lost >= 5 ? T('Шайбу часто отбирали. Не вези её один дольше двух секунд: отдай пас быстрым тапом.') : s.onet + s.mateOne === 0 ? T('Попробуй пас открытому партнёру у ворот: он ударит с лёта сам.') : s.shots >= 4 && s.goals * 3 < s.shots ? T(s.top ? 'Сторож закрывает середину. Веди палец вбок и бей в угол.' : 'Бросай с выдохом: линия уже, шайба точнее.') : !s.icept ? T('Попробуй перехват: встань между соперниками, на линию их паса.') : T('Голова была холодной. Так и держи.');
      scr('end', '<span class="r3-tag">' + T('3 НА 3 ВО ДВОРЕ') + '</span><h1>' + T(win ? (isRec ? 'НОВЫЙ РЕКОРД СЕРИИ' : 'ПОБЕДА') : 'СЕРИЯ ОБОРВАЛАСЬ') + '</h1><div class="r3-final" data-r3-win="' + (win ? 1 : 0) + '">' + q.sc[0] + ':' + q.sc[1] + '<small>' + esc(rivName(lv)) + '</small></div>' +
        '<p class="r3-lead" style="text-align:center">' + T(why) + '</p><p class="r3-note" style="text-align:center">«' + T(win ? tier.win : tier.lose) + '»</p>' +
        (stk ? '<section class="r3-panel r3-panel--gold r3-stk" data-r3-sticker="' + stk + '"><canvas data-r3-stk="' + tier.id + '" width="60" height="60"></canvas><div><h2>' + T('НОВАЯ НАКЛЕЙКА') + '</h2><p><span style="color:#fff">' + T(R3STK[tier.id].name) + '</span>. ' + T('Ищи её на шкафчике во дворе.') + '</p></div></section>' : '') +
        '<div class="r3-two"><div><b>' + (win ? S.streak : old) + '</b>' + T(win ? 'ПОБЕД ПОДРЯД' : 'БЫЛО ПОБЕД ПОДРЯД') + '</div><div><b data-r3-pts="1">' + q.pts + '</b>' + T(q.pts > oldPts && q.pts > 0 ? 'ОЧКИ ДВОРА: РЕКОРД' : 'ОЧКИ ДВОРА') + '</div></div>' +
        '<div class="r3-grid"><div><b>' + s.heroG + '</b><span>' + T('голов героя') + '</span></div><div><b>' + s.kidG + '</b><span>' + T('голов ребят') + '</span></div><div><b>' + s.shots + '</b><span>' + T('бросков') + '</span></div><div><b>' + (s.onet + s.mateOne) + '</b><span>' + T('с лёта') + '</span></div><div><b>' + (s.icept || 0) + '</b><span>' + T('перехватов') + '</span></div><div><b>' + s.steals + '</b><span>' + T('отборов') + '</span></div></div>' +
        '<p class="r3-note">' + tip + '</p>',
        '<button class="r3-btn" type="button" data-r3="next">' + (win ? T('ДАЛЬШЕ: ') + esc(rivName(S.streak)) : T('ЕЩЁ РАЗ')) + '</button><button class="r3-opt" type="button" data-r3="exit">' + T('ВЫЙТИ') + '</button>');
      pics();
      if (opts.onDone) opts.onDone(res);
    }
    // пауза. Выход посреди матча матч не обрывает: он сохраняется, и его можно доиграть
    function pause() {
      if (!Q || paused || view !== 'rink') return; paused = true; if (Q.PR) r3Up(Q, true); if (V) V.PL = null; var el = document.createElement('div'); el.className = 'r3-ask'; el.setAttribute('data-r3-ask', '1');
      el.innerHTML = '<h2>' + T('ПАУЗА') + '</h2><p>' + T('Можно выйти: матч сохранится, доиграешь потом.') + '</p><button class="r3-btn" type="button" data-r3="stay">' + T('ИГРАТЬ ДАЛЬШЕ') + '</button><button class="r3-opt" type="button" data-r3="leave">' + T('ВЫЙТИ. МАТЧ СОХРАНИТСЯ') + '</button>'; mount.firstChild.appendChild(el);
      askDown = false; el.addEventListener('pointerdown', function () { askDown = true; });   // окно встаёт под палец, который держит прицел: его кнопки слушают только палец, который опустился уже на окно
    }
    // сохранить матч на паузу. Матч уже решён (идёт надпись «победа»): он просто засчитывается
    function keep() {
      if (!Q || view !== 'rink') return false; if (Q.ph === 'end' || Q.ph === 'done') { finish(false, true); return false; }
      S.saved = r3Snap(Q); save(); return true;
    }
    function hide() { if (document.hidden) { keep(); pause(); } }
    function exit() { stop(); if (opts.onExit) opts.onExit(); }
    function stop() { if (dead) return; keep(); dead = true; cancelAnimationFrame(raf); Q = null; mount.removeEventListener('click', click); window.removeEventListener('resize', fit); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('pagehide', keep); document.removeEventListener('visibilitychange', hide); mount.innerHTML = ''; }
    function click(e) {
      var el = e.target.closest ? e.target.closest('[data-r3]') : null; if (!el || dead) return; var k = el.getAttribute('data-r3');
      if ((k === 'stay' || k === 'leave') && e.detail > 0 && !askDown) return;   // отпущенный палец прицела не жмёт кнопку окна паузы (клавиши и нажатие без пальца идут как раньше)
      if (k === 'go' || k === 'next') { if (k === 'next' && view === 'end') pre(false); else rink(false); }
      else if (k === 'resume') rink(true);
      else if (k === 'giveup') { Q = r3Wake(S.saved, { ev: null }); delete S.saved; if (Q) finish(true); else { save(); pre(false); } }
      else if (k === 'rules') pre(true); else if (k === 'exit') exit();
      else if (k === 'kid') { var id = el.getAttribute('data-r3-kid'), at = S.pair.indexOf(id), sc = mount.querySelector('.r3-body').scrollTop; if (at < 0) { S.pair = [S.pair[1], id]; save(); pre(!!mount.querySelector('[data-r3-rules]')); mount.querySelector('.r3-body').scrollTop = sc; } }
      else if (k === 'uiDeck' || k === 'uiOld') { var sc3 = mount.querySelector('.r3-body').scrollTop; S.ui = k === 'uiDeck' ? 'deck' : 'old'; save(); pre(!!mount.querySelector('[data-r3-rules]')); mount.querySelector('.r3-body').scrollTop = sc3; }
      else if (k === 'modeA' || k === 'modeB') { var sc2 = mount.querySelector('.r3-body').scrollTop; S.mode = k === 'modeA' ? 'A' : 'B'; save(); pre(!!mount.querySelector('[data-r3-rules]')); mount.querySelector('.r3-body').scrollTop = sc2; }
      else if (k === 'quit') { if (Q && Q.ph === 'end') finish(); else pause(); }
      else if (k === 'stay') { var a = mount.querySelector('[data-r3-ask]'); if (a) a.parentNode.removeChild(a); paused = false; last = performance.now(); }
      else if (k === 'leave') exit();
    }
    // клавиатура для компьютера: стрелки или WASD ведут, пробел как правый палец, Q и E: стенка от левого и правого сугроба, F или Tab: кнопка «ПАС / СМЕНА»
    var KMAP = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd' };
    function kd(e) { if (view !== 'rink' || !Q || paused) return; if (KMAP[e.code]) { KEYS[KMAP[e.code]] = true; e.preventDefault(); } else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && !Q.PR) r3Down(Q, 300, 497); } else if ((e.code === 'KeyF' || e.code === 'Tab' || e.code === 'ShiftLeft') && !e.repeat) { e.preventDefault(); V.btnT = performance.now(); r3BtnDo(Q); } }
    function ku(e) { if (KMAP[e.code]) KEYS[KMAP[e.code]] = false; else if (e.code === 'Space' && Q && view === 'rink') r3Up(Q, paused); }
    mount.addEventListener('click', click); window.addEventListener('resize', fit); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('pagehide', keep); document.addEventListener('visibilitychange', hide);
    if (opts.rule || !S.tip) pre(true); else pre(false);
    return { stop: stop, state: function () { return Q; }, fx: function () { return V ? V.fx : null; }, ui: function () { return V ? { msgY: V.msgY, pad: V.padO || null } : null; }, view: function () { return view; }, finish: finish, go: rink, pause: pause, keep: keep, paused: function () { return paused; } };
  }
  var R3NA3 = { run: run3na3, sim: r3Sim, series: r3Series, match: r3Match, make: r3New, step: r3Step, bot: r3Bot, stick: r3Stick, down: r3Down, move: r3Move, up: r3Up, tapAt: r3TapAt, place: r3Place, cfg: r3Cfg, tierOf: r3TierOf, shift: r3Shift, rest: r3Rest, spread: r3Spread, take: r3Take,
    paint: r3Paint, pose: r3Pose, limbs: r3Limbs, fig: r3Fig, poses: R3POSES, fx: r3Fx, fxNew: r3FxNew, fxEv: r3FxEv, swap: r3Swap, canSwap: r3CanSwap, btn: r3Btn, btnDo: r3BtnDo, hit: r3Hit, tut: r3Tut, tutWant: r3TutWant, tutSkip: r3TutSkip, tips: R3TIPS, tipKeys: R3TIPKEYS, tipSec: R3TIPSEC, back: r3Back, light: r3LampLight, kidPic: r3Kid, pen: r3Pen, poke: r3Poke, covered: r3Covered, ready: r3Ready, doEv: r3Do, plan: r3Plan, snap: r3Snap, wake: r3Wake, wear: r3Wear, tempo: r3Tempo, pairOf: r3Pair, roles: r3Roles, ctlOf: r3Ctl,
    rng: r3Rng, en: R3EN, tiers: R3TIER, mate: R3MATE, kids: R3KIDS, ids: R3IDS, pairs: R3PAIRS, rules: R3RULES, moves: R3MOVES, rough: R3ROUGH, dash: r3Dash, dashOk: r3DashOk, passPick: r3PassPick, heroPass: r3HeroPass, main: r3Main, mainOn: r3MainOn, tipsD: R3TIPSD, tipKeysD: R3TIPKEYSD, lead: r3Lead, recvAim: r3RecvAim, catchR: R3CATCH, roughAI: r3RoughAI, rude: r3Rude, mouth: r3Mouth, ball: r3Ball, pileTry: r3PileTry, fix: r3Fix, tumble: r3Tumble, look: R3LOOK, fans: R3FANS, colors: R3COL, stickers: R3STK, stickerTo: function (c, id) { var x = c.getContext('2d'); x.setTransform(c.width / 30, 0, 0, c.width / 30, 0, 0); x.imageSmoothingEnabled = false; r3Sticker(r3Pen(x), id); }, points: R3PTS, ease: R3EASE,
    W: R3W, H: R3H, yt: R3YT, yb: R3YB, mid: R3MID, xl: R3XL, xr: R3XR, gh: R3GH, ghw: R3GHW, to: R3TO, lamp: R3LAMP, fin: R3FIN, hot: R3HOT, calm: R3CALM, one: R3ONE, pokeR: R3POKE, dashCd: R3DASHCD, swipe: R3SWIPE, near: R3NEAR, far: R3FAR, edge: R3EDGE, safe: R3SAFE };
  if (typeof window !== 'undefined') { window.__r3na3 = R3NA3; window.run3na3 = run3na3; }
  if (typeof module !== 'undefined' && module.exports) module.exports = R3NA3;
