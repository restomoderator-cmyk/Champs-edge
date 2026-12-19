from lib import *
PAL = palette(*[A + "ch_grandfather_%s.png" % p for p in ("point", "cross", "paper", "note")])
point = Image.open(A + "ch_grandfather_point.png").convert("RGBA"); paper = Image.open(A + "ch_grandfather_cross.png").convert("RGBA")
LOW = {"cross": paper, "point": point, "mirror": point.transpose(Image.FLIP_LEFT_RIGHT)}
# имя файла: (ответ, низ фигуры)
P = {"host": ("pozy_a_00", "cross"), "host_yes": ("pozy_b_01", "point"), "host_no": ("pozy_a_02", "cross"), "host_tell": ("pozy_c_00", "point"), "host_hint": ("pozy_c_01", "point"),
     "host_shrug": ("pozy_b_02", "cross"), "host_fists": ("pozy_b_03", "cross"), "host_fist": ("pozy_c_03", "point"), "host_side": ("pozy_c_02", "cross")}
def build(src, low):
    top = quant(down2(Image.open(OT + "ded/" + src + ".png")), PAL); out = Image.new("RGBA", (40, 84), (0, 0, 0, 0)); o = out.load(); t = top.load(); b = point.load()
    for y in range(48):
        for x in range(40):
            if y < 27:   # голова и шея: с утверждённого Деда; из ответа только рука сбоку от головы
                if b[x, y][3]: o[x, y] = b[x, y]
                elif (x >= 33 or x <= 6) and t[x, y][3]: o[x, y] = t[x, y]
                if src == 'pozy_c_01' and x <= 14 and y >= 18 and t[x, y][3]: o[x, y] = t[x, y]   # подсказка: ладонь у бороды
            else: o[x, y] = t[x, y]
    out.alpha_composite(LOW[low].crop((0, 48, 40, 84)), (0, 48)); return out
if __name__ == "__main__":
    for n, (src, low) in P.items(): save("ch_grandfather_" + n, build(src, low))
    face = Image.open(A + "fc_grandfather_norm_c.png").convert("RGBA")
    def wf(im): im = im.copy(); im.alpha_composite(face, (0, 0)); return im
    sheet(ROOT + "/листы/_ded.png", "Дед-ведущий", [("было: позы Деда в игре", [(p, wf(Image.open(A + "ch_grandfather_%s.png" % p).convert("RGBA"))) for p in ("point", "cross", "note", "cross")]),
        ("стало: 5 поз ведущего + 4 запасные (со спокойным лицом игры)", [(n, wf(Image.open(OUT + "ch_grandfather_" + n + ".png"))) for n in P])], z=5)
