  /* ---------- Матч дня (новый, без сервера), вызов другу и итог дня ----------
     День одинаковый у всех игроков (зерно от даты): слалом по пруду -> квиз Деда -> матч с заданием дня -> итог дня.
     Очки дня: слалом до 300, квиз до 300, матч до 400. Всего до 1000. В зачёт идёт одна попытка, дальше каждый этап можно играть для себя.
     Слалом и квиз это готовые модули slalom-next.js и quiz-next.js (их подключает patch-r15.py), здесь только встройка.
     Матч: соперник дня один на всех (команда сезона), в годовщины легендарных событий выдуманный соперник из календаря DNLEG.
     Сила героя в матче дня равная у всех: сезонные улучшения не действуют. Бонусы дают только этапы дня и серия дней.
     Слалом и квиз открыты с первого дня игры, матч подключается после четвёртого матча сезона: до этого день считается из 600.
     Вышел из матча дня через паузу: матч встаёт на паузу, доиграть можно до полуночи. Не доиграл: засчитан счёт на момент выхода.
     На сезон матч дня не влияет: состояние игрока запоминается перед стартом и возвращается после финала.
     Серия дней: один пропуск раз в неделю прощается («Дед дал выходной»). За 3, 7, 14 и 30 дней подряд наклейки в общий альбом (ce_stickers).
     Всё хранится в телефоне. Сервера нет: единственное место, куда он подключится, это DN_SERVER ниже.
     Старые сохранения не ломаются: S.daily, S.dayRow, S.dayLast остаются, старый код вызова из шести знаков читается как раньше. */
  // в матч дня идут обычные матчи первого пути: без тренировок, серий, одноразовых и финальных
  // список считается при обращении: к этому времени игра уже расставила матчи по порядку сезона
  function dPool() { return MATCHES.filter(function (m) { return m.id >= 4 && m.id <= 20 && !m.record && !m.series && !m.once && !m.onlySO && !m.pathEnd && !m.pool; }).map(function (m) { return m.id; }); }
  var DSNAP = null, DKEEP = ['daily', 'dayRow', 'dayLast', 'dayBest', 'wk', 'wkPrev', 'wkRow', 'wkSeen', 'ft', 'tips', 'chal', 'myDay', 'sound', 'music', 'ts', 'lang', 'dn', 'dnH', 'dnAll', 'dnBest', 'dnSkip', 'dnRest', 'dnSlRec', 'dnGhost', 'dnGhostOff', 'dnSt', 'dnVs'];
  var DMON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var DMONE = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dayKey(t) { var d = new Date(t || Date.now()); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function dayName(k) { return (k % 100) + ' ' + DMON[Math.floor(k / 100) % 100 - 1]; }
  function dayIdx(k) { var d = new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100); return Math.round(d.getTime() / 864e5); }
  // матч дня один на всех: по дате. Если он у игрока ещё не открыт, берётся ближайший открытый из того же списка
  function dayMatch(k) { var n = dayIdx(k || dayKey()), i, DPOOL = dPool(); for (i = 0; i < DPOOL.length; i++) { var id = DPOOL[(n + i) % DPOOL.length]; if (S.done[id] && id <= LIMIT) return id; } return 0; }
  function dCodeMake(id, you, riv, st) { var v = ((id * 16 + Math.min(15, you)) * 16 + Math.min(15, riv)) * 4 + st, ck = (Math.imul(v + 4513, 2654435761) >>> 0) % 4096, n = v * 4096 + ck, s = '', i; for (i = 0; i < 6; i++) { s = DABC[n % 32] + s; n = Math.floor(n / 32); } return s; }
  function dCodeRead(s) {
    s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (s.length !== 6) return null; var n = 0, i; for (i = 0; i < 6; i++) { var k = DABC.indexOf(s[i]); if (k < 0) return null; n = n * 32 + k; }
    var ck = n % 4096, v = Math.floor(n / 4096); if ((Math.imul(v + 4513, 2654435761) >>> 0) % 4096 !== ck) return null;
    var st = v % 4, riv = Math.floor(v / 4) % 16, you = Math.floor(v / 64) % 16, id = Math.floor(v / 1024); if (id < 1 || id > 60 || !MATCHES[id - 1] || MATCHES[id - 1].id !== id) return null; return { id: id, you: you, riv: riv, st: st, code: s };
  }
  // снимок состояния игрока лежит ещё и в телефоне: если игру закрыли посреди матча дня, при следующем входе сезон вернётся как был
  var DNSNAPKEY = 'ce-season-dnsnap', DNBOOT = false;
  function dSnapBack() { if (!DSNAP) return; var o = JSON.parse(DSNAP), keep = {}, k; DKEEP.forEach(function (q) { if (q in S) keep[q] = S[q]; }); for (k in S) delete S[k]; for (k in o) S[k] = o[k]; for (k in keep) S[k] = keep[k]; DSNAP = null; try { localStorage.removeItem(DNSNAPKEY); } catch (e) {} }
  function dnBoot() { if (DNBOOT || SIM) return; DNBOOT = true; try { var q = localStorage.getItem(DNSNAPKEY); if (q && !DSNAP && !G) { JSON.parse(q); DSNAP = q; dSnapBack(); save(); } } catch (e) { try { localStorage.removeItem(DNSNAPKEY); } catch (e2) {} } }

  /* ===== тексты на двух языках: первая строка русская, вторая английская адаптация ===== */
  function dnL(ru, en) { return S.lang === 'en' ? en : ru; }
  function dnDate(k) { var d = k % 100, m = Math.floor(k / 100) % 100 - 1; return dnL(d + ' ' + DMON[m], DMONE[m] + ' ' + d); }
  var DN_LINK = 'edgeseason.com'; // адрес игры в тексте итога. Открытие внешних ссылок и «Поделиться» идут через родительский замок
  var DN_MAX = { sl: 300, qz: 300, mt: 400 }, DN_SLFULL = 8000, DN_QZK = 8, DN_QZBONUS = 8, DN_ROWHEAD = 7, DN_STK = [3, 7, 14, 30];

  /* ===== ЕДИНСТВЕННОЕ МЕСТО ДЛЯ СЕРВЕРА =====
     Когда появится сервер, сюда встают два вызова: send отправляет результат дня, table приносит общую таблицу.
     Пока сервера нет: send ничего не шлёт, table отдаёт null, на экране надпись «Общая таблица скоро».
     Что уходит в send: { day, sl, qz, mt, total, code }. Имён нет: как в остальной игре, только амплуа и номер. */
  var DN_SERVER = {
    ready: false,
    send: function (res) { return false; },
    table: function (k) { return null; }
  };
  function dnTableHtml(k, fin) {
    var rows = DN_SERVER.ready ? DN_SERVER.table(k) : null, nt = '';
    // на тестовой площадке (игра открыта по общей ссылке) остаётся прежняя таблица счёта матча: её рисует net-next.js
    try { if (typeof netTabHtml === 'function') nt = netTabHtml(k, dayMatch(k)) || ''; } catch (e) {} if (nt) return nt; if (!fin) return '';
    if (rows && rows.length) return '<section class="panel"><span class="tag">' + dnL('ТАБЛИЦА ДНЯ', 'TODAY\'S BOARD') + '</span>' + rows.slice(0, 20).map(function (q, i) { return '<p class="note" style="display:flex;justify-content:space-between;gap:8px;margin:4px 0' + (q.me ? ';color:#fee761' : '') + '"><span>' + (i + 1) + '. ' + esc(q.n) + '</span><b>' + (+q.total || 0) + '</b></p>'; }).join('') + '</section>';
    return '<section class="panel" id="dnsoon"><span class="tag">' + dnL('ТАБЛИЦА ДНЯ', 'TODAY\'S BOARD') + '</span><p class="note">' + dnL('Общая таблица скоро. Пока сравнивай день с другом: отправь ему итог или код дня.', 'The world board is coming soon. For now compare your day with a friend: send your result or your day code.') + '</p></section>';
  }

  /* ===== задания дня. fn(r, x): r итог матча из движка, x то, что досчитано по ходу (отставал ли, кто забил первым, гол в третьем периоде) ===== */
  var DNTASK = {
    win: ['Выиграй матч', 'Win the game', function (r) { return r.you > r.riv; }],
    cool: ['Ни разу не дай голове закипеть', 'Never let your head boil over', function (r) { return r.hot === 0; }],
    narrow: ['Сделай 12 бросков с узкой линией', 'Take 12 shots with a narrow aim line', function (r) { return r.narrow >= 12; }],
    wall: ['Пропусти не больше 6 шайб', 'Allow 6 goals or fewer', function (r) { return r.rivGoals <= 6; }],
    win2: ['Выиграй с разницей 2 шайбы и больше', 'Win by 2 goals or more', function (r) { return r.you - r.riv >= 2; }],
    stars3: ['Закончи матч с 3 звёздами за голову', 'Finish with all 3 stars for a cool head', function (r, x) { return x.st >= 3; }],
    comeback: ['Отыграйся: выиграй матч, в котором проигрывал', 'Come back: win a game you were losing', function (r, x) { return r.you > r.riv && !!x.behind; }],
    first: ['Забей в этом матче первым', 'Score the first goal of the game', function (r, x) { return x.first === 1; }],
    one: ['Забей хотя бы одну и возьми 2 звезды за голову', 'Score at least once and keep 2 stars for a cool head', function (r, x) { return r.you >= 1 && x.st >= 2; }],
    late: ['Забей в третьем периоде', 'Score in the third period', function (r, x) { return !!x.late; }]
  };
  var DNWEEK = ['comeback', 'win', 'cool', 'narrow', 'wall', 'win2', 'stars3']; // с воскресенья по субботу, как в часах телефона

  /* ===== календарь легендарных дат (docs/serial/kalendar-legend.md). Ключ: месяц и день. Соперник выдуман по мотивам события,
     настоящих клубов, лиг и фамилий в названиях и подписях нет. Поля: имя RU, имя EN, строка RU, строка EN, задание, сила соперника, вид арены.
     Вид арены: dark (свет мигает и гаснет), snow (снег), fog (туман). Задание даты заменяет задание дня недели. ===== */
  var DNLEG = {
    '0101': ['СНЕЖНЫЙ ШАР', 'SNOW GLOBE', 'В 2008 году большой матч сыграли на стадионе под снегопадом.', 'In 2008 a big game was played in a football stadium in falling snow.', 'win', 1, 'snow'],
    '0102': ['БЕЗДОМНЫЕ', 'NO HOME ICE', 'В 1918 году у одной команды сгорела арена, и играть ей стало негде.', 'In 1918 a team lost its rink to a fire and had nowhere left to play.', 'first', 1, ''],
    '0103': ['НОЧНОЙ ЭКСПРЕСС', 'NIGHT EXPRESS', 'В 1929 году защитник почти сутки ехал на матч сквозь метель и вышел на лёд.', 'In 1929 a defenseman drove almost a full day through a blizzard and still played that night.', 'stars3', 1, 'snow'],
    '0104': ['ДРАКА В ТЕМНОТЕ', 'LIGHTS OUT', 'В 1987 году на молодёжном турнире погасили свет, чтобы остановить потасовку.', 'In 1987 the lights were shut off at a junior tournament to stop a brawl.', 'cool', 1.05, 'dark'],
    '0111': ['ЧЕМОДАНЫ', 'THE WALKOUT', 'В 1976 году команда ушла со льда посреди матча, а потом вернулась.', 'In 1976 a team walked off the ice mid-game, then came back.', 'cool', 1.05, ''],
    '0116': ['ЧЕТЫРНАДЦАТЬ', 'FOURTEEN', 'В 1905 году один нападающий забил 14 шайб в матче за главный кубок.', 'In 1905 one forward scored 14 goals in a single cup game.', 'wall', 1.08, ''],
    '0118': ['СЛЕПАЯ ЗОНА', 'BLIND SIDE', 'В 1958 году в сильнейшей лиге дебютировал игрок, который скрывал, что не видит одним глазом.', 'In 1958 a player made his big-league debut while hiding that he was blind in one eye.', 'narrow', 1, 'fog'],
    '0122': ['МЕТЕЛЬ 334', 'BLIZZARD 334', 'В 1987 году на матч сильнейшей лиги пришли всего 334 зрителя.', 'In 1987 only 334 fans made it to a big-league game.', 'win', 1, 'snow'],
    '0131': ['ШУТКА ЗАЛА', 'FAN VOTE', 'В 2016 году болельщики в шутку выбрали силовика на Матч звёзд.', 'In 2016 fans voted an enforcer into the All-Star Game as a joke.', 'win2', 1, ''],
    '0207': ['ДЕСЯТКА', 'PERFECT TEN', 'В 1976 году один игрок набрал десять очков за матч.', 'In 1976 one player put up ten points in a single game.', 'wall', 1.08, ''],
    '0212': ['СОРОК СЕМЬ', 'FORTY-SEVEN', 'В 1949 году матч закончился со счётом 47:0. Сегодня ты играешь за тех, кто не опустил голову.', 'In 1949 a game ended 47-0. Today you play for the side that kept its head up.', 'one', 1.2, ''],
    '0220': ['ФАВОРИТЫ', 'THE FAVORITES', 'В 2002 году фаворит пропустил шайбу после броска с центра площадки.', 'In 2002 a heavy favorite let in a shot from center ice.', 'win', 1.12, ''],
    '0222': ['ЗАПАСНОЙ', 'EMERGENCY BACKUP', 'В 2020 году в ворота встал водитель ледовой машины. И выиграл.', 'In 2020 a Zamboni driver went in goal. And won.', 'wall', 1, ''],
    '0227': ['ПОЧТОВАЯ МАРКА', 'THE STAMP', 'В 1994 году забили гол, который потом напечатали на почтовой марке.', 'In 1994 a goal was scored that later ended up on a postage stamp.', 'narrow', 1, ''],
    '0228': ['ВЫСОТА', 'HIGH ALTITUDE', 'В 1960 году соперник зашёл в чужую раздевалку и подсказал, как выиграть.', 'In 1960 a rival walked into the other locker room with advice on how to win.', 'cool', 1.05, ''],
    '0303': ['КАТОК 1875', 'RINK OF 1875', 'В 1875 году сыграли первый матч под крышей. Шайба была деревянной.', 'In 1875 the first indoor game was played. The puck was made of wood.', 'narrow', 1, ''],
    '0304': ['ВОСЕМЬДЕСЯТ ТРИ', 'EIGHTY-THREE', 'В 1941 году по одним воротам бросили 83 раза за матч.', 'In 1941 one goalie faced 83 shots in a single game.', 'wall', 1.1, ''],
    '0307': ['РОДОНАЧАЛЬНИКИ', 'THE FOUNDERS', 'В 1954 году новички турнира с первой попытки обыграли хозяев хоккея.', 'In 1954 a first-time team beat the founders of the game.', 'first', 1.05, ''],
    '0312': ['ВОСЬМОЙ ОВЕРТАЙМ', 'EIGHTH OVERTIME', 'В 2017 году матч шёл 217 минут.', 'In 2017 one game lasted 217 minutes.', 'late', 1, ''],
    '0322': ['ПОЛНОЧЬ', 'MIDNIGHT', 'В 2018 году закончился самый длинный матч своей лиги.', 'In 2018 the longest game in its league finally ended.', 'late', 1, ''],
    '0323': ['ДВАДЦАТЬ ОДНА', 'TWENTY-ONE', 'В 1952 году игрок забил три шайбы за 21 секунду.', 'In 1952 a player scored three goals in 21 seconds.', 'cool', 1.05, ''],
    '0324': ['НОЛЬ НОЛЬ', 'ZERO ZERO', 'В 1936 году матч шёл шесть овертаймов и закончился в 2:25 ночи.', 'In 1936 a game went six overtimes and ended at 2:25 a.m.', 'wall', 1, ''],
    '0407': ['ТРЕНЕРСКАЯ', 'COACH IN GOAL', 'В 1928 году тренер сам надел щитки и встал в ворота.', 'In 1928 a coach strapped on the pads and went in goal himself.', 'narrow', 1, ''],
    '0408': ['НЕЧЕГО ТЕРЯТЬ', 'NOTHING TO LOSE', 'В 1976 году аутсайдер обыграл чемпионов мира.', 'In 1976 an underdog beat the world champions.', 'win2', 1.08, ''],
    '0415': ['ВОСЕМЬ ЩУПАЛЕЦ', 'EIGHT ARMS', 'В 1952 году на лёд бросили осьминога.', 'In 1952 someone threw an octopus onto the ice.', 'win', 1, ''],
    '0418': ['СЕДЬМОЙ МАТЧ', 'GAME SEVEN', 'В 1987 году седьмой матч серии закончился в четвёртом овертайме.', 'In 1987 a Game Seven ended in the fourth overtime.', 'late', 1.05, ''],
    '0426': ['ЛЕТНИЙ ЛЁД', 'SUMMER ICE', 'В 1920 году хоккей впервые сыграли на главных играх планеты. Игры были летними.', 'In 1920 hockey debuted at the biggest Games in the world. They were the Summer Games.', 'first', 1, ''],
    '0518': ['ХОЗЯЕВА', 'HOME CROWD', 'В 2008 году финал перевернули со счёта 2:4 и выиграли в овертайме.', 'In 2008 a final was turned around from 2-4 down and won in overtime.', 'comeback', 1.05, ''],
    '0520': ['ТУМАН', 'THE FOG', 'В 1975 году финал играли в тумане, а над льдом летала летучая мышь.', 'In 1975 a final was played in fog, with a bat flying over the ice.', 'narrow', 1, 'fog'],
    '0522': ['СБОРНАЯ ЗВЁЗД', 'ALL-STAR LINEUP', 'В 2025 году скромная сборная выбила фаворита чемпионата мира.', 'In 2025 a modest national team knocked out the tournament favorite.', 'late', 1.15, ''],
    '0524': ['КОРОТКОЕ ЗАМЫКАНИЕ', 'POWER CUT', 'В 1988 году прямо в финале на арене погас свет.', 'In 1988 the lights went out in the middle of a final.', 'cool', 1, 'dark'],
    '0603': ['ЛИНЕЙКА', 'THE RULER', 'В 1993 году судьи измерили клюшку, и финал перевернулся.', 'In 1993 the referees measured a stick, and the final flipped.', 'comeback', 1, ''],
    '0609': ['НЕВИДИМКА', 'UNSEEN GOAL', 'В 2010 году кубок выиграли голом, которого почти никто не увидел.', 'In 2010 the cup was won by a goal almost nobody saw.', 'narrow', 1, ''],
    '0612': ['ПОСЛЕДНЕЕ МЕСТО', 'LAST PLACE', 'В 2019 году команда поднялась с последнего места в лиге до кубка.', 'In 2019 a team climbed from last place in the league to the cup.', 'comeback', 1, ''],
    '0712': ['ПОМЯТЫЙ КУБОК', 'DENTED CUP', 'В 2021 году главный кубок помяли на параде.', 'In 2021 the big cup got dented at the parade.', 'stars3', 1, ''],
    '0720': ['СЕМНАДЦАТЬ ЛЕТ', 'SEVENTEEN YEARS', 'В 2010 году игрок подписал контракт на 17 лет. Лига его не приняла.', 'In 2010 a player signed a 17-year contract. The league said no.', 'win', 1, ''],
    '0811': ['ТИШИНА', 'SILENCE', 'В 2020 году вратарь сделал 85 сейвов в пустой арене.', 'In 2020 a goalie made 85 saves in an empty arena.', 'wall', 1.05, ''],
    '0817': ['ПЯТЁРКА', 'THE FIVE', 'В 1997 году главный кубок привезли на Красную площадь.', 'In 1997 the big cup was brought to Red Square.', 'narrow', 1.05, ''],
    '0902': ['ПРОФЕССИОНАЛЫ', 'THE PROS', 'В 1972 году начался знаменитый сериал матчей двух хоккейных школ.', 'In 1972 a famous series between two hockey schools began.', 'comeback', 1.08, ''],
    '0906': ['ВОСЕМЬДЕСЯТ ДВА', 'EIGHTY-TWO', 'В 2008 году матч закончился со счётом 82:0. Над проигравшими не смеёмся: сегодня ты за них.', 'In 2008 a game ended 82-0. Nobody laughs at the losing side: today you play for them.', 'one', 1.2, ''],
    '0913': ['ЧУЖОЙ КУБОК', 'SOMEONE ELSE\'S CUP', 'В 1981 году команда выиграла кубок, а увезти его домой ей не дали.', 'In 1981 a team won the cup but was not allowed to take it home.', 'win2', 1.05, ''],
    '0923': ['ПЕРВЫЙ ПЕРИОД', 'FIRST PERIOD', 'В 1992 году в матче сильнейшей лиги впервые сыграла женщина. Она была вратарём.', 'In 1992 a woman played in a big-league game for the first time. She was a goalie.', 'first', 1, ''],
    '0927': ['МИРАЖ', 'MIRAGE', 'В 1991 году матч сыграли в пустыне. На лёд прилетели кузнечики.', 'In 1991 a game was played in the desert. Grasshoppers landed on the ice.', 'narrow', 1, ''],
    '0928': ['ТРИДЦАТЬ ЧЕТЫРЕ', 'THIRTY-FOUR', 'В 1972 году серию решил гол за 34 секунды до конца.', 'In 1972 a series was decided by a goal with 34 seconds left.', 'late', 1.05, ''],
    '1003': ['ШЕСТЬ ДЕСЯТИЛЕТИЙ', 'SIX DECADES', 'В 1997 году на смену вышел игрок, которому было 69 лет.', 'In 1997 a 69-year-old player took a shift.', 'stars3', 1, ''],
    '1008': ['КРЫСИНЫЙ ТРЮК', 'RAT TRICK', 'В 1995 году игрок выгнал из раздевалки крысу, а потом забил две шайбы.', 'In 1995 a player chased a rat out of the locker room, then scored twice.', 'win', 1, ''],
    '1011': ['ПЕРВАЯ СМЕНА', 'FIRST SHIFT', 'В 1984 году новичок забил в первой смене первым броском.', 'In 1984 a rookie scored on his first shift with his first shot.', 'first', 1, ''],
    '1101': ['МАСКА', 'THE MASK', 'В 1959 году вратарь отказался выходить на лёд без маски.', 'In 1959 a goalie refused to go back out without his mask.', 'narrow', 1.05, ''],
    '1105': ['СТАРОЕ ПРАВИЛО', 'OLD RULE', 'В 1955 году игрок забил три шайбы за одно удаление. Правило поменяли.', 'In 1955 a player scored three times on one power play. They changed the rule.', 'cool', 1, ''],
    '1122': ['МОРОЗ', 'DEEP FREEZE', 'В 2003 году матч сыграли на морозе. Вратарь надел шапку поверх маски.', 'In 2003 a game was played in deep frost. The goalie wore a hat over his mask.', 'wall', 1, 'snow'],
    '1126': ['ПЯТНАДЦАТЫЙ КРУГ', 'ROUND FIFTEEN', 'В 2005 году серия буллитов дошла до пятнадцатого круга.', 'In 2005 a shootout went all the way to round fifteen.', 'late', 1, ''],
    '1128': ['СВОИ ВОРОТА', 'OWN NET', 'В 1979 году гол записали вратарю.', 'In 1979 a goalie was credited with a goal.', 'wall', 1, ''],
    '1208': ['ВРАТАРЬ БЬЁТ', 'GOALIE SHOOTS', 'В 1987 году вратарь бросил через всю площадку и забил.', 'In 1987 a goalie shot the length of the ice and scored.', 'narrow', 1, ''],
    '1211': ['ДВЕНАДЦАТЬ ДЕВЯТЬ', 'TWELVE-NINE', 'В 1985 году матч закончился со счётом 12:9.', 'In 1985 a game ended 12-9.', 'comeback', 1, ''],
    '1218': ['КЛОНДАЙК 1905', 'KLONDIKE 1905', 'В 1904 году старатели отправились за главным кубком. Дорога заняла почти месяц.', 'In 1904 gold miners set off to play for the big cup. The trip took almost a month.', 'late', 1.1, ''],
    '1222': ['СОРОК ШЕСТОЙ', 'CLASS OF \'46', 'В 1946 году начался первый чемпионат СССР по хоккею с шайбой.', 'In 1946 the first Soviet ice hockey championship began.', 'win', 1, ''],
    '1231': ['ПЯТЬ СПОСОБОВ', 'FIVE WAYS', 'В 1988 году игрок забил пять шайб пятью разными способами.', 'In 1988 a player scored five goals five different ways.', 'win2', 1, '']
  };
  function dnLeg(k) { var s = String(k % 10000); while (s.length < 4) s = '0' + s; return DNLEG[s] || null; }
  // набор дня: один на всех. id шаблона матча у игрока может быть ниже (если нужный ещё не открыт), но соперник, задание и арена общие
  function dnPlan(k) {
    k = k || dayKey(); var pool = dPool(), n = dayIdx(k), top = pool.length ? pool[((n % pool.length) + pool.length) % pool.length] : 0, lg = dnLeg(k), wd = new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100).getDay();
    var base = top ? MATCHES[top - 1] : null, task = lg ? lg[4] : DNWEEK[wd];
    return { k: k, top: top, id: dayMatch(k), leg: !!lg, team: lg ? dnL(lg[0], lg[1]) : base ? tr(base.team) : '', teamRu: lg ? lg[0] : base ? base.team : '', line: lg ? dnL(lg[2], lg[3]) : '', task: task, taskText: dnL(DNTASK[task][0], DNTASK[task][1]), soft: lg ? lg[5] : 1, fx: lg ? lg[6] : '', wd: wd };
  }

  /* ===== состояние дня и очки ===== */
  function dnDay() { var k = dayKey(); if (!S.dn || S.dn.k !== k) { if (S.dn && !SIM) dnSettle(S.dn); S.dn = { k: k, sl: null, qz: null, mt: null, fin: 0 }; } return S.dn; }
  function dnMax(d) { return d && d.nomt ? DN_MAX.sl + DN_MAX.qz : 1000; }
  // наступила полночь, а матч дня остался на паузе: день закрывается со счётом на момент выхода, правила очков те же
  function dnSettle(d) {
    if (d.fin || !d.sl || !d.sl.done || !d.qz || !d.qz.done || !d.mt || !d.mt.on || d.mt.done) return; var p = (d.mt.sv && d.mt.sv.pp) || { you: 0, riv: 0, st: 0, task: 0, pts: 0 };
    d.mt = { done: 1, late: 1, pts: p.pts || 0, you: p.you || 0, riv: p.riv || 0, st: p.st || 0, task: p.task ? 1 : 0 }; dnFinish(d);
  }
  // этап, начатый в зачёт и оборванный (игру закрыли): засчитано то, что успел набрать
  function dnHeal(d) { var ch = false; ['sl', 'qz'].forEach(function (q) { if (d[q] && d[q].on && !d[q].done) { d[q].done = 1; d[q].cut = 1; d[q].pts = d[q].pts || 0; ch = true; } }); if (ch) { if (d.sl && d.qz && d.sl.done && d.qz.done && !d.fin && !dayMatch(d.k)) dnFinish(d); else save(); } }
  function dnStage(d) { return d.fin ? '' : !d.sl || !d.sl.done ? 'sl' : !d.qz || !d.qz.done ? 'qz' : (!d.mt || !d.mt.done) && dayMatch(d.k) ? 'mt' : ''; }
  function dnPaused(d) { return !!(d.mt && d.mt.on && !d.mt.done && d.mt.sv); }
  function dnSlPts(score) { return Math.round(DN_MAX.sl * Math.pow(Math.min(1, Math.max(0, score) / DN_SLFULL), 0.6)); }
  function dnQzPts(score) { return Math.max(0, Math.min(DN_MAX.qz, Math.round(score / DN_QZK))); }
  function dnMtPts(you, riv, st, task) { var win = you > riv; return (win ? 150 + Math.min(5, you - riv) * 20 : 0) + Math.max(0, Math.min(3, st)) * 30 + (task ? 60 : 0); }
  function dnTotal(d) { return (d.sl ? d.sl.pts || 0 : 0) + (d.qz ? d.qz.pts || 0 : 0) + (d.mt ? d.mt.pts || 0 : 0); }
  function dnRank(t, mx) { if (mx && mx !== 1000) t = Math.round(t * 1000 / mx); return t >= 950 ? dnL('ИДЕАЛЬНЫЙ ДЕНЬ', 'PERFECT DAY') : t >= 800 ? dnL('ДЕНЬ ЗВЕЗДЫ', 'STAR DAY') : t >= 600 ? dnL('СИЛЬНЫЙ ДЕНЬ', 'STRONG DAY') : t >= 400 ? dnL('ИГРОВОЙ ДЕНЬ', 'GAME DAY') : dnL('РАЗМИНКА', 'WARM-UP'); }
  function dnDed(t, mx) {
    if (mx && mx !== 1000) t = Math.round(t * 1000 / mx); return t >= 950 ? dnL('Такие дни помнят. Запомни, как ты его сделал.', 'Days like this get remembered. Remember how you made it.') : t >= 800 ? dnL('Вот это день. Голова работала.', 'Now that was a day. Your head was in it.') :
      t >= 600 ? dnL('Крепко. Завтра добавим.', 'Solid. We add a bit tomorrow.') : t >= 400 ? dnL('Рабочий день. Так и растут.', 'An honest day\'s work. That is how you grow.') : dnL('Размялся. Завтра выйдешь снова.', 'Good warm-up. You are back out tomorrow.');
  }
  // серия дней: вчера играл: растёт. Пропустил один день и на этой неделе выходного ещё не было: Дед дал выходной, серия жива
  function dnRowNow(k) {
    k = k || dayKey(); var n = dayIdx(k), last = S.dayLast ? dayIdx(S.dayLast) : -99, gap = n - last, rest = gap === 2 && (!S.dnSkip || n - 1 - S.dnSkip >= 7);
    return { row: gap <= 1 || rest ? S.dayRow || 0 : 0, rest: rest, played: gap === 0 };
  }
  function dnStickers(row, leg, total) {
    var got = [], a, raw; try { raw = localStorage.getItem('ce_stickers'); a = raw == null ? [] : JSON.parse(raw); if (!Array.isArray(a)) a = null; } catch (e) { a = null; }
    if (!a) return got; function add(id) { if (a.indexOf(id) < 0) { a.push(id); got.push(id); } }
    add('day_first'); DN_STK.forEach(function (q) { if (row >= q) add('day_row' + q); }); if (leg) add('day_legend'); if (total >= 800) add('day_star');
    if (got.length) try { localStorage.setItem('ce_stickers', JSON.stringify(a)); } catch (e) {}
    return got;
  }
  // названия наклеек Матча дня для общего альбома (сам альбом рисует двор: он берёт подписи отсюда)
  var DNSTK = { day_first: ['Первый день', 'First Day'], day_row3: ['3 дня подряд', '3-Day Streak'], day_row7: ['Неделя подряд', '7-Day Streak'], day_row14: ['Две недели подряд', '14-Day Streak'], day_row30: ['Месяц подряд', '30-Day Streak'], day_legend: ['Легендарный соперник', 'Legend Day'], day_star: ['День звезды', 'Star Day'] };
  function dnFinish(d) {
    if (d.fin) return; var k = d.k, n = dayIdx(k), tot = dnTotal(d), rn = dnRowNow(k), pl = dnPlan(k); if (!d.mt) { d.nomt = 1; d.mt = null; } var mx = dnMax(d), sl = d.sl || {}, qz = d.qz || {}, mt = d.mt || {};
    if (rn.rest) { S.dnSkip = n - 1; S.dnRest = k; }
    S.dayRow = S.dayLast === k ? S.dayRow || 1 : (rn.row || 0) + 1; S.dayLast = k; S.dnAll = (S.dnAll || 0) + 1; d.fin = 1; d.tot = tot; d.max = mx; d.rec = tot > (S.dnBest || 0) ? 1 : 0; S.dnBest = Math.max(S.dnBest || 0, tot); d.row = S.dayRow; d.rested = rn.rest ? 1 : 0;
    S.daily = S.daily || {}; if (!S.daily[k]) S.daily[k] = { id: pl.id || 0, you: mt.you || 0, riv: mt.riv || 0, st: mt.st || 0, hot: 0, pts: tot }; /* метка «сегодня сыгран» в раздевалке читает это поле */
    S.dnH = S.dnH || {}; S.dnH[k] = [tot, sl.pts || 0, qz.pts || 0, mt.pts || 0]; var ks = Object.keys(S.dnH).sort(); while (ks.length > 60) delete S.dnH[ks.shift()];
    d.stk = dnStickers(S.dayRow, pl.leg && !d.nomt, Math.round(tot * 1000 / mx)); d.code = dnCodeMake(k, sl.pts || 0, qz.pts || 0, mt.pts || 0);
    save(); logDay0(0, 'day_end', { tot: tot, sl: sl.pts || 0, qz: qz.pts || 0, mt: mt.pts || 0, row: S.dayRow, nomt: d.nomt ? 1 : 0, late: mt.late ? 1 : 0 });
    try { DN_SERVER.send({ day: k, sl: sl.pts || 0, qz: qz.pts || 0, mt: mt.pts || 0, total: tot, max: mx, code: d.code }); } catch (e) {}
    try { if (typeof netMe === 'function') netMe(); } catch (e2) {}
  }
  /* код дня: 8 знаков. Внутри день (6 бит), очки слалома, квиза и матча шагом 5 и проверочное число. Друг вводит его в поле «Код друга» */
  function dnCodeMake(k, sl, qz, mt) {
    var v = ((((dayIdx(k) % 64) * 64 + Math.min(60, Math.round(sl / 5))) * 64 + Math.min(60, Math.round(qz / 5))) * 128 + Math.min(80, Math.round(mt / 5))), ck = (Math.imul(v + 7717, 2654435761) >>> 0) % 32768, n = v * 32768 + ck, s = '', i;
    for (i = 0; i < 8; i++) { s = DABC[n % 32] + s; n = Math.floor(n / 32); } return s.slice(0, 4) + '-' + s.slice(4);
  }
  function dnCodeRead(s) {
    s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (s.length !== 8) return null; var n = 0, i; for (i = 0; i < 8; i++) { var q = DABC.indexOf(s[i]); if (q < 0) return null; n = n * 32 + q; }
    var ck = n % 32768, v = Math.floor(n / 32768); if ((Math.imul(v + 7717, 2654435761) >>> 0) % 32768 !== ck) return null;
    var mt = (v % 128) * 5, qz = (Math.floor(v / 128) % 64) * 5, sl = (Math.floor(v / 8192) % 64) * 5, dy = Math.floor(v / 524288) % 64; if (sl > 300 || qz > 300 || mt > 400) return null;
    var ago = (((dayIdx(dayKey()) % 64) - dy) % 64 + 64) % 64; return { sl: sl, qz: qz, mt: mt, tot: sl + qz + mt, ago: ago, code: s.slice(0, 4) + '-' + s.slice(4) };
  }

  /* ===== экран «План дня» ===== */
  function dnRowHtml(icon, name, st, max, sub, hot) {
    var done = st && st.done, cl = done ? '#63c74d' : hot ? '#fee761' : '#8b9bb4';
    return '<div class="dnrow' + (hot ? ' dnrow--hot' : '') + '"><span class="dnic" style="color:' + cl + '">' + icon + '</span><span class="dnnm"><b>' + name + '</b><small>' + sub + '</small></span><span class="dnpt" style="color:' + cl + '">' + (done ? (st.pts || 0) : dnL('до ', 'up to ') + max) + '</span></div>';
  }
  function dailyScreen() {
    dnBoot(); var k = dayKey(), id = dayMatch(k); view = 'daily'; ft('daily'); if (!SIM && S.ft && S.ft.dailyDay !== k) { S.ft.dailyDay = k; save(); }
    var d = dnDay(); dnHeal(d); var pl = dnPlan(k), st = dnStage(d), rn = dnRowNow(), tot = dnTotal(d), h, nomt = d.fin ? !!d.nomt : !id, mx = nomt ? DN_MAX.sl + DN_MAX.qz : 1000, pz = dnPaused(d), sv = pz ? d.mt.sv : null;
    h = '<span class="tag">' + dnL('МАТЧ ДНЯ · ', 'DAILY GAME · ') + dnDate(k).toUpperCase() + '</span><h1 class="h1">' + (d.fin ? tot + dnL(' ИЗ ', ' OF ') + mx : dnL('ОДИН ДЕНЬ НА ВСЕХ', 'ONE DAY FOR EVERYONE')) + '</h1>' +
      '<p class="lead">' + (d.fin ? dnRank(tot, mx) + '. ' + dnL('В зачёт записана первая попытка. Этапы можно играть для себя.', 'Your first try is on the record. You can replay the stages for fun.') : dnL('Сегодня у всех игроков одна трасса, одни вопросы и один соперник. Попытка в зачёт одна.', 'Today every player gets the same track, the same questions and the same rival. One try counts.')) + '</p>' +
      '<section class="panel dnplan">' +
      dnRowHtml('1', dnL('СЛАЛОМ ПО ПРУДУ', 'POND SLALOM'), d.sl, DN_MAX.sl, d.sl && d.sl.done ? (d.sl.dist || 0) + dnL(' м', ' m') + (d.sl.cold ? dnL(' · холодная голова на матч', ' · cool head for the game') : '') + (d.sl.cut ? dnL(' · заезд прерван', ' · run cut short') : '') : dnL('Три жизни. Едешь, пока не потеряешь все.', 'Three lives. Skate until they are gone.'), st === 'sl') +
      dnRowHtml('2', dnL('КВИЗ ДЕДА', 'GRAMPS\' QUIZ'), d.qz, DN_MAX.qz, d.qz && d.qz.done ? dnL('верных ', 'correct ') + (d.qz.ok || 0) + dnL(' из ', ' of ') + (d.qz.n || 10) + (d.qz.core ? dnL(' · стержень заряжен', ' · core charged') : '') + (d.qz.cut ? dnL(' · блок прерван', ' · block cut short') : '') : dnL('10 вопросов, 10 секунд на ответ.', '10 questions, 10 seconds each.'), st === 'qz') +
      (nomt ? '<div class="dnrow dnrow--lock" id="dnlock"><span class="dnic" style="color:#5a6988">3</span><span class="dnnm"><b>' + dnL('МАТЧ ДНЯ', 'GAME OF THE DAY') + '</b><small>' + dnL('Откроется после четвёртого матча сезона. Пока день считается из 600: слалом и квиз. Серия дней идёт.', 'Opens after your fourth game of the season. Until then the day is out of 600: slalom and quiz. Your streak still counts.') + '</small></span><span class="dnpt" style="color:#5a6988">' + dnL('ЗАКРЫТ', 'LOCKED') + '</span></div>' :
      pz ? dnRowHtml('3', dnL('МАТЧ: ', 'GAME: ') + esc(pl.team), null, DN_MAX.mt, dnL('На паузе: ', 'Paused: ') + sv.you + ' : ' + sv.riv + dnL(', период ', ', period ') + Math.min(3, (sv.seg || 0) + 1) + '. ' + dnL('Доиграй до полуночи, иначе засчитается этот счёт.', 'Finish it before midnight, or this score is what counts.'), true) :
      dnRowHtml('3', dnL('МАТЧ: ', 'GAME: ') + esc(pl.team), d.mt, DN_MAX.mt, d.mt && d.mt.done ? (d.mt.cut ? dnL('матч не доигран', 'game not finished') : (d.mt.late ? dnL('не доигран до полуночи · ', 'not finished by midnight · ') : '') + d.mt.you + ' : ' + d.mt.riv + ' · ' + dnL('звёзд ', 'stars ') + d.mt.st + ' · ' + (d.mt.task ? dnL('задание выполнено', 'task done') : dnL('задание не выполнено', 'task missed'))) : dnL('Задание дня: ', 'Task of the day: ') + pl.taskText + '.', st === 'mt')) +
      '</section>' +
      (pl.leg && !nomt ? '<section class="panel panel--hot" id="dnleg"><span class="tag tag--red">' + dnL('ЛЕГЕНДАРНЫЙ СОПЕРНИК', 'LEGEND RIVAL') + '</span><p><b>' + esc(pl.team) + '.</b> ' + esc(pl.line) + '</p><p class="note">' + dnL('Соперник выдуман по мотивам этого дня в истории хоккея.', 'The rival is made up, inspired by this day in hockey history.') + '</p></section>' : '') +
      '<section class="panel"><div class="stats" style="grid-template-columns:1fr auto"><span>' + dnL('Дней подряд', 'Day streak') + '</span><b>' + rn.row + '</b><span>' + dnL('Всего дней', 'Days played') + '</span><b>' + (S.dnAll || 0) + '</b><span>' + dnL('Лучший день', 'Best day') + '</span><b>' + (S.dnBest || 0) + '</b></div>' +
      '<p class="note">' + (rn.rest && !rn.played ? dnL('Вчера Дед дал выходной: серия не сгорела. Выходной один в неделю.', 'Gramps gave you yesterday off: your streak is safe. One day off a week.') : dnL('Один пропуск в неделю Дед прощает: серия не сгорит.', 'Gramps forgives one missed day a week: your streak survives.')) + ' ' + dnRowNext(rn.row) + '</p></section>' +
      dnTableHtml(k, d.fin) +
      '<button class="opt" type="button" data-act="dnghost"><b>' + (S.dnGhostOff ? dnL('ПРИЗРАК В СЛАЛОМЕ: НЕТ', 'SLALOM GHOST: OFF') : dnL('ПРИЗРАК В СЛАЛОМЕ: ЕСТЬ', 'SLALOM GHOST: ON')) + '</b><span>' + dnL('Призрак это твой лучший заезд: он едет рядом.', 'The ghost is your best run, skating beside you.') + '</span></button>';
    var foot = d.fin ? '<button class="btn" type="button" data-act="dnend">' + dnL('ИТОГ ДНЯ ▶', 'DAY RESULT ▶') + '</button><div class="dnfun"><button class="opt" type="button" data-act="dnfun" data-k="sl"><b>' + dnL('СЛАЛОМ', 'SLALOM') + '</b></button><button class="opt" type="button" data-act="dnfun" data-k="qz"><b>' + dnL('КВИЗ', 'QUIZ') + '</b></button>' + (id ? '<button class="opt" type="button" data-act="dnfun" data-k="mt"><b>' + dnL('МАТЧ', 'GAME') + '</b></button>' : '') + '</div>' :
      '<button class="btn" type="button" data-act="dailygo">' + (st === 'sl' && !d.sl ? dnL('НАЧАТЬ ДЕНЬ ▶', 'START THE DAY ▶') : st === 'sl' ? dnL('СЛАЛОМ ▶', 'SLALOM ▶') : st === 'qz' ? dnL('ДАЛЬШЕ: КВИЗ ▶', 'NEXT: QUIZ ▶') : pz ? dnL('ДОИГРАТЬ МАТЧ ▶', 'FINISH THE GAME ▶') : dnL('ДАЛЬШЕ: МАТЧ ▶', 'NEXT: GAME ▶')) + '</button>';
    screen(dnL('МАТЧ ДНЯ', 'DAILY GAME'), h, foot + '<button class="opt" type="button" data-act="home"><b>' + dnL('В РАЗДЕВАЛКУ', 'LOCKER ROOM') + '</b></button>');
  }
  function dnRowNext(row) { for (var i = 0; i < DN_STK.length; i++) if (row < DN_STK[i]) return dnL('До наклейки за серию: ', 'Days to the next streak sticker: ') + (DN_STK[i] - row) + dnL(' дн.', '.'); return dnL('Все наклейки за серию твои.', 'Every streak sticker is yours.'); }

  /* ===== слой поверх игры: в него встают слалом и квиз ===== */
  var DNOV = null;
  function dnMute() { return !!DNOV; } // пока идёт слалом или квиз, музыка раздевалки молчит: у них свой звук
  function dnOpen(kind) {
    dnClose(); var o = document.createElement('div'); o.id = 'dnov'; o.className = 'dnov dnov--' + kind; o.innerHTML = '<div id="dnmount"></div>' + (kind === 'sl' ? '<button id="dnexit" type="button">' + dnL('ВЫЙТИ', 'QUIT') + '</button>' : '');
    document.body.appendChild(o); DNOV = { el: o, kind: kind, t: 0, run: null }; if (typeof musicStop === 'function') try { musicStop(); } catch (e) {}
    return document.getElementById('dnmount');
  }
  function dnClose() { if (!DNOV) return; var q = DNOV; DNOV = null; if (q.t) clearInterval(q.t); try { if (q.run && q.run.stop) q.run.stop(); } catch (e) {} if (q.el && q.el.parentNode) q.el.parentNode.removeChild(q.el); }
  function dnHeroImg() { var a = window.__assets || {}, src = a['ch_hero_stand.png']; if (!src) return null; var i = new Image(); i.src = src; return i; }
  function dnSlGo(score) {
    var SL = window.__slalom, d = dnDay(), k = d.k; if (!SL) return dnStageDone('sl', score, { pts: 0, miss: 1 });
    if (score) { d.sl = { on: 1, pts: 0 }; save(); logDay0(0, 'day_stage', { st: 'sl' }); }
    var mount = dnOpen('sl'), wd = new Date().getDay(), run, armed = 0;
    run = SL.run({ mount: mount, hero: dnHeroImg(), colors: { shirt: '#e43b44', hair: '#b86f50' }, rec: S.dnSlRec || 0, rule: !(S.ft && S.ft.dnRule), sound: function () { return !!S.sound; }, music: S.music === false ? false : undefined,
      seed: k, day: wd, daily: true, badges: [], bot: window.__dayBot || undefined, ghost: S.dnGhost || '', ghostOn: !S.dnGhostOff, tr: S.lang === 'en' ? SL.en : null,
      onDone: function (r) {
        var o = { pts: dnSlPts(r.score), score: r.score, dist: r.dist, sec: Math.round(r.sec), hits: r.hits, coins: r.coins, tricks: r.tricks, cold: r.coldHead ? 1 : 0, rec: r.rec ? 1 : 0 };
        if (r.rec) { S.dnSlRec = r.dist; if (r.ghost && r.ghost.length < 6000) S.dnGhost = r.ghost; }
        dnClose(); dnStageDone('sl', score, o);
      } });
    DNOV.run = run; S.ft = S.ft || {}; S.ft.dnRule = 1;
    // закрыл игру посреди заезда: засчитано то, что успел. Поэтому раз в несколько секунд записываем набранное
    if (score) DNOV.t = setInterval(function () { try { var r = SL.result(run.state(), 0); d.sl.pts = dnSlPts(r.score); d.sl.dist = r.dist; save(); } catch (e) {} }, 4000);
    var ex = document.getElementById('dnexit'); if (ex) ex.onclick = function () { if (!armed) { armed = 1; ex.textContent = dnL('ЗАКОНЧИТЬ ЗАЕЗД?', 'END THE RUN?'); ex.className = 'on'; setTimeout(function () { armed = 0; if (ex.parentNode) { ex.textContent = dnL('ВЫЙТИ', 'QUIT'); ex.className = ''; } }, 2500); return; } try { run.finish(); } catch (e) { dnClose(); dailyScreen(); } };
  }
  function dnQzGo(score) {
    var Q = window.CEQuiz, d = dnDay(); if (!Q || !window.__quizQuestions) return dnStageDone('qz', score, { pts: 0, miss: 1 });
    if (score) { d.qz = { on: 1, pts: 0 }; save(); logDay0(0, 'day_stage', { st: 'qz' }); }
    var mount = dnOpen('qz'), ov = DNOV;
    // кнопка закрытия в зачётной попытке сначала спрашивает. Сам модуль квиза не меняется: нажатие перехватывается на нашем слое
    if (score) ov.el.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-cq="close"]') : null; if (!t || DNOV !== ov) return; e.stopPropagation(); e.preventDefault();
      var fin = mount.querySelector('[data-cq="done"]'); if (fin) { fin.click(); return; } if (document.getElementById('dnask')) return;
      var a = document.createElement('div'); a.id = 'dnask'; a.className = 'dnask'; a.innerHTML = '<div class="dnask__in"><p>' + dnL('Выйти? Этап засчитается как есть.', 'Leave? This stage counts as is.') + '</p><button type="button" data-q="stay">' + dnL('ОСТАТЬСЯ', 'STAY') + '</button><button type="button" data-q="go" class="dnask__go">' + dnL('ВЫЙТИ', 'LEAVE') + '</button></div>'; ov.el.appendChild(a);
      a.addEventListener('click', function (e2) { var b = e2.target && e2.target.closest ? e2.target.closest('button') : null; e2.stopPropagation(); if (!b) return; var go = b.getAttribute('data-q') === 'go'; if (a.parentNode) a.parentNode.removeChild(a); if (go) try { Q.stop(); } catch (e3) {} });
    }, true);
    if (score) DNOV.t = setInterval(function () { try { var s = Q.state(); if (s && !s['super']) { d.qz.pts = dnQzPts(s.score); save(); } } catch (e) {} }, 4000);
    Q.start({ mode: score ? 'day' : 'yard', questions: window.__quizQuestions, mount: mount, lang: S.lang === 'en' ? 'en' : 'ru', sound: !!S.sound }).then(function (r) {
      var o = { pts: dnQzPts(r.score), score: r.score, ok: r.correct, n: r.total, core: r.correct >= DN_QZBONUS ? 1 : 0, sq: (r.answers || []).map(function (a) { return a.ok ? 1 : 0; }).join('') };
      if (r.aborted) o.cut = 1; dnClose(); dnStageDone('qz', score, o);
    });
  }
  // итог этапа: очки, что этап даёт матчу, кнопка «дальше»
  function dnStageDone(kind, score, o) {
    var d = dnDay(), pl = dnPlan(d.k), h, t, sub = '', rows = '';
    var last = false; if (score) { o.done = 1; d[kind] = o; save(); logDay0(0, 'day_stage_end', { st: kind, pts: o.pts }); if (kind === 'qz' && !dayMatch(d.k)) { dnFinish(d); last = true; } }
    view = 'dailyend';
    if (kind === 'sl') {
      t = dnL('СЛАЛОМ', 'SLALOM'); rows = '<span>' + dnL('Дальность', 'Distance') + '</span><b>' + (o.dist || 0) + dnL(' м', ' m') + '</b><span>' + dnL('Шайб собрано', 'Pucks collected') + '</span><b>' + (o.coins || 0) + '</b><span>' + dnL('Трюков', 'Tricks') + '</span><b>' + (o.tricks || 0) + '</b><span>' + dnL('Время', 'Time') + '</span><b>' + (o.sec || 0) + dnL(' с', ' s') + '</b>';
      sub = o.miss ? dnL('Слалом сейчас недоступен.', 'The slalom is unavailable right now.') : o.cold ? dnL('Проехал дальше среднего. Голова холодная: в матче дня дышится легче.', 'You went farther than average. Cool head: breathing comes easier in today\'s game.') : dnL('До «холодной головы» не доехал. Завтра новая трасса.', 'Not far enough for a cool head today. New track tomorrow.');
    } else {
      t = dnL('КВИЗ', 'QUIZ'); rows = '<span>' + dnL('Верных ответов', 'Correct answers') + '</span><b>' + (o.ok || 0) + dnL(' из ', ' of ') + (o.n || 10) + '</b><span>' + dnL('Очки квиза', 'Quiz points') + '</span><b>' + (o.score || 0) + '</b>';
      sub = o.miss ? dnL('Квиз сейчас недоступен.', 'The quiz is unavailable right now.') : last ? dnL('На сегодня всё: слалом и квиз сыграны, день засчитан. Матч дня откроется после четвёртого матча сезона.', 'That is it for today: slalom and quiz are done and the day counts. The game of the day opens after your fourth season game.') : o.core ? dnL('Дед доволен. Стержень заряжен: в матче дня он готов с первой секунды.', 'Gramps is pleased. Core charged: it is ready from the first second of today\'s game.') : dnL('Для заряженного стержня нужно ' + DN_QZBONUS + ' верных из 10.', 'You need ' + DN_QZBONUS + ' correct out of 10 to charge your core.');
    }
    h = '<span class="tag">' + dnL('МАТЧ ДНЯ · ', 'DAILY GAME · ') + t + (score ? dnL(' · В ЗАЧЁТ', ' · COUNTS') : dnL(' · ДЛЯ СЕБЯ', ' · FOR FUN')) + '</span>' +
      '<section class="panel"><div class="final">' + (o.pts || 0) + '<small>' + dnL('ОЧКОВ ДНЯ ИЗ ', 'DAY POINTS OF ') + DN_MAX[kind] + '</small></div><div class="stats" style="grid-template-columns:1fr auto">' + rows + '</div></section>' +
      (score ? '<section class="panel panel--hot"><p>' + sub + '</p></section>' : '<p class="note" style="text-align:center">' + dnL('В зачёт дня записана первая попытка.', 'Your first try is the one on record.') + '</p>');
    screen(dnL('ИТОГ ЭТАПА', 'STAGE RESULT'), h, last ? '<button class="btn" type="button" data-act="dnend">' + dnL('ИТОГ ДНЯ ▶', 'DAY RESULT ▶') + '</button>' : score ? '<button class="btn" type="button" data-act="dailygo">' + (kind === 'sl' ? dnL('ДАЛЬШЕ: КВИЗ ▶', 'NEXT: QUIZ ▶') : dnL('ДАЛЬШЕ: МАТЧ ▶', 'NEXT: GAME ▶')) + '</button><button class="opt" type="button" data-act="daily"><b>' + dnL('ПЛАН ДНЯ', 'DAY PLAN') + '</b><span>' + dnL('День можно продолжить до полуночи', 'You can pick the day up again until midnight') + '</span></button>' : '<button class="btn" type="button" data-act="daily">' + dnL('К МАТЧУ ДНЯ', 'BACK TO DAILY GAME') + '</button>');
  }

  /* ===== матч дня ===== */
  var DNFIX = null;
  function dnUnfix() { var f = DNFIX; if (!f) return; var m = MATCHES[f.id - 1]; m.team = f.team; m.name = f.name; if (f.soft === undefined) delete T.soft[f.id]; else T.soft[f.id] = f.soft; DNFIX = null; dnFx(''); if (f.t) clearInterval(f.t); }
  function dnFx(kind) { var e = document.getElementById('dnfx'); if (e && e.parentNode) e.parentNode.removeChild(e); if (!kind || SIM) return; e = document.createElement('div'); e.id = 'dnfx'; e.className = 'dnfx dnfx--' + kind; document.body.appendChild(e); }
  /* матч дня на паузе: что запоминается о матче, чтобы его можно было доиграть до полуночи. Раз в три секунды и при выходе через паузу.
     pp: что будет засчитано, если матч так и не доиграют (счёт на момент выхода, звёзды и задание по тем же правилам; третья звезда даётся только за доигранный матч) */
  var DNSV = ['seg', 't', 'T', 'you', 'riv', 'press', 'heat', 'hot', 'shots', 'goals', 'narrow', 'tops', 'breathShots', 'breathGoals', 'flows', 'oneGoals', 'losses', 'trig', 'hotShots', 'coreUsed', 'coreHot', 'core', 'mateHot', 'goalsEnd', 'lossesEnd', 'asst', 'finalSeg', 'streak', 'topRow'];
  function dnSnapG(g, x, task) {
    var o = {}, rg = (g.rivGoals || []).map(function (q) { return { at: q.at, cooled: !!q.cooled }; }), st, r, xx, ok = false;
    DNSV.forEach(function (q) { var v = g[q]; if (typeof v === 'number' ? isFinite(v) : typeof v === 'boolean') o[q] = v; }); o.rg = rg; o.sf = (g.segFirst || []).slice(0, 4); o.x = { behind: x.behind || (g.riv > g.you ? 1 : 0), first: x.first, late: x.late, y: x.y };
    st = (rg.every(function (q) { return q.cooled; }) ? 1 : 0) + (g.shots > 0 && g.narrow / g.shots >= 0.5 ? 1 : 0);
    r = { you: g.you, riv: g.riv, shots: g.shots, goals: g.goals, narrow: g.narrow, hot: Math.round(g.hot || 0), rivGoals: rg.length, breathGoals: g.breathGoals }; xx = { behind: o.x.behind, first: x.first, late: x.late, st: st };
    try { ok = !!DNTASK[task][2](r, xx); } catch (e) {}
    o.pp = { you: g.you, riv: g.riv, st: st, task: ok ? 1 : 0, pts: dnMtPts(g.you, g.riv, st, ok) }; return o;
  }
  function dnMatchGo(score) {
    var d = dnDay(), k = d.k, pl = dnPlan(k), id = pl.id; if (!id) return; var m = MATCHES[id - 1], rn = dnRowNow(), cold = !!(d.sl && d.sl.cold), core = !!(d.qz && d.qz.core), head = rn.row >= DN_ROWHEAD, sv = score && dnPaused(d) ? d.mt.sv : null, b1 = m.bench1;
    DSNAP = JSON.stringify(S); try { localStorage.setItem(DNSNAPKEY, DSNAP); } catch (e) {}
    if (score) { if (!sv) d.mt = { on: 1, pts: 0 }; save(); try { localStorage.setItem(DNSNAPKEY, DSNAP); } catch (e) {} logDay0(0, 'day_stage', { st: 'mt' }); }
    // равная сила у всех: сезонные улучшения на матч дня не действуют (после матча состояние вернётся из снимка)
    S.core = core; S.pre = {}; S.pre[id] = { dn: 1 }; /* сцена перед матчем из сезона в матче дня не идёт */ S.ritual = false; S.form = 1; S.room = 1; S.trust = 1; S.rep = 0; S.mode = null; S.offer = null;
    DNFIX = { id: id, team: m.team, name: m.name, soft: T.soft[id], t: 0 }; m.team = pl.teamRu; m.name = 'МАТЧ ДНЯ'; if (pl.soft !== 1) T.soft[id] = (T.soft[id] || 1) * pl.soft;
    if (sv && b1) m.bench1 = false; /* доигрываем с сохранённого места: вступление со скамейки уже было */
    try { startMatch(id); } finally { if (sv && b1) m.bench1 = b1; } if (!G) { dnUnfix(); dSnapBack(); return; }
    for (var li = LOG.length - 1; li >= 0 && li > LOG.length - 6; li--) if (LOG[li].m === id && (LOG[li].e === 'start' || LOG[li].e === 'open')) { LOG[li].m = 0; LOG[li].daily = 1; }
    var x = sv && sv.x ? { behind: sv.x.behind || 0, first: sv.x.first || 0, late: sv.x.late || 0, y: sv.x.y || 0 } : { behind: 0, first: 0, late: 0, y: 0 }; G.daily = { dn: 1, k: k, score: !!score, task: pl.task, x: x }; G.tipQ = []; G.tip = null;
    if (cold) G.breathK *= 0.94; if (head) G.breathK *= 0.97; G.heat = 0;
    if (sv) { try { setSeg(Math.max(0, Math.min(3, sv.seg || 0))); DNSV.forEach(function (q) { if (q !== 'seg' && sv[q] !== undefined) G[q] = sv[q]; }); G.rivGoals = (sv.rg || []).map(function (q) { return { at: q.at, cooled: !!q.cooled }; }); G.segFirst = (sv.sf || []).slice(); if (G.segLen && G.t > G.segLen - 1) G.t = Math.max(0, G.segLen - 1); marks(); } catch (e) {} }
    var bon = []; if (cold) bon.push(dnL('холодная голова', 'cool head')); if (core) bon.push(dnL('стержень заряжен', 'core charged')); if (head) bon.push(dnL('серия ' + rn.row + ' дн.: голова спокойнее', rn.row + '-day streak: calmer head'));
    G.pause = 4.2; G.pauseHold = false; G.pauseText = [dnL('МАТЧ ДНЯ · ', 'DAILY GAME · ') + pl.team, (pl.leg ? pl.line + ' ' : '') + dnL('Задание дня: ', 'Task of the day: ') + pl.taskText + '. ' + (bon.length ? dnL('Бонусы: ', 'Bonuses: ') + bon.join(', ') + '. ' : '') + (sv ? dnL('Матч продолжается со счёта ' + sv.you + ' : ' + sv.riv + '.', 'The game picks up at ' + sv.you + ' : ' + sv.riv + '.') : score ? dnL('Попытка в зачёт одна. Выйдешь через паузу: доиграть можно до полуночи.', 'This try counts. Leave through pause and you can finish it before midnight.') : dnL('Играешь для себя.', 'Playing for fun.'))];
    if (typeof uiCardHold === 'function') { G.pauseHold = true; G.pauseAge = 0; }
    dnFx(pl.fx);
    // досчитываем то, чего нет в итоге движка: отставал ли по ходу, кто забил первым, был ли гол в третьем периоде
    var g0 = G, tick = 0; if (score && !sv) { try { d.mt.sv = dnSnapG(G, x, pl.task); } catch (e) {} } DNFIX.t = setInterval(function () { var g = G; if (!g || g !== g0) return; if (g.riv > g.you) x.behind = 1; if (!x.first && (g.you || g.riv)) x.first = g.you > 0 && !g.riv ? 1 : g.riv > 0 && !g.you ? -1 : 2; if (g.you > x.y) { if (g.seg >= 2) x.late = 1; x.y = g.you; }
      if (score && ++tick % 12 === 0 && !g.so && !g.done && d.mt && d.mt.on && !d.mt.done) { try { d.mt.sv = dnSnapG(g, x, pl.task); save(); } catch (e) {} } }, 250);
    logDay0(0, 'daily_start', { id: id, dn: 1, score: score ? 1 : 0, resume: sv ? 1 : 0 });
  }
  function dnMatchEnd(g, m, r, n) {
    var dd = g.daily, x = dd.x || {}, d, pl, ok, pts, was; G = null; PL = PR = null; if (typeof micClose === 'function') micClose();
    if (g.riv > g.you) x.behind = 1; if (r.you > x.y && g.seg >= 2) x.late = 1; x.st = n;
    dnUnfix(); dSnapBack(); d = S.dn && S.dn.k === dd.k ? S.dn : dnDay(); /* доиграл после полуночи: результат идёт в тот день, в который матч начат */ pl = dnPlan(dd.k); ok = false; try { ok = !!DNTASK[dd.task][2](r, x); } catch (e) {}
    pts = dnMtPts(r.you, r.riv, n, ok); was = d.fin;
    if (dd.score && d.k === dd.k) { d.mt = { done: 1, pts: pts, you: r.you, riv: r.riv, st: n, task: ok ? 1 : 0, hot: r.hot };
      S.daily = S.daily || {}; S.daily[d.k] = { id: m.id, you: r.you, riv: r.riv, st: n, hot: r.hot, pts: 0 }; var ks = Object.keys(S.daily).sort(); while (ks.length > 30) delete S.daily[ks.shift()];
      dnFinish(d); S.daily[d.k].pts = d.tot; }
    if (typeof weekAfter === 'function') weekAfter(m, r); save(); logDay0(0, 'daily_end', { id: m.id, you: r.you, riv: r.riv, stars: n, score: dd.score ? 1 : 0, dn: 1, task: ok ? 1 : 0 });
    if (dd.score) return dnEndScreen(true);
    view = 'dailyend';
    screen(dnL('ИТОГ', 'RESULT'), '<span class="tag">' + dnL('МАТЧ ДНЯ · ДЛЯ СЕБЯ', 'DAILY GAME · FOR FUN') + '</span><section class="panel"><div class="final">' + r.you + ' : ' + r.riv + '<small>' + dnL('ЗВЁЗД ЗА ГОЛОВУ: ', 'STARS FOR A COOL HEAD: ') + n + dnL(' ИЗ 3', ' OF 3') + '</small></div><p>' + dnL('Задание дня: ', 'Task of the day: ') + pl.taskText + '. ' + (ok ? dnL('Выполнено.', 'Done.') : dnL('Не выполнено.', 'Missed.')) + '</p><p class="note">' + dnL('Так было бы очков матча: ', 'This would have been game points: ') + pts + dnL('. В зачёт дня записана первая попытка.', '. Your first try is the one on record.') + '</p></section>', '<button class="btn" type="button" data-act="daily">' + dnL('К МАТЧУ ДНЯ', 'BACK TO DAILY GAME') + '</button>');
  }
  // вышел из матча дня через паузу: матч встаёт на паузу и ждёт до полуночи. Не доиграл: засчитается счёт на момент выхода (см. dnSettle)
  function dnMatchQuit() {
    var g = G, dd = g && g.daily, d = S.dn; if (dd && dd.score && d && d.k === dd.k && d.mt && d.mt.on && !d.mt.done && !g.so && !g.done) { try { d.mt.sv = dnSnapG(g, dd.x || {}, dd.task); } catch (e) {} }
    dnUnfix(); dSnapBack(); save(); if (dd && dd.score) logDay0(0, 'day_pause', { you: g.you, riv: g.riv, seg: g.seg });
  }

  /* ===== итог дня: табло картинкой, текст в стиле Wordle, код дня, таблица ===== */
  function dnSq(pts, max, n) { var on = Math.round(pts / max * n), s = '', i; for (i = 0; i < n; i++) s += i < on ? '🟩' : '⬜'; return s; }
  function dnText(d) {
    var tot = d.tot != null ? d.tot : dnTotal(d), qz = d.qz || {}, mt = d.mt || {}, mx = dnMax(d), sq = qz.sq && qz.sq.length ? qz.sq.split('').map(function (c) { return c === '1' ? '🟩' : '🟥'; }).join('') : dnSq(qz.pts || 0, DN_MAX.qz, 5), st = '', i; for (i = 0; i < 3; i++) st += i < (mt.st || 0) ? '★' : '☆';
    return dnL('СЕЗОН · Матч дня ', 'EDGE SEASON · Daily Game ') + dnDate(d.k) + '\n' +
      '⛸ ' + dnSq((d.sl || {}).pts || 0, DN_MAX.sl, 5) + ' ' + ((d.sl || {}).pts || 0) + '\n' +
      '❓ ' + sq + ' ' + (qz.pts || 0) + '\n' +
      (d.nomt ? '🏒 🔒 ' + dnL('после 4-го матча сезона', 'after season game 4') : '🏒 ' + dnSq(mt.pts || 0, DN_MAX.mt, 5) + ' ' + (mt.cut ? '' : (mt.you || 0) + ':' + (mt.riv || 0) + ' ' + st + ' ') + (mt.pts || 0)) + '\n' +
      dnL('Итого ', 'Total ') + tot + dnL(' из ', ' of ') + mx + ' · ' + dnRank(tot, mx) + '\n' + dnL('Дней подряд: ', 'Day streak: ') + (d.row || 1) + '\n' + (d.code ? dnL('Код дня: ', 'Day code: ') + d.code + '\n' : '') + DN_LINK;
  }
  function dnEndScreen(fresh) {
    var d = dnDay(); if (!d.fin) return dailyScreen(); var tot = d.tot, pl = dnPlan(d.k), vs = '', stk = '';
    view = 'dailyend';
    if (S.dnVs && S.dnVs.k === d.k) vs = dnVsHtml(d, S.dnVs);
    if (fresh && d.stk && d.stk.length) stk = '<section class="panel panel--hot" id="dnstk"><span class="tag">' + dnL('НОВЫЕ НАКЛЕЙКИ В АЛЬБОМ', 'NEW STICKERS FOR YOUR ALBUM') + '</span><p>' + d.stk.map(function (id) { return '★ ' + (DNSTK[id] ? dnL(DNSTK[id][0], DNSTK[id][1]) : id); }).join('<br>') + '</p></section>';
    screen(dnL('ИТОГ ДНЯ', 'DAY RESULT'), '<span class="tag">' + dnL('МАТЧ ДНЯ · ', 'DAILY GAME · ') + dnDate(d.k).toUpperCase() + '</span>' + vs +
      '<canvas id="dncard" width="1080" height="1920" style="display:block;width:100%;max-width:270px;margin:8px auto;image-rendering:pixelated" role="img" aria-label="' + dnL('Табло дня', 'Day scoreboard') + '"></canvas>' +
      (d.mt && d.mt.late ? '<p class="note" style="text-align:center">' + dnL('Матч не был доигран до полуночи: засчитан счёт на момент выхода.', 'The game was not finished by midnight: the score at the moment you left is what counted.') + '</p>' : '') + (d.nomt ? '<p class="note" style="text-align:center">' + dnL('Матч дня откроется после четвёртого матча сезона. Пока день считается из 600.', 'The game of the day opens after your fourth season game. Until then the day is out of 600.') + '</p>' : '') + (d.rested ? '<p class="note" style="text-align:center">' + dnL('Вчера Дед дал выходной. Серия продолжается.', 'Gramps gave you yesterday off. The streak goes on.') + '</p>' : '') + stk +
      '<section class="panel"><span class="tag">' + dnL('ИТОГ ТЕКСТОМ', 'RESULT AS TEXT') + '</span><pre id="dntext" class="dntext">' + esc(dnText(d)) + '</pre>' +
      '<p class="note">' + dnL('Код дня: ', 'Day code: ') + '<b>' + d.code + '</b>. ' + dnL('Друг вводит его в поле «Код друга» и видит, кто кого.', 'A friend types it into the Friend Code box to see who won the day.') + '</p></section>' + dnTableHtml(d.k, 1) + '<p class="note" id="dnmsg" style="text-align:center"></p>',
      '<button class="btn" type="button" data-act="dnshare">' + dnL('ПОДЕЛИТЬСЯ ТАБЛО', 'SHARE SCOREBOARD') + '</button><button class="opt" type="button" data-act="dntext"><b>' + dnL('ПОДЕЛИТЬСЯ ТЕКСТОМ', 'SHARE AS TEXT') + '</b></button><button class="opt" type="button" data-act="home"><b>' + dnL('В РАЗДЕВАЛКУ', 'LOCKER ROOM') + '</b></button>');
    dnCard(d, pl);
  }
  // табло для сторис: 1080 на 1920, рисуется точками 3 на 3 (сетка 360 на 640)
  function dnCard(d, pl) {
    var c = document.getElementById('dncard'); if (!c) return; var x = c.getContext('2d'), tot = d.tot, i, mx = dnMax(d), t1 = Math.round(tot * 1000 / mx); x.setTransform(3, 0, 0, 3, 0, 0); x.imageSmoothingEnabled = false;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(bx, by, w, h); }
    function T(t, px, py, cl, sz, al) { x.font = sz + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'top'; x.fillStyle = cl; x.fillText(t, px, py); }
    function fit(t, w, sz) { x.font = sz + 'px "Press Start 2P", monospace'; while (sz > 6 && x.measureText(t).width > w) { sz--; x.font = sz + 'px "Press Start 2P", monospace'; } return sz; }
    function wrap(t, w, sz) { x.font = sz + 'px "Press Start 2P", monospace'; var ws = t.split(' '), ln = '', out = []; ws.forEach(function (q) { var z = ln ? ln + ' ' + q : q; if (x.measureText(z).width > w && ln) { out.push(ln); ln = q; } else ln = z; }); if (ln) out.push(ln); return out; }
    B('#181425', 0, 0, 360, 640); B('#262b44', 12, 12, 336, 616); B('#2ce8f5', 12, 12, 336, 5); B('#e43b44', 24, 30, 40, 28); T('CE', 44, 39, '#ffffff', 10); T(dnL('СЕЗОН', 'EDGE SEASON'), 72, 39, '#fee761', 10, 'left');
    T(dnL('МАТЧ ДНЯ', 'DAILY GAME'), 180, 84, '#2ce8f5', 16); T(dnDate(d.k).toUpperCase(), 180, 110, '#8b9bb4', 10);
    // табло: три строки этапов
    var rows = [[dnL('СЛАЛОМ', 'SLALOM'), (d.sl || {}).pts || 0, DN_MAX.sl], [dnL('КВИЗ', 'QUIZ'), (d.qz || {}).pts || 0, DN_MAX.qz], [dnL('МАТЧ', 'GAME'), (d.mt || {}).pts || 0, DN_MAX.mt]];
    B('#181425', 28, 140, 304, 190);
    rows.forEach(function (r, n) { var y = 156 + n * 58, w = Math.round(280 * r[1] / r[2]), lock = n === 2 && d.nomt; T(r[0], 40, y, lock ? '#5a6988' : '#c0cbdc', 12, 'left'); if (lock) T(dnL('ПОСЛЕ МАТЧА 4', 'AFTER GAME 4'), 320, y + 2, '#5a6988', 8, 'right'); else T(String(r[1]), 320, y - 2, '#fee761', 16, 'right'); B('#3a4466', 40, y + 24, 280, 10); B(n === 2 ? '#e43b44' : n === 1 ? '#feae34' : '#2ce8f5', 40, y + 24, w, 10); });
    if (d.mt && !d.mt.cut && d.mt.you != null) { var sc = pl.team + ' ' + d.mt.you + ':' + d.mt.riv; T(sc, 180, 340, '#8b9bb4', fit(sc, 300, 8)); }
    // сумма
    B('#181425', 28, 360, 304, 96); T(String(tot), 180, 372, t1 >= 800 ? '#fee761' : t1 >= 600 ? '#63c74d' : '#ffffff', 44); T(dnL('ИЗ ', 'OF ') + mx, 180, 430, '#8b9bb4', 10);
    var rk = dnRank(tot, mx); T(rk, 180, 470, '#2ce8f5', fit(rk, 300, 14));
    T(dnL('РЕКОРД ', 'BEST ') + (S.dnBest || tot), 100, 502, d.rec ? '#fee761' : '#c0cbdc', 9); T(dnL('СЕРИЯ ', 'STREAK ') + (d.row || 1), 260, 502, '#feae34', 9);
    // фраза Деда
    B('#3a4466', 28, 524, 304, 2); T(dnL('ДЕД:', 'GRAMPS:'), 180, 536, '#8b9bb4', 8); var ls = wrap('«' + dnDed(tot, mx) + '»', 296, 9); for (i = 0; i < ls.length && i < 3; i++) T(ls[i], 180, 552 + i * 15, '#ffffff', 9);
    T(DN_LINK.toUpperCase(), 180, 606, '#fee761', 9);
  }
  /* ===== родительский замок: пример на умножение перед тем, как игра отдаст что-то наружу (поделиться, ссылка). Игра детская ===== */
  function dnGate(cb) {
    var old = document.getElementById('dngate'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), v = '', o = document.createElement('div'), i, h = ''; o.id = 'dngate'; o.className = 'dngate'; o.setAttribute('data-a', a * b);
    for (i = 1; i <= 9; i++) h += '<button type="button" data-n="' + i + '">' + i + '</button>'; h += '<button type="button" data-n="x">⌫</button><button type="button" data-n="0">0</button><button type="button" data-n="ok">OK</button>';
    o.innerHTML = '<div class="dngate__in"><span class="tag">' + dnL('ДЛЯ ВЗРОСЛЫХ', 'GROWN-UPS ONLY') + '</span><p>' + dnL('Попроси взрослого решить пример. Так игра проверяет, что наружу тебя отпускает взрослый.', 'Ask a grown-up to solve this. It is how the game checks that an adult is letting you out.') + '</p><div class="dngate__q"><b id="dngq">' + a + ' × ' + b + ' = </b><b id="dngv">?</b></div><div class="dngate__k">' + h + '</div><button type="button" class="dngate__c" data-n="c">' + dnL('ОТМЕНА', 'CANCEL') + '</button></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { var t = e.target.closest ? e.target.closest('button') : null; if (!t) return; var n = t.getAttribute('data-n'); e.stopPropagation();
      if (n === 'c') { o.parentNode.removeChild(o); return; } if (n === 'x') v = v.slice(0, -1); else if (n === 'ok') { if (+v === a * b) { o.parentNode.removeChild(o); cb(); return; } a = 6 + Math.floor(Math.random() * 4); b = 6 + Math.floor(Math.random() * 4); v = ''; o.setAttribute('data-a', a * b); document.getElementById('dngq').textContent = a + ' × ' + b + ' = '; } else if (v.length < 3) v += n;
      document.getElementById('dngv').textContent = v || '?'; });
  }
  function dnMsg(t) { var n = document.getElementById('dnmsg'); if (n) n.textContent = t; }
  function dnShareImg() {
    var c = document.getElementById('dncard'), d = dnDay(); if (!c) return; var txt = dnText(d), nm = 'sezon-' + d.k + '.png';
    function fall(blob) { try { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nm; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {} dnMsg(dnL('Картинка сохранена. Если не вышло, сделай снимок экрана.', 'Image saved. If it did not work, take a screenshot.')); }
    try { c.toBlob(function (blob) { if (!blob) return; var f; try { f = new File([blob], nm, { type: 'image/png' }); } catch (e) { return fall(blob); }
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: txt }).catch(function () {}); else fall(blob); }, 'image/png'); } catch (e) {}
  }
  function dnShareText() {
    var txt = dnText(dnDay()); function copied() { dnMsg(dnL('Текст скопирован. Вставь его в чат.', 'Text copied. Paste it into a chat.')); }
    function copy() { try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt).then(copied, function () { dnMsg(dnL('Выдели текст выше и скопируй его.', 'Select the text above and copy it.')); }); } catch (e) {} dnMsg(dnL('Выдели текст выше и скопируй его.', 'Select the text above and copy it.')); }
    try { if (navigator.share) return navigator.share({ text: txt }).catch(function () {}); } catch (e) {} copy();
  }
  /* ===== вызов по коду дня: друг прислал свой код, сравниваем три этапа и сумму ===== */
  function dnVsHtml(d, v) {
    var me = d.tot, he = v.tot, res = me > he ? 1 : me < he ? -1 : 0;
    function row(nm, a, b) { return '<span>' + nm + '</span><b style="color:' + (a > b ? '#63c74d' : a < b ? '#e43b44' : '#fee761') + '">' + a + '</b><b style="color:#8b9bb4">' + b + '</b>'; }
    return '<section class="panel panel--hot" id="dnvs"><span class="tag">' + dnL('ВЫЗОВ ДРУГА', 'FRIEND CHALLENGE') + '</span><h2 class="h2">' + dnL('ТЫ ', 'YOU ') + me + ' : ' + he + dnL(' ДРУГ', ' FRIEND') + '</h2><p>' + (res > 0 ? dnL('День за тобой.', 'The day is yours.') : res < 0 ? dnL('Сегодня друг сильнее.', 'Your friend took the day.') : dnL('Ничья.', 'A tie.')) + '</p>' +
      '<div class="stats" style="grid-template-columns:1fr auto auto"><span></span><b>' + dnL('ТЫ', 'YOU') + '</b><b style="color:#8b9bb4">' + dnL('ДРУГ', 'FRIEND') + '</b>' + row(dnL('Слалом', 'Slalom'), d.sl.pts || 0, v.sl) + row(dnL('Квиз', 'Quiz'), d.qz.pts || 0, v.qz) + row(dnL('Матч', 'Game'), (d.mt || {}).pts || 0, v.mt) + '</div></section>';
  }
  function dnVsScreen(v) {
    var d = dnDay(); view = 'chal';
    if (v.ago !== 0) return screen(dnL('ВЫЗОВ', 'CHALLENGE'), '<span class="tag">' + dnL('ВЫЗОВ ДРУГА', 'FRIEND CHALLENGE') + '</span><h1 class="h1">' + dnL('КОД ДРУГОГО ДНЯ', 'CODE FROM ANOTHER DAY') + '</h1><p class="lead">' + dnL('Друг набрал ', 'Your friend scored ') + v.tot + dnL(' из 1000, но это код не сегодняшнего дня. Набор дня каждый день новый: попроси друга прислать сегодняшний код.', ' of 1000, but this code is not from today. Every day has a new set: ask for today\'s code.') + '</p>', '<button class="btn" type="button" data-act="friend">' + dnL('НАЗАД', 'BACK') + '</button>');
    S.dnVs = { k: d.k, sl: v.sl, qz: v.qz, mt: v.mt, tot: v.tot }; save();
    if (d.fin) return dnEndScreen(false);
    screen(dnL('ВЫЗОВ', 'CHALLENGE'), '<span class="tag">' + dnL('ВЫЗОВ ДРУГА', 'FRIEND CHALLENGE') + '</span><h1 class="h1">' + dnL('ДРУГ: ', 'FRIEND: ') + v.tot + dnL(' ИЗ 1000', ' OF 1000') + '</h1><p class="lead">' + dnL('Слалом ', 'Slalom ') + v.sl + dnL(', квиз ', ', quiz ') + v.qz + dnL(', матч ', ', game ') + v.mt + '. ' + dnL('Сыграй свой день в зачёт: на итоге увидишь, кто кого.', 'Play your own day for the record: the result will show who won.') + '</p>', '<button class="btn" type="button" data-act="daily">' + dnL('К МАТЧУ ДНЯ ▶', 'TO THE DAILY GAME ▶') + '</button><button class="opt" type="button" data-act="friend"><b>' + dnL('НАЗАД', 'BACK') + '</b></button>');
  }

  /* ===== старый вызов (код из шести знаков про один матч): читается и играется как раньше ===== */
  function dailyGo(id, ch) {
    var k = dayKey(); DSNAP = JSON.stringify(S); startMatch(id); if (!G) { DSNAP = null; return; }
    for (var li = LOG.length - 1; li >= 0 && li > LOG.length - 6; li--) if (LOG[li].m === id && (LOG[li].e === 'start' || LOG[li].e === 'open')) { LOG[li].m = 0; LOG[li].daily = 1; }
    G.daily = { k: k, ch: ch || null, score: false }; G.tipQ = []; G.tip = null;
    G.pause = 2.4; G.pauseHold = false; G.pauseText = ['ВЫЗОВ ДРУГА', 'Он сыграл ' + (ch ? ch.you + ' : ' + ch.riv + '. Звёзд за голову: ' + ch.st : '') + '. Твой ход.'];
    log(0, 'daily_start', { id: id, ch: ch ? 1 : 0 });
  }
  var logDay0 = log; log = function (m, e, d) { if (G && G.daily && m && !SIM) { var q = { daily: 1 }; if (d) for (var k in d) q[k] = d[k]; return logDay0(0, e, q); } logDay0(m, e, d); };
  function dailyEnd(g, m, r, n) {
    if (g.daily.sz) return seasonEnd(g, m, r, n); if (g.daily.ded) return dedsEnd(g, m, r, n); if (g.daily.dn) return dnMatchEnd(g, m, r, n);
    var dd = g.daily, ch = dd.ch; G = null; PL = PR = null; if (typeof micClose === 'function') micClose();
    dSnapBack();
    if (typeof weekAfter === 'function') weekAfter(m, r); save(); logDay0(0, 'daily_end', { id: m.id, you: r.you, riv: r.riv, stars: n, score: 0, ch: ch ? 1 : 0 }); view = 'dailyend';
    var win = r.you > r.riv, code = dCodeMake(m.id, r.you, r.riv, n), vs = '';
    if (ch) { var me = r.you - r.riv, he = ch.you - ch.riv, res = me > he ? 1 : me < he ? -1 : n > ch.st ? 1 : n < ch.st ? -1 : 0;
      S.chal = S.chal || { w: 0, l: 0, d: 0 }; S.chal[res > 0 ? 'w' : res < 0 ? 'l' : 'd']++; save();
      vs = '<section class="panel panel--hot"><span class="tag">ВЫЗОВ</span><h2 class="h2">' + (res > 0 ? 'ТЫ СЫГРАЛ ЛУЧШЕ' : res < 0 ? 'ДРУГ СЫГРАЛ ЛУЧШЕ' : 'НИЧЬЯ') + '</h2><p>Друг: ' + ch.you + ' : ' + ch.riv + ', звёзд ' + ch.st + '. Ты: ' + r.you + ' : ' + r.riv + ', звёзд ' + n + '.</p><p class="note">Сравниваем разницу шайб. Если она равна, решают звёзды за голову.</p></section>'; }
    PICKD = { id: m.id, name: m.name, team: m.team, you: r.you, riv: r.riv, st: n, hot: r.hot, code: code, day: '', ch: 1 };
    screen('ИТОГ', '<span class="tag' + (win ? '' : ' tag--red') + '">ВЫЗОВ ДРУГА</span>' + vs +
      '<canvas id="dcard" width="640" height="640" style="display:block;width:100%;max-width:320px;margin:8px auto;image-rendering:pixelated" role="img" aria-label="Карточка результата"></canvas>' +
      '<p class="note" style="text-align:center">Код вызова: <b>' + code + '</b>. Друг вводит его на экране «С другом» и играет тот же матч.</p>',
      '<button class="btn" type="button" data-act="dshare">ПОДЕЛИТЬСЯ КАРТОЧКОЙ</button><button class="opt" type="button" data-act="home"><b>В РАЗДЕВАЛКУ</b></button>');
    dCard();
  }
  var PICKD = null;
  function dCard() {
    var c = document.getElementById('dcard'), q = PICKD; if (!c || !q) return; var x = c.getContext('2d'), i; x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(bx, by, w, h); }
    function T(t, px, py, cl, sz, al) { x.font = sz + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'top'; x.fillStyle = cl; x.fillText(t, px, py); }
    B('#181425', 0, 0, 320, 320); B('#262b44', 8, 8, 304, 304); B('#2ce8f5', 8, 8, 304, 4); B('#e43b44', 16, 20, 30, 22); T('CE', 31, 27, '#ffffff', 8); T('СЕЗОН', 54, 27, '#fee761', 8, 'left');
    T(q.ch ? 'ВЫЗОВ ДРУГА' : 'МАТЧ ДНЯ', 304, 22, '#2ce8f5', 8, 'right'); if (q.day) T(q.day.toUpperCase(), 304, 34, '#8b9bb4', 6, 'right');
    T(q.name, 160, 62, '#ffffff', q.name.length > 16 ? 8 : 10); T('ПРОТИВ: ' + q.team.toUpperCase(), 160, 80, '#8b9bb4', 6);
    B('#181425', 60, 100, 200, 70); T(q.you + ' : ' + q.riv, 160, 116, q.you > q.riv ? '#63c74d' : q.you < q.riv ? '#e43b44' : '#fee761', 32);
    for (i = 0; i < 3; i++) T('★', 124 + i * 36, 186, i < q.st ? '#fee761' : '#3a4466', 24);
    T('ЗВЁЗДЫ ДАЮТ ЗА ГОЛОВУ, А НЕ ЗА СЧЁТ', 160, 222, '#c0cbdc', 6);
    T(q.hot ? 'ГОЛОВА ГОРЕЛА ' + q.hot + ' С' : 'ГОЛОВА БЫЛА ХОЛОДНОЙ ВЕСЬ МАТЧ', 160, 240, q.hot >= 10 ? '#feae34' : '#2ce8f5', 6);
    B('#181425', 40, 262, 240, 36); T('СЫГРАЙ ТОТ ЖЕ МАТЧ. КОД ВЫЗОВА:', 160, 268, '#8b9bb4', 6); T(q.code, 160, 280, '#fee761', 12);
  }
  function dShare() {
    var c = document.getElementById('dcard'), q = PICKD; if (!c || !q) return; var txt = 'Сезон: вызов, ' + q.you + ':' + q.riv + ', звёзд за голову ' + q.st + '. Код вызова: ' + q.code;
    function fall(blob) { try { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sezon-' + q.code + '.png'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {} var n = document.getElementById('dsharem'); if (!n) { c.insertAdjacentHTML('afterend', '<p class="note" id="dsharem" style="text-align:center"></p>'); n = document.getElementById('dsharem'); } n.textContent = 'Картинка сохранена. Если не вышло, сделай снимок экрана.'; }
    try { c.toBlob(function (blob) { if (!blob) return; var f; try { f = new File([blob], 'sezon-' + q.code + '.png', { type: 'image/png' }); } catch (e) { return fall(blob); }
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: txt }).catch(function () {}); else fall(blob); }, 'image/png'); } catch (e) {}
  }
  function chalScreen(ch) {
    var m = MATCHES[ch.id - 1], open = !!S.done[ch.id] && ch.id <= LIMIT; view = 'chal'; pick.ch = ch; ft('chal');
    screen('ВЫЗОВ', '<span class="tag">ВЫЗОВ ДРУГА</span><h1 class="h1">' + m.name + '</h1><p class="lead">Друг сыграл ' + ch.you + ' : ' + ch.riv + '. Звёзд за голову: ' + ch.st + ' из 3.</p>' +
      (open ? '<section class="panel"><p>Сыграй тот же матч. Сравниваем разницу шайб. Если она равна, решают звёзды за голову. На сезон вызов не влияет.</p></section>' : '<section class="panel panel--hot"><p>Этот матч у тебя ещё не открыт. Дойди в сезоне до матча ' + ch.id + ' и введи код снова.</p></section>'),
      (open ? '<button class="btn" type="button" data-act="chalgo">ПРИНЯТЬ ВЫЗОВ ▶</button>' : '') + '<button class="opt" type="button" data-act="friend"><b>НАЗАД</b></button>');
  }
  function dailyAct(a, el) {
    dnBoot();
    if (a === 'quityes' && G && G.daily && G.daily.dn) { dnMatchQuit(); return false; }
    if ((a === 'home' || a === 'quityes' || a === 'friend') && DSNAP && !(G && G.daily && a !== 'quityes')) { dnUnfix(); dSnapBack(); save(); return false; }
    if (a === 'daily') { dailyScreen(); return true; }
    if (a === 'dailygo') { var d = dnDay(), st; dnHeal(d); st = dnStage(d); if (st === 'sl') dnSlGo(true); else if (st === 'qz') dnQzGo(true); else if (st === 'mt') dnMatchGo(true); else dnEndScreen(false); return true; }
    if (a === 'dnfun') { var q = el && el.getAttribute ? el.getAttribute('data-k') : ''; if (!dnDay().fin) { dailyScreen(); return true; } if (q === 'sl') dnSlGo(false); else if (q === 'qz') dnQzGo(false); else if (q === 'mt' && dayMatch(dnDay().k)) dnMatchGo(false); return true; }
    if (a === 'dnend') { dnEndScreen(false); return true; }
    if (a === 'dnghost') { S.dnGhostOff = S.dnGhostOff ? 0 : 1; save(); dailyScreen(); return true; }
    if (a === 'dnshare') { dnGate(dnShareImg); return true; }
    if (a === 'dntext') { dnGate(dnShareText); return true; }
    if (a === 'dshare') { dnGate(dShare); return true; }
    if (a === 'chalgo') { if (pick.ch) dailyGo(pick.ch.id, pick.ch); return true; }
    if (a === 'dcodego') { var inp = document.getElementById('dcode'), raw = inp ? inp.value : '', v8 = dnCodeRead(raw), ch = v8 ? null : dCodeRead(raw); if (v8) { dnVsScreen(v8); return true; } if (ch) { chalScreen(ch); return true; } }
    return false;
  }
  if (typeof window !== 'undefined') { window.__daily = { pool: dPool, make: dCodeMake, read: dCodeRead, match: dayMatch, key: dayKey, snap: function () { return !!DSNAP; } };
    window.__day = { plan: dnPlan, day: dnDay, stage: function () { return dnStage(dnDay()); }, slPts: dnSlPts, qzPts: dnQzPts, mtPts: dnMtPts, total: dnTotal, rank: dnRank, text: function () { return dnText(dnDay()); }, codeMake: dnCodeMake, codeRead: dnCodeRead, rowNow: dnRowNow, finish: dnFinish, tasks: DNTASK, week: DNWEEK, legends: DNLEG, leg: dnLeg, server: DN_SERVER, stickers: DNSTK, ov: function () { return DNOV; }, max: DN_MAX, dayMax: dnMax, paused: function () { return dnPaused(dnDay()); }, settle: dnSettle, idx: dayIdx, end: dnEndScreen, go: dnMatchGo };
    window.__dayStickers = DNSTK; }
