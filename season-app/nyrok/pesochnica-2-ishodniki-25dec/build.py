# Сборка песочницы 2 «Нырок при прицеливании»: копия полной сборки игры (season-next.html, собрана из хранилища во временную папку)
# + правки поверх её главного скрипта + 3D-слой. Хранилище игры не меняется: читается только готовая сборка из GAME.
import sys, datetime, json
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/user/work/gamebuild2/season-next.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'out/index.html'
src = open(GAME, encoding='utf8').read()
a = src.rindex('<script>') + 8; b = src.rindex('</script>')
js = src[a:b]; d3 = open('src/dive3d2.js', encoding='utf8').read(); sb = open('src/sandbox.js', encoding='utf8').read()
assert '</script' not in d3 and '</script' not in sb
n = 0
def rep(x, y, cnt=1):
    global js, n
    assert js.count(x) == cnt, (js.count(x), x[:90]); js = js.replace(x, y); n += 1

# --- своё хранилище: песочница не читает и не пишет сохранение игры
import re
keys = sorted(set(re.findall(r"'(ce[-_][a-zA-Z0-9_:-]*)'", js)))
assert 'ce-season-mvp-3' in keys and len(keys) >= 10, keys
for k in keys: js = js.replace("'" + k + "'", "'dive2-" + k[3:] + "'")
n += 1
assert not re.search(r"'ce[-_]", js)
# --- облако игры (сохранения, журналы тестеров, игра по сети) в песочнице выключено
rep("window.claude && window.claude.use", "false && window.claude.use", 5)
# --- стартовое состояние песочницы: все матчи открыты и уже сыграны один раз (матч запускается как по кнопке «ПЕРЕИГРАТЬ»)
seed = {"sbInit": 1, "allm": True, "lang": "ru", "sound": True, "mirTaught": True, "oneTaught": True, "firstTop": True, "stars": {}, "role": "F", "num": "9",
        "values": ["Смелость", "Упорство", "Радость игры"], "core": True, "trust": 1, "room": 1, "form": 1, "rep": 1, "fix": False, "reset": {"g": "x", "w": "Здесь"}, "life": {},
        "tips": {"coreBtn": 1, "flow": 1, "oneT": 1, "mate": 1, "mirror": 1, "noise": 1, "aim": 1, "p20": 1, "p21": 1, "preb": 1, "deke5": 1, "night5": 1, "pd5": 1, "rew5": 1}, "taught": True, "celeAsk": 1, "cele": "knee"}
rep("LOG = JSON.parse(localStorage.getItem(LOGKEY) || '[]'); } catch (e) {}",
    "LOG = JSON.parse(localStorage.getItem(LOGKEY) || '[]'); } catch (e) {}\n  if (!S.sbInit) { var sbSeed = " + json.dumps(seed, ensure_ascii=False) + "; for (var sbk in sbSeed) S[sbk] = sbSeed[sbk]; S.done = {}; for (var sbi = 1; sbi <= 60; sbi++) S.done[sbi] = true; }")

# --- рисование матча: запись того, что игра рисует, и место, где лёд закончен и начинаются надписи
rep("    recFrame(G); u3Begin(G);\n", "    if (DVBASE) { cx = DVBASE; DVBASE = null; } DVREC = D3 && GLOK && SB.dive && !SIM ? [] : null; DVA = null;\n    recFrame(G); u3Begin(G);\n")
rep("var x1 = s[0] + Math.tan(A.a - sp + jit) * dy, x2 = s[0] + Math.tan(A.a + sp + jit) * dy, xc = s[0] + Math.tan(A.a) * dy;",
    "var x1 = s[0] + Math.tan(A.a - sp + jit) * dy, x2 = s[0] + Math.tan(A.a + sp + jit) * dy, xc = s[0] + Math.tan(A.a) * dy; DVA = { a: A.a, sp: sp, top: top, x1: x1, x2: x2, xc: xc, armed: A.armed, lb: null, blocked: false, mxc: null };")
