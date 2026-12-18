#!/usr/bin/env python3
"""Круг 2: эмоции. Вывод круга 1: PixelLab при «чистке» и при повороте рисует СВОИ пропорции (голова меньше, глаза с белками),
поэтому поворот = ручная заготовка из игровых точек, а PixelLab меняет только брови, глаза и рот (как у Деда).
N копий опорного кадра, в каждой своя эмоция; 9 кадров за запрос, 10 генераций, по 2 варианта.
    python3 krug2.py anfas 34 profil [метка]"""
import pl, sys
V = pl.ROOT + "/вход/"
EMO = [
 ("morg", "blink: eyes closed, flat dark lines 5 px wide, 1 px high, no glint."),
 ("radost", "joy: wide smile, corners up, white row of teeth; eyebrows 1 px up."),
 ("smeh", "laughing: eyes closed as upward arcs, mouth wide open, white upper teeth, dark red inside."),
 ("udivlenie", "mild surprise 'oh?': eyebrows 2 px up, eyes 1 px taller, small round open mouth."),
 ("trevoga", "worried: inner eyebrow ends raised (sad slant), mouth a small wavy line."),
 ("strah", "scared: eyebrows raised and slanted, eyes 3-4 px tall dark with glint, small open mouth with clenched teeth."),
 ("podvel", "let everyone down: steep sad eyebrows, mouth corners down, exactly ONE light-blue tear under one eye."),
 ("styd", "ashamed: eye slits 1 px lower without glint, sad eyebrows, small tight mouth, pink blush on the cheek."),
 ("obida", "sulking: small pouted mouth with corners down, frowning eyebrows, pink patch on the puffed cheek."),
 ("zlost", "angry: eyebrows pulled down toward the nose in a V, clenched mouth showing gritted white teeth."),
 ("reshimost", "determined: eyebrows 1 px lower, angled toward the nose, firm straight mouth with one confident corner."),
 ("sobran", "focused: eyebrows level, 1 px lower; short firm straight mouth."),
 ("hitrost", "sly: one eyebrow 2 px up, the other lowered, crooked smirk lifted at one corner."),
 ("ustalost", "tired: eyes half closed (1 px high), eyebrows drooping outward, slack slightly open mouth, one light-blue sweat drop on the temple."),
 ("vostorg", "delighted: eyebrows high, eyes taller with two white glints, big open smile with teeth."),
 ("vniz", "looks down: eye slits 2 px lower, no glint, calm mouth."),
 ("oy", "winces 'ouch': eyes squeezed shut as short angled lines, eyebrows pulled together, grimace with clenched teeth."),
 ("ulybka", "small calm smile: mouth corners 1 px up, nothing else changes."),
]
WHAT = {"anfas": "front view", "34": "three-quarter view facing right", "profil": "side profile facing right; only one eye and one eyebrow exist"}
KEEP = ("KEEP ALL ELSE PIXEL-EXACT: big round head, hair cap, ear, cheeks, stepped chin, nose, neck, jersey, size, position. "
        "Unless a line says otherwise, eyes stay exactly as in the input: flat dark slits 5 px wide, 2 px high, one white glint pixel at the right end; never white eyeballs or round eyes. "
        "Eyebrows stay thick and long, same brown color; only move or tilt them. Mouth stays wide. Flat colors, no outlines, no hands, same chunky pixels.")
BASES = {"anfas": V + "anfas_opora_2x_80x80.png", "34": V + "34_zagotovka_2x_80x80.png", "profil": V + "profil_zagotovka_2x_80x80.png"}
def go(view, tag="", emos=None, n=9):
    emos = emos or EMO
    for i in range(0, len(emos), n):
        part = emos[i:i + n]
        name = f"ответы/k2_{view}{tag}_{i // n + 1}_" + "-".join(e[0] for e in part)
        desc = (f"{len(part)} copies of the same chunky pixel-art boy hockey player ({WHAT[view]}). Change ONLY the facial expression (eyebrows, eyes, mouth), a different one in each image. "
                "Clear, exaggerated, emoji-like:\n" + "".join(f"Image {k + 1}: {e[1]}\n" for k, e in enumerate(part)) + KEEP)
        pl.pro_edit(name, [BASES[view]] * len(part), desc, (80, 80))
if __name__ == "__main__":
    import threading
    ts = [threading.Thread(target=go, args=(v,)) for v in sys.argv[1:]]
    [t.start() for t in ts]; [t.join() for t in ts]
    print("остаток", pl.balance())
