"""Сведение фигуры: ответ 2x -> 1x, контур к #181425, цвета к палитре старого спрайта (+ частые новые цвета).
    python3 fig.py <герой> <поза> <ответ.png> -> итог/ch_<герой>_<поза>.png"""
from obsh import *
def clean(a, old, nmin=10):
    cnt = {}
    for c in a.getdata():
        if c[3] > 128: cnt[c[:3]] = cnt.get(c[:3], 0) + 1
    pal = [OUT[:3], (255, 255, 255)] + list(pal_of(old))
    d = lambda p, q: (p[0]-q[0])**2 + (p[1]-q[1])**2 + (p[2]-q[2])**2
    for c, n in sorted(cnt.items(), key=lambda t: -t[1]):
        if n >= nmin and min(d(c, q) for q in pal) > 18 ** 2: pal.append(c)
    return snap(a, pal)
if __name__ == "__main__":
    hero, pose, src = sys.argv[1:4]
    old = Image.open(A + f"ch_{hero}_{pose}.png")
    o = clean(down(src), old); os.makedirs(pl.ROOT + "/assets", exist_ok=True)
    f = pl.ROOT + f"/assets/ch_{hero}_{pose}.png"; o.save(f); print(f, o.size, o.getbbox(), len(o.getcolors(999)))
