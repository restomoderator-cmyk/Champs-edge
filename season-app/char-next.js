  /* ---------- Три характера прохождения: Капитан, Мастер, Боец ----------
     Характер складывается из решений: у каждого варианта есть черты, каждая черта тянет к одному из трёх характеров.
     Игра не говорит, какой лучше. У каждого есть объявленная сила на льду и объявленная цена.
     Под каждый характер есть свои сцены: в одном прохождении видны только сцены своего характера. */
  var CHR = { c: { n: 'КАПИТАН', w: 'Капитана', how: 'Ты выбираешь раздевалку, партнёра и слово.', plus: 'пас быстрее, его труднее перехватить', minus: 'свой фокус набирается чуть медленнее: ты думаешь не только о себе', ded: 'Говорит в раздевалке, и его слушают. Таких у меня было трое из ста. Остальные только забивали.' },
    m: { n: 'МАСТЕР', w: 'Мастера', how: 'Ты выбираешь фокус, точность и работу.', plus: 'фокус набирается быстрее', minus: 'пас идёт чуть медленнее: партнёры хуже тебя чувствуют', ded: 'Сто бросков после тренировки, и все с головой. Таких у меня было трое из ста. Остальные бросали, чтобы устать.' },
    b: { n: 'БОЕЦ', w: 'Бойца', how: 'Ты выбираешь смелость, упорство и злость под контролем.', plus: 'соперник давит на тебя слабее: ты не отступаешь', minus: 'на лёд ты выходишь с тёплой головой', ded: 'Злится, а играет. Таких у меня было трое из ста. Остальных злость возила, куда хотела.' } };
  var CHV = { 'Верность команде': 'c', 'Ответственность': 'c', 'Честность': 'c', 'Уважение': 'c', 'Дисциплина': 'm', 'Трудолюбие': 'm', 'Любопытство': 'm', 'Спокойствие': 'm', 'Смирение': 'm', 'Смелость': 'b', 'Упорство': 'b', 'Радость игры': 'b' };
  var CHRF = null;
  function chrOf(o) { var n = { c: 0, m: 0, b: 0 }, k, best = 0, out = []; (o.vals || []).forEach(function (v) { if (CHV[v]) n[CHV[v]]++; }); for (k in n) best = Math.max(best, n[k]); if (!best) return []; for (k in n) if (n[k] === best) out.push(k); return out; }
  function chrNow() { if (CHRF) return CHRF; if (SIM) return null; var q = S.chr; if (!q || (q.c + q.m + q.b) < 3) return null; var a = [['c', q.c], ['m', q.m], ['b', q.b]].sort(function (x, y) { return y[1] - x[1]; }); return a[0][1] >= a[1][1] + 1 ? a[0][0] : null; }
  // решение сделано: очко характеру, строка на экране «ты выбрал». Если характер сложился или сменился, игра говорит об этом вслух
  function chrAdd(o, lines) {
    if (SIM) return; var ks = chrOf(o); if (!ks.length) return; var was = chrNow(); S.chr = S.chr || { c: 0, m: 0, b: 0 }; ks.forEach(function (k) { S.chr[k] += 1 / ks.length; });
    lines.push(ks.length === 1 ? 'Так поступил бы ' + CHR[ks[0]].n[0] + CHR[ks[0]].n.slice(1).toLowerCase() + '.' : 'Этот выбор между характерами: ' + ks.map(function (k) { return CHR[k].n[0] + CHR[k].n.slice(1).toLowerCase(); }).join(' и ') + '.');
    var now = chrNow(); if (now && now !== was) { lines.push('Твой характер сложился: ' + CHR[now].n + '. На льду: ' + CHR[now].plus + '. Цена: ' + CHR[now].minus + '.'); S.chrNew = 1; }
  }
  // сила и цена на льду. Действуют с пятого матча, как доверие и раздевалка
  function chrApply(id) {
    var k = chrNow(); if (!k || id <= 4 || !G) return; G.chr = k;
    if (k === 'c') { G.passK *= 0.88; G.breathK *= 1.05; }
    if (k === 'm') { G.breathK *= 0.96; G.passK *= 1.12; }
    if (k === 'b') { G.press = Math.max(0, G.press - 0.06); G.heat = Math.max(G.heat, 0.15); }
  }
  function chrLabel() { var k = chrNow(); return k ? CHR[k].n : ''; }
  function chrScreen() {
    var k = chrNow(), q = S.chr || { c: 0, m: 0, b: 0 }, tot = q.c + q.m + q.b, h = '', kk; view = 'chr'; S.chrNew = 0; save(); ft('chr');
    function bar(id) { var v = tot ? q[id] / tot : 0; return '<div style="display:grid;grid-template-columns:92px 1fr;gap:8px;align-items:center;margin:6px 0"><span class="tag" style="' + (id === k ? '' : 'background:#3a4466;color:#c0cbdc') + '">' + CHR[id].n + '</span><i style="display:block;height:10px;background:#181425"><i style="display:block;height:10px;width:' + Math.round(v * 100) + '%;background:' + (id === k ? '#fee761' : '#5a6988') + '"></i></i></div>'; }
    for (kk in CHR) h += bar(kk);
    var mine = chrScenes(k), all = chrScenes(null), seen = mine.filter(function (s) { return S.sc && S.sc[s]; }).length;
    screen('ХАРАКТЕР', '<span class="tag">КАК ТЫ ПРОХОДИШЬ СЕЗОН</span><h1 class="h1">' + (k ? CHR[k].n : 'ХАРАКТЕР ЕЩЁ СКЛАДЫВАЕТСЯ') + '</h1>' +
      '<p class="lead">' + (k ? CHR[k].how : 'Он складывается из твоих решений. Правильного ответа в них нет: у каждого своя сила и своя цена.') + '</p>' +
      '<section class="panel">' + h + '</section>' +
      (k ? '<section class="panel panel--hot"><h2 class="h2">НА ЛЬДУ</h2><p>Сила: ' + CHR[k].plus + '.</p><p>Цена: ' + CHR[k].minus + '.</p><p class="note">Действует с пятого матча. Характер может смениться, если решения пойдут в другую сторону.</p></section>' : '') +
      '<section class="panel"><h2 class="h2">СЦЕНЫ ХАРАКТЕРА</h2><p>' + (k ? 'Сцен ' + CHR[k].w + ': ' + seen + ' из ' + mine.length + '. Они появляются в раздевалке после матчей.' : 'У каждого характера свои сцены.') + '</p><p class="note">Под замком ещё ' + (all.length - mine.length) + ' ' + (k ? 'открываются другим путём: их видят Капитан, Мастер и Боец по отдельности.' : 'сцен ждут, пока характер сложится.') + '</p></section>',
      '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  function chrScenes(k) { var out = []; for (var s in SCENE.data) if (SCENE.data[s].chr && (!k || SCENE.data[s].chr === k)) out.push(s); return out; }
  function chrOk(key) { var d = SCENE.data[key]; return !d || !d.chr || d.chr === chrNow(); }
  var scnWantC = scnWant; scnWant = function (key) { return chrOk(key) && scnWantC(key); };
  var scenesNewC = scenesNew; scenesNew = function () { return scenesNewC().filter(chrOk); };
  function chrAct(a) { if (a === 'chr') { chrScreen(); return true; } return false; }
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
    cs('12k', 'c', 'КТО НЕСЁТ БАУЛ', 'you sht bat', [
      ['bat', 'Малой. Баул с шайбами сегодня несёшь ты.', 'bat=stern you=wow sht=smirk'],
      ['you', 'Его же несёт тот, кто проиграл на тренировке.', 'you=norm bat=norm'],
      ['bat', 'Его несёт тот, за кем идут. Проверено. Посмотри назад.', 'bat=smirk you=wow', 'hard'],
      ['sht', 'Я просто иду в ту же сторону. Не обольщайся.', 'sht=joy you=joy bat=smirk'],
      ['you', 'Баул тяжёлый. Но нести его почему-то приятно.', 'you=joy', 'low']]);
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
  }, 0);
  if (typeof window !== 'undefined') window.__chr = { force: function (k) { CHRF = k || null; }, now: chrNow, of: chrOf, scenes: chrScenes };
