// Тонкая обёртка для Яндекс Cloud Functions + YDB (регион «Россия»). CommonJS: так функция запускается без настроек.
// Вход: API Gateway (все адреса /v1/... ведут в эту функцию) и таймер (обмен со вторым регионом, уборка).
// Переменные окружения функции: REGION=ru, PEER_REGION=na, PEER_URL, ORIGINS, PUBLIC_URL, YDB_ENDPOINT, YDB_DATABASE.
// MEASURE=1 (только на время замеров): в ответ добавляется заголовок x-ydb-ru, сколько единиц запроса YDB ушло на этот вызов.
// POST /v1/subscribe-ru: подписка с сайта в Unisender (subscribe-ru.mjs), ключ UNISENDER_API_KEY тоже из Lockbox.
// Секреты AUTH_SECRET, SYNC_SECRET, ADMIN_SECRET приходят из Lockbox (в настройках функции), в коде и в репозитории их нет.
// Выложено и проверено 18 декабря 2026: DEPLOY-LOG-yandex-18dec.md. Проверка после выкладки: node tools/smoke.mjs https://адрес.

let boot = null, store = null;
async function start() {
  const { createService } = await import('../../core/service.mjs');
  const { ydbStore } = await import('./store-ydb.mjs');
  const ydb = require('ydb-sdk'), { metadataTokenService } = require('./metadata-token.js');
  const env = process.env;
  const driver = new ydb.Driver({ endpoint: env.YDB_ENDPOINT, database: env.YDB_DATABASE, authService: new ydb.MetadataAuthService(metadataTokenService()) });
  if (!(await driver.ready(10000))) throw new Error('YDB не отвечает');
  // сосед задан, только если PEER_URL это настоящий адрес https (как в обёртке Cloudflare): пусто или заготовка значит работать одному
  const peerUrl = /^https:\/\/[a-z0-9][a-z0-9.-]*\.[a-z0-9-]+(:\d+)?(\/[\x21-\x7e]*)?$/i.test(String(env.PEER_URL || '').trim()) ? String(env.PEER_URL).trim().replace(/\/+$/, '') : '';
  const peer = peerUrl && env.PEER_REGION ? {
    name: env.PEER_REGION,
    // «fetch failed» сам по себе ничего не говорит: причину (cause) дописываем, она видна в admin/cron и в журнале
    send: async (body, headers) => {
      try { const r = await fetch(peerUrl + '/v1/sync', { method: 'POST', headers, body, signal: AbortSignal.timeout(20000) }); return r.text(); }
      catch (e) { const c = e && e.cause; throw new Error(String((e && e.message) || e) + (c ? ': ' + (c.code || '') + ' ' + (c.message || c) : '')); }
    }
  } : null;
  return createService({
    store: (store = ydbStore(driver, ydb)), region: env.REGION || 'ru', peer,
    secrets: { auth: env.AUTH_SECRET, sync: env.SYNC_SECRET, admin: env.ADMIN_SECRET },
    config: { origins: String(env.ORIGINS || '*').split(',').map((x) => x.trim()).filter(Boolean), ...(env.PUBLIC_URL ? { publicUrl: env.PUBLIC_URL } : {}) },
    onError: (e) => console.error('matchday', (e && e.stack) || e)
  });
}

module.exports.handler = async function (event) {
  if (!boot) boot = start().catch((e) => { boot = null; throw e; });
  const svc = await boot; store.ru = 0;
  // таймер: у события нет httpMethod, есть messages
  if (!event || (!event.httpMethod && event.messages)) { const out = await svc.cron(); return { statusCode: 200, body: JSON.stringify(out) }; }
  const headers = {}; for (const k of Object.keys(event.headers || {})) headers[k.toLowerCase()] = event.headers[k];
  let body = event.body || ''; if (event.isBase64Encoded && body) body = Buffer.from(body, 'base64').toString('utf8');
  const proxy = event.pathParams && (event.pathParams.proxy || event.pathParams.path);
  const path = proxy ? '/v1/' + String(proxy).replace(/^\/?(v1\/)?/, '') : event.path || event.url || '/';
  const ip = (event.requestContext && event.requestContext.identity && event.requestContext.identity.sourceIp) || headers['x-forwarded-for'] || '';
  const req = { method: event.httpMethod, path: String(path).split('?')[0], query: event.queryStringParameters || {}, headers, body, ip: String(ip).split(',')[0].trim(), country: '' };
  // подписка на русское письмо о выходе с edgeseason.com (без капчи Unisender): отдельный обработчик, ядро «Матча дня» его не видит
  if (/^\/v1\/subscribe-ru\/?$/.test(req.path)) {
    const { subscribeRu } = await import('./subscribe-ru.mjs');
    const r = await subscribeRu(req, { store });
    return { statusCode: r.status, headers: r.headers, body: r.body == null ? '' : JSON.stringify(r.body), isBase64Encoded: false };
  }
  const res = await svc.handle(req);
  if (process.env.MEASURE === '1') { res.headers['x-ydb-ru'] = String(store.ru); res.headers['access-control-expose-headers'] = 'x-ydb-ru'; }
  return { statusCode: res.status, headers: res.headers, body: res.body == null ? '' : JSON.stringify(res.body), isBase64Encoded: false };
};
