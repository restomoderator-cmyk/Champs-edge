"""Архивы озвучки для Google Диска: части меньше 1 МБ (коннектор больше не берёт).
Запуск: python3 season-app/tools/audio/drive_pack.py <папка для архивов>. Печатает имя, размер и sha256 каждой части."""
import os, sys, json, time, zipfile, hashlib

A = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
stamp = time.strftime('%d.%m.%Y %H-%M')


def pack(files, title):
    parts, cur, size = [], [], 0
    for rel, full in files:
        s = os.path.getsize(full)
        if cur and size + s > 900000:
            parts.append(cur); cur = []; size = 0
        cur.append((rel, full)); size += s + 200
    if cur:
        parts.append(cur)
    res = []
    for n, p in enumerate(parts, 1):
        name = '%s, часть %d из %d (%s).zip' % (title, n, len(parts), stamp)
        z = zipfile.ZipFile(os.path.join(OUT, name), 'w', zipfile.ZIP_DEFLATED)
        for rel, full in p:
            z.write(full, rel)
        z.close(); res.append(name)
    return res


def tree(d):
    return [(d + '/' + f, os.path.join(A, d, f)) for f in sorted(os.listdir(os.path.join(A, d)))]


fin = [(r, os.path.join(A, r)) for r in ['audio-draft/manifest.json', 'audio-draft/poslushat.html', 'audio-draft/README.md', 'docs/ozvuchka-vstrojka.md', 'docs/voprosy-utro-17dec-ozvuchka.md']]
fin += [x for x in tree('tools/audio') if x[0].endswith(('.py', '.json'))]
fin += tree('audio-draft/etalon') + tree('audio-draft/voice/ru/ded') + tree('audio-draft/voice/ru/maloy')
raw = tree('audio-draft/raw/ded') + tree('audio-draft/raw/maloy')
which = sys.argv[2] if len(sys.argv) > 2 else 'all'
names = (pack(fin, 'Озвучка игры RU') if which in ('all', 'fin') else []) + (pack(raw, 'Озвучка игры RU, все попытки записи') if which in ('all', 'raw') else [])
L = []
for n in names:
    p = os.path.join(OUT, n)
    L.append({'name': n, 'size': os.path.getsize(p), 'sha': hashlib.sha256(open(p, 'rb').read()).hexdigest()})
    print(L[-1]['size'], L[-1]['sha'], n)
json.dump(L, open(os.path.join(OUT, '_list.json'), 'w'), ensure_ascii=False, indent=1)
