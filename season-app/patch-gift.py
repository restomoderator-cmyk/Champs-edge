# Подарок первому составу (17 декабря): код из письма, плашка «ПЕРВЫЙ СОСТАВ», золотая шайба, письмо Деда. Модуль gift-next.js.
# Запускается из build_next.py после patch-dvor.py и до patch-en.py. На игру не влияет: меняется только то, что рисуется.
# Отпечатки кодов: gift-hashes.txt (настоящие, кладёт владелец) и тестовый (код FIRSTLINE-TEST-2026, только для проверок).
# Сборка для выпуска без тестового кода: SEASON_GIFT_TEST=0 python3 build_next.py
import os as _os, re as _re
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__))
GIFT_TEST_HASH = '09b83b2c0b4be5a0af0ceff7a471ebe3aec5139f2f2d978786152030c19658d5'   # отпечаток тестового кода FIRSTLINE-TEST-2026
_h = []
for _l in open(_d + '/gift-hashes.txt', encoding='utf-8'):
    _l = _l.strip().lower()
    if not _l or _l.startswith('#'): continue
    assert _re.match(r'^[0-9a-f]{64}$', _l), 'gift-hashes.txt: строка не похожа на отпечаток (нужны 64 знака от tools/gift_hash.py): ' + _l[:20]
    _h.append(_l)
if _os.environ.get('SEASON_GIFT_TEST', '1') != '0': _h.append(GIFT_TEST_HASH)
elif not _h: print('patch-gift: ВНИМАНИЕ, в gift-hashes.txt нет ни одного отпечатка: подарок в этой сборке не открыть')
_g = open(_d + '/gift-next.js', encoding='utf-8').read(); assert chr(8212) not in _g; assert _g.count('/*GIFT-HASHES*/') == 1
_g = _g.replace('/*GIFT-HASHES*/', ', '.join("'" + q + "'" for q in _h))
fin("  function runMatch(id) {", _g + "  function runMatch(id) {")
fin("    if (p3Act(a) || ", "    if (p3Act(a) || giftAct(a, el) || ")
# шайба матча: золотая рисуется кодом на месте обычной
fin("  function puckAt(x, y) { var pi = img('puck.png'); if (pi) cx.drawImage(", "  function puckAt(x, y) { var pi = img('puck.png'); if (giftGoldIce()) giftPuck(x, y); else if (pi) cx.drawImage(")
# настройки: ввод кода и подарок
fin("tg('music', S.music !== false, 'МУЗЫКА: ВКЛЮЧЕНА', 'МУЗЫКА: ВЫКЛЮЧЕНА') +", "tg('music', S.music !== false, 'МУЗЫКА: ВКЛЮЧЕНА', 'МУЗЫКА: ВЫКЛЮЧЕНА') + giftSetBtn() +")
# «Начать заново» подарок не забирает
fin("S = blank(); save(); log(0, 'restart'); return home(); }", "var gfK = S.gift; S = blank(); if (gfK) S.gift = gfK; save(); log(0, 'restart'); return home(); }")
# плашка рядом с именем: шапка главного экрана, итог матча, таблица бомбардиров, итог и таблицы «Матча дня»
fin("<span class=\"hnick\">' + cut[0] + '</span><span class=\"hrole\">' + (S.role === 'D'", "<span class=\"hnick\">' + cut[0] + giftBadge() + '</span><span class=\"hrole\">' + (S.role === 'D'")
fin("(se ? ' · СЕРИЯ ' + se.w + ':' + se.l : '') + '</span>' +\n      (m.record ? '<div class=\"final\">'", "(se ? ' · СЕРИЯ ' + se.w + ':' + se.l : '') + '</span>' + giftResLine() +\n      (m.record ? '<div class=\"final\">'")
fin("function row(a, b, me) { return '<span style=\"color:' + (me ? '#fee761' : '#fff') + '\">' + esc(a) + '</span><b style=\"color:' + (me ? '#fee761' : '#c0cbdc') + '\">' + b + '</b>'; }\n    screen('ТАБЛИЦА',",
    "function row(a, b, me, gf) { return '<span style=\"color:' + (me ? '#fee761' : '#fff') + '\">' + esc(a) + (gf ? giftBadge() : '') + '</span><b style=\"color:' + (me ? '#fee761' : '#c0cbdc') + '\">' + b + '</b>'; }\n    screen('ТАБЛИЦА',")
