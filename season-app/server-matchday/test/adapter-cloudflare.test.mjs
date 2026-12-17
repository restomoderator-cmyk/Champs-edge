import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../adapters/cloudflare/worker.mjs';
import { result } from './helpers.mjs';
import { dayKeyAt } from '../core/rules.mjs';

// подделка базы D1 поверх SQLite из node: тот же способ вызова, что у Cloudflare (prepare -> bind -> all/run)
async function fakeD1() {
  const { DatabaseSync } = await import('node:sqlite'), d = new DatabaseSync(':memory:'); d.exec(readFileSync(new URL('../migrations/d1/0001_init.sql', import.meta.url), 'utf8'));
  return { prepare: (sql) => ({ bind: (...p) => ({ all: async () => ({ results: d.prepare(sql).all(...p).map((r) => ({ ...r })) }), run: async () => { const r = d.prepare(sql).run(...p); return { meta: { changes: Number(r.changes) } }; } }) }) };
}

test('обёртка Cloudflare: запрос проходит через worker.fetch в ядро и базу, расписание не падает', async () => {
  const env = { DB: await fakeD1(), REGION: 'na', AUTH_SECRET: 'worker-test-secret-0123456789', SYNC_SECRET: 'worker-sync-secret-0123456789', ORIGINS: 'https://edgeseason.com' };
  const req = (method, path, body, tok) => worker.fetch(Object.assign(new Request('https://na.example/v1/' + path, { method, headers: { 'content-type': 'application/json', origin: 'https://edgeseason.com', 'cf-connecting-ip': '1.2.3.4', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: body ? JSON.stringify(body) : undefined }), { cf: { country: 'CA' } }), env);
  const h = await req('GET', 'health'); assert.equal(h.status, 200); assert.equal((await h.json()).region, 'na'); assert.equal(h.headers.get('access-control-allow-origin'), 'https://edgeseason.com');
  const reg = await (await req('POST', 'register', { device: 'worker-device-000000000001', nick: 'Maple' })).json(); assert.equal(reg.country, 'CA', 'страну даёт Cloudflare'); const tok = reg.pid + '.' + reg.token;
  const day = dayKeyAt(Date.now()), sub = await (await req('POST', 'day/result', result(day, 120, 80, 0), tok)).json(); assert.equal(sub.ok, true);
  const tab = await (await req('GET', 'day/table?day=' + day + '&scope=friends', null, tok)).json(); assert.deepEqual(tab.rows.map((r) => [r.n, r.total]), [['Maple', 200]]);
  assert.equal((await req('OPTIONS', 'day/result')).status, 204); assert.equal((await req('GET', 'me')).status, 401);
  let wait = null; await worker.scheduled({}, env, { waitUntil: (p) => { wait = p; } }); const out = await wait; assert.ok(out.cleanup, 'первая уборка прошла'); assert.equal(out.sync, undefined, 'сосед не задан: обмена нет');
});

test('обёртка Cloudflare: пустой PEER_URL или заготовка из образца значит «сосед не задан», расписание в сеть не ходит', async () => {
  const realFetch = globalThis.fetch; let calls = 0; globalThis.fetch = async () => { calls++; throw new Error('в сеть ходить нельзя'); };
  try {
    for (const url of ['', '   ', 'https://АДРЕС-РОССИЙСКОГО-СЕРВЕРА', 'http://ru.example', 'ru.example']) {
      const env = { DB: await fakeD1(), REGION: 'na', PEER_REGION: 'ru', PEER_URL: url, AUTH_SECRET: 'worker-test-secret-0123456789', SYNC_SECRET: 'worker-sync-secret-0123456789' };
      let wait = null; await worker.scheduled({}, env, { waitUntil: (p) => { wait = p; } }); const out = await wait;
      assert.equal(out.sync, undefined, 'обмена нет при PEER_URL = ' + JSON.stringify(url)); assert.ok(out.cleanup);
    }
    assert.equal(calls, 0, 'ни одного запроса наружу');
    const env = { DB: await fakeD1(), REGION: 'na', PEER_REGION: 'ru', PEER_URL: 'https://ru.example.net/', AUTH_SECRET: 'worker-test-secret-0123456789', SYNC_SECRET: 'worker-sync-secret-0123456789' };
    let wait = null; await worker.scheduled({}, env, { waitUntil: (p) => { wait = p; } }); const out = await wait;
    assert.equal(calls, 1, 'с настоящим адресом обмен пробуется'); assert.equal(out.sync.ok, false, 'сосед недоступен: расписание не падает');
  } finally { globalThis.fetch = realFetch; }
});
