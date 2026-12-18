"""Трюк 5 «Критик», финальный текст владельца. Одна запись на абзац, без склеек, без подрезки пауз, без изменения скорости.
Запуск: python3 rec5c.py ключ_текста seed speed stability   Запись сразу кладётся в папку выше, потом распознавание и замер."""
import json, sys, os, difflib, subprocess, datetime, zoneinfo
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/Champs-edge/season-app/tools/video')
sys.path.insert(0, '/home/user/Champs-edge/season-app/tools/audio')
import golos as G, vysota as V
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..')
T = {
 'ru': '[warmly, with a grin] На тренировке получается, а в игре нет? [confident] В твоём шлеме двое: критик и игрок. [firm] Раздели их! Критик говорит: [mocking, nagging] «Не ошибись! Тренер смотрит!» [warmly] Игрок делает: он всё умеет. Критик лезет в игру, и ты опаздываешь. [encouraging, lively] Отправь его на трибуну: пусть смотрит и записывает. Разберёте на тренировке. А игроку доверь играть и ищи свободный лёд. [warmly] Сохрани к игре.',
 'en': '[warmly, with a grin] Great in practice, but not in games? [confident] There are two of you in that helmet: the critic and the player. [firm] Split \'em up! The critic talks: [mocking, nagging] "Don\'t mess up! Coach is watching!" [warmly] The player plays. He\'s got this. When the critic jumps in, you\'re a step late. [encouraging, lively] Send him up to the stands to watch and take notes. You\'ll go over them at practice. Trust the player, and find the open ice. [warmly] Save this for your next game.',
}
key, seed, speed, stab = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
lang = key[:2]; tag = '%s-s%d-x%s-st%s' % (key, seed, speed, stab)
stamp = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Moscow')).strftime('%d.%m.%Y %H-%M')
raw = os.path.join(OUT, 'Голос Деда Трюк 5 %s seed %d скорость %s stability %s, как записано (%s).mp3' % (key, seed, speed, stab, stamp))
G.tts(T[key], lang, raw, speed=speed, seed=seed, settings={'stability': stab})
rec = [r for r in G.stt(raw, lang) if G.norm(r['w'])]
json.dump(rec, open(os.path.join(HERE, 'слова %s.json' % tag), 'w'), ensure_ascii=False, indent=1)
want = [w for w in (G.norm(x) for x in G.clean(T[key]).split()) if w]; got = [G.norm(r['w']) for r in rec]
diff = [(want[i:j], got[c:d]) for op, i, j, c, d in difflib.SequenceMatcher(None, want, got).get_opcodes() if op != 'equal']
gaps = sorted(((round(rec[i + 1]['start'] - rec[i]['end'], 2), rec[i]['w']) for i in range(len(rec) - 1)), reverse=True)
m = V.measure(raw)
r = {'tag': tag, 'raw': raw, 'len': m['dur'], 'speech': round(rec[-1]['end'] - rec[0]['start'], 2), 'f0': m['f0'], 'q25': m['f0_q25'], 'q75': m['f0_q75'],
     'wps': round(len(rec) / (rec[-1]['end'] - rec[0]['start']), 2), 'gaps_top': gaps[:5], 'stt': diff or 'совпало', 'heard': ' '.join(x['w'] for x in rec)}
json.dump(r, open(os.path.join(HERE, 'замер %s.json' % tag), 'w'), ensure_ascii=False, indent=1)
print(tag, r['len'], r['f0'], r['q25'], r['q75'], r['wps'], r['stt'], r['gaps_top'][:3])
