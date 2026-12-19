"""Проверка: комнаты так, как их покажет игра (правки главного экрана hubArt, номер, календарь, нашивки, пустое место героя)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from igra import *
from PIL import ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = ROOT + "/assets/"; M = json.load(open(OUT + "rooms.json"))
def game(key, light, hub=True, empty=False):
    m = M[key]; im = Image.open(OUT + m["files"][light]).convert("RGB")
    if hub: im = hub_art(im)
    if empty: im.paste(Image.open(OUT + m["locker_empty"][light]), tuple(m["locker_xy"]))
    d = ImageDraw.Draw(im); nx, ny = m["number_xy"]; d.text((nx - 3, ny - 2), "9", fill="#181425")
    cx, cy = m["calendar_xy"]
    for k in range(9):
        qx, qy = cx + (k % 3) * 14, cy + (k // 3) * 16; d.rectangle([qx, qy, qx + 11, qy + 13], fill="#63c74d" if k < 3 else "#fee761" if k == 3 else "#ffffff"); d.rectangle([qx + 4, qy - 1, qx + 7, qy + 1], fill="#e43b44")
    for x in m["sponsor_x"]: d.rectangle([x, m["sponsor_y"], x + 9, m["sponsor_y"] + 8], fill="#ffffff"); d.rectangle([x + 1, m["sponsor_y"] + 1, x + 8, m["sponsor_y"] + 7], fill="#262b44")
    return im
if __name__ == "__main__":
    for key in ("up", "stal", "med", "ded"):
        s = Image.new("RGB", (960, 480)); s.paste(game(key, 0), (0, 0)); s.paste(game(key, 1, empty=True), (320, 0)); s.paste(Image.open(OUT + M[key]["files"][1]), (640, 0))
        s.save(sys.argv[1] + f"/prov_{key}.png")
