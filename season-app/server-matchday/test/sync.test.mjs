import test from 'node:test';
import assert from 'node:assert/strict';
import { world, result, play, clock, MIN, HOUR, DAY, SYNC, ADMIN } from './helpers.mjs';
import { FLAG } from '../core/service.mjs';
import * as sign from '../core/sign.mjs';

const D17 = 20261217;

// два региона с общими часами и «проводом» между ними, который тест может выдернуть. Россия на памяти, Америка на SQLite: заодно сверяем оба хранилища
async function two(config = {}) {
  const now = clock(), link = { up: true, calls: 0 }, R = {};
  const peer = (name) => ({ name, send: async (body, headers) => { link.calls++; if (!link.up) throw new Error('нет связи'); const r = await R[name].svc.handle({ method: 'POST', path: '/v1/sync', headers, body }); return JSON.stringify(r.body); } });
  R.ru = await world({ region: 'ru', kind: 'memory', now, peer: peer('na'), config });
  R.na = await world({ region: 'na', kind: 'sqlite', now, peer: peer('ru'), config });
  const tab = async (w, p, scope = 'world', extra = '') => (await w.call('GET', 'day/table?day=' + D17 + '&scope=' + scope + extra, null, p.token)).body;
  const short = (t) => t.rows.map((r) => [r.rank, r.n, r.total]);
  return { now, link, ru: R.ru, na: R.na, tab, short };
}

test('обмен: результаты двух регионов сходятся в одну мировую таблицу, начать обмен может любая сторона', async () => {
  const { ru, na, tab, short } = await two(), a = await ru.player('Малой'), b = await ru.player('Штанга'), k = await na.player('Kiddo', { country: 'US' }), m = await na.player('Maple', { country: 'CA' });
  await play(ru, a, D17, 250, 200, 230); await play(ru, b, D17, 100, 100, 0); await play(na, k, D17, 300, 300, 400); await play(na, m, D17, 250, 200, 230);
  assert.equal((await tab(ru, a)).count, 2); assert.equal((await tab(na, k)).count, 2);
  const r = await na.svc.syncRun(); assert.equal(r.ok, true); assert.ok(r.sent >= 4 && r.got >= 4);   // начала Америка, но данные ушли в обе стороны
  const want = [[1, 'Kiddo', 1000], [2, 'Малой', 680], [2, 'Maple', 680], [4, 'Штанга', 200]];
  assert.deepEqual(short(await tab(ru, a)), want); assert.deepEqual(short(await tab(na, k)), want);
  assert.equal((await tab(ru, a)).me.rank, 2); assert.equal((await tab(na, m)).me.rank, 2); assert.equal((await tab(ru, a, 'country')).count, 2); assert.equal((await tab(na, k, 'country')).count, 1);
  // повторный обмен ничего не меняет и ничего не шлёт
  const again = await ru.svc.syncRun(); assert.deepEqual([again.ok, again.sent, again.got], [true, 0, 0]); assert.deepEqual(short(await tab(ru, a)), want);
});

test('один регион недоступен: второй работает, после связи журнал догоняет', async () => {
  const { ru, na, link, tab, short, now } = await two(), a = await ru.player('Малой'), k = await na.player('Kiddo', { country: 'US' });
  await ru.svc.syncRun(); link.up = false;
  await play(ru, a, D17, 250, 200, 230); await play(na, k, D17, 300, 300, 400);
  const fail = await ru.svc.syncRun(); assert.equal(fail.ok, false); assert.match(fail.why, /нет связи/);
  assert.equal((await ru.svc.cron()).sync.ok, false, 'расписание не падает, когда соседа нет');
  // каждый регион продолжает принимать игроков и показывать свою часть таблицы
  const b = await ru.player('Штанга'); await play(ru, b, D17, 100, 100, 0); assert.deepEqual(short(await tab(ru, a)), [[1, 'Малой', 680], [2, 'Штанга', 200]]); assert.deepEqual(short(await tab(na, k)), [[1, 'Kiddo', 1000]]);
  now.add(6 * HOUR); await ru.svc.cleanup(); await na.svc.cleanup();   // уборка за время простоя не теряет несданный журнал
  link.up = true; assert.equal((await na.svc.syncRun()).ok, true);
  const want = [[1, 'Kiddo', 1000], [2, 'Малой', 680], [3, 'Штанга', 200]]; assert.deepEqual(short(await tab(ru, a)), want); assert.deepEqual(short(await tab(na, k)), want);
});

