// Тонкая обёртка для Cloudflare Workers + D1 (регион «Северная Америка и мир»).
// Вся логика в core/. Здесь только: достать запрос, отдать ответ, расписание.
// Настройки (wrangler.toml, раздел [vars]): REGION, PEER_REGION, PEER_URL, ORIGINS, PUBLIC_URL.
// Секреты (wrangler secret put ...): AUTH_SECRET, SYNC_SECRET, ADMIN_SECRET. В репозитории секретов нет.

import { createService } from '../../core/service.mjs';
import { sqlStore, d1Db } from '../../core/store-sql.mjs';

let cached = null;
function service(env) {
  if (cached && cached.env === env) return cached.svc;
  // сосед считается заданным, только если PEER_URL это настоящий адрес https. Пусто или заготовка из образца
  // («https://АДРЕС-...»): сервер работает один, расписание делает только уборку и не стучится в никуда
  const peerUrl = /^https:\/\/[a-z0-9][a-z0-9.-]*\.[a-z0-9-]+(:\d+)?(\/[\x21-\x7e]*)?$/i.test(String(env.PEER_URL || '').trim()) ? String(env.PEER_URL).trim().replace(/\/+$/, '') : '';
  const peer = peerUrl && env.PEER_REGION ? {
    name: env.PEER_REGION,
    send: async (body, headers) => { const r = await fetch(peerUrl + '/v1/sync', { method: 'POST', headers, body, signal: AbortSignal.timeout(20000) }); return r.text(); }
  } : null;
  const svc = createService({
    store: sqlStore(d1Db(env.DB)), region: env.REGION || 'na', peer,
    secrets: { auth: env.AUTH_SECRET, sync: env.SYNC_SECRET, admin: env.ADMIN_SECRET },
    config: { origins: String(env.ORIGINS || '*').split(',').map((x) => x.trim()).filter(Boolean), ...(env.PUBLIC_URL ? { publicUrl: env.PUBLIC_URL } : {}) },
    onError: (e) => console.error('matchday', e && e.stack || e)
  });
  cached = { env, svc }; return svc;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), headers = {}; for (const [k, v] of request.headers) headers[k.toLowerCase()] = v;
    const len = Number(headers['content-length'] || 0); if (len > 4e6) return new Response('{"error":"too_big"}', { status: 413 });
    const body = request.method === 'POST' ? await request.text() : '';
    const res = await service(env).handle({
      method: request.method, path: url.pathname, query: Object.fromEntries(url.searchParams), headers, body,
      ip: headers['cf-connecting-ip'] || '', country: (request.cf && request.cf.country) || ''
    });
    return new Response(res.body == null ? null : JSON.stringify(res.body), { status: res.status, headers: res.headers });
  },
  // расписание из wrangler.toml: обмен со вторым регионом и уборка
  async scheduled(event, env, ctx) { ctx.waitUntil(service(env).cron()); }
};
