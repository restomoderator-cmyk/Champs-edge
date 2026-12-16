"""Собирает страницу прослушивания season-app/audio-draft/poslushat.html из manifest.json.
Данные вшиты в страницу: она работает и открытая файлом, и с сайта. Звук лежит рядом, в voice/ru/...
Запуск: python3 season-app/tools/audio/poslushat_build.py"""
import os, json, html, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', 'audio-draft'))
m = json.load(open(os.path.join(ROOT, 'manifest.json'), encoding='utf-8'))
SEC = [('ded_led', 'Дед на льду: крики со скамейки и слова тренера'), ('ded_tip', 'Дед на льду: подсказки и уроки'),
       ('ded_pre', 'Дед перед матчем: правило матча (путь 1)'), ('ded_home', 'Дед в раздевалке между матчами'), ('ded_posle', 'Дед после матча'),
       ('ded_sc', 'Дед в сценах'), ('ded_flash', 'Голос Деда в голове героя (пути 2 и 3)'),
       ('maloy_sc', 'Малой: реплики героя в сценах пути 1'), ('maloy_p3', 'Малой пути 3 (мальчик, которого растит герой)'),
       ('ded_pro', 'Пролог: рассказчик (голос Деда)'), ('maloy_pro', 'Пролог: последняя фраза героя (голос Малого)'),
       ('ded_misc', 'Дед: отдельные фразы'), ('ded_kviz', 'Квиз Деда (Матч дня и двор)'), ('ded_den', 'Матч дня: слово Деда на итоге'), ('ded_ned', 'Экран недели: слово Деда'), ('ded_inner', 'Внутренний лёд: слова Деда'),
       ('ded_ledalt', 'Сравнение: крики со скамейки спокойнее'), ('ded_tyded', 'Проба: «Ты теперь Дед», рассказчик голосом Деда')]
rows = []
for l in m['lines']:
    if l.get('status', 'нет') == 'нет':
        continue
    sec = next((k for k, _ in SEC if l['id'].startswith(k + '_')), 'ded_misc')
    rows.append({'id': l['id'], 'sec': sec, 'who': l['who'], 'text': l['text'], 'where': l['where'], 'file': l['file'], 'st': l['status'],
                 'f0': l.get('f0'), 'dev': l.get('f0_dev'), 'dur': l.get('dur'), 'note': l.get('note', ''), 'tag': l.get('tag', ''), 'also': l.get('also', []),
                 'v': l.get('attempts', 1)})
