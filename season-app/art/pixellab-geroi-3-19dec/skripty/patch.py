"""Перенос точек из ответа inpaint в готовую фигуру: только внутри прямоугольников маски.
    python3 patch.py <герой> <ответ.png> <ряд верха кадра на фигуре> x0,y0,x1,y1 ..."""
from obsh import *
from fig import clean
hero, src, top = sys.argv[1], sys.argv[2], int(sys.argv[3]); boxes = [tuple(map(int, b.split(","))) for b in sys.argv[4:]]
f = pl.ROOT + f"/assets/ch_{hero}_stand.png"; b = Image.open(f).convert("RGBA")
n = len(glob.glob(pl.ROOT + f"/assets/старое/ch_{hero}_stand_*.png")) if (glob := __import__("glob")) else 0
os.makedirs(pl.ROOT + "/assets/старое", exist_ok=True); b.save(pl.ROOT + f"/assets/старое/ch_{hero}_stand_{n}.png")
e = clean(down(src), b, 2); k = 0
for x0, y0, x1, y1 in boxes:
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if e.getpixel((x, y)) != b.getpixel((x, y + top)): b.putpixel((x, y + top), e.getpixel((x, y))); k += 1
b.save(f); print("изменено точек:", k)
