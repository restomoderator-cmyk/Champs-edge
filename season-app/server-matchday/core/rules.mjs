// Правила «Матча дня» на сервере. Копия чисел из season-app/daily-next.js: если там меняются очки, менять и здесь (RULES_VERSION).
// Модуль без зависимостей: работает в Cloudflare Workers, в Яндекс Cloud Functions и в node.

export const RULES_VERSION = 1;
export const MAX = { sl: 300, qz: 300, mt: 400 };
export const SL_FULL = 8000;   // DN_SLFULL: счёт слалома, за который дают все 300
export const QZ_K = 8;         // DN_QZK: счёт квиза делится на 8
export const DABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DAY_MS = 864e5;

export function slPts(score) { return Math.round(MAX.sl * Math.pow(Math.min(1, Math.max(0, score) / SL_FULL), 0.6)); }
export function qzPts(score) { return Math.max(0, Math.min(MAX.qz, Math.round(score / QZ_K))); }
export function mtPts(you, riv, st, task) { const win = you > riv; return (win ? 150 + Math.min(5, you - riv) * 20 : 0) + Math.max(0, Math.min(3, st)) * 30 + (task ? 60 : 0); }

// все значения, которые матч вообще может дать: победа (150 + 20 за шайбу разницы, до 5) или 0, звёзды 0..3 по 30, задание 60
export const MT_VALUES = (() => { const s = new Set(); for (const w of [0, 170, 190, 210, 230, 250]) for (let st = 0; st <= 3; st++) for (const t of [0, 60]) s.add(w + st * 30 + t); return s; })();

