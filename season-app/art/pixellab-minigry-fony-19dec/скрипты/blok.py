"""Грубые раскладки фонов в масштабе фигур игры (человек 84 точки): по ним PixelLab рисует фон, чтобы мебель не была вдвое крупнее людей."""
from PIL import Image, ImageDraw
import os
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "вход")
def bus():
    im = Image.new("RGB", (320, 480), "#12101f"); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 320, 150], fill="#1b1930"); d.pieslice([20, 110, 300, 260], 180, 360, fill="#262b44")
    d.rectangle([20, 185, 300, 372], fill="#262b44")
    d.polygon([(0, 150), (20, 185), (20, 372), (0, 400)], fill="#1f1d36"); d.polygon([(320, 150), (300, 185), (300, 372), (320, 400)], fill="#1f1d36")
    d.rectangle([2, 215, 16, 300], fill="#0b1026"); d.rectangle([304, 215, 318, 300], fill="#0b1026")
    d.rounded_rectangle([62, 190, 258, 266], 8, fill="#0b1026", outline="#3a4466")
    for x, c in [(90, "#feae34"), (150, "#ffffff"), (200, "#feae34"), (232, "#e43b44")]: d.rectangle([x, 240, x + 1, 241], fill=c)
    d.rectangle([62, 250, 258, 266], fill="#161a38")
    for k in range(5):
        x = 50 + k * 44
        d.rounded_rectangle([x, 276, x + 42, 344], 5, fill="#9e2835", outline="#181425"); d.rectangle([x + 9, 279, x + 33, 291], fill="#c0cbdc")
        d.rectangle([x, 340, x + 42, 358], fill="#733e39", outline="#181425")
    d.rectangle([50, 358, 270, 372], fill="#181425")
    d.rectangle([0, 372, 320, 480], fill="#26233a"); d.polygon([(140, 372), (150, 372), (120, 480), (100, 480)], fill="#c28a28"); d.polygon([(170, 372), (180, 372), (220, 480), (200, 480)], fill="#c28a28")
    for x in (110, 210): d.ellipse([x - 5, 140, x + 5, 146], fill="#fee761")
    im.save(OUT + "/blok_bus.png")
def home():
    im = Image.new("RGB", (320, 480), "#c9a877"); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 320, 110], fill="#1b1930"); d.rectangle([0, 110, 320, 116], fill="#8a6a50")
    d.rectangle([0, 330, 320, 338], fill="#733e39"); d.rectangle([0, 338, 320, 480], fill="#8a5a44")
    for y in range(350, 480, 22): d.line([0, y, 320, y], fill="#733e39")
    # окно слева с занавесками
    d.rectangle([34, 190, 92, 262], fill="#0b1026", outline="#3a4466"); d.line([63, 190, 63, 262], fill="#8b9bb4"); d.line([34, 226, 92, 226], fill="#8b9bb4")
    d.rectangle([24, 182, 36, 270], fill="#9e2835"); d.rectangle([90, 182, 102, 270], fill="#9e2835"); d.rectangle([20, 178, 106, 182], fill="#733e39")
    # часы, фото, полка
    d.ellipse([124, 196, 146, 218], fill="#ead4aa", outline="#733e39"); d.rectangle([160, 200, 204, 232], fill="#ead4aa", outline="#733e39"); d.rectangle([166, 208, 198, 226], fill="#3a4466")
    d.rectangle([232, 226, 300, 230], fill="#733e39"); d.rectangle([238, 212, 246, 226], fill="#b86f50"); d.rectangle([252, 214, 260, 226], fill="#c0cbdc"); d.rectangle([272, 210, 282, 226], fill="#fee761")
    # лампа
    d.line([180, 116, 180, 140], fill="#181425"); d.polygon([(164, 156), (196, 156), (188, 140), (172, 140)], fill="#feae34")
    # диван у стены под людьми
    d.rounded_rectangle([96, 270, 250, 330], 6, fill="#63503e", outline="#181425"); d.rectangle([100, 310, 246, 328], fill="#7a6450", outline="#181425"); d.rectangle([104, 278, 126, 296], fill="#9e2835"); d.rectangle([220, 278, 242, 296], fill="#feae34")
    d.rectangle([100, 330, 106, 340], fill="#3e2731"); d.rectangle([240, 330, 246, 340], fill="#3e2731")
    # стол справа спереди, табурет
    d.rectangle([236, 318, 318, 326], fill="#f4f4f4", outline="#181425"); d.rectangle([236, 326, 318, 340], fill="#e43b44"); d.rectangle([242, 340, 247, 376], fill="#733e39"); d.rectangle([308, 340, 313, 376], fill="#733e39")
    d.rectangle([252, 300, 268, 318], fill="#0099db", outline="#181425"); d.rectangle([280, 310, 288, 318], fill="#f4f4f4"); d.rectangle([296, 310, 304, 318], fill="#f4f4f4")
    im.save(OUT + "/blok_home.png")
