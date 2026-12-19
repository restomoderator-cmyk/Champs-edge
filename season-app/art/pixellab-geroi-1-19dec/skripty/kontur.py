"""Контур фигуры через inpaint-v3: маска = кольцо в 1 точку вокруг силуэта (и только оно), внутри фигура не меняется.
    python3 kontur.py <hero> <pose> [метка] [seed]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lib, telo
from PIL import Image
def ring(c):
    """Прозрачные точки, соседние (по 8 сторонам) с силуэтом."""
    p = c.load(); w, h = c.size; R = set()
    for y in range(h):
        for x in range(w):
            if p[x, y][3]: continue
            if any(0 <= x + dx < w and 0 <= y + dy < h and p[x + dx, y + dy][3] for dx in (-1, 0, 1) for dy in (-1, 0, 1)): R.add((x, y))
    return R
def run(hero, pose, tag="a", seed=7):
    c = Image.new("RGBA", (44, 88)); c.alpha_composite(telo.composite(hero, pose), (2, 2))
    m = Image.new("RGB", c.size, (0, 0, 0))
    for xy in ring(c): m.putpixel(xy, (255, 255, 255))
    bg = Image.new("RGBA", c.size, (0x5a, 0x69, 0x88, 255)); bg.alpha_composite(c)      # ровный серо-синий фон, чтобы контур было видно
    fi = f"{lib.ROOT}/вход/{hero}_kontur_{pose}_2x.png"; fm = f"{lib.ROOT}/вход/{hero}_kontur_{pose}_maska_2x.png"
    lib.x2(bg).save(fi); lib.x2(m).save(fm)
    body = {"description": "a dark navy-black outline (#181425), exactly 1 chunky dot thick, hugging the whole silhouette of the pixel art character sprite: solid dark line everywhere in the masked ring, classic pixel art sprite outline. Nothing else.",
            "inpainting_image": {"image": pl.img(fi), "size": {"width": 88, "height": 176}}, "mask_image": {"image": pl.img(fm), "size": {"width": 88, "height": 176}}, "seed": seed}
    pl.run(f"ответы/{hero}/kontur_{pose}_{tag}", "/inpaint-v3", body, files=[fi, fm])
if __name__ == "__main__":
    run(sys.argv[1], sys.argv[2], *(sys.argv[3:4] or ["a"]), seed=int(sys.argv[4]) if len(sys.argv) > 4 else 7)
