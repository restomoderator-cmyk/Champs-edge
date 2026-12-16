// Хранилище поверх SQLite: Cloudflare D1 и обычный SQLite (node:sqlite) в тестах и в локальной заглушке.
// db: { all(sql, params) -> строки, run(sql, params) -> { changes } }. Схема: migrations/d1/0001_init.sql

const P = (r) => r && ({ id: r.id, nick: r.nick, country: r.country, lang: r.lang, created: r.created, updated: r.updated, nickAt: r.nick_at, seen: r.seen, ban: r.ban, del: r.del, origin: r.origin });
const R = (r) => r && ({ day: r.day, pid: r.pid, sl: r.sl, qz: r.qz, mt: r.mt, total: r.total, max: r.mx, at: r.at, upd: r.upd, flags: r.flags, country: r.country, origin: r.origin });
const marks = (n) => Array.from({ length: n }, () => '?').join(',');
const chunks = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

export function sqlStore(db) {
  const one = async (sql, p) => (await db.all(sql, p))[0] || null;
  return {
    kind: 'sql',
    async getPlayer(id) { return P(await one('SELECT * FROM players WHERE id=?', [id])); },
    async getPlayers(ids) { const out = []; for (const c of chunks(ids, 80)) out.push(...(await db.all(`SELECT * FROM players WHERE id IN (${marks(c.length)})`, c)).map(P)); return out; },
    async putPlayer(p) { await db.run('INSERT OR REPLACE INTO players (id,nick,country,lang,created,updated,nick_at,seen,ban,del,origin) VALUES (?,?,?,?,?,?,?,?,?,?,?)', [p.id, p.nick || '', p.country || '', p.lang || '', p.created || 0, p.updated || 0, p.nickAt || 0, p.seen || 0, p.ban ? 1 : 0, p.del ? 1 : 0, p.origin || '']); },
    async dropPlayer(id) { await db.run('DELETE FROM players WHERE id=?', [id]); },
    async stalePlayers(seenBefore, limit) { return (await db.all('SELECT id FROM players WHERE del=0 AND seen<? LIMIT ?', [seenBefore, limit])).map((r) => r.id); },
    async oldTombstones(before, limit) { return (await db.all('SELECT id FROM players WHERE del=1 AND updated<? LIMIT ?', [before, limit])).map((r) => r.id); },

    async getResult(day, pid) { return R(await one('SELECT * FROM results WHERE day=? AND pid=?', [day, pid])); },
    async putResult(r) { await db.run('INSERT OR REPLACE INTO results (day,pid,sl,qz,mt,total,mx,at,upd,flags,country,origin) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [r.day, r.pid, r.sl, r.qz, r.mt, r.total, r.max, r.at, r.upd || 0, r.flags || 0, r.country || '', r.origin || '']); },
    async deleteResult(day, pid) { await db.run('DELETE FROM results WHERE day=? AND pid=?', [day, pid]); },
    async resultsOf(pid) { return (await db.all('SELECT * FROM results WHERE pid=? ORDER BY day', [pid])).map(R); },
    async resultsFor(day, pids) { const out = []; for (const c of chunks(pids, 80)) out.push(...(await db.all(`SELECT * FROM results WHERE day=? AND pid IN (${marks(c.length)})`, [day, ...c])).map(R)); return out; },
    async topResults(day, country, limit) {
      return (country ? await db.all('SELECT * FROM results WHERE day=? AND country=? AND flags=0 ORDER BY total DESC, at, pid LIMIT ?', [day, country, limit])
        : await db.all('SELECT * FROM results WHERE day=? AND flags=0 ORDER BY total DESC, at, pid LIMIT ?', [day, limit])).map(R);
    },
    async dayResults(day) { return (await db.all('SELECT * FROM results WHERE day=?', [day])).map(R); },
    async purgeResults(beforeDay) { const r = await db.run('DELETE FROM results WHERE day<?', [beforeDay]); await db.run('DELETE FROM hist WHERE day<?', [beforeDay]); return r.changes || 0; },

    async histAdd(day, scope, total, delta) { await db.run('INSERT INTO hist (day,scope,total,n) VALUES (?,?,?,MAX(0,?)) ON CONFLICT(day,scope,total) DO UPDATE SET n=MAX(0,n+?)', [day, scope, total, delta, delta]); },
    async histGet(day, scope) { return (await db.all('SELECT total,n FROM hist WHERE day=? AND scope=? AND n>0', [day, scope])).map((r) => [r.total, r.n]); },
    async histClear(day) { await db.run('DELETE FROM hist WHERE day=?', [day]); },

    async getFriend(a, b) { return one('SELECT a,b,at,off FROM friends WHERE a=? AND b=?', [a, b]); },
    async putFriend(e) { await db.run('INSERT OR REPLACE INTO friends (a,b,at,off) VALUES (?,?,?,?)', [e.a, e.b, e.at, e.off ? 1 : 0]); },
    async listFriends(a) { return db.all('SELECT a,b,at,off FROM friends WHERE a=? AND off=0', [a]); },
    async dropFriendsOf(pid) { await db.run('DELETE FROM friends WHERE a=? OR b=?', [pid, pid]); },

    async getTeam(id) { return one('SELECT id,name,owner,gen,created,updated,del,origin FROM teams WHERE id=?', [id]); },
    async putTeam(t) { await db.run('INSERT OR REPLACE INTO teams (id,name,owner,gen,created,updated,del,origin) VALUES (?,?,?,?,?,?,?,?)', [t.id, t.name, t.owner, t.gen || 0, t.created || 0, t.updated || 0, t.del ? 1 : 0, t.origin || '']); },
    async teamsOwnedBy(pid) { return db.all('SELECT id,name,owner,gen,created,updated,del,origin FROM teams WHERE owner=? AND del=0', [pid]); },
    async getMember(team, pid) { return one('SELECT team,pid,at,off FROM members WHERE team=? AND pid=?', [team, pid]); },
    async putMember(m) { await db.run('INSERT OR REPLACE INTO members (team,pid,at,off) VALUES (?,?,?,?)', [m.team, m.pid, m.at, m.off ? 1 : 0]); },
    async listMembers(team) { return db.all('SELECT team,pid,at,off FROM members WHERE team=? AND off=0', [team]); },
    async listTeamsOf(pid) { return db.all('SELECT team,pid,at,off FROM members WHERE pid=? AND off=0', [pid]); },
    async dropMembersOf(pid) { await db.run('DELETE FROM members WHERE pid=?', [pid]); },

    async rateHit(key, bucket, exp) { const r = await one('INSERT INTO rate (k,bucket,n,exp) VALUES (?,?,1,?) ON CONFLICT(k,bucket) DO UPDATE SET n=n+1 RETURNING n', [key, bucket, exp]); return r ? r.n : 1; },
    async purgeRate(now) { await db.run('DELETE FROM rate WHERE exp<?', [now]); },

    async appendChange(kind, data, ts) { const r = await one('INSERT INTO changes (kind,data,ts) VALUES (?,?,?) RETURNING seq', [kind, JSON.stringify(data), ts]); return r ? r.seq : 0; },
    async changesAfter(after, limit) { return (await db.all('SELECT seq,kind,data,ts FROM changes WHERE seq>? ORDER BY seq LIMIT ?', [after, limit])).map((r) => ({ seq: r.seq, kind: r.kind, data: JSON.parse(r.data), ts: r.ts })); },
    async purgeChanges(beforeTs) { const r = await db.run('DELETE FROM changes WHERE ts<?', [beforeTs]); return r.changes || 0; },
    async getState(k) { const r = await one('SELECT v FROM state WHERE k=?', [k]); return r ? r.v : null; },
    async setState(k, v) { await db.run('INSERT OR REPLACE INTO state (k,v) VALUES (?,?)', [k, String(v)]); },
    async purgeBoards(beforeDay) { await db.run("DELETE FROM state WHERE k >= 'board:' AND k < ?", ['board:' + beforeDay]); }
  };
}

// Обёртка над Cloudflare D1
export function d1Db(d1) {
  return {
    async all(sql, p = []) { return (await d1.prepare(sql).bind(...p).all()).results || []; },
    async run(sql, p = []) { const r = await d1.prepare(sql).bind(...p).run(); return { changes: (r.meta && r.meta.changes) || 0 }; }
  };
}
// Обёртка над node:sqlite (node 22.13+). Для тестов и локальной заглушки с файлом
export function nodeSqliteDb(database) {
  const cache = new Map(), st = (sql) => { let s = cache.get(sql); if (!s) cache.set(sql, (s = database.prepare(sql))); return s; };
  return {
    async all(sql, p = []) { return st(sql).all(...p).map((r) => ({ ...r })); },
    async run(sql, p = []) { const r = st(sql).run(...p); return { changes: Number(r.changes) || 0 }; }
  };
}
