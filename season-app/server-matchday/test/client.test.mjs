import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { world, result, clock, MIN } from './helpers.mjs';
const { dnServerMake } = createRequire(import.meta.url)('../client/dn-server-sketch.js');

const D17 = 20261217;
// «сеть» для наброска клиента: вместо интернета запрос идёт прямо в ядро сервера. Адрес можно «уронить»
function net(map, down) {
  return async (url, init) => {
    const u = new URL(url), w = map[u.origin]; if (!w || down.has(u.origin)) throw new Error('нет связи');
    const headers = {}; for (const k of Object.keys(init.headers || {})) headers[k.toLowerCase()] = init.headers[k];
    const r = await w.svc.handle({ method: init.method, path: u.pathname, query: Object.fromEntries(u.searchParams), headers, body: init.body || '', ip: '9.9.9.9' });
    return { status: r.status, json: async () => r.body };
  };
}
const phone = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const tick = () => new Promise((r) => setTimeout(r, 5));

test('набросок клиента: сам записывается, берёт пропуск, шлёт итог, читает таблицу', async () => {
  const now = clock(), ru = await world({ region: 'ru', now }), down = new Set(); let updates = 0;
  const srv = dnServerMake({ urls: ['https://ru.test'], storage: phone(), fetch: net({ 'https://ru.test': ru }, down), lang: 'ru', nick: 'Малой', onUpdate: () => updates++ });
  assert.equal(srv.ready, true); assert.equal(srv.table(D17), null, 'пока ответа нет, таблицы нет');
  assert.ok((await srv.start(D17)).start); now.add(5 * MIN);
  const r = await srv.send(result(D17, 250, 200, 230)); assert.equal(r.ok, true); assert.equal(r.counted, true); assert.equal(srv.state().waiting, 0); assert.equal(srv.state().nick, 'Малой');
  let rows = null; for (let i = 0; i < 100 && !(rows && rows.length); i++) { rows = srv.table(D17); await tick(); } assert.deepEqual(rows.map((x) => [x.n, x.total, x.me]), [['Малой', 680, true]]); assert.equal(srv.info(D17).me.rank, 1); assert.ok(updates > 0);
});

test('набросок клиента: первый адрес не отвечает, работает второй; сети нет совсем: итог ждёт в телефоне и уходит потом', async () => {
  const now = clock(), ru = await world({ region: 'ru', now }), na = await world({ region: 'na', now }), down = new Set(['https://ru.test']), store = phone();
  const make = () => dnServerMake({ urls: ['https://ru.test', 'https://na.test'], storage: store, fetch: net({ 'https://ru.test': ru, 'https://na.test': na }, down), timeout: 200 });
  let srv = make(); assert.ok((await srv.start(D17)).start, 'пропуск выдал второй регион'); now.add(5 * MIN);
  down.add('https://na.test'); const r = await srv.send(result(D17, 100, 100, 0)); assert.equal(r.error, 'net'); assert.equal(srv.state().waiting, 1);
  // игру закрыли и открыли: очередь на месте. Россия поднялась, итог ушёл туда, и пропуск от Америки там подошёл
  down.clear(); srv = make(); assert.equal(srv.state().waiting, 1); const again = await srv.flush(); assert.equal(again.ok, true); assert.equal(again.counted, true); assert.equal(srv.state().waiting, 0);
  assert.equal((await ru.store.getResult(D17, srv.state().pid)).total, 200); assert.equal(await na.store.getResult(D17, srv.state().pid), null);
});

test('набросок клиента: друзья, команда, удаление данных', async () => {
  const now = clock(), ru = await world({ region: 'ru', now }), f = net({ 'https://ru.test': ru }, new Set());
  const a = dnServerMake({ urls: ['https://ru.test'], storage: phone(), fetch: f, nick: 'Малой' }), b = dnServerMake({ urls: ['https://ru.test'], storage: phone(), fetch: f, nick: 'Штанга' });
  const inv = await a.invite(); assert.equal((await b.accept(inv.code)).friend.nick, 'Малой'); assert.equal((await a.friends()).friends[0].nick, 'Штанга');
  const team = (await a.teamCreate('Двор')).team; assert.equal((await b.teamJoin(team.code)).team.members, 2); assert.equal((await b.teams()).teams[0].name, 'Двор');
  assert.equal((await b.nick('жопа')).error, 'nick_bad'); assert.equal((await b.nick('Штанга 2')).nick, 'Штанга 2');
  assert.equal((await a.erase()).deleted, true); assert.equal(a.state().pid, ''); assert.equal((await b.friends()).friends.length, 0);
  // после удаления игра может начать с чистого листа: новый номер устройства, новый игрок
  assert.match((await a.me()).pid, /^p/);
});
