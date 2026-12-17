# собирает tools/perevod/en-extra.json из пачек перевода (номер строки -> английский) и ручных добавок
import json, glob, os, sys
out = {}
for b in sorted(glob.glob('batch?.json')):
    L = json.load(open(b)); name = b[5]
    for f in sorted(glob.glob('tr%s*.json' % name)):
        for i, en in json.load(open(f)).items(): out[L[int(i)]] = en
for f in sorted(glob.glob('manual*.json')): out.update(json.load(open(f)))
import re
# подарки: игра показывает «кто: «слова»» и действие вещи отдельными кусками, поэтому слова без кавычек идут отдельной строкой
for k, v in list(out.items()):
    m = re.match(r'^«(.+)» ([^«»]+)$', k); n = re.match(r'^"(.+)" ([^"]+)$', v)
    if m and n: out.setdefault(m.group(1), n.group(1))
dst = '/home/user/Champs-edge/season-app/tools/perevod/en-extra.json'
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
print('en-extra:', len(out))
