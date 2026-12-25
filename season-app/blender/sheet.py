# -*- coding: utf-8 -*-
"""Лист для владельца: арены глазами игрока, зрители, двор, руки с клюшкой, образцы фонов. Обычный python3 + Pillow."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
OUT = os.path.join(HERE, 'out')
K, F = os.path.join(OUT, 'kadry'), os.path.join(OUT, 'fony')
DOC = os.path.join(APP, 'docs', 'blender-grafika-25dec')
BG, FG, YEL, CY = (24, 20, 37), (192, 203, 220), (254, 231, 97), (44, 232, 245)


def font(sz, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), '/usr/share/fonts/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def load(path, scale=1, bg=None):
    im = Image.open(path).convert('RGBA')
    if bg:
        b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im); im = b
    if scale != 1:
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.NEAREST)
    return im.convert('RGB')


def now_frame():
    """Нынешний кадр нырка из листа этапа 2а (холодная голова, телефон 390x844)."""
    p = os.path.join(APP, 'docs', 'nyrok-kamery-25dec', 'kadry-etap2a.png')
    if not os.path.exists(p):
        return None
    im = Image.open(p).convert('RGB').crop((9, 75, 253, 435))
    return im.resize((320, 470), Image.LANCZOS)


def main():
    W = 2000
    sh = Image.new('RGB', (W, 2330), BG)
    d = ImageDraw.Draw(sh)
    d.text((16, 12), '«Сезон»: графика из Blender. Всё построено скриптом с нуля, цвета из рисунков игры. 25.12.2026', font=font(24, True), fill=YEL)
    y = 56

    def title(t):
        nonlocal y
        d.text((16, y), t, font=font(19, True), fill=CY); y += 30

    def row(items, h, gap=10, cap_h=40):
        """items: (картинка, подпись). Все приводятся к высоте h."""
        nonlocal y
        x = 16
        for im, cap in items:
            if im is None:
                continue
            k = h / im.height
            im2 = im.resize((max(1, int(im.width * k)), h), Image.NEAREST) if abs(k - 1) > 0.01 else im
            sh.paste(im2, (x, y))
            for i, line in enumerate(cap.split('\n')):
                d.text((x, y + h + 4 + i * 15), line, font=font(12), fill=FG)
            x += im2.width + gap
        y += h + cap_h + 8

    title('1. Арены глазами игрока (кадр 320x470, как в нырке). Слева для сравнения нынешний кадр нырка')
    row([(now_frame(), 'СЕЙЧАС в игре: трибуны полосками,\nпотолок кодом, руки «трубками»'),
         (load(os.path.join(K, 'arena-shkola.png')), 'Школьный каток «Северного Ветра»\n(маленькая, 790 треугольников)'),
         (load(os.path.join(K, 'arena-stal.png')), 'Арена «Сталеваров»\n(средняя, 1 500 треугольников)'),
         (load(os.path.join(K, 'arena-zvezda.png')), 'Большой лёд «Звезды Столицы»\n(большая, 1 950 треугольников)'),
         (load(os.path.join(K, 'arena-zvezda-gol.png')), 'Она же на гол: трибуны встали,\nсектор гостей сник, поза «бросок»'),
         (load(os.path.join(K, 'arena-stal-gol.png')), '«Сталевары» на гол')], 470)
    title('2. Двор и ночной каток (в нырке их сейчас нет вообще)')
    row([(load(os.path.join(K, 'yard.png')), 'Двор 3 на 3, сумерки'),
         (load(os.path.join(K, 'yard-night.png')), 'Ночной каток, фонари'),
         (load(os.path.join(K, 'yard-day.png')), 'Тот же двор днём'),
         (load(os.path.join(K, 'ruki-carry.png')).crop((0, 250, 320, 470)), 'Руки в крагах, левый хват: ведение'),
         (load(os.path.join(K, 'ruki-windup.png')).crop((0, 250, 320, 470)), 'замах'),
         (load(os.path.join(K, 'ruki-shot.png')).crop((0, 250, 320, 470)), 'бросок (рукав красится в цвет клуба)')], 300, cap_h=24)
    title('3. Зрители. (а) ряды-текстура на ярусах; (б) отдельные фигурки-карточки в первом ряду; критик с блокнотом')
    fans = Image.open(os.path.join(OUT, 'tex', 'fans_zvezda.png')).convert('RGBA').crop((0, 0, 84, 120))
    fb = Image.new('RGBA', fans.size, (58, 68, 102, 255)); fb.alpha_composite(fans)
    cr = Image.open(os.path.join(OUT, 'tex', 'critic.png')).convert('RGBA').crop((0, 0, 160, 40))
    cb = Image.new('RGBA', cr.size, (58, 68, 102, 255)); cb.alpha_composite(cr)
    crowd = Image.open(os.path.join(OUT, 'tex', 'crowd_zvezda.png')).convert('RGBA').crop((0, 0, 256, 180))
    cwb = Image.new('RGBA', crowd.size, (24, 20, 37, 255)); cwb.alpha_composite(crowd)
    row([(load(os.path.join(K, 'zriteli-shkola-a.png')), '(а) только ряды, сидят'),
         (load(os.path.join(K, 'zriteli-shkola-ab.png')), '(а)+(б): карточки и критик\n(серое пальто, у стекла справа)'),
         (load(os.path.join(K, 'zriteli-shkola-ab-gol.png')), '(а)+(б) на гол: карточки встали'),
         (load(os.path.join(K, 'zriteli-zvezda-ab-gol.png')), 'Полная арена на гол: карточки\nтеряются в толпе, работают ряды'),
         (cwb.convert('RGB'), 'Лист рядов: сидят, радуются, расстроены;\nсвои (2 вида) и сектор гостей; 4 кадра'),
         (fb.convert('RGB'), 'Карточки: сидит,\nвстал (2 кадра)')], 300)
    row([(cb.convert('RGB').resize((800, 200), Image.NEAREST), 'Критик с блокнотом: сидит, смотрит на лёд, пишет (2 кадра), думает'),
         (load(os.path.join(K, 'kritik-na-tribune-shkola.png')).crop((0, 70, 320, 270)), 'Критик на своём месте (без стекла), школьный каток'),
         (load(os.path.join(K, 'kritik-na-tribune-zvezda.png')).crop((0, 70, 320, 270)), 'Критик на большой арене'),
         (load(os.path.join(K, 'arena-shkola-gol.png')).crop((0, 130, 320, 330)), 'Школьный каток на гол')], 200, cap_h=24)
    title('4. Что ещё Blender может дать игре: образцы картинок 320x480 из тех же моделей')
    side = Image.new('RGB', (330, 420), BG)
    for i, n in enumerate(('calm', 'cheer', 'boo')):
        side.paste(load(os.path.join(F, 'polosa-tribun-%s.png' % n)), (0, i * 68))
    px = 0
    for n, sc in (('zalivochnaya-mashina', 2), ('kubok', 2), ('znachok-64', 1)):
        im = Image.open(os.path.join(F, n + '.png')).convert('RGBA'); im = im.resize((im.width * sc, im.height * sc), Image.NEAREST)
        cell = Image.new('RGBA', im.size, (223, 233, 245, 255)); cell.alpha_composite(im)
        side.paste(cell.convert('RGB'), (px, 420 - 112)); px += im.width + 6
    row([(load(os.path.join(F, 'tonnel.png')), 'Тоннель и выход на лёд\n(настоящий свет, потом палитра игры)'),
         (load(os.path.join(F, 'skameyka.png')), 'Вид со скамейки'),
         (load(os.path.join(F, 'final-stadion.png')), 'Большой стадион для финала'),
         (load(os.path.join(F, 'treyler-glazami-igroka.png')), 'Кадр для трейлера «глазами игрока»'),
         (side, 'Вверху полосы трибун 320x64 для вида сверху (сидят, радуются,\nрасстроены); внизу машина для заливки, кубок, значок')], 420)
    d.text((16, y), 'Честно: лучше всего 3D смотрится там, где много повторяющегося и нужен объём (трибуны, стены, двор, тоннель). Мелкие предметы и значок приложения у художницы и PixelLab выйдут лучше.',
           font=font(13), fill=FG)
    y += 30
    sh = sh.crop((0, 0, W, y))
    scr = os.environ.get('BL_SHEET') or os.path.join(OUT, 'blender-list.png')
    sh.save(scr)
    os.makedirs(DOC, exist_ok=True)
    sh.save(os.path.join(DOC, 'blender-list.png'))
    print('лист:', scr, sh.size)


if __name__ == '__main__':
    main()
