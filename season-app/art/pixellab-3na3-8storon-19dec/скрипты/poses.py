"""Шаг 3: ключевые позы с клюшкой по сторонам (edit-images-v2, edit_with_text, до 16 кадров 64x64 за запрос).
Источник каждого кадра: стойка персонажа в этой стороне (поворот). Фигурка сдвинута назад от взгляда, чтобы клюшке хватило холста; сдвиг записан в вход/pachki8/<имя>.json."""
import sys, json; from pl import *
from rot import WHO, tool, feet, STYLE
from PIL import Image
D8 = ["s", "se", "e", "ne", "n", "nw", "w", "sw"]
VEC = {"s": (0, 1), "se": (1, 1), "e": (1, 0), "ne": (1, -1), "n": (0, -1), "nw": (-1, -1), "w": (-1, 0), "sw": (-1, 1)}
FACE = {"s": "facing the viewer", "se": "facing down-right", "e": "facing right (side view)", "ne": "back to the viewer, facing up-right", "n": "back to the viewer", "nw": "back to the viewer, facing up-left", "w": "facing left (side view)", "sw": "facing down-left"}
def stand(ch, d):
    f = ROOT + "/вход/fix/%s_%s.png" % (ch, d)   # исправленный поворот, если есть
    return Image.open(f if os.path.exists(f) else ROOT + "/ответы/rot/%s_%s.png" % (ch, d)).convert("RGBA")
def shifted(ch, d, k=7):
    im = stand(ch, d); vx, vy = VEC[d]; dx, dy = -vx * k, (-4 if vy > 0 else 4 if vy < 0 else 0)
    bb = im.getbbox(); dy = max(dy, -bb[1] + 1); dy = min(dy, 63 - bb[3])
    c = Image.new("RGBA", im.size, (0, 0, 0, 0)); c.paste(im, (dx, dy)); return c, [dx, dy]
def P(ch):
    st = "broom" if ch.startswith("jan") else "hockey stick"; bl = "broom head" if ch.startswith("jan") else "blade"
    return {
     "shot": "hockey shot follow-through: knees bent, feet wide, body leaning forward the way he faces, both hands on the %s, the %s swung forward and stretched out low in front of him, %s just above the ice ahead of his feet" % (st, st, bl),
     "pass": "hockey pass: slightly crouched, both hands on the %s, the %s flat on the ice pushed forward ahead of his feet the way he faces" % (st, bl),
     "windup": "slap shot wind-up: knees bent, both hands on the %s, the %s lifted high up and back behind him on his left side, %s above head height" % (st, st, bl),
     "swfix": "standing calmly, facing down-left. Move the %s to his OTHER hand: he holds it with his left hand (the hand on the RIGHT of the picture), the shaft crosses in front of his legs and the %s rests on the ice in front of his feet, pointing to the lower left. No %s on the left side of the picture behind him" % (st, bl, st),
     "swfix2": "standing calmly, facing down-left. Erase the %s on the left of the picture. Draw it on the RIGHT of the picture instead: held in his left hand, the shaft goes down past his left hip, the %s rests on the ice at the lower right" % (st, bl),
     "shot_sw": "facing down-left, hockey shot follow-through: knees bent, both hands on the %s, the %s stretched out low toward the LOWER LEFT corner of the picture, %s above the ice at the lower left" % (st, st, bl),
     "pass_sw": "facing down-left, hockey pass: slightly crouched, both hands on the %s, the %s flat on the ice at the LOWER LEFT of the picture, ahead of his feet" % (st, bl),
     "pass_n": "back to the viewer, hockey pass: slightly crouched, both hands on the %s, the %s flat on the ice on the LEFT of the picture, a bit ahead of his feet. Nothing on the right side" % (st, bl),
     "shot_n": "back to the viewer, hockey shot follow-through: knees bent, both hands on the %s, the %s stretched out to the upper LEFT of the picture, %s above the ice" % (st, st, bl),
     "windup_e": "side view facing right, slap shot wind-up: knees bent, both hands on the %s, the %s raised high BEHIND his back, %s up in the air at the upper LEFT of the picture" % (st, st, bl),
     "windup_w": "side view facing left, slap shot wind-up: knees bent, both hands on the %s, the %s raised high BEHIND his back, %s up in the air at the upper RIGHT of the picture" % (st, st, bl),
     "windup_ne": "back view facing up-right, slap shot wind-up: knees bent, both hands on the %s, the %s raised high behind him, %s up in the air at the upper LEFT of the picture" % (st, st, bl),
     "windup_sw": "front view facing down-left, slap shot wind-up: knees bent, both hands on the %s, the %s raised high behind him, %s up in the air at the upper RIGHT of the picture" % (st, st, bl),
     "wfix": "standing calmly, side view facing left. He holds the %s in front of him with both hands: the shaft goes from his hands forward and down to the left, the %s rests on the ice in front of his feet on the LEFT. No %s behind his back, nothing sticking up on the right" % (st, bl, st),
     "shot_n2": "back to the viewer, shot follow-through: knees bent, both hands on the %s, the %s low just above the ice, stretched far out to the LEFT of the picture" % (st, bl),
     "windup_s": "front view, slap shot wind-up: knees bent, both hands on the %s, the %s raised high, %s up in the air at the upper RIGHT of the picture" % (st, st, bl),
     "windup_se": "front view facing down-right, slap shot wind-up: knees bent, both hands on the %s, the %s raised high, %s up in the air at the upper RIGHT of the picture" % (st, st, bl),
     "windup_n": "back view, slap shot wind-up: knees bent, both hands on the %s, the %s raised high, %s up in the air at the upper LEFT of the picture" % (st, st, bl),
     "windup_nw": "back view facing up-left, slap shot wind-up: knees bent, both hands on the %s, the %s raised high, %s up in the air at the upper LEFT of the picture" % (st, st, bl),
     "nwfix": "standing calmly, back to the viewer, facing up-left. Move the %s to the LEFT side of the picture: the shaft goes down past his left hip, the %s rests on the ice at the lower left. Nothing on the right side of the picture" % (st, bl),
     "efix": "standing calmly, side view facing right. He holds the %s in front of him with both hands: the shaft goes from his hands forward and down, the %s rests on the ice in front of his feet on the right. No %s behind his back" % (st, bl, st),
    }
