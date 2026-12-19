"""Как игра соберёт персонажа: фигура, лицо поверх (кроме *_sad), накладка *_top. old=True: нынешние файлы игры."""
import os, lib, telo
from PIL import Image
def render(hero, pose, emo="norm_c", old=False):
    d = lib.A if old else f"{lib.ROOT}/assets/{hero}/"
    c = Image.new("RGBA", (40, 84)); c.alpha_composite(lib.op(d + f"ch_{hero}_{pose}.png"))
    if not pose.endswith("_sad"): c.alpha_composite(lib.op(d + f"fc_{hero}_{emo}.png"), (0, telo.off(hero, pose)))
    t = d + f"ch_{hero}_{pose}_top.png"
    if os.path.exists(t): c.alpha_composite(lib.op(t))
    return c
