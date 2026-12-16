import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as R from '../core/rules.mjs';
import { result } from './helpers.mjs';

const DAY = 20261217;

test('очки этапов считаются как в игре', () => {
  assert.equal(R.slPts(0), 0); assert.equal(R.slPts(8000), 300); assert.equal(R.slPts(99999), 300); assert.equal(R.slPts(4000), Math.round(300 * Math.pow(0.5, 0.6)));
  assert.equal(R.qzPts(2400), 300); assert.equal(R.qzPts(9999), 300); assert.equal(R.qzPts(-5), 0); assert.equal(R.qzPts(804), 101);
  assert.equal(R.mtPts(3, 1, 3, 1), 150 + 40 + 90 + 60); assert.equal(R.mtPts(9, 0, 3, 1), 400); assert.equal(R.mtPts(1, 2, 2, 0), 60); assert.equal(R.mtPts(2, 2, 0, 0), 0);
});

test('сверка с игрой: формулы и код дня в daily-next.js те же, что на сервере', (t) => {
  const file = new URL('../../daily-next.js', import.meta.url); if (!existsSync(file)) return t.skip('файла игры рядом нет');
  const src = readFileSync(file, 'utf8');
  // функция в игре: от слова function до следующей function (у dnCodeMake тело в несколько строк)
  const grab = (name) => { const a = src.indexOf('function ' + name + '('); assert.ok(a >= 0, 'в игре не найдена ' + name); let b = src.indexOf('\n', a); if (name === 'dnCodeMake') b = src.indexOf('function dnCodeRead', a); return src.slice(a, b); };
  const abc = /DABC = '([A-Z0-9]{32})'/.exec(readFileSync(new URL('../../fx4-next.js', import.meta.url), 'utf8')); assert.equal(abc && abc[1], R.DABC, 'алфавит кода');
  const mx = /DN_MAX = \{ sl: (\d+), qz: (\d+), mt: (\d+) \}, DN_SLFULL = (\d+), DN_QZK = (\d+)/.exec(src); assert.deepEqual(mx.slice(1).map(Number), [R.MAX.sl, R.MAX.qz, R.MAX.mt, R.SL_FULL, R.QZ_K]);
  const game = new Function('DN_MAX', 'DN_SLFULL', 'DN_QZK', 'DABC', 'dayIdx', [grab('dnSlPts'), grab('dnQzPts'), grab('dnMtPts'), grab('dnCodeMake')].join('\n') + '\nreturn { dnSlPts, dnQzPts, dnMtPts, dnCodeMake };')(R.MAX, R.SL_FULL, R.QZ_K, R.DABC, (k) => R.parseDay(k).idx);
  for (let s = 0; s <= 9000; s += 37) assert.equal(game.dnSlPts(s), R.slPts(s));
  for (let s = 0; s <= 2600; s += 7) assert.equal(game.dnQzPts(s), R.qzPts(s));
  for (let y = 0; y <= 9; y++) for (let r = 0; r <= 9; r++) for (let st = 0; st <= 3; st++) for (const tk of [0, 1]) { const v = game.dnMtPts(y, r, st, tk); assert.equal(v, R.mtPts(y, r, st, tk)); assert.ok(R.MT_VALUES.has(v), 'очки матча ' + v + ' есть в списке допустимых'); }
  for (const [sl, qz, mt] of [[0, 0, 0], [300, 300, 400], [123, 77, 230], [298, 3, 60]]) assert.equal(game.dnCodeMake(DAY, sl, qz, mt), R.codeMake(R.parseDay(DAY).idx, sl, qz, mt));
});

test('код дня: собирается и читается, мусор не читается', () => {
  const idx = R.parseDay(DAY).idx, c = R.codeMake(idx, 285, 140, 230), r = R.codeRead(c);
  assert.match(c, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/); assert.deepEqual(r, { sl5: 57, qz5: 28, mt5: 46, dy: idx % 64 });
  assert.equal(R.codeRead('AAAA-AAAB'), null); assert.equal(R.codeRead(''), null); assert.equal(R.codeRead(c.slice(0, 8) + (c[8] === 'A' ? 'B' : 'A')), null);
});

test('честный результат проходит проверку', () => {
  for (const [sl, qz, mt] of [[0, 0, 0], [300, 300, 400], [211, 164, 230], [57, 300, 90]]) { const v = R.validateResult(result(DAY, sl, qz, mt)); assert.ok(v.ok, JSON.stringify(v)); assert.equal(v.clean.total, sl + qz + mt); }
  assert.ok(R.validateResult({ ...result(DAY, 200, 250, 0), max: 600 }).ok, 'день без матча считается из 600');
});

