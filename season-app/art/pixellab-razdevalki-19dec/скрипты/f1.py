"""Слой «Прощание» (сцена 59a). Вход: то, что сейчас рисует код игры (farewell в scenes-next.js), без лица, на прозрачном холсте 80x64 (левый верхний угол = точка 216,128 комнаты)."""
from obshee import *
from PIL import ImageDraw
OX, OY = 216, 128
def kod():
    im = Image.new("RGBA", (80, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def R(c, x, y, w, h): d.rectangle([x - OX, y - OY, x - OX + w - 1, y - OY + h - 1], fill=c)
    R("#181425", 249, 142, 30, 43); R("#b86f50", 250, 143, 28, 41); R("#ead4aa", 253, 146, 22, 35)
    d.polygon([(266 - OX, 184 - OY), (278 - OX, 172 - OY), (278 - OX, 178 - OY), (272 - OX, 184 - OY)], fill="#181425")
    for qx, qy in ((226, 180), (232, 177)): R("#3e8948", qx, qy + 3, 16, 1); R("#e43b44", qx - 4, qy + 1, 5, 5); R("#9e2835", qx - 3, qy + 2, 2, 2)
    R("#f4f4f4", 286, 174, 4, 11); R("#c0cbdc", 289, 174, 1, 11); R("#feae34", 287, 170, 2, 4); R("#fee761", 287, 171, 2, 2)
    im.save(ROOT + "/вход/farewell_kod.png"); return ROOT + "/вход/farewell_kod.png"
if __name__ == "__main__":
    D = ("Redraw these rough objects as finished clean pixel art in the same flat retro style, each object at exactly the same position and size, transparent background. Слова владельца: «портрет с траурной лентой, гвоздики, свеча». "
     "A standing wooden picture frame with blank cream photo paper inside (no face, no person, the paper stays empty), a black mourning ribbon across its lower right corner. "
     "To the left of the frame two red carnations with green stems lying on their side. To the right of the frame a small white candle with a small warm flame. Thin dark outline #181425 on every object. No text, no letters, no cross.")
    par([(edit, "farewell/f1_a", [kod()], D, 80, 64, None, 7, True)], 1); print(balance())
