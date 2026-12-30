#!/usr/bin/env python3
"""Собирает библиотеку графики игры.
Запуск: python3 sobrat.py <папка библиотеки> <сборка season-next.html> <папка обходов>
Папка обходов: снимки экранов и рядом .json со списком рисунков (их пишет zhurnal.js). zamecheno.json: что заметил журнал за все обходы; istochniki.json: папка art и коммит каждого файла.
Папка библиотеки пересоздаётся целиком."""
import base64, collections, csv, glob, hashlib, html, json, math, os, re, shutil, subprocess, sys, zipfile
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE)
import pravila, vhodit, ekrany
OUT, BUILD, RUN, SEEN, SRC = sys.argv[1:4] + [HERE + '/zamecheno.json', HERE + '/istochniki.json']
BG = (74, 90, 120); LIM = 900 * 1024; DATE = '31.12.2026'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def d(*a): p = os.path.join(OUT, *a); os.makedirs(os.path.dirname(p), exist_ok=True); return p
def md5(b): return hashlib.md5(b).hexdigest()

TEX = ['atlas_shkola', 'atlas_ded', 'atlas_medved', 'atlas_stal', 'atlas_zvezda', 'atlas_gosti_a', 'atlas_gosti_b', 'atlas_yard', 'atlas_yard_night'] + ['crowd_' + a for a in ('shkola', 'ded', 'medved', 'stal', 'zvezda', 'gosti_a', 'gosti_b')] + ['fans_shkola', 'fans_ded', 'fans_medved', 'goal', 'hands', 'critic']
def textures():
    """22 текстуры моделей первого лица: берём из сборки те картинки, которых нет среди assets"""
    A = {md5(open(f, 'rb').read()) for f in glob.glob(APP + '/assets/*.png')}; T = {}
    for f in glob.glob(APP + '/blender/out/tex/*.png'): T.setdefault(md5(open(f, 'rb').read()), os.path.basename(f)[:-4])
    got = {}
    for m in set(re.findall(r'data:image/png;base64,([A-Za-z0-9+/= ]+)', open(BUILD, encoding='utf-8').read())):  # сборка переносит длинную строку пробелом, браузер его пропускает
        b = base64.b64decode(m.replace(' ', '')); n = T.get(md5(b))
        if md5(b) not in A and n: got[n] = b
    assert set(got) == set(TEX), set(got) ^ set(TEX); return got

def save_gif(path, frames, ms):
    """frames: список RGBA одного размера, уже увеличенных; ms: число или список"""
    w, h = frames[0].size; F = []
    for f in frames: b = Image.new('RGB', (w, h), BG); b.paste(f, (0, 0), f); F.append(b)
    pal = Image.new('RGB', (w, h * len(F)))
    for i, f in enumerate(F): pal.paste(f, (0, i * h))
    pal = pal.quantize(256, method=Image.Quantize.MEDIANCUT, dither=0); Q = [f.quantize(palette=pal, dither=0) for f in F]
    D = [max(20, round(x / 10) * 10) for x in ([ms] * len(F) if isinstance(ms, (int, float)) else ms)]
    os.makedirs(os.path.dirname(path), exist_ok=True); Q[0].save(path, save_all=True, append_images=Q[1:], duration=D, loop=0, disposal=1, optimize=False)
