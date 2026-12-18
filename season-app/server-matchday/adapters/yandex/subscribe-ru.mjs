// Подписка на русское письмо о выходе (форма «Подарок первому составу» на edgeseason.com) без проверки «я не робот».
// Сайт шлёт POST /v1/subscribe-ru (почта, поле-ловушка website), функция передаёт адрес в Unisender методом subscribe.
// Письмо-подтверждение (от Деда, с кнопкой) отправляет сам Unisender: double_optin=4, текст письма берётся из настроек списка.
// Переменные функции: UNISENDER_API_KEY (из Lockbox), UNISENDER_LIST_ID (по умолчанию 1, «Сезон. Первый состав RU»),
// SUBSCRIBE_DEBUG=1 (только на время проверки): в ответе заголовки x-debug-ip и x-debug-all со счётчиками частоты.
// SUBSCRIBE_ORIGINS (по умолчанию https://edgeseason.com,https://www.edgeseason.com).
// Ошибки, которые видит человек (плохая почта, слишком часто), идут с кодом 200 и {ok:false}: так браузер не пишет красную ошибку в консоль.
// Почта целиком нигде не пишется в журнал (только маска), IP в базе хранится только как часть хэша.
import { createHash } from 'node:crypto';

const PER_IP = [5, 10 * 60 * 1000];          // не больше 5 запросов с одного IP за 10 минут
const ALL_DAY = [200, 24 * 60 * 60 * 1000];  // не больше 200 подписок в сутки на всех
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

export const mask = (e) => { const s = String(e || ''), i = s.lastIndexOf('@'); return i < 1 ? '***' : s[0] + '***' + s.slice(i); };

function parse(body, type) {
  const t = String(body || '');
  if (/json/i.test(type || '')) { try { const j = JSON.parse(t); return j && typeof j === 'object' ? j : {}; } catch (e) { return null; } }
  const out = {}; for (const [k, v] of new URLSearchParams(t)) out[k] = v; return out;
}

export async function subscribeRu(req, { store, env = process.env, now = Date.now, fetchFn = fetch, log = console } = {}) {
  const origins = String(env.SUBSCRIBE_ORIGINS || 'https://edgeseason.com,https://www.edgeseason.com').split(',').map((x) => x.trim()).filter(Boolean);
  const origin = req.headers.origin || '', allowed = origins.includes(origin);
  const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'Origin' };
  if (allowed) { headers['access-control-allow-origin'] = origin; headers['access-control-allow-methods'] = 'POST, OPTIONS'; headers['access-control-allow-headers'] = 'content-type'; headers['access-control-max-age'] = '86400'; }
  const out = (status, body) => ({ status, headers, body });
  if (req.method === 'OPTIONS') return out(allowed ? 204 : 403, null);
  if (req.method !== 'POST') return out(405, { ok: false, error: 'method' });
  if (!allowed) return out(403, { ok: false, error: 'origin' });
  if (String(req.body || '').length > 2048) return out(413, { ok: false, error: 'too_big' });
  const f = parse(req.body, req.headers['content-type']);
  if (!f) return out(400, { ok: false, error: 'bad_request' });
  if (f.website) return out(200, { ok: true });   // ловушка заполнена: это бот, вежливо молчим
  const email = String(f.email || '').trim();
  if (!email || email.length > 254 || !EMAIL.test(email)) return out(200, { ok: false, error: 'bad_email' });

  const t = now(), ipKey = createHash('sha256').update('subru|' + (req.ip || '')).digest('hex').slice(0, 16);
  for (const [name, [max, win]] of [['subru:ip:' + ipKey, PER_IP], ['subru:all', ALL_DAY]]) {
    const b = Math.floor(t / win), n = await store.rateHit(name, b, (b + 1) * win);
    if (env.SUBSCRIBE_DEBUG === '1') headers['x-debug-' + (name === 'subru:all' ? 'all' : 'ip')] = (name === 'subru:all' ? '' : ipKey + ' ') + n;   // только на время проверки
    if (n > max) { headers['retry-after'] = String(Math.ceil(((b + 1) * win - t) / 1000)); return out(200, { ok: false, error: 'too_many' }); }
  }

  if (!env.UNISENDER_API_KEY) { log.error('subscribe-ru: нет UNISENDER_API_KEY'); return out(503, { ok: false, error: 'not_ready' }); }
  const form = new URLSearchParams({ format: 'json', api_key: String(env.UNISENDER_API_KEY).trim(), list_ids: String(env.UNISENDER_LIST_ID || '1'), 'fields[email]': email, double_optin: '4', overwrite: '0' });
  let j = null;
  try {
    const r = await fetchFn('https://api.unisender.com/ru/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: form.toString(), signal: AbortSignal.timeout(15000) });
    j = await r.json();
  } catch (e) { log.error('subscribe-ru: Unisender не ответил', mask(email), String((e && e.message) || e)); return out(502, { ok: false, error: 'service' }); }
  if (j && j.result && j.result.person_id) { log.log('subscribe-ru: ok', mask(email)); return out(200, { ok: true }); }
  const code = String((j && j.code) || ''), text = String((j && j.error) || '').split(email).join(mask(email));
  log.error('subscribe-ru: Unisender ошибка', mask(email), code, text.slice(0, 200));
  // Unisender сам не принял адрес (например «... is not a valid email address», код invalid_arg)
  if (/not a valid email|invalid email|incorrect email|некоррект/i.test(text) || (code === 'invalid_arg' && /email/i.test(text))) return out(200, { ok: false, error: 'bad_email' });
  return out(502, { ok: false, error: 'service' });
}
