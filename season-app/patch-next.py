# Правки текстов копии игры поверх patch2.py (запускается из build_next.py во временной папке)
p='mvp2.html';s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
rep("Защитник: бросок из-за синей линии летит быстрее и пробивает одного защитника, но разворачивается он тяжелее.","Защитник: бросок из-за синей линии летит быстрее, а его щелчок издалека вратарь не успевает прочитать. Разворачивается он тяжелее.")
rep("Три отрезка по 35 секунд.","' + (m.id === 1 ? 'Три коротких отрезка по 25 секунд.' : 'Три отрезка по 35 секунд.') + '")
rep("<title>Edge Season Two Thumbs</title>","<title>Edge Season Next</title>")
rep("    brief(m);\n  }\n  function brief(m) {","    if (m.pre && !(S.pre && S.pre[id])) return m.pre(function () { brief(m); });\n    brief(m);\n  }\n  function brief(m) {")
rep("var si = Math.random() < 0.5 ? 0 : 1,","var si = Math.floor(Math.random() * opts.length),")
rep("Четыре матча пройдены. Дальше в полной версии: дерби и первый месяц до конца.","Все готовые матчи пройдены. Продолжение в работе.")
rep(": '<span class=\"tag tag--mute\">В НАСТОЯЩЕЙ ЖИЗНИ</span><h1 class=\"h1\">ДЕНЬ, КОГДА МАЛО ИГРАЛ</h1>",": MATCHES[id - 1].life ? '<span class=\"tag tag--mute\">В НАСТОЯЩЕЙ ЖИЗНИ</span><h1 class=\"h1\">' + MATCHES[id - 1].life.h + '</h1><p class=\"lead\">' + MATCHES[id - 1].life.t + '</p>' : '<span class=\"tag tag--mute\">В НАСТОЯЩЕЙ ЖИЗНИ</span><h1 class=\"h1\">ДЕНЬ, КОГДА МАЛО ИГРАЛ</h1>")
rep("case 'quit': x = 'вышел из матча'; break;","case 'quit': x = 'вышел из матча'; break;\n      case 'word': x = 'сказал своё слово, шум ушёл'; break;")
rep("    screen(m.name, '<span class=\"tag\">МАТЧ","    extra += worldBrief(m);\n    screen(m.name, '<span class=\"tag\">МАТЧ")
rep("'<span>РАЗДЕВАЛКА</span>' + pips(S.room) +","'<span>РАЗДЕВАЛКА</span>' + pips(S.room) + '<span>РЕПУТАЦИЯ</span>' + pips(S.rep || 0) +")
rep("var nb = { home: 1, decide: 1, decided: 1, quit: 1, result: 1, fix: 1 };","var nb = { home: 1, decide: 1, decided: 1, quit: 1, result: 1, fix: 1, world: 1 };")
rep("icept: 'защитник перехватил пас' }","icept: 'защитник перехватил пас', badpass: 'пас партнёра не дошёл' }")
rep("case 'word': x = 'сказал своё слово, шум ушёл'; break;","case 'word': x = 'сказал своё слово, шум ушёл'; break;\n      case 'path_end': x = 'ИТОГ ПУТИ, баллов ' + r.sc; break;")
rep("if (!S.done[MATCHES[i].id]) return MATCHES[i].id;","if (!S.done[MATCHES[i].id] && !MATCHES[i].pool) return MATCHES[i].id;")
rep("var done = S.done[m.id], open = m.id === nx,","if (m.id === 13) h += '<h2 class=\"h2\">ОБЫЧНЫЕ МАТЧИ: ИГРАЙ ЛЮБЫЕ' + (S.done[7] ? '' : ' ПОСЛЕ ДЕРБИ') + '</h2>' + (S.rec ? '<p class=\"note\">Рекорд тренировки: идеальных бросков ' + S.rec + '</p>' : '');\n      if (m.id === 28) h += '<h2 class=\"h2\">ОБЫЧНЫЕ МАТЧИ ВТОРОГО ПУТИ' + (S.done[22] ? '' : ': ПОСЛЕ ДЕБЮТА') + '</h2>';\n      var done = S.done[m.id], open = m.pool ? !!S.done[m.pool2 ? 22 : 7] && !done : m.id === nx,")
rep("function screen(title, body, foot) { app.innerHTML = hud(title) + '<main class=\"stage gut\" id=\"stage\"><div class=\"stage__in\">' + body + '</div></main>' + (foot ? '<div class=\"foot gut\">' + foot + '</div>' : ''); }","function screen(title, body, foot) { app.innerHTML = hx(hud(title)) + '<main class=\"stage gut\" id=\"stage\"><div class=\"stage__in\">' + hx(body) + '</div></main>' + (foot ? '<div class=\"foot gut\">' + hx(foot) + '</div>' : ''); }")
rep("if (!S.sound || !audio || audio.state","if (!S.sound || S.music === false || !audio || audio.state")
rep("<button class=\"btn btn--ghost\" type=\"button\" data-act=\"logs\">ЖУРНАЛ ТЕСТА</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"wipeask\">НАЧАТЬ ЗАНОВО</button>');","<button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button>');")
rep("    if (a === 'life1go') {","    if (a === 'settings') return settings();\n    if (a === 'tgl') { var tk = el.getAttribute('data-k'); if (tk === 'lang') S.lang = S.lang === 'en' ? 'ru' : 'en'; else S[tk] = tk === 'lefty' || tk === 'fast1' || tk === 'short' || tk === 'nofight' ? !S[tk] : S[tk] === false ? true : false; save(); if (!S.sound) breathSound(false); return settings(); }\n    if (a === 'parent') return parentGate();\n    if (a === 'parentgo') return +pick.pans === pick.pa[0] * pick.pa[1] ? parentInfo() : parentGate(true);\n    if (a === 'life1go') {")
rep("var nb = { home: 1, decide: 1, decided: 1, quit: 1, result: 1, fix: 1, world: 1 };","var nb = { home: 1, decide: 1, decided: 1, quit: 1, result: 1, fix: 1, world: 1, settings: 1, parent: 1 };")
rep("if (m.id === 13) h +=","if (m.id === 22) h += '<span class=\"tag tag--red\">ПУТЬ 2 · ГЕРОЙ · ЧЕРНОВИК, ШЕСТЬ МАТЧЕЙ ИЗ ДВЕНАДЦАТИ</span>';\n      if (m.id === 13) h +=")
rep("icept: 'перехват паса', rival_goal","icept: 'перехват паса', noise: 'шум трибун', badpass: 'пас не дошёл', rival_goal")
rep("+ (r.far ? ', издалека' : ''); break;","+ (r.far ? ', издалека' : '') + (r.one ? ', в касание' : ''); break;\n      case 'flow': x = 'ПОТОК: три идеальных гола подряд'; break;\n      case 'sit': x = 'ситуация: ' + ({ pp: 'большинство', pk: 'меньшинство', empty: 'пустые ворота' }[r.s] || r.s); break;\n      case 'world': x = 'мир изменился: ' + r.d; break;\n      case 'series': x = 'серия ' + r.w + ':' + r.l + (r.over ? ', решена' : ''); break;")
rep("save(); log(d.mid, 'decision',","S.dec = S.dec || {}; S.dec[d.mid + ':' + d.key] = o.label; save(); log(d.mid, 'decision',")
rep("<button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button>');","<button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">МОИ ЗВЁЗДЫ И РЕШЕНИЯ</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button>');")
rep("    if (a === 'settings') return settings();","    if (a === 'stars') return starsScreen();\n    if (a === 'settings') return settings();")
rep("  function musicTick() {\n","  function musicTick() {\n    if (musicFile()) return;\n")
rep("    if (id === 1 && !S.role) return pre1a();","    if (id === 1 && !S.role && S.fast1) { S.role = 'F'; S.num = '9'; S.askRole = true; save(); log(1, 'fast_entry'); return startMatch(1); }\n    if (id === 1 && !S.role) return pre1a();")
rep("return brief(MATCHES[0]); }","if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return brief(MATCHES[0]); }")
rep("    if (a === 'stars') return starsScreen();","    if (a === 'savecode') return saveCode();\n    if (a === 'loadcode') { if (codeLoad(pick.code)) return home(); return saveCode('Код не подошёл. Проверь, что он скопирован целиком.'); }\n    if (a === 'stars') return starsScreen();")
rep("case 'path_end':","case 'fast_entry': x = 'вход для теста: сразу на лёд'; break;\n      case 'path_end':")
rep("fix: 1, world: 1, settings: 1, parent: 1 };","fix: 1, world: 1, settings: 1, parent: 1, savecode: 1 };")
rep("'</b>«' + m.team + '» · вратарь ' + m.rival + '</span>","'</b>«' + m.team + '»' + cityOf(m.team) + ' · вратарь ' + m.rival + '</span>")
rep("Ты в команде «Северный Ветер».","Ты в команде «Северный Ветер» из Ледогорска.")
rep("TEAM.toUpperCase() + '</span><span>ДОВЕРИЕ</span>'","TEAM.toUpperCase() + cityOf(TEAM).toUpperCase() + '</span><span>ДОВЕРИЕ</span>'")
# Облако: прогресс и журнал копии дублируются в хранилище страницы, чтобы не пропадать при выходе
rep("  function save() { if (SIM) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }",
"""  var CL = null, clReady = false, clBusy = false, clDirty = false, clT = 0, TS0 = S.ts || 0, LB = [], lgId = 'c' + T0, lgBusy = false, lgT = 0;
  function save() { if (SIM) return; S.ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} cloudSave(); }
  function cloudSave() { if (!CL || !clReady) return; clDirty = true; clearTimeout(clT); clT = setTimeout(cloudFlush, 2500); }
  function cloudFlush() { if (clBusy || !clDirty) return; clBusy = true; clDirty = false; CL.doc('season/state').set({ ts: S.ts || 0, json: JSON.stringify(S) }).catch(function () {}).then(function () { clBusy = false; if (clDirty) cloudSave(); }); }
  function cloudLog() { if (!CL || !clReady || lgT || !LB.length) return; lgT = setTimeout(function () { lgT = 0; if (lgBusy) return cloudLog(); lgBusy = true; var id = lgId, n = LB.length; CL.doc('log/' + id).set({ t0: T0, n: n, json: JSON.stringify(LB.slice(0, n)) }).then(function () { if (n >= 250) { LB = LB.slice(n); lgId = 'c' + Date.now(); } }).catch(function () {}).then(function () { lgBusy = false; if (LB.length > n || (n >= 250 && LB.length)) cloudLog(); }); }, 5000); }
  try { if (window.claude && window.claude.use) window.claude.use('db').then(function (db) { if (!db) return; CL = db; return db.doc('season/state').get().then(function (sn) { var d = sn.exists ? sn.data() : null; if (d && d.json && (d.ts || 0) > TS0 && !G) { var o = JSON.parse(d.json); S = blank(); for (var k in o) S[k] = o[k]; try { localStorage.setItem(KEY, d.json); } catch (e) {} if (view === 'home') home(); } clReady = true; if ((S.ts || 0) > ((d && d.ts) || 0)) cloudSave(); cloudLog(); }); }).catch(function () {}); } catch (e) {}""")
rep("LOG.push(r); if (LOG.length > 3000) LOG.shift();","LOG.push(r); if (LOG.length > 3000) LOG.shift(); LB.push(r); cloudLog();")
# Сцены между матчами (scenes-next.js): перед матчами 1-4 и после матчей 3 и 4
import os as _os
rep("  function runMatch(id) {", open(_os.path.dirname(_os.path.abspath(__file__)) + '/scenes-next.js', encoding='utf-8').read() + "  function runMatch(id) {")

rep("    if (id === 1 && !S.life[1]) return life(1, home);", "    if (scnWant(id + 'b')) return playScene(id + 'b', function () { after(id); });\n    if (id === 1 && !S.life[1]) return life(1, home);")
rep("    if (a === 'savecode') return saveCode();", "    if (a === 'scn') return scnNext();\n    if (a === 'scnback') return scnBack();\n    if (a === 'scnskip') return scnEnd(true);\n    if (a === 'savecode') return saveCode();")
rep("case 'fast_entry':", "case 'scene': x = 'сцена ' + r.k; break;\n      case 'buzzer': x = 'ГОЛ С СИРЕНОЙ: на последних секундах отрезка'; break;\n      case 'fight_prov': x = 'ПРОВОКАЦИЯ: толкнули после свистка'; break;\n      case 'shadow_on': x = 'ОПЕКУН: три гола подряд, приставили личного защитника'; break;\n      case 'shadow_off': x = 'опекуна сняли'; break;\n      case 'fight': x = r.r === 'walk' ? 'не ответил на провокацию, отъехал' : 'ответил: драка, ' + (r.r === 'win' ? 'победил' : 'проиграл') + ', попаданий ' + r.hits; break;\n      case 'scene_skip': x = 'пропустил сцену ' + r.k + ' на реплике ' + r.at; break;\n      case 'fast_entry':")
# Пачка 27 ноября: имя героя, сцена после выбора игрока, тексты без повторов
rep("if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return brief(MATCHES[0]); }", "if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return runMatch(1); }")
rep("S.role = pick.role; S.num = pick.num; save(); log(1, 'player'", "S.role = pick.role; S.num = pick.num; S.name = pick.name ? String(pick.name).slice(0, 12) : (S.name || ''); save(); log(1, 'player'")
rep("placeholder=\"Свой номер: от 1 до 99\" aria-label=\"Свой номер\" value=\"' + esc(own) + '\">',", "placeholder=\"Свой номер: от 1 до 99\" aria-label=\"Свой номер\" value=\"' + esc(own) + '\">' +\n      '<h2 class=\"h2\">ИМЯ</h2><input class=\"inp\" data-inp=\"name\" maxlength=\"12\" placeholder=\"Как тебя зовут в игре\" aria-label=\"Имя в игре\" value=\"' + esc(pick.name || S.name || '') + '\"><p class=\"note\">Имя остаётся только на этом устройстве. Можно не вводить.</p>',")
rep("about: 'Юниорская лига. Ты в команде «Северный Ветер» из Ледогорска. Тренер выпускает тебя в первой смене. Вратарь соперника новичок: двигается медленно.'", "about: 'Вратарь соперника новичок: двигается медленно. Самое время попробовать всё.'")
rep("горячая голова сразу остывает. Один раз за матч.", "горячая голова сразу остывает. Потом его надо зарядить заново.", 2)
# На время тестов на главном экране только первые LIMIT матчей
rep("if (m.id === 22) h +=", "if (m.id > LIMIT) return;\n      if (m.id === 22) h +=")
rep("if (!S.done[MATCHES[i].id] && !MATCHES[i].pool) return MATCHES[i].id;", "if (!S.done[MATCHES[i].id] && !MATCHES[i].pool && MATCHES[i].id <= LIMIT) return MATCHES[i].id;")
# Подсказка по ходу игры не закрывает лёд
rep(".coach b {", ".coach--low { top: auto; bottom: 34px; width: min(98%, 420px); padding: 5px 8px; border-width: 3px; }\n.coach--low b { display: inline; margin-right: 8px; }\n.coach--low p { display: inline; font-size: 18px; }\n.coach b {")
# Главный экран: кнопка «следующий матч» и отметка последнего сыгранного
rep("<b>' + m.id + ' · ' + m.name + '</b>«' + m.team", "<b>' + m.id + ' · ' + m.name + (S.last && S.last.id === m.id ? ' <span style=\"color:#2ce8f5\">◀ ИГРАЛ ПОСЛЕДНИМ</span>' : '') + '</b>«' + m.team")
rep("screen('СЕЗОН', h, '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">", "screen('СЕЗОН', h, (nx ? '<button class=\"btn\" type=\"button\" data-act=\"match\" data-m=\"' + nx + '\">▶ СЛЕДУЮЩИЙ МАТЧ: ' + nx + ' · ' + MATCHES[nx - 1].name + '</button>' : '') + '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">")
# Фишки (extras-next.js): повтор гола, чёрный ящик, прозвище, таблица
rep("  function runMatch(id) {", open(_os.path.dirname(_os.path.abspath(__file__)) + '/extras-next.js', encoding='utf-8').read() + "  function runMatch(id) {")
rep("    if (a === 'scn') return scnNext();", "    if (a === 'table') return leagueTable();\n    if (a === 'home') return home();\n    if (a === 'scn') return scnNext();")
rep("'<button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">МОИ ЗВЁЗДЫ И РЕШЕНИЯ</button>", "'<button class=\"btn btn--ghost\" type=\"button\" data-act=\"table\">ТАБЛИЦА ЛИГИ</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">МОИ ЗВЁЗДЫ И РЕШЕНИЯ</button>")
rep("'<span>РАЗДЕВАЛКА</span>' + pips(S.room) + '<span>РЕПУТАЦИЯ</span>' + pips(S.rep || 0) +", "'<span>РАЗДЕВАЛКА</span>' + pips(S.room) + '<span>РЕПУТАЦИЯ</span>' + pips(S.rep || 0) + '<span>ПРОЗВИЩЕ</span><span style=\"color:#fee761\">' + nick().toUpperCase() + '</span>' +")
# Вторая пачка фишек: живая раздевалка на главном экране, празднование, матч «один шанс»
rep("h = '<span class=\"tag\">ПУТЬ 1 · ТАЛАНТ</span><h1 class=\"h1\">СЕЗОН</h1>';", "h = '<span class=\"tag\">ПУТЬ 1 · ТАЛАНТ</span><h1 class=\"h1\">СЕЗОН</h1><canvas id=\"homeroom\" width=\"640\" height=\"440\" data-act=\"roomtap\" style=\"width:100%;height:auto;border:4px solid var(--slate);cursor:pointer\" role=\"img\" aria-label=\"Раздевалка\"></canvas><p class=\"note\">Нажми на раздевалку: послушай, о чём говорят.</p>';")
rep("    if (a === 'table') return leagueTable();", "    if (a === 'table') return leagueTable();\n    if (a === 'roomtap') { HOMEQ++; return homeRoom(); }\n    if (a === 'celenext') { var ci = 0; CELE.forEach(function (q, i) { if (q[0] === celeKind()) ci = i; }); S.cele = CELE[(ci + 1) % CELE.length][0]; save(); return settings(); }")
rep("(done || open ? '' : ' disabled')", "((done && !(m.once && !S.allm)) || open ? '' : ' disabled')")
rep("<b>' + m.id + ' · ' + m.name + (S.last", "<b>' + m.id + ' · ' + m.name + (m.once ? ' <span style=\"color:#e43b44\">· ОДИН ШАНС</span>' : '') + (S.last")
rep("    extra += worldBrief(m);", "    if (m.once) extra += '<section class=\"panel panel--hot\"><h2 class=\"h2\">ОДИН ШАНС</h2><p>Этот матч нельзя переиграть. Каким сыграешь, таким он и останется в истории сезона.</p></section>';\n    extra += worldBrief(m);")
rep("data-act=\"settings\">НАСТРОЙКИ</button>');", "data-act=\"settings\">НАСТРОЙКИ</button>'); homeRoom(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(homeRoom);")
# Смысл на льду: никаких экранов перед матчем, блокнот вместо обещаний, новые сцены кнопкой на главном экране
rep("    if (m.pre && !(S.pre && S.pre[id])) return m.pre(function () { brief(m); });\n    brief(m);", "    startMatch(id);")
rep("log(2, 'values', { values: S.values }); return brief(MATCHES[1]); }", "log(2, 'values', { values: S.values }); return startMatch(2); }")
rep("if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return runMatch(1); }", "if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return startMatch(1); }")
rep("    if (id === 4 && !S.life[4]) return life(4, home);", "    if (id === 4 && !S.life[4]) noteAdd(4);")
rep("    if (id > 4 && MATCHES[id - 1].life && !S.life[id]) return life(id, function () { after(id); });", "    if (id > 4 && MATCHES[id - 1].life && !S.life[id]) noteAdd(id);")
rep("<p class=\"note\">Нажми на раздевалку: послушай, о чём говорят.</p>';", "<p class=\"note\">Нажми на раздевалку: послушай, о чём говорят.</p>' + scenesNew().map(function (k) { return '<button class=\"opt\" type=\"button\" data-act=\"scnplay\" data-k=\"' + k + '\"><b>▶ НОВАЯ СЦЕНА: ' + SCENE.data[k].title + '</b></button>'; }).join('');")
rep("    if (a === 'table') return leagueTable();", "    if (a === 'scnplay') return playScene(el.getAttribute('data-k'), home);\n    if (a === 'table') return leagueTable();")
rep("data-act=\"stars\">МОИ ЗВЁЗДЫ И РЕШЕНИЯ</button>", "data-act=\"stars\">БЛОКНОТ И ЗВЁЗДЫ' + (S.noteNew ? ' · НОВОЕ' : '') + '</button>")
rep("case 'scene': x = 'сцена ' + r.k; break;", "case 'scene': x = 'сцена ' + r.k; break; case 'note': x = 'задание легло в блокнот'; break;")
# Главное меню: раздевалка со значком новой сцены, одна строка игрока, одна большая кнопка и три маленькие в ряд
_a = s.index("    if (S.role) h += '<section class=\"panel\"><div class=\"meters\"><span>ИГРОК</span>"); _b = s.index("    MATCHES.forEach(function (m) {\n      if (m.id > LIMIT) return;")
s = s[:_a] + """    if (S.role) h += '<p class="hstrip">№' + esc(S.num) + ' · ' + (S.role === 'D' ? 'ЗАЩИТНИК' : 'НАПАДАЮЩИЙ') + ' · <span style="color:#fee761">' + nick().toUpperCase() + '</span></p><div class="hpips"><span>ДОВЕРИЕ' + pips(S.trust) + '</span><span>РАЗДЕВАЛКА' + pips(S.room) + '</span><span>РЕПУТАЦИЯ' + pips(S.rep || 0) + '</span></div>';
    h += '<h2 class="h2" style="margin-top:6px">ВСЕ МАТЧИ</h2>';
""" + s[_b:]
_a = s.index("h = '<span class=\"tag\">ПУТЬ 1 · ТАЛАНТ</span><h1 class=\"h1\">СЕЗОН</h1><canvas id=\"homeroom\""); _b = s.index("    if (S.role) h += '<p class=\"hstrip\">")
s = s[:_a] + """sn = scenesNew(), h = '<div style="position:relative"><canvas id="homeroom" width="640" height="440" data-act="roomtap" style="width:100%;height:auto;border:4px solid var(--slate);cursor:pointer;display:block" role="img" aria-label="Раздевалка. Нажми, чтобы послушать, о чём говорят"></canvas>' + (sn.length ? '<button class="hbadge" type="button" data-act="scnplay" data-k="' + sn[0] + '">▶ НОВАЯ СЦЕНА' + (sn.length > 1 ? ' · ' + sn.length : '') + '</button>' : '') + '</div>';
""" + s[_b:]
rep("'<button class=\"btn btn--ghost\" type=\"button\" data-act=\"table\">ТАБЛИЦА ЛИГИ</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">БЛОКНОТ И ЗВЁЗДЫ' + (S.noteNew ? ' · НОВОЕ' : '') + '</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button>'",
    "'<div class=\"hrow\"><button class=\"btn btn--ghost\" type=\"button\" data-act=\"table\">ТАБЛИЦА</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">БЛОКНОТ' + (S.noteNew ? ' <span style=\"color:#fee761\">●</span>' : '') + '</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button></div>'")
rep("</style>", ".hstrip { font-family: var(--head); font-size: 9px; line-height: 1.6; color: var(--white); margin: 8px 0 4px; }\n.hpips { display: flex; flex-wrap: wrap; gap: 6px 14px; }\n.hpips span { font-family: var(--head); font-size: 8px; color: var(--mist); display: flex; align-items: center; gap: 6px; }\n.hbadge { position: absolute; right: 10px; bottom: 10px; font-family: var(--head); font-size: 9px; line-height: 1.4; background: var(--cyan); color: var(--ink); border: 0; padding: 10px 10px; min-height: 40px; box-shadow: 0 4px 0 #0e0c18; cursor: pointer; }\n.hrow { display: flex; gap: 8px; }\n.hrow .btn { flex: 1 1 0; min-width: 0; font-size: 8px; padding: 10px 4px; min-height: 44px; }\n</style>")
# Раздевалка как меню: прежний экран становится списком матчей, новый home() живёт в extras-next.js
_a = s.index("  function home() {\n    view = 'home'; var nx = next(), sn = scenesNew(), h = "); _l = "    h += '<h2 class=\"h2\" style=\"margin-top:6px\">ВСЕ МАТЧИ</h2>';\n"; _b = s.index(_l) + len(_l)
s = s[:_a] + "  function matchList() {\n    view = 'home'; var nx = next(), h = '';\n" + s[_b:]
_a = s.index("    screen('СЕЗОН', h, (nx ?"); _l = "document.fonts.ready.then(homeRoom);"; _b = s.index(_l, _a) + len(_l)
s = s[:_a] + "    screen('ВСЕ МАТЧИ', h, '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"home\">◀ В РАЗДЕВАЛКУ</button>');" + s[_b:]
rep("    if (a === 'roomtap') { HOMEQ++; return homeRoom(); }", "    if (a === 'roomtap') { HOMEQ++; return homeRoom(); }\n    if (a === 'matches') return matchList();")
rep("</style>", ".hub { position: relative; border: 4px solid var(--slate); }\n.hub canvas { width: 100%; height: auto; display: block; image-rendering: pixelated; }\n.hs { position: absolute; background: transparent; border: 2px solid rgba(44,232,245,.9); box-shadow: 0 0 0 2px rgba(14,12,24,.55), 0 0 10px rgba(44,232,245,.55); padding: 0; cursor: pointer; display: flex; align-items: flex-end; justify-content: center; }\n.hs span { font-family: var(--head); font-size: 7px; line-height: 1.3; background: #0e0c18; color: #2ce8f5; padding: 4px 5px; transform: translateY(60%); white-space: nowrap; }\n.hs--new { border-color: #fee761; box-shadow: 0 0 0 2px rgba(14,12,24,.55), 0 0 12px rgba(254,231,97,.8); }\n.hs--new span { background: #fee761; color: #181425; }\n.hs--talk { border-style: dashed; border-color: rgba(255,255,255,.55); box-shadow: none; }\n.hs--talk span { color: #ffffff; }\n.hs--door { border: 3px solid #fee761; align-items: center; animation: hsp 1.3s ease-in-out infinite; }\n.hs--door span { font-size: 10px; line-height: 1.6; background: #feae34; color: #181425; padding: 9px 10px; transform: none; white-space: normal; text-align: center; box-shadow: 0 4px 0 #0e0c18; max-width: 86%; }\n@keyframes hsp { 50% { box-shadow: 0 0 0 2px rgba(14,12,24,.55), 0 0 24px rgba(254,231,97,.95); } }\n@media (prefers-reduced-motion: reduce) { .hs--door { animation: none; } }\n</style>")
rep("(S.last && S.last.id === m.id ? ' <span style=", "(((S.lp && S.lp.id) || (S.last && S.last.id)) === m.id ? ' <span style=")
# Словарь игры: последним шагом, по всем текстам
import sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import retext; s = retext.apply(s)
assert chr(8212) not in s
open(p,'w',encoding='utf-8').write(s)
