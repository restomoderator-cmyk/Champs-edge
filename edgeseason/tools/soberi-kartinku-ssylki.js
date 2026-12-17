// Картинка для ссылки (превью в Telegram, WhatsApp, соцсетях): 1200x630, отдельно RU и EN.
// node tools/soberi-kartinku-ssylki.js   Пишет img/og-ru.png и img/og-en.png, а в tools/shots-v8/ кладёт проверку квадратного превью (центр 630x630).
// Дед и Малой: готовые img/ded.png и img/maloy.png, увеличены ровно в 6 раз без сглаживания, не перекрашены. Кадров игры нет.
// Шрифт и цвета те же, что на странице. Важное (плашка, заголовок, срок, подарок) стоит в центре 630x630, герои по краям.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ROOT = path.join(__dirname, '..'), PROV = path.join(__dirname, 'shots-v8');
const T = {
  ru: { tag: 'ХОККЕЙНАЯ ИГРА, ГДЕ РЕШАЕТ ХАРАКТЕР', a: 'СЕЗОН', b: 'СКОРО', when: 'Зимой 2027', gift: 'ПОДАРОК ПЕРВОМУ СОСТАВУ', fs: 96 },
  en: { tag: 'THE HOCKEY GAME WHERE CHARACTER WINS', a: "SEASON'S", b: 'COMING', when: 'Winter 2027', gift: 'A GIFT FOR THE FIRST LINE', fs: 72 }
};
const html = (l) => { const t = T[l]; return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><style>
@font-face{font-family:"PS";src:url("file://${ROOT}/fonts/press-start-2p-cyrillic-400-normal.woff2") format("woff2");unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
@font-face{font-family:"PS";src:url("file://${ROOT}/fonts/press-start-2p-latin-400-normal.woff2") format("woff2")}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden;background:#181425;font-family:"PS",monospace;-webkit-font-smoothing:none}
.man{position:absolute;bottom:16px;width:240px;height:504px;image-rendering:pixelated}
.ded{left:30px}.kid{right:30px}
.ice{position:absolute;left:0;right:0;bottom:0;height:40px;background:#e8f1fb;border-bottom:8px solid #9db7d6}
.mid{position:absolute;left:285px;width:630px;top:0;height:590px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.tag{display:flex;align-items:center;gap:12px;background:#e43b44;color:#fff6d8;font-size:15px;line-height:1;padding:12px 14px 11px;white-space:nowrap}
.tag i{width:15px;height:15px;background:#fee761;flex:none}
.w{font-size:${t.fs}px;line-height:1.16;white-space:nowrap}
.a{color:#fee761;text-shadow:6px 6px 0 #9e2835,12px 12px 0 #0e0c18;margin-top:30px}
.b{color:#fff;text-shadow:6px 6px 0 #e43b44,12px 12px 0 #0e0c18}
.when{color:#2ce8f5;font-size:24px;line-height:1;margin-top:30px}
.gift{display:flex;align-items:center;gap:16px;margin-top:30px;background:#262b44;border:4px solid #3a4466;box-shadow:0 4px 0 #0e0c18;color:#fee761;font-size:18px;line-height:1;padding:12px 18px;white-space:nowrap}
.gift svg{width:32px;height:32px;flex:none;shape-rendering:crispEdges}
</style></head><body>
<img class="man ded" src="file://${ROOT}/img/ded.png"><img class="man kid" src="file://${ROOT}/img/maloy.png"><div class="ice"></div>
<div class="mid">
  <div class="tag"><i></i>${t.tag}</div>
  <div class="w a">${t.a}</div><div class="w b">${t.b}</div>
  <div class="when">${t.when}</div>
  <div class="gift"><svg viewBox="0 0 16 16"><path fill="#0e0c18" d="M4 3h8v1h2v1h1v7h-1v1h-2v1H4v-1H2v-1H1V5h1V4h2z"/><path fill="#b86f50" d="M2 8h12v4h-2v1H4v-1H2z"/><path fill="#feae34" d="M2 7h12v3h-2v1H4v-1H2z"/><path fill="#fee761" d="M4 4h8v1h2v3h-2v1H4V8H2V5h2z"/><path fill="#fff" d="M5 5h3v1H5zM4 6h1v1H4z"/></svg>${t.gift}</div>
</div></body></html>`; };
(async () => {
  fs.mkdirSync(PROV, { recursive: true });
  const b = await chromium.launch();
  for (const l of ['ru', 'en']) {
    const p = await (await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })).newPage();
    const tmp = path.join(PROV, 'og-' + l + '.tmp.html'); fs.writeFileSync(tmp, html(l));
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const vlez = await p.evaluate(() => [...document.querySelectorAll('.mid > *')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 285 && r.right <= 915 && r.top >= 0 && r.bottom <= 590; }));
    const out = path.join(ROOT, 'img', 'og-' + l + '.png');
    await p.screenshot({ path: out });
    await p.screenshot({ path: path.join(PROV, 'v8-kartinka-ssylki-' + l + '-kvadrat-630.png'), clip: { x: 285, y: 0, width: 630, height: 630 } });
    fs.unlinkSync(tmp);
    console.log(l, out, fs.statSync(out).size + ' байт', 'важное в центре 630x630:', vlez);
  }
  await b.close();
})();
