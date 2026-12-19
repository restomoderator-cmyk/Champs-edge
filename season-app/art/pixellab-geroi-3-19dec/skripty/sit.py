"""Сидячие позы.
    python3 sit.py chief            кодом: у художницы сидячий Шеф = стоячий без трёх рядов ног (ряды 76-78), ступни на 81-м ряду
    python3 sit.py zapros stand spark quiet   PixelLab: верх (голова, плечи) с готовой стоячей фигуры кладётся на старую сидячую, PixelLab обводит остальное
    python3 sit.py svod <герой> <ответ.png>   сведение; голова переносится с готовой стоячей фигуры точка в точку"""
import threading
from obsh import *
from geroi import G
from lica import top_of
from fig import clean
I = pl.ROOT + "/assets/"
def head_rows(h): g = G[h]; return top_of(h), g["off"][0] + g["h"] + 2
if sys.argv[1] == "chief":
    a = Image.open(I + "ch_chief_stand.png").convert("RGBA"); o = Image.new("RGBA", (40, 84))
    o.paste(a.crop((0, 0, 40, 76)), (0, 0)); o.paste(a.crop((0, 79, 40, 84)), (0, 76)); o.save(I + "ch_chief_sit.png"); print(o.getbbox())
def go(h):
    g = G[h]; dy = g["off"][1] - g["off"][0]; t0, t1 = head_rows(h)
    old = Image.open(A + f"ch_{h}_sit.png").convert("RGBA"); new = Image.open(I + f"ch_{h}_stand.png").convert("RGBA")
    c = old.copy(); c.paste((0, 0, 0, 0), (0, 0, 40, t1 + dy)); c.alpha_composite(new.crop((0, 0, 40, t1)), (0, dy))
    f = V + f"{h}_sit_sborka_2x.png"; x2(c).save(f)
    d = (f"One full-body game sprite of a child with short legs, facing the viewer, alone on an empty transparent background, no bench, no chair, no furniture, no objects: {g['who']}, dark blue trousers, dark shoes.\n"
         "The head and neck are already finished in our style with a dark outline: keep them dot for dot (hair, eyes, brows, ears, face). "
         "Finish the rest of the body in the same style: continue the dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: shoulders, both arms, hands, jersey, trousers, shoes; "
         "a thin dark line separates each arm from the torso and the two legs from each other. Hands are simple skin-coloured fists with an outline. "
         "Keep the jersey exactly the same bright turquoise with its lighter highlight and the teal square emblem with a white frame on the chest. "
         "Keep the same pose, proportions, size, position, colours and clothes. The figure must not get wider or taller. Chunky 2x2 dots, flat colours, no text, transparent background.")
    pl.pro_edit(f"ответы/k7b_{h}_sit", [f], d, (80, 168), seed=7)
if sys.argv[1] == "zapros":
    t = [threading.Thread(target=go, args=(h,)) for h in sys.argv[2:]]; [x.start() for x in t]; [x.join() for x in t]
if sys.argv[1] == "svod":
    h, src = sys.argv[2:4]; g = G[h]; dy = g["off"][1] - g["off"][0]; t0, t1 = head_rows(h)
    old = Image.open(A + f"ch_{h}_sit.png"); new = Image.open(I + f"ch_{h}_stand.png").convert("RGBA")
    o = clean(down(src), old); hb = g["off"][0] + g["h"] - 1   # голова: до подбородка
    o.paste((0, 0, 0, 0), (0, 0, 40, hb + dy)); o.alpha_composite(new.crop((0, 0, 40, hb)), (0, dy))
    o.save(I + f"ch_{h}_sit.png"); print(h, o.getbbox(), len(o.getcolors(999)))
