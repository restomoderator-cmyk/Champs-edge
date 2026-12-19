"""Листы «было в игре / стало» и кадры x2."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from igra import *
from proverka import game
from PIL import ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = ROOT + "/assets/"; LS = ROOT + "/листы/"; K2 = ROOT + "/kadry-2x/"
os.makedirs(LS, exist_ok=True); os.makedirs(K2, exist_ok=True)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
def sheet(name, rows, title):
    """rows: [(подпись ряда, [(подпись, картинка)])]"""
    W = max(sum(i.width for _, i in r[1]) + 10 * (len(r[1]) + 1) for r in rows); H = 30 + sum(max(i.height for _, i in r[1]) + 44 for r in rows)
    s = Image.new("RGB", (W, H), "#181425"); d = ImageDraw.Draw(s); d.text((10, 8), title, fill="#fee761", font=F); y = 30
    for cap, cells in rows:
        d.text((10, y + 2), cap, fill="#ffffff", font=F); x = 10
        for c, im in cells:
            d.text((x, y + 20), c, fill="#8b9bb4", font=F); s.paste(im.convert("RGB"), (x, y + 38)); x += im.width + 10
        y += max(i.height for _, i in cells) + 44
    s.save(LS + name)
A = lambda n: Image.open(ASSETS + n).convert("RGB"); N = lambda n: Image.open(OUT + n).convert("RGB")
w = A("room_warm.png")
rows = []
for key, cap in (("up", "«Звезда Столицы», путь 2"), ("stal", "«Сталевары», путь 3"), ("med", "«Малая Медведица», нижняя команда"), ("ded", "Путь Деда, детская раздевалка")):
    rows.append((cap, [("было в игре: общая комната, перекрашена", recolor(w, key) if key != "ded" else w), ("стало, тёплый свет", N(f"room_{key}_warm.png")), ("стало, холодный свет", N(f"room_{key}_cold.png")), ("как покажет главный экран (номер, календарь)", game(key, 0))]))
sheet("1 раздевалки клубов, было и стало.png", rows[:2], "Раздевалки: было в игре / стало (PixelLab по образцу room_warm художницы), 19.12.2026")
sheet("2 Медведица и путь Деда, было и стало.png", rows[2:], "Раздевалки: было в игре / стало (PixelLab по образцу room_warm художницы), 19.12.2026")
# прощание: было кодом, стало слоем
def fare(new):
    im = recolor(A("room_cold.png"), "stal"); d = ImageDraw.Draw(im)
    if new:
        f = Image.open(OUT + "room_farewell.png"); im.paste(f, (216, 128), f)
    else:
        k = Image.open(ROOT + "/вход/farewell_kod.png"); im.paste(k, (216, 128), k)
    return im.crop((176, 108, 316, 208)).resize((560, 400), 0)
sheet("3 чужая, Академия, Прощание, было и стало.png", [
    ("Вторая чужая раздевалка (выезды путей 2 и 3)", [("было: одна чужая на все выезды, bg_away", A("bg_away.png")), ("стало: bg_away2", N("bg_away2.png")), ("в цветах «Звезды»", recolor(N("bg_away2.png"), "up", room=False)), ("в цветах «Сталеваров»", recolor(N("bg_away2.png"), "stal", room=False))]),
    ("Раздевалка Академии (пролог)", [("было: рисунка нет, картинка кодом; образец bg_away", A("bg_away.png")), ("стало: bg_academy", N("bg_academy.png"))]),
    ("«Прощание», сцена 59a (без лица: лицо Деда ставит игра)", [("было: кодом", fare(0)), ("стало: слой room_farewell", fare(1))])], "Чужая раздевалка 2, Академия, слой «Прощание»: было / стало, 19.12.2026")
for n in sorted(os.listdir(OUT)):
    if n.endswith(".png"):
        im = Image.open(OUT + n); im.resize((im.width * 2, im.height * 2), 0).save(K2 + n)
