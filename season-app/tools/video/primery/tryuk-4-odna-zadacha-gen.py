"""Пишет два описания трюка 4 «Одна задача на игру»: tryuk-4-odna-zadacha-ru.json и -en.json (общее держится в одном месте).
    python3 tryuk-4-odna-zadacha-gen.py
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
VERSION = ("v2, 17.12.2026 (Fable). Начало без страха (замечание владельца): Малой растерян, а не испуган; нет пота, дрожи, "
           "восклицательных знаков и рук на голове; хоккейные мысли встают по одному и копятся (хочу всё сразу). После слов "
           "«Сыграть хорошо» кадры как в v1 (убрана только капля пота на «Это мечта»). Текст v2 (ответ сразу после вопроса). "
           "Голос выбран владельцем на слух: RU попытка 2 "
           "(seed 49), EN попытка 1 (seed 52); записи берутся готовыми (\"file\"), не перезаписываются, не ускоряются "
           "(tempo 1.0), паузы дальше не режутся. Метки слов (\"words\"): распознавание сырой записи, сдвинутое теми же "
           "вырезами пауз, что в выбранном файле (сверено по корреляции 1.000). Сцены: sceny_zadacha.py. "
           "Обложка: заголовки выбраны владельцем (КАША / В ГОЛОВЕ?, CAN'T / LOCK IN?), по образцу obrazec-tryuk.jpg.")
LANGS = {
 "ru": {"one_take": True, "tempo": 1.0, "file": "../../../audio-draft/tryuk-4/v2/ded-ru-2.mp3",
        "words": "tryuk-4-odna-zadacha-slova-ru.json",
        "phrases": [
         {"id": "p1", "say": "Не можешь настроиться на игру?"},
         {"id": "p2", "say": "Поставь себе одну маленькую задачу!"},
         {"id": "p3", "say": "«Сыграть хорошо» это не задача."},
         {"id": "p4", "say": "«Забить пять» тоже. / Это мечта."},
         {"id": "p5", "say": "Задача такая: / отдал пас, сразу открылся."},
         {"id": "p6", "say": "Проверка простая: / её можно выполнить / даже при счёте ноль три? / Да? / Значит, она твоя."},
         {"id": "p7", "say": "Одна задача, / и голова в игре с первой смены."},
         {"id": "p8", "say": "Сохрани к игре.", "final": True}]},
 "en": {"one_take": True, "tempo": 1.0, "file": "../../../audio-draft/tryuk-4/v2/ded-en-1.mp3",
        "words": "tryuk-4-odna-zadacha-slova-en.json",
        "phrases": [
         {"id": "p1", "say": "Can't lock in before a game?"},
         {"id": "p2", "say": "Give yourself one small job!"},
         {"id": "p3", "say": "\"Play well\" isn't a job."},
         {"id": "p4", "say": "\"Score five\" isn't either. / That's a wish."},
         {"id": "p5", "say": "A job is: / after every pass, I get open."},
         {"id": "p6", "say": "Quick test: / can you do it even when / you're down three-nothing? / Yes? / Then it's yours."},
         {"id": "p7", "say": "One job, / and you're in the game from shift one."},
         {"id": "p8", "say": "Save this for your next game.", "final": True}]},
}
TEXT = {
 "ru": {"head": {"num": "1", "lines": ["ЗАДАЧА", "НА ИГРУ"]},
        "d1": "СЫГРАТЬ / ХОРОШО", "d2": "ЗАБИТЬ / ПЯТЬ", "wish": "ЭТО *МЕЧТА*",
        "pl_pass": "ОТДАЛ *ПАС*", "pl_open": "СРАЗУ *ОТКРЫЛСЯ*", "pl_test": "*ПРОВЕРКА*",
        "task": "ОТДАЛ ПАС, / СРАЗУ ОТКРЫЛСЯ", "pl_yours": "ОНА *ТВОЯ*", "pl_game": "ГОЛОВА / В ИГРЕ",
        "s1": "ОДНА МАЛЕНЬКАЯ / ЗАДАЧА НА ИГРУ", "s2": "ОТДАЛ ПАС, / СРАЗУ ОТКРЫЛСЯ", "s3": "МОЖНО ВЫПОЛНИТЬ / ДАЖЕ ПРИ 0:3",
        "save": "СОХРАНИ К ИГРЕ", "o1": "СЕЗОН", "o2": "СКОРО"},
 "en": {"head": {"num": "1", "lines": ["JOB", "PER GAME"]},
        "d1": "PLAY / WELL", "d2": "SCORE / FIVE", "wish": "THAT'S A *WISH*",
        "pl_pass": "AFTER EVERY *PASS*", "pl_open": "I GET *OPEN*", "pl_test": "QUICK *TEST*",
        "task": "AFTER EVERY PASS, / I GET OPEN", "pl_yours": "IT'S *YOURS*", "pl_game": "IN THE / GAME",
        "s1": "ONE SMALL JOB / PER GAME", "s2": "AFTER EVERY PASS, / GET OPEN", "s3": "DOABLE EVEN / WHEN DOWN 3-0",
        "save": "SAVE THIS / FOR YOUR NEXT GAME", "o1": "SEASON'S", "o2": "COMING"},
}
MARKS = {
 "ans": "p2-0.06", "one": "p2.w3-0.04", "small": "p2.w4",
 "dream1": "p3-0.06", "no1": {"ru": "p3.w4", "en": "p3.w3"},
 "dream2": "p4-0.06", "no2": "p4.w3", "wish": {"ru": "p4.w4-0.04", "en": "p4.w5-0.04"},
 "job": "p5-0.06", "pass": {"ru": "p5.w3-0.05", "en": "p5.w4-0.05"}, "open": {"ru": "p5.w5-0.03", "en": "p5.w7-0.03"},
 "test": "p6-0.06", "score": "p6.w3-0.06", "at3": {"ru": "p6.w7-0.05", "en": "p6.w8-0.05"},
 "zero3": {"ru": "p6.w9", "en": "p6.w11"}, "yes": {"ru": "p6.w11-0.04", "en": "p6.w12-0.04"},
 "yours": {"ru": "p6.w12-0.05", "en": "p6.w13-0.05"},
 "game": "p7-0.06", "head": "p7.w4", "card": "p7.end+0.1",
}
SFX = {l: [
 {"type": "crowd", "t0": 0, "t1": "p2", "vol": 0.08},
 {"type": "pop", "at": "p2.w3", "vol": 0.22},
 {"type": "slap", "at": MARKS["no1"][l], "vol": 0.2},
 {"type": "slap", "at": "p4.w3", "vol": 0.2},
 {"type": "pop", "at": MARKS["wish"][l], "vol": 0.22},
 {"type": "swish", "at": MARKS["pass"][l], "vol": 0.2},
 {"type": "thud", "at": MARKS["zero3"][l], "vol": 0.3},
 {"type": "crowd", "t0": MARKS["zero3"][l], "t1": MARKS["yours"][l], "vol": 0.1},
 {"type": "pop", "at": MARKS["yes"][l], "vol": 0.22},
 {"type": "crowd", "t0": "p7.w4", "t1": "p7.end", "vol": 0.1},
] for l in ("ru", "en")}
_COV = {"pose": "sit", "face": "wow", "blush": False, "sweat": False, "sparkles": False, "face_top": 990, "thoughts": True, "strict": True}
COVER = {
 "ru": dict(_COV, l1="КАША", l2="В ГОЛОВЕ?"),
 "en": dict(_COV, l1="CAN'T", l2="LOCK IN?"),
}
for l in ("ru", "en"):
    spec = {"name": "Трюк 4 Одна задача", "ver": "v2", "version": VERSION, "director": "sceny_zadacha",
            "langs": {l: LANGS[l]}, "text": {l: TEXT[l]}, "marks": MARKS, "sfx": SFX[l], "cover": {l: COVER[l]},
            "outro": {"card_min": 2.0, "after_voice": 0.3, "hold": 0.9}}
    p = os.path.join(HERE, "tryuk-4-odna-zadacha-%s.json" % l)
    json.dump(spec, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(p)
