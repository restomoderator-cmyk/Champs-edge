  /* ---------- Три характера прохождения: Капитан, Мастер, Боец ----------
     Характер складывается из решений: у каждого варианта есть черты, каждая черта тянет к одному из трёх характеров.
     Игра не говорит, какой лучше. У каждого есть объявленная сила на льду и объявленная цена.
     Под каждый характер есть свои сцены: в одном прохождении видны только сцены своего характера. */
  var CHR = { c: { n: 'КАПИТАН', w: 'Капитана', how: 'Ты выбираешь раздевалку, партнёра и слово.', plus: 'пас быстрее, его труднее перехватить', minus: 'свой фокус набирается чуть медленнее: ты думаешь не только о себе', ded: 'Говорит в раздевалке, и его слушают. Таких у меня было трое из ста. Остальные только забивали.' },
    m: { n: 'МАСТЕР', w: 'Мастера', how: 'Ты выбираешь фокус, точность и работу.', plus: 'фокус набирается быстрее', minus: 'пас идёт чуть медленнее: партнёры хуже тебя чувствуют', ded: 'Сто бросков после тренировки, и все с головой. Таких у меня было трое из ста. Остальные бросали, чтобы устать.' },
    b: { n: 'БОЕЦ', w: 'Бойца', how: 'Ты выбираешь смелость, упорство и злость под контролем.', plus: 'соперник давит на тебя слабее: ты не отступаешь', minus: 'на лёд ты выходишь с тёплой головой', ded: 'Злится, а играет. Таких у меня было трое из ста. Остальных злость возила, куда хотела.' } };
  var CHV = { 'Верность команде': 'c', 'Ответственность': 'c', 'Честность': 'c', 'Уважение': 'c', 'Дисциплина': 'm', 'Трудолюбие': 'm', 'Любопытство': 'm', 'Спокойствие': 'm', 'Смирение': 'm', 'Смелость': 'b', 'Упорство': 'b', 'Радость игры': 'b' };
  var CHRF = null, CHRSHOW = null;
  function chrOf(o) { var n = { c: 0, m: 0, b: 0 }, k, best = 0, out = []; (o.vals || []).forEach(function (v) { if (CHV[v]) n[CHV[v]]++; }); for (k in n) best = Math.max(best, n[k]); if (!best) return []; for (k in n) if (n[k] === best) out.push(k); return out; }
  function chrNow() { if (CHRF) return CHRF; if (SIM) return null; var q = S.chr; if (!q || (q.c + q.m + q.b) < 3) return null; var a = [['c', q.c], ['m', q.m], ['b', q.b]].sort(function (x, y) { return y[1] - x[1]; }); return a[0][1] >= a[1][1] + 1 ? a[0][0] : S.chrK && CHR[S.chrK] ? S.chrK : null; } // сложившийся характер держится, пока другой не выйдет вперёд (S.chrK)
  // решение сделано: очко характеру, строка на экране «ты выбрал». Если характер сложился или сменился, игра говорит об этом вслух
  function chrAdd(o, lines) {
    CHRSHOW = null; if (SIM) return; var ks = chrOf(o); if (!ks.length) return; var was = chrNow(); S.chr = S.chr || { c: 0, m: 0, b: 0 }; ks.forEach(function (k) { S.chr[k] += 1 / ks.length; });
    /* V48: строка говорит, что выбор делает с характером, а не «так поступил бы Капитан» при шапке «Мастер» */
    var DT = { c: 'Капитану', m: 'Мастеру', b: 'Бойцу' }; lines.push(ks.length === 1 ? (was === ks[0] ? 'Этот выбор по твоему характеру: ' + CHR[was].n[0] + CHR[was].n.slice(1).toLowerCase() + '.' : 'Этот выбор тянет твой характер к ' + DT[ks[0]] + '.') : 'Этот выбор тянет твой характер и к ' + ks.map(function (k) { return DT[k]; }).join(', и к ') + '.');
    var now = chrNow(); if (now) S.chrK = now;
    // отдельный экран только в первый раз, когда характер сложился (S.chrSeen). Смена характера экраном не прерывает игру: показатель наверху раздевалки мерцает, пока его не откроют (S.chrNew, S.chrWas: кем был раньше).
    // Старое сохранение, где характер уже сложился, сюда приходит с was и без S.chrSeen: для него это смена, экрана нет
    if (now && now !== was) { var first = !was && !S.chrSeen; lines.push(first ? 'Твой характер сложился: ' + CHR[now].n + '. Что это значит на льду, покажет следующий экран.' : 'Твой характер сложился по-новому: ' + CHR[now].n + '. Что это значит на льду, смотри в раздевалке: показатель наверху.'); S.chrNew = 1; if (was) S.chrWas = was; else delete S.chrWas; CHRSHOW = first ? { k: now, was: null } : null; } else CHRSHOW = null;
  }
  // сила и цена на льду. Действуют с пятого матча, как доверие и раздевалка
  function chrApply(id) {
    var k = chrNow(); if (!k || id <= 4 || !G) return; G.chr = k;
    if (k === 'c') { G.passK *= 0.88; G.breathK *= 1.05; }
    if (k === 'm') { G.breathK *= 0.96; G.passK *= 1.12; }
    if (k === 'b') { G.press = Math.max(0, G.press - 0.06); G.heat = Math.max(G.heat, 0.15); }
  }
  function chrLabel() { var k = chrNow(); return k ? CHR[k].n : ''; }
  // показатель характера наверху раздевалки, в карточке игрока рядом с доверием, раздевалкой и репутацией. Пока характер не сложился, на его месте серая плашка «СКЛАДЫВАЕТСЯ» (R7-2Б): не мерцает, открывает тот же экран характера. После смены характера мерцает до первого нажатия
  function chrChip() { var k = chrNow(); if (SIM) return ''; if (!k) return '<span class="hchr hchr--none" id="hchr" data-act="chr" role="button" tabindex="0" aria-label="Характер складывается. Нажми, чтобы прочитать, из чего он складывается">СКЛАДЫВАЕТСЯ ▸</span>'; var nw = !!S.chrNew;
    return '<span class="hchr' + (nw ? ' hchr--new' : '') + '" id="hchr" data-act="chr" role="button" tabindex="0" aria-label="Твой характер: ' + CHR[k].n[0] + CHR[k].n.slice(1).toLowerCase() + (nw ? '. Новое: нажми, чтобы прочитать силу и цену' : '. Нажми, чтобы прочитать силу и цену') + '">' + (nw ? '! ' : '') + CHR[k].n + ' ▸</span>'; }
  function chrScreen() {
    var k = chrNow(), q = S.chr || { c: 0, m: 0, b: 0 }, tot = q.c + q.m + q.b, h = '', kk, was = S.chrNew && k && S.chrWas && S.chrWas !== k && CHR[S.chrWas] ? S.chrWas : null; view = 'chr'; S.chrNew = 0; delete S.chrWas; if (k) S.chrSeen = 1; save(); ft('chr');
    function bar(id) { var v = tot ? q[id] / tot : 0; return '<div style="display:grid;grid-template-columns:92px 1fr;gap:8px;align-items:center;margin:6px 0"><span class="tag" style="' + (id === k ? '' : 'background:#3a4466;color:#c0cbdc') + '">' + CHR[id].n + '</span><i style="display:block;height:10px;background:#181425"><i style="display:block;height:10px;width:' + Math.round(v * 100) + '%;background:' + (id === k ? '#fee761' : '#5a6988') + '"></i></i></div>'; }
    for (kk in CHR) h += bar(kk);
    var mine = chrScenes(k), all = chrScenes(null), seen = mine.filter(function (s) { return S.sc && S.sc[s]; }).length;
    screen('ХАРАКТЕР', (was ? '<span class="tag tag--red">ХАРАКТЕР СМЕНИЛСЯ</span>' : '<span class="tag">КАК ТЫ ПРОХОДИШЬ СЕЗОН</span>') + '<h1 class="h1">' + (k ? CHR[k].n : 'ХАРАКТЕР ЕЩЁ СКЛАДЫВАЕТСЯ') + '</h1>' +
      '<p class="lead">' + (k ? CHR[k].how + (was ? ' Раньше твои решения вели к характеру ' + CHR[was].n + '. Теперь их больше здесь.' : '') : 'Он складывается из твоих решений. Правильного ответа в них нет: у каждого своя сила и своя цена.') + '</p>' +
      '<section class="panel">' + h + '</section>' +
      (k ? '<section class="panel panel--hot"><h2 class="h2">НА ЛЬДУ</h2><p>Сила: ' + CHR[k].plus + '.</p><p>Цена: ' + CHR[k].minus + '.</p><p class="note">Действует с пятого матча. Характер может смениться, если решения пойдут в другую сторону.</p></section>' : '') +
      '<section class="panel"><h2 class="h2">СЦЕНЫ ХАРАКТЕРА</h2><p>' + (k ? 'Сцен ' + CHR[k].w + ': ' + seen + ' из ' + mine.length + '. Они появляются в раздевалке после матчей.' : 'У каждого характера свои сцены.') + '</p><p class="note">Под замком ещё ' + (all.length - mine.length) + ' ' + (k ? 'открываются другим путём: их видят Капитан, Мастер и Боец по отдельности.' : 'сцен ждут, пока характер сложится.') + '</p></section>',
      '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  function chrScenes(k) { var out = []; for (var s in SCENE.data) if (SCENE.data[s].chr && SCENE.data[s].chr !== 'n' && (!k || SCENE.data[s].chr === k)) out.push(s); return out; }
  function chrOk(key) { var d = SCENE.data[key]; return !d || !d.chr || d.chr === (chrNow() || 'n'); }
  var scnWantC = scnWant; scnWant = function (key) { return chrOk(key) && scnWantC(key); };
  var scenesNewC = scenesNew; scenesNew = function () { return scenesNewC().filter(chrOk); };
  // V49: характер сложился в первый раз. Сила и цена показаны отдельным экраном сразу после экрана «ты выбрал», а не строкой в общем списке. Дальше он живёт показателем наверху раздевалки (chrChip)
  function chrCard(c) { var k = c.k; S.chrSeen = 1; S.chrNew = 0; delete S.chrWas; save();
    screen('ХАРАКТЕР', '<span class="tag tag--red">' + (c.was ? 'ХАРАКТЕР СМЕНИЛСЯ' : 'ХАРАКТЕР СЛОЖИЛСЯ') + '</span><h1 class="h1" style="color:#fee761">ТВОЙ ХАРАКТЕР: ' + CHR[k].n + '</h1>' +
      '<p class="lead">' + CHR[k].how + (c.was && CHR[c.was] ? ' Раньше твои решения вели к характеру ' + CHR[c.was].n + '. Теперь их больше здесь.' : ' Он сложился из твоих решений.') + '</p>' +
      '<section class="panel panel--hot"><h2 class="h2">НА ЛЬДУ</h2><p>Сила: ' + CHR[k].plus + '.</p><p>Цена: ' + CHR[k].minus + '.</p><p class="note">Действует с пятого матча. Характер останется с тобой, пока решения не пойдут в другую сторону. Теперь он наверху раздевалки, рядом с доверием: нажми на него, чтобы перечитать.</p></section>',
      '<button class="btn" type="button" data-act="decided">ДАЛЬШЕ ▶</button>'); }
  function chrAct(a) { if (a === 'chr') { chrScreen(); return true; }
    if (a === 'decided' && CHRSHOW) { var c = CHRSHOW; CHRSHOW = null; if (!SIM && chrNow() === c.k) { chrCard(c); return true; } }
    return false; }
  /* --- сцены характеров. Ключ: номер матча и буква (k капитан, m мастер, f боец). Появляются в раздевалке после матча --- */
  // сцены добавляются после того, как игра расставит матчи по порядку сезона: номера в ключах настоящие
  setTimeout(function () {
    var SEAT = [[70, 102, 'sit'], [140, 102, 'sit'], [10, 102, 'sit'], [256, 114, 'cross']];
    function cs(key, chr, title, who, lines, warm) { var c = {}; who.split(' ').forEach(function (w, i) { c[w] = SEAT[i]; }); SCENE.data[key] = { title: title, bg: 'room', warm: warm !== false, cast: c, lines: lines, chr: chr }; }
    // КАПИТАН
    cs('7k', 'c', 'ЛАВКА', 'you sht', [
      ['you', 'Все ушли. Штанга сидит в форме и смотрит на свои коньки.', 'you=norm sht=sad', 'low'],
      ['sht', 'Иди. Я догоню.', 'sht=sad you=norm'],
      ['you', 'Я не тороплюсь.', 'you=norm sht=sad'],
      ['sht', 'Тот гол был с моей потери. Все видели.', 'sht=sad you=norm', 'low'],
      ['you', 'Видели. А ещё видели, как ты потом лёг под бросок. Про это тоже помнят.', 'you=stern sht=wow', 'hard'],
      ['sht', 'Ты всегда так? Садишься рядом и ждёшь?', 'sht=smirk you=smirk'],
      ['you', 'Не знаю. Кажется, да.', 'you=joy sht=joy']]);
    cs('12k', 'c', 'КТО НЕСЁТ СУМКУ', 'you sht bat', [
      ['bat', 'Малой. Сумку с шайбами сегодня несёшь ты.', 'bat=stern you=wow sht=smirk'],
      ['you', 'Её же несёт тот, кто проиграл на тренировке.', 'you=norm bat=norm'],
      ['bat', 'Её несёт тот, за кем идут. Проверено. Посмотри назад.', 'bat=smirk you=wow', 'hard'],
      ['sht', 'Я просто иду в ту же сторону. Не обольщайся.', 'sht=joy you=joy bat=smirk'],
      ['you', 'Сумка тяжёлая. Но нести её почему-то приятно.', 'you=joy', 'low']]);
    cs('17k', 'c', 'ГОЛОС', 'you ded', [
      ['ded', 'В перерыве говорил ты. Не Батя. Ты.', 'ded=stern you=norm'],
      ['you', 'Я не собирался. Само вышло.', 'you=sad ded=norm'],
      ['ded', 'Само выходит у тех, кому не всё равно. Теперь слушай цену.', 'ded=norm you=norm'],
      ['ded', 'Тебя будут слушать и тогда, когда ты неправ. Особенно тогда.', 'ded=stern you=wow', 'hard'],
      ['you', 'И что делать?', 'you=norm ded=norm'],
      ['ded', 'Говорить реже, чем хочется. И первым называть свою ошибку. Тогда голос не сотрётся.', 'ded=smirk you=norm'],
      ['you', 'Он записал что-то в блокнот. Одно слово. Я не разглядел.', 'you=norm', 'low']]);
    // МАСТЕР
    cs('7m', 'm', 'ПУСТОЙ ЛЁД', 'you ded', [
      ['you', 'Тренировка кончилась час назад. Я бросаю. Свет на катке гаснет по одной лампе.', 'you=norm', 'low'],
      ['ded', 'Сколько?', 'ded=stern you=wow'],
      ['you', 'Сто двенадцать.', 'you=joy ded=norm'],
      ['ded', 'Я спросил не это. Сколько с головой?', 'ded=stern you=norm', 'hard'],
      ['you', 'Не считал.', 'you=sad ded=norm'],
      ['ded', 'Вот их и считай. Десять с выдохом дороже ста без него. Сто без него учат руку бросать без головы.', 'ded=norm you=norm'],
      ['you', 'Тогда ещё десять.', 'you=stern ded=smirk'],
      ['ded', 'Десять. И свет я не выключаю.', 'ded=smirk you=joy']]);
    cs('12m', 'm', 'ТЕТРАДЬ', 'you sht', [
      ['sht', 'У тебя из сумки выпала тетрадь. Я не читал. Ладно, читал.', 'sht=smirk you=wow'],
      ['sht', 'Там каждый бросок. Откуда, куда, была ли холодная голова. Ты ненормальный.', 'sht=wow you=smirk'],
      ['you', 'Я хочу понять, почему одни заходят, а другие нет.', 'you=norm sht=norm'],
      ['sht', 'И почему?', 'sht=norm you=norm'],
      ['you', 'Почти всегда дело в секунде до броска. А не в самом броске.', 'you=stern sht=wow', 'hard'],
      ['sht', 'Запиши и про меня. Что я в эту секунду обычно ору.', 'sht=joy you=joy'],
      ['you', 'Уже записано. Страница шесть.', 'you=smirk sht=wow']]);
    cs('17m', 'm', 'ОДИН', 'you bat', [
      ['bat', 'Ты лучший в команде по точности. Знаешь?', 'bat=norm you=norm'],
      ['you', 'Знаю. Я считаю.', 'you=smirk bat=stern'],
      ['bat', 'А кто у нас лучший по передачам на тебя?', 'bat=stern you=wow'],
      ['you', 'Не считал.', 'you=sad bat=norm', 'low'],
      ['bat', 'Вот это и есть цена. Ты работаешь больше всех и работаешь один. Мастеру так проще. Команде нет.', 'bat=stern you=sad', 'hard'],
      ['you', 'Мне что, бросать меньше?', 'you=norm bat=norm'],
      ['bat', 'Бросай столько же. Только половину бросков делай с чужого паса. Позови кого-нибудь.', 'bat=smirk you=norm'],
      ['you', 'Я написал Штанге. Он ответил через четыре секунды.', 'you=joy', 'low']]);
    // БОЕЦ
    cs('7f', 'b', 'КОСТЯШКИ', 'you ded', [
      ['ded', 'Руку покажи.', 'ded=stern you=norm'],
      ['you', 'Ерунда. Об борт.', 'you=smirk ded=stern'],
      ['ded', 'Об борт. После свистка. Со злости.', 'ded=stern you=sad', 'hard'],
      ['you', 'Я же не полез в драку. Я сдержался.', 'you=norm ded=norm'],
      ['ded', 'Сдержался. Это правда, и это много. Теперь следующая ступень.', 'ded=norm you=norm'],
      ['ded', 'Злость у тебя есть, и она хорошая. Это топливо. Только за руль её не пускай.', 'ded=smirk you=wow', 'hard'],
      ['you', 'А кто за рулём?', 'you=norm ded=norm'],
      ['ded', 'Выдох. Он один умеет водить.', 'ded=smirk you=joy']]);
    cs('12f', 'b', 'НЕ ОТСТУПИЛ', 'you sht', [
      ['sht', 'Их двадцать второй весь матч лез ко мне. Ты встал между нами.', 'sht=norm you=norm'],
      ['you', 'Он был выше меня на голову.', 'you=smirk sht=smirk'],
      ['sht', 'На полторы. И ты ничего не сделал. Просто встал и смотрел.', 'sht=wow you=norm'],
      ['you', 'Если бы я ударил, меня бы удалили. А ты остался бы с ним один.', 'you=stern sht=wow', 'hard'],
      ['sht', 'Ты это успел подумать? Там?', 'sht=wow you=smirk'],
      ['you', 'Я выдохнул. Остальное подумалось само.', 'you=joy sht=joy']]);
    cs('17f', 'b', 'ПОСЛЕ СВИСТКА', 'you bat', [
      ['bat', 'Судья сегодня смотрел на тебя чаще, чем на шайбу.', 'bat=stern you=smirk'],
      ['you', 'Я ничего не нарушил.', 'you=norm bat=stern'],
      ['bat', 'Не нарушил. Но у тебя уже есть имя. Судьи его знают, соперники тоже.', 'bat=norm you=wow'],
      ['bat', 'Это цена бойца. Тебя будут цеплять первым, потому что знают: ты ответишь.', 'bat=stern you=sad', 'hard'],
      ['you', 'А если не отвечу?', 'you=norm bat=norm'],
      ['bat', 'Тогда они потратят на тебя силы и останутся ни с чем. Лучший ответ бойца: гол в их меньшинстве.', 'bat=smirk you=joy'],
      ['you', 'Запомнил. Отвечать шайбой.', 'you=stern bat=smirk']]);
    if (view === 'home' && typeof home === 'function') home();
    // конец пути 1: Дед называет твой характер своими словами. Если характер не сложился, говорит об этом прямо (сцена 20n)
    cs('20k', 'c', 'ДЕД О ТЕБЕ', 'you ded', [
      ['ded', 'Сиди. Про бросок говорить не буду. Бросок у тебя есть.', 'ded=stern you=norm'],
      ['ded', 'Я весь сезон смотрел не на тебя. Я смотрел на тех, кто рядом с тобой.', 'ded=norm you=wow', 'low'],
      ['you', 'И что там?', 'you=norm ded=norm'],
      ['ded', 'Штанга стал отдавать первым. Батя стал говорить вслух. При тебе люди играют лучше, чем без тебя.', 'ded=norm you=wow'],
      ['ded', 'Это называется капитан. Букву на свитер шьют потом. Сначала вот это.', 'ded=stern you=norm', 'hard'],
      ['you', 'А цена?', 'you=norm ded=smirk'],
      ['ded', 'Ты думаешь за пятерых, а дышишь за одного. Твой выдох всегда будет чуть длиннее. Плати. Оно того стоит.', 'ded=smirk you=smirk']]);
    cs('20m', 'm', 'ДЕД О ТЕБЕ', 'you ded', [
      ['ded', 'Сиди. Свет на катке вчера горел до одиннадцати. Сторож думал, что забыли выключить.', 'ded=stern you=smirk'],
      ['you', 'Это я. Сто бросков.', 'you=norm ded=norm'],
      ['ded', 'Знаю. Я стоял наверху и считал. Сто четыре.', 'ded=smirk you=wow'],
      ['ded', 'Тебе мало попасть. Тебе надо понять, почему попал. Таких зовут мастерами.', 'ded=stern you=norm', 'hard'],
      ['you', 'Это плохо?', 'you=norm ded=norm'],
      ['ded', 'Это одиноко. Партнёры за тобой не успевают: твой пас идёт туда, где они будут завтра. Учись ждать их сегодня.', 'ded=norm you=sad', 'low'],
      ['you', 'Постараюсь.', 'you=norm ded=smirk'],
      ['ded', 'Не старайся. Считай. У тебя это лучше получается.', 'ded=smirk you=joy']]);
    cs('20f', 'b', 'ДЕД О ТЕБЕ', 'you ded', [
      ['ded', 'Сиди. Тебя в этом сезоне роняли чаще всех в команде. Я вёл счёт.', 'ded=stern you=smirk'],
      ['you', 'И сколько?', 'you=norm ded=norm'],
      ['ded', 'Сорок один раз. Встал ты тоже сорок один раз. Вот эту цифру я и записал.', 'ded=norm you=wow'],
      ['ded', 'Злишься ты быстро. Но играешь ты злым, а не злость играет тобой. Таких зовут бойцами.', 'ded=stern you=norm', 'hard'],
      ['you', 'А цена?', 'you=norm ded=norm'],
      ['ded', 'На лёд ты выходишь уже тёплым. Другим до кипения далеко, тебе два шага. Выдох тебе нужнее, чем всем остальным.', 'ded=norm you=sad', 'low'],
      ['you', 'Я помню. Сначала выдох.', 'you=stern ded=smirk'],
      ['ded', 'Потом всё остальное. Иди.', 'ded=smirk you=joy']]);
    cs('20n', 'n', 'ДЕД О ТЕБЕ', 'you ded', [
      ['ded', 'Сиди. Я весь сезон пытался понять, кто ты. Капитан, мастер или боец.', 'ded=stern you=norm'],
      ['you', 'И кто?', 'you=norm ded=norm'],
      ['ded', 'Пока все трое понемногу. Сегодня ты за партнёра, завтра за бросок, послезавтра за драку.', 'ded=smirk you=smirk'],
      ['ded', 'В шестнадцать так и бывает. Но наверху спросят быстро. Отвечать придётся выбором, а не словами.', 'ded=stern you=norm', 'hard'],
      ['you', 'А если я не знаю?', 'you=sad ded=norm', 'low'],
      ['ded', 'Узнаешь. Характер складывается из решений. Ты принял ещё не все.', 'ded=norm you=norm']]);
    // сцены характеров в путях 2 и 3: по четыре на характер (после матчей 24, 36, 46 и 54). Есть только в сборке со всеми путями
    if (MATCHES.length > 40) {
      // КАПИТАН
      cs('24k', 'c', 'ТРЕТЬЕ ЗВЕНО', 'you pr', [
        ['pr', 'Тебе вон туда: там Король, журналисты и торт с твоим номером.', 'pr=smirk you=norm'],
        ['you', 'Успею. Ты сегодня два раза лёг под бросок.', 'you=norm pr=wow'],
        ['pr', 'Это никто не считает.', 'pr=sad you=norm', 'low'],
        ['you', 'Я считал. Два.', 'you=stern pr=norm'],
        ['pr', 'Рядом со мной уже так сидел один. Потом он пересел.', 'pr=sad you=norm', 'low'],
        ['you', 'Сегодня я сижу тут.', 'you=norm pr=smirk'],
        ['pr', 'Сегодня. Ладно. Сегодня тоже считается.', 'pr=smirk you=smirk']], false);
      // V70: торт с номером только после взятой серии
      SCENE.data['24k'].make = function () { var L = SCENE.data['24k'].lines.slice(); L[0] = ['pr', (S.res || {})[24] !== 0 ? 'Тебе вон туда: там Король, журналисты и торт с твоим номером.' : 'Тебе вон туда: там Король и журналисты. Про буллиты спросят у тебя.', 'pr=smirk you=norm']; return L; };
      cs('36k', 'c', 'БЕЗ БУКВЫ', 'you sht bat', [
        ['sht', 'Молодой вон сидит, шнурки рвёт. У него вторая ошибка за период.', 'sht=sad you=norm bat=norm'],
        ['you', 'Иду.', 'you=norm sht=norm'],
        ['bat', 'Буквы у тебя здесь нет. Ты не обязан.', 'bat=stern you=norm'],
        ['you', 'Потому и иду. С буквой это была бы работа.', 'you=stern bat=wow'],
        ['bat', 'А без буквы?', 'bat=norm you=norm'],
        ['you', 'А без буквы просто свой.', 'you=smirk bat=smirk sht=joy']]);
      cs('46k', 'c', 'ЧУЖОЙ ШКАФЧИК', 'you mal sht', [
        ['mal', 'Мне сказали, что это место ветерана. Я не знал. Я уже вещи разложил.', 'mal=sad you=norm sht=norm'],
        ['you', 'Он сидел тут двенадцать лет. Спроси его сам, он отдаст.', 'you=norm mal=wow'],
        ['mal', 'А если не отдаст?', 'mal=sad you=smirk'],
        ['you', 'Тогда сядешь рядом со мной, у окна. Там дует.', 'you=smirk mal=norm'],
        ['sht', 'Там всегда дует. Это у него наследственное.', 'sht=joy you=joy mal=wow'],
        ['mal', 'Я спрошу. Сам.', 'mal=stern you=norm sht=norm']]);
      cs('54k', 'c', 'СЕРЕДИНА АВТОБУСА', 'you sht', [
        ['sht', 'Ты заметил? Молодые садятся в автобусе там, где сел ты.', 'sht=smirk you=norm'],
        ['you', 'Заметил. Поэтому сажусь в середину.', 'you=norm sht=wow'],
        ['sht', 'Раньше ты сидел сзади, в наушниках.', 'sht=norm you=smirk'],
        ['you', 'Сзади не видно, кто молчит.', 'you=stern sht=norm', 'low'],
        ['sht', 'А кто сегодня молчит?', 'sht=norm you=norm'],
        ['you', 'Малой. Он молчит третий день. Сяду к нему на обратном пути.', 'you=norm sht=smirk']]);
      // МАСТЕР
      // утро после матча 24: сцена не спорит с выбором вечера и идёт раньше 25a (порядок задаёт scenesNew)
      cs('24m', 'm', 'РАНЬШЕ ВСЕХ', 'you kep', [
        ['kep', 'Вчера ты забил решающий. А сегодня пришёл раньше всех.', 'kep=norm you=norm'],
        ['you', 'Я попал. Но рука пошла раньше выдоха. Мне повезло.', 'you=stern kep=wow'],
        ['kep', 'Трибунам всё равно.', 'kep=smirk you=norm'],
        ['you', 'Вратарю в следующий раз будет не всё равно.', 'you=norm kep=norm'],
        ['kep', 'Двадцать шайб. Потом собираешь ведро.', 'kep=stern you=smirk'],
        ['you', 'Двадцать пять.', 'you=smirk kep=smirk'],
        ['kep', 'Двадцать. Я тоже человек.', 'kep=joy you=joy']], false); SCENE.data['24m'].pre = 1;
      // V70, T9: утро после буллитов говорит то, что было на льду: серия взята или отдана (S.res[24]), все ли голы с фокусом (S.p2.so: [голы, голы соперника, голов с фокусом])
      SCENE.data['24m'].make = function () { var so = (S.p2 || {}).so, w = (S.res || {})[24] !== 0, g = so ? so[0] : null, clean = !!so && g > 0 && so[2] >= g; return [
        ['kep', w ? 'Вчера ты вытащил серию буллитов. А сегодня пришёл раньше всех.' : 'Вчера серию буллитов отдали. А сегодня ты пришёл раньше всех.', 'kep=norm you=norm'],
        ['you', !w ? (g ? 'Свои я забил не все. Где не забил, рука пошла раньше выдоха.' : 'Я не забил ни одного. Каждый раз рука шла раньше выдоха.') : clean ? 'Вчера все голы были с выдоха. Хочу, чтобы так выходило и на пустом льду.' : 'Я попал. Но рука пошла раньше выдоха. Мне повезло.', 'you=stern kep=wow'],
        ['kep', w ? 'Трибунам всё равно.' : 'Трибуны к пятнице забудут.', 'kep=smirk you=norm'],
        ['you', w ? 'Вратарю в следующий раз будет не всё равно.' : 'Я не забуду. И вратарь тоже.', 'you=norm kep=norm'],
        ['kep', 'Двадцать шайб. Потом собираешь ведро.', 'kep=stern you=smirk'],
        ['you', 'Двадцать пять.', 'you=smirk kep=smirk'],
        ['kep', 'Двадцать. Я тоже человек.', 'kep=joy you=joy']]; };
      cs('36m', 'm', 'ТЕТРАДЬ', 'you sht', [
        ['sht', 'Опять пишешь?', 'sht=smirk you=norm'],
        ['you', 'Лёд здесь мягкий. Шайба после отскока идёт ниже. Записал.', 'you=norm sht=wow'],
        ['sht', 'Наверху ты не писал.', 'sht=norm you=sad'],
        ['you', 'Наверху я думал, что уже всё умею.', 'you=sad sht=norm', 'low'],
        ['sht', 'И как?', 'sht=norm you=norm'],
        ['you', 'Тетрадь стала толще.', 'you=smirk sht=joy']]);
      cs('46m', 'm', 'ДО ЧЕТЫРЁХ', 'you mal', [
        ['mal', 'Как у вас столько бросков с выдохом? Я не успеваю.', 'mal=norm you=norm'],
        ['you', 'Считаю до четырёх.', 'you=norm mal=wow'],
        ['mal', 'И всё?', 'mal=wow you=smirk'],
        ['you', 'Считаю так четырнадцать лет. И всё.', 'you=smirk mal=sad'],
        ['mal', 'А быстрее можно?', 'mal=norm you=norm'],
        ['you', 'Можно. Будет хуже.', 'you=stern mal=norm', 'hard'],
        ['mal', 'Раз. Два. Три. Четыре.', 'mal=stern you=joy', 'low']]);
      cs('54m', 'm', 'НА ЧАС РАНЬШЕ', 'you bat', [
        ['bat', 'Ты приходишь на час раньше всех. Сторож жалуется.', 'bat=smirk you=norm'],
        ['you', 'В двадцать хватало десяти минут разминки. В тридцать тело просит час.', 'you=norm bat=norm'],
        ['bat', 'Жалуешься?', 'bat=stern you=smirk'],
        ['you', 'Записываю. Тело теперь тоже соперник. Про соперника надо знать, где он устаёт.', 'you=stern bat=wow'],
        ['bat', 'И где?', 'bat=norm you=norm'],
        ['you', 'К третьему периоду. Поэтому первые два я играю проще.', 'you=norm bat=smirk']]);
      // БОЕЦ
      cs('24f', 'b', 'СЛЕДУЮЩАЯ СМЕНА', 'you kor', [
        ['kor', 'В основное время тебе дали клюшкой по рукам. Судья не видел.', 'kor=norm you=norm'],
        ['you', 'Видел я.', 'you=stern kor=smirk'],
        ['kor', 'И?', 'kor=smirk you=norm'],
        ['you', 'И вышел на следующую смену.', 'you=norm kor=wow'],
        ['kor', 'Я бы упал и полежал. Дали бы удаление.', 'kor=joy you=norm'],
        ['you', 'А я бы потом так же легко не встал.', 'you=stern kor=norm', 'hard'],
        ['kor', 'Упрямый. Это пройдёт.', 'kor=smirk you=smirk'],
        ['you', 'Пока не прошло.', 'you=smirk kor=norm']], false);
      cs('36f', 'b', 'ВНИЗУ ТОЖЕ БЬЮТ', 'you bat', [
        ['bat', 'Тебя сегодня трижды уронили.', 'bat=norm you=norm'],
        ['you', 'Четыре раза. Четвёртый судья не заметил.', 'you=smirk bat=wow'],
        ['bat', 'Внизу бьют сильнее. Здесь тебя беречь некому.', 'bat=stern you=norm'],
        ['you', 'Наверху меня берегли, и я разучился падать. Учусь заново.', 'you=norm bat=norm', 'low'],
        ['bat', 'И как?', 'bat=norm you=norm'],
        ['you', 'Встаю быстрее, чем месяц назад.', 'you=stern bat=smirk']]);
      cs('46f', 'b', 'В БОРТУ ВДВОЁМ', 'you mal sht', [
        ['mal', 'Он впечатал меня в борт со всей силы. Я туда больше не полезу.', 'mal=sad you=norm sht=norm'],
        ['you', 'Полезешь. В следующей смене, вместе со мной. Я первый.', 'you=stern mal=wow'],
        ['mal', 'А если опять?', 'mal=sad you=smirk'],
        ['you', 'Тогда нас в борту будет двое. Вдвоём там тесно и не так страшно.', 'you=smirk mal=norm'],
        ['sht', 'Он не шутит. В шестнадцать он так же водил туда меня.', 'sht=joy you=joy mal=wow'],
        ['mal', 'И вы ходили?', 'mal=wow sht=smirk'],
        ['sht', 'Ходил. Боялся и ходил. Это и называется ходить.', 'sht=stern mal=norm you=norm']]);
      cs('54f', 'b', 'ПОД ШАЙБУ', 'you bat', [
        ['bat', 'В плей-офф под шайбу ложатся молодые. Ты капитан, ты не обязан.', 'bat=stern you=norm'],
        ['you', 'Если не лягу я, они решат, что можно не ложиться.', 'you=stern bat=norm'],
        ['bat', 'Больно же.', 'bat=norm you=smirk', 'low'],
        ['you', 'Больно. Но словами этому не научишь.', 'you=norm bat=wow'],
        ['bat', 'Дед говорил то же самое.', 'bat=smirk you=wow'],
        ['you', 'Знаю. Я у него и подслушал.', 'you=joy bat=joy']]);
    }
  }, 0);
  if (typeof window !== 'undefined') window.__chr = { force: function (k) { CHRF = k || null; }, now: chrNow, of: chrOf, scenes: chrScenes, chip: chrChip, home: function () { home(); } };
