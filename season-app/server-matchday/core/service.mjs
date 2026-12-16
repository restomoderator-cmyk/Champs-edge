// Ядро сервера «Матча дня». Никаких зависимостей от платформы: хранилище, часы и секреты приходят снаружи.
// Один и тот же код работает в Cloudflare Workers (adapters/cloudflare), в Яндекс Cloud Functions (adapters/yandex),
// в локальной заглушке (mock/server.mjs) и в тестах.

import { validateResult, dayState, dayWindow, parseDay, minSeconds, dayKeyAt, RULES_VERSION } from './rules.mjs';
import { cleanNick, defaultNick, NICK_MAX, TEAM_MAX } from './nick.mjs';
import * as sign from './sign.mjs';
import { resultOrder } from './store-memory.mjs';

const H = 3600e3, D = 24 * H;
export const FLAG = { NO_START: 1, TOO_FAST: 2, SOFT: 4, HIDDEN: 8 };

export const DEFAULTS = {
  checkSpeed: true,         // помечать результаты, набранные быстрее возможного
  graceMs: 24 * H,          // сколько после конца дня ещё принимаем результат (игрок был без сети)
  keepDays: 35,             // сколько дней храним результаты
  playerIdleDays: 400,      // игрок не заходил столько дней: запись стирается
  tombstoneDays: 30,        // сколько храним отметку «игрок удалён», чтобы второй регион успел её получить
  tableLimit: 50, tableMax: 100,
  friendsMax: 100, teamMax: 60, teamsPerPlayer: 5,
  boardTtlMs: 60000,        // мировая таблица и таблица страны собираются не чаще раза в минуту, между сборками отдаётся готовая
  origins: ['*'],           // с каких адресов игре можно обращаться к серверу
  publicUrl: 'https://edgeseason.com/',
  syncBatch: 400, syncRounds: 25, changeKeepMs: 35 * D,
  bodyMax: 8192,
  limits: {                 // [сколько раз, за какое время]
    register: [60, H],      // на один адрес в час (в школе у всех один адрес, поэтому не 5)
    start: [30, D], submit: [10, D], nick: [3, D], invite: [30, D], accept: [30, D],
    teamCreate: [3, D], teamJoin: [20, D], teamEdit: [30, D], erase: [5, D],
    read: [300, 10 * 60000] // чтение считается в памяти, без записи в базу
  }
};

class ApiError extends Error { constructor(status, code, extra) { super(code); this.status = status; this.code = code; this.extra = extra; } }
const err = (status, code, extra) => new ApiError(status, code, extra);
const newer = (a, b) => a.updated > b.updated || (a.updated === b.updated && String(a.origin || '') > String(b.origin || ''));

/* createService({ store, region, secrets: { auth, sync, admin }, now, config, peer })
   region: 'ru' или 'na'. secrets.auth общий для обоих регионов. peer: { name, send(bodyText, headers) -> текст ответа } для обмена. */
