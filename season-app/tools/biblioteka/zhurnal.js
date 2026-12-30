// Журнал рисунков: подключается перед любым обходом экранов (node -r ./tools/biblioteka/zhurnal.js tools/pl_tour2.js ...), сам обход и игру не меняет.
// Что делает: внутри страницы следит, какие файлы из assets/ на самом деле нарисованы на видимом холсте, в видеокарте (вид от первого лица) или стоят картинкой и фоном в разметке.
// Перекрашенные копии (форма клуба, значки) считаются тем же файлом: имя идёт вслед за рисунком через промежуточные холсты.
// Пишет в папку ZHUR: vse-<номер>.json (все увиденные файлы, прямоугольники вырезки) и рядом со снимком <снимок>.json (что было на экране в этот миг).
const path = require('path'), fs = require('fs'); let pw; try { pw = require('/opt/node-tools/node_modules/playwright'); } catch (e) { pw = require('playwright'); }
const OUT = process.env.ZHUR || '/tmp/zhur'; fs.mkdirSync(OUT, { recursive: true });
const INIT = () => { if (window.__zh) return; const Z = window.__zh = { all: {}, rect: {} }; let map = null, tick = 0; const icAll = {};
  const M = () => { if (!map && window.__assets) { map = new Map(); for (const k in window.__assets) { const v = window.__assets[k]; if (!map.has(v)) map.set(v, k); } } return map; };
  const ofSrc = s => { const m = M(); return m && s ? m.get(s) || null : null; };
  (function f() { tick++; requestAnimationFrame(f); })();
  const nm = s => { if (!s) return null; if (s instanceof HTMLImageElement) { if (s.__nm === undefined || s.__nl !== s.src.length) { const n = ofSrc(s.src) || (s.src && s.src.indexOf('blob:') === 0 ? null : null); s.__nm = n ? new Set([n]) : null; s.__nl = s.src.length; } return s.__nm; } return s.__nm || null; };
  const see = (names, how) => names.forEach(n => { if (!Z.all[n]) Z.all[n] = how; });
  const put = (cv, names) => { if (!cv.__nm) cv.__nm = new Set(); names.forEach(n => cv.__nm.add(n)); if (cv.isConnected) { see(names, 'холст'); const fr = cv.__fr = cv.__fr || []; let q = fr[fr.length - 1]; if (!q || q.t !== tick) { q = { t: tick, n: new Set() }; fr.push(q); if (fr.length > 14) fr.shift(); } names.forEach(n => q.n.add(n)); } };
  const P = CanvasRenderingContext2D.prototype, d0 = P.drawImage, c0 = P.clearRect;
  P.drawImage = function (s) { try { const n = nm(s); if (n && n.size) { put(this.canvas, n); if (arguments.length === 9 && n.size === 1) { const k = [...n][0], r = Z.rect[k] = Z.rect[k] || {}, a = arguments, q = a[3] + 'x' + a[4]; if (Object.keys(r).length < 12) r[q] = Math.max(r[q] || 0, a[1] + a[3]); } } } catch (e) {} return d0.apply(this, arguments); };
  P.clearRect = function (x, y, w, h) { try { const c = this.canvas; if (x <= 0 && y <= 0 && w >= c.width && h >= c.height) c.__nm = null; } catch (e) {} return c0.apply(this, arguments); };
  for (const T of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) { if (!T) continue; const Q = T.prototype, b0 = Q.bindTexture, t0 = Q.texImage2D, s0 = Q.texSubImage2D, e0 = Q.drawElements, a0 = Q.drawArrays;
    Q.bindTexture = function (t, x) { this.__tx = x; return b0.apply(this, arguments); };
    const up = o => function () { try { const n = nm(arguments[arguments.length - 1]); if (n && this.__tx) { this.__tx.__nm = this.__tx.__nm || new Set(); n.forEach(k => this.__tx.__nm.add(k)); } } catch (e) {} return o.apply(this, arguments); }; Q.texImage2D = up(t0); Q.texSubImage2D = up(s0);
    const dr = o => function () { try { if (this.__tx && this.__tx.__nm) put(this.canvas, this.__tx.__nm); } catch (e) {} return o.apply(this, arguments); }; Q.drawElements = dr(e0); Q.drawArrays = dr(a0); }
  // открыт слой двора или матча дня: то, что лежит под ним, игрок не видит
  const over = () => [...document.querySelectorAll('#ydov, #dnov')].find(e => { const r = e.getBoundingClientRect(); return r.width > innerWidth * 0.8 && r.height > innerHeight * 0.8 && getComputedStyle(e).display !== 'none'; });
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && getComputedStyle(e).visibility !== 'hidden'; };
  const urls = (s, o) => { if (!s || s === 'none' || s.indexOf('data:') < 0) return; const rx = /url\("?(data:[^")]+)"?\)/g; let m; while ((m = rx.exec(s))) { const n = ofSrc(m[1]); if (n) o.add(n); } };
  Z.dom = () => { const o = new Set(), ov = over(); document.querySelectorAll('body *').forEach(e => { if ((ov && !ov.contains(e)) || !vis(e)) return; if (e.tagName === 'IMG') { const n = ofSrc(e.src) || e.getAttribute('data-ic'); if (n) o.add(n); } for (const p of [null, '::before', '::after']) { const s = getComputedStyle(e, p); if (p && (s.content === 'none' || s.content === 'normal')) continue; urls(s.backgroundImage, o); urls(s.borderImageSource, o); } }); see(o, 'разметка'); return o; };
  Z.now = () => { const o = {}, cv = [...document.querySelectorAll('canvas')], gl = cv.find(c => /dive-gl/.test(c.className) && getComputedStyle(c).visibility === 'visible' && +getComputedStyle(c).opacity > 0.9);
    const ov = over(); cv.forEach(c => { if (!vis(c) || !c.__fr || (ov && !ov.contains(c))) return; if (gl && c.id === 'rink') return; c.__fr.forEach(q => q.n.forEach(n => { o[n] = 1; })); }); Z.dom().forEach(n => { o[n] = 1; }); return Object.keys(o).sort(); };
  setInterval(() => { try { Z.dom(); } catch (e) {} }, 1500);
};
let N = 0; const tag = process.pid; const ALL = {}, RECT = {};
const save = () => fs.writeFileSync(path.join(OUT, 'vse-' + tag + '.json'), JSON.stringify({ cmd: process.argv.slice(1).join(' '), all: ALL, rect: RECT }));
const pull = async p => { try { const r = await p.evaluate(() => window.__zh ? { a: window.__zh.all, r: window.__zh.rect } : null); if (r) { for (const k in r.a) ALL[k] = ALL[k] || r.a[k]; for (const k in r.r) RECT[k] = Object.assign(RECT[k] || {}, r.r[k]); } } catch (e) {} };
const launch0 = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async o => { const b = await launch0(o), nc = b.newContext.bind(b); b.newContext = async a => { const c = await nc(a); await c.addInitScript(INIT); const np = c.newPage.bind(c), cl = c.close.bind(c);
  c.newPage = async () => { const p = await np(), sh = p.screenshot.bind(p), gt = p.goto.bind(p), rl = p.reload.bind(p);
    p.goto = async (...a) => { await pull(p); return gt(...a); }; p.reload = async (...a) => { await pull(p); return rl(...a); };
    p.screenshot = async a => { let n = null; try { n = await p.evaluate(() => window.__zh ? window.__zh.now() : null); } catch (e) {} const r = await sh(a); if (n && a && a.path) { try { fs.writeFileSync(a.path.replace(/\.png$/, '') + '.json', JSON.stringify(n)); } catch (e) {} } await pull(p); save(); return r; };
    const iv = setInterval(() => pull(p).then(save), 2500); p.on('close', () => clearInterval(iv)); return p; };
  c.close = async () => { for (const p of c.pages()) await pull(p); save(); return cl(); }; return c; };
  const bc = b.close.bind(b); b.close = async () => { for (const c of b.contexts()) for (const p of c.pages()) await pull(p); save(); return bc(); }; return b; };
const M0 = require('module'), load0 = M0._load; M0._load = function (r) { if (r === 'playwright' || r === '/opt/node-tools/node_modules/playwright') return pw; return load0.apply(this, arguments); };
process.on('exit', save);