bus(); home()

def office():
    im = Image.new("RGB", (320, 480), "#2e3550"); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 320, 110], fill="#1b1930"); d.rectangle([0, 110, 320, 114], fill="#3a4466")
    d.rectangle([0, 318, 320, 324], fill="#5a6988"); d.rectangle([0, 324, 320, 480], fill="#262b44")
    # тактическая доска
    d.rectangle([88, 170, 200, 244], fill="#f4f4f4", outline="#181425"); d.rounded_rectangle([96, 178, 192, 236], 12, outline="#124e89")
    d.line([144, 178, 144, 236], fill="#e43b44"); d.line([120, 178, 120, 236], fill="#0099db"); d.line([168, 178, 168, 236], fill="#0099db"); d.ellipse([136, 199, 152, 215], outline="#e43b44")
    for x, y, c in [(108, 190, "#e43b44"), (128, 220, "#0099db"), (160, 194, "#e43b44"), (180, 222, "#0099db")]: d.rectangle([x, y, x + 4, y + 4], fill=c)
    d.rectangle([88, 244, 200, 248], fill="#c0cbdc")
    # стеллаж с папками
    d.rectangle([214, 160, 268, 300], fill="#733e39", outline="#181425")
    for r in range(4):
        d.rectangle([218, 166 + r * 34, 264, 192 + r * 34], fill="#3e2731")
        for f in range(6): d.rectangle([220 + f * 7, 170 + r * 34, 225 + f * 7, 192 + r * 34], fill=["#e43b44", "#feae34", "#2ce8f5", "#c0cbdc", "#63c74d", "#b55088"][(f + r) % 6])
    # окно с жалюзи
    d.rectangle([282, 176, 318, 246], fill="#0b1026", outline="#181425")
    for y in range(180, 246, 6): d.line([284, y, 318, y], fill="#3a4466")
    # лавка у стены
    d.rectangle([92, 304, 204, 310], fill="#b86f50", outline="#181425"); d.rectangle([98, 310, 103, 330], fill="#733e39"); d.rectangle([193, 310, 198, 330], fill="#733e39")
    # стол тренера у стены справа
    d.rectangle([212, 290, 300, 298], fill="#b86f50", outline="#181425"); d.rectangle([216, 298, 296, 332], fill="#733e39", outline="#181425")
    d.rectangle([222, 282, 240, 290], fill="#f4f4f4"); d.rectangle([276, 268, 279, 290], fill="#181425"); d.polygon([(268, 262), (288, 262), (284, 270), (272, 270)], fill="#63c74d"); d.rectangle([250, 282, 258, 290], fill="#feae34")
    # лампы на потолке
    for x in (110, 220): d.rectangle([x, 4, x + 36, 8], fill="#fff7d6")
    im.save(OUT + "/blok_office.png")