export function createService(o) {
  const store = o.store, region = o.region || 'local', secrets = o.secrets || {}, now = o.now || (() => Date.now());
  const cfg = { ...DEFAULTS, ...(o.config || {}), limits: { ...DEFAULTS.limits, ...((o.config || {}).limits || {}) } };
  if (!secrets.auth || String(secrets.auth).length < 16) throw new Error('нужен секрет AUTH_SECRET длиной от 16 знаков');
  const boards = new Map(), readHits = new Map();

  // ---------- частота ----------
  async function limit(name, who) {
    const [max, win] = cfg.limits[name], bucket = Math.floor(now() / win), n = await store.rateHit(name + ':' + who, bucket, (bucket + 1) * win);
    if (n > max) throw err(429, 'too_many', { retry: Math.ceil(((bucket + 1) * win - now()) / 1000) });
  }
  function limitRead(who) {
    const [max, win] = cfg.limits.read, bucket = Math.floor(now() / win); let v = readHits.get(who);
    if (!v || v.b !== bucket) { v = { b: bucket, n: 0 }; readHits.set(who, v); if (readHits.size > 20000) readHits.clear(); }
    if (++v.n > max) throw err(429, 'too_many', { retry: Math.ceil(((bucket + 1) * win - now()) / 1000) });
  }

  // ---------- игроки ----------
  function countryOf(ctx, body) {
    const c = String((ctx && ctx.country) || (body && body.country) || '').toUpperCase();
    return /^[A-Z]{2}$/.test(c) && c !== 'XX' && c !== 'T1' ? c : region === 'ru' ? 'RU' : '';
  }
  async function change(kind, data) { await store.appendChange(kind, data, now()); }
  function pub(p) { return { pid: p.id, nick: p.nick, country: p.country || '' }; }

  async function register(body, ctx) {
    const device = String((body && body.device) || ''); if (!/^[A-Za-z0-9_-]{16,64}$/.test(device)) throw err(422, 'bad_device');
    await limit('register', await sign.ipKey(secrets.auth, (ctx && ctx.ip) || 'none', dayKeyAt(now())));
    const pid = await sign.playerId(secrets.auth, device), token = await sign.playerToken(secrets.auth, pid), lang = body.lang === 'en' ? 'en' : 'ru';
    let p = await store.getPlayer(pid), nickError = null;
    if (!p || p.del || !p.updated) {
      let nick = defaultNick(pid, lang);
      if (body.nick != null && body.nick !== '') { const c = cleanNick(body.nick); if (c.ok) nick = c.nick; else nickError = c.code; }
      p = { id: pid, nick, country: countryOf(ctx, body), lang, created: now(), updated: now(), nickAt: 0, seen: dayKeyAt(now()), ban: 0, del: 0, origin: region };
      await store.putPlayer(p); await change('player', p);
    }
    return { pid, token, nick: p.nick, country: p.country, region, rules: RULES_VERSION, ...(nickError ? { nickError } : {}) };
  }

  async function auth(ctx) {
    const m = /^Bearer\s+(p[a-z0-9]{15})\.([a-z0-9]{26})$/.exec(String((ctx.headers && ctx.headers.authorization) || ''));
    if (!m) throw err(401, 'no_auth');
    if (!sign.same(m[2], await sign.playerToken(secrets.auth, m[1]))) throw err(401, 'bad_auth');
    let p = await store.getPlayer(m[1]);
    if (p && p.del) throw err(401, 'gone');
    // пропуск настоящий, а игрока в этом регионе ещё нет: он записался в другом, обмен не дошёл. Заводим заготовку, данные приедут обменом
    if (!p) { p = { id: m[1], nick: defaultNick(m[1], 'ru'), country: countryOf(ctx), lang: 'ru', created: now(), updated: 0, nickAt: 0, seen: 0, ban: 0, del: 0, origin: region }; await store.putPlayer(p); }
    return p;
  }

  async function setNick(p, body) {
    const c = cleanNick(body && body.nick); if (!c.ok) throw err(422, c.code);
    if (c.nick === p.nick) return { nick: p.nick };
    await limit('nick', p.id);
    p.nick = c.nick; p.nickAt = now(); p.updated = now(); p.origin = region; await store.putPlayer(p); await change('player', p);
    return { nick: p.nick };
  }

  // ---------- результаты и счётчики мест ----------
  const scopes = (r) => (r.country ? ['W', 'C:' + r.country] : ['W']);
  async function saveResult(old, neu) {
    if (old && old.flags === 0) for (const s of scopes(old)) { await store.histAdd(old.day, s, old.total, -1); }
    if (neu) await store.putResult(neu); else if (old) await store.deleteResult(old.day, old.pid);
    if (neu && neu.flags === 0) for (const s of scopes(neu)) { await store.histAdd(neu.day, s, neu.total, 1); }
  }
  /* Готовая таблица дня («доска»): лучшие строки с никами и счётчики «сколько игроков набрали столько-то очков».
     Собирается из базы не чаще раза в boardTtlMs и кладётся в базу одной записью: все остальные запросы читают её одну,
     а не сотни строк. Так чтение таблицы стоит одинаково мало при тысяче игроков и при ста тысячах. scope: 'W' мир, 'C:RU' страна */
  async function board(day, scope) {
    const k = 'board:' + day + ':' + scope, t = now(), fresh = (b) => b && t - b.at < cfg.boardTtlMs && t >= b.at;
    let b = boards.get(k); if (fresh(b)) return b;
    if (cfg.boardTtlMs > 0) { try { b = JSON.parse((await store.getState(k)) || 'null'); } catch (e) { b = null; } if (fresh(b)) { boards.set(k, b); return b; } }
    const list = await store.topResults(day, scope === 'W' ? null : scope.slice(2), cfg.tableMax), ps = new Map((await store.getPlayers([...new Set(list.map((r) => r.pid))])).map((x) => [x.id, x]));
    b = { at: t, hist: await store.histGet(day, scope), rows: list.map((r) => { const pl = ps.get(r.pid); return { pid: r.pid, n: pl && !pl.del ? pl.nick : defaultNick(r.pid, 'ru'), total: r.total, sl: r.sl, qz: r.qz, mt: r.mt, c: r.country || '' }; }) };
    if (cfg.boardTtlMs > 0) await store.setState(k, JSON.stringify(b));
    boards.set(k, b); if (boards.size > 300) boards.clear(); return b;
  }
  // место как в спорте: у равных очков одно место (1, 2, 2, 4)
  function placeIn(b, total) { let better = 0, count = 0; for (const [t, n] of b.hist) { count += n; if (t > total) better += n; } return { rank: better + 1, count }; }
  // доска могла собраться до того, как игрок отправил свой результат: тогда его самого в счётчике ещё нет, добавляем
  function placeMine(b, r) { const p = placeIn(b, r.total); if (r.flags === 0 && b.at < r.at) p.count++; return p; }

  async function dayStart(p, body) {
    const day = Number(body && body.day), st = dayState(day, now(), 0, body && body.tz);
    if (st === 'bad') throw err(422, 'bad_day'); if (st === 'early') throw err(409, 'day_early'); if (st !== 'open') throw err(409, 'day_closed');
    await limit('start', p.id);
    return { start: await sign.startMake(secrets.auth, p.id, day, now()), now: now() };
  }

  async function submit(p, body, ctx) {
    const v = validateResult(body, cfg.rules); if (!v.ok) throw err(422, v.code, { why: v.why });
    const r = v.clean, st = dayState(r.day, now(), cfg.graceMs, body.tz);
    if (st === 'early') throw err(409, 'day_early'); if (st === 'closed') throw err(409, 'day_closed');
    const old = await store.getResult(r.day, p.id);
    if (old) {
      // тот же результат прислали ещё раз (сеть моргнула): отвечаем как в первый раз. Другой результат за тот же день: отказ, в зачёт идёт одна попытка
      if (old.sl === r.sl && old.qz === r.qz && old.mt === r.mt) return { ok: true, dup: true, total: old.total, counted: old.flags === 0, world: placeMine(await board(r.day, 'W'), old) };
      throw err(409, 'already', { total: old.total });
    }
    await limit('submit', p.id);
    let flags = v.soft.length ? FLAG.SOFT : 0;
    if (body.start == null || body.start === '') flags |= FLAG.NO_START;
    else {
      const iat = await sign.startRead(secrets.auth, p.id, r.day, body.start), w = dayWindow(r.day);
      if (iat == null) throw err(401, 'bad_start');               // пропуск подделан или от другого игрока или дня
      if (iat > now() + 5 * 60000 || iat < w.from - 5 * 60000) throw err(401, 'bad_start');
      if (cfg.checkSpeed && now() - iat < minSeconds(r) * 1000) flags |= FLAG.TOO_FAST;  // очки набраны быстрее, чем это возможно
    }
    if (p.ban) flags |= FLAG.HIDDEN;
    const country = p.country || countryOf(ctx);
    const row = { day: r.day, pid: p.id, sl: r.sl, qz: r.qz, mt: r.mt, total: r.total, max: r.max, at: now(), upd: now(), flags, country, origin: region };
    await saveResult(null, row); await change('result', row);
    const today = dayKeyAt(now()); if ((p.seen || 0) < today) { p.seen = today; if (!p.country && country) p.country = country; await store.putPlayer(p); }
    return { ok: true, total: row.total, counted: flags === 0, world: placeMine(await board(r.day, 'W'), row) };
  }

  async function table(p, q) {
    const day = Number(q.day); if (!parseDay(day)) throw err(422, 'bad_day');
    const scope = q.scope || 'world', lim = Math.max(1, Math.min(cfg.tableMax, Number(q.limit) || cfg.tableLimit));
    const mine = await store.getResult(day, p.id); let list, count, me = null, title = '';
    if (scope === 'world' || scope === 'country') {
      const country = scope === 'country' ? (p.country || '') : ''; if (scope === 'country' && !country) throw err(409, 'no_country');
      const hs = country ? 'C:' + country : 'W', b = await board(day, hs); count = mine ? placeMine(b, mine).count : placeIn(b, 0).count; title = country;
      if (mine) me = { total: mine.total, sl: mine.sl, qz: mine.qz, mt: mine.mt, counted: mine.flags === 0, rank: mine.flags === 0 ? placeIn(b, mine.total).rank : null };
      let rank = 0, prev = null;
      const rows = b.rows.slice(0, lim).map((r, i) => { if (prev === null || r.total !== prev) rank = i + 1; prev = r.total; const row = { rank, n: r.n, total: r.total, sl: r.sl, qz: r.qz, mt: r.mt, c: r.c }; if (r.pid === p.id) row.me = true; return row; });
      return { day, scope, title, count, rows, me, state: dayState(day, now(), cfg.graceMs) };
    } else if (scope === 'friends' || scope === 'team') {
      let ids;
      if (scope === 'team') {
        const t = await store.getTeam(String(q.team || '')); if (!t || t.del) throw err(404, 'no_team');
        const ms = await store.listMembers(t.id); if (!ms.some((m) => m.pid === p.id)) throw err(403, 'not_member'); ids = ms.map((m) => m.pid); title = t.name;
      } else ids = [p.id, ...(await store.listFriends(p.id)).map((e) => e.b)];
      list = (await store.resultsFor(day, ids)).filter((r) => !(r.flags & FLAG.HIDDEN) || r.pid === p.id).sort(resultOrder); count = list.length;
      if (mine) me = { total: mine.total, sl: mine.sl, qz: mine.qz, mt: mine.mt, counted: true, rank: 1 + list.filter((r) => r.total > mine.total).length };
      list = list.slice(0, lim);
    } else throw err(422, 'bad_scope');
    const ps = new Map((await store.getPlayers([...new Set(list.map((r) => r.pid))])).map((x) => [x.id, x]));
    let rank = 0, prev = null;
    const rows = list.map((r, i) => {
      if (prev === null || r.total !== prev) rank = i + 1; prev = r.total; const pl = ps.get(r.pid);
      const row = { rank, n: pl && !pl.del ? pl.nick : defaultNick(r.pid, 'ru'), total: r.total, sl: r.sl, qz: r.qz, mt: r.mt, c: r.country || '' };
      if (r.pid === p.id) row.me = true; row.pid = r.pid; return row;
    });
    return { day, scope, title, count, rows, me, state: dayState(day, now(), cfg.graceMs) };
  }

  // ---------- друзья ----------
  async function invite(p) {
    await limit('invite', p.id); const code = await sign.inviteMake(secrets.auth, p.id, now()), r = await sign.inviteRead(secrets.auth, code, now());
    return { code, url: cfg.publicUrl + '?f=' + code, until: r.until };
  }
  async function ensurePlayer(pid) {
    let f = await store.getPlayer(pid);
    if (!f) { f = { id: pid, nick: defaultNick(pid, 'ru'), country: '', lang: 'ru', created: now(), updated: 0, nickAt: 0, seen: 0, ban: 0, del: 0, origin: region }; await store.putPlayer(f); }
    return f;
  }
  async function setFriend(a, b, off) { const e = { a, b, at: now(), off: off ? 1 : 0 }; await store.putFriend(e); await change('friend', e); }
  async function inviteAccept(p, body) {
    const inv = await sign.inviteRead(secrets.auth, body && body.code, now()); if (!inv) throw err(404, 'bad_invite');
    if (inv.pid === p.id) throw err(409, 'self');
    await limit('accept', p.id);
    const f = await ensurePlayer(inv.pid); if (f.del) throw err(404, 'bad_invite');
    const mine = await store.listFriends(p.id);
    if (mine.some((e) => e.b === f.id)) return { friend: pub(f), already: true };
    if (mine.length >= cfg.friendsMax || (await store.listFriends(f.id)).length >= cfg.friendsMax) throw err(409, 'friends_full');
    await setFriend(p.id, f.id, 0); await setFriend(f.id, p.id, 0);   // ссылку дал сам друг, значит дружба сразу взаимная
    return { friend: pub(f) };
  }
  async function friends(p) {
    const es = await store.listFriends(p.id), ps = await store.getPlayers(es.map((e) => e.b));
    return { friends: ps.filter((x) => !x.del).map(pub), max: cfg.friendsMax };
  }
  async function friendRemove(p, body) {
    const pid = String((body && body.pid) || ''), e = await store.getFriend(p.id, pid); if (!e || e.off) return { ok: true };
    await setFriend(p.id, pid, 1); await setFriend(pid, p.id, 1); return { ok: true };
  }

  // ---------- команды ----------
  async function teamView(t, p, n) {
    const out = { id: t.id, name: t.name, owner: t.owner === p.id, members: n };
    // ссылку в команду видит только тот, кто её создал (тренер): он решает, кому её дать
    if (out.owner) { out.code = await sign.teamCodeMake(secrets.auth, t.id, t.gen || 0); out.url = cfg.publicUrl + '?t=' + out.code; }
    return out;
  }
  async function saveTeam(t) { t.updated = now(); t.origin = region; await store.putTeam(t); await change('team', t); }
  async function setMember(team, pid, off) { const m = { team, pid, at: now(), off: off ? 1 : 0 }; await store.putMember(m); await change('member', m); }
  async function teamCreate(p, body) {
    const c = cleanNick(body && body.name, TEAM_MAX); if (!c.ok) throw err(422, c.code);
    if ((await store.listTeamsOf(p.id)).length >= cfg.teamsPerPlayer) throw err(409, 'teams_full');
    await limit('teamCreate', p.id);
    const t = { id: 't' + sign.randomId(10), name: c.nick, owner: p.id, gen: 0, created: now(), updated: now(), del: 0, origin: region };
    await saveTeam(t); await setMember(t.id, p.id, 0); return { team: await teamView(t, p, 1) };
  }
  async function ownTeam(p, id) { const t = await store.getTeam(String(id || '')); if (!t || t.del) throw err(404, 'no_team'); if (t.owner !== p.id) throw err(403, 'not_owner'); return t; }
  async function teamJoin(p, body) {
    const c = await sign.teamCodeRead(secrets.auth, body && body.code); if (!c) throw err(404, 'bad_code');
    await limit('teamJoin', p.id);
    const t = await store.getTeam(c.team); if (!t || t.del) throw err(404, 'no_team');   // команда создана в другом регионе минуту назад: игра попробует ещё раз
    if (!(await sign.teamCodeOk(secrets.auth, t.id, c.sig, t.gen || 0))) throw err(404, 'bad_code');
    const ms = await store.listMembers(t.id);
    if (ms.some((m) => m.pid === p.id)) return { team: await teamView(t, p, ms.length), already: true };
    if (ms.length >= cfg.teamMax) throw err(409, 'team_full');
    if ((await store.listTeamsOf(p.id)).length >= cfg.teamsPerPlayer) throw err(409, 'teams_full');
    await setMember(t.id, p.id, 0); return { team: await teamView(t, p, ms.length + 1) };
  }
  async function teamLeave(p, body) {
    const t = await store.getTeam(String((body && body.team) || '')); if (!t || t.del) return { ok: true };
    if (t.owner === p.id) { t.del = 1; await saveTeam(t); return { ok: true, closed: true }; }   // ушёл создатель: команда закрывается
    const m = await store.getMember(t.id, p.id); if (m && !m.off) await setMember(t.id, p.id, 1); return { ok: true };
  }
  async function teamEdit(p, body) {
    const t = await ownTeam(p, body && body.team); await limit('teamEdit', p.id);
    if (body.name != null) { const c = cleanNick(body.name, TEAM_MAX); if (!c.ok) throw err(422, c.code); t.name = c.nick; }
    if (body.newCode) t.gen = (t.gen || 0) + 1;                 // старая ссылка перестаёт работать
    if (body.kick) { if (body.kick === p.id) throw err(409, 'self'); const m = await store.getMember(t.id, String(body.kick)); if (m && !m.off) await setMember(t.id, m.pid, 1); }
    if (body.close) t.del = 1;
    await saveTeam(t); return t.del ? { ok: true, closed: true } : { team: await teamView(t, p, (await store.listMembers(t.id)).length) };
  }
  async function teams(p) {
    const out = [];
    for (const m of await store.listTeamsOf(p.id)) { const t = await store.getTeam(m.team); if (t && !t.del) out.push(await teamView(t, p, (await store.listMembers(t.id)).length)); }
    return { teams: out, max: cfg.teamsPerPlayer };
  }
  async function teamMembers(p, q) {
    const t = await store.getTeam(String(q.team || '')); if (!t || t.del) throw err(404, 'no_team');
    const ms = await store.listMembers(t.id); if (!ms.some((m) => m.pid === p.id)) throw err(403, 'not_member');
    const ps = await store.getPlayers(ms.map((m) => m.pid));
    return { team: await teamView(t, p, ms.length), members: ps.filter((x) => !x.del).map((x) => ({ ...pub(x), owner: x.id === t.owner })) };
  }

  // ---------- мои данные: посмотреть и стереть ----------
  async function me(p) {
    return { player: { pid: p.id, nick: p.nick, country: p.country, lang: p.lang, created: p.created, lastDay: p.seen }, results: (await store.resultsOf(p.id)).map((r) => ({ day: r.day, sl: r.sl, qz: r.qz, mt: r.mt, total: r.total, at: r.at })),
      friends: (await store.listFriends(p.id)).map((e) => e.b), teams: (await store.listTeamsOf(p.id)).map((m) => m.team), region, keepDays: cfg.keepDays };
  }
  async function erase(pid, ts, origin) {
    for (const r of await store.resultsOf(pid)) await saveResult(r, null);
    for (const t of await store.teamsOwnedBy(pid)) { t.del = 1; t.updated = ts; t.origin = origin; await store.putTeam(t); }
    await store.dropFriendsOf(pid); await store.dropMembersOf(pid);
    const tomb = { id: pid, nick: '', country: '', lang: '', created: 0, updated: ts, nickAt: 0, seen: 0, ban: 0, del: 1, origin };
    await store.putPlayer(tomb); return tomb;
  }
  async function meDelete(p) { await limit('erase', p.id); const tomb = await erase(p.id, now(), region); await change('player', tomb); return { ok: true, deleted: true }; }

  // ---------- обмен между регионами ----------
  async function applyChange(ch) {
    const x = ch.data; if (!x || typeof x !== 'object') return;
    if (ch.kind === 'player') {
      const l = await store.getPlayer(x.id);
      if (!l || newer(x, l)) {
        if (x.del) await erase(x.id, x.updated, x.origin);
        else {
          await store.putPlayer({ ...x, seen: Math.max(x.seen || 0, (l && !l.del && l.seen) || 0) });
          // игрок успел сыграть здесь раньше, чем приехала его запись: в его результатах не было страны. Дописываем и сообщаем соседу
          if (l && !l.updated && x.country) for (const r of await store.resultsOf(x.id)) if (!r.country && r.origin === region) { const n = { ...r, country: x.country, upd: Math.max(now(), (r.upd || 0) + 1) }; await saveResult(r, n); await change('result', n); }
        }
      }
    } else if (ch.kind === 'result') {
      if (!parseDay(x.day) || !validateResult({ ...x, code: '' }, { requireCode: false }).ok) return;   // второй регион тоже не верит на слово
      const pl = await store.getPlayer(x.pid); if (pl && pl.del && pl.updated >= x.at) return;
      const l = await store.getResult(x.day, x.pid); let win;
      if (!l) win = true;
      else if (l.at === x.at && l.origin === x.origin) win = (x.upd || 0) > (l.upd || 0);   // та же запись, но её пометил или скрыл модератор
      else win = x.at < l.at || (x.at === l.at && String(x.origin) < String(l.origin));     // два разных результата за день: остаётся тот, что пришёл раньше
      if (win) await saveResult(l, x);
    } else if (ch.kind === 'friend') {
      const l = await store.getFriend(x.a, x.b); if (!l || x.at > l.at || (x.at === l.at && x.off > l.off)) await store.putFriend(x);
    } else if (ch.kind === 'team') {
      const l = await store.getTeam(x.id); if (!l || newer(x, l)) await store.putTeam(x);
    } else if (ch.kind === 'member') {
      const l = await store.getMember(x.team, x.pid); if (!l || x.at > l.at || (x.at === l.at && x.off > l.off)) await store.putMember(x);
    }
  }
  async function applyAll(list, peerName) {
    let last = Number(await store.getState('sync:in:' + peerName)) || 0;
    for (const ch of list) { if (ch.seq <= last) continue; try { await applyChange(ch); } catch (e) { /* одна битая запись не должна остановить обмен */ } last = ch.seq; }
    await store.setState('sync:in:' + peerName, last); return last;
  }
  // принимающая сторона
  async function syncHandle(bodyText, headers) {
    if (!secrets.sync) throw err(503, 'sync_off');
    const ts = Number(headers['x-sync-ts']); if (!Number.isFinite(ts) || Math.abs(now() - ts) > 5 * 60000) throw err(401, 'sync_time');
    if (!sign.same(String(headers['x-sync-sig'] || ''), await sign.syncSign(secrets.sync, ts, bodyText))) throw err(401, 'sync_sig');
    const b = JSON.parse(bodyText); if (!b || b.to !== region || !/^[a-z]{2,8}$/.test(b.from || '') || b.from === region || !Array.isArray(b.changes)) throw err(422, 'sync_body');
    const applied = await applyAll(b.changes, b.from);
    await store.setState('sync:out:' + b.from, Number(b.have) || 0);
    const out = await store.changesAfter(Number(b.have) || 0, cfg.syncBatch);
    return { from: region, applied, changes: out, more: out.length >= cfg.syncBatch };
  }
  // начинающая сторона. Начать может любой из двух регионов: кто дозвонился, тот и ведёт обмен в обе стороны
  async function syncRun(peer = o.peer) {
    if (!peer || !secrets.sync) return { ok: false, why: 'off' };
    let sent = 0, got = 0, rounds = 0;
    try {
      for (; rounds < cfg.syncRounds; rounds++) {
        const have = Number(await store.getState('sync:in:' + peer.name)) || 0, acked = Number(await store.getState('sync:out:' + peer.name)) || 0;
        const out = await store.changesAfter(acked, cfg.syncBatch), ts = now();
        const body = JSON.stringify({ v: 1, from: region, to: peer.name, have, changes: out });
        const res = JSON.parse(await peer.send(body, { 'x-sync-ts': String(ts), 'x-sync-sig': await sign.syncSign(secrets.sync, ts, body), 'content-type': 'application/json' }));
        if (!res || res.from !== peer.name || !Array.isArray(res.changes)) throw new Error('ответ не похож на обмен: ' + (res && res.error));
        await applyAll(res.changes, peer.name);
        if (out.length) await store.setState('sync:out:' + peer.name, Math.min(Number(res.applied) || 0, out[out.length - 1].seq));
        sent += out.length; got += res.changes.length;
        if (!out.length && !res.changes.length) break;   // последний пустой круг нужен: им мы подтверждаем соседу, что всё получили
      }
      await store.setState('sync:ok:' + peer.name, now());
      return { ok: true, sent, got, rounds: rounds + 1 };
    } catch (e) { return { ok: false, why: String((e && e.message) || e), sent, got }; }   // сосед недоступен: ничего страшного, журнал подождёт
  }

  // ---------- уборка по расписанию ----------
  async function cleanup() {
    const t = now(), out = {};
    out.results = await store.purgeResults(dayKeyAt(t - cfg.keepDays * D)); await store.purgeBoards(dayKeyAt(t - 3 * D));
    await store.purgeRate(t);
    // журнал обмена храним 35 дней: если сосед молчал дольше, сверять регионы придётся вручную (см. ARCHITECTURE.md)
    out.changes = await store.purgeChanges(t - cfg.changeKeepMs);
    let n = 0; for (const pid of await store.stalePlayers(dayKeyAt(t - cfg.playerIdleDays * D), 200)) { const p = await store.getPlayer(pid); if (!p || t - p.created <= cfg.playerIdleDays * D) continue; if (!p.updated) { await store.dropPlayer(pid); continue; } await change('player', await erase(pid, t, region)); n++; }
    out.idle = n;
    for (const pid of await store.oldTombstones(t - cfg.tombstoneDays * D, 500)) await store.dropPlayer(pid);
    return out;
  }
  async function rebuildHist(day) {
    await store.histClear(day); for (const k of [...boards.keys()]) if (k.startsWith('board:' + day + ':')) boards.delete(k);
    let n = 0; for (const r of await store.dayResults(day)) if (r.flags === 0) { for (const s of scopes(r)) await store.histAdd(day, s, r.total, 1); n++; }
    return { day, counted: n };
  }
  // по расписанию (раз в 1–2 минуты): обмен с соседом каждый раз, уборка не чаще раза в час
  async function cron() {
    const out = {}, last = Number(await store.getState('cleanup:at')) || 0;
    if (o.peer) out.sync = await syncRun();
    if (now() - last >= H) { await store.setState('cleanup:at', now()); out.cleanup = await cleanup(); }
    return out;
  }

  // ---------- модерация (только с секретом ADMIN_SECRET из настроек платформы) ----------
  async function admin(path, body, headers) {
    if (!secrets.admin || !sign.same(String(headers['x-admin'] || ''), secrets.admin)) throw err(404, 'not_found');
    if (path === 'ban') {
      const p = await store.getPlayer(String(body.pid || '')); if (!p || p.del) throw err(404, 'no_player');
      p.ban = body.ban === 0 ? 0 : 1; if (body.resetNick) p.nick = defaultNick(p.id, p.lang); p.updated = now(); p.origin = region; await store.putPlayer(p); await change('player', p);
      for (const r of await store.resultsOf(p.id)) { const n = { ...r, flags: p.ban ? r.flags | FLAG.HIDDEN : r.flags & ~FLAG.HIDDEN, upd: Math.max(now(), (r.upd || 0) + 1) }; await saveResult(r, n); await change('result', n); }
      return { ok: true, player: pub(p), ban: p.ban };
    }
    if (path === 'find') { // найти игрока по нику в таблице дня: модератору нужен его номер
      const rs = await store.dayResults(Number(body.day)), ps = await store.getPlayers(rs.map((r) => r.pid)), q = String(body.nick || '').toLowerCase();
      return { players: ps.filter((x) => x.nick.toLowerCase().includes(q)).slice(0, 50).map(pub) };
    }
    if (path === 'rebuild') return rebuildHist(Number(body.day));
    if (path === 'cron') return cron();
    if (path === 'status') return { region, now: now(), syncIn: await store.getState('sync:in:' + (o.peer ? o.peer.name : '')), syncOut: await store.getState('sync:out:' + (o.peer ? o.peer.name : '')), syncOk: await store.getState('sync:ok:' + (o.peer ? o.peer.name : '')) };
    throw err(404, 'not_found');
  }

  // ---------- вход по HTTP ----------
  // req: { method, path, query:{}, headers:{в нижнем регистре}, body: текст, ip, country }  ->  { status, headers, body: объект }
  function cors(req) {
    const origin = (req.headers && req.headers.origin) || '', all = cfg.origins.includes('*'), ok = all || cfg.origins.includes(origin);
    const h = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'Origin' };
    if (ok) { h['access-control-allow-origin'] = all ? '*' : origin; h['access-control-allow-headers'] = 'authorization, content-type'; h['access-control-allow-methods'] = 'GET, POST, OPTIONS'; h['access-control-max-age'] = '86400'; }
    return h;
  }
  async function route(req) {
    const m = req.method, path = String(req.path || '').replace(/\/+$/, '').replace(/^.*?\/v1\//, ''), q = req.query || {}, headers = req.headers || {};
    if (path === 'health' && m === 'GET') return { ok: true, region, rules: RULES_VERSION, now: now() };
    if (path === 'sync' && m === 'POST') return syncHandle(String(req.body || ''), headers);
    let body = {};
    if (m === 'POST') {
      const text = String(req.body || ''); if (text.length > cfg.bodyMax) throw err(413, 'too_big');
      try { body = text ? JSON.parse(text) : {}; } catch (e) { throw err(400, 'bad_json'); } if (!body || typeof body !== 'object' || Array.isArray(body)) throw err(400, 'bad_json');
    }
    if (path.startsWith('admin/') && m === 'POST') return admin(path.slice(6), body, headers);
    if (path === 'register' && m === 'POST') return register(body, req);
    const P = { 'POST nick': setNick, 'POST day/start': dayStart, 'POST day/result': submit, 'POST invite': invite, 'POST invite/accept': inviteAccept, 'POST friends/remove': friendRemove,
      'POST team': teamCreate, 'POST team/join': teamJoin, 'POST team/leave': teamLeave, 'POST team/edit': teamEdit, 'POST me/delete': meDelete };
    const G = { 'GET day/table': table, 'GET friends': friends, 'GET teams': teams, 'GET team/members': teamMembers, 'GET me': me };
    const f = P[m + ' ' + path], g = G[m + ' ' + path]; if (!f && !g) throw err(404, 'not_found');
    const p = await auth(req);
    if (g) { limitRead(p.id); return g(p, q, req); }
    return f(p, body, req);
  }
  async function handle(req) {
    const headers = cors(req);
    if (req.method === 'OPTIONS') return { status: 204, headers, body: null };
    try { return { status: 200, headers, body: await route(req) }; }
    catch (e) {
      if (e instanceof ApiError) { if (e.extra && e.extra.retry) headers['retry-after'] = String(e.extra.retry); return { status: e.status, headers, body: { error: e.code, ...(e.extra || {}) } }; }
      if (o.onError) try { o.onError(e); } catch (e2) {}
      return { status: 500, headers, body: { error: 'server' } };
    }
  }

  return { handle, cron, cleanup, syncRun, syncHandle, rebuildHist, region, config: cfg,
    // прямые вызовы для тестов
    api: { register, auth, setNick, dayStart, submit, table, invite, inviteAccept, friends, friendRemove, teamCreate, teamJoin, teamLeave, teamEdit, teams, teamMembers, me, meDelete, applyChange } };
}
