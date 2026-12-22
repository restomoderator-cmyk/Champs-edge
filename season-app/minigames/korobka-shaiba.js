// Лист «шайба у игрока»: node korobka-shaiba.js. 8 направлений для Малого, партнёра и соперника с шайбой, вратарь с шайбой, плюс 20 кадров обычной игры. Кладёт korobka-shots/shaiba.png
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), cp = require('child_process'); const OUT = path.join(__dirname, 'korobka-shots'), TMP = path.join(OUT, 'tmp-sh'); fs.mkdirSync(TMP, { recursive: true });
(async () => { const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 2, hasTouch: true }); const errs = []; pg.on('pageerror', e => errs.push('' + e));
  await pg.goto('file://' + path.join(__dirname, 'korobka-all.html') + '?go=1&tier=2&calm=1&seed=3&tut=0&w=clear'); await pg.waitForTimeout(1200); const info = [];
  for (const who of [0, 1, 3]) for (let d = 0; d < 8; d++) { const r = await pg.evaluate(([who, d]) => { const m = window.__run.m, K = window.KOR, G = K.geo(), p = m.pl[who], a = d * Math.PI / 4; m.tut = 1; m.ph = 'play'; m.allAI = false; m.pl.forEach((q, i) => { q.x = 30 + i * 20; q.y = G.YT + 30; q.vx = q.vy = 0; q.stun = q.commit = 0; q.tele = null; q.actT = 0; }); p.x = 160; p.y = G.CY; p.fx = Math.cos(a); p.fy = Math.sin(a); p.vx = p.fx * 60; p.vy = p.fy * 60; p.sp = 60; K.take(m, p, 'x'); m.inp.jx = who ? 0 : p.fx * 0.4; m.inp.jy = who ? 0 : p.fy * 0.4; return 1; }, [who, d]);
      await pg.waitForTimeout(140); const v = await pg.evaluate(() => { const v = window.__run.view(), m = window.__run.m; return { pk: v.pk, own: m.puck.own ? m.puck.own.i : -1, sc: v.scl, cv: v.cv, hx: m.pl[m.puck.own ? m.puck.own.i : 0].x, hy: m.pl[m.puck.own ? m.puck.own.i : 0].y }; }); info.push(v.own === who && v.pk && v.pk.own === who && !v.pk.inBody);
      await pg.screenshot({ path: path.join(TMP, 'd' + who + '_' + d + '.png'), clip: { x: Math.max(0, v.cv[0] + v.hx * v.sc - 60), y: v.cv[1] + v.hy * v.sc - 85, width: 120, height: 120 } }); }
  for (const g of [0, 1]) { await pg.evaluate(g => { const m = window.__run.m, K = window.KOR; m.pl.forEach((q, i) => { q.x = 30 + i * 20; q.y = K.geo().CY; }); K.take(m, m.gk[g], 'x'); m.gk[g].holdT = 9; }, g); await pg.waitForTimeout(140); const v = await pg.evaluate(g => { const v = window.__run.view(), k = window.__run.m.gk[g]; return { sc: v.scl, cv: v.cv, x: k.x, y: k.y, pk: v.pk }; }, g); info.push(!!v.pk && v.pk.own >= 6); await pg.screenshot({ path: path.join(TMP, 'g' + g + '.png'), clip: { x: v.cv[0] + v.x * v.sc - 60, y: Math.max(0, Math.min(700 - 120, v.cv[1] + v.y * v.sc - 85)), width: 120, height: 120 } }); }
  await pg.close(); const p2 = await b.newPage({ viewport: { width: 390, height: 700 }, hasTouch: true }); await p2.goto('file://' + path.join(__dirname, 'korobka-all.html') + '?go=1&tier=1&bot=smart&seed=33&tut=0&w=clear'); await p2.waitForTimeout(2500); const marks = [];
  for (let i = 0; i < 20; i++) { const v = await p2.evaluate(() => { const v = window.__run.view(); return { pk: v.pk, sc: v.scl, cv: v.cv, mode: v.pkMode }; }); await p2.screenshot({ path: path.join(TMP, 'm' + String(i).padStart(2, '0') + '.png') }); marks.push(v.pk ? [Math.round(v.cv[0] + v.pk.x * v.sc), Math.round(v.cv[1] + v.pk.y * v.sc), v.pk.own] : null); await p2.waitForTimeout(600); }
  await b.close(); fs.writeFileSync(path.join(TMP, 'marks.json'), JSON.stringify(marks));
  cp.execFileSync('python3', ['-c', `
import sys,os,json
from PIL import Image, ImageDraw
T=sys.argv[1]; O=sys.argv[2]
S=Image.new('RGB',(8*124+250+8, 3*124+8+2*250+8),(24,20,37)); d=ImageDraw.Draw(S)
for r,who in enumerate([0,1,3]):
    for k in range(8):
        im=Image.open(os.path.join(T,'d%d_%d.png'%(who,k))).convert('RGB').resize((120,120),Image.LANCZOS); S.paste(im,(4+k*124,4+r*124))
for g in range(2):
    im=Image.open(os.path.join(T,'g%d.png'%g)).convert('RGB').resize((120,120),Image.LANCZOS); S.paste(im,(4+8*124+g*124,4))
# уменьшенно: те же кадры в четверть
for r,who in enumerate([0,1,3]):
    for k in range(8):
        im=Image.open(os.path.join(T,'d%d_%d.png'%(who,k))).convert('RGB').resize((30,30),Image.LANCZOS); S.paste(im,(4+8*124+k*31,132+r*34))
marks=json.load(open(os.path.join(T,'marks.json')))
for i in range(20):
    im=Image.open(os.path.join(T,'m%02d.png'%i)).convert('RGB').resize((122,219),Image.LANCZOS); x=4+(i%10)*125; y=3*124+12+(i//10)*250; S.paste(im,(x,y))
    mk=marks[i]
    if mk: d.line([(x+mk[0]*122/390, y+222),(x+mk[0]*122/390, y+232)],fill=(254,231,97),width=2); d.rectangle([x+mk[0]*122/390-4, y+234, x+mk[0]*122/390+4, y+240], fill=(247,118,34) if mk[2]>=0 else (192,203,220))
S.save(os.path.join(O,'shaiba.png'))
`, TMP, OUT]); fs.rmSync(TMP, { recursive: true }); console.log('в кадрах направлений шайба у нужного игрока и не на теле: ' + info.filter(Boolean).length + ' из ' + info.length + (errs.length ? '; ОШИБКИ: ' + errs.join(' | ') : '; ошибок страницы нет')); })();
