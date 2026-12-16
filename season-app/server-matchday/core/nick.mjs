// Фильтр ников и названий команд. Список корней и сама проверка перенесены из двора без изменений:
// season-app/minigames/dvor-next.js, DVBAD и dvBadName (кличка собаки). Поменялся список там: запустить node tools/sync-badwords.mjs.
// sub: корень где угодно, exact: слово целиком.
// --- список: начало (переносится автоматически) ---
export const BAD = {
  sub: ['хуй', 'хуе', 'хуи', 'хую', 'хуя', 'пизд', 'пизж', 'бля', 'ебал', 'ебан', 'ебат', 'ебуч', 'ебну', 'ебля', 'ебло', 'ебись', 'заеб', 'уеб', 'выеб', 'наеб', 'съеб', 'долбое', 'мудак', 'мудач', 'мудил', 'мудоз',
    'говн', 'дерьм', 'жоп', 'срак', 'сран', 'ссан', 'сучк', 'сучар', 'шлюх', 'шалав', 'пидор', 'пидар', 'пидр', 'педик', 'гандон', 'гондон', 'залуп', 'нахер', 'похер', 'херн', 'херов', 'дроч', 'трахн', 'трахат',
    'сиськ', 'сись', 'писюн', 'письк', 'пиписк', 'пенис', 'вагин', 'дебил', 'идиот', 'урод', 'кретин', 'тварь', 'мраз', 'гнид', 'ублюд', 'убью', 'убийц', 'сдохн', 'гитлер', 'нацист', 'фашист', 'хохол', 'чурк', 'нигер', 'ниггер', 'жидов',
    'hui', 'huy', 'xuy', 'xui', 'pizd', 'blya', 'blia', 'suka', 'ebat', 'eban', 'mudak', 'gavno', 'govno', 'zhop', 'jopa', 'pidor', 'pidar', 'gandon', 'zalup', 'mraz', 'debil',
    'fuck', 'fuk', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'penis', 'vagin', 'whore', 'slut', 'nigg', 'niger', 'niga', 'fagg', 'asshol', 'arse', 'bastard', 'piss', 'porn', 'rape', 'nazi', 'hitler', 'retard', 'idiot', 'moron', 'wank', 'twat', 'boob', 'crap'],
  exact: ['хер', 'член', 'манда', 'лох', 'чмо', 'жид', 'даун', 'сука', 'сук', 'срать', 'анус', 'секс', 'трах', 'ass', 'fag', 'sex', 'anus', 'anal', 'tits', 'damn', 'cum']
};
// --- список: конец ---

export function badName(v) {
  let s = String(v || "").toLowerCase().replace(/ё/g, "е");
  const cyr = { a: "а", b: "в", c: "с", e: "е", h: "н", k: "к", m: "м", o: "о", p: "р", t: "т", x: "х", y: "у", "0": "о", "1": "и", "3": "з", "4": "ч", "6": "б" };
  const lat = { "а": "a", "в": "b", "с": "c", "е": "e", "н": "h", "к": "k", "м": "m", "о": "o", "р": "p", "т": "t", "х": "x", "у": "y", "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t" };
  const map = (m) => s.replace(/./g, (ch) => m[ch] || ch);
  const sq = (x) => x.replace(/(.)\1+/g, "$1");
  const hit = (text, root, whole) => (whole ? text === root : text.indexOf(root) >= 0);
  function test(text, whole) {
    const list = whole ? BAD.exact : BAD.sub, t2 = sq(text);
    for (const r of list) if (hit(text, r, whole) || (sq(r) === r && hit(t2, r, whole))) return true;
    return false;
  }
  for (const f of [s, map(cyr), map(lat)]) {
    const all = f.replace(/[^a-zа-я]/g, ""), words = f.split(/[^a-zа-я]+/);
    if (test(all, false) || test(all, true)) return true;
    for (const w of words) if (w && test(w, true)) return true;
  }
  return false;
}

// Что ещё нельзя в нике: ссылки, почта, телефон, длинные числа (ребёнок не должен оставить о себе контакт).
const LINKY = /(https?:|www\.|\.(ru|com|net|org|рф|me|gg|io)\b|@|t\.me|vk\.)/i;

export const NICK_MIN = 2, NICK_MAX = 14, TEAM_MAX = 24;

// Возвращает { ok:true, nick } или { ok:false, code }. Коды: nick_short, nick_long, nick_chars, nick_bad, nick_contact
export function cleanNick(v, max = NICK_MAX) {
  let s = String(v == null ? "" : v).normalize("NFKC").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202f\ufeff]/g, "").replace(/\s+/g, " ").trim();
  const len = Array.from(s).length;
  if (len < NICK_MIN) return { ok: false, code: "nick_short" };
  if (len > max) return { ok: false, code: "nick_long" };
  if (!/^[A-Za-zА-Яа-яЁё0-9 _.\-#!]+$/.test(s)) return { ok: false, code: "nick_chars" };
  if (LINKY.test(s) || /\d{5,}/.test(s.replace(/[ \-_.]/g, ""))) return { ok: false, code: "nick_contact" };
  if (badName(s)) return { ok: false, code: "nick_bad" };
  return { ok: true, nick: s };
}

// Ник по умолчанию: из открытого номера игрока, без ввода. «Игрок 4821» / «Player 4821»
export function defaultNick(pid, lang) {
  let h = 0; for (const ch of String(pid)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return (lang === "en" ? "Player " : "Игрок ") + String(1000 + (h % 9000));
}