rep("g.heat >= 0.33 ? '254,174,52' : '99,199,77', al = PR ? 1 : 0.35;", "g.heat >= 0.33 ? '254,174,52' : '99,199,77', al = PR ? 1 : 0.35; DVA.col = col;")
rep("var lb = laneBlocked(s, A.a, top); if (lb) {", "var lb = laneBlocked(s, A.a, top); DVA.lb = lb; if (lb) {")
rep("var mxc = Math.max(NET_L - 12, Math.min(NET_R + 12, xc)), myc = GOAL_Y - 14;", "var mxc = Math.max(NET_L - 12, Math.min(NET_R + 12, xc)), myc = GOAL_Y - 14; DVA.blocked = blocked; DVA.mxc = mxc;")
rep("if (gi) { cx.drawImage(gi, Math.round(gxx - 9), 51, 62, 52);", "if (gi) { if (DVREC) DVREC.push(['gk', gi, Math.round(gxx - 9) + glx, 51 + gout + gly, 62, 52, g.empty ? 0 : 1]); cx.drawImage(gi, Math.round(gxx - 9), 51, 62, 52);")
rep("    if (cam) cx.translate(0, cam);\n    if (zmK) { cx.translate(zmX, zmY); cx.scale(1 / zmS, 1 / zmS); cx.translate(-zmX, -zmY); }\n",
    "    if (cam) cx.translate(0, cam);\n    if (zmK) { cx.translate(zmX, zmY); cx.scale(1 / zmS, 1 / zmS); cx.translate(-zmX, -zmY); }\n    dvSplit(g, cam);\n")
rep("    u3Flush(g); u3So(g); uiDrawEnd(g);\n", "    u3Flush(g); u3So(g); uiDrawEnd(g);\n    if (DVBASE) { cx = DVBASE; DVBASE = null; } dvFps();\n")
rep("cv = document.getElementById('rink'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;", "cv = document.getElementById('rink'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false; dvHook(cx);")
# подписи над героем сверху не нужны, пока камера в его голове
rep("  function u3Head(g, t, y, col) {\n    if (u3Card(g) || g.cn || g.dk) return;", "  function u3Head(g, t, y, col) {\n    if (DVDEEP || u3Card(g) || g.cn || g.dk) return;")
rep("  function u3You(g, jy) {\n    if (SIM || ", "  function u3You(g, jy) {\n    if (DVDEEP || SIM || ")
# --- кнопки песочницы
rep("var a = el.getAttribute('data-act'), m = +el.getAttribute('data-m');", "var a = el.getAttribute('data-act'), m = +el.getAttribute('data-m'); if (sbAct(a, m)) return;")
# --- запуск: вместо раздевалки игры своё меню; после матча и из паузы тоже оно
stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%d.%m.%Y %H:%M') + ' UTC'
rep("  enInit();\n  pxHomeFix();\n  home();\n})();", sb.replace('/*STAMP*/', stamp) + "\n  enInit();\n  pxHomeFix();\n  sbBoot();\n})();")

se = src.index('</style>') + 8
head = src[:se]
body = src[se:a - 8]
assert '<title>Edge Season Next</title>' in head
title = '«Сезон»: песочница «Сюжетный матч с нырком»'
meta = ('<meta name="claude:search" content="Песочница хоккейной игры «Сезон»: обычный сюжетный матч, вид сверху, пиксельная графика. Управление двумя пальцами: левый ведёт игрока, '
        'правый держит выдох, ведёт метку прицела и отпусканием бросает. Как только начинается прицеливание, камера ныряет из вида сверху в голову игрока, после броска возвращается наверх. '
        'С клавиатуры стрелки и мышь. Аркада, хоккей, вид от первого лица.">')
page = ('<!DOCTYPE html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">\n'
        + head.replace('<title>Edge Season Next</title>', '<title>' + title + '</title>\n' + meta) + '</head>\n<body>\n' + body
        + '<script>\n' + d3 + '\n</script>\n<script>' + js + '</script>\n</body>\n</html>\n')
open(OUT, 'w', encoding='utf8').write(page)
open('out/main.js', 'w', encoding='utf8').write(js)
print('страница:', len(page.encode('utf8')), 'байт, правок', n)
