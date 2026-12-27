"""Сборка копии игры: base.html + engine-next.js + patch2.py (+ patch-next.py, если есть) -> season-next.html.
Текущую сборку season.html и её исходники не трогает: работает во временной папке."""
import re, base64, os, shutil, subprocess, sys, tempfile
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.dirname(here)
tmp = tempfile.mkdtemp()
shutil.copy(here + '/base.html', tmp + '/mvp2.html'); shutil.copy(here + '/engine-next.js', tmp + '/engine.js')
subprocess.check_call([sys.executable, here + '/patch2.py'], cwd=tmp)
if os.path.exists(here + '/patch-next.py'): subprocess.check_call([sys.executable, here + '/patch-next.py'], cwd=tmp)
if os.path.exists(here + '/patch-r12.py'): subprocess.check_call([sys.executable, here + '/patch-r12.py'], cwd=tmp)
if os.path.exists(here + '/patch-r13.py'): subprocess.check_call([sys.executable, here + '/patch-r13.py'], cwd=tmp)
if os.path.exists(here + '/patch-r14.py'): subprocess.check_call([sys.executable, here + '/patch-r14.py'], cwd=tmp)
if os.path.exists(here + '/patch-art.py'): subprocess.check_call([sys.executable, here + '/patch-art.py'], cwd=tmp)
if os.path.exists(here + '/patch-r15.py'): subprocess.check_call([sys.executable, here + '/patch-r15.py'], cwd=tmp)
if os.path.exists(here + '/patch-dvor.py'): subprocess.check_call([sys.executable, here + '/patch-dvor.py'], cwd=tmp)
if os.path.exists(here + '/patch-gift.py'): subprocess.check_call([sys.executable, here + '/patch-gift.py'], cwd=tmp)
_pl = os.environ.get('SEASON_PL') or here + '/patch-pl.py'
if os.path.exists(_pl): subprocess.check_call([sys.executable, _pl], cwd=tmp)
_pl2 = os.environ.get('SEASON_PL2') or here + '/patch-pl2.py'
if os.path.exists(_pl2) and os.path.exists(_pl): subprocess.check_call([sys.executable, _pl2], cwd=tmp)
if os.path.exists(here + '/patch-dive.py'): subprocess.check_call([sys.executable, here + '/patch-dive.py'], cwd=tmp)
if os.path.exists(here + '/patch-pravki.py'): subprocess.check_call([sys.executable, here + '/patch-pravki.py'], cwd=tmp)
if os.path.exists(here + '/patch-en.py'): subprocess.check_call([sys.executable, here + '/patch-en.py'], cwd=tmp)
src = open(tmp + '/mvp2.html', encoding='utf-8').read(); shutil.rmtree(tmp)
main = open(repo + '/js/main.js', encoding='utf-8').read()
css = open(repo + '/css/style.css', encoding='utf-8').read()
faces = re.findall(r'@font-face \{.*?\}', css, re.S)
def font(m): return 'url("data:font/woff2;base64,%s")' % base64.b64encode(open(repo + '/fonts/' + m.group(1), 'rb').read()).decode()
fonts = '\n'.join(re.sub(r'url\("\.\./fonts/([^"]+)"\)', font, f) for f in faces)
c = main.index('  function drawHockeyPlayer('); d = main.index('  function drawTennisPlayer(')
out = src.replace('/*FONTS*/', fonts).replace('/*SPRITES*/', main[c:d])
assert '—' not in src
# SEASON_OUT=папка: сборка пишется туда, а не в season-app (для отдельных сборок: ONLY_P2=1 для tsetcheck, SEASON_EN=0 только по-русски)
os.chdir(os.environ.get('SEASON_OUT') or here)
# файлы художника и композитора из assets/ вшиваются в страницу; игра берёт их вместо заглушек
import glob, json
assets = {}
for f in sorted(glob.glob((os.environ.get('SEASON_ASSETS') or here + '/assets') + '/*')):
    ext = f.rsplit('.', 1)[-1].lower(); mime = {'png': 'image/png', 'wav': 'audio/wav', 'mp3': 'audio/mpeg'}.get(ext)
    if mime: assets[os.path.basename(f)] = 'data:%s;base64,%s' % (mime, base64.b64encode(open(f, 'rb').read()).decode())
js = out[out.rindex('<script>') + 8:out.rindex('</script>')]
if assets and os.environ.get('SEASON_FILES') == '1':
    # SEASON_FILES=1: картинки отдельными файлами рядом со страницей (img/), шрифты в fonts/, в html нет data: картинок.
    # Мелкие картинки склеены в атласы; загрузчик режет их обратно в отдельные картинки и только потом запускает игру.
    sys.path.insert(0, here + '/tools/vykladka'); import files_mode
    out = files_mode.pack(out, assets, os.getcwd())
elif assets:
    k = out.rindex('<script>'); out = out[:k] + '<script>window.__assets = ' + json.dumps(assets) + ';</script>\n' + out[k:]
    print('вшито файлов из assets:', len(assets))
# doctype и кодировка в самом начале файла (первые 1024 байта): иначе браузер угадывает кодировку сам и изредка показывает кракозябры (25 декабря 2026)
open('season-next.html', 'w', encoding='utf-8').write('<!doctype html>\n<meta charset="utf-8">\n' + out)
open('check-next.js', 'w').write(js)
open('test-next.html', 'w', encoding='utf-8').write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + out + '</body></html>')
print(len(out))
