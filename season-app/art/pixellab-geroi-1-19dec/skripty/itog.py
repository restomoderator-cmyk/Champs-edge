"""Итог: проверки, плоские папки assets-itog (под замену, имена игры), novye-itog, kadry-2x, листы «было в игре / стало».
    python3 itog.py"""
import sys, os, glob, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, igra, telo
from PIL import Image, ImageDraw, ImageFont
R = lib.ROOT; HEROES = ["hero", "hero2", "hero3", "hero4", "kid", "grandfather"]
NAME = {"hero": "hero: Малой (главный герой, путь 1)", "hero2": "hero2: герой-юноша (путь 2)", "hero3": "hero3: герой взрослый (путь 3)",
        "hero4": "hero4: «ТЫ», герой в возрасте (путь Деда)", "kid": "kid: младший (в игре облик «mal»)", "grandfather": "grandfather: Дед"}
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def font(n): return ImageFont.truetype(FONT, n)
for d in ("assets-itog", "novye-itog", "kadry-2x", "listy"): os.makedirs(f"{R}/{d}", exist_ok=True)
bad = 0; n_files = 0
for h in HEROES:
    game = sorted(glob.glob(lib.A + f"fc_{h}_*.png") + glob.glob(lib.A + f"ch_{h}_*.png"))
    for g in game:
        nm = os.path.basename(g); f = f"{R}/assets/{h}/{nm}"
        if not os.path.exists(f): print("НЕТ", nm); bad += 1; continue
        a, b = lib.op(g), lib.op(f)
        if a.size != b.size: print("РАЗМЕР", nm, a.size, b.size); bad += 1
        if any(0 < c[3] < 255 for c in b.getdata()): print("полупрозрачное", nm)
        shutil.copy(f, f"{R}/assets-itog/{nm}"); lib.x2(b).save(f"{R}/kadry-2x/{nm}"); n_files += 1
    for f in sorted(glob.glob(f"{R}/novye/{h}/*.png")):
        shutil.copy(f, f"{R}/novye-itog/" + os.path.basename(f)); lib.x2(lib.op(f)).save(f"{R}/kadry-2x/" + os.path.basename(f))
    pal = lib.palette(*[lib.op(f) for f in glob.glob(f"{R}/assets/{h}/*.png")]); print(h, "файлов", len(game), "цветов", len(pal))
print("файлов под замену", n_files, "новых", len(glob.glob(f"{R}/novye-itog/*.png")), "ошибок", bad)
# проверка перекраски: волосы hero только из двух цветов игры (+ брови), одежда в диапазоне оттенка
EM = ["norm", "joy", "sad", "smirk", "stern", "wow"]; ER = ["спокойно", "радость", "грусть", "усмешка", "строго", "удивление"]
def sheet(h):
    poses = [os.path.basename(f)[len(f"ch_{h}_"):-4] for f in sorted(glob.glob(lib.A + f"ch_{h}_*.png")) if not f.endswith("_top.png")]
    Z = 4; cw = 44 * Z; W = 20 + max(12, len(poses) * 2) * cw // 1 ; W = 20 + 12 * cw
    fh = lib.op(lib.A + f"fc_{h}_norm_c.png").height
    rows_f = 4; Hh = 70 + rows_f * (40 * Z + 26) + 40 + ((len(poses) + 5) // 6) * (84 * Z + 30) + 20
    s = Image.new("RGBA", (W, Hh), (0x1e, 0x20, 0x30, 255)); d = ImageDraw.Draw(s)
    d.text((14, 10), f"{NAME[h]}. Было в игре / стало (PixelLab, 19.12.2026)", font=font(20), fill=(0xfe, 0xd2, 0x4a))
    y = 46
    for k, kr in (("c", "рот закрыт"), ("o", "рот открыт")):
        for old, lab in ((True, "было в игре"), (False, "стало")):
            d.text((14, y), f"{lab}, {kr}", font=font(12), fill=(0x7f, 0xdb, 0xe8) if not old else (0xb0, 0xb0, 0xc0))
            for i, e in enumerate(EM):
                im = lib.op(lib.A + f"fc_{h}_{e}_{k}.png") if old else lib.op(f"{R}/kadry/{h}/{h}_{e}_{k}.png")
                box = Image.new("RGBA", (40, 40), (0x45, 0x48, 0x62, 255)); box.alpha_composite(im, (0, 4 if old else 0))
                s.alpha_composite(box.resize((40 * Z, 40 * Z), Image.NEAREST), (180 + i * cw, y))
                if old and k == "c": d.text((180 + i * cw, y - 14), ER[i], font=font(11), fill=(0xdd, 0xdd, 0xee))
            y += 40 * Z + 26
    d.text((14, y), "Фигуры, как их соберёт игра (фигура + лицо + накладка): слева было, справа стало", font=font(14), fill=(0x7f, 0xdb, 0xe8)); y += 26
    for i, p in enumerate(poses):
        x = 14 + (i % 6) * 2 * cw; yy = y + (i // 6) * (84 * Z + 30)
        for j, old in enumerate((True, False)):
            box = Image.new("RGBA", (40, 84), (0x45, 0x48, 0x62, 255)); box.alpha_composite(igra.render(h, p, "norm_c", old))
            s.alpha_composite(box.resize((40 * Z, 84 * Z), Image.NEAREST), (x + j * cw, yy))
        d.text((x, yy + 84 * Z + 4), f"ch_{h}_{p}", font=font(11), fill=(0xdd, 0xdd, 0xee))
    s.save(f"{R}/listy/Лист {h}, было и стало (19.12.2026).png"); return s
for h in HEROES: sheet(h)
# общий лист: все герои рядом с утверждёнными Малым и Дедом
Z = 5; s = Image.new("RGBA", (30 + 8 * 44 * Z, 110 + 40 * Z + 84 * Z + 60), (0x1e, 0x20, 0x30, 255)); d = ImageDraw.Draw(s)
d.text((14, 10), "Герои сюжета в одном стиле с утверждёнными Малым и Дедом (PixelLab, 19.12.2026)", font=font(20), fill=(0xfe, 0xd2, 0x4a))
cells = [("Малой, утверждён", lib.op(lib.ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_norm.png"), None), ("Дед, утверждён", lib.op(lib.ART + "pixellab-ded-kontur/lica-i-tela/ded_kontur_norm.png"), None)]
for h, pz in (("hero", "stand_kit"), ("hero2", "stand"), ("hero3", "stand"), ("hero4", "stand"), ("kid", "stand"), ("grandfather", "cross")):
    cells.append((h, lib.op(f"{R}/kadry/{h}/{h}_norm_c.png"), igra.render(h, pz)))
for i, (t, f, b) in enumerate(cells):
    x = 14 + i * 44 * Z; d.text((x, 44), t, font=font(13), fill=(0x7f, 0xdb, 0xe8))
    box = Image.new("RGBA", (40, 40), (0x45, 0x48, 0x62, 255)); box.alpha_composite(f); s.alpha_composite(box.resize((40 * Z, 40 * Z), Image.NEAREST), (x, 66))
    if b:
        box = Image.new("RGBA", (40, 84), (0x45, 0x48, 0x62, 255)); box.alpha_composite(b); s.alpha_composite(box.resize((40 * Z, 84 * Z), Image.NEAREST), (x, 66 + 40 * Z + 14))
s.save(f"{R}/listy/Лист, все герои рядом с Малым и Дедом (19.12.2026).png")