test('дубли: один игрок отправил день в оба региона, остаётся более ранний результат, счётчики мест не двоятся', async () => {
  const { ru, na, link, tab, now } = await two(), a = await ru.player('Малой'); link.up = false;
  await play(ru, a, D17, 100, 100, 0);                           // сначала в России
  now.add(10 * MIN); assert.equal((await play(na, a, D17, 300, 300, 400)).body.ok, true, 'Америка про первый результат ещё не знает и принимает второй');
  link.up = true; await ru.svc.syncRun();
  for (const w of [ru, na]) { const t = await tab(w, a); assert.equal(t.count, 1); assert.equal(t.rows[0].total, 200, 'в зачёт идёт первая попытка'); assert.equal(t.me.rank, 1); assert.deepEqual(await w.store.histGet(D17, 'W'), [[200, 1]]); }
  // то же самое, но обмен начинает другая сторона и записи приходят повторно: итог тот же
  await na.store.setState('sync:in:ru', 0); await ru.store.setState('sync:in:na', 0); await ru.store.setState('sync:out:na', 0); await na.store.setState('sync:out:ru', 0);
  assert.equal((await na.svc.syncRun()).ok, true); for (const w of [ru, na]) { assert.deepEqual(await w.store.histGet(D17, 'W'), [[200, 1]]); assert.equal((await w.store.getResult(D17, a.pid)).total, 200); }
});

test('игрок записан в одном регионе, а играет через другой: пропуск подходит, ник приезжает обменом', async () => {
  const { ru, na, tab } = await two(), a = await ru.player('Малой');
  assert.equal((await play(na, a, D17, 250, 200, 230)).body.ok, true);
  assert.match((await tab(na, a)).rows[0].n, /^Игрок \d{4}$/, 'до обмена Америка ника не знает');
  await na.svc.syncRun(); assert.equal((await tab(na, a)).rows[0].n, 'Малой'); assert.equal((await tab(ru, a)).rows[0].n, 'Малой'); assert.equal((await tab(ru, a)).rows[0].c, 'RU');
});

test('ник сменили в обоих регионах: побеждает последняя смена', async () => {
  const { ru, na, now } = await two(), a = await ru.player('Малой'); await ru.svc.syncRun();
  await ru.call('POST', 'nick', { nick: 'Первый' }, a.token); now.add(MIN); await na.call('POST', 'nick', { nick: 'Второй' }, a.token);
  await ru.svc.syncRun(); assert.equal((await ru.store.getPlayer(a.pid)).nick, 'Второй'); assert.equal((await na.store.getPlayer(a.pid)).nick, 'Второй');
});

test('друзья и команда через границу регионов', async () => {
  const { ru, na, tab, short } = await two(), a = await ru.player('Малой'), coach = await ru.player('Тренер'), k = await na.player('Kiddo', { country: 'US' });
  const inv = (await ru.call('POST', 'invite', {}, a.token)).body.code;
  assert.equal((await na.call('POST', 'invite/accept', { code: inv }, k.token)).status, 200, 'ссылка подписана общим секретом, второй регион её понимает без обмена');
  const team = (await ru.call('POST', 'team', { name: 'Грани' }, coach.token)).body.team;
  assert.equal((await na.call('POST', 'team/join', { code: team.code }, k.token)).body.error, 'no_team', 'про команду Америка узнаёт только после обмена');
  await na.svc.syncRun(); assert.equal((await na.call('POST', 'team/join', { code: team.code }, k.token)).body.team.members, 2);
  await play(ru, a, D17, 250, 200, 230); await play(ru, coach, D17, 100, 50, 0); await play(na, k, D17, 300, 300, 400); await ru.svc.syncRun();
  assert.deepEqual(short(await tab(ru, a, 'friends')), [[1, 'Kiddo', 1000], [2, 'Малой', 680]]); assert.deepEqual(short(await tab(na, k, 'friends')), [[1, 'Kiddo', 1000], [2, 'Малой', 680]]);
  assert.deepEqual(short(await tab(ru, coach, 'team', '&team=' + team.id)), [[1, 'Kiddo', 1000], [2, 'Тренер', 150]]); assert.deepEqual(short(await tab(na, k, 'team', '&team=' + team.id)), [[1, 'Kiddo', 1000], [2, 'Тренер', 150]]);
  // дружбу разорвали в Америке: в России она тоже пропадает
  await na.call('POST', 'friends/remove', { pid: a.pid }, k.token); await ru.svc.syncRun(); assert.equal((await ru.call('GET', 'friends', null, a.token)).body.friends.length, 0);
});

