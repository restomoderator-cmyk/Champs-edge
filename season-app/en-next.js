  /* ---------- Английская версия (17 декабря): перевод всей игры и выбор языка ----------
     Данные: window.__enData = { x: { русская строка: английская }, p: [[русский шаблон с {}, английский шаблон с {0} {1}...]] }.
       Собирает tools/perevod/make_en.py из таблицы переводчика (docs/perevod/...PEREVOD-11dec.xlsx) и файла новых строк tools/perevod/en-extra.json.
     Как работает: 1) строка целиком по словарю; 2) шаблон с подстановками (числа, имена); 3) та же строка заглавными; 4) замена известных кусков внутри строки
       (запасной способ; старая таблица черновика EN не используется). Экран (DOM) переводит наблюдатель за изменениями страницы, рисунки на льду (canvas) идут через tr() и через
       обёртку fillText. Мини-игры двора, слалом, квиз и «Матч дня» двуязычные сами: им передаётся lang.
     Проверка: encheck.js ловит оставшиеся русские буквы в английском режиме (window.__enLeak). */
  var ENX = window.__enData || { x: {}, p: [] }, ENCYR = /[А-Яа-яЁё]/, ENUP = null, ENS = null, ENCI = null, ENPAT = null, ENFR = null, ENCACHE = {}, ENCN = 0;
  window.__enLeak = {};
  function enNorm(t) { return String(t).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); }
  function enPrep() {
    var k, i; ENUP = {}; ENFR = [];
    for (k in ENX.x) { var u = k.toUpperCase(); if (u !== k && ENX.x[u] == null && ENUP[u] == null) ENUP[u] = ENX.x[k].toUpperCase(); if (k.length >= 6 && k.indexOf('<') < 0) ENFR.push([k, ENX.x[k]]); }
    /* старая таблица черновика EN больше не используется: в ней устаревшие слова (exhale, core, line). Всё идёт из словаря переводчика и en-extra.json */
    ENFR.sort(function (a, b) { return b[0].length - a[0].length; });
    function mk(parts, up) { var rx = '^', j; for (j = 0; j < parts.length; j++) rx += (j ? '([\\s\\S]*?)' : '') + (up ? parts[j].toUpperCase() : parts[j]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'); return new RegExp(rx + '$'); }
    // предложения из многофразовых строк и шаблонов: игра часто склеивает карточку из отдельных фраз
    ENS = {}; ENCI = {}; var extra = [];
    function sent(z) { return (String(z).match(/[^.!?]+(?:[.!?]+["\u00bb\u201d)]*|$)/g) || [z]).map(function (y) { return y.trim(); }).filter(function (y) { return y; }); }
    for (k in ENX.x) { var lk = k.toLowerCase(); if (ENCI[lk] == null) ENCI[lk] = k; if (k.indexOf('. ') < 0 && k.indexOf('! ') < 0 && k.indexOf('? ') < 0) continue; var rs = sent(k), es = sent(ENX.x[k]); if (rs.length < 2 || rs.length !== es.length) continue;
      for (i = 0; i < rs.length; i++) if (ENCYR.test(rs[i]) && ENX.x[rs[i]] == null && ENS[rs[i]] == null) ENS[rs[i]] = es[i]; }
    ENX.p.forEach(function (q) { var rs = sent(q[0]); if (rs.length < 2) return; var es = sent(q[1]), base = 0; if (es.length !== rs.length) return;
      for (var j = 0; j < rs.length; j++) { var ra = rs[j], n = ra.split('{}').length - 1, ok = true, used = 0, eb = es[j].replace(/\{(\d+)\}/g, function (z, d) { d = +d; if (d < base || d >= base + n) ok = false; used++; return '{' + (d - base) + '}'; });
        if (ok && used >= n && ENCYR.test(ra)) { if (!n) { if (ENX.x[ra] == null && ENS[ra] == null) ENS[ra] = eb; } else if (ra.replace(/\{\}/g, '').length >= 10) extra.push([ra, eb]); }
        base += n; } });
    ENPAT = ENX.p.concat(extra).map(function (q) {
      var parts = q[0].split('{}'), lit = '', j; for (j = 0; j < parts.length; j++) if (parts[j].length > lit.length) lit = parts[j];
      return { parts: parts, rx: mk(parts), up: mk(parts, true), lit: lit, ulit: lit.toUpperCase(), en: q[1], n: q[0].replace(/\{\}/g, '').length };
    }).sort(function (a, b) { return b.n - a.n; });
  }
  var ENLET = /[А-Яа-яЁёA-Za-z]/;
  function enFits(P, m) {   // подстановка не режет слово: «{}гол» не должен совпасть с «ГОЛОВА»
    var parts = P.parts, i; for (i = 0; i < parts.length - 1; i++) { var g = m[i + 1] || '', l = parts[i], r = parts[i + 1];
      if (g && l && ENLET.test(l.charAt(l.length - 1)) && ENLET.test(g.charAt(0))) return false; if (g && r && ENLET.test(r.charAt(0)) && ENLET.test(g.charAt(g.length - 1))) return false; }
    return true;
  }
  function enFrag(t, min) { var i, k, at, from, a, b;
    for (i = 0; i < ENFR.length; i++) { k = ENFR[i][0]; if (k.length < min) break; at = t.indexOf(k); from = 0;
      while (at >= 0) { a = t.charAt(at - 1); b = t.charAt(at + k.length);
        if (!(a && ENLET.test(a)) && !(b && ENLET.test(b))) { t = t.slice(0, at) + ENFR[i][1] + t.slice(at + k.length); from = at + ENFR[i][1].length; } else from = at + 1;
        at = t.indexOf(k, from); }
      if (!ENCYR.test(t)) break; }
    return t; }
  function enFill(en, m) { return en.replace(/\{(\d+)\}/g, function (a, n) { var g = m[+n + 1]; return g == null ? '' : ENCYR.test(g) ? enTr(g) : g; }); }
  function enCore(e) {   // e: строка без пробелов по краям, с русскими буквами
    var v = ENX.x[e], i, m, P; if (v == null) v = ENS[e]; if (v != null) return v;
    // «Имя: «реплика»» собирается на ходу: имя и реплика переводятся по отдельности
    m = /^([^:\u00ab\u00bb]{1,24}): \u00ab([\s\S]+)\u00bb$/.exec(e);
    if (m && m[2].indexOf('\u00ab') < 0) { var who = enCore(m[1]), q1 = ENX.x['\u00ab' + m[2] + '\u00bb']; if (q1 == null) q1 = '"' + enCore(m[2]) + '"'; if (!ENCYR.test(who + q1)) return who + ': ' + q1; }
    var multi = /[.!?]["\u00bb]?\s/.test(e);   // короткий шаблон не должен проглатывать строку из нескольких предложений: их разберут по одному
    for (i = 0; i < ENPAT.length; i++) { P = ENPAT[i]; if (e.indexOf(P.lit) < 0 || (multi && P.n < 20)) continue; m = P.rx.exec(e); if (m && enFits(P, m)) return enFill(P.en, m); }
    v = ENUP[e]; if (v != null) return v;
    if (e === e.toUpperCase() && e.length > 3) for (i = 0; i < ENPAT.length; i++) { P = ENPAT[i]; if (P.ulit === P.lit || e.indexOf(P.ulit) < 0) continue; m = P.up.exec(e); if (m && enFits(P, m)) return enFill(P.en.toUpperCase().replace(/\{(\d+)\}/g, '{$1}'), m); }
    // та же строка в другом регистре («Страх ошибки» при «СТРАХ ОШИБКИ», «Мастер» при «МАСТЕР»)
    var k2 = ENCI[e.toLowerCase()]; if (k2 != null) { v = ENX.x[k2]; if (e === e.toUpperCase()) return v.toUpperCase(); if (k2 === k2.toUpperCase()) return e === e.toLowerCase() ? v.toLowerCase() : v.charAt(0) + v.slice(1).toLowerCase(); return v; }
    // короткое слово или имя с точкой в конце («Мастер.»)
    if (e.length < 40 && /[.!?:]$/.test(e) && !/[.!?:]/.test(e.slice(0, -1))) { v = enCore(e.slice(0, -1)); if (!ENCYR.test(v)) return v + e.charAt(e.length - 1); }
    // точка в конце или перед закрывающей кавычкой срезана игрой
    if (!/[.!?]$/.test(e)) { v = ENX.x[e + '.']; if (v == null) v = ENS[e + '.']; if (v != null) return v.replace(/\.(["\u00bb\u201d]?)$/, '$1');
      var m2 = /^([\s\S]*[^.!?])([\u00bb"])$/.exec(e); if (m2) { v = ENX.x[m2[1] + '.' + m2[2]]; if (v == null) v = ENX.x[m2[1] + m2[2] + '.']; if (v != null) return v.replace(/\.(["\u00bb\u201d])\.?$/, '$1').replace(/(["\u00bb\u201d])\.$/, '$1'); } }
    if (/^\d+ из \d+$/.test(e)) return e.replace(' из ', ' of ');
    // длинные известные куски внутри строки (карточка склеена из нескольких готовых фраз)
    var t = enFrag(e, 25); if (!ENCYR.test(t)) return t;
    // несколько предложений в одной строке (или абзацы через ¶): каждое переводится отдельно
    var sp = t.split(/([.!?]["\u00bb]?\s+|\s*\u00b6\s*)/);
    if (sp.length > 2) { var o = ''; for (i = 0; i < sp.length; i += 2) { var part = sp[i], sep = sp[i + 1] || '', par = sep.indexOf('\u00b6') >= 0, pun = par ? '' : sep.replace(/\s+$/, '');
        if (ENCYR.test(part)) o += enCore(part + pun) + sep.slice(pun.length); else o += part + sep; }
      return o; }
    t = enFrag(t, 6);
    // последний способ: отдельные русские слова и имена по словарю («Кедры», Дед:, 44 · МАЛОЙ)
    if (ENCYR.test(t)) t = t.replace(/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*/g, function (w) { var q = ENX.x[w]; if (q == null) q = ENUP[w]; return q == null ? w : q; });
    return t;
  }
  function enTr(t) {
    t = String(t); if (!ENCYR.test(t)) return t; var c = ENCACHE[t]; if (c != null) return c; if (!ENPAT) enPrep();
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t), r = enCore(enNorm(m[2]));
    if (r.indexOf('\u00ab') >= 0 || r.indexOf('\u00bb') >= 0) r = r.replace(/[\u00ab\u00bb]/g, '"');
    // число 1 и множественное слово: «1 times» -> «1 time» (в русском формы «раз, раза, раз» приходят готовым словом; вопрос переводчика о формах one/other)
    if (/(^|[^0-9.,:])1 [a-z]+s\b/i.test(r)) r = r.replace(/(^|[^0-9.,:])1 (times|shots|goals|games|points|actions|stars|days|wins|levels|seconds|saves|tries|passes|matches)\b/gi, function (m0, a0, w) { var lw = w.toLowerCase(), one = lw === 'tries' ? 'try' : /(sses|ches)$/.test(lw) ? w.slice(0, -2) : w.slice(0, -1); return a0 + '1 ' + (w === w.toUpperCase() ? one.toUpperCase() : one); });
    if (ENCYR.test(r.replace('РУССКИЙ', ''))) { var lk = window.__enLeak; if (lk[t] == null) { lk[t] = r; if (navigator.webdriver && window.console) console.debug('ENLEAK\t' + t + '\t' + r + '\t' + String(new Error().stack || '').split('\n').slice(2, 7).map(function (z) { return z.replace(/^\s*at\s+/, '').replace(/\(?file:[^:]*:/, '(').split(' ')[0]; }).join(' < ')); } }
    r = m[1] + r + m[3]; if (++ENCN > 6000) { ENCACHE = {}; ENCN = 0; } return (ENCACHE[t] = r);
  }
  function tr(t) { if (S.lang !== 'en' || !t) return t; return enTr(t); }
  // ----- экран: перевод кусков между блочными тегами (как в таблице переводчика: жирный и перенос строки внутри куска) -----
  var ENINL = { B: 1, I: 1, EM: 1, STRONG: 1, U: 1, BR: 1 }, ENSKIP = { SCRIPT: 1, STYLE: 1, CANVAS: 1, TEXTAREA: 1 }, ENATTR = ['aria-label', 'placeholder', 'title', 'alt'];
  function enEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function enSer(n, tags) { if (n.nodeType === 3) return n.nodeValue; if (n.nodeType !== 1) return ''; var nm = n.nodeName.toLowerCase(); if (nm === 'br') { tags.push(n); return '<br>'; } tags.push(n); var s = '<' + nm + '>'; for (var c = n.firstChild; c; c = c.nextSibling) s += enSer(c, tags); return s + '</' + nm + '>'; }
  function enInline(n) { if (n.nodeType === 3) return true; if (n.nodeType !== 1 || !ENINL[n.nodeName] || n.hasAttribute('data-act') || n.id) return false; for (var c = n.firstChild; c; c = c.nextSibling) if (!enInline(c)) return false; return true; }
  function enRun(par, nodes) {   // nodes: подряд идущие текстовые и строчные узлы
    var tags = [], s = '', i, has = false; for (i = 0; i < nodes.length; i++) { s += enSer(nodes[i], tags); if (nodes[i].nodeType === 1) has = true; }
    if (!ENCYR.test(s)) return;
    if (has) {
      var e = enNorm(s); if (!ENPAT) enPrep(); var r = enCore(e); if (ENCYR.test(r)) r = null;
      if (r != null) {
        var use = {}, html = r.split(/(<\/?(?:b|i|em|strong|u|br)>)/).map(function (p, j) { if (!(j % 2)) return enEsc(p); var mm = /^<(\w+)>$/.exec(p); if (!mm) return p; var nm = mm[1].toUpperCase(), cnt = use[nm] = (use[nm] || 0) + 1, seen = 0; for (var q = 0; q < tags.length; q++) if (tags[q].nodeName === nm && ++seen === cnt) { var o = tags[q].cloneNode(false).outerHTML; return nm === 'BR' ? o : o.replace(/<\/\w+>$/, ''); } return p; }).join('');
        var lead = /^\s*/.exec(s)[0], tail = /\s*$/.exec(s)[0], tpl = document.createElement('template'); tpl.innerHTML = enEsc(lead) + html + enEsc(tail);
        par.insertBefore(tpl.content, nodes[0]); for (i = 0; i < nodes.length; i++) par.removeChild(nodes[i]); return;
      }
    }
    for (i = 0; i < nodes.length; i++) enText(nodes[i]);
  }
  function enText(n) { if (n.nodeType === 3) { var v = n.nodeValue; if (v && ENCYR.test(v)) { var r = enTr(v); if (r !== v) n.nodeValue = r; } } else if (n.nodeType === 1) for (var c = n.firstChild; c; c = c.nextSibling) enText(c); }
  function enDom(root) {
    if (!root) return; if (root.nodeType === 3) { if (root.parentNode && !ENSKIP[root.parentNode.nodeName]) enDom(root.parentNode); return; } if (root.nodeType !== 1 || ENSKIP[root.nodeName]) return;
    if (root.hasAttribute && root.hasAttribute('data-noen')) return;
    var i, a; for (i = 0; i < ENATTR.length; i++) { a = root.getAttribute(ENATTR[i]); if (a && ENCYR.test(a)) root.setAttribute(ENATTR[i], enTr(a)); }
    if (root.nodeName === 'INPUT' && (root.type === 'button' || root.type === 'submit') && ENCYR.test(root.value)) root.value = enTr(root.value);
    var run = [], kids = [], c; for (c = root.firstChild; c; c = c.nextSibling) kids.push(c);
    for (i = 0; i <= kids.length; i++) { c = kids[i]; if (c && enInline(c)) { run.push(c); continue; } if (run.length) { enRun(root, run); run = []; } if (c) enDom(c); }
  }
  var ENOBS = null, ENBUSY = false;
  function enWatch() {
    if (ENOBS || typeof MutationObserver === 'undefined') return;
    ENOBS = new MutationObserver(function (ms) {
      if (S.lang !== 'en' || ENBUSY) return; ENBUSY = true;
      try { var done = [], i, j, t; for (i = 0; i < ms.length; i++) { var m = ms[i]; t = m.type === 'childList' ? m.target : m.target.nodeType === 3 ? m.target.parentNode : m.target; if (!t || !t.isConnected) continue; for (j = 0; j < done.length; j++) if (done[j] === t || done[j].contains(t)) break; if (j < done.length) continue; done.push(t); enDom(t); } if (ENCYR.test(document.title)) document.title = enTr(document.title); } catch (e) { if (window.console) console.error(e); }
      ENOBS.takeRecords(); ENBUSY = false;
    });
    ENOBS.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ENATTR });
  }
  function enApply() { try { document.documentElement.lang = S.lang === 'en' ? 'en' : 'ru'; } catch (e) {} if (S.lang !== 'en') return; enWatch(); ENBUSY = true; try { enDom(document.body); } catch (e) {} if (ENOBS) ENOBS.takeRecords(); ENBUSY = false; }
  // ----- рисунки: всё, что рисуется текстом мимо tr(), переводится в самой отрисовке -----
  (function () {
    if (typeof CanvasRenderingContext2D === 'undefined') return; var P = CanvasRenderingContext2D.prototype;
    ['fillText', 'strokeText', 'measureText'].forEach(function (k) { var f = P[k]; P[k] = function (t) { if (S && S.lang === 'en' && typeof t === 'string' && ENCYR.test(t)) arguments[0] = enTr(t); return f.apply(this, arguments); }; });
    ['alert', 'confirm', 'prompt'].forEach(function (k) { var f = window[k]; if (typeof f !== 'function') return; window[k] = function (t) { if (S && S.lang === 'en' && typeof t === 'string') arguments[0] = enTr(t); return f.apply(window, arguments); }; });
  })();
  // ----- выбор языка: сохранённый, иначе из адреса (?lang=en), иначе по языку браузера -----
  function enAuto() {
    var q = /[?&#]lang=(en|ru)\b/.exec(location.search + location.hash); if (q) return q[1];
    if (navigator.webdriver && !window.__langAuto) return 'ru';   // автопроверки игры идут по-русски, если язык не задан явно
    var ls = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']), i;
    for (i = 0; i < ls.length; i++) { var l = String(ls[i]).toLowerCase().slice(0, 2); if (l === 'ru' || l === 'be' || l === 'uk' || l === 'kk') return 'ru'; if (l === 'en') return 'en'; }
    return 'en';
  }
  function enInit() { var q = /[?&#]lang=(en|ru)\b/.exec(location.search + location.hash); if (q) S.lang = q[1]; else if (S.lang !== 'en' && S.lang !== 'ru') S.lang = enAuto(); enApply(); }
  function enLangBtn() { return '<button class="opt" type="button" data-act="tgl" data-k="lang" data-noen="1"><b>' + (S.lang === 'en' ? 'LANGUAGE: ENGLISH · РУССКИЙ' : 'ЯЗЫК: РУССКИЙ · ENGLISH') + '</b></button>'; }
  window.__en = { tr: enTr, apply: enApply, leak: function () { return window.__enLeak; }, lang: function (l) { if (l) { S.lang = l; save(); enApply(); } return S.lang; } };
