# -*- coding: utf-8 -*-
"""Листы для показа: «три варианта рядом» и «Б и В с героями рядом». Нужен Pillow."""
import os
from PIL import Image, ImageDraw, ImageFont
from common import OUT

FONTS = ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf']


def font(sz):
    for f in FONTS:
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()


def sheet(path, title, panels, note):
    W, H = 780, 1146
    pad, top, cap = 15, 70, 92
    n = len(panels)
    im = Image.new('RGB', (pad + n * (W + pad), top + H + cap + 44), '#181425')
    d = ImageDraw.Draw(im)
    d.text((pad, 16), title, font=font(34), fill='#ffffff')
    for i, (f, head, sub) in enumerate(panels):
        x = pad + i * (W + pad)
        im.paste(Image.open(os.path.join(OUT, f)).convert('RGB'), (x, top))
        d.text((x, top + H + 12), head, font=font(30), fill='#fee761')
        d.text((x, top + H + 52), sub, font=font(20), fill='#c0cbdc')
    d.text((pad, top + H + cap + 6), note, font=font(19), fill='#8b9bb4')
    q = 90
    while True:                                     # файл меньше 950 КБ
        im.save(path, quality=q, optimize=True, subsampling=0 if q >= 84 else 2)
        if os.path.getsize(path) < 950000 or q <= 60:
            break
        q -= 3
    return path, os.path.getsize(path), q


def run():
    r = []
    r.append(sheet(os.path.join(OUT, 'List 1. Tri varianta ryadom.jpg'), 'Арена «Звезда Столицы», вид от первого лица: три варианта',
                   [('A-kak-seychas.png', 'А. Как сейчас', 'нынешняя модель и текстуры, без изменений'),
                    ('B-pikselnyy.png', 'Б. Детальнее в пиксельном духе', 'точка вдвое мельче, новые детали, свет ступеньками'),
                    ('V-so-svetom.png', 'В. Со светом по-честному', 'настоящие материалы, лампы, тени, отражения во льду')],
                   'Все три кадра 780 x 1146. А и Б посчитаны в 390 x 573 и увеличены ровно вдвое без сглаживания. Люди на трибунах во всех вариантах те же пиксельные карточки.'))
    r.append(sheet(os.path.join(OUT, 'List 2. B i V s geroyami.jpg'), 'Пиксельные люди рядом с ареной: вариант Б и вариант В',
                   [('B-pikselnyy-s-geroyami.png', 'Б с героями', 'люди и арена в одной пиксельной манере'),
                    ('V-so-svetom-s-geroyami.png', 'В с героями', 'пиксельные люди поверх гладкой арены, во льду их отражение')],
                   'Вратарь, два игрока и руки с клюшкой: спрайты игры как есть, плоскими карточками лицом к камере.'))
    for x in r:
        print(x)
    return r


if __name__ == '__main__':
    run()