// ---------- день ----------
// Ключ дня у игры: число ГГГГММДД по часам телефона. Сервер времени телефона не знает, поэтому проверяет,
// что такой день сейчас вообще идёт где-нибудь на Земле (пояса от UTC-12 до UTC+14), плюс запас на позднюю отправку.
export function parseDay(k) {
  k = Number(k); if (!Number.isInteger(k) || k < 20250101 || k > 20991231) return null;
  const y = Math.floor(k / 10000), m = Math.floor(k / 100) % 100, d = k % 100, t = Date.UTC(y, m - 1, d), q = new Date(t);
  if (q.getUTCFullYear() !== y || q.getUTCMonth() !== m - 1 || q.getUTCDate() !== d) return null;
  return { k, y, m, d, utc: t, idx: Math.round(t / DAY_MS) };
}
export function dayKeyAt(ms, tzMin = 0) { const d = new Date(ms + tzMin * 60000); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
export function dayShift(k, n) { const p = parseDay(k); return p ? dayKeyAt(p.utc + n * DAY_MS) : null; }
// окно дня: [начало дня в поясе UTC+14, конец дня в поясе UTC-12]. Если телефон прислал свой пояс (минуты), окно сужается до его суток.
export function dayWindow(k, tzMin) {
  const p = parseDay(k); if (!p) return null;
  if (Number.isFinite(tzMin) && tzMin >= -720 && tzMin <= 840) return { from: p.utc - tzMin * 60000, to: p.utc - tzMin * 60000 + DAY_MS };
  return { from: p.utc - 14 * 3600e3, to: p.utc + DAY_MS + 12 * 3600e3 };
}
// 'early' день ещё нигде не начался, 'open' идёт, 'grace' кончился, но результат ещё принимаем, 'closed' поздно
export function dayState(k, now, graceMs, tzMin) {
  const w = dayWindow(k, tzMin); if (!w) return 'bad';
  const slack = 5 * 60000; // часы телефона и сервера расходятся
  if (now < w.from - slack) return 'early'; if (now <= w.to + slack) return 'open'; if (now <= w.to + graceMs) return 'grace'; return 'closed';
}

// ---------- код дня из 8 знаков (dnCodeMake / dnCodeRead в игре) ----------
function imul(a, b) { return Math.imul(a, b); }
export function codeMake(dayIdx, sl, qz, mt) {
  const v = ((((((dayIdx % 64) + 64) % 64) * 64 + Math.min(60, Math.round(sl / 5))) * 64 + Math.min(60, Math.round(qz / 5))) * 128 + Math.min(80, Math.round(mt / 5)));
  const ck = (imul(v + 7717, 2654435761) >>> 0) % 32768; let n = v * 32768 + ck, s = '';
  for (let i = 0; i < 8; i++) { s = DABC[n % 32] + s; n = Math.floor(n / 32); } return s.slice(0, 4) + '-' + s.slice(4);
}
export function codeRead(s) {
  s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (s.length !== 8) return null; let n = 0;
  for (let i = 0; i < 8; i++) { const q = DABC.indexOf(s[i]); if (q < 0) return null; n = n * 32 + q; }
  const ck = n % 32768, v = Math.floor(n / 32768); if ((imul(v + 7717, 2654435761) >>> 0) % 32768 !== ck) return null;
  const mt5 = v % 128, qz5 = Math.floor(v / 128) % 64, sl5 = Math.floor(v / 8192) % 64, dy = Math.floor(v / 524288) % 64;
  if (sl5 > 60 || qz5 > 60 || mt5 > 80) return null; return { sl5, qz5, mt5, dy };
}

// ---------- проверка результата ----------
const isInt = (x) => Number.isInteger(x);
function fail(code, why) { return { ok: false, code, why }; }

/* res: { day, sl, qz, mt, total, max, code, raw? }
   raw (подробности этапов, по желанию, но с ними проверка строже):
     sl: { score, sec, hits, coins }   qz: { score, ok, n }   mt: { you, riv, st, task }
   Возвращает { ok:true, clean:{...}, soft:[...] } или { ok:false, code, why }.
   soft: мягкие замечания (результат принят, но помечен и не идёт в мировую таблицу). */
export function validateResult(res, opt = {}) {
  if (!res || typeof res !== 'object') return fail('bad_body', 'нет тела запроса');
  const p = parseDay(res.day); if (!p) return fail('bad_day', 'день не похож на дату');
  const sl = res.sl, qz = res.qz, mt = res.mt, total = res.total, max = res.max == null ? 1000 : res.max;
  if (![sl, qz, mt, total, max].every(isInt)) return fail('bad_score', 'очки должны быть целыми числами');
  if (max !== 1000 && max !== 600) return fail('bad_score', 'максимум дня бывает 1000 или 600');
  if (sl < 0 || sl > MAX.sl) return fail('bad_score', 'слалом от 0 до 300');
  if (qz < 0 || qz > MAX.qz) return fail('bad_score', 'квиз от 0 до 300');
  if (mt < 0 || mt > MAX.mt) return fail('bad_score', 'матч от 0 до 400');
  if (max === 600 && mt !== 0) return fail('bad_score', 'матч ещё не открыт, а очки за него есть');
  if (!MT_VALUES.has(mt)) return fail('bad_score', 'таких очков за матч не бывает');
  if (total !== sl + qz + mt) return fail('bad_score', 'сумма не сходится');
  const soft = [];
  // код дня: это не защита (алгоритм лежит в игре), а проверка, что прислала именно игра, а не случайный запрос
  const c = codeRead(res.code);
  if (!c) { if (opt.requireCode !== false) return fail('bad_code', 'код дня не читается'); }
  else {
    if (c.sl5 !== Math.min(60, Math.round(sl / 5)) || c.qz5 !== Math.min(60, Math.round(qz / 5)) || c.mt5 !== Math.min(80, Math.round(mt / 5))) return fail('bad_code', 'код дня не совпал с очками');
    // телефон считает номер дня по своему поясу: у дальних поясов он на единицу меньше или больше
    const want = [p.idx - 1, p.idx, p.idx + 1].map((x) => ((x % 64) + 64) % 64); if (!want.includes(c.dy)) return fail('bad_code', 'код дня от другого дня');
  }
  const raw = res.raw;
  if (raw != null && typeof raw !== 'object') return fail('bad_raw', 'подробности этапов не читаются');
  if (raw && raw.sl) {
    const r = raw.sl; if (!isInt(r.score) || r.score < 0 || r.score > 60000) return fail('bad_raw', 'счёт слалома');
    // этап могли оборвать: тогда засчитано набранное к последней записи, очков может быть меньше, чем даёт счёт, но не больше
    if (sl > slPts(r.score)) return fail('bad_raw', 'очков за слалом больше, чем даёт его счёт');
    if (r.sec != null && (!Number.isFinite(r.sec) || r.sec < 0 || r.sec > 600)) return fail('bad_raw', 'время слалома');
    if (r.sec != null && r.sec > 0 && r.score / r.sec > (opt.slMaxPerSec || 400)) soft.push('sl_speed');
  }
  if (raw && raw.qz) {
    const r = raw.qz; if (!isInt(r.score) || r.score < 0 || r.score > 20000 || !isInt(r.ok) || !isInt(r.n) || r.n < 0 || r.n > 20 || r.ok < 0 || r.ok > r.n) return fail('bad_raw', 'счёт квиза');
    if (qz > qzPts(r.score)) return fail('bad_raw', 'очков за квиз больше, чем даёт его счёт');
    if (r.ok === 0 && qz > 0) return fail('bad_raw', 'ни одного верного ответа, а очки есть');
    if (r.ok > 0 && r.score / r.ok > (opt.qzMaxPerAnswer || 700)) soft.push('qz_rate');
  }
  if (raw && raw.mt) {
    const r = raw.mt; if (!isInt(r.you) || !isInt(r.riv) || !isInt(r.st) || r.you < 0 || r.riv < 0 || r.you > 30 || r.riv > 30 || r.st < 0 || r.st > 3) return fail('bad_raw', 'счёт матча');
    if (max === 600) return fail('bad_raw', 'матч ещё не открыт');
    if (mt !== mtPts(r.you, r.riv, r.st, r.task ? 1 : 0)) return fail('bad_raw', 'очки за матч не сходятся со счётом');
  }
  return { ok: true, soft, clean: { day: p.k, sl, qz, mt, total, max } };
}

// самое короткое время, за которое честно набираются такие очки (секунды). Числа с большим запасом: режем только явный обман
export function minSeconds(r) {
  return (r.sl > 0 ? 8 + Math.round(r.sl / 300 * 22) : 0) + (r.qz > 0 ? 5 + Math.round(r.qz / 300 * 15) : 0) + (r.mt > 0 ? 40 : 0);
}
