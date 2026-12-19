"""Общее: раскладка спрайтов кода на холст для PixelLab и обратная вырезка, образцы стиля."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pl import *
from lib import snap, bbox, PAL
from PIL import Image
V = ROOT + "/вход/"; O = ROOT + "/ответы/"
YK = "/home/user/Champs-edge/season-app/art/pixellab-minigry-fony-19dec/assets/"
UI = "/home/user/Champs-edge/season-app/art/pixellab-effekty-ui-19dec/assets/"
PIX = "Chunky retro pixel art, crisp pixels, flat bright colours with one shade, 1 pixel dark navy outline #181425 around every figure and object, no dithering, no text, not anime. Faces: small dark slit eyes, no blush. Transparent background, no ground shadow. "
def pad(name, size, dy=6):
    """Рисунок кода из вход/ на прозрачный холст size x size: по середине, низ на dy точек выше края. Возвращает (холст, (ox, oy))."""
    im = Image.open(V + name + ".png").convert("RGBA"); c = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ox, oy = (size - im.width) // 2, size - im.height - dy; c.paste(im, (ox, oy)); return c, (ox, oy, im.width, im.height)
def collage(paths, w, h, gap=4):
    """Образец стиля: несколько утверждённых спрайтов в один прозрачный лист."""
    c = Image.new("RGBA", (w, h), (0, 0, 0, 0)); x = gap
    for p in paths:
        im = Image.open(p).convert("RGBA"); im = im.crop(im.getbbox()); c.paste(im, (x, h - im.height - gap)); x += im.width + gap
    return c
K = (0x18, 0x14, 0x25, 255)
# палитра игры без бледно-жёлтого ead4aa (уводит кожу в жёлтый) плюс три промежуточных тёмных тона для чёрных и бурых зверей
PAL2 = [c for c in PAL if c != (0xea, 0xd4, 0xaa)] + [(0x2e, 0x2a, 0x40), (0x5d, 0x3a, 0x26), (0x8f, 0x56, 0x3b)]
def clean(im, outline=True):
    """Привязка к палитре игры, прозрачность 0/255, одиночные точки-мусор долой, контур #181425 в 1 точку там, где его нет."""
    im = snap(im.convert("RGBA"), PAL2); px = im.load(); W, H = im.size
    def op(x, y): return 0 <= x < W and 0 <= y < H and px[x, y][3] > 0
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and not any(op(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): px[x, y] = (0, 0, 0, 0)
    if outline:
        dark = lambda c: c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 62
        edge = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] and any(not op(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        add = set()
        for x, y in edge:
            if dark(px[x, y]): px[x, y] = K
            elif outline != 'dark':
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if 0 <= x + dx < W and 0 <= y + dy < H and not px[x + dx, y + dy][3]: add.add((x + dx, y + dy))
        for x, y in add: px[x, y] = K
    return im
