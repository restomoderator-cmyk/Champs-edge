"""Квиз: студия (полоса за ведущим), табло, пульт."""
import sys; from pl import *
from PIL import ImageDraw
A = ASSETS; V = ROOT + "/вход/"
def R(d, c, x, y, w, h): d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
def blok_studio():
    im = Image.new("RGB", (200, 64), "#262b44"); d = ImageDraw.Draw(im)
    for x in range(0, 200, 10): R(d, "#1d2138", x, 8, 1, 46)            # вагонка
    R(d, "#181425", 0, 0, 200, 8); R(d, "#5a6988", 0, 5, 200, 2)          # штанга с прожекторами
    for x in (20, 100, 150): R(d, "#3a4466", x, 4, 10, 6); R(d, "#fee761", x + 2, 10, 6, 2)
    R(d, "#9e2835", 0, 8, 56, 48); [R(d, "#733e39", x, 8, 2, 48) for x in range(4, 56, 8)]   # занавес за Дедом
    R(d, "#733e39", 60, 40, 80, 5); R(d, "#3e2731", 64, 45, 3, 10); R(d, "#3e2731", 133, 45, 3, 10)   # лавка
    R(d, "#17a7b8", 70, 14, 14, 16); R(d, "#17a7b8", 92, 14, 14, 16); R(d, "#17a7b8", 114, 14, 14, 16)  # свитеры на крючках
    R(d, "#181425", 160, 22, 20, 12); R(d, "#5a6988", 178, 25, 8, 6); R(d, "#3a4466", 168, 34, 2, 22); R(d, "#3a4466", 162, 54, 16, 2)  # камера на треноге
    R(d, "#1d2138", 0, 56, 200, 8); R(d, "#181425", 60, 59, 90, 1)        # пол, провод
    return im
STUDIO = ("An ice hockey locker room turned into a small TV quiz show studio, a wide low strip, no people. Dim evening light. Back wall of vertical wooden planks painted dark blue-grey. At the top a metal bar with three small stage spotlights shining down with soft warm cones of light. On the left a dark red stage curtain hanging in folds (the host will stand in front of it). In the middle a wooden locker room bench under three teal hockey jerseys hanging on hooks. On the right a TV camera on a tripod. Dark floor with a cable lying on it. ")
STYLE = "Flat clean retro pixel art game background in the style of the style image: large flat colour shapes, thin dark outlines only on objects, soft simple lighting, no dithering, no noise, no people, no text, no letters, no numbers, no logos. Use the layout reference exactly: keep every object at the same position and the same size."
def studio():
    b = blok_studio(); b.save(V + "blok_studio.png")
    gen("kviz/studio_a", STUDIO + STYLE, 200, 64, A + "room_warm.png", [(b, "layout: exact positions and sizes of all objects")])
def studio2():
    edit("kviz/studio_b", [blok_studio()], "Repaint this rough blockout as a finished, clean, beautiful pixel art game background, keeping every shape at exactly the same position and size. " + STUDIO + "The red curtain covers the whole left quarter of the picture. No rug, no carpet, no board with writing. Flat clean retro pixel art: large flat colour shapes, thin dark outlines only on objects, soft simple lighting, no dithering, no noise, no people, no text, no letters, no numbers.", 200, 64, None, None, False)
