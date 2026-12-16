// Хранилище в памяти: для тестов и для локального сервера-заглушки. Тот же набор действий, что у настоящих баз
// (store-sql.mjs для D1/SQLite и adapters/yandex/store-ydb.cjs для YDB). Список действий: см. ARCHITECTURE.md, раздел «Хранилище».

const cp = (x) => (x == null ? null : JSON.parse(JSON.stringify(x)));
export function resultOrder(a, b) { return b.total - a.total || a.at - b.at || (a.pid < b.pid ? -1 : a.pid > b.pid ? 1 : 0); }

export function memoryStore() {
  const players = new Map(), results = new Map(), friends = new Map(), teams = new Map(), members = new Map(), rate = new Map(), hist = new Map(), state = new Map();
  let changes = [], seq = 0;
  const rk = (day, pid) => day + '|' + pid;
  return {
    kind: 'memory',
    // игроки
    async getPlayer(id) { return cp(players.get(id)); },
    async getPlayers(ids) { return ids.map((i) => players.get(i)).filter(Boolean).map(cp); },
    async putPlayer(p) { players.set(p.id, cp(p)); },
    async dropPlayer(id) { players.delete(id); },
    async stalePlayers(seenBefore, limit) { return [...players.values()].filter((p) => !p.del && (p.seen || 0) < seenBefore).slice(0, limit).map((p) => p.id); },
    async oldTombstones(before, limit) { return [...players.values()].filter((p) => p.del && p.updated < before).slice(0, limit).map((p) => p.id); },
    // результаты
    async getResult(day, pid) { return cp(results.get(rk(day, pid))); },
    async putResult(r) { results.set(rk(r.day, r.pid), cp(r)); },
    async deleteResult(day, pid) { results.delete(rk(day, pid)); },
    async resultsOf(pid) { return [...results.values()].filter((r) => r.pid === pid).map(cp); },
    async resultsFor(day, pids) { const s = new Set(pids); return [...results.values()].filter((r) => r.day === day && s.has(r.pid)).map(cp); },
    async topResults(day, country, limit) { return [...results.values()].filter((r) => r.day === day && r.flags === 0 && (!country || r.country === country)).sort(resultOrder).slice(0, limit).map(cp); },
    async dayResults(day) { return [...results.values()].filter((r) => r.day === day).map(cp); },
    async purgeResults(beforeDay) { let n = 0; for (const [k, r] of results) if (r.day < beforeDay) { results.delete(k); n++; } for (const k of [...hist.keys()]) if (+k.split('|')[0] < beforeDay) hist.delete(k); return n; },
    // счётчики «сколько игроков набрали столько-то очков»: по ним считается место
    async histAdd(day, scope, total, delta) { const k = day + '|' + scope; let m = hist.get(k); if (!m) hist.set(k, (m = new Map())); const v = (m.get(total) || 0) + delta; if (v > 0) m.set(total, v); else m.delete(total); },
    async histGet(day, scope) { const m = hist.get(day + '|' + scope); return m ? [...m.entries()] : []; },
    async histClear(day) { for (const k of [...hist.keys()]) if (k.startsWith(day + '|')) hist.delete(k); },
    // друзья: строка на каждое направление
    async getFriend(a, b) { return cp(friends.get(a + '|' + b)); },
    async putFriend(e) { friends.set(e.a + '|' + e.b, cp(e)); },
    async listFriends(a) { return [...friends.values()].filter((e) => e.a === a && !e.off).map(cp); },
    async dropFriendsOf(pid) { for (const [k, e] of friends) if (e.a === pid || e.b === pid) friends.delete(k); },
    // команды
    async getTeam(id) { return cp(teams.get(id)); },
    async putTeam(t) { teams.set(t.id, cp(t)); },
    async teamsOwnedBy(pid) { return [...teams.values()].filter((t) => t.owner === pid && !t.del).map(cp); },
    async getMember(team, pid) { return cp(members.get(team + '|' + pid)); },
    async putMember(m) { members.set(m.team + '|' + m.pid, cp(m)); },
    async listMembers(team) { return [...members.values()].filter((m) => m.team === team && !m.off).map(cp); },
    async listTeamsOf(pid) { return [...members.values()].filter((m) => m.pid === pid && !m.off).map(cp); },
    async dropMembersOf(pid) { for (const [k, m] of members) if (m.pid === pid) members.delete(k); },
    // частота запросов
    async rateHit(key, bucket, exp) { const k = key + '|' + bucket, v = rate.get(k) || { n: 0, exp }; v.n++; rate.set(k, v); return v.n; },
    async purgeRate(now) { for (const [k, v] of rate) if (v.exp < now) rate.delete(k); },
    // журнал изменений для обмена между регионами
    async appendChange(kind, data, ts) { changes.push({ seq: ++seq, kind, data: cp(data), ts }); return seq; },
    async changesAfter(after, limit) { return changes.filter((c) => c.seq > after).slice(0, limit).map(cp); },
    async purgeChanges(beforeTs) { const n = changes.length; changes = changes.filter((c) => c.ts >= beforeTs); return n - changes.length; },
    async getState(k) { return state.has(k) ? state.get(k) : null; },
    async setState(k, v) { state.set(k, String(v)); },
    async purgeBoards(beforeDay) { for (const k of [...state.keys()]) if (k.startsWith('board:') && +k.split(':')[1] < beforeDay) state.delete(k); },
    _dump() { return { players: [...players.values()].map(cp), results: [...results.values()].map(cp), friends: [...friends.values()].map(cp), teams: [...teams.values()].map(cp), members: [...members.values()].map(cp) }; }
  };
}
