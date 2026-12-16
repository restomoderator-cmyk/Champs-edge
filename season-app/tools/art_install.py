"""Установка рисунков художницы (сдачи 14 и 15 декабря 2026) из art/ в assets/.
Запуск из любой папки: python3 season-app/tools/art_install.py
Ничего не рисует и не перекрашивает: копирует файлы под именами, которые знает игра (art-next.js),
и обрезает полупрозрачные края по порогу 128, как в сдаче 11 декабря. Исходники в art/ не трогает."""
import os, sys
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = H + '/art/'; OUT = H + '/assets/'
D15 = 'designer-15dec/'; D14 = 'designer-14dec/'
MAP = {}
def put(dst, src): MAP[dst] = src
# игроки на льду, 51 на 54: нападающий (f), защитник (d), партнёр Штанга (b)
for dst, src in [('stand', 'feet_together'), ('pl', 'push_left'), ('pr', 'push_right'), ('squat', 'squat'), ('windup', 'wind_up'), ('shot', 'throw'), ('up', 'hands up'), ('five', 'f_five'),
                 ('block', 'block'), ('box', 'box'), ('knee', 'riding_knee'), ('ear', 'palm_ear'), ('point', 'points_hand'), ('jump', 'jump aboard'), ('lac', 'lacrosse'), ('spin', 'spinorama'), ('fake', 'pump_fake')]:
    put('ice_f_%s.png' % dst, D15 + 'players/hero_forward/ice_hero_%s.png' % src)
for dst, src in [('stand', 'feet_together'), ('pl', 'push_left'), ('pr', 'push_right'), ('squat', 'squat'), ('windup', 'wind_up'), ('shot', 'throw'), ('up', 'hands up'), ('five', 'five')]:
    put('ice_d_%s.png' % dst, D15 + 'players/hero_defender/ice_hero_d_%s.png' % src)
for dst, src in [('stand', 'ice_barbell_feet_together'), ('pl', 'ice_barbell_push_left'), ('pr', 'ice_barbell_push_right'), ('squat', 'ice_hero_barbell_squat'), ('pass', 'ice_barbell_pass')]:
    put('ice_b_%s.png' % dst, D15 + 'players/partner barbell/%s.png' % src)
# лёд, борта, трибуны, места под спонсора
for n in ['rink_long', 'board_side', 'bench_board', 'sp_board', 'sp_ice', 'sp_jersey', 'sp_gift']: put(n + '.png', D15 + 'ice/%s.png' % n)
for n in ['calm', 'cheer', 'boo']: put('crowd_%s.png' % n, D15 + 'ice/crowd/crowd_%s.png' % n)
# значки навыков 24 на 24: ключ навыка в игре -> файл художницы. Из двух вариантов (speed, jerk, power) взяты те, что были в задании: конёк, молния, гиря
SK = {'focus': 'mentality/stunt', 'reset': 'mentality/restart', 'char': 'mentality/personality', 'word': 'mentality/promise', 'flow': 'mentality/courage', 'cool': 'mentality/composure',
      'speed': 'athletics/speed_2', 'burst': 'athletics/jerk_2', 'stam': 'athletics/endurance', 'bal': 'athletics/balance', 'pow': 'athletics/power_2',
      'shot': 'technic/throw', 'slap': 'technic/click', 'pass': 'technic/pass', 'recv': 'technic/reception', 'reb': 'technic/finishing off', 'read': 'technic/goalkeeper read'}
for k, v in SK.items(): put('sk_%s.png' % k, D15 + 'skills/%s.png' % v)
# значки нижней панели и значки А8
for n in ['skills', 'locker', 'lyard', 'online', 'more']: put('ic_%s.png' % n, 'hud-icons/ic_%s.png' % n); put('ic_%s_off.png' % n, 'hud-icons/ic_%s_off.png' % n)
for n in ['duo', 'duo_off', 'duel', 'duel_off', 'scene', 'close', 'fame', 'mirror']: put('ic_%s.png' % n, D14 + 'ikonki-a8/ic_%s.png' % n)
# сдача 14 декабря: три лица, Кэп и Король в форме клуба, четыре фона
put('fc_hero2_stern_o.png', D14 + 'lica/hero2_face_stern_open.png'); put('fc_spark_stern_o.png', D14 + 'lica/kid_spark_face_stern_open.png'); put('fc_spark_stern_c.png', D14 + 'lica/kid_spark_face_stern_closed.png')
for n in ['cap_sit', 'cap_stand', 'king_sit', 'king_stand']: put('ch_%s_2.png' % n, D14 + 'forma/ch_%s_2.png' % n)
for n in ['away', 'corridor', 'night', 'street']: put('bg_%s.png' % n, D14 + 'fony/bg_%s.png' % n)
put('ch_hero_sit_look.png', D15 + 'sit/hero_sit_look.png')

n = 0
for dst in sorted(MAP):
    im = Image.open(A + MAP[dst]).convert('RGBA'); px = im.load(); cut = 0
    for y in range(im.height):
        for x in range(im.width):
            a = px[x, y][3]
            if 0 < a < 255: px[x, y] = px[x, y][:3] + (255,) if a >= 128 else (0, 0, 0, 0); cut += 1
            elif a == 0 and px[x, y] != (0, 0, 0, 0): px[x, y] = (0, 0, 0, 0)
    im.save(OUT + dst, optimize=True); n += 1
    if cut: print('  %s: полупрозрачных точек обрезано %d' % (dst, cut))
print('установлено файлов:', n)
