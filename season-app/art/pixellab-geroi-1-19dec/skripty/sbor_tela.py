"""Сборка фигур: игровая фигура + новая голова (как соберёт игра) + контур #181425 в 1 точку вокруг силуэта.
Контур фигуры кладётся кодом (перенос контура): кольцо прозрачных точек вокруг не тёмных точек силуэта; где фигура упирается в край холста, темнеет крайняя точка.
Проба PixelLab (inpaint-v3 с маской-кольцом, ответы/hero2/kontur_stand_a) дала то же кольцо точка в точку.
    python3 sbor_tela.py <hero> [лист.png]"""
import sys, os, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, telo
from PIL import Image
INK = lib.INK
def dark(c): return c[3] and c[0] < 0x30 and c[1] < 0x30 and c[2] < 0x48
def outline(c, skip=None):
    p = c.load(); w, h = c.size; add = []; edge = []
    for y in range(h):
        for x in range(w):
            if p[x, y][3]:
                if not dark(p[x, y]) and (x in (0, w - 1) or y == 0): edge.append((x, y))
                continue
            if any(0 <= x + dx < w and 0 <= y + dy < h and p[x + dx, y + dy][3] and not dark(p[x + dx, y + dy]) for dx in (-1, 0, 1) for dy in (-1, 0, 1)): add.append((x, y))
    for xy in add + edge: p[xy] = INK
    return c, len(add), len(edge)
def infoot0(fc, o, x, y): return 0 <= y - o < fc.height and fc.getpixel((x, y - o))[3]
def slump_hero():
    """Малой «поник»: верх (строки 5..44) нарисован PixelLab (ответы/hero/slump_a_02), низ от игровой фигуры."""
    import slump
    P = lib.clean("hero", Image.open(f"{lib.ROOT}/ответы/hero/slump_a_02.png")); b = lib.op(lib.A + "ch_hero_slump.png"); p = b.load()
    for y in range(slump.Y0, slump.Y0 + 40):
        for x in range(40): p[x, y] = P.getpixel((x, y - slump.Y0))
    return b
def top_over(hero, pose, c):
    """Рука поверх головы: тёмная линия по голове вдоль руки и новый файл *_top (всё, что должно лечь поверх лица)."""
    f = lib.A + f"ch_{hero}_{pose}_top.png"
    if not os.path.exists(f): return None
    t = lib.op(f); telo.sad_eyes(t); tp = t.load(); p = c.load(); fc, o = telo.foot(hero, pose); fp = fc.load()
    T = {(x, y) for y in range(84) for x in range(40) if tp[x, y][3]}
    # новая голова шире старой (контур, уши): всё, что раньше было рукой рядом с головой, а теперь попало под голову, тоже идёт в накладку
    ob = lib.op(lib.A + f"ch_{hero}_{pose}.png").load(); of = lib.op(lib.A + f"fc_{hero}_norm_c.png"); oo = telo.off(hero, pose)
    for y in range(84):
        for x in range(40):
            if infoot0(fc, o, x, y) and ob[x, y][3] and not (0 <= y - oo < of.height and of.getpixel((x, y - oo))[3]) and y - oo < of.height - 8 and x < 12:
                T.add((x, y)); tp[x, y] = ob[x, y]
    ARM = T
    def infoot(x, y): return 0 <= y - o < fc.height and fp[x, y - o][3]
    line = {(x + dx, y + dy) for (x, y) in ARM for dx in (-1, 0, 1) for dy in (-1, 0, 1) if 0 <= x + dx < 40 and 0 <= y + dy < 84 and (x + dx, y + dy) not in T and infoot(x + dx, y + dy) and not dark(tp[x, y])}
    for xy in line: p[xy] = INK
    nt = Image.new("RGBA", (40, 84)); q = nt.load()
    for (x, y) in T | line:
        if infoot(x, y) or tp[x, y][3]: q[x, y] = tp[x, y] if (tp[x, y][3] and (x, y) not in line) else p[x, y]
    return nt
def build(hero):
    os.makedirs(f"{lib.ROOT}/assets/{hero}", exist_ok=True); was, now = [], []
    for f in sorted(glob.glob(lib.A + f"ch_{hero}_*.png")):
        pose = os.path.basename(f)[len(f"ch_{hero}_"):-4]
        if pose.endswith("_top"): continue
        g = f"{lib.ROOT}/kadry/{hero}/gotovo_{pose}.png"      # поза со своей головой, сведённая отдельно (sad)
        if (hero, pose) == ("hero", "slump"):
            c, a, e = outline(slump_hero()); nt = Image.new("RGBA", (40, 84)); nt.alpha_composite(c.crop((0, 0, 40, 37)))   # накладка закрывает лицо целиком: в этой позе голова своя
        else:
            c = lib.op(g) if os.path.exists(g) else telo.composite(hero, pose)
            c, a, e = outline(c); nt = top_over(hero, pose, c)
        c.save(f"{lib.ROOT}/assets/{hero}/ch_{hero}_{pose}.png"); was.append(lib.op(f)); now.append(c)
        if nt: nt.save(f"{lib.ROOT}/assets/{hero}/ch_{hero}_{pose}_top.png"); was.append(lib.op(lib.A + f"ch_{hero}_{pose}_top.png")); now.append(nt)
        print(hero, pose, "контур", a, "по краю холста", e, "top" if nt else "")
    return was, now
if __name__ == "__main__":
    was, now = build(sys.argv[1])
    lib.sheet([was, now], 5).save(sys.argv[2] if len(sys.argv) > 2 else f"{lib.ROOT}/kadry/{sys.argv[1]}_tela.png")
