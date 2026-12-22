"""Сборка пробы «Двор с коробкой» (python3 build_korobka.py).
1. Готовую графику двора (ничего не рисует заново) складывает в korobka-assets.js: фигурки ребят в 8 сторон (art/pixellab-3na3-8storon-19dec),
   верх двора, свет фонаря, валенок, малышня (art/pixellab-dvor-3na3-19dec), Малой, собака, вратарь (assets, art/pixellab-match-8storon-19dec).
   Лист каждой фигурки: 16 столбцов по 96, 9 строк по 80. Строки 0..7: стороны s, se, e, ne, n, nw, w, sw; столбцы COLS. Строка 8: позы лицом (радость, огорчение) в столбцах 14 и 15.
   Листы сведены к 255 цветам (без сглаживания): так страница втрое легче.
2. Собирает korobka-all.html: одна страница со шрифтами, графикой и кодом, открывается с телефона без соседних файлов.
Коробку (борта, лёд, ворота) рисует сам код игры. Игру (build_next.py, *-next.js, assets/) и нынешний дворовый 3 на 3 сборка не трогает."""
import base64, io, json, os, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
R8 = os.path.join(APP, 'art', 'pixellab-3na3-8storon-19dec', 'assets')
YD = os.path.join(APP, 'art', 'pixellab-dvor-3na3-19dec', 'assets')
M8 = os.path.join(APP, 'art', 'pixellab-match-8storon-19dec', 'assets')
AS = os.path.join(APP, 'assets')
FONTS = os.path.join(os.path.dirname(APP), 'fonts')
COLS = ['stand'] + ['run_%d' % i for i in range(8)] + ['windup', 'shot', 'pass', 'fall_3', 'fall_7', 'cheer', 'sad']
DIRS = ['s', 'se', 'e', 'ne', 'n', 'nw', 'w', 'sw']


def uri(im, pal=True):
    b = io.BytesIO()
    if pal and len(im.getcolors(1 << 20) or []) > 0:
        im = im.quantize(colors=255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def assets():
    fig = json.load(open(os.path.join(R8, 'r3_figs8.json'), encoding='utf-8'))
    fr, f19 = fig['frames'], fig['front19']
    im, hk = {}, {}
    for k, ch in fig['chars'].items():
        src = Image.open(os.path.join(R8, 'r3_%s_8dir.png' % k)).convert('RGBA')
        sheet = Image.new('RGBA', (96 * 16, 80 * 9), (0, 0, 0, 0))
        for j, n in enumerate(COLS[:14]):
            c = fr.index(n)
            sheet.paste(src.crop((c * 96, 0, c * 96 + 96, 640)), (j * 96, 0))
        st = Image.open(os.path.join(R8, 'r3_%s_strip.png' % k)).convert('RGBA')
        (cw, chh), (ax, ay) = f19['chars'][k]['cell'], f19['chars'][k]['anchor']
        for j, n in ((14, 'cheer'), (15, 'sad')):
            pi = f19['poses'].index(n)
            cell = st.crop((pi * cw, 0, pi * cw + cw, chh))
            sheet.alpha_composite(cell, (j * 96 + 48 - ax, 640 + 66 - ay))
        im[k] = uri(sheet)
        rows = []
        for d in DIRS:
            h, flat = ch['hook'][d], []
            for n in COLS[:14]:
                v = h.get(n) or h.get('stand') or [12, -2]
                flat += [v[0], v[1]]
            rows.append(flat + [0, 0, 0, 0])
        hk[k] = rows
    def one(name, path, box=None):
        a = Image.open(path).convert('RGBA')
        im[name] = uri(a.crop(box) if box else a, False)
    one('yard', os.path.join(YD, 'yard_rink.png'), (0, 0, 320, 100))
    light = Image.open(os.path.join(YD, 'yard_rink_light.png')).convert('RGBA')
    bb = light.getbbox()
    im['light'] = uri(light.crop(bb), False)
    one('boot', os.path.join(YD, 'r3_boot.png'))
    for i in range(3):
        one('fan%ds' % i, os.path.join(YD, 'r3_fan%d_stand.png' % i))
        one('fan%du' % i, os.path.join(YD, 'r3_fan%d_up.png' % i))
    one('hero', os.path.join(AS, 'ch_hero_stand.png'))
    one('hero_up', os.path.join(AS, 'ch_hero_up.png'))
    one('dog0', os.path.join(AS, 'sl_dog_0.png'))
    one('dog1', os.path.join(AS, 'sl_dog_1.png'))
    for a, b in (('gk_s', 'goalie_base_stand_s'), ('gk_ms', 'goalie_base_move_s'), ('gk_n', 'goalie_base_stand_n'), ('gk_mn', 'goalie_base_move_n')):
        one(a, os.path.join(M8, b + '.png'))
    for a, b in (('gk_pad', 'goalie_base_pad'), ('gk_glove', 'goalie_base_glove'), ('gk_lost', 'goalie_base_lost')):
        one(a, os.path.join(AS, b + '.png'))
    return {'im': im, 'hk': hk, 'cols': COLS, 'lightAt': [bb[0], bb[1]]}


def font_css():
    def b64(n):
        return base64.b64encode(open(os.path.join(FONTS, n), 'rb').read()).decode()
    rng = 'unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116; '
    css = ''
    for fam, stem in (('Press Start 2P', 'press-start-2p-%s-400-normal.woff2'), ('Handjet', 'handjet-%s-500-normal.woff2')):
        css += '@font-face { font-family: "%s"; src: url(data:font/woff2;base64,%s) format("woff2"); %s}\n' % (fam, b64(stem % 'cyrillic'), rng)
        css += '@font-face { font-family: "%s"; src: url(data:font/woff2;base64,%s) format("woff2"); }\n' % (fam, b64(stem % 'latin'))
    return css


def main():
    data = 'window.__kor = ' + json.dumps(assets(), separators=(',', ':')) + ';\n'
    open(os.path.join(HERE, 'korobka-assets.js'), 'w', encoding='utf-8').write(data)
    html = open(os.path.join(HERE, 'korobka.html'), encoding='utf-8').read()
    js = open(os.path.join(HERE, 'korobka-next.js'), encoding='utf-8').read()
    html = re.sub(r'/\*FONTS\*/.*?/\*/FONTS\*/', lambda m: font_css(), html, flags=re.S)
    a, b = '<script src="korobka-assets.js"></script>', '<script src="korobka-next.js"></script>'
    assert a in html and b in html
    html = html.replace(a, '<script>' + data + '</script>')
    html = html.replace(b, '<script>\n' + js.replace('</script', '<\\/script') + '\n</script>')
    out = os.path.join(HERE, 'korobka-all.html')
    open(out, 'w', encoding='utf-8').write(html)
    print('графика', len(data), 'байт; страница', os.path.getsize(out), 'байт')


if __name__ == '__main__':
    main()