test('удаление по запросу и скрытие модератором доходят до второго региона', async () => {
  const { ru, na, tab, short } = await two(), a = await ru.player('Малой'), b = await ru.player('Штанга'), k = await na.player('Kiddo', { country: 'US' });
  await play(ru, a, D17, 250, 200, 230); await play(ru, b, D17, 100, 100, 0); await play(na, k, D17, 300, 300, 400); await ru.svc.syncRun(); assert.equal((await tab(na, k)).count, 3);
  await ru.call('POST', 'me/delete', {}, a.token); await ru.svc.syncRun();
  assert.deepEqual(short(await tab(na, k)), [[1, 'Kiddo', 1000], [2, 'Штанга', 200]]); assert.equal((await na.store.resultsOf(a.pid)).length, 0); assert.equal((await na.store.getPlayer(a.pid)).del, 1);
  assert.equal((await na.call('GET', 'me', null, a.token)).body.error, 'gone', 'стёртый игрок не оживает через второй регион');
  await na.call('POST', 'admin/ban', { pid: k.pid }, null, { headers: { 'x-admin': ADMIN } }); await na.svc.syncRun();
  assert.deepEqual(short(await tab(ru, b)), [[1, 'Штанга', 200]]); assert.equal((await ru.store.getResult(D17, k.pid)).flags & FLAG.HIDDEN, FLAG.HIDDEN);
});

test('обмен защищён подписью: чужой запрос, старый запрос и невозможные очки внутри обмена не проходят', async () => {
  const { ru, na, now } = await two(), a = await ru.player('Малой');
  const send = async (body, secret, ts = now()) => na.svc.handle({ method: 'POST', path: '/v1/sync', body, headers: { 'x-sync-ts': String(ts), 'x-sync-sig': await sign.syncSign(secret, ts, body) } });
  const fake = { day: D17, pid: a.pid, sl: 300, qz: 300, mt: 400, total: 1000, max: 1000, at: now(), upd: now(), flags: 0, country: 'RU', origin: 'ru' };
  const body = JSON.stringify({ v: 1, from: 'ru', to: 'na', have: 0, changes: [{ seq: 1, kind: 'result', data: fake, ts: now() }] });
  assert.equal((await send(body, 'chuzhoj-sekret-0123456789')).body.error, 'sync_sig');
  assert.equal((await send(body, SYNC, now() - 10 * MIN)).body.error, 'sync_time');
  assert.equal((await na.svc.handle({ method: 'POST', path: '/v1/sync', body, headers: {} })).status, 401);
  const tampered = await na.svc.handle({ method: 'POST', path: '/v1/sync', body: body.replace('"total":1000', '"total":1001'), headers: { 'x-sync-ts': String(now()), 'x-sync-sig': await sign.syncSign(SYNC, now(), body) } }); assert.equal(tampered.body.error, 'sync_sig');
  assert.equal(await na.store.getResult(D17, a.pid), null);
  // подпись верная (допустим, один регион взломан), но очки невозможные: запись пропущена, обмен не сломан
  const bad = JSON.stringify({ v: 1, from: 'ru', to: 'na', have: 0, changes: [{ seq: 1, kind: 'result', data: { ...fake, mt: 155, total: 755 }, ts: now() }, { seq: 2, kind: 'result', data: { ...fake, pid: 'p' + 'b'.repeat(15) }, ts: now() }] });
  const r = await send(bad, SYNC); assert.equal(r.status, 200); assert.equal(r.body.applied, 2); assert.equal(await na.store.getResult(D17, a.pid), null); assert.equal((await na.store.getResult(D17, 'p' + 'b'.repeat(15))).total, 1000);
  assert.equal((await send(JSON.stringify({ v: 1, from: 'na', to: 'na', have: 0, changes: [] }), SYNC)).body.error, 'sync_body', 'сам с собой регион не меняется');
});

test('большой журнал уходит порциями', async () => {
  const { ru, na, link, tab } = await two({ syncBatch: 7 }), ps = []; link.up = false;
  for (let i = 0; i < 12; i++) { const p = await ru.player('Игрок ' + (10 + i)); ps.push(p); await play(ru, p, D17, 10 * i, 0, 0); }
  const k = await na.player('Kiddo', { country: 'US' }); await play(na, k, D17, 300, 0, 0);
  link.up = true; link.calls = 0; const r = await ru.svc.syncRun(); assert.equal(r.ok, true); assert.ok(link.calls >= 4, 'порций было несколько: ' + link.calls); assert.equal(r.sent, 24);
  assert.equal((await tab(na, k)).count, 13); assert.equal((await tab(ru, ps[0])).count, 13); assert.equal((await tab(ru, ps[0])).me.rank, 13);
});