def job(name, items, seed=None):
    """items: [(кто, поза, сторона)]"""
    ims = []; meta = []
    for ch, p, d in items:
        if p.endswith("fix"): im, sh = stand(ch, d), [0, 0]
        else: im, sh = shifted(ch, d)
        ims.append(im); meta.append([ch, p, d, sh])
    chars = []; [chars.append(c) for c, p, d in items if c not in chars]
    who = " ".join("Images %s: %s." % (rng([i for i, it in enumerate(items) if it[0] == c]), ", ".join(WHO[c].split(", ")[:3 if c != "yula" else 4])) for c in chars) if len(chars) > 1 else "Every image is the SAME character: %s, holds %s." % (WHO[chars[0]], tool(chars[0]))
    poses = []; [poses.append(p) for c, p, d in items if p not in poses]
    what = " ".join("Images %s: %s." % (rng([i for i, it in enumerate(items) if it[1] == p]), P(items[[it[1] for it in items].index(p)][0])[p]) for p in poses)
    desc = ("Redraw each tiny yard hockey figure in a new pose. " + who + " KEEP from each source image: the direction the figure faces (front, side or back view), the character, hat, clothes, colours, size, pixel style and place of the feet. "
            "Left-handed in every image: the lower hand on the shaft is HIS LEFT hand, the stick stays on the same side of his body as in the source. Boots with flat soles, no skate blades. " + STYLE + " No background, no shadow. Poses. " + what)
    if chars == ["yula"]: desc = desc.replace("Boots with flat soles, no skate blades. ", "White figure skates. ")
    assert len(desc) <= 2000, len(desc)
    os.makedirs(ROOT + "/вход/pachki8", exist_ok=True); json.dump(meta, open(ROOT + "/вход/pachki8/%s.json" % name, "w"))
    return (edit, "poses/" + name, ims, desc, 64, 64, None, seed, True)
def rng(ix):
    ix = [i + 1 for i in ix]; out = []; a = b = ix[0]
    for i in ix[1:] + [None]:
        if i == b + 1: b = i; continue
        out.append(str(a) if a == b else "%d-%d" % (a, b)); a = b = i
    return ",".join(out)
if __name__ == "__main__":
    a = sys.argv[1]
    if a == "A":   # бросок и пас, 8 сторон, один персонаж за запрос
        par([job(c + "_A", [(c, "shot", d) for d in D8] + [(c, "pass", d) for d in D8]) for c in sys.argv[2].split(",")], 2)
    if a == "W":   # замах, 8 сторон, два персонажа за запрос: python3 poses.py W sht+push,rik+yula
        par([job("W_" + pr, [(c, "windup", d) for c in pr.split("+") for d in D8]) for pr in sys.argv[2].split(",")], 2)
    if a == "W2":   # замах в сторонах e, w, ne, sw с явным местом крюка: python3 poses.py W2 val+sht+push+rik,...
        par([job("W2_" + g, [(c, "windup_" + d, d) for c in g.split("+") for d in ("e", "w", "ne", "sw")]) for g in sys.argv[2].split(",")], 2)
    if a == "fix3":
        par([job("fix3a", [("val", "shot_sw", "sw"), ("val", "pass_sw", "sw")] + [("sht", "wfix", "w")] * 2 + [("big0", "wfix", "w")] * 2 + [("jan2", "shot_n2", "n")] * 2),
             job("W3_fix3b", [("yula", "windup_" + d, d) for d in ("s", "se", "n", "nw")] + [("next1", "windup_" + d, d) for d in ("s", "se", "n", "nw")] + [("next2", "windup_s", "s"), ("next2", "windup_n", "n"), ("big0", "windup_s", "s"), ("big1", "windup_s", "s")])], 2)
    if a == "fix2":
        par([job("fix2", [("next0", "swfix2", "sw")] * 3 + [("big2", "shot_sw", "sw"), ("big2", "pass_sw", "sw"), ("next1", "shot_sw", "sw"), ("next1", "pass_sw", "sw"), ("val", "pass_n", "n"), ("val", "pass_n", "n"), ("jan2", "shot_n", "n"), ("jan2", "pass_n", "n")])])
    if a == "fix1":
        par([job("fix1", [("yula", "swfix", "sw")] * 2 + [("next0", "swfix", "sw")] * 2 + [("next2", "nwfix", "nw")] * 2 + [("sht", "efix", "e")] * 2 + [("big1", "efix", "e")] * 2 + [("yula", "efix", "e")] * 2)])
    if a == "test_val":
        d7 = D8[:7]; par([job("val_T1", [("val", "swfix", "sw")] * 2 + [("val", "shot", d) for d in d7] + [("val", "pass", d) for d in d7])])
    print(balance())
