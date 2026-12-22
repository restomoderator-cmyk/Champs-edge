// Серии кадров для просмотра глазами: node korobka-kadry.js. Против каждой из четырёх команд матч с разумным ботом, 60 кадров через полсекунды, три листа по 20 (начало и вбрасывание, середина, дальше).
// Листы кладёт в korobka-shots/kadry/. Нужны Playwright и Pillow (склейка: python3).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), cp = require('child_process');
const OUT = path.join(__dirname, 'korobka-shots', 'kadry'), TMP = path.join(OUT, 'tmp'); fs.mkdirSync(TMP, { recursive: true });
(async () => { const b = await chromium.launch();
  for (let t = 0; t < 4; t++) { const pg = await b.newPage({ viewport: { width: 390, height: 700 }, hasTouch: true }); await pg.goto('file://' + path.join(__dirname, 'korobka-all.html') + '?go=1&tut=0&bot=' + (process.argv[2] || 'smart') + '&seed=' + (31 + t) + '&tier=' + t + '&w=clear'); await pg.waitForTimeout(700);
    for (let i = 0; i < 60; i++) { await pg.screenshot({ path: path.join(TMP, 't' + t + '_' + String(i).padStart(2, '0') + '.png') }); await pg.waitForTimeout(430); } await pg.close(); }
  await b.close();
  cp.execFileSync('python3', ['-c', `
import sys,os
from PIL import Image
T=sys.argv[1]; O=sys.argv[2]; names=['свои','соседи','старшие','дворники']
for t in range(4):
    for s in range(3):
        c=Image.new('RGB',(195*10,350*2),(24,20,37))
        for i in range(20):
            im=Image.open(os.path.join(T,'t%d_%02d.png'%(t,s*20+i))).convert('RGB').resize((195,350),Image.LANCZOS); c.paste(im,((i%10)*195,(i//10)*350))
        c.save(os.path.join(O,'%d-%s-%d.png'%(t+1,names[t],s+1)))
`, TMP, OUT]); fs.rmSync(TMP, { recursive: true }); console.log('листы:', fs.readdirSync(OUT).join(', ')); })();