left = [{'who': l['who'], 'text': l['text'], 'where': l['where']} for l in m['lines'] if l.get('status', 'нет') == 'нет']
data = {'rows': rows, 'sec': SEC, 'skipped': m.get('skipped', []), 'left': left, 'made': time.strftime('%d.%m.%Y %H:%M'), 'ref': m['meta'].get('ref_f0', {})}
PAGE = r'''<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Послушать озвучку</title>
<style>
:root{--bg:#10141f;--card:#1a2233;--line:#2c3a55;--ink:#e8eef7;--dim:#9fb0c8;--acc:#2ce8f5;--warn:#feae34;--bad:#ff6b6b;--ok:#63c74d}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:16px 16px 140px}
h1{font-size:24px;margin:8px 0 4px}h2{font-size:18px;margin:26px 0 4px;color:var(--acc)}h3{font-size:14px;margin:16px 0 6px;color:var(--dim);font-weight:600}
p{margin:6px 0}.dim{color:var(--dim);font-size:14px}
.bar{position:sticky;top:0;z-index:5;background:var(--bg);padding:8px 0;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px 12px;cursor:pointer}
button:hover{border-color:var(--acc)}button.on{background:var(--acc);color:#10141f;border-color:var(--acc)}
.row{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:8px 0;display:grid;grid-template-columns:52px 1fr;gap:10px}
.row.play{border-color:var(--acc)}.row.mark{border-color:var(--warn)}
.pl{width:48px;height:48px;border-radius:50%;font-size:18px;padding:0}
.tx{font-size:17px}.meta{font-size:13px;color:var(--dim);margin-top:2px;overflow-wrap:anywhere}
.b{display:inline-block;border-radius:6px;padding:0 6px;font-size:12px;margin-right:6px;border:1px solid var(--line)}
.b.ok{color:var(--ok)}.b.re{color:var(--warn)}.b.bad{color:var(--bad);border-color:var(--bad)}
label.ck{display:inline-flex;gap:6px;align-items:center;margin-top:8px;font-size:15px;cursor:pointer}
input[type=checkbox]{width:20px;height:20px}
input[type=text]{width:100%;margin-top:6px;font:inherit;color:var(--ink);background:#0c101a;border:1px solid var(--line);border-radius:8px;padding:8px}
textarea{width:100%;min-height:180px;font:14px/1.4 ui-monospace,monospace;color:var(--ink);background:#0c101a;border:1px solid var(--line);border-radius:8px;padding:8px}
.foot{position:fixed;left:0;right:0;bottom:0;background:#0c101a;border-top:1px solid var(--line);padding:10px 16px}
.foot div{max-width:860px;margin:0 auto;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
details{margin:10px 0}summary{cursor:pointer;color:var(--acc)}
@media(max-width:520px){.tx{font-size:16px}}
</style></head><body><main>
<h1>Озвучка игры: Дед и Малой</h1>
<p class="dim">Черновик на прослушивание, в игру пока не встроено. Собрано __MADE__. Нажмите ▶ у реплики. Не нравится: поставьте галку «перезаписать» и, если хочется, напишите почему. Внизу кнопка соберёт все пометки в текст: скопируйте и пришлите его мне. Пометки хранятся только в этом браузере.</p>
<p class="dim">Я звук не слышу. Проверено программой: все слова на месте (распознавание), высота голоса рядом с утверждённым Дедом из роликов, громкость ровная. Интонацию, возраст голоса и «живость» проверить можете только вы.</p>
<div class="bar"><button id="fAll" class="on">Все</button><button id="fBad">Сначала спорные</button><button id="fDed">Только Дед</button><button id="fKid">Только Малой</button><button id="stop">■ Стоп</button><span class="dim" id="cnt"></span></div>
<div id="list"></div>
<details><summary>Что не записано и почему</summary><div id="skip"></div></details>
<h2>Пометки</h2>
<p class="dim">Нажмите «Собрать пометки», потом «Скопировать».</p>
<textarea id="out" readonly placeholder="Здесь появится текст с вашими пометками"></textarea>
</main>
<div class="foot"><div><button id="collect">Собрать пометки</button><button id="copy">Скопировать</button><span class="dim" id="msg"></span></div></div>
<script>
var D = __DATA__;
var KEY = 'sezon-ozvuchka-ru-1', marks = {};
try { marks = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { marks = {}; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(marks)); } catch (e) {} }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var A = new Audio(), cur = null, queue = [];
function stop() { A.pause(); if (cur) { var r = document.getElementById('r-' + cur); if (r) { r.classList.remove('play'); r.querySelector('.pl').textContent = '▶'; } } cur = null; queue = []; }
function play(id) { var r = D.rows.filter(function (x) { return x.id === id; })[0]; if (!r) return; var q = queue; stop(); queue = q; cur = id; A.src = r.file; A.play().catch(function () { document.getElementById('msg').textContent = 'Файл не найден: ' + r.file; });
  var el = document.getElementById('r-' + id); if (el) { el.classList.add('play'); el.querySelector('.pl').textContent = '■'; } }
A.addEventListener('ended', function () { var q = queue; stop(); if (q.length) { queue = q.slice(1); play(q[0]); var el = document.getElementById('r-' + q[0]); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
var filt = 'all';
function badge(r) { var c = r.st === 'ok' ? 'ok' : r.st === 'перезаписано' ? 're' : 'bad', t = r.st === 'ok' ? 'с первой записи' : r.st === 'перезаписано' ? 'перезаписано, попыток: ' + r.v : 'спорная: послушайте'; return '<span class="b ' + c + '">' + t + '</span>'; }
function draw() {
  var h = '', n = 0, rows = D.rows.filter(function (r) { return filt === 'ded' ? r.who === 'ded' : filt === 'kid' ? r.who === 'maloy' : filt === 'bad' ? true : true; });
  if (filt === 'bad') rows = rows.filter(function (r) { return r.st !== 'ok' && r.st !== 'перезаписано'; }).concat(rows.filter(function (r) { return r.st === 'перезаписано'; }), rows.filter(function (r) { return r.st === 'ok'; }));
  var lastS = '', lastW = '';
  rows.forEach(function (r) {
    n++;
    if (filt !== 'bad') {
      if (r.sec !== lastS) { lastS = r.sec; lastW = ''; var t = D.sec.filter(function (s) { return s[0] === r.sec; })[0]; h += '<h2>' + esc(t ? t[1] : r.sec) + ' <button data-all="' + r.sec + '">▶ подряд</button></h2>'; }
      if (r.where !== lastW) { lastW = r.where; h += '<h3>' + esc(r.where) + '</h3>'; }
    }
    var mk = marks[r.id] || {};
    h += '<div class="row' + (mk.on ? ' mark' : '') + '" id="r-' + r.id + '"><button class="pl" data-p="' + r.id + '" aria-label="Слушать">▶</button><div><div class="tx">' + esc(r.text) + '</div>' +
      '<div class="meta">' + badge(r) + (r.who === 'ded' ? 'Дед' : 'Малой') + (r.f0 ? ' · высота ' + Math.round(r.f0) + ' Гц' + (r.dev != null ? ' (' + (r.dev > 0 ? '+' : '') + r.dev + '% к эталону)' : '') : '') + (r.dur ? ' · ' + r.dur + ' с' : '') + ' · подача: ' + esc(r.tag) + '<br>' + esc(r.id) + (filt === 'bad' ? ' · ' + esc(r.where) : '') + (r.note ? '<br>Замечание программы: ' + esc(r.note) : '') + (r.also && r.also.length ? '<br>Та же реплика звучит ещё: ' + esc(r.also.map(function (a) { return a.split(' | ')[0]; }).join('; ')) : '') + '</div>' +
      '<label class="ck"><input type="checkbox" data-c="' + r.id + '"' + (mk.on ? ' checked' : '') + '> перезаписать</label><input type="text" data-n="' + r.id + '" placeholder="Что не так (не обязательно)" value="' + esc(mk.note || '') + '"></div></div>';
  });
  document.getElementById('list').innerHTML = h; document.getElementById('cnt').textContent = 'реплик: ' + n + ', спорных: ' + D.rows.filter(function (r) { return r.st !== 'ok' && r.st !== 'перезаписано'; }).length;
}
document.getElementById('list').addEventListener('click', function (e) { var t = e.target; if (t.dataset.p) { if (cur === t.dataset.p) stop(); else { queue = []; play(t.dataset.p); } } if (t.dataset.all) { var ids = D.rows.filter(function (r) { return r.sec === t.dataset.all && (filt === 'all' || (filt === 'ded' ? r.who === 'ded' : r.who === 'maloy')); }).map(function (r) { return r.id; }); stop(); queue = ids.slice(1); play(ids[0]); } });
document.getElementById('list').addEventListener('change', function (e) { var t = e.target; if (t.dataset.c) { marks[t.dataset.c] = marks[t.dataset.c] || {}; marks[t.dataset.c].on = t.checked; document.getElementById('r-' + t.dataset.c).classList.toggle('mark', t.checked); save(); } });
document.getElementById('list').addEventListener('input', function (e) { var t = e.target; if (t.dataset.n) { marks[t.dataset.n] = marks[t.dataset.n] || {}; marks[t.dataset.n].note = t.value; if (t.value && !marks[t.dataset.n].on) { marks[t.dataset.n].on = true; var c = document.querySelector('[data-c="' + t.dataset.n + '"]'); if (c) c.checked = true; document.getElementById('r-' + t.dataset.n).classList.add('mark'); } save(); } });
[['fAll', 'all'], ['fBad', 'bad'], ['fDed', 'ded'], ['fKid', 'kid']].forEach(function (p) { document.getElementById(p[0]).onclick = function () { filt = p[1]; ['fAll', 'fBad', 'fDed', 'fKid'].forEach(function (i) { document.getElementById(i).classList.toggle('on', i === p[0]); }); stop(); draw(); }; });
document.getElementById('stop').onclick = stop;
document.getElementById('collect').onclick = function () {
  var L = [], k = 0; D.rows.forEach(function (r) { var mk = marks[r.id]; if (mk && mk.on) { k++; L.push(k + '. ' + r.id + ' (' + (r.who === 'ded' ? 'Дед' : 'Малой') + ')\n   «' + r.text + '»\n   ' + (mk.note ? 'Что не так: ' + mk.note : 'Перезаписать, без пояснения')); } });
  document.getElementById('out').value = k ? 'Озвучка игры, пометки на перезапись (' + k + ' из ' + D.rows.length + ', страница от ' + D.made + '):\n\n' + L.join('\n\n') : 'Пометок нет: всё прослушанное устраивает (страница от ' + D.made + ', реплик ' + D.rows.length + ').';
  document.getElementById('out').scrollIntoView({ behavior: 'smooth' }); document.getElementById('msg').textContent = k ? 'Собрано пометок: ' + k : 'Пометок нет';
};
document.getElementById('copy').onclick = function () { var o = document.getElementById('out'); if (!o.value) document.getElementById('collect').onclick(); o.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (navigator.clipboard) navigator.clipboard.writeText(o.value).then(function () { document.getElementById('msg').textContent = 'Скопировано'; }, function () {}); if (ok) document.getElementById('msg').textContent = 'Скопировано'; };
var sk = ''; if (D.left.length) { sk += '<h3>Ещё не записано (' + D.left.length + ')</h3>'; D.left.forEach(function (s) { sk += '<p class="dim">' + (s.who === 'ded' ? 'Дед' : 'Малой') + ': «' + esc(s.text) + '» · ' + esc(s.where) + '</p>'; }); }
sk += '<h3>Не записывается заранее (' + D.skipped.length + ')</h3>'; D.skipped.forEach(function (s) { sk += '<p class="dim">' + (s.who === 'ded' ? 'Дед' : 'Малой') + ': «' + esc(s.text) + '» · ' + esc(s.where) + '. Причина: ' + esc(s.why) + '</p>'; });
document.getElementById('skip').innerHTML = sk;
draw();
</script></body></html>
'''
out = PAGE.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/')).replace('__MADE__', data['made'])
assert '\u2014' not in out
open(os.path.join(ROOT, 'poslushat.html'), 'w', encoding='utf-8').write(out)
print('poslushat.html: реплик', len(rows), 'не записано', len(left))