fin("return row((i + 1) + '. ' + q[0], q[1], q[0].indexOf('№ ' + (S.num || '9')) > 0 && q[0].indexOf('«') < 0); }", "var gfMe = q[0].indexOf('№ ' + (S.num || '9')) > 0 && q[0].indexOf('«') < 0; return row((i + 1) + '. ' + q[0], q[1], gfMe, gfMe); }")
fin("'\"><span>' + (i + 1) + '. ' + esc(q.n) + '</span><b>' + (+q.total || 0) + '</b></p>'", "'\"><span>' + (i + 1) + '. ' + esc(q.n) + (q.me ? giftBadge() : '') + '</span><b>' + (+q.total || 0) + '</b></p>'")
fin("esc(q.n) + (q.me ? ' (ты)' : '') + '</span><b>' + q.you + ' : ' + q.riv", "esc(q.n) + (q.me ? ' (ты)' + giftBadge() : '') + '</span><b>' + q.you + ' : ' + q.riv")
fin("dnL('МАТЧ ДНЯ · ', 'DAILY GAME · ') + dnDate(d.k).toUpperCase() + '</span>' + vs +", "dnL('МАТЧ ДНЯ · ', 'DAILY GAME · ') + dnDate(d.k).toUpperCase() + '</span>' + giftResLine() + vs +")
# шкафчик: письмо Деда можно перечитать
fin(" + filmBtn() + bookBtn()", " + giftLockBtn() + filmBtn() + bookBtn()")
fin("</style>", r"""
/* ===== подарок первому составу ===== */
.gfb { display: inline-block; font: 400 7px/1 "Press Start 2P", monospace; font-style: normal; letter-spacing: 0; color: #181425; background: #fee761; box-shadow: inset 0 -2px 0 #feae34; padding: 3px 4px 4px; white-space: nowrap; vertical-align: middle; text-transform: none; }
.hnick .gfb { margin-left: 2px; }
.gfres { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font: 400 9px/1.3 "Press Start 2P", monospace; color: #fff; }
.gfinp { width: 100%; font: 16px/1.2 monospace; letter-spacing: 2px; text-transform: uppercase; text-align: center; min-height: 52px; }
.gfmsg { color: #fee761; }
.gfpk { display: flex; align-items: center; gap: 12px; }
.gfpk img { flex: none; image-rendering: pixelated; image-rendering: crisp-edges; background: #e8f0f8; box-shadow: inset 0 0 0 3px #5a6988; padding: 6px; box-sizing: content-box; }
.gfpk p { margin: 0; }
.gflet { background: #ead4aa; color: #181425; padding: 14px 14px 10px; box-shadow: inset 0 0 0 3px #b86f50, 0 4px 0 #181425; display: flex; flex-direction: column; gap: 9px; }
.gflet p { margin: 0; font-size: 24px; line-height: 1.08; color: #181425; }
.gflet .gflet__hi { font: 400 11px/1.3 "Press Start 2P", monospace; }
.gflet .gflet__sign { display: flex; align-items: flex-end; justify-content: flex-end; gap: 8px; }
.gflet__sign b { font: 400 11px/1.3 "Press Start 2P", monospace; padding-bottom: 4px; }
.gflet__sign img { height: 64px; width: auto; image-rendering: pixelated; image-rendering: crisp-edges; }
@media (max-height: 660px) { .gflet { padding: 10px 12px 8px; gap: 7px; } .gflet p { font-size: 22px; } .gflet__sign img { height: 48px; } }
</style>""")
assert chr(8212) not in s
open(p,'w',encoding='utf-8').write(s)
