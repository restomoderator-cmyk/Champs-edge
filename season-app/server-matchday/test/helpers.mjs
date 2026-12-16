import { readFileSync } from 'node:fs';
import { createService } from '../core/service.mjs';
import { memoryStore } from '../core/store-memory.mjs';
import { sqlStore, nodeSqliteDb } from '../core/store-sql.mjs';
import { codeMake, parseDay } from '../core/rules.mjs';

export const AUTH = 'test-auth-secret-0123456789', SYNC = 'test-sync-secret-0123456789', ADMIN = 'test-admin-secret';
const SCHEMA = readFileSync(new URL('../migrations/d1/0001_init.sql', import.meta.url), 'utf8');

export async function sqliteStore() {
  const { DatabaseSync } = await import('node:sqlite'); const d = new DatabaseSync(':memory:'); d.exec(SCHEMA); return sqlStore(nodeSqliteDb(d));
}
export const STORES = { memory: async () => memoryStore(), sqlite: sqliteStore };

// часы, которые тест двигает сам
export function clock(iso = '2026-12-17T12:00:00Z') { let t = Date.parse(iso); const f = () => t; f.set = (x) => { t = typeof x === 'string' ? Date.parse(x) : x; }; f.add = (ms) => { t += ms; }; return f; }
export const MIN = 60000, HOUR = 3600e3, DAY = 864e5;

export async function world(o = {}) {
  const now = o.now || clock(), store = o.store || (await (STORES[o.kind || 'memory'])());
  const svc = createService({ store, region: o.region || 'ru', now, secrets: { auth: AUTH, sync: SYNC, admin: ADMIN }, config: { boardTtlMs: 0, ...(o.config || {}) }, peer: o.peer });
  let n = 0;
  const call = async (method, path, body, token, extra = {}) => {
    const [p, qs] = path.split('?'), query = Object.fromEntries(new URLSearchParams(qs || ''));
    return svc.handle({ method, path: '/v1/' + p, query, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...(extra.headers || {}) }, body: body == null ? '' : typeof body === 'string' ? body : JSON.stringify(body), ip: extra.ip || '10.0.0.1', country: extra.country });
  };
  // новый игрок: записался и получил пропуск
  const player = async (nick, extra = {}) => {
    const device = 'device-' + String(++n).padStart(4, '0') + '-' + (o.region || 'ru') + '-abcdefgh', r = await call('POST', 'register', { device, nick, ...(extra.body || {}) }, null, extra);
    if (r.status !== 200) throw new Error('register: ' + JSON.stringify(r.body));
    return { device, pid: r.body.pid, token: r.body.pid + '.' + r.body.token, nick: r.body.nick, reg: r.body };
  };
  return { svc, store, now, call, player };
}
// честный результат дня: очки, сумма и код дня, как их собирает игра
export function result(day, sl, qz, mt, more = {}) { return { day, sl, qz, mt, total: sl + qz + mt, max: 1000, code: codeMake(parseDay(day).idx, sl, qz, mt), ...more }; }
// сыграть день по-честному: начать, подождать, отправить
export async function play(w, p, day, sl, qz, mt, more = {}) {
  const s = await w.call('POST', 'day/start', { day }, p.token); if (s.status !== 200) return s;
  w.now.add(5 * MIN); return w.call('POST', 'day/result', result(day, sl, qz, mt, { start: s.body.start, ...more }), p.token);
}
