  /* ---------- ПУТИ 2 И 3: первая сборка. Матчи 21-40 «Герой», 41-60 «Легенда». Сюжет: docs/scenarij-osnova-put-2.md и docs/scenarij-osnova-put-3.md ---------- */
  MATCHES.length = 20;
  var PX_TOP = 'Звезда Столицы', PX_LOW = 'Малая Медведица', PX_NEW = 'Сталевары';
  function pxPath(id) { return id > 40 ? 3 : id > 20 ? 2 : 1; }
  function P2() { if (!S.p2) S.p2 = { g: 0, gift: 0, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 }; return S.p2; }
  function P3() { if (!S.p3) S.p3 = { mal: 0, cap: 0 }; return S.p3; }
  function pxLow(id) { return id >= 33 && id <= 38; }
  // доверие Малого: растёт от решений рядом с ним. Видно перед матчем, на льду его голова меньше греется от пропущенной
  function malLv() { var q = S.p3 || {}; return Math.min(5, (q.mal || 0) + (q.m43 ? 1 : 0)); }
  // матч 43: Малого в истории ещё нет, поэтому плюс за взгляд с трибуны копится и приходит в матче 44
  function m43L(L) { var q = P3(); if (q.m43) { q.m43 = 0; q.mal++; L.push('Доверие Малого +1: он помнит, кто смотрел на него с трибуны'); } return L; }
  function pxMateK() { if (!M || pxPath(M.id) !== 3 || !M.mateHead) return 1; return 1 - 0.08 * malLv(); }
  // ролик нового пути ещё не показан: раздевалка, звание и сцены остаются от прежнего пути
  // V12: готовые матчи кончились (сборка «только путь 2»: LIMIT 40): раздевалка остаётся у последнего матча сборки, а не уезжает к матчу 60.
  // V22: пока герой не ответил Шефу про Штангу (решение 39:vouch), он ещё в «Малой Медведице»: шапка, команда и лавка не меняются раньше ответа
  function pxEndN() { return Math.max(20, Math.min(60, typeof LIMIT === 'number' ? LIMIT : 60, MATCHES.length)); }
  function pxVouchWait() { return !SIM && !S.done[39] && !S.done[40] && (S.di || {}).vouch == null; }
  function pxNx() { var nx = next() || pxEndN(); if (nx === 39 && pxVouchWait()) return 38; return (nx === 21 || nx === 41) && reelWant(nx) ? nx - 1 : nx; }
  function pxUpNow() { var nx = pxNx(); return nx > 20 && nx <= 40 && !pxLow(nx); } /* V156: герой сейчас в «Звезде Столицы»: её форма тёмно-синяя и в сценах, и на главном экране */
  function pxTeamNow() { var nx = pxNx(); return nx > 40 ? PX_NEW : nx > 20 ? (pxLow(nx) ? PX_LOW : PX_TOP) : 'Северный Ветер'; }
  // карточка перед матчем: одна мысль (about) и объявленное правило льда (rule). Правило стоит отдельно, чтобы карточка урока его не затирала
  function pxAbout() { if (!M || pxPath(M.id) === 1) return ''; pxSerTxt(); var p = pxPath(M.id), s = M.rule ? '¶' + M.rule : '', /* V102: правило льда стоит отдельным абзацем, а не клеится к сюжетной фразе */ sn = M.series && M.id !== 39 ? pxSerNow(M.id) : null;
    if (sn && (sn[0] || sn[1])) s += ' Счёт в серии ' + sn[0] + ':' + sn[1] + '.';
    if ([39, 55, 56, 57, 58].indexOf(M.id) >= 0) s += ' Плей-офф: соперник давит сильнее.';
    /* V29: смена прозвища объявлена на карточке первого матча с новым прозвищем */
    if (M.id === 25) s += ' Газеты прозвали тебя Метеором, и трибуны теперь кричат так же.'; if (M.id === 27 && heroNick(27)[0] === 'Малой') s += ' После той подписи на шайбе трибуны снова зовут тебя Малым.';
    if (M.id === 56 && (S.res || {})[55] === 0) s += ' Первый раунд вы проиграли на льду. Дальше идёте только потому, что соперника сняла лига.';
    if (p === 2 && !pxLow(M.id) && S.p2 && S.p2.g) s += ' Слава ' + S.p2.g + ' из 5: фокус набирается на ' + (S.p2.g * 4) + '% дольше.'; /* V33 */
    var lv = p === 3 && M.mateHead ? malLv() : 0; if (lv && lv !== (S.p3 || {}).mvL) s += ' Малой верит тебе на ' + lv + ' из 5: его голова греется слабее.';
    return s; }
  // счёт серии сейчас: идущая серия берётся из сохранения, новая или сыгранная начинается со стартового счёта. Название и правило матча 39 пишутся по нему, а не застывают на «1:3»
  // V17: дверь раздевалки у матча серии говорит раунд и номер игры, а не «МАТЧ 39» дважды подряд
  function pxDoorTag(id) { var m = MATCHES[id - 1]; if (SIM || !m || pxPath(id) === 1 || (id === 39 && pxVouchWait())) return ''; if (id === 40) return 'ФИНАЛ · ИГРА 7 · ' + m.name; if (!m.series) return ''; pxSerTxt(); var s = pxSerNow(id), r = id === 39 ? 'ФИНАЛ' : 'ПЛЕЙ-ОФФ';
    return r + ' · ИГРА ' + (s[0] + s[1] + 1) + ' · ' + (s[0] || s[1] ? 'СЕРИЯ ' + s[0] + ':' + s[1] : m.name); }
  function pxSerNow(id) { var m = MATCHES[id - 1], se = S.ser && S.ser[id]; return se && !se.over ? [se.w, se.l] : (m && m.seriesStart) || [0, 0]; }
  function pxSerTxt() { var m = MATCHES[38]; if (!m || m.id !== 39 || SIM) return; var s = pxSerNow(39), sc = s[0] + ':' + s[1]; m.name = pxVouchWait() ? 'ОДНО МЕСТО' : 'СЕРИЯ ' + sc;
    m.rule = 'В серии ' + sc + ', ' + (m.seriesW - s[0] > 1 ? 'нужны две победы подряд' : 'нужна ещё одна победа') + ': тогда в серии станет 3:3 и всё решит седьмой матч. Силы между играми не возвращаются. Проиграл: серия начинается заново с 1:3.'; }
  // чей голос на льду и в новостях: в первом пути Дед и Штанга, дальше тренер и партнёры этой команды
  function pxWho(id, who) { var p = pxPath(id); if (p === 1 || !who) return who; var u = String(who).toUpperCase(), top = p === 2 && !pxLow(id), n = u === 'ДЕД' ? (top ? 'Шеф' : 'Батя') : top && u === 'ШТАНГА' ? 'Принц' : top && u === 'БАТЯ' ? 'Скамейка' : ''; return n ? (who === u ? n.toUpperCase() : n) : who; }
  // действующее прозвище героя для матча: [слово, по слогам для трибун]. Без номера: матч, который идёт на льду, иначе ближайший матч карьеры.
  // Путь 1: то, что дали трибуны (crowdNick). Путь 2: до буллитов (21-24) «Новичок», дальше «Метеор»; с матча 27 «Малой», если шайбу мальчишке герой подписал по-старому. Путь 3: «Метеор» с афиш, с капитанской буквой (матч 49 и дальше) «Капитан»
  var PXSYL = { 'Старший': 'СТАР-ШИЙ', 'Малой': 'МА-ЛОЙ', 'Метеор': 'МЕ-ТЕ-ОР', 'Новичок': 'НО-ВИ-ЧОК', 'Капитан': 'КА-ПИ-ТАН', 'Драчун': 'ДРА-ЧУН', 'Последняя Секунда': 'ПО-СЛЕД-НЯ-Я СЕ-КУН-ДА', 'Связной': 'СВЯЗ-НОЙ', 'Ледяной': 'ЛЕ-ДЯ-НОЙ', 'Снайпер': 'СНАЙ-ПЕР', 'Чайник': 'ЧАЙ-НИК' };
  function heroNick(id) {
    if (!id) id = M && G && view === 'play' && !G.daily && !G.night && !(typeof dedIce === 'function' && dedIce(G)) ? M.id : pxNx();
    var p = pxPath(id), w = p === 1 ? (typeof crowdNick === 'function' ? crowdNick() : 'Малой') : p === 2 ? (id < 25 ? 'Новичок' : id >= 27 && String((S.dec || {})['27:nick'] || '').indexOf('«МАЛОЙ»') >= 0 ? 'Малой' : 'Метеор') : id >= 49 ? 'Капитан' : id < 45 ? 'Старший' : 'Метеор'; // круг 11: «Метеором» героя снова зовут с афиш после матча 44, до них он в клубе просто старший
    return [w, PXSYL[w] || String(w).toUpperCase()]; }
  // скамейка новых клубов: к общим выкрикам движка добавляются свои. top: «Звезда Столицы» (Шеф, Принц, скамейка), low: «Малая Медведица», neu: «Сталевары» (Батя, Штанга), po: добавка в плей-офф
  var PXB = {
    top: { 'Бросай, не тяни!': ['Бросайте. Время не ваше.', 'Решайте быстрее.'], 'Ближе подойди!': ['Ближе к воротам, пожалуйста.', 'Оттуда не забивают.'], 'Голову остуди!': ['Пропустили. Играем дальше.', 'Табло потом. Сейчас шайба.', 'Улыбаемся. Следующая смена.'], 'Не возись с шайбой!': ['Отдайте шайбу. Она общая.', 'Не стойте с ней.'],
      'Жди пас у своей синей!': ['Стой у синей. Шайба придёт.', 'Не убегай. Отдаю.'], 'Не спеши. Замри.': ['Не торопись. Он ждёт спешки.', 'Выдохни. Потом бросай.', 'Секунду постой.'], 'Красиво!': ['На обложку!', 'Третье звено хлопает!', 'Вот за это и купили!'],
      'Забудь. Следующая.': ['Следующая смена!', 'Бывает. Играем!'], 'Годится.': ['Хорошо!', 'Вот так!'] },
    low: { 'Бросай, не тяни!': ['Бросай! Чего ждёшь?', 'Бей, пока дают!'], 'Ближе подойди!': ['Ближе! Отсюда только в борт!', 'Подойди, не укусят!'], 'Голову остуди!': ['Пропустили. Бывает. Играем!', 'Проехали! Следующая смена!', 'Голову выше!'], 'Не возись с шайбой!': ['Отдай! Тут все свои!', 'Не вози! Лёд вязкий!'],
      'Жди пас у своей синей!': ['Я отдаю! Стой там!', 'У синей жди! Сейчас!'], 'Не спеши. Замри.': ['Замри. Я подожду.', 'Тихо. Сначала выдох.', 'Постой. Он сам ляжет.'], 'Красиво!': ['Наверху так умеют?', 'А я бы в штангу!', 'Вот это по-нашему!'],
      'Забудь. Следующая.': ['Проехали. Дальше.', 'Ничего. Ещё зайдёт.'], 'Годится.': ['Вот. Руки помнят.', 'Засчитали!'] },
    neu: { 'Бросай, не тяни!': ['Бросай! Думать будем потом!', 'Бей! Малой добьёт!'], 'Ближе подойди!': ['Ближе! Ноги донесут!', 'К самым воротам иди!'], 'Голову остуди!': ['Пропустили. Головы не опускать!', 'Следующая смена!', 'Старший, собери их!'], 'Не возись с шайбой!': ['Отдай! Получил, отдал!', 'Не вози! Нас пятеро!'],
      'Жди пас у своей синей!': ['Стой! Этот пас мой!', 'У синей! Отдаю!'], 'Не спеши. Замри.': ['Замри. Малой смотрит.', 'Секунду. Потом бей.', 'Не спеши. Я прикрою.'], 'Красиво!': ['Малой, смотри и учись!', 'Город это видел!', 'Старший, красиво!'],
      'Забудь. Следующая.': ['Забыли. Смена.', 'Ничего. Терпим.'], 'Годится.': ['Вот так, капитан.', 'Принято!'] },
    po: { 'Голову остуди!': ['Игра ещё идёт. Играем!'], 'Забудь. Следующая.': ['Это плей-офф. Дальше!'], 'Не спеши. Замри.': ['Один бросок. Не спеши.'] } };
  // V109: наверху тренер Шеф, он со всеми на «вы». Реплики тренера (who 'ДЕД') там берутся только из своего списка, без «Фокус, я сказал!» и «Не кисни!»
  var PXSHEF = { 'Голова горит! Жми «Характер»!': ['Голова горит. Жмите «Характер».'], 'Голова горит! Замри перед броском!': ['Голова горит. Замрите перед броском.'], 'Вратарь устал. Бросай, зайдёт.': ['Вратарь устал. Бросайте, зайдёт.'], 'Бросай, не тяни!': ['Бросайте. Время не ваше.', 'Решайте быстрее.'], 'Ближе подойди!': ['Ближе к воротам, пожалуйста.', 'Оттуда не забивают.'], 'Голову остуди!': ['Пропустили. Играем дальше.', 'Табло потом. Сейчас шайба.', 'Улыбаемся. Следующая смена.'], 'Не возись с шайбой!': ['Отдайте шайбу. Она общая.', 'Не стойте с ней.'] };
  function pxBarkL(list, who) { if (!M || SIM || !list || !list.length || M.record || (G && G.daily) || (typeof dedIce === 'function' && G && dedIce(G))) return list; var p = pxPath(M.id); if (p === 1) return list;
    if (who === 'ДЕД' && p === 2 && !pxLow(M.id) && PXSHEF[list[0]] && pxWho(M.id, 'ДЕД') === 'ШЕФ') return PXSHEF[list[0]];
    var t = PXB[p === 3 ? 'neu' : pxLow(M.id) ? 'low' : 'top'][list[0]]; if (!t) return list;
    var ex = t.filter(function (x) { return !(x.indexOf('Малой') >= 0 && M.id < 44) && !(x.indexOf('капитан') >= 0 && M.id < 49); }), po = ROUND[M.id] && PXB.po[list[0]]; return list.concat(ex, po || []); }
  if (typeof bark === 'function') { var pxBark0 = bark; bark = function (who, list) { return pxBark0(who, pxBarkL(list, who)); }; }
  // слава второго пути: растёт от красивого, подарки только видны, цена объявлена
  var GIFTS = [['ЗОЛОТАЯ КЛЮШКА', 'Клуб дарит тебе клюшку с золотой гравировкой и твоим номером.', 'Красивая. Бросает так же, как обычная.'],
    ['СВОЯ КРИЧАЛКА', 'Трибуны разучили кричалку с твоим номером. Её слышно даже в раздевалке.', 'Шайба от неё быстрее не летит.'],
    ['ОБЛОЖКА', 'Твоё лицо на обложке журнала. Журнал висит на стене раздевалки.', 'Съёмка заняла день. Тренировка в этот день прошла без тебя.'],
    ['НОМЕР НА ШАРФАХ', 'У арены продают шарфы с твоим номером. Их покупают.', 'Шарф не знает, как ты сыграешь завтра.'],
    ['ПРОЗВИЩЕ НА ТАБЛО', 'Когда ты выходишь на лёд, табло арены больше не показывает фамилию. Там горит прозвище из газет.', 'Фамилию ты заработал. Прозвище тебе выдали.']];
  // запись о славе в журнал идёт после решения или матча: пробный прогон вариантов (плашки) её не трогает
  // V42: подарки славы лежат в шкафчике (на игру они не влияют, это память)
  function pxGiftRows() { var p = S.p2, n = p ? Math.min(p.gift || 0, GIFTS.length) : 0, h = '', i; if (SIM || !n || pxNx() <= 20) return '';
    for (i = 0; i < n; i++) h += '<div class="skrow"><div class="grow"><b>' + GIFTS[i][0] + '</b><span>Подарок славы. ' + GIFTS[i][1] + '</span><span style="color:#8b9bb4">' + (i === 0 && S.done[36] ? 'Сломалась на первом же щелчке. Обломок лежит на память.' : 'На игру не влияет. Лежит на память.') + '</span></div></div>';
    return h; }
  function gloryAdd(v, why) { var p = P2(), o = p.g; if (p.gz == null) p.gz = o; p.g = Math.max(0, Math.min(5, p.g + v)); if (p.g !== o) p.gy = why || ''; return p.g !== o; }
  // V32: строка решения называет то, что случилось со шкалой на самом деле. Шкала полная: «на пределе», а не «+2»
  function pxGloryFix(L, d) { if (!L || !L.map) return L; return L.map(function (l) { return String(l).replace(/Слава \+(\d)/, function (z, n) { return d >= +n ? z : d > 0 ? 'Слава +' + d + ', теперь она на пределе' : 'Слава уже на пределе, 5 из 5'; }); }); }
  // V44: то же для доверия, раздевалки и репутации: шкала уже полная или уже пустая, а строка итога обещала «+1» или «−1»
  function pxScaleFix(L, d) { if (!L || !L.map) return L; var N = ['Доверие', 'Раздевалка', 'Репутация'], F = ['Доверие тренера уже полное', 'Раздевалка уже полная', 'Репутация уже полная'], Z = ['Доверие тренера уже на нуле', 'Раздевалка уже на нуле', 'Репутация уже на нуле'];
    return L.map(function (l) { return String(l).replace(/(Доверие(?: тренера)?|Раздевалка|Репутация) ([+−-])(\d)/, function (z, n, sg) { var i = N.indexOf(n.split(' ')[0]); if (i < 0) return z; return sg === '+' ? (d[i] > 0 ? z : F[i]) : (d[i] < 0 ? z : Z[i]); }); }); }
  var pxD30 = d3; d3 = function (id, key, q, opts, done, tag) { return pxD30(id, key, q, pxPath(id) !== 2 ? opts : opts.map(function (o) { var f = o[3]; return typeof f !== 'function' ? o : [o[0], o[1], o[2], function () { var g0 = P2().g, t0 = S.trust || 0, r0 = S.room || 0, p0 = S.rep || 0, L = f.apply(this, arguments); return pxScaleFix(pxGloryFix(L, P2().g - g0), [(S.trust || 0) - t0, (S.room || 0) - r0, (S.rep || 0) - p0]); }]; }), done, tag); };
  function pxGloryLog(m) { var p = S.p2; if (p && p.gz != null && p.g !== p.gz) { p.gz = p.g; pxLog0(m, 'glory', { v: p.g, why: p.gy || '' }); } }
  function mirDim(why) { var p = P2(), i = p.mir.indexOf(1); if (i >= 0) { p.mir[i] = 0; p.mw = why || ''; } return i >= 0; }
  function mirLit() { var p = P2(), i = p.mir.lastIndexOf(0); if (i >= 0) p.mir[i] = 1; return i >= 0; }
  // цена и награда решения названы сразу, в строках итога, а не только в зеркале
  // V35: цена и возврат называют черту по имени
  function mirNm(i) { var v = (S.values || [])[i]; return v ? ' «' + v + '»' : ''; }
  function dimL(why, L) { var i = P2().mir.indexOf(1); return mirDim(why) ? L.concat(['Цена: твоя черта' + mirNm(i) + ' в зеркале тускнеет']) : L; }
  function litL(L) { var i = P2().mir.lastIndexOf(0); return mirLit() ? L.concat(['Потускневшая черта' + mirNm(i) + ' в зеркале снова горит']) : L; }
  // V34: черта v в зеркале сейчас тусклая (только путь 2). Сообщения «Характер готов» говорят об этом, а не молчат
  function pxDimV(v, id) { if (SIM || !S.p2 || !S.p2.mir || pxPath(id || (M ? M.id : 0)) !== 2) return false; var i = (S.values || []).indexOf(v); return i >= 0 && !S.p2.mir[i]; }
  function pxDim() { if (!M || pxPath(M.id) !== 2 || SIM) return 0; return P2().mir.filter(function (x) { return !x; }).length; }
  function gpips(n) { var h = '<span class="pips">'; for (var i = 0; i < 5; i++) h += '<i' + (i < n ? ' class="on"' : '') + '></i>'; return h + '</span>'; }
  function gloryLine() { var g = P2().g; return g ? 'Слава ' + g + ' из 5: съёмки и вечера вместо тренировок. Фокус набирается на ' + (g * 4) + '% дольше, голова на старте теплее.' : 'Славы нет: фокус и голова такие, какими ты их натренировал.'; }
  function mirLine() { var p = P2(), d = p.mir.filter(function (x) { return !x; }).length; return d ? 'Потускнело черт: ' + d + '. Тусклая черта остаётся твоей и на льду работает. Но чтобы кнопка «Характер» зарядилась, нужно на ' + d + (d === 1 ? ' поступок' : ' поступка') + ' больше.' + (p.mw ? ' Последняя потускнела после ' + p.mw + '.' : '') : 'Все три черты горят: «Характер» заряжается как раньше.'; }
  // что новые пути меняют на льду. Всё объявлено: в описании матча, в зеркале или в сцене перед игрой
  function pxStart(g, id) {
    if (S.roleTmp) { S.role = S.roleTmp; S.roleTmp = null; }
    var p = pxPath(id), m = MATCHES[id - 1]; if (PXFS && !SIM) pxFameSeen(); if (p === 1) return; if (id === 39 && !g.daily) TEAM = PX_TOP;
    if (id === 39 && !SIM && !g.daily && S.p2 && S.p2.lit39) { S.p2.lit39 = 0; if (mirLit()) S.p2.gl = 'Перед пятой игрой ты сказал раздевалке правду и вышел с ней на лёд. Потускневшая черта снова горит.'; }
    // V71: карточка буллитов не объявляет исход заранее; в каком из трёх бросков вратарь героя выручит, заранее не известно
    if (m.onlySO && !SIM) { if (g.pauseText && g.pauseText[1]) g.pauseText[1] = String(g.pauseText[1]).replace(/\s*Твой вратарь пропустит[^.]*\./, ' У соперника тоже три попытки. У кого голов больше, тот и взял матч.'); if (id === 24) { m.soSeq = [1, 1, 1]; m.soSeq[Math.floor(Math.random() * 3)] = 0; } }
    if (p === 2 && !pxLow(id) && S.p2 && S.p2.g) { g.breathK *= 1 + 0.04 * S.p2.g; g.heat = Math.max(g.heat, 0.05 * S.p2.g); }
    if (p === 3) g.breathK *= 1.08;
    // строка о доверии Малого на карточке появляется, только когда оно изменилось
    if (p === 3 && m.mateHead && S.p3 && !SIM) S.p3.mvL = malLv();
    if (m.startScore) { g.you = m.startScore[0]; g.riv = m.startScore[1]; }
    if (m.lastOnly) { setSeg(2); g.playSeg = 2; }
    if (m.flash) g.flashN = 0;
    if (id === 55 && S.p3) { var cv = S.p3.cover, po = S.p3.po; g.mheat = Math.max(0.05, Math.min(0.7, (cv === 2 ? 0.2 : cv === 0 ? 0.5 : 0.35) + (po === 2 ? -0.15 : po === 0 ? 0.15 : 0))); }
  }
  // воспоминания о Деде в финале третьего пути: так здесь выглядят фокус и «Характер». Остужают по-прежнему они
  var FLASH = ['«А ты кто, когда шайбы у тебя нет?»', '«Следующая смена».', '«Я тридцать лет учу бросать. Тебя я учил останавливаться».', '«Голову остуди. Руки сами вспомнят».', '«Клюшку вижу. Коньки вижу. Тебя теперь тоже вижу».', '«Забыли. Играем».'];
  function pxFlash(e) { var g = G; if (!g || !M || !M.flash || SIM) return; if (e !== 'core' && e !== 'hold_after_rival_goal' && e !== 'charge') return; var t = FLASH[(g.flashN = (g.flashN || 0) + 1) % FLASH.length]; say('ДЕД', '#c0cbdc', 2.6, t); g.flash = Math.max(g.flash || 0, 0.25); }
  // PXR: матч уже был пройден до старта (переигровка не меняет славу и черты). PXF: что показать на итоге матча. PXSKIP: какой обязательный матч можно оставить позади
  var pxLog0 = log, PXR = false, PXF = null, PXSKIP = 0, PX4 = 0;
  log = function (m, e, d) {
    pxLog0(m, e, d); if (SIM) return; if (e === 'decision' || e === 'end') pxGloryLog(m); if (!M) return;
    if (e === 'start') PXR = !!S.done[m]; if (e === 'series') pxSerTxt();
    if (e === 'goal' && m === 28 && G && G.goals === 3 && !G.recShown && !G.recPend) G.recPend = 1; /* V82: третий гол матча 28 это рекорд, игра останавливается и говорит об этом */
    if (e === 'core' || e === 'hold_after_rival_goal' || e === 'charge') pxFlash(e);
    if (M.stepBack && G && G.seg >= 2 && !PXR && !px40Fwd() && (e === 'core' || e === 'hold_after_rival_goal' || e === 'charge' || e === 'play_pass')) { var di = P2().mir.lastIndexOf(0); if (di >= 0) { P2().mir[di] = 1; say('ЧЕРТА ВЕРНУЛАСЬ', '#2ce8f5', 2.2, String((S.values || [])[di] || '').toUpperCase()); } }
    if (e === 'end') { if (S.roleTmp) { S.role = S.roleTmp; S.roleTmp = null; }
      var mm = MATCHES[m - 1], lost = !d || d.you <= d.riv;
      // обязательный матч: считаем неудачи сами (S.lrow сбрасывается выигранной игрой серии). После двух: лёгкий режим, после трёх: можно идти дальше
      if (mm && mm.mustWin && !S.done[m] && lost) { S.pxf = S.pxf || {}; S.pxf[m] = (S.pxf[m] || 0) + 1; if (S.pxf[m] >= 2 || (S.lrow || 0) >= 2) S.offer = { id: m, k: 'easy' }; }
      // матч 40 проигран по сюжету: он не считается неудачей и не зовёт лёгкий режим
      // проигранный раунд, переигранный до экрана «раунд проигран», считается по последнему результату
      if (LOSTWHY[m] && S.done[m] && S.res && !(S.pxl && S.pxl[m])) { var sr = S.ser && S.ser[m]; if (mm.series ? sr && sr.over && sr.w >= (mm.seriesW || mm.series) : !lost) S.res[m] = 1; }
      if (m === 40) { S.lrow = 0; S.hotL = 0; if (S.offer && S.offer.k === 'easy') S.offer = null; }
      // V52: «легко было?» не предлагается перед буллитами, сериями, обязательными матчами и после сюжетного разгрома (матч 32)
      if (S.offer && S.offer.k === 'hard' && pxPath(S.offer.id) > 1) { var om = MATCHES[S.offer.id - 1]; if (om && (om.onlySO || om.mustWin || om.series || om.stepBack || om.id === 32)) S.offer = null; }
      // V70, T9, V76: чем на самом деле кончились буллиты (счёт серии, сколько голов с фокусом) и ответил ли герой на провокацию. Сцены читают это, а не предполагают
      if (m === 24 && G && G.so && !PXR) P2().so = [G.so.you, G.so.riv, G.breathGoals || 0];
      if (m === 26 && G && !PXR) P2().f26 = G.fought ? 1 : 0;
      // V5: сцена 40b знает, забил ли герой сам в третьем периоде финала
      if (m === 40 && G && !PXR) P2().g40 = Math.max(0, (G.goals || 0) - (G.asst || 0) - (G.px40g0 || 0));
      PX4 = !SIM && d && d.you > d.riv && mm && !mm.record && S.modeWas === 'hard' && S.s4 && S.s4[m] ? m : 0;
      if (d && pxPath(m) > 1) PXF = { id: m, you: d.you, riv: d.riv, cut: (G && G.px40) || 0, so: G && G.so ? [G.so.you, G.so.riv] : null, fought: !!(G && G.fought), bs: (G && G.breathShots) || 0 };
      save(); }
  };
  /* ---------- дополнения к функциям движка. Сами файлы движка не тронуты: здесь обёртки finish, worldAfter, screen, after, runMatch, scnWant, scenesNew ---------- */
  // матч 40: полный матч с дугой. Первый период: обычный хоккей с 0:0. Второй период герой смотрит со скамейки (Шеф играет звёздами): удаления, травмы защитников,
  // «Сталевары» забивают от трёх до пяти шайб, так что к третьему периоду отставание не меньше трёх (если после первого герой вёл не больше чем на две). Это показано трижды: сценой 40a, вопросом решения и карточкой третьего периода.
  // Перед третьим периодом герой сам решает, идти ли в защиту. Третий период: погоня. Во время игры ничего не подкручивается.
  // Победы в этой истории нет (третий путь начинается с проигранного финала), но заранее игроку об этом не говорят. Сравнял к сирене: овертайм решает показанная контратака.
  // Вёл к сирене: концовку герой смотрит со скамейки, хромая пара защитников пропускает. Овертайм и буллиты в этом матче не играются
  function px40On() { return !!M && M.id === 40 && !!G && !G.daily; }
  function px40Fwd() { return !SIM && !!S.p2 && S.p2.back === 0; }
  // роль защитника ставится перед третьим периодом, а не на старте: первый период герой играет на своём месте
  function px40Role() { if (S.role === 'F' && !px40Fwd()) { S.roleTmp = 'F'; S.role = 'D'; } }
  function px40Why(n) { return 'два удаления подряд, одного защитника унесли, второй захромал. «Сталевары» забили ' + n + ' ' + pxPl(n, 'шайбу', 'шайбы', 'шайб') + '.'; }
  function px40Mid(g) {
    var a = g.you, n = Math.max(3, Math.min(5, a - g.riv + 3)); g.riv += n; g.px40g0 = (g.goals || 0) - (g.asst || 0); /* V5: сколько шайб герой забил сам до третьего периода */ g.heat = Math.min(1, g.heat + 0.2);
    if (SIM) { px40Role(); return pxBtw0(2); }
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); P2().m40 = [a, g.riv, n]; save(); pxLog0(40, 'px40_mid', { you: a, riv: g.riv, n: n });
    var go = function (i, spirit) { if (spirit) g.core = true; px40Role(); rebuildMatchDom(); pxBtw0(2);
        g.pause = 3.6; g.pauseText = ['ТРЕТИЙ ПЕРИОД', 'Второй период ты смотрел со скамейки: ' + px40Why(n) + ' Счёт ' + g.you + ':' + g.riv + ', голова теплее. ' + (S.role === 'D' ? 'Ты в защите. Считаются поступки: фокус после пропущенной, пас и «Характер» возвращают потускневшую черту.' : 'Ты в нападении, как привык. Потускневшие черты сегодня не вернутся.') + ' Трибуны гудят' + (M.chase && M.chase[2] ? ', один из защитников идёт на тебя: уезжай.' : '.')];
        if (typeof uiCardHold === 'function') uiCardHold(); },
      // выбор задаётся один раз и только нападающему: защитник и так выходит на своё место (сцена 40a). Переигровка идёт с прежним выбором
      ask = function () { if (S.done[40] || S.role === 'D' || P2().back != null) return go();
        d3(40, 'back', 'Счёт ' + g.you + ':' + g.riv + ', впереди весь третий период. В защите осталось двое, и оба хромают. Куда выходишь?', [
          ['ПРОШУСЬ В ЗАЩИТУ: ТАМ НЕКОМУ', [], ['Верность команде', 'Ответственность', 'Смирение', 'Смелость'], function () { P2().back = 1; return ['Шеф: «Вы нападающий». Ты: «Купили меня забивать. Играть я пришёл сам»', 'На льду ты защитник: разгон медленнее, щелчок от синей', 'Фокус после пропущенной, пас и «Характер» возвращают потускневшую черту']; }],
          ['ОСТАЮСЬ В НАПАДЕНИИ: МНЕ НУЖЕН ГОЛ', [], ['Упорство'], function () { P2().back = 0; return ['Король кивнул: «Вот это по-нашему»', 'В защиту молча вышел Принц. Он не защитник', 'На льду ты нападающий, как привык. Потускневшие черты сегодня не вернутся']; }]], go, 'МАТЧ 40 · ПЕРЕД ТРЕТЬИМ ПЕРИОДОМ'); };
    if (pxSW0('40a')) { try { return playScene('40a', ask); } catch (e) {} }
    ask();
  }
  var PXREC = ['РЕКОРД КЛУБА', 'Третий гол за матч: рекорд клуба для новичка теперь твой. Судья достаёт шайбу из ворот и отдаёт её на вашу скамейку.'];
  function px40Goals(n) { return n > 1 ? ' ' + n + ' ' + pxPl(n, 'шайбу', 'шайбы', 'шайб') : ''; }
  function px40End(g, ot) { var n = g.you + 1 - g.riv, was = g.you + ':' + g.riv; g.riv = g.you + 1; g.px40 = ot ? 'ot' : n; g.nextSeg = null; g.so = null; g.soPend = null; g.done = true; if (SIM) return false;
    g.pause = 3; g.pauseText = ot ? ['ОВЕРТАЙМ', 'К сирене ты сравнял: ' + was + '. В овертайме Король ' + ((S.p2 || {}).king ? 'отдал на пустой угол, но партнёр не попал' : 'бросил сам и не забил') + '. В ответ «Сталевары» убежали втроём, пока ваша пятёрка менялась, и забили.'] : ['ПОСЛЕДНЯЯ МИНУТА', 'За минуту до сирены вы вели ' + was + '. ' + (S.role === 'D' || !px40Fwd() ? 'Ты был на льду, но в защите вас осталось двое, и напарник хромал. «Сталевары» давили впятером и забили' : 'Твоя смена кончилась, и концовку ты смотрел со скамейки. Хромая пара защитников не удержала: «Сталевары» забили') + px40Goals(n) + '. В последней атаке Король ' + ((S.p2 || {}).king ? 'отдал на пустой угол, но партнёр не попал' : 'бросил сам и не забил') + '.']; /* V2: последняя атака Короля названа в обеих концовках, сцена 40b говорит о ней же */
    g.px40s = 1;
    if (typeof uiCardHold === 'function') uiCardHold(); return true; }
  // порядок концовки: сначала карточка «ПОСЛЕДНЯЯ МИНУТА» (или «ОВЕРТАЙМ»), потом финальная сирена. Сирену движка при победном счёте перехватывает обёртка update
  var pxFin0 = finish; finish = function () { if (px40On() && G.you >= G.riv && px40End(G, false)) return; if (px40On() && G.px40s === 1 && !SIM) { G.px40s = 2; G.pauseHold = false; G.pause = 1.2; G.pauseText = ['ФИНАЛЬНАЯ СИРЕНА', '']; return; } return pxFin0(); };
  var pxUpd0 = update; update = function (dt) { var r = pxUpd0(dt), g = G; if (!SIM && g && g.recPend && !g.done && !(g.pause > 0) && !g.cn && !g.dk && !g.so && !g.fight && !(g.msgT > 0.4)) { g.recPend = 0; g.recShown = 1; g.pause = 4; g.pauseText = PXREC; pxLog0(M.id, 'record', { goals: g.goals }); } if (!SIM && g && g.done && !g.px40s && g.you > g.riv && g.pause > 0 && g.pauseText && g.pauseText[0] === 'ФИНАЛЬНАЯ СИРЕНА' && px40On()) px40End(g, false); return r; };
  var pxBtw0 = between; between = function (ns) { if (px40On()) { if (ns === 3) { if (px40End(G, true)) return; return finish(); } if (ns === 1) return px40Mid(G); }
    // V80: то, о чём потом спросит Шеф, происходит на льду и видно игроку: карточка перед третьим периодом, который команда играет в меньшинстве
    if (M && M.id === 28 && ns === 2 && !SIM && G && !G.daily) { var r28 = pxBtw0(ns); if (G && G.pauseText && G.pauseText[0] === 'СКАМЕЙКА') { G.pause = 4.8; G.pauseText = ['УДАЛЕНИЕ', 'В конце второго периода тебя ударили по рукам после свистка. Ты отмахнулся клюшкой: так, как показывал Король. Судья увидел только тебя. Третий период команда играет в меньшинстве.']; if (typeof uiCardHold === 'function') uiCardHold(); } return r28; }
    return pxBtw0(ns); };
  // V71: серия буллитов кончается, когда исход решён: бросок, который ничего не меняет, не даётся
  var pxSo0 = soResult; soResult = function (sc) { var r = pxSo0(sc), g = G, so = g && g.so; if (so && !g.done && so.n < 3 && Math.abs(so.you - so.riv) > 3 - so.n) { if (so.you > so.riv) g.you++; else g.riv++; g.endHow = ' ПО БУЛЛИТАМ'; g.done = true; g.afterPause = null; if (g.pauseText && g.pauseText[1]) g.pauseText[1] += '. Серия решена: оставшиеся броски счёт не изменят'; } return r; };
  // V77: на карточке «ПРОВОКАЦИЯ» виден второй ход: «УДЕРЖАТЬСЯ». Нажал: герой выдыхает, кольцо фокуса набирается само, удаляют только обидчика.
  // Запасной вариант: обёртки молчат, если такая кнопка уже есть в самой fightDraw движка (ищем слово «УДЕРЖ» в её тексте)
  var PXPB = { x: 70, y: 384, w: 180, h: 44 }, PXFU = null, pxFD0 = fightDraw, pxFT0 = fightTap, pxFS0 = fightStep;
  function pxFightUi() { if (PXFU == null) { var s = ''; try { s = String(pxFD0); } catch (e) {} PXFU = s.indexOf('УДЕРЖ') < 0; } return PXFU; }
  fightDraw = function () { pxFD0(); var g = G, f = g && g.fight, b = PXPB; if (!f || f.ph !== 'prov' || !pxFightUi()) return; var on = !!f.pxHold, ls = typeof lsOf === 'function' && lsOf(M) === 'provok';
    cx.save(); cx.textAlign = 'center'; cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = '#fee761'; cx.fillText(tr('ВРЕМЯ НА РЕШЕНИЕ'), W / 2, 302);
    R(OUT, b.x - 4, b.y - 4, b.w + 8, b.h + 8); R(on ? '#2ce8f5' : '#124e89', b.x, b.y, b.w, b.h); cx.font = '14px "Press Start 2P", monospace'; cx.fillStyle = on ? OUT : '#ffffff'; cx.fillText(tr('УДЕРЖАТЬСЯ'), W / 2, b.y + 8);
    cx.font = '8px "Press Start 2P", monospace'; cx.fillText(tr(on ? 'ВЫДОХ...' : ls ? 'УДАЛЯТ ТОЛЬКО ЕГО' : 'ГОЛОВА ОСТЫНЕТ'), W / 2, b.y + 29); cx.restore(); };
  fightTap = function (q) { var f = G && G.fight, b = PXPB; if (f && f.ph === 'prov' && pxFightUi() && q && q[0] > b.x && q[0] < b.x + b.w && q[1] > b.y && q[1] < b.y + b.h) { if (!f.pxHold) { f.pxHold = true; f.t = Math.max(f.t, 1.7); try { SFX.tap(); } catch (e) {} } return true; } return pxFT0(q); };
  fightStep = function (dt) { var f = G && G.fight; if (f && f.ph === 'prov' && f.pxHold && pxFightUi()) f.calm += dt * 3; return pxFS0(dt); };
  // V66, T13: тренировка путей 2 и 3 («Тишина», «Заточка») идёт так, как обещано на карточке: один герой и ворота. Нет партнёра, выходов 2 в 1, опекуна и его плашки, вратарь не «ждёт бросок».
  // На табло и на льду не счёт, а цель тренировки: идеальные броски из пяти
  // запасной вариант: если в сборке есть родная тренировка «один на льду» (soloOn в lessons-next.js), эти обёртки молчат
  function pxTrn(g) { return typeof soloOn !== 'function' && !SIM && !!g && !!M && !!M.record && M.id > 20 && !g.night && !g.daily; }
  function pxTrnFix(g) { g.shadow = false; g.shadowMsg = 0; if (g.streak > 1) g.streak = 1; g.know = 0; g.playNext = null; g.zoneNext = false; g.ch = null; if (g.mate) g.mate.x = g.mate.x < 160 ? -EX - 70 : W + EX + 70; if (g.defs && g.defs.length) g.defs = []; g.you = g.tops || 0; }
  var pxLT0 = lsTick; lsTick = function (g, dt) { pxLT0(g, dt); if (pxTrn(g)) pxTrnFix(g); };
  var pxLD0 = lsDraw; lsDraw = function (g) { pxLD0(g); if (!pxTrn(g)) return; g.you = g.tops || 0; var n = Math.min(5, g.tops || 0), ok = n >= 5;
    cx.save(); cx.textAlign = 'center'; R(OUT, W / 2 - 116, 6, 232, 22); R(ok ? '#63c74d' : '#262b44', W / 2 - 114, 8, 228, 18); cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = ok ? OUT : '#fee761'; cx.fillText(tr(ok ? 'ЦЕЛЬ ВЗЯТА: 5 ИЗ 5' : 'ИДЕАЛЬНЫХ: ' + n + ' ИЗ 5'), W / 2, 12, 222); cx.restore(); };
  var pxUMD0 = uiMatchDom; uiMatchDom = function () { pxUMD0(); if (typeof soloOn === 'function' || SIM || !M || !M.record || M.id <= 20) return; try { var bd = app.querySelector('.board'), s1 = bd && bd.querySelector('span'), em = bd && bd.querySelector('em'); if (s1 && s1.firstChild && s1.firstChild.nodeType === 3) s1.firstChild.nodeValue = 'ИДЕАЛЬНЫХ'; if (em) em.textContent = 'ЦЕЛЬ: 5'; } catch (e) {} };
  // после тренировок и после матча 40 доверие, раздевалка и репутация не меняются: там нечего судить
  var pxWA0 = worldAfter; worldAfter = function (m, r, n, g) { if (m.record || m.id === 40) { S.last = { id: m.id, d: [], seen: true }; return; } if (m.id === 28) n = Math.min(n, 2); /* V80: после удаления героя тренер не хвалит «голова холодная» */ return pxWA0(m, r, n, g); };
  function pxPl(n, a, b, c) { var k = n % 100, j = n % 10; return k > 10 && k < 15 ? c : j === 1 ? a : j >= 2 && j <= 4 ? b : c; }
  var ROUND = { 37: 'Плей-офф нижней лиги', 39: 'Финал', 55: 'Плей-офф, первый раунд', 56: 'Плей-офф, второй раунд', 57: 'Плей-офф, полуфинал', 58: 'Финал, шестая игра', 60: 'Финал, седьмая игра' };
  // итог матча: какой это раунд и игра; матч 40 без упрёков; тренировка названа тренировкой
  function pxFinFix(x, b) {
    var id = x.id, m = MATCHES[id - 1], se = S.ser && S.ser[id];
    if (ROUND[id]) { var rl = ROUND[id] + (m.series && se ? ' · игра ' + ((m.seriesStart ? m.seriesStart[0] + m.seriesStart[1] : 0) + (se.g || 1)) + ' · счёт в серии ' + se.w + ':' + se.l : ''), ci = b.indexOf('</span>'); if (ci >= 0) b = b.slice(0, ci + 7) + '<p class="note">' + rl + '</p>' + b.slice(ci + 7); }
    if (id === 40) { var q4 = (S.p2 || {}).m40; b = b.replace(/МАТЧ 40 · ПОРАЖЕНИЕ[^<]*/, 'СЕДЬМОЙ МАТЧ · СИРЕНА').replace(/<p class="line">[^<]*<\/p>/, '<p class="line">' + (x.cut === 'ot' ? 'К сирене ты сравнял счёт. В овертайме «Сталевары» убежали втроём, пока ваша пятёрка менялась, и забили первыми. ' : x.cut ? 'За минуту до сирены вы вели. ' + (px40Fwd() ? 'Концовку ты смотрел со скамейки: «Сталевары» забили' : 'Концовку ты доигрывал на льду, в защите. Вас там осталось двое, напарник хромал, и «Сталевары» забили') + px40Goals(+x.cut) + '. ' : '') + 'Финал проигран. ' + (q4 ? 'Во втором периоде, который ты смотрел со скамейки, «Сталевары» забили ' + q4[2] + ' ' + pxPl(q4[2], 'шайбу', 'шайбы', 'шайб') + '. ' : '') + (px40Fwd() ? 'Трибуны стоят. Третий период в защите отстоял Принц.' : 'Трибуны стоят: твой третий период в защите они видели.') + '</p>'); }
    // V71/V72: итог буллитов показывает счёт серии буллитов, а не «1:0»
    if (m.onlySO && x.so) b = b.replace(/<div class="final">[^<]*<small>/, '<div class="final">' + x.so[0] + ' : ' + x.so[1] + '<small>БУЛЛИТЫ · ');
    // V76: после драки в матче-уроке «провокатор» итог не хвалит за холодную голову
    if (id === 26 && x.fought) b = b.replace(/(<b>ЗАЧЕМ ЭТО БЫЛО\.<\/b> )[^<]*/, '$1На зацеп ты ответил ударом: удалили обоих, доверие тренера упало, третьей звезды нет. Второй ход был на той же карточке: «Удержаться». Тогда удаляют только его.');
    // V85: в матче-задании выполненное задание и есть главный результат. Счёт остаётся в статистике
    if (id === 30) { var t30 = x.bs >= 6; b = b.replace(/МАТЧ 30 · (ПОБЕДА|ПОРАЖЕНИЕ)[^<]*/, 'МАТЧ 30 · $1 · ' + (t30 ? 'ЗАДАНИЕ ВЫПОЛНЕНО' : 'ЗАДАНИЕ НЕ ВЫПОЛНЕНО')); if (t30) b = b.replace('class="tag tag--red"', 'class="tag"');
      var l30 = '<p class="line"><b>' + (t30 ? 'ЗАДАНИЕ ВЫПОЛНЕНО.' : 'ЗАДАНИЕ НЕ ВЫПОЛНЕНО.') + '</b> Бросков в полном фокусе: ' + x.bs + ', нужно было шесть. ' + (t30 ? 'Это и был твой результат сегодня: третья звезда за него. ' : 'Третья звезда сегодня была за них. ') + 'Счёт ' + x.you + ':' + x.riv + ' открыли только после сирены' + (x.you > x.riv ? '.' : ': в зачёт сезона идёт он, в зачёт головы идёт задание.') + '</p>', i30 = b.indexOf('</div>', b.indexOf('class="final"'));
      b = b.replace(/<p class="line">[^<]*Посмотри на полосу ниже[^<]*<\/p>/, ''); if (i30 >= 0) b = b.slice(0, i30 + 6) + l30 + b.slice(i30 + 6); }
    // V86: полоса головы лежит под кнопкой «Подробнее о матче», а не «ниже»
    b = b.replace('Посмотри на полосу ниже:', 'Открой «Подробнее о матче» и посмотри на полосу головы:');
    if (m.record) b = b.replace('МАТЧ ' + id + ' · ТРЕНИРОВКА', 'ТРЕНИРОВКА').replace(/(\d+)<small>ИДЕАЛЬНЫХ БРОСКОВ/, function (z, n) { return n + '<small>' + pxPl(+n, 'ИДЕАЛЬНЫЙ БРОСОК', 'ИДЕАЛЬНЫХ БРОСКА', 'ИДЕАЛЬНЫХ БРОСКОВ'); });
    return b;
  }
  // V51: обещанная четвёртая звезда видна на главном экране итога, рядом с тремя
  function pxStar4(b) { return b.indexOf('pxs4') >= 0 ? b : b.replace(/(ЗВЁЗДЫ ДАЮТ ЗА ГОЛОВУ, А НЕ ЗА СЧЁТ<\/h2>[\s\S]*?)<\/section>/, '$1<div class="star on" id="pxs4"><i>★</i><span>Четвёртая звезда: победа над их сильным звеном</span></div></section>'); }
  var pxScr0 = screen; screen = function (t, b, f) { var x = PXF, x4 = PX4; PXF = null; PX4 = 0; if (t === 'ИТОГ' && !SIM && typeof b === 'string') { if (x) b = pxFinFix(x, b); if (x4) b = pxStar4(b); } return pxScr0(t, b, f); };
  // проигранный раунд плей-офф: история идёт дальше, но поражение названо поражением и объяснено
  var LOSTWHY = {
    37: ['ПЛЕЙ-ОФФ НИЖНЕЙ ЛИГИ', '«Малая Медведица» серию проиграла и из плей-офф выбыла. Сезон внизу на этом не кончился: остался матч за третье место. Батя: «Бронза тоже звенит. Потише, но звенит».'],
    55: ['ПЕРВЫЙ РАУНД', 'Серию вы проиграли. Через день лига сняла соперника с плей-офф: в его заявке нашли игрока без права играть. Дальше идут «Сталевары». Батя: «Это подарок. Второго не будет».'],
    56: ['ВТОРОЙ РАУНД', 'Эту игру вы проиграли. Серию команда всё же взяла: решающий матч дома вытащили Малой и Штанга. Твоих очков в том матче нет.'],
    57: ['ПОЛУФИНАЛ', 'Эта игра полуфинала проиграна. В финал «Сталевары» всё равно вышли: решающий матч серии команда взяла без твоих голов. Батя: «В финале ты мне нужен целый».'] };
  function pxLost(id) { var w = LOSTWHY[id]; if (!w || SIM || !S.done[id] || (S.res || {})[id] !== 0) return false; S.pxl = S.pxl || {}; if (S.pxl[id]) return false; S.pxl[id] = 1; save(); pxLog0(id, 'round_lost', {}); view = 'world';
    screen('РАУНД ПРОИГРАН', '<span class="tag tag--red">' + w[0] + '</span><h1 class="h1">РАУНД ПРОИГРАН</h1><p class="lead">' + w[1] + '</p><p class="note">В итоге пути этот раунд останется поражением. Карьеру проиграть нельзя.</p>', '<button class="btn" type="button" data-act="after" data-m="' + id + '">ДАЛЬШЕ ▶</button>'); return true; }
  function pxLostN(a, b) { var n = 0, k; for (k in LOSTWHY) if (+k >= a && +k <= b && S.done[k] && (S.res || {})[k] === 0) n++; return n; }
  // V20: выигранная серия плей-офф отмечена своим экраном, один раз, сразу после итога последней игры
  function pxWon(id) { var m = MATCHES[id - 1], se = S.ser && S.ser[id]; if (SIM || !m || !m.series || !se || !se.over || !S.done[id] || (S.res || {})[id] !== 1 || (S.pxs || {})[id] || se.w < m.series) return false; S.pxw = S.pxw || {}; if (S.pxw[id]) return false; S.pxw[id] = 1; save(); pxLog0(id, 'series_won', { w: se.w, l: se.l }); view = 'world';
    screen('СЕРИЯ ВЗЯТА', '<span class="tag">' + (ROUND[id] || 'ПЛЕЙ-ОФФ').toUpperCase() + '</span><h1 class="h1" style="color:#fee761">СЕРИЯ ВЗЯТА ' + se.w + ':' + se.l + '</h1><p class="lead">Этот раунд плей-офф твоя команда прошла. Счёт в серии ' + se.w + ':' + se.l + ', и команда идёт дальше.</p><p class="note">Победа в серии останется в итоге пути.</p>', '<button class="btn" type="button" data-act="after" data-m="' + id + '">ДАЛЬШЕ ▶</button>'); return true; }
  var pxAft0 = after; after = function (id) { if (pxLost(id) || pxWon(id)) return; return pxAft0(id); };
  // V98: между первым матчем внизу и сценой «Сезон третий» проходит два года. Игрок видит это отдельной заставкой перед сценой 34a (нажатие «pxjump» приходит через p3Act в p3-next.js)
  var PXJ = null, PXJN = false;
  function pxJump() { var f = PXJ; PXJ = null; if (f) f(); else home(); }
  function pxYears(key, go) { if (SIM || key !== '34a' || S.done[34] || (S.sc && S.sc['34a'])) return false; PXJ = go; view = 'world';
    screen('ПРОШЛО ДВА ГОДА', '<span class="tag">«МАЛАЯ МЕДВЕДИЦА»</span><h1 class="h1">ПРОШЛО ДВА ГОДА</h1><p class="lead">Тот матч внизу оказался не последним. Наверх тебя не вернули, и ты отыграл в «Малой Медведице» два сезона. Сейчас идёт третий.</p>', '<button class="btn" type="button" data-act="pxjump">ДАЛЬШЕ ▶</button>'); return true; }
  // ролик нового пути идёт раньше его первой сцены; сцена 40a («после второго периода») идёт внутри матча 40, перед третьим периодом (px40Mid)
  function pxHeld(key) { var id = parseInt(key, 10); return (id === 21 || id === 41) && !S.done[id] && reelWant(id); }
  var pxSW0 = scnWant; scnWant = function (key) { if (key === '40a' || pxHeld(key)) return false; return pxSW0(key); };
  /* V106: метка «новая сцена» зовёт только к сценам последнего сыгранного и ближайшего матча. Сцена матча, который давно позади (например, сцена характера, сложившегося позже), под метку не попадает: она лежит в «Истории» с пометкой «воспоминание» */
  function pxStale(k) { var id = parseInt(k, 10); if (!(id > 20)) return false; var nx = next(), q; if (!nx) { nx = 0; for (q in S.done) if (S.done[q] && +q <= 60) nx = Math.max(nx, +q); nx++; } return id < nx - 1; }
  function pxSNAll() { return pxSN0().filter(function (k) { return !(k === '40a' && !S.done[40]) && !pxHeld(k); }); }
  function pxStaleKeys() { return pxSNAll().filter(pxStale); }
  var pxSN0 = scenesNew; scenesNew = function () { return pxSNAll().filter(function (k) { return !pxStale(k); }); };
  // V22, V23: вопрос Шефа про Штангу (сцена 39a) и ответ героя идут подряд, в рамке той же сцены. Раздевалка меняется только после ответа
  var pxPS0 = playScene; playScene = function (key, done) { if (!PXJN && pxYears(key, function () { PXJN = true; try { playScene(key, done); } finally { PXJN = false; } })) return; if (key === '39a' && pxVouchWait() && next() === 39 && MATCHES[38] && MATCHES[38].id === 39) return pxPS0(key, function () { px39Vouch(function () { save(); if (typeof done === 'function') done(); }); }); return pxPS0(key, done); };
  var pxRun0 = runMatch; runMatch = function (id) {
    // буллиты стартуют раньше, чем движок спрашивает решение перед матчем: спрашиваем его здесь
    if (!SIM && id === 24 && !S.done[24] && !(S.pre && S.pre[24]) && MATCHES[23].pre) return MATCHES[23].pre(function () { runMatch(24); });
    return pxRun0(id); };
  // пока серия не решена или обязательный матч не выигран, история дальше не идёт. После трёх неудач её можно продолжить без этой победы
  var SKIPWHY = {
    39: 'Эти игры ты не вытянул. Шеф посадил тебя на скамейку, и до седьмого матча серию дотащили без тебя. В седьмом матче ты ещё выйдешь.',
    58: 'Шестую игру ты не взял. В третьем периоде Батя оставил тебя на скамейке, и серию сравняло звено Малого. Седьмой матч будет.',
    60: 'Победную шайбу финала забил не ты. Батя выпустил звено Малого, а ты смотрел со скамейки. Кубок общий. Этот гол не твой.' };
  function pxRetry(id) {
    var m = MATCHES[id - 1], se = S.ser && S.ser[id], n = (S.pxf || {})[id] || 0; view = 'world';
    if (m.series && se && !se.over) return screen('СЕРИЯ', '<span class="tag">СЕРИЯ</span><h1 class="h1">СЧЁТ В СЕРИИ ' + se.w + ':' + se.l + '</h1><p class="lead">Серия не решена. Следующая игра ждёт в раздевалке.</p>', '<button class="btn" type="button" data-act="home">ДАЛЬШЕ ▶</button>');
    PXSKIP = n >= 3 && SKIPWHY[id] ? id : 0;
    screen('ЕЩЁ РАЗ', '<span class="tag">' + m.name + '</span><h1 class="h1">ЭТА ИСТОРИЯ ЗДЕСЬ НЕ ЗАКАНЧИВАЕТСЯ</h1><p class="lead">' + (m.retry || 'Этот матч нужно выиграть, чтобы идти дальше. Попыток сколько угодно, карьеру проиграть нельзя.') + '</p>' +
      (PXSKIP ? '<section class="panel"><h2 class="h2">МОЖНО ИДТИ ДАЛЬШЕ</h2><p>Три неудачи подряд. Историю можно продолжить без этой победы. Тогда будет так:</p><p>' + SKIPWHY[id] + '</p><p class="note">В итоге пути этот матч останется поражением.</p></section>' :
        '<p class="note">' + (n >= 2 ? 'Перед следующей попыткой тебе предложат лёгкий режим. Если не выйдет и с ним, историю можно будет продолжить без этой победы.' : 'После двух неудач подряд перед матчем можно включить лёгкий режим.') + '</p>'),
      '<button class="btn" type="button" data-act="home">' + (PXSKIP ? 'ПОПРОБУЮ ЕЩЁ ▶' : 'В РАЗДЕВАЛКУ ▶') + '</button>' + (PXSKIP ? '<button class="btn btn--ghost" type="button" data-act="pxskip">ИДТИ ДАЛЬШЕ БЕЗ ПОБЕДЫ ▶</button>' : ''));
  }
  // нажатие «идти дальше без победы» (приходит через p3Act в p3-next.js)
  function pxSkip() {
    var id = PXSKIP, m = MATCHES[id - 1]; PXSKIP = 0; if (!id || !m || !m.mustWin || S.done[id] || ((S.pxf || {})[id] || 0) < 3) return home();
    S.done[id] = true; S.res = S.res || {}; S.res[id] = 0; S.pxs = S.pxs || {}; S.pxs[id] = 1; if (S.ser && S.ser[id]) S.ser[id].over = true; S.offer = null; S.lrow = 0; S.lp = { id: id, win: 0 }; save(); pxLog0(id, 'px_skip', { n: S.pxf[id] }); after(id);
  }
  // решение после матча: один раз
  function pxPost(id) { var m = MATCHES[id - 1]; if (!m.post || SIM) return false; S.pxp = S.pxp || {}; if (S.pxp[id]) return false; S.pxp[id] = 1; save(); m.post(function () { save(); after(id); }); return true; }
  // после сюжетного матча второго пути: зеркало. Потом подарок славы, если дорос
  function pxAfter(id) {
    if (SIM || pxPath(id) !== 2) return false; var m = MATCHES[id - 1], p = P2(); S.pxm = S.pxm || {};
    if (m.st && !S.pxm[id]) { S.pxm[id] = 1; if (m.fin2) m.fin2(); var v = S.values || [];
      /* V36: зеркало показывается, когда в нём что-то изменилось (черты, ступень славы или есть новость). Если всё как в прошлый раз, экран не повторяется: состояние и так стоит в шапке раздевалки */
      var mk = p.mir.join('') + ':' + (p.g || 0); if (p.mk === mk && !p.gl) { save(); return pxAfter(id); } p.mk = mk; save(); view = 'world';
      screen('ЗЕРКАЛО', '<span class="tag">' + (m.record ? 'ПОСЛЕ ТРЕНИРОВКИ' : 'ПОСЛЕ МАТЧА') + ' · ЗЕРКАЛО</span><h1 class="h1">КТО В ЗЕРКАЛЕ</h1>' +
        (p.gl && (pxLow(id) || id >= 39) ? '<section class="panel panel--hot" id="pxnews"><h2 class="h2">ЧТО ИЗМЕНИЛОСЬ</h2><p class="lead">' + p.gl + '</p></section>' : '') + /* V38: новость (слава ушла, клюшка сломалась, черта вернулась) стоит первой и крупно */
        '<section class="panel"><div class="stats">' + v.map(function (x, i) { return '<span style="color:' + (p.mir[i] ? '#2ce8f5' : '#5a6988') + '">' + esc(x) + '</span><b style="color:' + (p.mir[i] ? '#2ce8f5' : '#5a6988') + '">' + (p.mir[i] ? 'ГОРИТ' : 'ТУСКЛО') + '</b>'; }).join('') + '</div><p>' + mirLine() + '</p></section>' +
        (pxLow(id) || id >= 39 ? '' : '<section class="panel"><h2 class="h2">СЛАВА</h2><div class="meters"><span>СТУПЕНЬ</span>' + gpips(p.g) + '</div>' + (p.gl ? '<p>' + p.gl + '</p>' : '') + '<p>' + gloryLine() + '</p><p class="note">Славу нельзя потратить. Подарки приходят сами.</p></section>'),
        '<button class="btn" type="button" data-act="after" data-m="' + id + '">ДАЛЬШЕ ▶</button>'); p.gl = ''; save(); return true; }
    if (!pxLow(id) && id < 36 && p.gift < p.g && p.gift < GIFTS.length && p.giftAt !== id) { var gf = GIFTS[p.gift]; p.gift++; p.giftAt = id; /* V41: не больше одного подарка после матча, следующий придёт после следующего */ save(); log(id, 'gift', { n: p.gift }); view = 'world';
      screen('ПОДАРОК', '<span class="tag tag--red">СЛАВА · СТУПЕНЬ ' + p.gift + '</span><h1 class="h1" style="color:#fee761">' + gf[0] + '</h1><p class="lead">' + gf[1] + '</p>' +
        '<p class="note">' + (S.p2.kepOut ? ['На пустом шкафчике Кэпа кто-то написал мелом: ', 'Принц, завязывая шнурки: ', 'Массажист, не отрываясь от бинтов: ', 'Принц, проходя мимо: ', 'Вахтёр у служебного входа: '] : ['Кэп, не поднимая головы: ', 'Принц, завязывая шнурки: ', 'Кэп, проходя мимо: ', 'Массажист, не отрываясь от бинтов: ', 'Кэп, уже в дверях: '])[(p.gift - 1) % 5] + gf[2] /* V41: у подарков разные концовки */ + '</p>', '<button class="btn" type="button" data-act="after" data-m="' + id + '">ДАЛЬШЕ ▶</button>'); return true; }
    return false;
  }
  function pxEnd(id) {
    var m = MATCHES[id - 1];
    if (m.pathEnd === 2 && !S.path2) { pathEnd2(); return true; }
    if (m.pathEnd === 3 && !S.path3) { pathEnd3(); return true; }
    return false;
  }
  // победы считаются только в сыгранных матчах: тренировки и матчи, перепрыгнутые набором тестера, в счёт не идут
  function pxStat(a, b) { var st = 0, w = 0, n = 0, all = 0, k, i, mr = S.mr, rs = S.res || {}, sk = S.pxs || {}; for (k in S.stars) if (+k >= a && +k <= b) st += S.stars[k];
    var rec = 0; for (i = a; i <= b; i++) { if (MATCHES[i - 1].record) { rec++; continue; } all++; var pl = mr ? !!mr[i] : !!S.done[i] && rs[i] != null; if (pl || sk[i]) { n++; if (pl && rs[i] === 1 && !sk[i]) w++; } }
    return [w, st, n, all, rec]; }
  function pxStarLbl(q) { return q[4] ? 'Звёзд за голову (матчи и тренировка)' : 'Звёзд за голову'; } /* V8: победы считаются по матчам, звёзды по матчам и тренировке: подписи говорят это прямо */
  function pxStatRow(q) { return '<span>' + (q[4] ? 'Побед в матчах' : 'Побед') + '</span><b>' + q[0] + ' из ' + q[2] + '</b>' + (q[2] < q[3] ? '<span>Матчей не сыграно</span><b>' + (q[3] - q[2]) + '</b>' : ''); }
  function pathEnd2() {
    var p = P2(), q = pxStat(21, 40), sk = S.pxs || {}, lit = p.mir.filter(function (x) { return x; }).length, an = p.anya >= 3 ? 'Аня ждала у служебного входа. Там же, где после буллитов.' : p.anya >= 1 ? 'Ночью Аня написала первой.' : 'У служебного входа никого не было. Дед снял после первого гудка.';
    S.path2 = { cup: false, lit: lit }; save(); log(40, 'path_end', { sc: lit }); view = 'world';
    var vq = p.vouch, full = pxEndN() > 40;
    screen('ИТОГ ПУТИ', '<span class="tag tag--red">ПУТЬ 2 ПРОЙДЕН</span><div class="final" style="color:#fee761">ПУТЬ 2<small>ГЕРОЙ · ИТОГ ПУТИ</small></div><h1 class="h1">ФИНАЛ БЕЗ КУБКА</h1><p class="lead">Седьмой матч проигран. ' + (p.back === 1 ? 'В защиту ты попросился сам. ' : p.back === 0 ? 'Ты остался в нападении и искал свой гол. ' : '') + (lit === 3 ? 'Со льда ты ушёл тем, кем когда-то вышел. ' : lit ? 'Часть себя ты на этом льду вернул. ' : 'Себя ты на этом льду пока не нашёл. ') + an + '</p>' +
      '<section class="panel"><div class="stats">' + pxStatRow(q) + '<span>' + pxStarLbl(q) + '</span><b>' + q[1] + ' из 60</b><span>Черт горит</span><b>' + lit + ' из 3</b></div>' +
      (pxLostN(21, 40) ? '<p>Плей-офф внизу «Малая Медведица» проиграла.</p>' : '') + (sk[39] ? '<p>До седьмого матча финала команда дошла без твоих побед.</p>' : '') + '</section>' +
      '<section class="panel"><h2 class="h2">ЧТО ДАЛЬШЕ</h2><p>' + 'Штанга остался внизу. ' + (vq === 2 ? 'Шефу ты сказал про него правду, и он это слышал. Но в автобус сел ты.' : vq === -1 ? 'Шефу ты назвал его обычным, и он это слышал.' : vq === 0 ? 'Когда Шеф спросил про него, ты промолчал. Он стоял в дверях и видел.' : 'Наверх уехал ты, а не он.') + ' Этот долг едет с тобой.</p><p>' +
      (full ? 'Дальше третий путь, «Легенда». Он начинается через три года: другой клуб, другая раздевалка, другой ты.' : 'Путь 2 пройден. Третий путь, «Легенда», ещё в работе: раздевалка пока остаётся прежней.') + '</p></section>',
      '<button class="btn" type="button" data-act="' + (full ? 'px3reel">ПУТЬ 3 · ЧЕРЕЗ ТРИ ГОДА ▶' : 'home">В РАЗДЕВАЛКУ ▶') + '</button>');
  }
  // V11: переход в путь 3 обозначен: с итога пути игрок попадает в ролик «Три года», и раздевалку видит уже новую (нажатие приходит через p3Act в p3-next.js)
  function px3Reel() { if (typeof reelWant === 'function' && reelWant(41)) return reelGo(41, function () { home(); }); home(); }
  function pathEnd3() {
    var q = pxStat(41, 60), p3 = P3(), ml = malLv(), sk = S.pxs || {}, ln = pxLostN(41, 60); S.path3 = { cup: true, mal: ml }; save(); log(60, 'path_end', { sc: 1 }); view = 'world';
    screen('ИТОГ ПУТИ', '<span class="tag">ПУТЬ 3 · ЛЕГЕНДА · ИТОГ</span><h1 class="h1">КУБОК</h1><p class="lead">Легендой в этой истории был не ты. Ею был старик с блокнотом.' + (sk[60] ? ' Победную шайбу финала забил не ты. Кубок от этого не легче.' : '') + '</p>' +
      '<section class="panel"><div class="stats">' + pxStatRow(q) + '<span>' + pxStarLbl(q) + '</span><b>' + q[1] + ' из 60</b><span>Доверие Малого (твои решения)</span><b>' + ml + ' из 5</b></div>' +
      (ln ? '<p>Проиграно раундов плей-офф: ' + ln + '. Дальше команду вели другие.</p>' : '') + (sk[58] ? '<p>Шестую игру финала команда взяла без тебя.</p>' : '') + '</section>' +
      '<section class="panel"><h2 class="h2">МАЛОЙ</h2><p>' + (ml >= 5 ? 'После сирены Малой подъехал сначала к тебе, потом к кубку: «Дальше я сам. Но вы смотрите».' : ml >= 2 ? 'Малой нашёл тебя в пустой раздевалке: «Я понял не всё, что вы говорили. Но запомнил всё».' : 'Малой поднял кубок и искал глазами трибуны, а не тебя. Время у вас ещё есть.') + '</p>' +
      (p3.cap ? '<p>' + (p3.stood ? 'Слово капитана сдержано: на собрании ты встал первым.' : 'Слово капитана ещё за тобой: на собрании за Малого встал Батя.') + '</p>' : '') + '</section>' +
      (typeof p3Sum === 'function' ? p3Sum() : '') + '<section class="panel"><h2 class="h2">ЧТО ДАЛЬШЕ</h2><p>Три пути пройдены. Ты доиграл ещё четыре сезона и вернулся в Ледогорск. Каток «Северного Ветра» стоял без тренера. Ты взял свисток.</p><p>В раздевалке появилась кнопка «Дед»: прошло двадцать лет, и теперь растишь ты.</p></section>',
      '<button class="btn" type="button" data-act="home">ДАЛЬШЕ ▶</button>');
  }
  // блокнот Деда: пять-семь записей о том, что выбрал сам игрок за три пути
  function dedBook() {
    var d = S.dec || {}, p = P2(), q = P3(), L = [], k, m3 = '', has3 = false;
    for (k in d) if (k.indexOf('3:') === 0) { has3 = true; m3 += d[k]; }
    if (has3) L.push(m3.indexOf('МОЯ') >= 0 ? 'Сказал: моя. При всех. В шестнадцать я так не умел.' : 'Ошибся и промолчал. Ничего. Заговорит.');
    L.push(String(d['23:shoot'] || '').indexOf('ЭФИР') >= 0 || p.g >= 4 ? 'Обложка, автобусы, эфир. Я ушёл после второго периода. Смотреть было больно.' : 'Его тащат на обложки, он упирается. Упирается плохо. Но упирается.');
    L.push(p.kep === 'tried' ? 'За него встал капитан. Он открыл рот. Не успел. Но открыл.' : 'Промолчал, когда за него встал капитан. Я на его месте тоже промолчал. Сорок лет жалею.');
    if (p.king) L.push('Привёз Королю чайник. Вот за это я его и взял.');
    if (p.back === 1) L.push('В финале сам попросился в защиту. В газетах про это не написали. Я записал.');
    L.push(p.vouch === 2 ? 'Сказал про друга правду. А в автобус сел сам. Я знаю этот страх. Я с ним прожил сорок лет.' : p.vouch === -1 ? 'Назвал друга обычным, чтобы поехать самому. Я знаю этот страх. Я с ним прожил сорок лет.' : 'Испугался и не назвал друга. Я знаю этот страх. Я с ним прожил сорок лет.');
    L.push('Сам предложил отдать половину денег. Никто не подсказывал. Я спрашивал у Кэпа дважды.');
    if ((S.di || {}).poster === 0) L.push('Сам попросил снять афиши со своим прозвищем. Вот теперь верю.');
    if ((S.di || {}).cover === 2) L.push('Мальчишку позвали на обложку. Не запретил. Рассказал про свою.');
    if (q.stood) L.push('Встал за мальчишку. Как когда-то встали за него. Круг закрылся.');
    while (L.length > 6) L.shift();
    var chk = typeof chrNow === 'function' ? chrNow() : null; if (chk) L.push(CHR[chk].ded);
    L.push('Научился останавливаться. Теперь пусть научит. Спросить у него ещё раз: кто ты, когда шайбы у тебя нет?');
    log(59, 'ded_book', { n: L.length }); view = 'world';
    screen('БЛОКНОТ ДЕДА', '<span class="tag">КОНЬКИ НАТОЧЕНЫ · ТЫ ОТКРЫВАЕШЬ БЛОКНОТ</span><h1 class="h1">БЛОКНОТ ДЕДА</h1><p class="lead">Почерк мелкий, с нажимом. Про голы тут ничего нет. Только про то, что ты выбирал.</p>' +
      '<section class="panel" style="background:#ead4aa;color:#181425;border-color:#b86f50">' + L.map(function (x, i) { return '<p style="color:#181425;margin:0 0 12px;' + (i === L.length - 1 ? 'font-weight:bold' : '') + '">' + esc(x) + '</p>'; }).join('') + '</section>',
      '<button class="btn" type="button" data-act="after" data-m="59">ЗАКРЫТЬ БЛОКНОТ ▶</button>');
  }
  // решение перед матчем задаётся один раз: у пройденного матча (переигровка, набор тестера) оно не повторяется и ничего не меняет
  function pxM(o) { story2(o); var m = MATCHES[MATCHES.length - 1]; if (m.id !== MATCHES.length) throw new Error('номер матча ' + m.id); m.myTeam = m.myTeam || (m.id > 40 ? PX_NEW : pxLow(m.id) ? PX_LOW : PX_TOP);
    if (m.pre) { var pre0 = m.pre; m.pre = function (done) { if (S.done[m.id] && !SIM) return done(); pre0(done); }; } return m; }
  /* ---------- два мультика между путями: «Семь лет» перед матчем 21 и «Три года» перед матчем 41. Идут на движке пролога ---------- */
  var REEL1 = [
    ['ЧЕТЫРЕ СЕЗОНА', ['Ещё четыре сезона у Деда. Шкафчик у окна так и остался твоим. Там по-прежнему дует.']],
    ['БАТЯ', ['На третий год Батя неудачно упал у борта. Врачи сказали прямо: играть он больше не будет.', 'Через месяц он пришёл на тренировку с конусами под мышкой. Сказал: кто-то же должен их носить.']],
    ['ВОКЗАЛ', ['В двадцать один ты уезжаешь во взрослый хоккей. Дед провожает молча.', 'Уже у вагона говорит: «Звони, когда проиграешь. Когда выиграешь, я и так узнаю».', 'В вагоне приходит сообщение от Ани. Она уехала учиться в другой город и пишет рассказы. Тебе присылает первому.']],
    ['МАЛАЯ МЕДВЕДИЦА', ['Команда тут попроще, автобус у неё с характером. Зато рядом Штанга, а на скамейке сидит Батя с конусами.', 'Три сезона вы играете в одном звене. Ты отдаёшь, он бросает. Иногда даже попадает.']],
    ['ЗВОНОК', ['Звонят сверху, из «Звезды Столицы». Зовут одного.', 'Штанга узнаёт первым и обнимает тебя так, что трещит экипировка. «Ты там за двоих играй. Я тут за двоих поору».']],
    ['ДВЕРЬ', ['Тебе двадцать четыре. Про тебя уже никто не скажет «не дорастёт». Теперь вопрос другой: кем ты там станешь.']]],
    REEL2 = [
    ['ПУСТАЯ АФИША', ['Летом тебя сняли с афиш. Ты заметил это не сразу. Через неделю понял, что тебе так спокойнее.']],
    ['КОНТРАКТ', ['Контракт со «Звездой Столицы» у тебя ещё на три года. Можно было попроситься в другой клуб.', 'Ты решил иначе: что подписал, то доиграю.']],
    ['ВЕДРО', ['Три сезона ты выходишь на лёд первым и уходишь последним. Кубка у тебя нет, обложек тоже.', 'Король однажды говорит: «Ты стал скучный, как Кэп». Ты отвечаешь: «Спасибо».']],
    ['КЭП', ['Кэп закончил в ту же весну, без кубка. Через месяц ему позвонили «Сталевары», те самые, что взяли у вас финал: приходите строить команду.', 'Теперь он спортивный директор. Первым делом он едет в «Малую Медведицу» за тренером, который умеет носить конусы с умным лицом.']],
    ['ШТАНГА', ['Штанге ты пишешь на каждый день рождения.', 'Он отвечает: «Спасибо». Одно слово, без восклицательных знаков.']],
    ['ЗВОНОК', ['Тебе тридцать. Контракт закончился вчера. Утром звонит незнакомый номер.', '«Это Кэп. Приезжай. Ведро возьми своё».']]],
    REEL3 = [
    ['ПОСЛЕДНЯЯ АТАКА', ['Идёт последняя атака финала. Шайба у Малого, и он смотрит на тебя.', 'Малой отдаёт тебе.']],
    ['ПАС', ['Штанга открыт. Этот пас ты должен ему с того дня в «Малой Медведице».', 'Ты отдаёшь Штанге.']],
    ['ШТАНГА', ['Он бросает и попадает в штангу. Как всегда.']],
    ['ОТСКОК', ['Шайба отскакивает прямо на тебя, и ты бьёшь в касание.', 'Гол.']],
    ['СИРЕНА', ['Штанга: «Я попал в штангу. В финале. Запишите это на кубке».', 'Ты: «Без твоей штанги гола бы не было».', 'Штанга: «С „Малой Медведицы“ я ждал этого паса. Оказалось, ждал я отскока».', 'Малой: «А начал всё я. Это тоже запишите».']]];
  function reelWant(id) { if (SIM || (navigator.webdriver && !window.__scenes)) return false; var t = S.tips || {}; return (id === 21 && !t.reel1 && !S.done[21]) || (id === 41 && !t.reel2 && !S.done[41]) || (id === 60 && !t.reel3 && !!S.done[60] && !(S.pxs && S.pxs[60])); }
  function reelGo(id, done) { var n = id === 21 ? 1 : id === 41 ? 2 : 3; proPlay(done, 'reel' + n, n === 1 ? REEL1 : n === 2 ? REEL2 : REEL3, function (c, si, bi, t, bt) { reelPaint(n, c, si, bi, t, bt); }); }
  function reelPaint(n, c, si, bi, t, bt) {
    var i, INK = '#181425', man = SCENE.man, CS = SCENE.cast, YOU = { shirt: n === 1 && si < 3 ? '#e43b44' : n === 1 && si < 5 ? '#feae34' : '#2ce8f5', hair: '#b86f50' }, blink = t % 3.4 < 0.14, R = n === 1 ? REEL1 : n === 2 ? REEL2 : REEL3;
    function B(cl, x, y, w, h) { c.fillStyle = cl; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function Al(cl, a, x, y, w, h) { c.globalAlpha = a; B(cl, x, y, w, h); c.globalAlpha = 1; }
    function fig(x, y, z, o) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(z, z); man(c, 0, 0, o); c.restore(); }
    function who(k, x, y, z, o) { var b = CS[k] || {}, q = { shirt: b.shirt, hair: b.hair, beard: b.beard, stubble: b.stubble, art: b.art, skin: b.skin }; for (var a in o) q[a] = o[a]; fig(x, y, z, q); }
    function me(x, y, z, o) { var q = { shirt: YOU.shirt, hair: YOU.hair, blink: blink }; for (var a in o) q[a] = o[a]; fig(x, y, z, q); }
    function glow(x, y, r, col) { var g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    function T(tx, x, y, col, sz) { c.font = (sz || 8) + 'px "Press Start 2P", monospace'; c.fillStyle = col; c.fillText(tr(tx), x, y); }
    function room() { B('#3e2731', 0, 0, 320, 170); for (i = 0; i < 6; i++) { B(INK, 8 + i * 52, 30, 46, 124); B('#b86f50', 10 + i * 52, 32, 42, 120); B('#8a4836', 10 + i * 52, 32, 42, 6); } B('#3a4466', 0, 170, 320, 110); B('#2f3655', 0, 170, 320, 4); }
    function bench(y) { B(INK, 30, y, 260, 10); B('#b86f50', 32, y + 1, 256, 7); B(INK, 50, y + 10, 6, 26); B(INK, 264, y + 10, 6, 26); }
    function snow(k) { for (i = 0; i < k; i++) { var fy = (t * (24 + (i % 5) * 9) + i * 37) % 290, fx = (i * 67 + Math.sin(t * 1.3 + i) * 10 + t * 8) % 330; Al('#ffffff', 0.55 + (i % 3) * 0.2, fx, fy, 2, 2); } }
    function phone(x, y, w, h, on) { B(INK, x, y, w, h); B(on ? '#124e89' : '#262b44', x + 3, y + 6, w - 6, h - 14); B('#5a6988', x + w / 2 - 3, y + h - 6, 6, 3); }
    function star(x, y, k, col) { B(col, x - k, y - 3 * k, 2 * k, 6 * k); B(col, x - 3 * k, y - k, 6 * k, 2 * k); B(col, x - 2 * k, y - 2 * k, 4 * k, 4 * k); }
    function bucket(x, y) { B(INK, x, y, 26, 24); B('#8b9bb4', x + 2, y + 2, 22, 20); B('#5a6988', x + 2, y + 2, 22, 4); for (var q = 0; q < 3; q++) B(INK, x + 5 + q * 6, y - 2, 5, 3); }
    c.imageSmoothingEnabled = false; c.textBaseline = 'top'; c.textAlign = 'center'; B('#0e0c18', 0, 0, 320, 280);
    if (n === 3) { var MA = [96, 204], ME = [186, 158], SH = [226, 132], PO = [190, 50], GL = [176, 44], pk, u, hit = false, goal = false;
      function lerp(a, b, v) { v = Math.max(0, Math.min(1, v)); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; }
      B('#262b44', 0, 0, 320, 26); for (i = 0; i < 40; i++) B(['#e43b44', '#feae34', '#2ce8f5', '#ffffff'][i % 4], 4 + i * 8, 6 + (i % 3) * 5 + (si >= 3 && bi >= 1 ? Math.round(Math.abs(Math.sin(t * 8 + i)) * 3) : 0), 5, 5);
      B('#dfe9f5', 0, 26, 320, 254); B('#e43b44', 0, 60, 320, 2); c.strokeStyle = '#3b55b8'; c.lineWidth = 2; c.beginPath(); c.arc(160, 62, 34, 0, 3.15); c.stroke();
      B(INK, 128, 30, 64, 4); B(INK, 128, 30, 4, 26); B(INK, 188, 30, 4, 26); for (i = 0; i < 7; i++) Al('#8b9bb4', 0.6, 134 + i * 8, 34, 1, 22);
      if (si === 0) pk = bi < 1 ? MA : lerp(MA, ME, bt / 0.6); else if (si === 1) pk = bi < 1 ? ME : lerp(ME, SH, bt / 0.6);
      else if (si === 2) { u = (t - 0.9) / 0.35; pk = t < 0.9 ? SH : lerp(SH, PO, u); hit = u >= 1; }
      else if (si === 3) { if (bi < 1) pk = lerp(PO, ME, (t - 0.3) / 0.5); else { pk = lerp(ME, GL, bt / 0.3); goal = bt > 0.3; } }
      else pk = null;
      var jo = si === 4 || goal, jy = jo ? Math.abs(Math.sin(t * 6)) * 4 : 0;
      fig(144, 34, 1.4, { shirt: '#fee761', hair: '#181425', emo: goal || si === 4 ? 'sad' : 'stern' });
      if (si === 4) { who('mal', 104, 120 - jy, 2.4, { shirt: YOU.shirt, emo: 'joy', arm: 'up' }); me(140, 120, 2.4, { emo: 'joy' }); who('sht', 176, 120 - jy, 2.4, { emo: 'joy', arm: 'up', emote: 'laugh' }); }
      else { who('mal', 46, 150, 1.8, { shirt: YOU.shirt, emo: jo ? 'joy' : 'norm', arm: jo ? 'up' : null }); me(136, 104 - jy, 1.8, { emo: jo ? 'joy' : 'stern', arm: jo ? 'up' : null }); who('sht', 240, 80, 1.8, { shirt: YOU.shirt, emo: jo ? 'joy' : hit ? 'wow' : 'stern', arm: jo ? 'up' : null });
        T('МАЛОЙ', 60, 208, '#3a4466'); T('ТЫ', 150, 162, '#3a4466'); T('ШТАНГА', 256, 138, '#3a4466'); }
      if (pk) { glow(pk[0], pk[1], 14, 'rgba(254,231,97,.7)'); B(INK, pk[0] - 5, pk[1] - 3, 10, 6); B('#5a6988', pk[0] - 4, pk[1] - 2, 8, 1); }
      if (hit && si === 2) { var ft = u - 1; if (ft < 1.2) { c.globalAlpha = Math.max(0, 1 - ft / 1.2); for (i = 0; i < 8; i++) B('#fee761', PO[0] + Math.cos(i * 0.8) * (6 + ft * 26), PO[1] + Math.sin(i * 0.8) * (6 + ft * 26), 3, 3); c.globalAlpha = 1; } T('ДЗЫНЬ', 232, 44, '#e43b44'); }
      if (goal) { Al('#fee761', 0.35 + Math.abs(Math.sin(t * 9)) * 0.3, 132, 34, 56, 22); T('ГОЛ!', 72, 36, '#e43b44', 16); } }
    else if (n === 1 && si === 0) { room();
      for (i = 0; i < 4; i++) { var ap = Math.max(0, Math.min(1, t * 1.2 - i * 0.7)); if (ap <= 0) continue; c.globalAlpha = ap; B(INK, 10 + i * 63, 54, 58, 46); B('#ead4aa', 12 + i * 63, 56, 54, 42); c.globalAlpha = 1;
        if (ap > 0.5) { fig(16 + i * 63, 66, 0.8, { shirt: '#3b55b8', hair: '#262b44' }); fig(46 + i * 63, 66, 0.8, { shirt: '#3b55b8', hair: '#feae34' }); me(31 + i * 63, 66 - i * 2, 0.8 + i * 0.07, { emo: 'joy' }); T(String(17 + i), 39 + i * 63, 102, '#fee761'); } }
      B('#8fb8d8', 268, 40, 44, 60); B(INK, 289, 40, 2, 60); B(INK, 268, 69, 44, 2); for (i = 0; i < 5; i++) Al('#ffffff', 0.5, 250 - ((t * 30 + i * 22) % 60), 60 + i * 9, 8, 1);
      bench(214); me(236, 150, 2.4, { emo: 'smirk', pose: 'sit' }); }
    else if (n === 1 && si === 1) { room(); bench(206);
      B(INK, 118, 186, 84, 22); B('#e43b44', 120, 188, 80, 18); B('#9e2835', 120, 200, 80, 6); T('К', 160, 191, '#ffffff');
      if (bi >= 1) { var wx = 330 - Math.min(1, bt / 1.6) * 120; who('bat', wx, 122, 2.4, { emo: 'smirk' }); for (i = 0; i < 3; i++) { B(INK, wx - 22, 176 - i * 9, 22, 9); B('#feae34', wx - 20 + i * 2, 177 - i * 9, 18 - i * 4, 7); } }
      else glow(160, 190, 90, 'rgba(254,231,97,.14)'); }
    else if (n === 1 && si === 2) { var sk = c.createLinearGradient(0, 0, 0, 200); sk.addColorStop(0, '#181425'); sk.addColorStop(1, '#3a2f55'); c.fillStyle = sk; c.fillRect(0, 0, 320, 210);
      B(INK, 110, 70, 230, 120); B('#265c42', 112, 72, 226, 116); B('#193c3e', 112, 72, 226, 12); for (i = 0; i < 3; i++) { B(INK, 190 + i * 50, 96, 36, 34); B('#fee761', 192 + i * 50, 98, 32, 30); } B(INK, 126, 92, 44, 96); B('#3a4466', 128, 94, 40, 94); glow(210, 112, 60, 'rgba(254,231,97,.2)');
      B('#5a6988', 0, 190, 320, 90); B('#8b9bb4', 0, 190, 320, 4); B('#5a6988', 40, 60, 3, 132); B('#fee761', 32, 56, 18, 5); glow(41, 66, 70, 'rgba(254,231,97,.28)');
      who('ded', 40, 128, 2.4, { emo: 'stern', pose: 'cross', beard: true, blink: (t + 1) % 3 < 0.12 }); me(bi >= 1 ? 134 : 104, 128, 2.4, { emo: bi >= 1 ? 'smirk' : 'sad' }); B(INK, bi >= 1 ? 118 : 88, 186, 26, 18); B('#9e2835', bi >= 1 ? 120 : 90, 188, 22, 14); snow(40); }
    else if (n === 1 && si === 3) { var sk3 = c.createLinearGradient(0, 0, 0, 180); sk3.addColorStop(0, '#124e89'); sk3.addColorStop(1, '#feae34'); c.fillStyle = sk3; c.fillRect(0, 0, 320, 190);
      for (i = 0; i < 5; i++) { var tx = 340 - ((t * 40 + i * 90) % 440); B('#193c3e', tx, 120, 10, 70); B('#265c42', tx - 12, 96, 34, 40); } B('#3a4466', 0, 190, 320, 90); for (i = 0; i < 6; i++) B('#fee761', 320 - ((t * 160 + i * 70) % 400), 232, 30, 4);
      var bb = Math.round(Math.sin(t * 9) * 1.5); B(INK, 50, 104 + bb, 220, 96); B('#feae34', 52, 106 + bb, 216, 92); B('#f77622', 52, 162 + bb, 216, 36); for (i = 0; i < 4; i++) { B(INK, 64 + i * 50, 116 + bb, 40, 38); B('#8fb8d8', 66 + i * 50, 118 + bb, 36, 34); }
      c.save(); c.beginPath(); c.rect(52, 106 + bb, 216, 46); c.clip(); me(72, 120 + bb, 1.6, { emo: 'joy' }); who('sht', 122, 120 + bb, 1.6, { emo: 'joy', emote: t % 2 < 1 ? 'laugh' : null }); if (bi >= 1) who('bat', 222, 120 + bb, 1.6, { emo: 'smirk' }); c.restore();
      T('МАЛАЯ МЕДВЕДИЦА', 160, 172 + bb, '#181425'); B(INK, 80, 192 + bb, 30, 30); B('#5a6988', 86, 198 + bb, 18, 18); B(INK, 210, 192 + bb, 30, 30); B('#5a6988', 216, 198 + bb, 18, 18); for (i = 0; i < 4; i++) Al('#c0cbdc', 0.5 - i * 0.1, 30 - i * 12 - (t * 30) % 12, 190 - i * 6, 10, 8); }
    else if (n === 1 && si === 4) { room(); bench(214);
      if (bi < 1) { var rg = (t * 1.4) % 1; phone(136, 150, 48, 70, true); star(160, 180, 3, '#fee761'); c.strokeStyle = 'rgba(254,231,97,' + (1 - rg).toFixed(2) + ')'; c.lineWidth = 2; c.strokeRect(126 - rg * 20, 140 - rg * 20, 68 + rg * 40, 90 + rg * 40); T('ЗВЕЗДА СТОЛИЦЫ', 160, 118, '#fee761'); }
      else { var hj = Math.abs(Math.sin(bt * 5)) * 4; me(136, 138, 2.4, { emo: 'wow' }); who('sht', 166, 138 - hj, 2.4, { emo: 'joy', arm: 'up', emote: 'laugh' }); } }
    else if (n === 1 && si === 5) { B('#181425', 0, 0, 320, 210); for (i = 0; i < 20; i++) B('#ffffff', (i * 53) % 320, (i * 29) % 50, 1, 1);
      B(INK, 30, 40, 260, 170); B('#262b44', 32, 42, 256, 168); B(INK, 60, 50, 200, 26); T('ЗВЕЗДА СТОЛИЦЫ', 160, 59, '#fee761'); star(160, 100, 2, '#fee761'); glow(160, 100, 80, 'rgba(254,231,97,.16)');
      B(INK, 104, 118, 112, 92); B('#8fb8d8', 106, 120, 108, 90); B(INK, 159, 120, 2, 90); Al('#ffffff', 0.25, 112, 124, 14, 82);
      c.globalAlpha = 0.35; me(172, 140, 2.2, { emo: 'norm' }); c.globalAlpha = 1; B('#5a6988', 0, 210, 320, 70); B('#8b9bb4', 0, 210, 320, 3);
      var px = -30 + Math.min(1, t / 3) * 150; me(px, 150, 2.6, { emo: 'stern' }); B(INK, px - 18, 214, 28, 20); B('#9e2835', px - 16, 216, 24, 16); }
    else if (n === 2 && si === 0) { B('#262b44', 0, 0, 320, 200); for (i = 0; i < 8; i++) B('#1c1a2e', i * 44, 0, 2, 200); B('#5a6988', 0, 200, 320, 80); B('#8b9bb4', 0, 200, 320, 3);
      var dr = Math.min(1, t / 3.5), py = 44 + dr * 70, rot = dr * 0.5; B('#3a4466', 108, 40, 104, 134); c.save(); c.translate(160, py + 60); c.rotate(rot); B(INK, -50, -64, 100, 128); B('#fee761', -48, -62, 96, 124); B('#e43b44', -48, 20, 96, 42); c.textAlign = 'center'; T('МЕТЕОР', 0, 34, '#ffffff'); fig(-12, -50, 2.2, { shirt: '#2ce8f5', hair: '#b86f50', emo: 'joy', arm: 'up' }); c.restore();
      B(INK, 236, 96, 4, 106); B(INK, 262, 96, 4, 106); for (i = 0; i < 5; i++) B(INK, 236, 110 + i * 20, 30, 3); fig(238, 62, 2, { shirt: '#5a6988', hair: '#262b44', emo: 'norm', arm: 'up' }); }
    else if (n === 2 && si === 1) { B('#3e2731', 0, 0, 320, 150); B('#8fb8d8', 220, 24, 70, 70); B(INK, 254, 24, 2, 70); B('#3a4466', 0, 150, 320, 130);
      B(INK, 40, 168, 240, 14); B('#b86f50', 42, 170, 236, 10); B(INK, 60, 182, 8, 60); B(INK, 252, 182, 8, 60);
      B(INK, 128, 128, 74, 44); B('#f4f4f4', 130, 130, 70, 40); for (i = 0; i < 5; i++) B('#8b9bb4', 136, 136 + i * 6, 50 - (i % 2) * 12, 1); if (bi >= 1) { var sg = Math.min(1, bt / 0.8); B('#3b55b8', 160, 162, Math.round(30 * sg), 2); B(INK, 162 + 30 * sg, 150, 3, 14); }
      T('3 ГОДА', 165, 116, '#fee761'); me(72, 108, 2.4, { emo: bi >= 1 ? 'stern' : 'sad', pose: 'sit' }); star(256, 60, 2, '#fee761'); }
    else if (n === 2 && si === 2) { B('#262b44', 0, 0, 320, 90); for (i = 0; i < 5; i++) B('#1c1a2e', 0, 14 + i * 16, 320, 2); B('#c0cbdc', 0, 88, 320, 8); B('#dfe9f5', 0, 96, 320, 184); B('#e43b44', 0, 150, 320, 2); c.strokeStyle = '#3b55b8'; c.lineWidth = 2; c.beginPath(); c.arc(160, 190, 44, 0, 6.3); c.stroke();
      var left = Math.max(0, 9 - Math.floor(t * 1.4)); for (i = 0; i < left; i++) { B(INK, 40 + (i * 73) % 250, 130 + (i * 41) % 120, 8, 4); }
      var hx = 120 + Math.sin(t * 0.8) * 60; me(hx, 150, 2.4, { emo: 'norm' }); bucket(hx + 44, 214);
      if (bi >= 1) { who('kor', 262, 30, 2, { emo: 'smirk' }); B('#c0cbdc', 250, 84, 60, 12); } }
    else if (n === 2 && si === 3) { room(); bench(214); B(INK, 132, 36, 56, 116); B('#262b44', 134, 38, 52, 112); B(INK, 158, 44, 4, 8);
      B(INK, 140, 52, 40, 44); B('#3a4466', 142, 54, 36, 40); T('К', 160, 66, '#ffffff'); bucket(196, 190);
      if (bi >= 1) { B(INK, 58, 96, 204, 34); B('#f77622', 60, 98, 200, 30); T('СТАЛЕВАРЫ', 160, 109, '#181425'); who('kep', 60, 138, 2.4, { emo: 'norm' }); who('bat', 232, 138, 2.4, { emo: 'smirk' }); } }
    else if (n === 2 && si === 4) { B('#181425', 0, 0, 320, 280); phone(84, 14, 152, 252, true); c.textAlign = 'left';
      B('#3a4466', 150, 44, 74, 22); T('!!!!!!!!', 154, 51, '#fee761'); T('3 ГОДА НАЗАД', 108, 74, '#5a6988');
      B('#265c42', 98, 100, 110, 22); T('С ДНЁМ РОЖДЕНИЯ!', 100, 107, '#ffffff', 6);
      if (bi >= 1) { B('#3a4466', 150, 132, 74, 22); T('Спасибо', 156, 139, '#c0cbdc'); B('#265c42', 98, 168, 110, 22); T('С ДНЁМ РОЖДЕНИЯ!', 100, 175, '#ffffff', 6); if (bt > 1) { B('#3a4466', 150, 200, 74, 22); T('Спасибо', 156, 207, '#c0cbdc'); } }
      c.textAlign = 'center'; }
    else { B('#3e2731', 0, 0, 320, 150); B('#feae34', 220, 24, 70, 70); B(INK, 254, 24, 2, 70); glow(255, 60, 110, 'rgba(254,174,52,.25)'); B('#3a4466', 0, 150, 320, 130);
      B(INK, 40, 168, 240, 14); B('#b86f50', 42, 170, 236, 10); B(INK, 60, 182, 8, 60); B(INK, 252, 182, 8, 60);
      var sh = bi < 1 ? Math.round(Math.sin(t * 40) * 1.5) : 0, rr = (t * 1.4) % 1; phone(140 + sh, 108, 40, 60, true); if (bi < 1) { c.strokeStyle = 'rgba(44,232,245,' + (1 - rr).toFixed(2) + ')'; c.lineWidth = 2; c.strokeRect(132 - rr * 16, 100 - rr * 16, 56 + rr * 32, 76 + rr * 32); T('НОМЕР НЕ ЗАПИСАН', 160, 84, '#2ce8f5'); }
      me(64, 108, 2.4, { emo: bi >= 1 ? 'smirk' : 'wow', pose: 'sit' }); if (bi >= 1) bucket(210, 144); }
    var a0 = Math.max(0, 1 - t / 0.5); if (a0 > 0) { c.fillStyle = 'rgba(14,12,24,' + a0.toFixed(2) + ')'; c.fillRect(0, 0, 320, 280); }
    if (t < 2.2) { var ta = Math.min(1, t / 0.4, (2.2 - t) / 0.4); c.globalAlpha = Math.max(0, ta); B('rgba(14,12,24,.82)', 0, 206, 320, 34); c.textAlign = 'center'; T(R[si][0], 160, 215, '#fee761', 16); c.globalAlpha = 1; }
  }
  // V40: имя вратаря, который идёт за прицелом, берётся из первого пути (там он задан в движке). Переименуют его там: матчи и сцены путей 2 и 3 подхватят сами. «Зеркало» в пути 2 остаётся словом про черты героя
  var PX_MIRG = (function () { for (var i = 0; i < MATCHES.length; i++) if (MATCHES[i] && MATCHES[i].g === MIRROR && MATCHES[i].rival && String(MATCHES[i].rival).indexOf(' ') < 0) return MATCHES[i].rival; return 'Зеркало'; })();
  /* ====== ПУТЬ 2 «ГЕРОЙ»: 21-40 ====== */
  pxM({ id: 21, st: 1, name: 'ДЕБЮТ', team: 'Сталевары', rival: 'Ветеран', g: VET, segG: [VET, VET, VET3],
    about: 'Первый матч в лучшей команде лиги.', rule: 'В воротах у них ветеран. Он холодный и быстрый, но к третьему периоду устаёт: терпение в начале, броски в конце.',
    star3: 'Половина голов в третьем периоде', s3: function (r) { return r.goals > 0 && r.goalsEnd * 2 >= r.goals; },
    pre: function (done) { d3(21, 'routine', 'Ты в раздевалке чемпионов, до выхода двадцать минут. Что ты делаешь?', [
      ['СВОЙ РИТУАЛ, КАК ВСЕГДА', [['Голова', 2]], ['Дисциплина', 'Спокойствие', 'Трудолюбие'], function () { preSet(21, { heat: 0, breathK: 0.95 }); return ['Холодный старт: ритуал работает и здесь', 'Король посмотрел на тебя и пожал плечами']; }],
      ['СМОТРЮ, ЧТО ДЕЛАЕТ КОРОЛЬ', [['Голова', 1]], ['Любопытство', 'Уважение'], function () { preSet(21, { heat: 0.2 }); gloryAdd(1, 'рядом с Королём'); return ['Король заметил и подмигнул. Слава +1', 'Свой ритуал ты пропустил: голова тёплая']; }],
      ['СИЖУ В ТЕЛЕФОНЕ: ОБО МНЕ УЖЕ ПИШУТ', [['Голова', 2]], [], function () { preSet(21, { heat: 0.35 }); gloryAdd(1, 'читал о себе'); return ['Слава +1: ты запомнил три заголовка', 'Тёплый старт: волнение никуда не делось']; }]], done, 'МАТЧ 21 · ПЕРЕД ИГРОЙ'); } });
  pxM({ id: 22, name: 'БОЛЬШИНСТВО', team: 'Рудокопы', rival: 'Ветеран', g: VET, segG: [VET, VET, VET3], sit: ['pp', 'pp', 'pp'], tune: { rateK: 1.1, paceK: 1.9, segT: 28 },
    about: 'Первая неделя наверху. Тебя поставили в пятёрку большинства, рядом с Королём.', rule: 'Весь матч у вас лишний игрок, но соперник убегает в контратаки и забивает не реже обычного. У «Рудокопов» в воротах тоже ветеран, и к третьему периоду он устаёт: в начале не спеши.',
    star3: 'Половина голов в третьем периоде', s3: function (r) { return r.goals > 0 && r.goalsEnd * 2 >= r.goals; } });
  pxM({ id: 23, st: 1, name: 'ЗОЛОТАЯ КЛЮШКА', team: 'Буровики', rival: 'Часы', g: CLOCK1, segG: [CLOCK1, CLOCK1, CLOCK3],
    life: { h: 'ЧТО НЕ ЗАВИСИТ ОТ ПОХВАЛЫ', t: 'Вспомни, за что тебя хвалили в последний раз. Теперь назови одно дело в своей игре, которое ты будешь делать так же хорошо, даже если его никто не заметит. Запиши его.' },
    about: 'О тебе уже говорят.', rule: 'Вратарь качается как маятник. Увидь бросок раньше, чем сделаешь: сначала фокус, потом рука.',
    star3: 'Первый бросок матча был с фокусом', s3: function (r) { return r.firstShotBreath; },
    pre: function (done) { d3(23, 'shoot', 'Съёмка записана в контракте, от неё не уйти. После съёмки журнал празднует годовщину и зовёт тебя. Утром ещё прямой эфир. Сколько берёшь?', [
      ['ТОЛЬКО СЪЁМКА. ПОТОМ НА ЛЁД', [['Голова', 1]], ['Трудолюбие', 'Дисциплина', 'Смирение'], function () { preSet(23, { heat: 0.1 }); gloryAdd(1, 'съёмка'); return ['Слава +1: обложка выйдет в пятницу', 'На тренировку ты успел к концу. Голова чуть теплее']; }],
      ['СЪЁМКА И ВЕЧЕР ЖУРНАЛА', [['Голова', 2]], ['Любопытство'], function () { preSet(23, { heat: 0.2, breathK: 1.06 }); gloryAdd(2, 'съёмка и вечер'); return dimL('вечера у журнала', ['Слава +2: тебя сняли со всеми, кто там был', 'Домой ты вернулся в два ночи. Фокус сегодня длиннее']); }],
      ['СЪЁМКА, ВЕЧЕР И УТРЕННИЙ ЭФИР', [['Голова', 2]], ['Смелость'], function () { preSet(23, { heat: 0.35, breathK: 1.08 }); gloryAdd(3, 'съёмка, вечер, эфир'); return dimL('суток перед камерами', ['Слава +3: за сутки тебя показали три раза', 'На лёд ты приехал прямо из студии. Голова горячая']); }]], done, 'МАТЧ 23 · КОНТРАКТ'); } });
  pxM({ id: 24, st: 1, name: 'ТРИ БУЛЛИТА', team: 'Туман', rival: 'Часы', g: CLOCK3, onlySO: true, soSeq: [1, 1, 0], defs: [0, 0, 0], chase: [0, 0, 0], tune: { gsp: 1.25 },
    about: 'Матч решает серия буллитов, и все три бросаешь ты. Выходишь один на один, на бросок шесть секунд. На льду только ты, вратарь и твоя голова.',
    star3: 'Забил не меньше двух буллитов', s3: function (r) { return r.goals >= 2; },
    pre: function (done) { d3(24, 'look', 'Все три буллита бросаешь ты. Ты едешь к центру. На что смотришь?', [
      ['НА ТОЧКУ НА ЛЬДУ, КАК ПЕРЕД ФОКУСОМ', [['Голова', 2]], ['Спокойствие', 'Дисциплина', 'Смирение'], function () { preSet(24, { heat: 0 }); return ['Холодная голова: ты здесь, а не на табло']; }],
      ['НА ВРАТАРЯ', [['Голова', 1]], ['Смелость', 'Любопытство'], function () { preSet(24, { heat: 0.2 }); return ['Голова чуть теплее: он тоже смотрит на тебя']; }],
      ['НА ТРИБУНЫ: ТАМ МОЙ НОМЕР', [['Голова', 2]], [], function () { preSet(24, { heat: 0.4 }); gloryAdd(1, 'играл на трибуны'); return ['Слава +1: камера поймала твой взгляд', 'Тёплая голова: ты уже думаешь о результате']; }]], done, 'МАТЧ 24 · ПЕРЕД БУЛЛИТАМИ'); },
    // V70: вечер после буллитов идёт по настоящему исходу серии (S.res[24]) и по тому, забил ли герой хоть раз (S.p2.so)
    post: function (done) { var w24 = (S.res || {})[24] !== 0, g24 = (P2().so || [])[0]; d3(24, 'anya', 'У служебного входа ждёт Аня: она ехала четыре часа на поезде. Из автобуса кричит Король: ' + (w24 ? 'вся команда едет праздновать.' : '«Садись, новичок. После такого вечера одному нельзя».'), [
      ['ВЫХОЖУ К АНЕ', [], ['Верность команде', 'Уважение', 'Честность', 'Ответственность'], function () { P2().anya = 1; P2().met = 1; return ['Автобус с командой уехал без тебя', 'Вы гуляли до её поезда. Она ничего не поняла про буллиты и всё поняла про тебя']; }],
      ['ЕДУ С КОМАНДОЙ. АНЕ НАПИШУ', [], [], function () { gloryAdd(1, 'вечер с Королём'); return dimL('вечера с командой вместо Ани', ['Слава +1: утром в заголовках новое прозвище', 'Сообщение от Ани: «' + (g24 === 0 ? 'Я видела всё' : 'Я видела гол') + '. Поезд в шесть, не провожай»']); }]], done, 'МАТЧ 24 · ПОСЛЕ ИГРЫ'); } });
  pxM({ id: 25, name: 'ЧУЖОЙ ЛЁД', team: 'Утёс', rival: PX_MIRG, g: MIRROR, noise: [1, 0, 1], chase: [32, 36, 40],
    about: 'Первый выезд после твоих буллитов. На чужой арене тебя теперь знают в лицо.', rule: 'Трибуны гудят в первом и третьем периоде. Вратарь идёт за твоим прицелом.',
    star3: 'Трижды убрал шум своим словом (два быстрых нажатия левым)', s3: function (r) { return r.trig >= 3; },
    pre: function (done) { d3(25, 'bus', 'Городу нужен герой. Клуб уже продал твоё лицо для рекламы: подпись под этим пунктом ты поставил вместе с контрактом. Выбрать можно только размер.', [
      ['ОДИН РОЛИК', [['Голова', 1]], ['Дисциплина', 'Смирение'], function () { preSet(25, { heat: 0.1 }); gloryAdd(1, 'реклама'); return ['Слава +1: съёмочный день вместо восстановления', 'Принц: «Год назад в этой рекламе снимался я. Улыбка та же»']; }],
      ['РОЛИК И ЛИЦО НА АВТОБУСАХ', [['Голова', 1]], [], function () { preSet(25, { heat: 0.2 }); gloryAdd(2, 'реклама на автобусах'); return ['Слава +2: на игру ты едешь мимо самого себя', 'Принц: «Краска на автобусах та же, что при мне»']; }],
      ['КОНТРАКТ НА ГОД', [['Голова', 2]], ['Упорство'], function () { preSet(25, { heat: 0.3, breathK: 1.05 }); gloryAdd(3, 'рекламный контракт'); return dimL('рекламного контракта', ['Слава +3: съёмочный день теперь каждую неделю', 'Принц прочитал срок контракта и присвистнул']); }]], done, 'МАТЧ 25 · РЕКЛАМА'); } });
  pxM({ id: 26, st: 1, name: 'ЗЛОСТЬ', team: 'Рудокопы', rival: 'Провокатор', g: PROVOK, startHeat: 0.3, noise: [0, 1, 1],
    life: { h: 'ЗЛОСТЬ: ПЕРВЫЕ ТРИ СЕКУНДЫ', t: 'Когда тебя зацепили на тренировке или в игре, сначала сделай одно: фокус. Медленно выдохни и посмотри на шайбу. Отвечать или нет, решишь после этого. Попробуй три раза за неделю.' },
    about: 'Тебя бьют с первой смены: звёзд здесь проверяют. Злость можно пустить в бросок, а можно в соперника.', rule: 'Голова тёплая с начала. Со второго периода гудят трибуны.',
    // V76: третья звезда и похвала тренера зависят от того, ответил ли герой на провокацию (G.fought). Решение после матча тоже читает это (S.p2.f26)
    star3: 'Удержался на провокации, голова горела меньше 5 с', s3: function (r) { return r.hot < 5 && !(G && (G.fought || G.provNone)); },
    post: function (done) { d3(26, 'anger', (P2().f26 ? 'Сегодня ты ответил обидчику сам и отсидел своё на скамейке штрафников. После свистка Король ответил своему: грязно и красиво, а судья отвернулся. Король тебе: «Видел? Отвечать надо так, чтобы не сажали».' : 'После свистка Король ответил обидчику: грязно и красиво. Судья отвернулся, трибуны ревут. Король тебе: «Видел? Не ответишь, сожрут».'), [
      ['«ВИДЕЛ. ЗАПОМНИЛ»', [], ['Смелость', 'Любопытство'], function () { gloryAdd(1, 'ученик Короля'); return dimL('урока Короля', ['Слава +1: вас сняли вдвоём', 'Кэп после матча: «Ему можно. Тебе нет. Пока»']); }],
      ['«МОЙ ОТВЕТ НА ТАБЛО»', [], ['Спокойствие', 'Дисциплина', 'Упорство', 'Смирение'], function () { return ['Король пожал плечами', 'Кэп после матча кивнул. Ничего не сказал']; }],
      ['МОЛЧУ', [], ['Уважение'], function () { return ['Король хлопнул тебя по шлему: «Научишься»', 'Кэп после матча: «Ему можно. Тебе нет. Пока»']; }]], done, 'МАТЧ 26 · ПОСЛЕ СВИСТКА'); } });
  pxM({ id: 27, name: 'ВТОРОЙ ДЕНЬ', team: 'Туман', rival: 'Горячий', g: HOT, tired: true, noise: [1, 1, 1],
    about: 'Это второй матч за два дня. Оба на выезде, а между ними была ночь в автобусе.', rule: 'Ты устал: фокус набирается дольше. Трибуны гудят весь матч.',
    star3: 'Половина голов с фокусом', s3: function (r) { return r.goals > 0 && r.breathGoals * 2 >= r.goals; },
    pre: function (done) { d3(27, 'nick', 'После буллитов газеты зовут тебя только «Метеор». Тебя никто не спрашивал. На автограф-сессии мальчишка протягивает шайбу: «Подпишите как Метеор».', [
      ['ПОДПИСЫВАЮ: «МЕТЕОР»', [['Голова', 1]], ['Радость игры', 'Уважение'], function () { preSet(27, { heat: 0.1 }); gloryAdd(1, 'прозвище'); return ['Слава +1: мальчишка счастлив', 'Подпись вышла красивая']; }],
      ['ПОДПИСЫВАЮ И ПРОШУ ВЫШИТЬ ЭТО НА ПЕРЧАТКАХ', [['Голова', 2]], ['Смелость'], function () { preSet(27, { heat: 0.25 }); gloryAdd(2, 'прозвище на перчатках'); return dimL('перчаток с прозвищем', ['Слава +2: новые перчатки в раздевалке заметили все', 'Принц посмотрел и ничего не сказал']); }],
      ['ПОДПИСЫВАЮ ПО-СТАРОМУ: «МАЛОЙ»', [['Голова', 1]], ['Смирение', 'Честность'], function () { preSet(27, { heat: 0.1 }); gloryAdd(1, 'прозвище'); return ['Мальчишка расстроился: «А это кто?»', 'Слава +1: утром газета вышла с заголовком «Метеор скромничает»']; }]], done, 'МАТЧ 27 · АВТОГРАФ'); } });
  pxM({ id: 28, st: 1, name: 'РЕКОРД', team: 'Буровики', rival: 'Стена', g: WALL, sit: ['', '', 'pk'], tune: { rateK: 0.55 },
    about: 'До рекорда клуба для новичка три гола. Вратарь стоит стеной, но его можно прочитать: смотри, куда он смещается.', rule: 'Третий период вы играете в меньшинстве.',
    star3: 'Три гола', s3: function (r) { return r.goals >= 3; },
    post: function (done) { d3(28, 'who', 'Третий период команда играла в меньшинстве: удалили тебя. Ты отмахнулся от обидчика так, как показывал Король. В раздевалке Шеф улыбается и спрашивает при всех: «Кто его этому научил? Кто-то за это сядет на трибуну до весны». Король изучает шнурки.', [
      ['МОЛЧУ', [], [], function () { P2().kep = 'out'; P2().kepOut = 1; gloryAdd(1, 'герой вечера'); return dimL('молчания, когда встал Кэп', ['Встал Кэп: «Я капитан. Мой недосмотр». Шеф кивнул', ((S.st3 || {})[28] || [])[2] ? 'Тебя фотографируют с шайбой рекорда. Слава +1' : 'До рекорда не хватило, но фотографируют всё равно тебя. Слава +1', 'Шкафчик Кэпа пуст']); }],
      ['«ЭТО Я…»', [], ['Честность', 'Ответственность', 'Смелость'], function () { P2().kep = 'tried'; P2().kepOut = 1; return ['Ты начал. Кэп встал раньше, чем ты договорил', 'Кэп: «Сядь. Я капитан. Мой недосмотр»', 'Шкафчик Кэпа пуст']; }]], done, 'МАТЧ 28 · РАЗДЕВАЛКА'); } });
  pxM({ id: 29, name: 'ШЕСТОЙ ПОЛЕВОЙ', team: 'Айсберг', rival: 'Горячий', g: HOT, emptyNet: true, tune: { rateK: 0.7 },
    about: 'Второй сезон наверху. Против тебя теперь играют до последней секунды.', rule: 'Ведёшь перед концовкой: соперник снимает вратаря. Ворота пустые, давление растёт, потеря равна голу.',
    star3: 'Ни одной потери в концовке', s3: function (r) { return r.lossesEnd === 0; },
    pre: function (done) { d3(29, 'gala', 'Церемония и вечер Ани в один и тот же час. Явка на церемонию записана в контракте: совсем не прийти нельзя. Как поступаешь?', [
      ['ЕДУ НА ЦЕРЕМОНИЮ. ПОЗВОНЮ АНЕ ОТТУДА', [['Голова', 1]], ['Ответственность'], function () { preSet(29, { heat: 0.15 }); gloryAdd(1, 'игрок года'); return ['Слава +1: приз вручали под камеры', 'У выхода тебя трижды остановили с камерой', 'Когда ты достал телефон, было за полночь']; }],
      ['ЕДУ И ОСТАЮСЬ НА БАНКЕТ', [['Голова', 2]], [], function () { preSet(29, { heat: 0.25 }); gloryAdd(2, 'игрок года и банкет'); return dimL('банкета', ['Слава +2: фотографии с банкета вышли утром', 'О звонке ты вспомнил, когда их увидел']); }],
      ['УХОЖУ С ЦЕРЕМОНИИ ЧЕРЕЗ ЧАС. К АНЕ УСПЕЮ К КОНЦУ', [['Доверие', 1], ['Голова', 1]], ['Честность', 'Смелость', 'Ответственность'], function () { preSet(29, { heat: 0.2 }); S.trust = Math.max(0, (S.trust || 0) - 1); P2().anya++; P2().left29 = 1; return ['Доверие тренера −1: Шеф нашёл твой пустой стул и напомнил про страницу шесть', 'Ты вошёл, когда она читала последнюю страницу. Она тебя видела', 'Голова тёплая: штраф ещё впереди']; }]], done, 'МАТЧ 29 · СУББОТА'); } });
  pxM({ id: 30, st: 1, name: 'ЗАКРЫТОЕ ТАБЛО', team: 'Ледоруб', rival: PX_MIRG, g: MIRROR, startHeat: 0.25, chase: [33, 37, 41], tune: { rateK: 0.6 },
    // V85, V89: главный результат матча: задание (шесть бросков в полном фокусе), оно же третья звезда. Карточка не обещает, что обычный бросок не пройдёт
    about: 'Прошёл месяц. Игры, что остались за кадром, у тебя не шли: газеты считают матчи без твоих голов. Сегодня Шеф закрыл для тебя табло: считать будешь не голы, а свои броски.', rule: 'Голова тёплая с начала. Вратарь идёт за прицелом: надёжнее всего гол в касание с паса.',
    star3: 'Задание: шесть бросков в полном фокусе', s3: function (r) { return (r.breathShots || 0) >= 6; },
    pre: function (done) { d3(30, 'slump', 'Прошёл месяц. Журналист у раздевалки: «Целый месяц без прежних голов. Что с вами случилось?»', [
      ['«Я БРОСАЛ ОДИН. БУДУ ИГРАТЬ В ПАС»', [['Голова', 1]], ['Честность', 'Смирение', 'Верность команде'], function () { preSet(30, { heat: 0 }); return litL(['Голова холодная: ты сказал это вслух', 'Журналист ждал другого и убрал диктофон']); }],
      ['«ГОЛЫ ПРИДУТ. Я ЖЕ МЕТЕОР»', [['Голова', 2]], ['Смелость'], function () { preSet(30, { heat: 0.35 }); gloryAdd(1, 'интервью'); return ['Слава +1: цитату разобрали на заголовки', 'Голова тёплая: теперь гол нужен ещё сильнее']; }],
      ['«БЕЗ КОММЕНТАРИЕВ»', [['Голова', 1]], ['Спокойствие', 'Дисциплина'], function () { preSet(30, { heat: 0.15 }); return ['Журналист записал: «Без комментариев». Заголовок вышел и из этого', 'Голова чуть теплее: вопрос остался при тебе']; }]], done, 'МАТЧ 30 · ПЕРЕД ИГРОЙ'); } });
  pxM({ id: 31, name: 'ВЧЕТВЕРОМ', team: 'Полюс', rival: 'Стена', g: WALL, sit: ['pk', 'pk', 'pk'], tune: { rateK: 0.48 },
    about: 'Команда нервничает и хватает удаление за удалением.', rule: 'Весь матч вы вчетвером: шайбу ждать дольше, а за каждой потерей идёт бросок по вашим воротам.',
    star3: 'Не больше двух потерь', s3: function (r) { return r.losses <= 2; } });
  pxM({ id: 32, st: 1, name: 'МИКРОФОН', team: 'Сталевары', rival: 'Ветеран', g: VET, startHeat: 0.3,
    about: 'Вчера на выезде вас разгромили 0:7. Тот матч остался за кадром. Сегодня снова игра.', rule: 'Голова тёплая с начала.',
    star3: 'Первый бросок матча был с фокусом', s3: function (r) { return r.firstShotBreath; },
    pre: function (done) { d3(32, 'press', 'Журналист: «Что вчера случилось?»', [
      ['«Я СЫГРАЛ ПЛОХО. ИСПРАВЛЮ»', [['Доверие', 1], ['Голова', 1]], ['Честность', 'Ответственность', 'Смелость'], function () { preSet(32, { heat: 0.2 }); S.trust = Math.min(3, (S.trust || 0) + 1); P2().mic = 0; return ['Доверие тренера +1', 'Голова тёплая: ты взял на себя много']; }],
      ['«ПАРТНЁРЫ НЕ ДОБЕГАЛИ»', [['Раздевалка', 2]], [], function () { preSet(32, { heat: 0 }); S.room = Math.max(0, (S.room || 0) - 1); gloryAdd(1, 'громкая цитата'); P2().mic = 2; return dimL('слов про партнёров', ['Слава +1: это цитата дня', 'Раздевалка −1: партнёры это прочитают', 'Тебе самому легче: голова холодная']); }],
      ['«ЗАВТРА НОВЫЙ МАТЧ»', [['Голова', 1]], ['Спокойствие', 'Смирение', 'Дисциплина'], function () { preSet(32, { heat: 0.1 }); P2().mic = 1; return ['Журналисты записали и разошлись. Заголовка из этого не вышло']; }]], done, 'МАТЧ 32 · ПРЕСС-КОНФЕРЕНЦИЯ'); },
    post: function (done) { d3(32, 'king', 'Ночью ты у Короля дома. На стене награды, в холодильнике пусто. Он набрал три номера подряд, и никто не взял. Он смеётся: «Спят, наверное».', [
      ['ОСТАЮСЬ', [], ['Верность команде', 'Уважение', 'Ответственность', 'Смелость'], function () { P2().king = 1; return ['Вы молчали до утра. Он ни разу не пошутил', 'Утром он сказал: «Никому»']; }],
      ['«ПОЗДНО УЖЕ. Я ПОЕДУ»', [], ['Дисциплина'], function () { return ['Он проводил до лифта и улыбался', 'В такси ты набрал один номер. Потом стёр']; }],
      ['ШУЧУ В ОТВЕТ', [], [], function () { return ['Он засмеялся громче, чем было смешно', 'В лифте ты ехал один']; }]], done, 'МАТЧ 32 · НОЧЬ'); } });
  pxM({ id: 33, st: 1, name: 'ВНИЗ', team: 'Кометы', rival: 'Горячий', g: HOT, tune: { paceK: 1.55 },
    life: { h: 'ШАГ НАЗАД', t: 'Если тебя перевели в другое звено, посадили на скамейку или не взяли в состав, назови три вещи, которые остались при тебе: что ты умеешь, кто в тебя верит и что ты можешь тренировать уже завтра.' },
    about: 'Шеф отправил тебя вниз, в «Малую Медведицу». Причина не в голах: вам с Королём тесно на одном льду, а билеты продаёт Король. Здесь старый автобус и арена поменьше. Обложек здесь нет, и цены за них тоже.', rule: 'Пасов пока мало: звено к тебе ещё не привыкло.',
    star3: 'Не больше двух потерь', s3: function (r) { return r.losses <= 2; },
    pre: function (done) { d3(33, 'down', 'В нижней раздевалке Штанга обнял тебя раньше, чем ты успел что-то сказать. Что ты делаешь?', [
      ['ОБНИМАЮ В ОТВЕТ', [['Раздевалка', 1]], ['Верность команде', 'Радость игры', 'Честность'], function () { preSet(33, { heat: 0 }); S.room = Math.min(3, (S.room || 0) + 1); P2().sht = 1; return litL(['Раздевалка +1', 'Голова холодная: тут тебя знают без номера на шарфах']); }],
      ['«Я ЗДЕСЬ НЕНАДОЛГО»', [['Раздевалка', 1], ['Голова', 1]], ['Смелость'], function () { preSet(33, { heat: 0.3 }); S.room = Math.max(0, (S.room || 0) - 1); return ['Раздевалка −1: это слышали все', 'Штанга улыбнулся. Он привык']; }],
      ['СТОЮ КАК СТОЛБ', [['Голова', 1]], ['Смирение'], function () { preSet(33, { heat: 0.15 }); return ['Штанга: «Ничего. Руки вспомнят»', 'Голова чуть тёплая: в ответ ты его так и не обнял']; }]], done, 'МАТЧ 33 · РАЗДЕВАЛКА ВНИЗУ'); } });
  pxM({ id: 34, name: 'АВТОБУС', team: 'Кедры', rival: 'Провокатор', g: PROVOK, tired: true, noise: [1, 1, 1],
    about: 'Вы ехали девять часов в автобусе и вышли сразу на лёд.', rule: 'Ты устал: фокус длиннее. Маленькая арена гудит, как большая.',
    star3: 'Половина голов с фокусом', s3: function (r) { return r.goals > 0 && r.breathGoals * 2 >= r.goals; } });
  pxM({ id: 35, st: 1, name: 'ТРЕНИРОВКА: ТИШИНА', team: 'Пустой лёд', rival: 'Сторож', g: { gain: 0.34, shotGain: 0.14, cool: 0.07, speed: 0.8 }, record: true, riv: [[], [], []], defs: [0, 0, 0], chase: [0, 0, 0], tune: { segT: 20, paceK: 1, rateK: 0 },
    about: 'Тренировка. В шесть утра на катке только ты и ведро шайб. В воротах сторож: когда-то он стоял за «Медведицу» и по шайбам скучает. Голы никто не считает. Кто ты, когда не играешь?', rule: 'Соперника нет: ни защитников, ни партнёра, ни счёта. Цель на три подхода: пять идеальных бросков.',
    star3: 'Пять идеальных бросков', s3: function (r) { return r.tops >= 5; },
    post: function (done) { d3(35, 'call', 'Ты набрал Аню. Она сняла трубку и молчит.', [
      ['«Я ВСЁ ОБЪЯСНЮ»', [], [], function () { return ['Она сказала: «Не надо. Слов я наслушалась»', 'Трубку она не положила']; }],
      ['«Я НЕ ЗА ТЕМ, ЧТОБЫ ОБЪЯСНЯТЬ. КАК ТВОЙ ДЕНЬ?»', [], ['Уважение', 'Честность', 'Смирение', 'Ответственность'], function () { P2().anya++; return ['Она рассказывала десять минут. Ты слушал', 'В конце: «Ладно. Пока»']; }],
      ['КЛАДУ ТРУБКУ', [], [], function () { return ['Через час сообщение от неё: «Это был ты?»', 'Ты не ответил']; }]], done, 'ТРЕНИРОВКА · ВЕЧЕР'); },
    fin2: function () { mirLit(); } });
  pxM({ id: 36, st: 1, name: 'БЕЗ БУКВЫ', team: 'Вьюга', rival: 'Стена', g: WALL, mateHead: true,
    about: 'Внизу звено сыплется. Буквы на свитере у тебя нет, и славы за это не дают.',
    star3: 'Партнёр кипел меньше десяти секунд', s3: function (r) { return r.mateHot < 10; },
    post: function (done) { d3(36, 'kep', 'После матча ты приехал к Кэпу. Он открыл дверь: «' + (P2().kep === 'tried' ? 'Ты тогда хоть рот открыл' : 'Долго же ты ехал') + '». И ждёт.', [
      ['«СПАСИБО. И ПРОСТИ»', [], ['Честность', 'Ответственность', 'Уважение', 'Смирение', 'Смелость'], function () { P2().kepSaid = 1; return litL(['Кэп: «Я знал. Потому и встал»', 'Чай у него крепкий. Кубка на полке нет']); }],
      ['«Я ВСЁ ИСПРАВЛЮ»', [], ['Упорство'], function () { return ['Кэп: «Сезон не исправишь. Себя можно»', 'Он всё равно налил тебе чаю']; }],
      ['СТОЮ И МОЛЧУ', [], [], function () { return ['Кэп: «Заходи. Молчать можно и сидя»', 'Ты так и не сказал того, за чем ехал']; }]], done, 'МАТЧ 36 · У КЭПА'); },
    fin2: function () { var p = P2(); p.g = 0; p.gz = 0; p.gl = 'Золотая клюшка сломалась внизу, на первом же щелчке. Штанга протянул свою, с обмоткой ещё с «Северного Ветра». Славы больше нет.'; mirLit(); } });
  pxM({ id: 37, name: 'СЕРИЯ ВНИЗУ', team: 'Прибой', rival: 'Часы', g: CLOCK3, series: 2,
    about: 'Начинается плей-офф нижней лиги.', rule: 'Серия до двух побед. Силы между играми не возвращаются: с каждой игрой фокус длиннее.',
    star3: 'Половина голов с фокусом', s3: function (r) { return r.goals > 0 && r.breathGoals * 2 >= r.goals; } });
  pxM({ id: 38, st: 1, name: 'ТРИ РАЗНЫХ ПЕРИОДА', team: 'Кометы', rival: 'Стена', g: WALL, sit: ['pp', 'pk', ''], chase: [38, 42, 46], tune: { rateK: 0.7, paceK: 1.4 },
    about: 'Сегодня у Ани важный день.', rule: 'Период в большинстве, период в меньшинстве, период на равных: три разные игры за вечер.',
    star3: 'Не больше двух потерь', s3: function (r) { return r.losses <= 2; },
    pre: function (done) { d3(38, 'come', 'У Ани снова важный день: вторая публикация. ' + (P2().left29 ? 'На первую ты успел только к концу.' : 'На первую ты не пришёл.') + ' В этот же час тебя зовёт на съёмку местная газета: наверху про тебя забыли, а здесь ты ещё новость.', [
      ['ЕДУ К НЕЙ. САЖУСЬ В ПОСЛЕДНИЙ РЯД', [['Голова', 1]], ['Верность команде', 'Уважение', 'Ответственность', 'Честность'], function () { preSet(38, { heat: 0 }); P2().anya++; return ['Она тебя увидела. Подойти при всех не успела', 'Голова холодная: телефон ты выключил ещё у входа']; }],
      ['СЪЁМКА. ЕЙ ПОЗВОНЮ ВЕЧЕРОМ', [['Голова', 1]], [], function () { preSet(38, { heat: 0.25 }); return dimL('съёмки вместо её дня', ['Снимок в газете вышел хороший', 'Вечером она не взяла трубку']); }],
      ['НИКУДА. ТРЕНИРУЮСЬ', [['Голова', 1]], ['Трудолюбие', 'Дисциплина'], function () { preSet(38, { heat: 0.1, breathK: 0.97 }); return ['Фокус чуть быстрее', 'Про её день ты вспомнил на льду']; }]], done, 'МАТЧ 38 · ДНЁМ'); },
    post: function (done) { d3(38, 'promise', 'После игры приходит сообщение от Ани, короткое: «Ты обещал прочитать мой рассказ. Не пролистать, а прочитать. Помнишь?»', [
      ['ЧИТАЮ ДО КОНЦА. ПОТОМ ОТВЕЧАЮ: «ПРОЧИТАЛ»', [], ['Ответственность', 'Честность', 'Трудолюбие', 'Дисциплина'], function () { P2().anya++; return ['Она прислала один смайлик', 'Ты прочитал её первый рассказ. Весь']; }],
      ['ПИШУ ДЛИННО: ПОЧЕМУ ВСЁ ТАК ВЫШЛО', [], [], function () { return ['Она прочитала и не ответила', 'Её рассказ ты так и не открыл']; }],
      ['«ПОМНЮ. ПРОЧИТАЮ»', [], ['Уважение'], function () { return ['Она: «Посмотрим»', 'Рассказ лежит в телефоне непрочитанным']; }]], done, 'МАТЧ 38 · ВЕЧЕР'); } });
  var TRUTH39 = [
      ['«В ТОМ МАТЧЕ ВИНОВАТ БЫЛ Я. КЭП ВСТАЛ ЗА МЕНЯ»', [['Раздевалка', 2]], ['Честность', 'Ответственность', 'Смелость', 'Смирение'], function () { preSet(39, { heat: 0 }); S.room = Math.min(3, (S.room || 0) + 1); P2().told = 1; var L39 = ['Раздевалка +1: стало тихо, потом кто-то кивнул', 'Король слушал, глядя в пол']; /* V39: черта, которая потускнела минуту назад из-за ответа про Штангу, возвращается не сразу, а с выходом на лёд (pxStart) */ if (P2().vouch != null && P2().vouch <= 0 && P2().mir.indexOf(0) >= 0) { P2().lit39 = 1; return L39.concat(['Потускневшая черта вернётся в зеркало с выходом на лёд: слова надо подтвердить игрой']); } return litL(L39); }],
      ['«ОДНА СМЕНА. ПОТОМ СЛЕДУЮЩАЯ»', [['Раздевалка', 1]], ['Спокойствие', 'Дисциплина', 'Верность команде'], function () { preSet(39, { heat: 0.1 }); return ['Стало собраннее', 'Главного ты так и не сказал']; }],
      ['МОЛЧУ: Я ТУТ НИКТО', [['Раздевалка', 1]], [], function () { preSet(39, { heat: 0.2 }); S.room = Math.max(0, (S.room || 0) - 1); return ['Раздевалка −1: слова ждали от тебя']; }]];
  pxM({ id: 39, st: 1, name: 'СЕРИЯ 1:3', team: PX_NEW, rival: PX_MIRG, g: MIRROR, series: 4, seriesW: 3, seriesStart: [1, 3], mustWin: true, mateHead: true, chase: [33, 37, 41], tune: { rateK: 0.55 },
    life: { h: 'СКАЗАТЬ ТО, ЧТО ДОЛЖЕН', t: 'Есть ли в команде человек, которому ты давно не сказал «спасибо», «это была моя ошибка» или «ты хорошо сыграл»? Скажи на этой неделе. Одной фразой, без объяснений.' },
    about: 'Наверху травмы: тебя вернули посреди финала со «Сталеварами».', rule: 'В серии 1:3, нужны две победы подряд. Силы между играми не возвращаются. Проиграл: серия начинается заново с 1:3.',
    retry: 'Серия 1:3 начинается заново. Нужны две победы подряд, чтобы дотянуть до седьмого матча. Попыток сколько угодно: карьеру проиграть нельзя.',
    star3: 'Партнёр кипел меньше десяти секунд', s3: function (r) { return r.mateHot < 10; },
    // два решения подряд. Матч считается «решения пройдены» (S.pre[39]) только после второго: первое запоминается в S.di.vouch, и после выхода игра продолжает со второго
    pre: function (done) { var ask2 = function () { d3(39, 'truth2', 'Раздевалка перед пятой игрой. Шкафчик Кэпа пуст, и все ждут, что скажешь ты.', TRUTH39, done, 'МАТЧ 39 · РАЗДЕВАЛКА'); };
      if ((S.di || {}).vouch != null && !SIM) return ask2();
      px39Vouch(ask2); } });
  // V9: что видел и слышал Штанга, зависит от ответа. Итог пути повторяет то же самое, а не общую фразу
  function px39Vouch(done) { function tail(t) { return ['В дверях стоял сам Штанга. ' + t, 'Он молча донёс твою сумку до автобуса']; }
    d3(39, 'vouch', 'Шеф спрашивает про Штангу, твоего друга с первой команды: брать наверх его или тебя? Место одно. Шеф ждёт, голова горит.', [
      ['«ШТАНГА? ОБЫЧНЫЙ. ПОПАДАЕТ В ШТАНГУ»', [], [], function () { P2().vouch = -1; return dimL('слов про Штангу', ['Шеф засмеялся: «Тогда едете вы»'].concat(tail('Он всё слышал'))); }],
      ['МОЛЧУ. ПОЖИМАЮ ПЛЕЧАМИ', [], [], function () { P2().vouch = 0; return dimL('молчания про Штангу', ['Шеф решил сам: едете вы'].concat(tail('Он видел, как ты пожал плечами'))); }],
      ['«ШТАНГА ЛУЧШИЙ В ЭТОЙ ЛИГЕ. ЭТО ПРАВДА»', [], ['Честность', 'Смелость', 'Уважение'], function () { P2().vouch = 2; return ['Шеф: «Бросок у меня есть. Мне нужен тот, кто знает нашу раздевалку. Едете вы»', 'Ты не отказался. Место было одно'].concat(tail('Он всё слышал')); }]],
      done, 'МАТЧ 39 · ОДНО МЕСТО'); }

  // матч 40: решение «в защиту или в нападении» задаётся перед третьим периодом (px40Mid), а не перед матчем. Второй период не играется: герой на скамейке
  pxM({ id: 40, st: 1, name: 'СЕДЬМОЙ МАТЧ', team: PX_NEW, rival: 'Сфинкс', g: LEGEND, noise: [1, 0, 1], mateHead: true, pathEnd: 2, stepBack: true, startHeat: 0.3, chase: [34, 38, 42], tune: { topR: 17, rateK: 0.56, paceK: 1.22, segT: 40 },
    about: 'Седьмой матч финала со «Сталеварами». В серии 3:3: кубок возьмёт тот, кто выиграет сегодня.', rule: 'Голова тёплая с начала: на кону кубок. На седьмой матч «Сталевары» сменили вратаря: в воротах Сфинкс, он читает прицел и почти не греется. В одиночку его не пробить: нужен пас и гол в касание. Трибуны гудят в первом и третьем периоде.',
    star3: 'Половина голов с фокусом', s3: function (r) { return r.goals > 0 && r.breathGoals * 2 >= r.goals; },
    fin2: function () { P2().gl = ''; } });
  /* ====== ПУТЬ 3 «ЛЕГЕНДА»: 41-60 ====== */
  pxM({ id: 41, st: 1, name: 'ПРЕДЛОЖЕНИЕ', team: 'Рудокопы', rival: 'Ветеран', g: VET, segG: [VET, VET, VET3],
    about: 'Тебе тридцать. Ты в новом клубе, в хоккейном городе, и рядом снова Штанга.', rule: 'Фокус теперь набирается чуть дольше: так будет весь путь. Их вратарь, ветеран, устаёт к третьему периоду.',
    star3: 'Гол в касание с паса', s3: function (r) { return r.oneGoals >= 1; },
    pre: function (done) { d3(41, 'tell', 'Штанга приехал. Он не знает, откуда взялись деньги на его контракт. Говоришь?', [
      ['МОЛЧУ. ПУСТЬ ДУМАЕТ, ЧТО ЕГО ПРОСТО ВЗЯЛИ', [['Голова', 1]], ['Смирение', 'Верность команде', 'Спокойствие', 'Дисциплина'], function () { P3().tell = 0; preSet(41, { heat: 0 }); return ['Штанга всё узнал от Бати и неделю ходил молча']; }],
      ['ГОВОРЮ КАК ЕСТЬ', [['Раздевалка', 1]], ['Честность', 'Смелость', 'Ответственность', 'Уважение'], function () { P3().tell = 1; preSet(41, { heat: 0.05 }); return ['Штанга: «Ты купил мне место?» Он долго молчал', '«Ладно. Отыграю»']; }],
      ['«КЭП НАШЁЛ ДЕНЬГИ»', [['Голова', 1]], ['Радость игры'], function () { P3().tell = 2; preSet(41, { heat: 0.2 }); return ['Штанга спросил у Кэпа. Кэп врать не стал', 'Голова тёплая: теперь он знает и про деньги, и про враньё']; }]], done, 'МАТЧ 41 · ШТАНГА'); } });
  pxM({ id: 42, name: 'ХОККЕЙНЫЙ ГОРОД', team: 'Буровики', rival: 'Горячий', g: HOT, noise: [1, 0, 1],
    about: 'Первый домашний матч. Трибуны полные, и каждый здесь знает, кто ты.', rule: 'Трибуны гудят в первом и третьем периоде.',
    star3: 'Трижды убрал шум своим словом', s3: function (r) { return r.trig >= 3; } });
  pxM({ id: 43, st: 1, name: 'ТЕЛО УЖЕ ДРУГОЕ', team: 'Туман', rival: 'Часы', g: CLOCK3, tired: true,
    about: 'Второй матч за два дня. Три сезона ты выходил на лёд первым и уходил последним: тело это помнит.', rule: 'Ты устал: фокус заметно длиннее. Бросай реже, но точнее.',
    star3: 'Половина бросков с фокусом', s3: function (r) { return r.shots > 0 && r.breathShots * 2 >= r.shots; },
    pre: function (done) { d3(43, 'body', 'Утро после матча, а вечером снова игра. Молодые уже на льду.', [
      ['РАЗМИНКА ПО СВОЕМУ ПЛАНУ, БЕЗ ГЕРОЙСТВА', [['Голова', 1]], ['Дисциплина', 'Смирение', 'Спокойствие', 'Трудолюбие'], function () { preSet(43, { heat: 0, breathK: 0.95 }); return ['Фокус чуть быстрее: ты знаешь, сколько тебе нужно', 'Молодые закончили раньше и смотрели, как ты тянешься']; }],
      ['ВЫХОЖУ С МОЛОДЫМИ: Я НЕ ХУЖЕ', [['Голова', 2]], ['Упорство', 'Смелость'], function () { preSet(43, { heat: 0.3, breathK: 1.06 }); return ['Ты не хуже. К вечеру ноги стали тяжёлыми', 'Голова тёплая']; }],
      ['СМОТРЮ С ТРИБУНЫ, КТО КАК КАТАЕТСЯ', [['Голова', 1]], ['Любопытство', 'Уважение', 'Ответственность'], function () { preSet(43, { heat: 0.1 }); P3().m43 = 1; return ['Один из молодых катается, как ты когда-то. Ты запомнил номер', 'Молодые это заметили']; }]], done, 'МАТЧ 43 · УТРО'); } });
  pxM({ id: 44, st: 1, name: 'МАЛОЙ', team: 'Полюс', rival: 'Стена', g: WALL, mateHead: true,
    life: { h: 'НАУЧИ МЛАДШЕГО', t: 'Покажи тому, кто младше или играет слабее, одну вещь, которую умеешь сам. Когда объясняешь другому, сам понимаешь лучше.' },
    about: 'К тебе в звено поставили молодого. Учить можно словом, а можно собой.',
    star3: 'Партнёр кипел меньше десяти секунд', s3: function (r) { return r.mateHot < 10; },
    pre: function (done) { d3(44, 'teach', 'Малой перед игрой: «Покажите ваш финт. Тот самый». Он смотрел твои матчи с двенадцати лет.', [
      ['«СНАЧАЛА ПОКАЖИ СВОЙ»', [['Раздевалка', 1]], ['Любопытство', 'Уважение', 'Смирение', 'Радость игры'], function () { preSet(44, { heat: 0 }); P3().mal++; return m43L(['Доверие Малого +1', 'Он показал. Кривой, смешной и его собственный', 'Ты сказал: «Оставь. Доведём»']); }],
      ['ПОКАЗЫВАЮ. ПУСТЬ ПОВТОРЯЕТ', [['Голова', 1]], ['Трудолюбие', 'Дисциплина'], function () { preSet(44, { heat: 0.1 }); return m43L(['Он повторил с третьего раза. Точь-в-точь', 'Свой финт он показывать не стал']); }],
      ['«ПОСЛЕ ИГРЫ. СЕЙЧАС ГОЛОВА В МАТЧЕ»', [['Голова', 1]], ['Спокойствие', 'Дисциплина'], function () { preSet(44, { heat: 0 }); return m43L(['Голова холодная: до сирены ты думаешь только об игре', 'Он кивнул и отошёл. После игры он не подошёл']); }]], done, 'МАТЧ 44 · ПЕРЕД ИГРОЙ'); } });
  pxM({ id: 45, name: 'ЛИШНИЙ ИГРОК', team: 'Кедры', rival: 'Горячий', g: HOT, sit: ['pp', 'pp', 'pp'], tune: { rateK: 1.1, paceK: 1.9, segT: 28 },
    about: 'Трибуны полные: город пришёл смотреть на Метеора. Соперник грубит и не вылезает со скамейки штрафников.', rule: 'Весь матч вы в большинстве: можно забивать самому, а можно раздавать.',
    star3: 'Шесть голов с фокусом', s3: function (r) { return r.breathGoals >= 6; },
    pre: function (done) { d3(45, 'poster', 'Афиши «Метеор вернулся» висят по всему городу. Президент клуба ждёт, что ты скажешь.', [
      ['«СНИМИТЕ. НАПИШИТЕ „СТАЛЕВАРЫ“»', [['Раздевалка', 1]], ['Смирение', 'Верность команде', 'Честность', 'Смелость'], function () { P3().post = 0; preSet(45, { heat: 0 }); S.room = Math.min(3, (S.room || 0) + 1); return ['Раздевалка +1', 'Президент недоволен. Афиши сняли через неделю']; }],
      ['«ПУСТЬ ВИСЯТ. ИГРАТЬ Я БУДУ ПО-СВОЕМУ»', [['Голова', 1]], ['Спокойствие', 'Дисциплина', 'Упорство'], function () { P3().post = 1; preSet(45, { heat: 0.15 }); return ['Голова теплее: трибуны весь матч ждут финта']; }],
      ['«РАЗ ЖДУТ, ПОКАЖУ ИМ МЕТЕОРА»', [['Голова', 2]], ['Радость игры'], function () { P3().post = 2; preSet(45, { heat: 0.35, breathK: 1.05 }); return ['Голова горячая, фокус длиннее: ты ищешь глазами трибуны', 'Малой смотрит и запоминает']; }]], done, 'МАТЧ 45 · АФИША'); } });
  pxM({ id: 46, st: 1, name: 'ЗАПАС НА ТРИ ПЕРИОДА', team: 'Айсберг', rival: 'Ветеран', g: VET3, segG: [VET3, VET, VET], tired: true, tune: { rateK: 0.6 },
    life: { h: 'ГДЕ Я ВЫКЛАДЫВАЮСЬ', t: 'Перед следующей игрой реши заранее, в каких моментах ты выкладываешься полностью, а в каких играешь просто и надёжно. Выложиться везде не получается ни у кого. Такой выбор делает игру умнее.' },
    about: 'Сил на три периода в полную уже не хватит: реши, где ты их потратишь.', rule: 'Ты устал: фокус длиннее. Их вратарь к концу только разогревается.',
    star3: 'Половина голов в третьем периоде', s3: function (r) { return r.goals > 0 && r.goalsEnd * 2 >= r.goals; },
    pre: function (done) { d3(46, 'pace', 'Батя у доски: «Сил у тебя на два с половиной периода. Где берём недостающее?»', [
      ['«ПЕРВЫЙ ПЕРИОД ИГРАЮ В ПАС. СЕБЯ БЕРЕГУ НА КОНЕЦ»', [['Голова', 1]], ['Дисциплина', 'Смирение', 'Верность команде', 'Спокойствие'], function () { preSet(46, { heat: 0, breathK: 0.93 }); return ['Фокус быстрее: ты не тратишь лишнего', 'Батя кивнул и стёр с доски лишнюю стрелку']; }],
      ['«НИГДЕ. ИГРАЮ ВСЕ ТРИ»', [['Голова', 2]], ['Упорство', 'Смелость', 'Трудолюбие'], function () { preSet(46, { heat: 0.25, breathK: 1.05 }); return ['Батя вздохнул. Он тебя знает', 'Голова тёплая, фокус длиннее']; }],
      ['«РЕШАЙ ТЫ. ТЫ ТРЕНЕР»', [['Доверие', 1]], ['Уважение', 'Ответственность'], function () { preSet(46, { heat: 0.05 }); S.trust = Math.min(3, (S.trust || 0) + 1); return ['Доверие тренера +1', 'Батя: «Дожил. Наш бывший Малой слушает Батю»']; }]], done, 'МАТЧ 46 · У ДОСКИ'); } });
  pxM({ id: 47, name: 'ВЧЕТВЕРОМ', team: 'Утёс', rival: 'Стена', g: WALL, sit: ['pk', 'pk', 'pk'], tune: { rateK: 0.48 },
    about: 'Соперник весь матч выпрашивает удаления и получает их. Здесь выигрывает терпение: получил, вынес, сменился.', rule: 'Весь матч вы вчетвером: шайбу ждать дольше.',
    star3: 'Не больше двух потерь', s3: function (r) { return r.losses <= 2; } });
  pxM({ id: 48, st: 1, name: 'КАПИТАН', team: 'Ледоруб', rival: PX_MIRG, g: MIRROR, mateHead: true, noise: [0, 1, 1], chase: [33, 37, 41],
    about: 'На свитере капитанская буква. Теперь на тебя смотрят, когда команда пропускает.', rule: 'Вратарь идёт за прицелом: обыгрывай через партнёра. Со второго периода гудят трибуны.',
    star3: 'Гол в касание с паса', s3: function (r) { return r.oneGoals >= 1; },
    pre: function (done) { d3(48, 'letter', 'Батя кладёт перед тобой свитер с капитанской буквой. «Прежний капитан весной закончил. Команда выбрала тебя. Скажешь что-нибудь?»', [
      ['«ОДНАЖДЫ КАПИТАН ВСТАЛ ЗА МЕНЯ. Я ПРОМОЛЧАЛ. ЗДЕСЬ ТАК НЕ БУДЕТ»', [['Раздевалка', 2]], ['Честность', 'Ответственность', 'Смелость', 'Смирение'], function () { preSet(48, { heat: 0 }); S.room = Math.min(3, (S.room || 0) + 1); P3().cap = 1; return ['Раздевалка +1', 'Штанга за весь вечер ни разу не пошутил']; }],
      ['«ИГРАЕМ ДРУГ ЗА ДРУГА. ВСЁ»', [['Раздевалка', 1]], ['Спокойствие', 'Дисциплина', 'Верность команде', 'Уважение'], function () { preSet(48, { heat: 0.05 }); return ['Вышло коротко. Кэп говорил ещё короче', 'Батя кивнул и отдал тебе свитер']; }],
      ['«РЕЧЕЙ НЕ БУДЕТ. ПОШЛИ»', [['Голова', 1]], ['Упорство', 'Трудолюбие', 'Радость игры'], function () { preSet(48, { heat: 0.1 }); return ['Штанга: «Лучшая речь в моей жизни»', 'Голова чуть тёплая: слова остались при тебе']; }]], done, 'МАТЧ 48 · РАЗДЕВАЛКА'); } });
  pxM({ id: 49, name: 'ШЕСТОЙ ПОЛЕВОЙ', team: 'Вьюга', rival: 'Горячий', g: HOT, emptyNet: true, tune: { rateK: 0.7 },
    about: 'Соперник рискует до конца. Малой рвётся бросить с центра.', rule: 'Ведёшь перед концовкой: они снимают вратаря. Ворота пустые, давление растёт, потеря равна голу.',
    star3: 'Ни одной потери в концовке', s3: function (r) { return r.lossesEnd === 0; } });
  pxM({ id: 50, st: 1, name: 'НА ТВОЁ МЕСТО', team: 'Прибой', rival: 'Провокатор', g: PROVOK, startHeat: 0.3, mateHead: true,
    life: { h: 'ВСТАТЬ РЯДОМ', t: 'Когда партнёра ругают за ошибку, в которой есть и твоя доля, скажи об этой доле вслух. Команда запоминает того, кто не спрятался.' },
    about: 'Малой ошибся и привёз гол. Газеты требуют убрать его из состава, и сегодня его бьют с первой смены.', rule: 'Голова тёплая с начала.',
    star3: 'Партнёр кипел меньше десяти секунд', s3: function (r) { return r.mateHot < 10; },
    pre: function (done) { d3(50, 'stand', 'Президент клуба при всех: «Кто выпустил его в той смене?» Батя открывает рот. Малой смотрит в пол.', [
      ['ВСТАЮ: «Я КАПИТАН. ЗА ЗВЕНО ОТВЕЧАЮ Я. СПРОС С МЕНЯ»', [['Доверие', 1], ['Раздевалка', 1]], ['Ответственность', 'Смелость', 'Честность', 'Верность команде'], function () { preSet(50, { heat: 0.1 }); S.room = Math.min(3, (S.room || 0) + 1); P3().stood = 1; P3().mal++; return ['Доверие Малого +1', 'Раздевалка +1', 'Президент кивнул. Малой остался в составе'].concat(P3().cap ? ['Это ты и обещал, когда надевал букву'] : [], ['Кэп стоял у двери и всё видел. После собрания сказал одно слово: «Ведро»']); }],
      ['«ОШИБКА ОБЩАЯ. РАЗБЕРЁМ НА ВИДЕО»', [['Раздевалка', 1]], ['Спокойствие', 'Дисциплина', 'Уважение'], function () { preSet(50, { heat: 0.05 }); return ['Президент пожал плечами', 'Малой после собрания: «Спасибо, что не назвали»']; }],
      ['МОЛЧУ: БАТЯ СКАЖЕТ ЛУЧШЕ', [['Раздевалка', 1]], [], function () { preSet(50, { heat: 0.3 }); S.room = Math.max(0, (S.room || 0) - 1); if (P3().cap) preSet(50, { heat: 0.4 }); return ['Встал Батя. Малой на тебя не посмотрел', 'Раздевалка −1. Голова горячая: ты промолчал во второй раз'].concat(P3().cap ? ['Букву ты надевал с другими словами. Раздевалка их помнит'] : []); }]], done, 'МАТЧ 50 · СОБРАНИЕ'); } });
  pxM({ id: 51, name: 'ШТРАФНОЙ ДЕНЬ', team: 'Кометы', rival: 'Стена', g: WALL, sit: ['pp', 'pk', ''], chase: [38, 42, 46], tune: { rateK: 0.7, paceK: 1.4 },
    about: 'Судья свистит всё подряд.', rule: 'Период в большинстве, период в меньшинстве, период на равных: три разные игры за вечер.',
    star3: 'Не больше двух потерь', s3: function (r) { return r.losses <= 2; } });
  pxM({ id: 52, st: 1, name: 'СКАМЕЙКА НАОБОРОТ', team: 'Рудокопы', rival: 'Часы', g: CLOCK1, segG: [CLOCK1, CLOCK3, CLOCK3], mateHead: true, tune: { paceK: 1.1 },
    about: 'Батя бережёт тебя перед плей-офф и ставит через смену. Остальное время ты на скамейке рядом с Малым.', rule: 'Шайба идёт к тебе чаще: времени мало. Вратарь качается как маятник.',
    star3: 'Гол в касание с паса', s3: function (r) { return r.oneGoals >= 1; },
    pre: function (done) { d3(52, 'bench', 'Малой после ошибки сел рядом и ждёт. Что ты ему говоришь?', [
      ['«СЛЕДУЮЩАЯ СМЕНА»', [['Голова', 1]], ['Спокойствие', 'Смирение', 'Верность команде'], function () { preSet(52, { heat: 0.1 }); P3().mal++; return ['Доверие Малого +1: плечи у него опустились', 'Цена: ошибку вы не разобрали. Ты весь матч следишь за ним, голова чуть теплее']; }],
      ['«СМОТРИ, КУДА СМЕЩАЕТСЯ ВРАТАРЬ. РАЗБЕРЁМ ЕГО ВМЕСТЕ»', [['Голова', 1]], ['Любопытство', 'Трудолюбие', 'Дисциплина'], function () { preSet(52, { heat: 0, breathK: 0.96 }); return ['Фокус быстрее: вы оба читаете вратаря, и ты заодно', 'Цена: про свою ошибку он так ничего и не услышал. Доверие не выросло']; }],
      ['«ПОСИДИ СМЕНУ. Я ВЫЙДУ ЗА ТЕБЯ»', [['Раздевалка', 1]], ['Ответственность', 'Упорство'], function () { preSet(52, { heat: 0 }); S.room = Math.min(3, (S.room || 0) + 1); P3().mal = Math.max(0, (P3().mal || 0) - 1); return ['Раздевалка +1: трудную смену закрыл капитан', 'Цена: доверие Малого −1. Он сидел и смотрел в пол']; }]], done, 'МАТЧ 52 · СКАМЕЙКА'); } });
  pxM({ id: 53, name: 'ВТОРОЙ ВЫЕЗД', team: 'Туман', rival: PX_MIRG, g: MIRROR, tired: true, noise: [1, 1, 1], chase: [32, 36, 40],
    about: 'Это уже третий город за неделю.', rule: 'Ты устал: фокус длиннее. Вратарь идёт за прицелом, трибуны гудят весь матч.',
    star3: 'Половина голов с фокусом', s3: function (r) { return r.goals > 0 && r.breathGoals * 2 >= r.goals; },
    pre: function (done) { d3(53, 'cover', 'Малого зовут на обложку: завтра съёмка, потом вечер у журнала. Он ждёт твоего слова.', [
      ['«Я ХОДИЛ. ХОЧЕШЬ, РАССКАЖУ, ЧЕМ ЭТО КОНЧИЛОСЬ?»', [['Раздевалка', 1]], ['Честность', 'Ответственность', 'Уважение', 'Смирение'], function () { P3().cover = 2; P3().mal++; preSet(53, { heat: 0, breathK: 1.04 }); return ['Доверие Малого +1: он слушал час', 'На съёмку он пошёл. С вечера ушёл сам', 'Цена: этот час ты не отдыхал. Фокус сегодня чуть длиннее']; }],
      ['«СХОДИ. НА ТРЕНИРОВКУ ВЕРНИСЬ»', [['Раздевалка', 1], ['Голова', 1]], ['Радость игры', 'Любопытство', 'Уважение'], function () { P3().cover = 1; preSet(53, { heat: 0.1 }); S.room = Math.min(3, (S.room || 0) + 1); return ['Раздевалка +1: молодые видят, что старший не запрещает', 'Цена: он вернулся к концу тренировки. Голова у тебя чуть теплее']; }],
      ['«НЕ ХОДИ. ЗАВТРА ИГРА»', [['Голова', 1]], ['Дисциплина', 'Ответственность'], function () { P3().cover = 0; preSet(53, { heat: 0, breathK: 0.97 }); P3().mal = Math.max(0, (P3().mal || 0) - 1); return ['Разговор занял минуту. Ты выспался: фокус чуть быстрее', 'Цена: доверие Малого −1. На съёмку он пошёл тайком']; }]], done, 'МАТЧ 53 · ОБЛОЖКА'); } });
  pxM({ id: 54, name: 'ПОСЛЕДНИЙ ТУР', team: 'Буровики', rival: 'Ветеран', g: VET, segG: [VET, VET, VET3], startHeat: 0.3,
    about: 'Последний матч перед плей-офф: победа даёт домашний лёд.', rule: 'Голова тёплая с начала. Их вратарь, ветеран, устаёт к третьему периоду.',
    star3: 'Первый бросок матча был с фокусом', s3: function (r) { return r.firstShotBreath; } });
  pxM({ id: 55, st: 1, name: 'ПЕРВЫЙ РАУНД', team: 'Полюс', rival: 'Стена', g: WALL, series: 2, mateHead: true,
    about: 'Первый раунд. Малой в плей-офф впервые: его голова на старте зависит от того, что ты ему сказал про обложку и скажешь сейчас.', rule: 'Серия до двух побед. Силы между играми не возвращаются: фокус с каждой игрой длиннее.',
    star3: 'Партнёр кипел меньше десяти секунд', s3: function (r) { return r.mateHot < 10; },
    pre: function (done) { d3(55, 'hands', 'Первая игра плей-офф. Малой в третий раз перешнуровывает коньки: пальцы его не слушаются. Он видит, что ты это заметил.', [
      ['«У МЕНЯ ТОЖЕ ТРЯСУТСЯ. ПЕРЕД КАЖДЫМ ПЛЕЙ-ОФФ»', [['Раздевалка', 1]], ['Честность', 'Смирение', 'Смелость', 'Уважение'], function () { P3().po = 2; P3().mal++; preSet(55, { heat: 0.15 }); return ['Доверие Малого +1: он перестал прятать руки', 'Его голова на старте спокойнее', 'Цена: ты сказал это вслух, и своя голова стала теплее']; }],
      ['«ИГРАЙ ПРОСТО: ПРИНЯЛ, ОТДАЛ»', [['Голова', 1]], ['Дисциплина', 'Спокойствие', 'Трудолюбие', 'Ответственность'], function () { P3().po = 1; preSet(55, { heat: 0 }); return ['Он повторил: «Принял, отдал». Шнурки завязал с первого раза', 'Твоя голова холодная', 'Цена: про руки вы так и не поговорили. Доверие не выросло']; }],
      ['«СОБЕРИСЬ. Я ТОЖЕ СОБИРАЮСЬ»', [['Голова', 1]], ['Упорство', 'Смелость'], function () { P3().po = 0; preSet(55, { heat: 0.05, breathK: 0.96 }); return ['Сказал ему, а услышал сам: твой фокус чуть быстрее', 'Цена: он затянул шнурки ещё туже. Его голова на старте горячее']; }]], done, 'МАТЧ 55 · ПЕРЕД ВЫХОДОМ'); } });
  pxM({ id: 56, name: 'ВТОРОЙ РАУНД', team: 'Айсберг', rival: 'Горячий', g: HOT, emptyNet: true, noise: [1, 0, 1], tune: { rateK: 0.7 },
    about: 'Второй раунд вы начинаете на выезде.', rule: 'Ведёшь перед концовкой: соперник снимает вратаря, потеря равна голу. Трибуны гудят в первом и третьем периоде.',
    star3: 'Ни одной потери в концовке', s3: function (r) { return r.lossesEnd === 0; },
    pre: function (done) { d3(56, 'minute', 'Батя у доски: «Если к последней минуте будет ничья, кто решает?» Все смотрят на тебя. Кубка у тебя до сих пор нет.', [
      ['«РАЗЫГРЫВАЕМ НА МАЛОГО»', [['Раздевалка', 1]], ['Смирение', 'Верность команде', 'Уважение', 'Смелость'], function () { P3().own = 0; P3().mal++; preSet(56, { heat: 0.05 }); S.room = Math.min(3, (S.room || 0) + 1); return ['Доверие Малого +1', 'Раздевалка +1', 'Малой побледнел и кивнул']; }],
      ['«НА ТОГО, КТО ОТКРОЕТСЯ»', [['Голова', 1]], ['Спокойствие', 'Дисциплина', 'Честность'], function () { P3().own = 1; preSet(56, { heat: 0, breathK: 0.96 }); return ['Голова спокойнее: команда играет как обычно']; }],
      ['«ДАЙТЕ МНЕ»', [['Голова', 2]], ['Упорство', 'Ответственность'], function () { P3().own = 2; preSet(56, { heat: 0.35 }); return ['Голова горячая: трибуны уже кричат «Метеор»', 'Батя молча стёр схему с доски']; }]], done, 'МАТЧ 56 · У ДОСКИ'); } });
  pxM({ id: 57, st: 1, name: 'ПОЛУФИНАЛ', team: 'Ледоруб', rival: 'Сфинкс', g: LEGEND, noise: [1, 0, 1], mateHead: true, chase: [34, 38, 42], tune: { topR: 17, rateK: 0.56, paceK: 1.22 },
    about: 'Вы в полуфинале.', rule: 'Их вратаря прозвали Сфинксом: читает прицел, быстрый, почти не греется. В одиночку его не пробить: нужен пас и гол в касание.',
    star3: 'Три идеальных гола подряд или гол в касание', s3: function (r) { return r.flows >= 1 || r.oneGoals >= 1; },
    pre: function (done) { d3(57, 'last', 'Последняя минута разминки. Малой: «Если будет момент на последних секундах, кому отдавать?»', [
      ['«ТОМУ, КТО ОТКРЫТ. ХОТЬ ШТАНГЕ, ХОТЬ СЕБЕ»', [['Голова', 1]], ['Честность', 'Смирение', 'Верность команде', 'Уважение', 'Спокойствие'], function () { preSet(57, { heat: 0 }); P3().mal++; return ['Доверие Малого +1', 'Он кивнул. Вопрос он задавал не про шайбу']; }],
      ['«МНЕ. ЭТОГО ВРАТАРЯ Я ЗНАЮ»', [['Голова', 1]], ['Смелость', 'Упорство', 'Ответственность'], function () { preSet(57, { heat: 0.15 }); return ['Он кивнул и отвернулся к воротам', 'Голова чуть теплее: теперь эту шайбу ждут от тебя']; }],
      ['«РЕШИШЬ САМ. ТЫ УМЕЕШЬ»', [['Раздевалка', 1]], ['Любопытство', 'Радость игры', 'Дисциплина', 'Трудолюбие'], function () { preSet(57, { heat: 0.05 }); P3().mal++; S.room = Math.min(3, (S.room || 0) + 1); return ['Доверие Малого +1', 'Раздевалка +1', 'Он расправил плечи']; }]], done, 'МАТЧ 57 · РАЗМИНКА'); } });
  pxM({ id: 58, st: 1, name: 'ШЕСТАЯ ИГРА', team: PX_TOP, rival: 'Ветеран', g: VET, segG: [VET, VET, VET3], mustWin: true, noise: [1, 1, 0], mateHead: true, tune: { rateK: 0.6 },
    about: 'Финал против твоей бывшей команды. В серии 2:3, шестая игра дома. На той стороне Король: это его последний сезон.', rule: 'Трибуны гудят два периода. Проиграл: шестая игра играется заново.',
    retry: 'Шестая игра финала играется заново: в этой истории серия доходит до седьмого матча. Попыток сколько угодно, карьеру проиграть нельзя.',
    star3: 'Половина голов в третьем периоде', s3: function (r) { return r.goals > 0 && r.goalsEnd * 2 >= r.goals; },
    pre: function (done) { d3(58, 'six', 'В серии 2:3. Проиграете сегодня, и сезон закончен. На той стороне твоя бывшая команда. Раздевалка ждёт слова капитана.', [
      ['«ИГРАЕМ, КАК ИГРАЛИ ВЕСЬ ГОД: ДРУГ ЗА ДРУГА»', [['Раздевалка', 1]], ['Верность команде', 'Спокойствие', 'Дисциплина', 'Смирение'], function () { preSet(58, { heat: 0 }); S.room = Math.min(3, (S.room || 0) + 1); return ['Раздевалка +1', (S.di || {}).letter === 1 ? 'Это же ты сказал, когда надевал букву. Здесь это помнят' : P3().cap ? 'Надевая букву, ты обещал, что здесь друг за друга встают. Это про то же' : 'Батя кивнул: «Другого плана у меня и не было»']; }],
      ['«Я ЗНАЮ ИХ НАИЗУСТЬ. ШАЙБУ МНЕ»', [['Голова', 2]], ['Упорство', 'Смелость', 'Ответственность'], function () { preSet(58, { heat: 0.35 }); return ['Голова горячая: ты хочешь решить всё сам', 'Малой опустил глаза']; }],
      ['«МАЛОЙ, СКАЖИ ТЫ»', [['Раздевалка', 1]], ['Уважение', 'Любопытство', 'Радость игры', 'Честность'], function () { P3().mal++; preSet(58, { heat: 0.05 }); return ['Доверие Малого +1', 'Малой встал, покраснел и сказал: «Я не хочу, чтобы сезон кончался»', 'Все засмеялись. Потом в раздевалке стало тихо и собранно']; }]], done, 'МАТЧ 58 · РАЗДЕВАЛКА'); } });
  pxM({ id: 59, st: 1, name: 'ТРЕНИРОВКА: ЗАТОЧКА', team: 'Пустой лёд', myTeam: 'Северный Ветер', rival: 'Никого', g: { gain: 0.34, shotGain: 0.14, cool: 0.07, speed: 0.8 }, record: true, riv: [[], [], []], defs: [0, 0, 0], chase: [0, 0, 0], tune: { segT: 20, paceK: 1, rateK: 0 },
    about: 'Тренировка. Старый каток «Северного Ветра», где всё началось. Коньки ты наточил сам, так, как это делал он.', rule: 'Соперника нет. Бросай, пока не станет тише.',
    star3: 'Пять идеальных бросков', s3: function (r) { return r.tops >= 5; },
    post: function () { dedBook(); } });
  pxM({ id: 60, st: 1, name: 'СЕДЬМОЙ МАТЧ', team: PX_TOP, rival: 'Сфинкс', g: LEGEND, mustWin: true, flash: true, pathEnd: 3, startHeat: 0.8, noise: [1, 0, 1], mateHead: true, chase: [34, 38, 42], tune: { topR: 17, rateK: 0.5, paceK: 1.22 },
    life: { h: 'КТО ТЫ, КОГДА ШАЙБЫ НЕТ', t: 'Напиши три ответа на вопрос Деда. Не про хоккей: друг, брат, сын, тот, кто держит слово. На этих ответах держится голова, когда игра не идёт.' },
    about: 'Седьмой матч финала против бывшей команды. В воротах у них Сфинкс. Место Деда на трибуне пустое.', rule: 'Голова горячая с первой секунды. Остудил её после пропущенной или нажал «Характер»: слышишь его голос.',
    retry: 'Седьмой матч играется заново: эта история заканчивается победой. Попыток сколько угодно, карьеру проиграть нельзя.',
    star3: 'Гол в касание с паса', s3: function (r) { return r.oneGoals >= 1; } });
  // лестница сложности путей 2 и 3: давление соперника по матчам. Обычные матчи около 50% побед у крепкого игрока, плей-офф заметно труднее.
  // Подобрано расчётом (simcheck23.js), действует для всех одинаково и от хода матча не зависит
  var LAD = { 21: 0.93, 22: 0.92, 23: 1.09, 25: 1.07, 26: 1.03, 27: 0.97, 29: 0.95, 30: 1.18, 31: 1.06, 32: 1.11, 33: 1.04, 34: 0.96, 36: 1.02, 37: 1.09, 39: 1.38, 41: 1.02, 42: 0.97, 44: 1.06, 45: 0.92, 46: 0.97, 47: 0.97, 48: 1.10, 49: 1.03, 50: 1.11, 51: 0.97, 52: 1.06, 53: 1.06, 54: 1.09, 55: 1.14, 56: 1.06, 57: 1.34, 58: 1.25, 60: 1.31 }; for (var ldk in LAD) T.soft[ldk] = LAD[ldk];
  // почему героя отправили вниз (матч 33). Причина названа прямо, взята из его же решений и не спорит с голами и победами:
  // mic: сказал в микрофон про партнёров; glory: слава от трёх и выше съела тренировки; sys: сам он не виноват, Шеф убирает его из-за Короля. Запоминается в S.p2.dw, чтобы повтор сцены не менял причину
  function pxDownWhy() { var p = S.p2 || {}; if (p.dw) return p.dw; var r = p.mic === 2 ? 'mic' : (p.g || 0) >= 3 ? 'glory' : 'sys'; if (!SIM && S.p2 && S.done[32]) p.dw = r; return r; }
  var PX33 = { mic: 'раздевалка прочитала твои слова про партнёров, и пас тебе больше не отдают', glory: 'слава съела твои тренировки, и играть ты стал один, на камеру', sys: 'вам с Королём тесно на одном льду, а билеты продаёт Король' };
  function px33Txt() { var m = MATCHES[32]; if (m && m.id === 33 && !SIM) m.about = 'Шеф отправил тебя вниз, в «Малую Медведицу». Причина не в голах: ' + PX33[pxDownWhy()] + '. Здесь старый автобус и арена поменьше. Обложек здесь нет, и цены за них тоже.'; }
  // раздевалка: команда и звание на карточке меняются вместе с путём. Здесь же чинятся сохранения: роль защитника после выхода из матча 40 и потерянное второе решение матча 39
  function pxRoleBack() { if (S.roleTmp && view !== 'play') { S.role = S.roleTmp; S.roleTmp = null; } }
  function pxHomeFix() { TEAM = pxTeamNow(); pxRoleBack(); if (S.pre && S.pre[39] && !S.done[39] && S.di && S.di.vouch != null && S.di.truth2 == null) delete S.pre[39]; }
  // звание одно на отрезок истории: первый сезон наверху, второй, командировка вниз, возвращение, новый клуб, буква
  // V89..V93: карточка матча 32 называет настоящий счёт прошлого матча (S.mr[31]); разгром 0:7 в ней отдельный матч за кадром
  function px32Txt() { var m = MATCHES[31], q = (S.mr || {})[31]; if (!m || m.id !== 32 || SIM) return; m.about = (q && q.you != null && q.riv != null && S.done[31] ? (q.you > q.riv ? 'Матч вчетвером вы взяли ' : 'Матч вчетвером вы отдали ') + q.you + ':' + q.riv + '. На следующий день был ещё один выезд, уже за кадром: там вас разгромили 0:7.' : 'Вчера на выезде вас разгромили 0:7. Тот матч остался за кадром.') + ' Сегодня снова игра.'; }
  // V29/V30: в шапке прозвище (heroNick) и статус в клубе идут разными строками; статус подписан «В КЛУБЕ:», чтобы его не читали как прозвище
  function pxNick() { pxRoleBack(); pxSerTxt(); px32Txt(); px33Txt(); TEAM = pxTeamNow(); var nx = pxNx(); if (nx <= 20) return 'МАЛОЙ';
    var w = String(heroNick(nx)[0]).toUpperCase(), st = nx > 48 ? 'КАПИТАН' : nx > 40 ? 'СТАРШИЙ' : pxLow(nx) ? 'ОТПРАВЛЕН ВНИЗ' : nx > 38 ? 'ВЕРНУЛСЯ' : nx > 28 ? 'ВТОРОЙ ГОД' : 'ПЕРВЫЙ ГОД';
    return w + (st === w ? '' : '</span><span class="hrole" id="pxstat">В КЛУБЕ: ' + st); }
  // верхняя строка раздевалки во втором пути: шкала «Слава» (0..5) и состояние «Зеркала» рядом с доверием, раздевалкой и репутацией.
  // Строка-объяснение видна при первом появлении и открывается нажатием на шкалу (data-act="pxfame", приходит через p3Act в p3-next.js)
  function pxMirN() { return P2().mir.filter(function (x) { return !x; }).length; }
  // крючки для автопроверок (p2check.js, lscheck.js): игра ими не пользуется
  if (typeof window !== 'undefined') window.__px = { scene: function (k) { var d = SCENE.data[k]; return d ? (d.make ? d.make() : d.lines) : null; }, after: function (id) { after(id); }, play: function (k, f) { playScene(k, f || home); }, wa: function (m, r, n, g) { worldAfter(m, r, n, g); return (S.last && S.last.d) || []; }, wl: function () { return worldLines(); }, who: function () { return typeof uiWordWho === 'function' ? uiWordWho() : ''; }, deed: function (k) { deed(k); }, deeds: function () { return DEEDS; }, mir: function () { return mirLine(); }, gfix: pxGloryFix };
  function pxFameTxt() { var nx = pxNx(), g = P2().g, d = pxMirN();
    return (pxLow(nx) ? (g ? 'Слава ' + g + ' из 5, но внизу она не действует.' : 'Славы больше нет.') : nx > 38 ? 'Славы больше нет.' : g ? 'Слава ' + g + ' из 5 (растёт от съёмок и громких слов): фокус набирается на ' + (g * 4) + '% дольше, голова на старте теплее.' : 'Славы пока нет. Она растёт от съёмок и громких слов и делает фокус длиннее.') +
      (d ? ' Зеркало: потускнело черт ' + d + ' из 3, кнопке «Характер» на льду нужно на ' + d + ' ' + pxPl(d, 'поступок', 'поступка', 'поступков') + ' больше. Черту гасит выбор славы, зажигает честный поступок.' : ' Зеркало ясное: все три твои черты горят. Черту гасит выбор славы вместо своих.'); }
  function pxFameRow() {
    if (SIM || view !== 'home' || typeof document === 'undefined' || pxPath(pxNx()) !== 2 || !S.role) return; var hp = document.querySelector('.hcard .hpips'); if (!hp || document.getElementById('pxfame')) return;
    var p = P2(), d = pxMirN(), t = S.tips = S.tips || {}, first = !t.pxfame, mc = d ? (d > 2 ? '#e43b44' : '#feae34') : '#2ce8f5', mw = d ? (d > 2 ? 'ТЁМНОЕ' : 'МУТНОЕ') : 'ЯСНОЕ', mp = '<span class="pips">' + p.mir.map(function (x) { return '<i style="background:' + (x ? '#2ce8f5' : '#0e0c18') + ';border-color:' + (x ? '#2ce8f5' : '#5a6988') + '"></i>'; }).join('') + '</span>', at = ' data-act="pxfame" role="button" tabindex="0" style="cursor:pointer;white-space:nowrap';
    hp.insertAdjacentHTML('beforeend', '<span id="pxfame"' + at + '" aria-label="Слава: ' + p.g + ' из 5. Нажми, чтобы прочитать, что она меняет">СЛАВА' + gpips(p.g) + '</span><span id="pxmir"' + at + ';color:' + mc + '" aria-label="Зеркало ' + mw.toLowerCase() + ': горит черт ' + (3 - d) + ' из 3. Нажми, чтобы прочитать, что это значит">ЗЕРКАЛО' + mp + '▸</span>');
    hp.parentNode.insertAdjacentHTML('beforeend', '<p class="note" id="pxfamep" style="grid-column:1/-1;margin:0"' + (first ? '' : ' hidden') + '>' + pxFameTxt() + '</p>');
    if (first) { PXFS = 1; pxFameFit(); } }
  // объяснение шкал не сдвигает дверь матча под край экрана: если места нет, оно ложится поверх раздевалки и убирается нажатием
  function pxFameFit() { try { var e = document.getElementById('pxfamep'), dr = document.querySelector('.hub .hdoor'); if (!e || e.hidden || !dr || e.getAttribute('data-act')) return; if (typeof uiHubFit === 'function') uiHubFit(); if (dr.getBoundingClientRect().bottom <= window.innerHeight - 2) return;
      e.parentNode.style.position = 'relative'; e.style.cssText = 'position:absolute;left:-3px;right:-3px;top:100%;z-index:6;margin:0;padding:8px 10px;background:#262b44;border:3px solid #5a6988;cursor:pointer'; e.setAttribute('data-act', 'pxfame'); e.insertAdjacentHTML('beforeend', ' <b>Нажми сюда, чтобы скрыть.</b>'); if (typeof uiHubFit === 'function') uiHubFit(); } catch (x) {} }
  var PXFS = 0;
  function pxFameSeen() { var t = S.tips = S.tips || {}; PXFS = 0; if (!t.pxfame) { t.pxfame = 1; save(); } }
  function pxFameTap() { pxFameSeen(); var e = typeof document !== 'undefined' && document.getElementById('pxfamep'); if (e) { e.hidden = !e.hidden; if (typeof uiHubFit === 'function') { try { uiHubFit(); } catch (x) {} } pxFameFit(); } }
  // V12: в сборке «только путь 2» после матча 40 раздевалка остаётся раздевалкой пути 2 и честно говорит, что дальше пока ничего нет
  function pxEndNote() { if (SIM || typeof document === 'undefined' || next() || pxEndN() > 40 || !S.done[40]) return; var ps = document.querySelectorAll('p'), i; for (i = 0; i < ps.length; i++) if (/Все готовые матчи пройдены/.test(ps[i].textContent)) ps[i].textContent = 'Путь 2 пройден. Продолжение в работе.'; }
  var pxHome0 = home; home = function () { var r = pxHome0.apply(this, arguments); try { pxFameRow(); pxEndNote(); } catch (e) {} return r; };
  if (typeof matchList === 'function') { var pxML0 = matchList; matchList = function () { var r = pxML0.apply(this, arguments); try { pxEndNote(); } catch (e) {} return r; }; }
  // раздевалка новых путей: кто сидит на лавке и о чём говорит. Первая реплика меняется от матча к матчу
  // T15: «Послушать» во втором пути. Перед каждым матчем свой короткий разговор (2-4 реплики) по событиям пути и решениям игрока.
  // Нажатие показывает следующую реплику; дослушанный разговор не начинается заново (S.pxt: ключ разговора и сколько реплик услышано)
  function pxTalk2(nx) {
    var p = P2(), rs = S.res || {}, win = S.lp ? S.lp.win : 1, out = !!p.kepOut, A = [128, 130, 'sit'], B = [180, 130, 'sit'], C = [234, 128, 'cross'], k = String(nx), L = null, low, s, t;
    function d(key) { return String((S.dec || {})[key] || ''); } function has(v, w) { return v.indexOf(w) >= 0; }
    if (next() === 39 && nx === 38 && S.done[38]) { k = '39w'; low = 1; L = [['sht', 'Сверху приехал Шеф. Сидит у Бати, пьёт наш чай и улыбается.', 'sht=wow bat=norm'], ['bat', 'Чай он не допил. Спрашивал про тебя. И про него.', 'bat=norm sht=norm', 'low'], ['sht', 'Про меня? Наверное, просит починить штангу.', 'sht=joy bat=sad']]; }
    else if (pxLow(nx)) { low = 1;
      if (nx === 33) L = [['sht', 'Твой крючок вон тот, у печки. Я его три года никому не давал.', 'sht=joy bat=smirk'], ['bat', 'Печка не работает. Но крючок хороший.', 'bat=smirk sht=joy'], ['sht', 'Наверху, говорят, клюшки золотые. У нас обычные. Зато свои.', 'sht=smirk bat=norm']];
      if (nx === 34) { s = d('33:down'); L = [['sht', has(s, 'НЕНАДОЛГО') ? 'Ты сказал: «ненадолго». Я запомнил. Но крючок за тобой оставил.' : has(s, 'ОБНИМАЮ') ? 'В первый день ты меня чуть не раздавил. Вас там наверху хорошо кормят.' : has(s, 'СТОЛБ') ? 'В первый день ты стоял как столб. Столб у нас уже есть, он держит крышу.' : 'Привык уже? У нас всё просто: лёд, автобус и я.', 'sht=smirk bat=norm'],
        ['bat', 'Ехать девять часов. Печка в автобусе греет только водителя, садись ближе к нему.', 'bat=smirk sht=joy'], ['sht', 'Ближе сяду я. Я крупнее, меня дольше греть.', 'sht=joy bat=smirk']]; }
      if (nx === 35) L = [['sht', 'Ты куда завтра в такую рань? Тренировка в одиннадцать.', 'sht=wow bat=norm'], ['bat', 'В шесть утра лёд пустой. Пусть идёт.', 'bat=norm sht=norm'], ['sht', 'Один? Без меня? Ладно. Потом расскажешь, как там.', 'sht=smirk bat=smirk']];
      if (nx === 36) L = [['sht', 'Сторож говорит, ты ему в шесть утра полведра накидал. Он доволен.', 'sht=joy bat=smirk'], ['bat', 'Шайбы ты потом собрал сам. Я проверил.', 'bat=smirk sht=norm'], ['sht', 'Молодые сегодня сыплются. Побудь с ними рядом, ладно?', 'sht=norm bat=norm']];
      if (nx === 37) { t = S.ser && S.ser[37]; if (t && t.g && !t.over) { k = '37:' + t.g; L = [['sht', win ? 'Эта игра наша! Я попал в штангу. Зато громко.' : 'Эту отдали. Ничего: серия до двух побед, а шнурки у меня новые.', win ? 'sht=joy bat=smirk' : 'sht=sad bat=norm'], ['bat', 'Силы между играми не возвращаются. Береги ноги, а не слова.', 'bat=stern sht=norm']]; }
        else L = [['sht', 'Золотая сломалась, а моя с обмоткой держит. Я ей горжусь.', 'sht=joy bat=smirk'], ['bat', p.kepSaid ? 'Кэп звонил. Сказал, что ты заезжал. Голос у него был другой.' : 'Кэп звонил. Сказал, что ты заезжал. Больше ничего не сказал.', 'bat=norm sht=norm'], ['sht', 'Плей-офф! У нас! Я даже шнурки новые купил.', 'sht=joy bat=smirk']]; }
      if (nx === 38) L = [['sht', rs[37] === 0 ? 'Серию отдали. Остался матч за третье место. Бронза тоже звенит.' : 'Раунд наш! Я дважды попал в штангу. Оба раза красиво.', rs[37] === 0 ? 'sht=sad bat=norm' : 'sht=joy bat=smirk'], ['bat', 'Сегодня три разных периода: большинство, меньшинство и поровну.', 'bat=stern sht=norm'], ['sht', 'Я запутаюсь. Кричи мне, сколько нас на льду.', 'sht=smirk bat=smirk']]; }
    else if (nx <= 28 && !out) {
      if (nx === 21) L = [['kor', 'Новенький, крючок у окна свободен. Там дует, зато видно парковку.', 'kor=smirk pr=norm'], ['pr', 'На парковке его машина. Он на неё и смотрит.', 'pr=smirk kor=joy'], ['kep', 'Шайбы после раскатки в ведро. Собирают все.', 'kep=stern::cross', 'hard']];
      if (nx === 22) L = [['kor', rs[21] === 0 ? 'Дебют проиграли. Бывает. Мой первый матч тут тоже никто не помнит.' : 'С дебютом. Газету я оставил тебе на лавке. Про меня там больше.', 'kor=smirk pr=norm'], ['pr', rs[21] === 0 ? 'Он помнит. Он тогда не забил.' : 'Он её сам и принёс. Три штуки.', 'pr=smirk kor=joy'], ['kep', 'Сегодня большинство. Открылся: жди шайбу, а не аплодисменты.', 'kep=stern::cross']];
      if (nx === 23) L = [['kor', 'Шеф ищет тебя с утра. Когда он ищет с улыбкой, это съёмка.', 'kor=smirk pr=norm'], ['pr', 'Когда без улыбки, тоже съёмка. Просто дольше.', 'pr=smirk kor=joy'], ['kep', 'Тренировка в десять. Не в десять ноль пять.', 'kep=stern::cross', 'hard']];
      if (nx === 24) { s = d('23:shoot'); L = [['pr', has(s, 'ЭФИР') ? 'Видел тебя утром в эфире. Ты моргал чаще, чем говорил.' : has(s, 'ВЕЧЕР') ? 'На фото с вечера ты стоишь рядом с тортом. Торт вышел лучше.' : has(s, 'ТОЛЬКО') ? 'Со съёмки ты приехал прямо на лёд. Король спорил, что не приедешь.' : 'Обложка выйдет в пятницу. Шеф уже заказал для неё рамку.', 'pr=smirk kor=norm'],
        ['kor', has(s, 'ТОЛЬКО') ? 'Я проиграл ему шайбу. Одну. Не привыкай.' : 'Привыкай. Дальше будет больше камер и меньше сна.', 'kor=smirk pr=joy'], ['kep', 'Сегодня буллиты. Ноги разомни, а голову не трогай.', 'kep=norm::cross']]; }
      if (nx === 25) L = [['kor', rs[24] === 0 ? 'Серию отдали, а имя тебе всё равно дали. Метеор. Мне моё дали за победу.' : 'Метеор. Я придумал бы лучше, но газета успела первой.', 'kor=smirk pr=norm'], ['pr', 'Меня звали Принц. Потом перестали звать.', 'pr=sad kor=norm', 'low'], ['kep', 'Имя за тебя не катается. Сегодня выезд: перед вбрасыванием говори своё слово.', 'kep=norm::cross']];
      if (nx === 26) { s = d('25:bus'); L = [['pr', has(s, 'АВТОБУС') ? 'Ехал сюда на автобусе с твоим лицом. Там ты улыбаешься шире, чем живьём.' : has(s, 'КОНТРАКТ') ? 'Контракт на год? У меня был на два. Второй год я досматривал с трибуны.' : has(s, 'ОДИН РОЛИК') ? 'Один ролик. Скромно. Я начинал с трёх.' : 'Твоё лицо теперь продаёт йогурт. Моё продавало шины.', 'pr=smirk kor=norm'],
        ['kor', 'Сегодня «Рудокопы». Бить будут тебя: на меня у них рука уже не поднимается.', 'kor=joy pr=norm'], ['kep', 'Зацепят: выдохни и стой. Тогда удалят его, а не тебя.', 'kep=stern::cross', 'hard']]; }
      if (nx === 27) L = [['kep', p.f26 === 1 ? 'В прошлой игре ты ответил и сел. Твою смену доигрывали другие.' : p.f26 === 0 ? 'В прошлой игре тебя цепляли, а ты остался на льду. Я видел.' : '«Рудокопы» били всех подряд. Сегодня второй матч: береги ноги.', 'kep=norm::cross'],
        ['kor', p.f26 === 1 ? 'Зато ответил красиво. Почти как я.' : p.f26 === 0 ? 'Скучно. Но тоже способ.' : 'Меня не били. Меня там уважают.', 'kor=smirk pr=norm'], ['pr', 'Второй матч за два дня. В автобусе садись к окну и спи.', 'pr=norm kor=norm']];
      if (nx === 28) { s = d('27:nick'); L = [['kor', has(s, 'МАЛОЙ') ? 'Ты подписался «Малой»? Газета написала: «Метеор скромничает». Они всегда выигрывают.' : has(s, 'ПЕРЧАТК') ? 'Перчатки с вышивкой. У меня были с золотой ниткой. Потом надоело.' : 'Мальчишка с твоим автографом третий день стоит у служебного входа.', 'kor=smirk pr=norm'],
        ['pr', 'До рекорда клуба для новичка тебе три гола. Шарфы уже напечатали.', 'pr=norm kor=norm'], ['kep', 'Рекорд придёт сам. Смотри, куда смещается вратарь.', 'kep=stern::cross']]; } }
    else if (out) {
      if (nx === 29) L = [['pr', 'Шкафчик Кэпа так и стоит пустой.', 'pr=sad kor=norm', 'low'], ['kor', 'Он сам встал. Никто не просил.', 'kor=norm pr=norm'], ['pr', p.kep === 'tried' ? 'Ты хотя бы начал говорить. Я слышал.' : 'Никто и не успел попросить. Он встал первым.', 'pr=norm kor=sad', 'low'], ['shef', 'Улыбаемся. В субботу церемония, нас снимают.', 'shef=joy::cross']];
      if (nx === 30) { s = d('29:gala'); L = [['pr', p.left29 ? 'С церемонии ты ушёл через час. Шеф потом считал пустые стулья. Насчитал один.' : has(s, 'БАНКЕТ') ? 'На фото с банкета ты держишь приз двумя руками. Как будто отнимут.' : 'Приз «Игрок года» стоит у тебя в шкафчике. На месте щитков.', 'pr=smirk kor=norm'],
        ['kor', 'Месяц без голов. У меня было двенадцать игр. Не считай: от счёта хуже.', 'kor=norm pr=norm'], ['shef', 'Табло для вас сегодня закрыто. Считайте броски, а не голы.', 'shef=joy::cross']]; }
      if (nx === 31) L = [['pr', ((S.st3 || {})[30] || [])[2] ? 'Шесть бросков в фокусе, а на табло ты так и не посмотрел. Я следил.' : 'В прошлой игре ты всё косился на закрытое табло. Оно от этого не открылось.', 'pr=smirk kor=norm'], ['kor', 'Сегодня наши хватают удаление за удалением. Играть будем вчетвером.', 'kor=norm pr=norm'], ['shef', 'Улыбаемся. Судьи тоже читают газеты.', 'shef=joy::cross']];
      if (nx === 32) L = [['kor', 'Семь штук за вечер. В такие дни я выключаю телефон.', 'kor=sad pr=norm', 'low'], ['pr', 'Он не выключает. Он ждёт, что позвонят.', 'pr=norm kor=norm', 'low'], ['shef', 'К микрофону сегодня идёте вы. Улыбайтесь.', 'shef=joy::cross', 'hard']];
      if (nx === 39) { s = pxSerNow(39); k = '39:' + s[0] + s[1]; L = s[0] < 2 ? [['kor', 'Вернулся. Я занял твой крючок под шарф. Забирай.', 'kor=smirk pr=norm'], ['pr', 'В серии 1:3. Шкафчик Кэпа так и стоит пустой.', 'pr=sad kor=norm', 'low'], ['shef', 'Травмы, 1:3. Улыбаемся: другого лица у клуба нет.', 'shef=joy::cross']]
        : [['kor', 'В серии 2:3. Давно я так не бегал. Колени против.', 'kor=joy pr=norm'], ['pr', 'Ещё одна победа, и будет седьмой матч.', 'pr=norm kor=norm'], ['shef', 'Улыбаемся аккуратно. Ещё рано.', 'shef=joy::cross']]; }
      if (nx === 40 && S.done[40]) { k = '40e'; L = [['pr', 'Финал проиграли. Шкафчик Кэпа открыли: там до сих пор его ведро.', 'pr=sad kor=norm', 'low'], ['kor', 'Собери шайбы в него. Сегодня помогу даже я.', 'kor=sad pr=norm'], ['shef', 'Сегодня не улыбаемся. Сегодня можно.', 'shef=stern::cross', 'low']]; }
      else if (nx === 40) L = [['kor', 'Седьмой матч. Я таких сыграл четыре. Выиграл три, а помню один.', 'kor=norm pr=norm'], ['pr', 'Какой?', 'pr=norm kor=sad'], ['kor', 'Тот, что проиграл.', 'kor=sad pr=norm', 'low']]; }
    return L ? [k, low ? { sht: A, bat: B } : out ? { kor: A, pr: B, shef: C } : { kor: A, pr: B, kep: C }, L] : null;
  }
  var PXT = { k: null, q0: 0, b: 0 };
  function pxTalkAt(key, n) { var h = S.pxt, hq = typeof HOMEQ === 'number' ? HOMEQ : 0; if (PXT.k !== key) { PXT.k = key; PXT.q0 = hq; PXT.b = h && h[0] === key ? Math.min(n - 1, h[1] || 0) : 0; }
    var i = Math.max(0, Math.min(n - 1, PXT.b + hq - PXT.q0)); if (!SIM && (!h || h[0] !== key || h[1] !== i)) { S.pxt = [key, i]; try { save(); } catch (e) {} } return i; }
  function pxHub() {
    var nx = pxNx(), p = pxPath(nx); if (p === 1) return null;
    if (p === 2) { var tk = null; try { tk = pxTalk2(nx); } catch (e) {} if (tk) return { title: 'РАЗДЕВАЛКА', bg: 'room', warm: !!pxLow(nx), cast: tk[1], lines: [tk[2][pxTalkAt(tk[0], tk[2].length)]] }; }
    var win = S.lp ? S.lp.win : 1, trn = S.lp && S.lp.tr, L = [], A = [128, 130, 'sit'], B = [180, 130, 'sit'], C = [234, 128, 'cross'], cast;
    if (p === 2 && !pxLow(nx)) { var out = S.p2 && S.p2.kepOut; cast = out ? { kor: A, pr: B, shef: C } : { kor: A, pr: B, kep: C };
      L.push(win ? ['kor', 'Видел заголовки? Мы с тобой на первой полосе. Ты слева.', 'kor=joy pr=norm'] : ['kor', 'Проиграли. Завтра забудут. Про нас помнят только хорошее.', 'kor=smirk pr=norm']);
      L.push(['pr', 'Третье звено шлёт привет. У нас тихо.', 'pr=smirk kor=norm']);
      if (out) { L.push(['shef', 'Улыбаемся. Нас снимают.', 'shef=joy::cross']); L.push(['pr', 'Шкафчик Кэпа так и стоит пустой.', 'pr=sad kor=norm', 'low']); }
      else { L.push(['kep', 'Тренировка в десять. Не в десять ноль пять.', 'kep=stern::cross', 'hard']); L.push(['kep', 'Ведро.', 'kep=norm::cross']); }
      if (S.p2 && S.p2.g >= 3) L.push(['kor', 'Тебя теперь узнают раньше, чем меня. Шучу. Не узнают.', 'kor=joy pr=smirk']);
      L.push(['kor', 'Держись меня. Я знаю, где тут не дует.', 'kor=smirk']);
      L.push(['pr', 'Король опять занял два крючка. Второй для шарфа.', 'pr=smirk kor=joy']); }
    else if (p === 2) { cast = { sht: A, bat: B };
      /* V97: в первый приход вниз Штанга не говорит «вот это мы вчера»: вчера герой играл не здесь */
      L.push(nx === 33 ? ['sht', 'Приехал! Я занял тебе место у печки. Она не греет, зато место хорошее.', 'sht=joy bat=smirk'] : trn ? ['sht', 'Ты в шесть утра на льду был? Сторож сказал, там кто-то бросал.', 'sht=wow bat=smirk'] : win ? ['sht', 'Вот это мы вчера! Я, правда, опять в штангу. Но красиво.', 'sht=joy bat=smirk'] : ['sht', 'Проиграли. Зато автобус завёлся с первого раза.', 'sht=smirk bat=stern']);
      L.push(['bat', 'Конусы расставил. С умным лицом.', 'bat=smirk sht=joy']);
      L.push(['sht', 'Наверху, говорят, клюшки золотые. У нас обычные. Зато свои.', 'sht=smirk bat=norm']);
      L.push(['bat', 'Печка в автобусе греет только водителя. Садись ближе к нему.', 'bat=smirk sht=joy']); }
    else { cast = nx > 44 ? { sht: A, mal: B, bat: C } : { sht: A, bat: C };
      if (nx >= 59) L.push(['bat', 'Сегодня без шуток. Просто посидим.', 'bat=sad::cross sht=sad', 'low']);
      else { L.push(nx <= 42 ? ['sht', 'Три года не виделись. А шнурки ты завязываешь всё так же.', 'sht=joy bat=smirk::cross'] : win ? ['sht', 'Вот это мы вчера! Я, правда, опять в штангу. Стабильность.', 'sht=joy bat=smirk::cross'] : ['sht', 'Проиграли. Весь город уже знает. За хлебом я сегодня не иду.', 'sht=sad bat=stern::cross']);
        L.push(['bat', 'Я на такой лавке сидел. Теперь стою перед ней. Карьера.', 'bat=smirk::cross sht=joy']);
        if (nx > 48 && nx < 55) L.push(['bat', 'Дед звонил. Спросил, кому дали букву. Я сказал. Он хмыкнул и положил трубку. Доволен.', 'bat=smirk::cross sht=joy']);
        if (nx > 44) L.push(['mal', 'А правда, что вас когда-то звали Малой?', 'mal=smirk sht=joy']);
        L.push(['sht', 'Клею клюшку. Штанги мягче не стали.', 'sht=sad bat=smirk::cross']);
        if (nx > 44) L.push(['mal', 'Я клюшки вам перемотал. Криво, зато все.', 'mal=joy sht=smirk']); } }
    // первая реплика: по номеру матча, но не та же, что стояла первой перед прошлым матчем (S.pxh: номер матча и текст)
    if (L.length > 2 && nx < 59) { var k0 = nx % L.length, h = S.pxh, hi = -1, li; if (h && h[0] === nx) { for (li = 0; li < L.length; li++) if (L[li][1] === h[1]) hi = li; }
      if (hi >= 0) k0 = hi; else { if (h && h[0] !== nx && L[k0][1] === h[1]) k0 = (k0 + 1) % L.length; if (!SIM) S.pxh = [nx, L[k0][1]]; }
      L = L.slice(k0).concat(L.slice(0, k0)); }
    return { title: 'РАЗДЕВАЛКА', bg: 'room', warm: p !== 2 || pxLow(nx), cast: cast, lines: L };
  }