test('подделка не проходит: границы, сумма, невозможные очки, чужой код', () => {
  const bad = (r, code) => { const v = R.validateResult(r); assert.equal(v.ok, false, JSON.stringify(r)); assert.equal(v.code, code); };
  bad(null, 'bad_body'); bad({ ...result(DAY, 100, 100, 0), day: 20261340 }, 'bad_day'); bad({ ...result(DAY, 100, 100, 0), day: 'завтра' }, 'bad_day');
  bad({ ...result(DAY, 300, 300, 400), sl: 301, total: 1001 }, 'bad_score'); bad({ ...result(DAY, 100, 100, 0), sl: -1, total: 99 }, 'bad_score'); bad({ ...result(DAY, 100, 100, 0), qz: 100.5 }, 'bad_score');
  bad({ ...result(DAY, 100, 100, 230), total: 999 }, 'bad_score');                      // сумма не сходится
  bad({ ...result(DAY, 100, 100, 0), mt: 155, total: 355 }, 'bad_score');               // 155 за матч не бывает
  bad({ ...result(DAY, 100, 100, 230), max: 600 }, 'bad_score');                        // матч закрыт, а очки есть
  bad({ ...result(DAY, 100, 100, 0), max: 5000 }, 'bad_score');
  bad({ ...result(DAY, 100, 100, 230), code: 'AAAA-AAAA' }, 'bad_code');
  bad({ ...result(DAY, 100, 100, 230), code: result(DAY, 300, 300, 400).code }, 'bad_code');     // код от других очков
  bad({ ...result(DAY, 100, 100, 230), code: result(20261227, 100, 100, 230).code }, 'bad_code'); // код от другого дня
  bad({ ...result(DAY, 100, 100, 230), code: undefined }, 'bad_code');
});

test('подробности этапов сверяются с очками', () => {
  const ok = (raw) => assert.ok(R.validateResult(result(DAY, 300, 250, 340, { raw })).ok), bad = (raw, sl = 300, qz = 250, mt = 340) => assert.equal(R.validateResult(result(DAY, sl, qz, mt, { raw })).code, 'bad_raw');
  ok({ sl: { score: 8200, sec: 60, hits: 0, coins: 40 }, qz: { score: 2000, ok: 9, n: 10 }, mt: { you: 3, riv: 1, st: 3, task: 1 } });
  ok({ sl: { score: 9000, sec: 60 } });                                   // этап оборвали: очков меньше, чем даёт счёт, так можно
  bad({ sl: { score: 3000, sec: 60 } });                                  // а больше нельзя
  bad({ qz: { score: 800, ok: 5, n: 10 } });
  bad({ qz: { score: 2000, ok: 11, n: 10 } });
  bad({ qz: { score: 2000, ok: 0, n: 10 } });
  bad({ mt: { you: 1, riv: 3, st: 3, task: 1 } });                        // проиграл, а очки как за победу
  bad({ mt: { you: 3, riv: 1, st: 7, task: 1 } });
  bad('строка');
  assert.deepEqual(R.validateResult(result(DAY, 300, 250, 340, { raw: { sl: { score: 9000, sec: 3 } } })).soft, ['sl_speed']);
});

test('день и часовые пояса: когда день открыт', () => {
  const at = (iso) => Date.parse(iso), G = 24 * 3600e3;
  // 17 декабря начинается раньше всех на островах Лайн (UTC+14): 16 декабря в 10:00 по Гринвичу
  assert.equal(R.dayState(DAY, at('2026-12-16T09:00:00Z'), G), 'early');
  assert.equal(R.dayState(DAY, at('2026-12-16T10:00:00Z'), G), 'open');
  assert.equal(R.dayState(DAY, at('2026-12-17T21:00:00Z'), G), 'open');   // в Москве уже 18-е, но в Америке ещё 17-е
  assert.equal(R.dayState(DAY, at('2026-12-18T11:59:00Z'), G), 'open');   // последний пояс UTC-12
  assert.equal(R.dayState(DAY, at('2026-12-18T13:00:00Z'), G), 'grace');  // день кончился везде, но опоздавших ещё принимаем
  assert.equal(R.dayState(DAY, at('2026-12-19T12:30:00Z'), G), 'closed');
  assert.equal(R.dayState(20261340, 0, G), 'bad');
  // если телефон прислал свой пояс, окно сужается до его суток. Москва UTC+3 (180 минут): 17-е идёт с 21:00 16-го до 21:00 17-го по Гринвичу
  assert.equal(R.dayState(DAY, at('2026-12-16T20:00:00Z'), G, 180), 'early');
  assert.equal(R.dayState(DAY, at('2026-12-16T21:00:00Z'), G, 180), 'open');
  assert.equal(R.dayState(DAY, at('2026-12-17T22:00:00Z'), G, 180), 'grace');
  // Ванкувер UTC-8 (-480): 17-е идёт с 08:00 17-го до 08:00 18-го по Гринвичу
  assert.equal(R.dayState(DAY, at('2026-12-17T07:00:00Z'), G, -480), 'early');
  assert.equal(R.dayState(DAY, at('2026-12-18T07:00:00Z'), G, -480), 'open');
});

test('ключ дня по поясу и сдвиг дня', () => {
  const t = Date.parse('2026-12-31T22:30:00Z');
  assert.equal(R.dayKeyAt(t), 20261231); assert.equal(R.dayKeyAt(t, 180), 20270101); assert.equal(R.dayKeyAt(t, -480), 20261231);
  assert.equal(R.dayShift(20270101, -1), 20261231); assert.equal(R.dayShift(20280228, 1), 20280229); assert.equal(R.parseDay(20270229), null);
});

test('самое короткое честное время растёт с очками', () => {
  assert.equal(R.minSeconds({ sl: 0, qz: 0, mt: 0 }), 0); assert.ok(R.minSeconds({ sl: 300, qz: 300, mt: 400 }) >= 90); assert.ok(R.minSeconds({ sl: 300, qz: 300, mt: 400 }) > R.minSeconds({ sl: 100, qz: 0, mt: 0 }));
});
