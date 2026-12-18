"""Пишет два описания трюка 5 «Критик»: tryuk-5-kritik-ru.json и -en.json (общее держится в одном месте).
    python3 tryuk-5-kritik-gen.py
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
VERSION = ("v1, 18.12.2026. Финальный текст владельца (критика на трибуну). Голос выбран владельцем на слух: RU попытка 2 "
           "записи на финальный текст (seed 105, как записано, паузы не тронуты); EN перезапись с \"He got this\" (seed 113), "
           "паузы после фраз укорочены в тишине, скорость не менялась. Записи берутся готовыми (\"file\"), tempo 1.0. "
           "Метки слов: распознавание тех же записей. Сцены: sceny_kritik.py. Малой в шлеме из пакета художницы от 18.12.")
LANGS = {
 "ru": {"one_take": True, "tempo": 1.0, "file": "../../../audio-draft/tryuk-5/v3/ded-ru-2.mp3",
        "words": "tryuk-5-kritik-slova-ru.json",
        "phrases": [
         {"id": "p1", "say": "На тренировке получается, / а в игре нет?"},
         {"id": "p2", "say": "В твоём шлеме двое: / критик и игрок."},
         {"id": "p3", "say": "Раздели их!"},
         {"id": "p4", "say": "Критик говорит: / «Не ошибись! / Тренер смотрит!»"},
         {"id": "p5", "say": "Игрок делает: / он всё умеет."},
         {"id": "p6", "say": "Критик лезет в игру, / и ты опаздываешь."},
         {"id": "p7", "say": "Отправь его на трибуну: / пусть смотрит и записывает."},
         {"id": "p8", "say": "Разберёте на тренировке."},
         {"id": "p9", "say": "А игроку доверь играть / и ищи свободный лёд."},
         {"id": "p10", "say": "Сохрани к игре.", "final": True}]},
 "en": {"one_take": True, "tempo": 1.0, "file": "../../../audio-draft/tryuk-5/v4/ded-en-1-pauzy-silnee.mp3",
        "words": "tryuk-5-kritik-slova-en.json",
        "phrases": [
         {"id": "p1", "say": "Great in practice, / but not in games?"},
         {"id": "p2", "say": "There are two of you / in that helmet: / the critic and the player."},
         {"id": "p3", "say": "Split 'em up!"},
         {"id": "p4", "say": "The critic talks: / \"Don't mess up! / Coach is watching!\""},
         {"id": "p5", "say": "The player plays. / He got this."},
         {"id": "p6", "say": "When the critic jumps in, / you're a step late."},
         {"id": "p7", "say": "Send him up to the stands / to watch and take notes."},
         {"id": "p8", "say": "You'll go over them / at practice."},
         {"id": "p9", "say": "Trust the player, / and find the open ice."},
         {"id": "p10", "say": "Save this for your next game.", "final": True}]},
}
TEXT = {
 "ru": {"head": {"num": "2", "lines": ["В ОДНОМ", "ШЛЕМЕ"]}, "bla": "БЛА-БЛА",
        "pl_two": "*КРИТИК* И ИГРОК", "pl_split": "*РАЗДЕЛИ* ИХ", "pl_crit": "КРИТИК *ГОВОРИТ*",
        "q1": "НЕ ОШИБИСЬ!", "q2": "ТРЕНЕР / СМОТРИТ!", "pl_play": "ИГРОК *ДЕЛАЕТ*", "pl_can": "ОН ВСЁ *УМЕЕТ*",
        "pl_late": "*ОПОЗДАЛ*", "pl_send": "КРИТИКА / *НА ТРИБУНУ*", "pl_later": "РАЗБОР / *НА ТРЕНИРОВКЕ*",
        "pl_trust": "ДОВЕРЬ *ИГРОКУ*", "pl_find": "ИЩИ / *СВОБОДНЫЙ ЛЁД*",
        "s1": "КРИТИК ГОВОРИТ, / ИГРОК ДЕЛАЕТ", "s2": "КРИТИКА НА ТРИБУНУ: / ПУСТЬ ЗАПИСЫВАЕТ",
        "s3": "ДОВЕРЬ ИГРОКУ: / ИЩИ СВОБОДНЫЙ ЛЁД",
        "save": "СОХРАНИ К ИГРЕ", "o1": "СЕЗОН", "o2": "СКОРО"},
 "en": {"head": {"num": "2", "lines": ["IN ONE", "HELMET"]}, "bla": "BLA-BLA",
        "pl_two": "*CRITIC* AND PLAYER", "pl_split": "*SPLIT* 'EM UP", "pl_crit": "THE CRITIC *TALKS*",
        "q1": "DON'T / MESS UP!", "q2": "COACH IS / WATCHING!", "pl_play": "THE PLAYER *PLAYS*", "pl_can": "HE *GOT THIS*",
        "pl_late": "A STEP *LATE*", "pl_send": "CRITIC / *TO THE STANDS*", "pl_later": "NOTES / *AT PRACTICE*",
        "pl_trust": "TRUST *THE PLAYER*", "pl_find": "FIND / *THE OPEN ICE*",
        "s1": "THE CRITIC TALKS, / THE PLAYER PLAYS", "s2": "CRITIC TO THE STANDS, / TAKING NOTES",
        "s3": "TRUST THE PLAYER: / FIND THE OPEN ICE",
        "save": "SAVE THIS / FOR YOUR NEXT GAME", "o1": "SEASON'S", "o2": "COMING"},
}
MARKS = {
 "two": {"ru": "p2.w4-0.05", "en": "p2.w3-0.05"},
 "name2": {"ru": "p2.w5-0.04", "en": "p2.w10-0.04"}, "name3": {"ru": "p2.w7", "en": "p2.w13"},
 "split": "p3-0.06", "crit": "p4-0.06",
 "quote": {"ru": "p4.w3-0.04", "en": "p4.w4-0.04"}, "quote2": {"ru": "p4.w5-0.04", "en": "p4.w7-0.04"},
 "play": "p5-0.06", "can": {"ru": "p5.w3-0.04", "en": "p5.w4-0.04"},
 "late": "p6-0.06", "late2": {"ru": "p6.w5-0.02", "en": "p6.w6-0.02"},
 "send": "p7-0.06", "note": {"ru": "p7.w8-0.05", "en": "p7.w10-0.05"},
 "later": "p8-0.06", "trust": "p9-0.06", "find": {"ru": "p9.w6-0.05", "en": "p9.w5-0.05"},
 "card": "p9.end+0.1",
}
SFX = {l: [
 {"type": "crowd", "t0": 0, "t1": "p2", "vol": 0.08},
 {"type": "slap", "at": MARKS["two"][l], "vol": 0.2},
 {"type": "thud", "at": "p3", "vol": 0.26},
 {"type": "pop", "at": MARKS["quote"][l], "vol": 0.2},
 {"type": "pop", "at": MARKS["quote2"][l], "vol": 0.2},
 {"type": "swish", "at": "p5", "vol": 0.2},
 {"type": "thud", "at": MARKS["late2"][l], "vol": 0.26},
 {"type": "swish", "at": "p7+0.25", "vol": 0.22},
 {"type": "pop", "at": "p7+0.95", "vol": 0.2},
 {"type": "swish", "at": MARKS["find"][l], "vol": 0.2},
 {"type": "crowd", "t0": MARKS["find"][l], "t1": "p9.end", "vol": 0.1},
] for l in ("ru", "en")}
_COV = {"helmet": "34_strah", "sweat": False, "sparkles": False, "blush": False, "strict": True, "face_top": 930}
COVER = {
 "ru": dict(_COV, l1="ЗАСТЫЛ В ИГРЕ?", l2="КРИТИКА / НА ТРИБУНУ", bla="БЛА-БЛА"),
 "en": dict(_COV, l1="FREEZE UP?", l2="SEND THE CRITIC / TO THE STANDS", bla="BLA-BLA"),
}
for l in ("ru", "en"):
    spec = {"name": "Трюк 5 Критик", "ver": "v1", "version": VERSION, "director": "sceny_kritik",
            "langs": {l: LANGS[l]}, "text": {l: TEXT[l]}, "marks": MARKS, "sfx": SFX[l], "cover": {l: COVER[l]},
            "outro": {"card_min": 2.0, "after_voice": 0.3, "hold": 0.9}}
    p = os.path.join(HERE, "tryuk-5-kritik-%s.json" % l)
    json.dump(spec, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(p)

# v2 (18.12.2026, решение владельца): только RU, прежний Малой из трюков 1-4 вместо новых лиц в шлеме.
spec = {"name": "Трюк 5 Критик", "ver": "v2", "maloy": "old",
        "version": VERSION + " v2: прежние изображения Малого (спрайт анфас с прежними лицами, позы в профиль с клюшкой).",
        "director": "sceny_kritik", "langs": {"ru": LANGS["ru"]}, "text": {"ru": TEXT["ru"]}, "marks": MARKS, "sfx": SFX["ru"],
        "cover": {"ru": {"pose": "sit", "face": "wow", "blush": False, "sweat": False, "sparkles": False, "strict": True,
                         "face_top": 1020, "l1": "ЗАСТЫЛ В ИГРЕ?", "l2": "КРИТИКА / НА ТРИБУНУ", "bla": "БЛА-БЛА",
                         "bla_at": [300, 960], "suffix": "v2"}},
        "outro": {"card_min": 2.0, "after_voice": 0.3, "hold": 0.9}}
p = os.path.join(HERE, "tryuk-5-kritik-ru-v2.json")
json.dump(spec, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(p)

# v3 (18.12.2026, решение владельца): только RU, режиссура и анимация v1 без изменений, заменены только лица Малого
# на прежние (анфас, из трюков 1-4). Обложка v1 с прежним лицом.
spec = {"name": "Трюк 5 Критик", "ver": "v3", "maloy": "old_face",
        "version": VERSION + " v3: режиссура v1, лица Малого прежние (анфас, без шлема).",
        "director": "sceny_kritik", "langs": {"ru": LANGS["ru"]}, "text": {"ru": TEXT["ru"]}, "marks": MARKS, "sfx": SFX["ru"],
        "cover": {"ru": {"pose": "sit", "face": "wow", "blush": False, "sweat": False, "sparkles": False, "strict": True,
                         "face_top": 1000, "l1": "ЗАСТЫЛ В ИГРЕ?", "l2": "КРИТИКА / НА ТРИБУНУ", "bla": "БЛА-БЛА",
                         "bla_at": [300, 974], "suffix": "v3"}},
        "outro": {"card_min": 2.0, "after_voice": 0.3, "hold": 0.9}}
p = os.path.join(HERE, "tryuk-5-kritik-ru-v3.json")
json.dump(spec, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(p)

# v4 (18.12.2026, решение владельца): RU и EN строго по v1 (режиссура, ракурсы Малого три четверти и профиль в шлеме,
# тайминги, текст, звук). Меняются только рисунки лиц: головы Малого в шлеме перерисованы в нашем стиле
# (art/maloy-shlem-nash-stil-18dec, те же имена и холст 64x64), лица Деда из art/ded-litsa-hires-18dec.
# Жест Деда с пальцем убран (правило владельца: руки и пальцы не рисовать), вместо него строгое «нет».
for l in ("ru", "en"):
    spec = {"name": "Трюк 5 Критик", "ver": "v4", "maloy": "nash_stil", "ded": "hires",
            "version": VERSION + " v4: режиссура v1, головы Малого в шлеме в нашем стиле, лица Деда высокого разрешения, Дед без пальца.",
            "director": "sceny_kritik", "langs": {l: LANGS[l]}, "text": {l: TEXT[l]}, "marks": MARKS, "sfx": SFX[l],
            "outro": {"card_min": 2.0, "after_voice": 0.3, "hold": 0.9}}
    p = os.path.join(HERE, "tryuk-5-kritik-%s-v4.json" % l)
    json.dump(spec, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(p)


# v5 (18.12.2026, решение владельца): RU и EN по v1, оба героя в старом игровом разрешении. Малой: головы в шлеме
# 32x32, увеличенные вдвое (art/maloy-shlem-staroe-razreshenie-18dec), оттенок эмоций как у художницы в v1.
# Дед: лица 40x33 версии 3 на прежнем теле, без пальца, рот двигается под голос (фазы rot1, rot2).
for l in ("ru", "en"):
    spec = {"name": "Трюк 5 Критик", "ver": "v5", "maloy": "staroe", "ded": "v3_rot",
            "version": VERSION + " v5: режиссура v1, Малой и Дед в старом игровом разрешении, Дед говорит ртом, без пальца.",
            "director": "sceny_kritik", "langs": {l: LANGS[l]}, "text": {l: TEXT[l]}, "marks": MARKS, "sfx": SFX[l],
            "outro": {"card_min": 2.0, "after_voice": 0.3, "hold": 0.9}}
    p = os.path.join(HERE, "tryuk-5-kritik-%s-v5.json" % l)
    json.dump(spec, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(p)


# v6 (18.12.2026, замечание владельца «Малой на себя не похож»): всё как в v5, головы Малого в шлеме перерисованы
# по игровому лицу (art/maloy-shlem-staroe-razreshenie-v2-18dec): широкое лицо, глаза полосками с бликом, светлые брови.
for l in ("ru", "en"):
    spec = {"name": "Трюк 5 Критик", "ver": "v6", "maloy": "staroe2", "ded": "v3_rot",
            "version": VERSION + " v6: как v5, лицо Малого в шлеме перерисовано по игровому лицу.",
            "director": "sceny_kritik", "langs": {l: LANGS[l]}, "text": {l: TEXT[l]}, "marks": MARKS, "sfx": SFX[l],
            "outro": {"card_min": 2.0, "after_voice": 0.3, "hold": 0.9}}
    p = os.path.join(HERE, "tryuk-5-kritik-%s-v6.json" % l)
    json.dump(spec, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(p)


# v7 (18.12.2026, проба владельца «что получится у PixelLab»): режиссура, голос, звук и надписи v1. Все рисунки героев
# сделаны в PixelLab (art/pixellab-tryuk5-18dec): Малой в шлеме 3/4 и профиль, Дед по пояс с руками, жест с пальцем
# вернулся. Три движения Малого тоже из PixelLab: поворот в профиль, кивок, «сник» со слезой.
for l in ("ru", "en"):
    spec = {"name": "Трюк 5 Критик", "ver": "v7", "maloy": "pixellab", "ded": "pixellab",
            "version": VERSION + " v7: режиссура v1, все рисунки и три анимации героев из PixelLab.",
            "director": "sceny_kritik", "langs": {l: LANGS[l]}, "text": {l: TEXT[l]}, "marks": MARKS, "sfx": SFX[l],
            "outro": {"card_min": 2.0, "after_voice": 0.3, "hold": 0.9}}
    p = os.path.join(HERE, "tryuk-5-kritik-%s-v7.json" % l)
    json.dump(spec, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(p)