def up(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
def scale(w, h): return max(1, min(8, 256 // max(w, h))) if max(w, h) <= 256 else 2 if max(w, h) <= 400 else 1

def sheet_pages(sec, items):
    """items: [(подпапка, имя, путь)] -> список страниц (Image)"""
    f, fb = ImageFont.truetype(FONT, 13), ImageFont.truetype(FONTB, 24); W = 2380; pages = []; H = [1700]
    def cell(n, path):
        im = Image.open(path).convert('RGBA'); 
        if im.height > 200 and im.width < 24: im = im.transpose(Image.ROTATE_90); n += ' (повёрнут)'
        m = max(im.size); k = 1 if m > 150 else max(1, min(4, 112 // m)); im = up(im, k); tw = int(f.getlength(n))
        return im, n, max(im.width, tw) + 12, im.height + 24
    def render(rows):
        h = 56 + sum(r[1] for r in rows) + 8; pg = Image.new('RGB', (W, h), BG); q = ImageDraw.Draw(pg); q.text((14, 12), sec, font=fb, fill=(255, 231, 97)); y = 56
        for kind, rh, data in rows:
            if kind == 't': q.text((14, y + 6), data, font=ImageFont.truetype(FONTB, 18), fill=(139, 233, 253))
            else:
                x = 12
                for im, n, cw, ch in data: pg.paste(im, (x, y), im); q.text((x, y + im.height + 4), n, font=f, fill=(255, 255, 255)); x += cw
            y += rh
        return pg
    def png(pg):
        import io; b = io.BytesIO(); pg.save(b, 'PNG', optimize=True); return b.getvalue()
    rows, sub = [], None
    for s, n, p in items:
        if s != sub: rows.append(['t', 34, s or 'Без подраздела']) if (s or sub) else None; sub = s; cur = None
        c = cell(n, p)
        if cur is None or sum(z[2] for z in cur[2]) + c[2] > W - 24: cur = ['r', 0, []]; rows.append(cur)
        cur[2].append(c); cur[1] = max(cur[1], c[3] + 6)
    def split(rs):
        b = png(render(rs))
        if len(b) < LIM and (sum(r[1] for r in rs) <= 2200 or len(rs) == 1): return [b]
        assert len(rs) > 1, 'строка листа больше лимита: ' + sec; m = len(rs) // 2
        if rs[m - 1][0] == 't': m += 1 if m + 1 < len(rs) else -1
        assert 0 < m < len(rs); return split(rs[:m]) + split(rs[m:])
    groups, acc, hh = [], [], 0
    for r in rows:
        if acc and hh + r[1] > 1700 and acc[-1][0] != 't': groups.append(acc); acc, hh = [], 0
        acc.append(r); hh += r[1]
    if acc: groups.append(acc)
    return [b for g in groups for b in split(g)]
def job_sheet(a):
    sec, items = a; n = 0
    for i, b in enumerate(sheet_pages(sec, items), 1): open(d('Листы', '%s %02d.png' % (sec, i)), 'wb').write(b); n += 1
    return n

def zips(prefix, files):
    """files: [(путь на диске, имя внутри)] -> архивы меньше лимита"""
    parts, cur, sz = [], [], 0
    for p, a in files:
        s = os.path.getsize(p) + 2 * len(a.encode()) + 160
        assert s < LIM, 'один файл больше лимита: ' + p
        if cur and sz + s > LIM: parts.append(cur); cur, sz = [], 0
        cur.append((p, a)); sz += s
    if cur: parts.append(cur)
    for i, c in enumerate(parts, 1):
        with zipfile.ZipFile(d('Для Диска', '%s, часть %d.zip' % (prefix, i)), 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for p, a in c: z.write(p, a)
    return len(parts)

def main():
    if os.path.exists(OUT): shutil.rmtree(OUT)
    al = sorted(os.path.basename(f)[:-4] for f in glob.glob(APP + '/assets/*.png')); IN, NOT = vhodit.decide(al, set(json.load(open(SEEN)))); src = json.load(open(SRC)); tex = textures()
    R = []  # строки каталога
    for n in list(IN) + sorted(tex):
        t = n in tex; key = n; sec, sub, use = pravila.rule(n, t); assert sec and use, 'нет правила: ' + n
        b = tex[n] if t else open(APP + '/assets/' + n + '.png', 'rb').read(); rel = '/'.join(x for x in ('Оригиналы', sec, sub.replace('«', '').replace('»', ''), n + '.png') if x); open(d(rel), 'wb').write(b); w, h = Image.open(d(rel)).size
        if t: so, sd = 'Blender', 'модель season-app/blender, текстура вшита в сборку'
        else: so, sd = pravila.source(n, src[n + '.png']['m'], src[n + '.png']['c'][0] if src[n + '.png']['c'] else '')
        fr, st = 1, None if t else pravila.strip(n)
        if st: fr = w // st[0]
        elif n.endswith('_8dir'): fr = 160
        elif n.startswith('r3_') and n.endswith('_strip'): fr = 19
        elif t and n.startswith('crowd_'): fr = 12
        elif t and n.startswith('fans_'): fr = 18
        elif n == 'critic': fr = 8
        R.append(dict(sec=sec, sub=sub, n=n, rel=rel, w=w, h=h, fr=fr, use=use, so=so, sd=sd, how='сборка: текстура модели' if t else IN[n], st=st, tex=t, scr=[]))
    order = {s: i for i, s in enumerate(pravila.SECTIONS)}; nat = lambda s: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', s)]
    R.sort(key=lambda r: (order[r['sec']], r['sub'], nat(r['n']))); BY = {r['n']: r for r in R}
    # --- экраны
    U = collections.defaultdict(list)
    for n in al: U[md5(open(APP + '/assets/' + n + '.png', 'rb').read())].append(n)
    ALL = {n: v for v in U.values() for n in v}
    SC = {os.path.basename(f)[6:-5]: json.load(open(f)) for f in sorted(glob.glob(RUN + '/sn/scena-*.json'), key=nat)}
    shown = {x for g, n, sh, e, no in ekrany.E for s in sh if s[0] != '@' and os.path.exists(RUN + '/' + s + '.json') for x in json.load(open(RUN + '/' + s + '.json'))}
    scr, k = [], 0
    for g, name, shots, extra, note in ekrany.E:
        L = []
        for s in shots:
            if s in ('@bg', '@farewell'):
                want = sorted(r['n'] + '.png' for r in R if (r['n'].startswith('bg_') if s == '@bg' else r['n'].startswith('room_farewell')) and r['n'] + '.png' not in shown)
                for w in want:
                    c = next((q for q in SC if w in SC[q]), None)
                    if not c: print('нет сцены для', w); continue
                    x = 'sn/scena-' + c
                    if x not in L: L.append(x)
            elif os.path.exists(RUN + '/' + s + '.png'): L.append(s)
            else: print('!! нет снимка', s)
        fl, names = [], []
        for s in L:
            k += 1; fn = '%03d %s%s.png' % (k, re.sub(r'[«»:?,.]', '', name)[:60], '' if len(L) == 1 else ' %d' % (len(fl) + 1)); im = Image.open(RUN + '/' + s + '.png').convert('RGB')
            if im.size != (390, 844): im = im.resize((390, 844), Image.LANCZOS)
            q = im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=0); q.save(d('Снимки экранов', fn), optimize=True); fl.append(fn)
            for x in json.load(open(RUN + '/' + s + '.json')):
                x = x[:-4]
                if x not in names: names.append(x)
        names += [x for x in extra if x not in names]; miss = [x for x in names if x not in BY]
        if miss: print('!! на экране, но не в библиотеке:', name, miss)
        names = [x for x in names if x in BY]
        if g in ('Двор и игры', 'Матч дня'): names = [x for x in names if BY[x]['sec'] != 'Фоны и раздевалки' and (BY[x]['sec'] != 'Лица и эмоции' or 'матча' in name) and (not x.startswith('ch_') or x == 'ch_hero_stand' or 'host' in x) and ('Шторка' in name or x not in ('ic_locker', 'ic_more', 'ic_online', 'ic_skills', 'ic_scene', 'ic_gear', 'ic_sound', 'ic_sound_off', 'ic_lyard'))]
        for x in names: BY[x]['scr'].append(name)
        scr.append((g, name, fl, names, note))
    # --- анимации
    AN = []  # (раздел, подпапка, имя, путь, кадров, мс, откуда)
    def anim(sec, sub, name, frames, ms, why, kk=None):
        kk = kk or scale(*frames[0].size); rel = '/'.join(x for x in ('Анимации', sec, sub.replace('«', '').replace('»', ''), name + '.gif') if x); save_gif(d(rel), [up(f, kk) for f in frames], ms)
        AN.append(dict(sec=sec, sub=sub, n=name, rel=rel, fr=len(frames), ms=ms if isinstance(ms, int) else ' / '.join(map(str, ms)), why=why))
    op = lambda n: Image.open(d(BY[n]['rel'])).convert('RGBA')
    for r in R:
        if r['st'] and r['fr'] > 1:
            im = op(r['n']); cw, ms, why = r['st']; anim(r['sec'], r['sub'], r['n'], [im.crop((i * cw, 0, i * cw + cw, r['h'])) for i in range(r['fr'])], ms, why); r['gif'] = AN[-1]['rel']
    for name, sec, sub, fs in pravila.groups():
        miss = [f for f, _ in fs if f not in BY]
        if miss: print('анимация пропущена', name, miss); continue
        ims = [op(f) for f, _ in fs]; W, H = max(i.width for i in ims), max(i.height for i in ims); fr = []
        for i in ims: c = Image.new('RGBA', (W, H)); c.paste(i, ((W - i.width) // 2, H - i.height)); fr.append(c)
        anim(sec, sub, name, fr, [m for _, m in fs], 'игра')
        for f, _ in fs: BY[f].setdefault('gif', AN[-1]['rel'])
    from PIL import ImageChops
    for r in R:  # трибуны: люди подпрыгивают над пустой трибуной (pravki-next.js, prCrowd)
        m = re.fullmatch(r'(ar_.*)_crowd_(cheer|boo)', r['n'])
        if m and m[1] + '_crowd_empty' in BY:
            a, e = op(r['n']), op(m[1] + '_crowd_empty')
            if m[2] == 'boo': e = Image.merge('RGBA', [c.point(lambda v, q=q: min(255, int(v * q))) for c, q in zip(e.split(), (1.02, .84, .84, 1))])
            df = ImageChops.difference(a.convert('RGB'), e.convert('RGB')).split(); mk = ImageChops.lighter(ImageChops.lighter(df[0], df[1]), df[2]).point(lambda v: 255 if v >= 3 else 0); fr = []
            for o in ((0, 0), (0, -2)) if m[2] == 'cheer' else ((0, 0), (1, 0)): f = e.copy(); f.paste(a, o, mk); fr.append(f)
            anim(r['sec'], r['sub'], r['n'], fr, 110 if m[2] == 'cheer' else 220, 'игра'); r['gif'] = AN[-1]['rel']
        elif r['n'].endswith('_8dir'):
            im = op(r['n']); G = [('бежит', range(1, 9), 100), ('замах, бросок, пас', (9, 9, 10, 11), 200), ('падает', range(12, 20), 100)]
            for t, idx, ms in G:
                fr = []
                for i in idx:
                    f = Image.new('RGBA', (96 * 4, 80 * 2))
                    for j in range(8): f.paste(im.crop((i * 96, j * 80, i * 96 + 96, j * 80 + 80)), (j % 4 * 96, j // 4 * 80))
                    fr.append(f)
                anim(r['sec'], r['sub'], r['n'] + ' ' + t, fr, ms, 'на глаз: в игре кадр зависит от скорости' if t == 'бежит' else 'на глаз', 2)
            r['gif'] = AN[-3]['rel']
        elif r['sub'] == '3 на 3' and r['n'].endswith('_strip'):
            im = op(r['n']); cw = r['w'] // r['fr']; anim(r['sec'], r['sub'], r['n'] + ' все позы', [im.crop((i * cw, 0, i * cw + cw, r['h'])) for i in range(r['fr'])], 400, 'показ поз по очереди'); r['gif'] = AN[-1]['rel']
        elif r['tex'] and r['n'].startswith('crowd_'):
            im = op(r['n']); anim(r['sec'], r['sub'], r['n'] + ' (три настроения)', [im.crop((i % 4 * 128, 0, i % 4 * 128 + 128, 180)) for i in range(4)], 125, '8 кадров в секунду'); r['gif'] = AN[-1]['rel']
        elif r['n'] == 'critic':
            im = op(r['n']); fr = [im.crop((i * 32, 0, i * 32 + 32, 40)) for i in range(8)]; fr = [f for f in fr if f.getbbox()]; r['fr'] = len(fr); anim(r['sec'], r['sub'], 'critic', fr, 125, '8 кадров в секунду'); r['gif'] = AN[-1]['rel']
    # --- листы
    S = collections.OrderedDict((s, []) for s in pravila.SECTIONS)
    for r in R: S[r['sec']].append(r)
    with ProcessPoolExecutor(4) as ex: NS = dict(zip(S, ex.map(job_sheet, [(s, [(r['sub'], r['n'], d(r['rel'])) for r in v]) for s, v in S.items()])))
    # --- каталог
    head = ['Раздел', 'Подраздел', 'Имя файла', 'Размер, точек', 'Кадров', 'Где в игре', 'Источник', 'Подробности источника', 'Как установлено, что виден игроку', 'Снят на экранах', 'Анимация']
    rowsC = [[r['sec'], r['sub'], r['n'] + '.png', '%dx%d' % (r['w'], r['h']), r['fr'], r['use'], r['so'], r['sd'], r['how'], '; '.join(r['scr']), r.get('gif', '')] for r in R]
    with open(d('Каталог.csv'), 'w', encoding='utf-8-sig', newline='') as f: c = csv.writer(f, delimiter=';'); c.writerow(head); c.writerows(rowsC)
    ver = re.search(r'VER5\s*=\s*[\'"]?(\d+)', open(APP + '/fx5-next.js', encoding='utf-8').read())[1]; co = subprocess.run(['git', '-C', APP, 'log', '-1', '--format=%h', '--', '.', ':!tools/biblioteka'], capture_output=True, text=True).stdout.strip()
    with open(d('Каталог.md'), 'w', encoding='utf-8') as f:
        f.write('# Каталог графики игры «Сезон»\n\nВерсия игры %s, %s. Рисунков: %d. Те же строки с подробностями лежат в «Каталог.csv».\n' % (ver, DATE, len(R)))
        for s, v in S.items():
            f.write('\n## %s (%d)\n\n| Имя файла | Размер | Кадров | Где в игре | Источник |\n|---|---|---|---|---|\n' % (s, len(v)))
            for r in v: f.write('| %s.png | %dx%d | %d | %s | %s |\n' % (r['n'], r['w'], r['h'], r['fr'], r['use'], r['so']))
    with open(d('Карта экранов.md'), 'w', encoding='utf-8') as f:
        f.write('# Карта экранов игры «Сезон»\n\nДля каждого экрана: снимок и рисунки, из которых он собран. Снимки лежат в папке «Снимки экранов». Списки сняты с работающей игры: какие файлы она рисовала в тот момент. Если на экране нет строки рисунка, эта деталь нарисована кодом (линии, буквы, часть кнопок).\n'); g0 = ''
        for g, n, fl, names, note in scr:
            if g != g0: f.write('\n## %s\n' % g); g0 = g
            f.write('\n### %s\n\n' % n + ' '.join('![](<Снимки экранов/%s>)' % x for x in fl) + '\n\nСнимки: %s\n' % ', '.join('«%s»' % x for x in fl) + ('\n%s.\n' % note if note else ''))
            B = collections.OrderedDict()
            for x in sorted(names, key=lambda x: (order[BY[x]['sec']], nat(x))): B.setdefault(BY[x]['sec'], []).append(x)
            f.write('\n' + (''.join('- %s: %s\n' % (s, ', '.join(v)) for s, v in B.items()) or '- Рисунков-файлов на этом экране нет, всё нарисовано кодом.\n'))
    with open(d('Не вошло (не используется в игре).txt'), 'w', encoding='utf-8') as f:
        C = collections.defaultdict(list)
        for n, w in NOT.items(): C[w].append(n)
        f.write('Не вошло в библиотеку: %d рисунков из season-app/assets. Они вшиты в сборку, но игрок их не видит.\nПроверено обходами игры и по коду, версия %s, %s.\n' % (len(NOT), ver, DATE))
        for w, v in sorted(C.items(), key=lambda x: -len(x[1])): f.write('\n%s (%d):\n' % (w, len(v)) + ''.join('  %s.png\n' % n for n in v))
    J = [[r['sec'], r['sub'], r['n'], r['w'], r['h'], r['fr'], r['use'], r['so'], r['rel'], r.get('gif', '')] for r in R]; JA = [[a['sec'], a['sub'], a['n'], a['rel'], a['fr'], a['ms'], a['why']] for a in AN]; JS = [[g, n, fl, names] for g, n, fl, names, _ in scr]
    page = open(HERE + '/katalog-shablon.html', encoding='utf-8').read().replace('/*ДАННЫЕ*/', 'var R=%s,A=%s,S=%s,V=%s;' % (*[json.dumps(x, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') for x in (J, JA, JS)], json.dumps('Версия игры %s, %s. Рисунков: %d, анимаций: %d.' % (ver, DATE, len(R), len(AN)), ensure_ascii=False)))
    open(d('Каталог.html'), 'w', encoding='utf-8').write(page)
    # --- читать
    ca = collections.Counter(a['sec'] for a in AN); shots = sum(len(x[2]) for x in scr); so = collections.Counter(r['so'] for r in R)
    T = '# Библиотека графики игры «Сезон»\n\nВся графика, которую видит игрок. Собрано %s, версия игры %s (сборка из коммита %s).\n\n## С чего начать\n\nОткрой «Каталог.html»: это страница со всеми рисунками, поиском и анимациями. Интернет не нужен. Папки рядом с ней не перекладывай, иначе картинки пропадут.\n\n## Что в папках\n\n- «Оригиналы»: рисунки из игры без изменений, по разделам.\n- «Анимации»: движения в виде GIF. Точки увеличены в целое число раз, прозрачный фон заменён серо-синим.\n- «Листы»: обзорные листы с подписями, раздел виден одним взглядом.\n- «Снимки экранов» и «Карта экранов.md»: экраны игры и рисунки, из которых каждый собран.\n- «Каталог.csv» (для таблиц) и «Каталог.md»: строка на рисунок: размер, кадры, где в игре, источник.\n- «Не вошло (не используется в игре).txt»: рисунки, которые лежат в игре про запас, и почему их не видно.\n- «Для Диска»: то же самое файлами меньше 950 КБ для выкладки на Google Диск. Если распаковать все архивы в одну папку, библиотека соберётся заново, и «Каталог.html» откроется с картинками.\n\n' % (DATE, ver, co)
    T += '## Сколько рисунков\n\n| Раздел | Рисунков | Анимаций | Листов |\n|---|---|---|---|\n' + ''.join('| %s | %d | %d | %d |\n' % (s, len(v), ca[s], NS[s]) for s, v in S.items()) + '| Всего | %d | %d | %d |\n\nСнимков экранов: %d, экранов в карте: %d. Не вошло: %d рисунков.\n\n' % (len(R), len(AN), sum(NS.values()), shots, len(scr), len(NOT))
    T += '## Источники\n\n' + ''.join('- %s: %d\n' % x for x in so.most_common()) + '\n## Важно знать\n\n- Рисунки людей на льду и трибуны игра перекрашивает на ходу в цвета клубов. Здесь лежат исходные цвета.\n- Часть картинки игра рисует кодом, без файлов: буквы, шкалы, линию прицела, часть заставки гола и пролога. В «Оригиналах» этого нет, видно на снимках экранов.\n- В разделе «Вид от первого лица» лежат текстуры, которыми обтянуты модели. Как они выглядят в игре, видно на снимках экранов.\n- Открытые рты в сценах сюжета игра сейчас не показывает, поэтому говорящих лиц в анимациях мало.\n'
    open(d('ЧИТАТЬ.md'), 'w', encoding='utf-8').write(T)
    # --- для Диска
    for f in sorted(os.listdir(OUT + '/Листы')): shutil.copy(d('Листы', f), d('Для Диска', f))
    for s in S:
        zips('Оригиналы, ' + s, [(d(r['rel']), r['rel']) for r in S[s]])
        a = [(d(x['rel']), x['rel']) for x in AN if x['sec'] == s]
        if a: zips('Анимации, ' + s, a)
    ss = [(d('Снимки экранов', f), 'Снимки экранов/' + f) for _, _, fl, _, _ in scr for f in fl]; zips('Снимки экранов', ss)
    for f in ('Каталог.md', 'Каталог.csv', 'Карта экранов.md', 'ЧИТАТЬ.md', 'Не вошло (не используется в игре).txt'): shutil.copy(d(f), d('Для Диска', f))
    zips('Каталог со страницей', [(d('Каталог.html'), 'Каталог.html')])
    TY = {'.png': 'image/png', '.zip': 'application/zip', '.md': 'text/markdown', '.csv': 'text/csv', '.txt': 'text/plain'}
    fs = sorted(os.listdir(OUT + '/Для Диска'))
    with open(d('Для Диска', 'Список для Диска.tsv'), 'w', encoding='utf-8') as f:
        f.write('имя файла\tразмер\tsha256\tтип\n')
        for x in fs: b = open(d('Для Диска', x), 'rb').read(); f.write('%s\t%d\t%s\t%s\n' % (x, len(b), hashlib.sha256(b).hexdigest(), TY[os.path.splitext(x)[1]]))
    print('рисунков', len(R), 'не вошло', len(NOT), 'анимаций', len(AN), 'листов', sum(NS.values()), 'снимков', shots, 'экранов', len(scr), 'для Диска', len(fs) + 1); print(dict(so)); print({s: len(v) for s, v in S.items()})
if __name__ == '__main__': main()
