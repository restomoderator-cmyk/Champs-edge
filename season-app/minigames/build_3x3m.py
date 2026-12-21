"""Сборка пробы «Матч 3 на 3, вторая проба» (python3 build_3x3m.py).
1. Склеивает готовую графику в один лист 3x3m-atlas.png (пиксель в пиксель, ничего не рисует) и пишет таблицу 3x3m-atlas.js.
   Игроки в 8 сторон и вратарь: art/pixellab-match-8storon-19dec/assets. Лёд, трибуна, вспышка гола: assets.
2. Собирает 3x3m-all.html: одна страница со вшитыми шрифтами, листом графики и кодом, открывается с телефона без соседних файлов.
Игру (build_next.py, *-next.js, assets/) не трогает."""
import base64, io, json, os, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
P8 = os.path.join(APP, 'art', 'pixellab-match-8storon-19dec', 'assets')
AS = os.path.join(APP, 'assets')
FONTS = os.path.join(os.path.dirname(APP), 'fonts')
DIRS = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se']
AW = 2048


def items():
    meta = json.load(open(os.path.join(P8, 'match8.json'), encoding='utf-8'))
    out = []
    for who in ('f', 'hero', 'b'):
        for mv in ('skate', 'shot', 'pass', 'stop', 'joy'):
            for d in DIRS:
                n = 'ice_%s_%s_%s' % (who, mv, d)
                out.append((n, os.path.join(P8, n + '.png'), meta[n + '.png']['opora'][0]))
    for mv in ('stand', 'move'):
        for d in ('n', 'ne', 'nw', 's', 'se', 'sw'):
            n = 'goalie_base_%s_%s' % (mv, d)
            out.append((n, os.path.join(P8, n + '.png'), meta[n + '.png']['opora'][0]))
    for n in ('goalie_base_butterfly', 'goalie_base_glove', 'goalie_base_pad', 'goalie_base_lost'):
        out.append((n, os.path.join(AS, n + '.png'), 0))
    for n in ('rink_long', 'ar_shkola_crowd_calm', 'ar_shkola_board_top', 'fx_goal'):
        out.append((n, os.path.join(AS, n + '.png'), 0))
    return out


def atlas():
    its = [(n, Image.open(p).convert('RGBA'), ox) for n, p, ox in items()]
    its.sort(key=lambda t: (-t[1].height, -t[1].width, t[0]))
    x = y = sh = 0
    pos = {}
    for n, im, ox in its:
        if x + im.width > AW:
            x = 0; y += sh; sh = 0
        pos[n] = [x, y, im.width, im.height, ox]
        x += im.width; sh = max(sh, im.height)
    sheet = Image.new('RGBA', (AW, y + sh), (0, 0, 0, 0))
    for n, im, ox in its:
        sheet.paste(im, (pos[n][0], pos[n][1]))
    return sheet, pos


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
    sheet, pos = atlas()
    png = os.path.join(HERE, '3x3m-atlas.png')
    sheet.save(png, optimize=True)
    table = json.dumps(pos, separators=(',', ':'))
    open(os.path.join(HERE, '3x3m-atlas.js'), 'w', encoding='utf-8').write('window.__a3 = { map: ' + table + ' };\n')
    html = open(os.path.join(HERE, '3x3m.html'), encoding='utf-8').read()
    js = open(os.path.join(HERE, '3x3m-next.js'), encoding='utf-8').read()
    data = 'data:image/png;base64,' + base64.b64encode(open(png, 'rb').read()).decode()
    html = re.sub(r'/\*FONTS\*/.*?/\*/FONTS\*/', lambda m: font_css(), html, flags=re.S)
    a = '<script src="3x3m-atlas.js"></script>'
    b = '<script src="3x3m-next.js"></script>'
    assert a in html and b in html
    html = html.replace(a, '<script>window.__a3 = { src: "' + data + '", map: ' + table + ' };</script>')
    html = html.replace(b, '<script>\n' + js.replace('</script', '<\\/script') + '\n</script>')
    out = os.path.join(HERE, '3x3m-all.html')
    open(out, 'w', encoding='utf-8').write(html)
    print('лист', sheet.size, os.path.getsize(png), 'байт; картинок', len(pos), '; страница', os.path.getsize(out), 'байт')


if __name__ == '__main__':
    main()