def flat():
    im = Image.new("RGB", (320, 480), "#2b2438"); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 320, 120], fill="#15131f")
    d.rectangle([0, 322, 320, 328], fill="#3a4466"); d.rectangle([0, 328, 320, 480], fill="#1d1b2e")
    # панорамное окно
    d.rectangle([40, 150, 216, 290], fill="#0b1026", outline="#3a4466")
    import random; random.seed(3)
    for k in range(13):
        bh = 30 + random.randint(0, 70); x = 44 + k * 13
        d.rectangle([x, 290 - bh, x + 11, 290], fill="#1b2148")
        for w in range(bh // 8):
            if random.random() < 0.6: d.rectangle([x + 2 + (w % 2) * 5, 290 - bh + 4 + w * 7, x + 3 + (w % 2) * 5, 290 - bh + 6 + w * 7], fill="#feae34")
    d.line([99, 150, 99, 290], fill="#3a4466"); d.line([158, 150, 158, 290], fill="#3a4466"); d.ellipse([180, 160, 190, 170], fill="#fee761")
    # полка с кубками и медали
    d.rectangle([232, 196, 312, 200], fill="#feae34", outline="#181425")
    for k in range(4):
        x = 238 + k * 19; d.polygon([(x, 176), (x + 12, 176), (x + 9, 188), (x + 3, 188)], fill="#fee761"); d.rectangle([x + 4, 188, x + 8, 193], fill="#feae34"); d.rectangle([x + 1, 193, x + 11, 196], fill="#feae34")
    for k in range(3):
        x = 238 + k * 26; d.rectangle([x, 212, x + 18, 236], fill="#3a4466", outline="#181425"); d.ellipse([x + 5, 220, x + 13, 228], fill="#fee761"); d.rectangle([x + 7, 214, x + 11, 220], fill="#e43b44")
    # диван под окном
    d.rounded_rectangle([86, 268, 256, 328], 6, fill="#262b44", outline="#181425"); d.rectangle([92, 304, 250, 324], fill="#3a4466", outline="#181425"); d.line([146, 274, 146, 304], fill="#181425"); d.line([198, 274, 198, 304], fill="#181425")
    # стеклянный столик справа и растение
    d.rectangle([262, 316, 316, 320], fill="#8fd3ff", outline="#181425"); d.rectangle([266, 320, 268, 346], fill="#8b9bb4"); d.rectangle([310, 320, 312, 346], fill="#8b9bb4")
    d.rectangle([284, 306, 294, 316], fill="#262b44"); d.polygon([(289, 292), (282, 306), (296, 306)], fill="#63c74d")
    # торшер слева
    d.rectangle([58, 240, 60, 330], fill="#8b9bb4"); d.polygon([(48, 240), (70, 240), (66, 222), (52, 222)], fill="#fee761")
    im.save(OUT + "/blok_flat.png")
def rink():
    im = Image.new("RGB", (320, 480), "#0e0c18"); d = ImageDraw.Draw(im)
    # трибуны
    for r in range(7):
        y = 96 + r * 14; d.rectangle([0, y, 320, y + 13], fill="#1a1830")
        for s in range(22): d.rectangle([2 + s * 15 + (r % 2) * 7, y + 3, 11 + s * 15 + (r % 2) * 7, y + 11], fill=["#262b44", "#3a4466", "#262b44", "#3b55b8"][(s + r) % 4])
    for x in (60, 150, 240): d.rectangle([x, 20, x + 30, 25], fill="#fff7d6" if x != 240 else "#3a4466")
    # лёд за стеклом
    d.rectangle([0, 194, 320, 290], fill="#cfe2f2"); d.rectangle([0, 194, 320, 200], fill="#f4f4f4"); d.rectangle([0, 198, 320, 200], fill="#fee761")
    d.rectangle([0, 230, 320, 232], fill="#e43b44"); d.ellipse([190, 240, 300, 276], outline="#e43b44"); d.rectangle([40, 250, 320, 252], fill="#0099db")
    # стекло: стойки
    for x in range(0, 321, 53): d.rectangle([x, 194, x + 1, 290], fill="#8b9bb4")
    d.rectangle([0, 194, 320, 195], fill="#8b9bb4")
    # борт
    d.rectangle([0, 290, 320, 340], fill="#f4f4f4", outline="#181425"); d.rectangle([0, 290, 320, 293], fill="#e43b44"); d.rectangle([0, 334, 320, 340], fill="#fee761")
    for x in range(0, 320, 64): d.line([x, 294, x, 334], fill="#c0cbdc")
    # пол и скамейка
    d.rectangle([0, 340, 320, 480], fill="#262b44")
    d.rectangle([88, 318, 262, 325], fill="#c98a5e", outline="#181425"); d.rectangle([96, 325, 101, 346], fill="#733e39"); d.rectangle([249, 325, 254, 346], fill="#733e39"); d.rectangle([170, 325, 175, 346], fill="#733e39")
    # клюшки у борта, ведро с шайбами, бутылка
    for x in (58, 64, 70): d.line([x, 270, x + 4, 344], fill="#b86f50", width=2); d.rectangle([x + 2, 342, x + 12, 345], fill="#181425")
    d.rectangle([270, 328, 288, 346], fill="#5a6988", outline="#181425"); d.rectangle([296, 334, 301, 346], fill="#2ce8f5", outline="#181425")
    im.save(OUT + "/blok_rink.png")
def stone():
    im = Image.new("RGB", (320, 480), "#2a3350"); d = ImageDraw.Draw(im)
    cols = ["#1d2440", "#2a3350", "#3f4670", "#5d5a86", "#7a6f96", "#b0808a", "#e69a5c", "#feae34"]
    for i, c in enumerate(cols): d.rectangle([0, 60 + i * 30, 320, 60 + (i + 1) * 30], fill=c)
    d.rectangle([0, 0, 320, 60], fill="#1d2440")
    # дальний город
    d.rectangle([0, 292, 320, 302], fill="#3a4466")
    # берёзы
    for x, h in [(96, 150), (128, 120), (156, 170), (200, 110), (286, 140)]:
        d.rectangle([x, 306 - h, x + 4, 306], fill="#f4f4f4"); 
        for k in range(4): d.rectangle([x, 306 - h + 14 + k * (h // 5), x + 4, 306 - h + 16 + k * (h // 5)], fill="#181425")
        d.line([x + 2, 306 - h + 10, x - 14, 306 - h - 12], fill="#3a4466"); d.line([x + 2, 306 - h + 22, x + 18, 306 - h - 4], fill="#3a4466")
    # снег
    d.polygon([(0, 304), (160, 296), (320, 302), (320, 480), (0, 480)], fill="#dfe9f5")
    for k in range(10): d.line([(k * 61) % 300, 330 + (k * 43) % 120, (k * 61) % 300 + 16, 330 + (k * 43) % 120], fill="#b8c8e0")
    # фонарь слева
    d.rectangle([52, 214, 54, 350], fill="#181425"); d.rectangle([47, 204, 59, 216], fill="#fee761", outline="#181425"); d.ellipse([34, 344, 74, 356], fill="#f6e9c8")
    # камень справа
    d.ellipse([222, 358, 280, 368], fill="#b8c8e0")
    d.rounded_rectangle([230, 300, 272, 362], 5, fill="#5a6988", outline="#181425"); d.rectangle([228, 296, 274, 301], fill="#f4f4f4"); d.rectangle([238, 318, 264, 332], fill="#8b9bb4", outline="#3a4466")
    d.rectangle([224, 360, 278, 365], fill="#8b9bb4", outline="#181425")
    im.save(OUT + "/blok_stone.png")
office(); flat(); rink(); stone()