def studio3():
    b = blok_studio(); t = Image.new("RGB", (200, 80), "#181425"); t.paste(b, (0, 16)); d = ImageDraw.Draw(t)
    R(d, "#181425", 0, 16, 200, 8); R(d, "#5a6988", 0, 9, 200, 2)
    for x in (20, 100, 150): R(d, "#3a4466", x, 8, 10, 7); R(d, "#fee761", x + 2, 15, 6, 2)
    for x in range(0, 200, 10): R(d, "#1d2138", x, 18, 1, 8)
    R(d, "#9e2835", 0, 18, 56, 10); [R(d, "#733e39", x, 18, 2, 10) for x in range(4, 56, 8)]
    t.save(V + "blok_studio_80.png")
    edit("kviz/studio_c", [t], "Repaint this rough blockout as a finished, clean, beautiful pixel art game background, keeping every shape at exactly the same position and size. " + STUDIO + "Above the wall a dark ceiling, the metal bar with the spotlights hangs under it. The red curtain covers the whole left quarter of the picture from the bar to the floor. No rug, no carpet, no board with writing. Flat clean retro pixel art: large flat colour shapes, thin dark outlines only on objects, soft simple lighting, no dithering, no noise, no people, no text, no letters, no numbers.", 200, 80, None, None, False)
def blok_board(on):
    W = 128; im = Image.new("RGBA", (W, 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    R(d, "#181425", 0, 0, W, 60); R(d, "#3a4466", 1, 1, W - 2, 58); R(d, "#5a6988", 1, 1, W - 2, 1); R(d, "#262b44", 1, 58, W - 2, 1)
    R(d, "#181425", 7, 7, W - 14, 46); R(d, "#feae34", 8, 8, W - 16, 44); R(d, "#181425", 9, 9, W - 18, 42)
    c = "#fee761" if on else "#733e39"
    for x in range(11, 120, 8): R(d, c, x, 3, 3, 3); R(d, c, x, 54, 3, 3)
    for y in range(12, 50, 8): R(d, c, 3, y, 3, 3); R(d, c, W - 6, y, 3, 3)
    return im
BOARD = ("Repaint this rough blockout as a finished clean pixel art quiz show scoreboard frame, keeping every shape at exactly the same position and size: a dark steel blue-grey frame with a thin gold inner line and a row of small round light bulbs all around the frame. The big middle screen stays completely empty, flat, one colour #181425: no text, no letters, no numbers, no picture, no reflections. Chunky retro mobile game pixel art, dark navy outline #181425, flat colours, no dithering. "
         "Image 1: the bulbs are switched off, dark amber glass. Image 2: the same frame, all bulbs switched on, bright yellow-white with a small warm glow.")
def board():
    a, b = blok_board(0), blok_board(1); a.save(V + "blok_board.png"); b.save(V + "blok_board_on.png")
    edit("kviz/board_c", [a, b], BOARD, 128, 60, None, None, False)
def blok_desk():
    im = Image.new("RGBA", (60, 28), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    R(d, "#181425", 2, 6, 56, 22); R(d, "#b86f50", 3, 7, 54, 20); R(d, "#733e39", 3, 15, 54, 1); R(d, "#733e39", 3, 22, 54, 1); R(d, "#733e39", 20, 7, 1, 20); R(d, "#733e39", 40, 7, 1, 20)
    R(d, "#181425", 0, 4, 60, 4); R(d, "#feae34", 1, 5, 58, 2)
    R(d, "#181425", 24, 0, 12, 5); R(d, "#e43b44", 25, 1, 10, 3)
    R(d, "#181425", 47, 0, 4, 5); R(d, "#8b9bb4", 48, 1, 2, 4)
    return im
DESK = ("Repaint this rough blockout as a finished clean pixel art object, keeping the same size and position: a quiz show host desk knocked together from an old wooden crate for hockey pucks, front view: wooden planks with nails, a gold strip along the top edge, on top a big round red button in the middle and a small microphone on a short stand on the right. No text, no letters. Chunky retro mobile game pixel art, dark navy outline #181425 1 pixel, flat colours, transparent background.")
def desk():
    b = blok_desk().resize((120, 56), 0); b.save(V + "blok_desk_x2.png")
    edit("kviz/desk_a", [b], DESK, 120, 56)
if __name__ == "__main__":
    par([({"studio": studio, "studio3": studio3, "studio2": studio2, "board": board, "desk": desk}[k],) for k in sys.argv[1:]], 3)
