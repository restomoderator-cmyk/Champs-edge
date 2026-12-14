"""Собирает песочницу слалома в один файл: minigames/slalom-all.html. Его можно переслать на телефон и открыть без остальных папок.
Саму игру и её сборку не трогает."""
import base64, os, re
here = os.path.dirname(os.path.abspath(__file__)); app = os.path.dirname(here); repo = os.path.dirname(app)
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
s = open(here + '/slalom.html', encoding='utf-8').read()
s = re.sub(r'url\("\.\./\.\./fonts/([^"]+)"\)', lambda m: 'url("data:font/woff2;base64,%s")' % b64(repo + '/fonts/' + m.group(1)), s)
s = s.replace('src="../assets/ch_hero_stand.png"', 'src="data:image/png;base64,%s"' % b64(app + '/assets/ch_hero_stand.png'))
js = open(app + '/slalom-next.js', encoding='utf-8').read()
assert '<script src="../slalom-next.js"></script>' in s and chr(8212) not in s and chr(8212) not in js
s = s.replace('<script src="../slalom-next.js"></script>', '<script>\n' + js + '</script>')
open(here + '/slalom-all.html', 'w', encoding='utf-8').write(s)
print('slalom-all.html', len(s))
