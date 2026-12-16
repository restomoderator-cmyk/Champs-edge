// Подписи и пропуска. Только WebCrypto (есть в Workers, в node 20+ и в Яндекс Cloud Functions на node 18+ через globalThis.crypto).
// Секрет живёт только на сервере (настройки платформы). В игре секретов нет: игра хранит выданный ей пропуск.

const enc = new TextEncoder();
const B32 = 'abcdefghjkmnpqrstuvwxyz23456789x'; // 32 знака, без похожих l/1/0/o/i; последний x повторён намеренно: это не кодировка для обратного чтения

function subtle() { const c = globalThis.crypto; if (!c || !c.subtle) throw new Error('нет WebCrypto'); return c.subtle; }
const keys = new Map();
async function key(secret) {
  let k = keys.get(secret); if (!k) { k = await subtle().importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); keys.set(secret, k); }
  return k;
}
export async function hmac(secret, text) { return new Uint8Array(await subtle().sign('HMAC', await key(secret), enc.encode(text))); }
export function b32(bytes, n) { let s = ''; for (let i = 0; i < n; i++) s += B32[bytes[i % bytes.length] & 31]; return s; }
export function hex(bytes, n) { let s = ''; for (let i = 0; i < n; i++) s += (bytes[i] >> 4).toString(16) + (bytes[i] & 15).toString(16); return s; }
export async function tag(secret, text, n = 16) { return b32(await hmac(secret, text), n); }
// сравнение без подсказки по времени
export function same(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

export function randomId(n = 10) { const b = new Uint8Array(n); globalThis.crypto.getRandomValues(b); return b32(b, n); }

// Открытый номер игрока получается из номера устройства. Один и тот же в обоих регионах, потому что секрет общий.
export async function playerId(secret, device) { return 'p' + b32(await hmac(secret, 'pid:' + device), 15); }
export async function playerToken(secret, pid) { return tag(secret, 'tok:' + pid, 26); }

// Пропуск начала дня: «игрок pid начал день day в момент iat». Формат: iat36.подпись
export async function startMake(secret, pid, day, iat) { const t = Math.floor(iat / 1000).toString(36); return t + '.' + await tag(secret, 'start:' + pid + ':' + day + ':' + t, 20); }
export async function startRead(secret, pid, day, token) {
  const m = /^([0-9a-z]{1,9})\.([a-z0-9]{20})$/.exec(String(token || '')); if (!m) return null;
  if (!same(m[2], await tag(secret, 'start:' + pid + ':' + day + ':' + m[1], 20))) return null; return parseInt(m[1], 36) * 1000;
}

// Приглашение в друзья: pid + подпись с номером недели. Живёт текущую неделю и следующую (от 7 до 14 дней), в базе не хранится.
const WEEK = 7 * 864e5;
export async function inviteMake(secret, pid, now) { const w = Math.floor(now / WEEK); return pid.slice(1) + (await tag(secret, 'inv:' + pid + ':' + w, 6)); }
export async function inviteRead(secret, code, now) {
  code = String(code || '').toLowerCase().replace(/[^a-z0-9]/g, ''); if (code.length !== 21) return null; const pid = 'p' + code.slice(0, 15), sig = code.slice(15), w = Math.floor(now / WEEK);
  for (const q of [w, w - 1]) if (same(sig, await tag(secret, 'inv:' + pid + ':' + q, 6))) return { pid, until: (q + 2) * WEEK };
  return null;
}
// Код команды: номер команды + подпись. Не протухает, пока тренер не сменил «поколение» кода (gen).
export async function teamCodeMake(secret, teamId, gen = 0) { return teamId.slice(1) + (await tag(secret, 'team:' + teamId + ':' + gen, 6)); }
export async function teamCodeRead(secret, code) {
  code = String(code || '').toLowerCase().replace(/[^a-z0-9]/g, ''); if (code.length !== 16) return null; return { team: 't' + code.slice(0, 10), sig: code.slice(10) };
}
export async function teamCodeOk(secret, teamId, sig, gen = 0) { return same(sig, await tag(secret, 'team:' + teamId + ':' + gen, 6)); }

// Подпись обмена между регионами: HMAC от времени и тела. Запрос старше 5 минут не принимается.
export async function syncSign(secret, ts, body) { return hex(await hmac(secret, 'sync:' + ts + ':' + body), 32); }
// Ключ для счётчика частоты по адресу: сам адрес не хранится, только его отпечаток с солью дня
export async function ipKey(secret, ip, day) { return tag(secret, 'ip:' + day + ':' + ip, 16); }
