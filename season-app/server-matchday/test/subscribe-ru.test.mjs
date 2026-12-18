// Подписка с сайта (adapters/yandex/subscribe-ru.mjs): проверки без сети, Unisender подменён.
import test from 'node:test';
import assert from 'node:assert/strict';
import { subscribeRu, mask } from '../adapters/yandex/subscribe-ru.mjs';
import { memoryStore } from '../core/store-memory.mjs';

const O = 'https://edgeseason.com';
function setup(reply = { result: { person_id: 7 } }) {
  const calls = [], logs = [];
  const log = { log: (...a) => logs.push(a.join(' ')), error: (...a) => logs.push(a.join(' ')) };
  const fetchFn = async (url, o) => { calls.push({ url, body: new URLSearchParams(o.body) }); return { json: async () => reply }; };
  const ctx = { store: memoryStore(), env: { UNISENDER_API_KEY: 'k'.repeat(20), UNISENDER_LIST_ID: '1' }, fetchFn, log };
  const send = (body, { origin = O, ip = '1.1.1.1', type = 'application/x-www-form-urlencoded', method = 'POST' } = {}) =>
    subscribeRu({ method, headers: { ...(origin ? { origin } : {}), 'content-type': type }, body, ip }, ctx);
  return { calls, logs, send };
}

test('почта уходит в Unisender с двойным подтверждением, ответ ok', async () => {
  const { calls, logs, send } = setup();
  const r = await send('email=ivan.petrov%40mail.ru&website=');
  assert.equal(r.status, 200); assert.deepEqual(r.body, { ok: true }); assert.equal(r.headers['access-control-allow-origin'], O);
  assert.equal(calls.length, 1); assert.equal(calls[0].body.get('fields[email]'), 'ivan.petrov@mail.ru');
  assert.equal(calls[0].body.get('double_optin'), '4'); assert.equal(calls[0].body.get('list_ids'), '1');
  assert.ok(logs.every((l) => !l.includes('ivan.petrov@')), 'почта в журнале только маской');
});
test('JSON тоже принимается, www тоже свой', async () => {
  const { calls, send } = setup();
  const r = await send(JSON.stringify({ email: 'a@yandex.ru' }), { type: 'application/json', origin: 'https://www.edgeseason.com' });
  assert.equal(r.status, 200); assert.equal(calls.length, 1);
});
test('чужой сайт и запрос без Origin не принимаются', async () => {
  const { calls, send } = setup();
  assert.equal((await send('email=a%40yandex.ru', { origin: 'https://evil.example' })).status, 403);
  assert.equal((await send('email=a%40yandex.ru', { origin: '' })).status, 403);
  assert.equal(calls.length, 0);
});
test('ловушка: отвечаем ok и ничего не отправляем', async () => {
  const { calls, send } = setup();
  const r = await send('email=a%40yandex.ru&website=http%3A%2F%2Fspam');
  assert.deepEqual(r.body, { ok: true }); assert.equal(calls.length, 0);
});
test('плохая почта', async () => {
  const { calls, send } = setup();
  for (const e of ['', 'abc', 'a@b', 'a b@c.ru', 'x'.repeat(250) + '@a.ru']) assert.equal((await send('email=' + encodeURIComponent(e))).body.error, 'bad_email');
  assert.equal(calls.length, 0);
});
test('не больше 5 запросов с одного IP за 10 минут', async () => {
  const { send } = setup();
  for (let i = 0; i < 5; i++) assert.equal((await send('email=a' + i + '%40yandex.ru')).status, 200);
  const r = await send('email=z%40yandex.ru'); assert.equal(r.status, 200); assert.ok(r.headers['retry-after']); assert.equal(r.body.error, 'too_many');
  assert.equal((await send('email=z%40yandex.ru', { ip: '2.2.2.2' })).status, 200);
});
test('ошибка Unisender: ответ service, почта в журнале замаскирована', async () => {
  const { logs, send } = setup({ error: 'Something wrong with petya@mail.ru', code: 'unspecified' });
  const r = await send('email=petya%40mail.ru'); assert.equal(r.status, 502); assert.equal(r.body.error, 'service');
  assert.ok(logs.every((l) => !l.includes('petya@')));
});
test('Unisender не принял адрес: ответ bad_email', async () => {
  const { send } = setup({ error: "Error ID:X. DK20190614-01 [This value 'petya@mail.ru' is not a valid email address.]", code: 'invalid_arg' });
  const r = await send('email=petya%40mail.ru'); assert.equal(r.status, 200); assert.equal(r.body.error, 'bad_email');
});
test('предварительный запрос CORS', async () => {
  const { send } = setup();
  const r = await send('', { method: 'OPTIONS' }); assert.equal(r.status, 204); assert.equal(r.headers['access-control-allow-methods'], 'POST, OPTIONS');
  assert.equal(mask('ivan@mail.ru'), 'i***@mail.ru');
});
