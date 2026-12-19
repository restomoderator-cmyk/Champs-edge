"""Режим сборки «картинки отдельными файлами» (SEASON_FILES=1 python3 build_next.py).

Зачем: страницу с сотнями data: URI сервис артефактов не может проверить, и люди вне
организации её не откроют. В этом режиме:
  - большие картинки (сторона больше 512) и картинки с полупрозрачностью лежат как есть: img/<имя>.png;
  - остальные склеены в атласы img/atlas-NN.png (без пересжатия пикселей, пиксель в пиксель);
  - шрифты лежат в fonts/;
  - в html остаётся таблица window.__assets (имя -> относительный путь) и window.__assetsPack (атласы);
  - основной скрипт игры лежит как <script type="text/x-season-main">, его запускает загрузчик,
    когда атласы разрезаны обратно на отдельные картинки (blob: адреса с того же источника,
    canvas от них не «портится», перекраска artFrame читает пиксели как раньше).
Картинки не меняются: у непрозрачных и у картинок с прозрачностью 0/255 пиксели после разрезки
те же (у полностью прозрачных пикселей цвет и так не виден и canvas отдаёт его нулём).
"""
import base64, hashlib, io, json, os, re
from PIL import Image

ATLAS_W = ATLAS_H = 2048
BIG = 512

LOADER = r"""<script>(function () {
  var P = window.__assetsPack || [], A = window.__assets || (window.__assets = {}), left = P.length, t0 = Date.now();
  function run() { if (run.done) return; run.done = 1; window.__assetsLoadMs = Date.now() - t0;
    var m = document.getElementById('season-main'), s = document.createElement('script'); if (!m) return; s.text = m.text; m.parentNode.removeChild(m); (document.body || document.documentElement).appendChild(s); }
  function one() { if (--left <= 0) run(); }
  function cut(im, a) { var n = a.i.length; if (!n) return one();
    a.i.forEach(function (q) { var c = document.createElement('canvas'); c.width = q[2]; c.height = q[3];
      c.getContext('2d').drawImage(im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
      c.toBlob(function (b) { if (b) { var u = URL.createObjectURL(b); q[4].forEach(function (nm) { A[nm] = u; }); } if (--n === 0) one(); }, 'image/png'); }); }
  if (!left) return run();
  P.forEach(function (a) { var im = new Image(); im.onload = function () { try { cut(im, a); } catch (e) { one(); } }; im.onerror = one; im.src = a.f; });
  setTimeout(run, 30000);
})();</script>
"""


def _pack_shelves(items):
    """items: [(key, w, h)] -> [[(key, x, y)], ...] по листам, полки по высоте."""
    items = sorted(items, key=lambda t: (-t[2], -t[1], t[0]))
    sheets, cur, x, y, sh = [], [], 0, 0, 0
    for key, w, h in items:
        if x + w > ATLAS_W:
            x, y, sh = 0, y + sh + 1, 0
        if y + h > ATLAS_H:
            sheets.append(cur); cur, x, y, sh = [], 0, 0, 0
        cur.append((key, x, y)); x += w + 1; sh = max(sh, h)
    if cur: sheets.append(cur)
    return sheets


def pack(out, assets, dst):
    """out: html сборки без window.__assets; assets: {имя: data: URI}; dst: папка сборки. Возвращает новый html."""
    img_dir = os.path.join(dst, 'img'); os.makedirs(img_dir, exist_ok=True)
    for f in os.listdir(img_dir):
        if f.endswith('.png'): os.remove(os.path.join(img_dir, f))
    uniq, names = {}, {}  # md5 -> байты, md5 -> [имена]
    other = {}
    for n, uri in assets.items():
        if not uri.startswith('data:image/png;base64,'):
            other[n] = uri; continue
        b = base64.b64decode(uri.split(',', 1)[1]); h = hashlib.md5(b).hexdigest()
        uniq[h] = b; names.setdefault(h, []).append(n)
    table, small, ims = {}, [], {}
    for h, b in uniq.items():
        im = Image.open(io.BytesIO(b)); w, hh = im.size
        alpha = im.convert('RGBA').getchannel('A').histogram()
        if w > BIG or hh > BIG or sum(alpha[1:255]):
            fn = 'img/' + names[h][0]
            open(os.path.join(dst, fn), 'wb').write(b)
            for n in names[h]: table[n] = fn
        else:
            small.append((h, w, hh)); ims[h] = im
    packs = []
    for i, sheet in enumerate(_pack_shelves(small), 1):
        W = max(x + ims[k].size[0] for k, x, y in sheet); H = max(y + ims[k].size[1] for k, x, y in sheet)
        at = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for k, x, y in sheet: at.paste(ims[k].convert('RGBA'), (x, y))
        fn = 'img/atlas-%02d.png' % i
        at.save(os.path.join(dst, fn), optimize=True)
        packs.append({'f': fn, 'i': [[x, y, ims[k].size[0], ims[k].size[1], sorted(names[k])] for k, x, y in sheet]})
    # проверка: каждый кусок атласа совпадает с исходной картинкой (RGBA, прозрачные пиксели по альфе)
    for p in packs:
        at = Image.open(os.path.join(dst, p['f'])).convert('RGBA')
        for x, y, w, hh, nm in p['i']:
            a = at.crop((x, y, x + w, y + hh)); b = Image.open(io.BytesIO(base64.b64decode(assets[nm[0]].split(',', 1)[1]))).convert('RGBA')
            assert a.tobytes() == b.tobytes(), 'атлас не совпал: ' + nm[0]
    table.update(other)
    # шрифты: data:font/woff2 -> fonts/<хэш>.woff2
    font_dir = os.path.join(dst, 'fonts'); os.makedirs(font_dir, exist_ok=True)
    def font(m):
        b = base64.b64decode(m.group(1)); fn = 'fonts/%s.woff2' % hashlib.md5(b).hexdigest()[:10]
        open(os.path.join(dst, fn), 'wb').write(b); return fn
    out = re.sub(r'data:font/woff2;base64,([A-Za-z0-9+/=]+)', font, out)
    k = out.rindex('<script>'); e = out.rindex('</script>') + len('</script>')
    head = '<script>window.__assets = ' + json.dumps(table, ensure_ascii=False) + ';\nwindow.__assetsPack = ' + json.dumps(packs, ensure_ascii=False, separators=(',', ':')) + ';</script>\n'
    out = out[:k] + head + '<script type="text/x-season-main" id="season-main">' + out[k + 8:e] + '\n' + LOADER + out[e:]
    nfiles = sum(len(fs) for _, _, fs in os.walk(img_dir)) + len(os.listdir(font_dir))
    print('картинки файлами: %d картинок, %d отдельных файлов, %d атласов, всего файлов %d (с шрифтами)'
          % (len(assets), len(set(table.values())) - len(other), len(packs), nfiles))
    return out
