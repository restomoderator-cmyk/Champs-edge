from obsh import *
def padim(im, size, dy):
    c = Image.new("RGBA", (size, size), (0, 0, 0, 0)); c.paste(im, ((size - im.width) // 2, size - im.height - dy)); return c
def obj(n):
    if n.startswith("r3_"):
        im = Image.open(V + "stk_" + n + ".png").convert("RGBA").crop((3, 3, 27, 27)); bg = im.getpixel((0, 12)); top = im.getpixel((0, 0)); px = im.load()
        for y in range(24):
            for x in range(24):
                if px[x, y] in (bg, top): px[x, y] = (0, 0, 0, 0)
        return im
    return Image.open(V + "obj_" + n + ".png").convert("RGBA")
ref = collage([UI + "puck_big.png", UI + "ic_lock.png", UI + "ui_star.png", UI + "ic_gear.png", YK + "sl_badge_coins30.png", YK + "sl_bench.png", YK + "yk_dog_sit.png"], 232, 40); ref.save(V + "_obrazec_znachki.png")
HEAD = "Redraw every rough small icon as a finished pixel art icon in exactly the style of the reference image (puck, lock, star, gear, medal, bench, dog): same thick dark outline, same shading. Keep in every image the same object, about the same size and position, centred. Sticker-like, bold, readable at tiny size. "
S1 = ["valenok", "puck", "lamp", "dog", "snowman", "stick", "skates", "mitten", "can", "thermos", "whistle", "sled", "snegir", "ezh", "horse"]
D1 = HEAD + ("1: a grey felt boot (valenok) standing on snow. 2: a black hockey puck. 3: a street lamp with a glowing yellow light. 4: head of a ginger dog with brown ears, red collar with a gold tag, front view. 5: a snowman with a carrot nose and a red bucket hat. "
 "6: a wooden hockey stick with black tape on the blade and on the handle top, diagonal. 7: one white figure skate with red laces and a steel blade. 8: a red knitted mitten with a white cuff and a white snowflake. 9: a tin can with a red label, a shooting target. "
 "10: a green thermos with a steel cup lid and steam. 11: a yellow referee whistle on a red cord. 12: a wooden sled with red runners and a yellow rope. 13: a bullfinch bird with a red breast and black cap on a twig. "
 "14: a hedgehog with a red apple on its spines, looking right. 15: head of a brown horse in profile with a dark mane, red harness and a gold bell. ") + PIX
S2 = ["moroz", "air_shtanga", "air_valenok", "air_pushka", "air_rikoshet", "air_yula", "air_boss", "air_super", "r3_own", "r3_next", "r3_big", "r3_jan"]
D2 = HEAD + ("1: face of Ded Moroz (Father Frost): red hat with white fur and pompom, big white beard, pink nose. 2: a blue sports bag with a yellow stripe and a hockey stick sticking out. 3: a brown wooden wardrobe with two doors and gold handles. "
 "4: an old cannon on a wooden wheel firing, a spark at the muzzle. 5: a puck bouncing in a pink zigzag between two white side boards. 6: a striped spinning top toy, red, blue and yellow. 7: a red and white striped barrier gate arm on a grey post, and a gold coin. "
 "8: a black puck with a big red lightning bolt above it. 9: two grey felt boots standing side by side on snow (a street hockey goal). 10: a tiny street hockey goal made of two sticks with a yellow crossbar on white snow, a black puck above. "
 "11: a happy little kid's face wearing a golden crown, simple slit eyes. 12: a golden broom with a wooden handle, sparkling. 13: a small black puck and a white puck side by side inside a yellow square frame. 14: a yellow round goalie blocker with a plus sign inside a yellow square frame. 15: two yellow goal posts close together inside a yellow square frame. ") + PIX
# значки бонусов аэрохоккея: как рисует код (24x24)
def bon(k):
    c = Image.new("RGBA", (24, 24), (0x18, 0x14, 0x25, 255)); from PIL import ImageDraw; d = ImageDraw.Draw(c); d.rectangle([2, 2, 21, 21], fill="#fee761"); d.rectangle([4, 4, 19, 19], fill="#181425")
    if k == "two": d.ellipse([6, 11, 12, 17], fill="#fee761"); d.ellipse([13, 6, 19, 12], fill="#ffffff")
    elif k == "big": d.ellipse([6, 6, 18, 18], fill="#fee761"); d.rectangle([9, 11, 14, 12], fill="#181425"); d.rectangle([11, 9, 12, 14], fill="#181425")
    else: d.rectangle([6, 7, 7, 16], fill="#fee761"); d.rectangle([16, 7, 17, 16], fill="#fee761"); d.rectangle([9, 11, 10, 12], fill="#ffffff"); d.rectangle([13, 11, 14, 12], fill="#ffffff")
    c.save(V + "bon_" + k + ".png"); return c
i1 = [padim(obj(n), 32, 4) for n in S1]; i2 = [padim(obj(n), 32, 4) for n in S2] + [padim(bon(k), 32, 4) for k in ("two", "big", "gate")]
for n, im in zip(S1 + S2, i1 + i2): im.save(V + "pad_obj_" + n + ".png")
GF = ["skates", "tape", "stick", "helmet", "gloves", "laces", "wax", "board", "thermos", "whistle", "wrist", "mittens"]
ig = [padim(Image.open(V + "gift_" + n + ".png").convert("RGBA").resize((24, 24), Image.NEAREST), 32, 4) for n in GF]
DG = HEAD + ("Hockey locker gift items. 1: a white hockey skate with a steel blade. 2: a roll of cyan hockey tape. 3: a wooden hockey stick, diagonal, with a black taped blade. 4: a cyan hockey helmet with a wire cage visor and a yellow star sticker. "
 "5: a pair of yellow hockey gloves with black cuffs. 6: a pair of white waxed skate laces tied in a bow with orange tips. 7: a round tin of pink stick wax with a white label. 8: a coach's tactics clipboard with a rink scheme, red and cyan marks. "
 "9: a red thermos with a yellow band and steam. 10: a yellow whistle on a red cord. 11: an orange sweat wristband with a white stripe. 12: a pair of red knitted mittens with white pattern joined by a string. ") + PIX
# болельщики: верх фигурки кода, увеличен в 1.5 раза, по пояс
fans = []; FN = ["shtanga", "valenok", "pushka", "rikoshet", "yula"]
for n in FN:
    for up in ("", "_up"):
        im = Image.open(V + "fan_" + n + up + ".png").convert("RGBA"); b = im.getbbox(); top = b[1]; cut = im.crop((0, top, 32, 47 - 9 + (3 if n == "shtanga" else 0)))
        cut = cut.resize((48, int(cut.height * 1.5)), Image.NEAREST); c = Image.new("RGBA", (48, 48), (0, 0, 0, 0)); c.paste(cut, (0, 48 - cut.height)); c.save(V + "pad_fan_" + n + up + ".png"); fans.append(c)
reff = collage([YK + "air_face_%s_norm.png" % n for n in FN], 264, 56); reff.save(V + "_obrazec_litsa.png")
DF = ("Redraw every rough figure as finished pixel art in exactly the style of the reference image (bust portraits of the same five courtyard kids): same faces, hats, hair, same outline and shading. Each image is a kid seen from the waist up, cut flat at the bottom edge of the image, the same kid as in the reference with the same clothes colours. Keep size and position. "
 "Images 1-2: big boy with spiky blond hair, cyan jacket, white scarf, red mittens. 3-4: boy in a grey ushanka, green jacket, orange scarf. 5-6: boy in a dark blue ushanka, orange jacket, yellow scarf. 7-8: boy in a dark pompom hat, magenta jacket, cyan scarf. 9-10: small girl with ginger braids, white pompom hat, blue jacket, yellow scarf. "
 "In odd images the kid stands calmly with arms down. In even images the same kid cheers with both arms raised straight up and an open mouth. " + PIX)
print(len(D1), len(D2), len(DG), len(DF))
par([(edit, "ik/s1_a", i1, D1, 32, 32, ref, None, True), (edit, "ik/s2_a", i2, D2, 32, 32, ref, None, True), (edit, "ik/gift_a", ig, DG, 32, 32, ref, None, True)], 3)
par([(edit, "ik/fan_a", fans, DF, 48, 48, reff, None, True)], 1)
