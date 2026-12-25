# -*- coding: utf-8 -*-
"""Шаг сборки: кадры «глазами игрока» для приёмки -> out/kadry/*.png (320 x 470, как холст игры)."""
import os
import lib, bl, scene, people, make_people, make_hands, make_yard, backdrops, arena

KITS = {'shkola': ('#17a7b8', '#ffffff'), 'stal': ('#f77622', '#17a7b8'), 'zvezda': ('#e43b44', '#ffffff')}


def run(work=None, names=('shkola', 'stal', 'zvezda')):
    work = work or lib.WORK
    out = os.path.join(lib.OUT, 'kadry'); os.makedirs(out, exist_ok=True)
    ppl = make_people.run(list(names))
    ha = make_hands.assets(work)
    res = {}
    for n in names:
        a = scene.arena_assets(n, work)
        an = a['mesh'].anchors
        fpath, fmeta = ppl['fans_' + n]
        cpath, cmeta = ppl['critic']

        def cards(mood, frame, eye):
            def f():
                cm = people.cards_mesh(an, fmeta, cmeta, mood, frame, eye)
                bl.add_mesh(cm, {'fans': fpath, 'critic': cpath})
            return f
        kit, trim = KITS[n]
        res[n] = backdrops.pov_with_hands(a, ha, os.path.join(out, 'arena-%s.png' % n), kit=kit, trim=trim, cards=cards((0, 0), 0, (176, 560)))
        res[n + '_gol'] = backdrops.pov_with_hands(a, ha, os.path.join(out, 'arena-%s-gol.png' % n), mood=(1, 2), frame=1, pose='shot', pos=(170, 360), kit=kit, trim=trim, cards=cards((1, 2), 1, (170, 360)))
        if n in ('zvezda', 'shkola'):   # зрители: только ряды (а) и ряды с карточками (б), вблизи у борта, спокойно и на гол
            for tag, mood in (('', (0, 0)), ('-gol', (1, 2))):
                for kind in ('a', 'ab'):
                    bl.reset(); scene.put_arena(a, mood=mood, frame=1)
                    if kind == 'ab':
                        cards(mood, 1, (250, 420))()
                    bl.camera((250, 420, scene.EYE_Z), 1.05, -0.12, 60)
                    res['crowd_' + n + kind + tag] = bl.render(os.path.join(out, 'zriteli-%s-%s%s.png' % (n, kind, tag)), 320, 300, samples=12)
            # критик на своём месте крупно
            bl.reset(); scene.put_arena(a, mood=(0, 0), skip=['glass']); cards((0, 0), 2, (262, 450))()
            bl.camera((262, 452, 36), 1.12, 0.02, 30)
            res['critic_' + n] = bl.render(os.path.join(out, 'kritik-na-tribune-%s.png' % n), 320, 300, samples=12)
    for kind, mood, key in make_yard.DEFAULT:
        y = make_yard.assets(kind, mood, key, work)
        c = y['mesh'].meta['cam']
        res[key] = backdrops.pov_with_hands(None, ha, os.path.join(out, '%s.png' % key.replace('_', '-')), pos=(c[0], c[1]), put=lambda y=y: make_yard.put(y))
    y = make_yard.assets('dvor', 'day', 'yard_day', work)
    c = y['mesh'].meta['cam']
    res['yard_day'] = backdrops.pov_with_hands(None, ha, os.path.join(out, 'yard-day.png'), pos=(c[0], c[1]), put=lambda: make_yard.put(y))
    # позы рук отдельно, на льду
    a = scene.arena_assets('shkola', work)
    for pose in ('carry', 'windup', 'shot', 'tense'):
        res['hands_' + pose] = backdrops.pov_with_hands(a, ha, os.path.join(out, 'ruki-%s.png' % pose), pose=pose)
    return res


if __name__ == '__main__':
    print(run())
