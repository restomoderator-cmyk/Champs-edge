// Хранилище поверх Яндекс YDB (бессерверная база). Тот же набор действий, что у store-memory.mjs и store-sql.mjs.
// Схема: migrations/ydb/0001_init.yql. Проверено на живой базе 18 декабря 2026 (tools/smoke.mjs, DEPLOY-LOG-yandex-18dec.md).
// Все числа Int64 (кроме rate.exp: Uint64 ради автоудаления), строки Utf8. Параметры объявляются автоматически по типу значения.
// store.ru считает единицы запроса (RU), которые база списала: по ним меряется расход (заголовок x-ydb-ru при MEASURE=1).

export function ydbStore(driver, ydb) {
  const { TypedValues, Types } = ydb;
  const num = (v) => (v == null ? 0 : typeof v === 'number' ? v : Number(String(v)));
  const U64 = (n) => ({ u64: n });   // число, которое надо передать как Uint64: так требуют LIMIT («Failed to convert type: Int64 to Uint64») и rate.exp
  function prep(params) {
    let decl = ''; const out = {};
    for (const [k, v] of Object.entries(params || {})) {
      if (Array.isArray(v)) { decl += `DECLARE $${k} AS List<Utf8>;\n`; out['$' + k] = TypedValues.list(Types.UTF8, v); }
      else if (v && typeof v === 'object' && 'u64' in v) { decl += `DECLARE $${k} AS Uint64;\n`; out['$' + k] = TypedValues.uint64(Math.max(0, Math.floor(v.u64))); }
      else if (typeof v === 'number') { decl += `DECLARE $${k} AS Int64;\n`; out['$' + k] = TypedValues.int64(v); }
      else { decl += `DECLARE $${k} AS Utf8;\n`; out['$' + k] = TypedValues.utf8(String(v == null ? '' : v)); }
    }
    return { decl, out };
  }
  // ячейка ответа в обычное значение. Свой разбор вместо TypedData.createNativeObjects: тот отдаёт Int64 от 2^31 до 2^32
  // отрицательным числом (берёт младшие 32 бита со знаком) и переименовывает столбцы
  function cell(v) {
    if (!v || v.nullFlagValue != null) return null;
    if (v.textValue != null) return v.textValue;
    for (const k of ['int64Value', 'uint64Value', 'int32Value', 'uint32Value']) if (v[k] != null) return Number(String(v[k]));
    if (v.boolValue != null) return v.boolValue;
    if (v.doubleValue != null) return v.doubleValue;
    if (v.bytesValue != null) return Buffer.from(v.bytesValue).toString('utf8');
    if (v.nestedValue) return cell(v.nestedValue);
    return null;
  }
  const rows = (rs) => (rs.rows || []).map((row) => { const o = {}; rs.columns.forEach((c, i) => { o[c.name] = cell(row.items[i]); }); return o; });
  const store = { ru: 0 };
  const settings = new ydb.ExecuteQuerySettings();
  settings.keepInCache = true;   // запрос разбирается один раз на сессию, а не при каждом вызове
  settings.onResponseMetadata = (m) => { store.ru += Number((m.get('x-ydb-consumed-units') || [])[0]) || 0; };
  // один запрос в своей транзакции (строгая, с автозавершением). Возвращает строки последнего SELECT
  async function q(yql, params) {
    const { decl, out } = prep(params);
    return driver.tableClient.withSessionRetry(async (session) => {
      const r = await session.executeQuery(decl + yql, out, undefined, settings); const sets = r.resultSets || [];
      return sets.length ? rows(sets[sets.length - 1]) : [];
    });
  }
  const one = async (yql, p) => (await q(yql, p))[0] || null;
  const P = (r) => r && ({ id: r.id, nick: r.nick || '', country: r.country || '', lang: r.lang || '', created: num(r.created), updated: num(r.updated), nickAt: num(r.nickat), seen: num(r.seen), ban: num(r.ban), del: num(r.del), origin: r.origin || '' });
  const R = (r) => r && ({ day: num(r.day), pid: r.pid, sl: num(r.sl), qz: num(r.qz), mt: num(r.mt), total: num(r.total), max: num(r.mx), at: num(r.at), upd: num(r.upd), flags: num(r.flags), country: r.country || '', origin: r.origin || '' });
  const E = (r) => r && ({ a: r.a, b: r.b, at: num(r.at), off: num(r.off) });
  const T = (r) => r && ({ id: r.id, name: r.name || '', owner: r.owner || '', gen: num(r.gen), created: num(r.created), updated: num(r.updated), del: num(r.del), origin: r.origin || '' });
  const M = (r) => r && ({ team: r.team, pid: r.pid, at: num(r.at), off: num(r.off) });

  return Object.assign(store, {
    kind: 'ydb',
    async getPlayer(id) { return P(await one('SELECT * FROM players WHERE id = $id;', { id })); },
    async getPlayers(ids) { return ids.length ? (await q('SELECT * FROM players WHERE id IN $ids;', { ids })).map(P) : []; },
    async putPlayer(p) {
      await q('UPSERT INTO players (id, nick, country, lang, created, updated, nickat, seen, ban, `del`, origin) VALUES ($id, $nick, $country, $lang, $created, $updated, $nickat, $seen, $ban, $del, $origin);',
        { id: p.id, nick: p.nick || '', country: p.country || '', lang: p.lang || '', created: p.created || 0, updated: p.updated || 0, nickat: p.nickAt || 0, seen: p.seen || 0, ban: p.ban ? 1 : 0, del: p.del ? 1 : 0, origin: p.origin || '' });
    },
    async dropPlayer(id) { await q('DELETE FROM players WHERE id = $id;', { id }); },
    async stalePlayers(seenBefore, limit) { return (await q('SELECT id FROM players VIEW by_seen WHERE `del` = 0 AND seen < $s LIMIT $l;', { s: seenBefore, l: U64(limit) })).map((r) => r.id); },
    async oldTombstones(before, limit) { return (await q('SELECT id, updated FROM players VIEW by_seen WHERE `del` = 1 LIMIT 2000;', {})).filter((r) => num(r.updated) < before).slice(0, limit).map((r) => r.id); },

    async getResult(day, pid) { return R(await one('SELECT * FROM results WHERE day = $day AND pid = $pid;', { day, pid })); },
    async putResult(r) {
      await q('UPSERT INTO results (day, pid, sl, qz, mt, total, neg, mx, `at`, upd, flags, country, origin) VALUES ($day, $pid, $sl, $qz, $mt, $total, $neg, $mx, $at, $upd, $flags, $country, $origin);',
        { day: r.day, pid: r.pid, sl: r.sl, qz: r.qz, mt: r.mt, total: r.total, neg: 1000 - r.total, mx: r.max, at: r.at, upd: r.upd || 0, flags: r.flags || 0, country: r.country || '', origin: r.origin || '' });
    },
    async deleteResult(day, pid) { await q('DELETE FROM results WHERE day = $day AND pid = $pid;', { day, pid }); },
    async resultsOf(pid) { return (await q('SELECT * FROM results VIEW by_pid WHERE pid = $pid;', { pid })).map(R).sort((x, y) => x.day - y.day); },
    async resultsFor(day, pids) { return pids.length ? (await q('SELECT * FROM results WHERE day = $day AND pid IN $pids;', { day, pids })).map(R) : []; },
    async topResults(day, country, limit) {
      return (country ? await q('SELECT * FROM results VIEW by_country WHERE day = $day AND country = $c AND flags = 0 ORDER BY day, country, flags, neg, `at` LIMIT $l;', { day, c: country, l: U64(limit) })
        : await q('SELECT * FROM results VIEW by_top WHERE day = $day AND flags = 0 ORDER BY day, flags, neg, `at` LIMIT $l;', { day, l: U64(limit) })).map(R);
    },
    // один запрос YDB отдаёт до 1000 строк: день читаем кусками по номеру игрока
    async dayResults(day) { const out = []; let after = ''; for (;;) { const part = await q('SELECT * FROM results WHERE day = $day AND pid > $after ORDER BY day, pid LIMIT 1000;', { day, after }); out.push(...part.map(R)); if (part.length < 1000) return out; after = part[part.length - 1].pid; } },
    async purgeResults(beforeDay) { await q('DELETE FROM results WHERE day < $d;', { d: beforeDay }); await q('DELETE FROM hist WHERE day < $d;', { d: beforeDay }); return 0; },

    async histAdd(day, scope, total, delta) {
      await q('$n = (SELECT COALESCE(n, 0) FROM hist WHERE day = $day AND scope = $scope AND total = $total);\nUPSERT INTO hist (day, scope, total, n) VALUES ($day, $scope, $total, MAX_OF(0, COALESCE($n, 0) + $delta));', { day, scope, total, delta });
    },
    async histGet(day, scope) { return (await q('SELECT total, n FROM hist WHERE day = $day AND scope = $scope AND total >= 0 AND total <= 1000 AND n > 0 LIMIT 1001;', { day, scope })).map((r) => [num(r.total), num(r.n)]); },
    async histClear(day) { await q('DELETE FROM hist WHERE day = $day;', { day }); },

    async getFriend(a, b) { return E(await one('SELECT * FROM friends WHERE a = $a AND b = $b;', { a, b })); },
    async putFriend(e) { await q('UPSERT INTO friends (a, b, `at`, `off`) VALUES ($a, $b, $at, $off);', { a: e.a, b: e.b, at: e.at, off: e.off ? 1 : 0 }); },
    async listFriends(a) { return (await q('SELECT * FROM friends WHERE a = $a AND `off` = 0;', { a })).map(E); },
    async dropFriendsOf(pid) { await q('DELETE FROM friends WHERE a = $p;', { p: pid }); await q('DELETE FROM friends ON SELECT a, b FROM friends VIEW by_b WHERE b = $p;', { p: pid }); },

    async getTeam(id) { return T(await one('SELECT * FROM teams WHERE id = $id;', { id })); },
    async putTeam(t) { await q('UPSERT INTO teams (id, name, owner, gen, created, updated, `del`, origin) VALUES ($id, $name, $owner, $gen, $created, $updated, $del, $origin);', { id: t.id, name: t.name, owner: t.owner, gen: t.gen || 0, created: t.created || 0, updated: t.updated || 0, del: t.del ? 1 : 0, origin: t.origin || '' }); },
    async teamsOwnedBy(pid) { return (await q('SELECT * FROM teams VIEW by_owner WHERE owner = $p;', { p: pid })).map(T).filter((t) => !t.del); },
    async getMember(team, pid) { return M(await one('SELECT * FROM members WHERE team = $t AND pid = $p;', { t: team, p: pid })); },
    async putMember(m) { await q('UPSERT INTO members (team, pid, `at`, `off`) VALUES ($t, $p, $at, $off);', { t: m.team, p: m.pid, at: m.at, off: m.off ? 1 : 0 }); },
    async listMembers(team) { return (await q('SELECT * FROM members WHERE team = $t AND `off` = 0;', { t: team })).map(M); },
    async listTeamsOf(pid) { return (await q('SELECT * FROM members VIEW by_pid WHERE pid = $p;', { p: pid })).map(M).filter((m) => !m.off); },
    async dropMembersOf(pid) { await q('DELETE FROM members ON SELECT team, pid FROM members VIEW by_pid WHERE pid = $p;', { p: pid }); },

    // сначала чтение, потом запись: читать таблицу после записи в неё в той же транзакции YDB не даёт
    async rateHit(key, bucket, exp) {
      const r = await one('$n = (SELECT COALESCE(n, 0) FROM rate WHERE k = $k AND bucket = $b);\nSELECT COALESCE($n, 0) + 1 AS n;\nUPSERT INTO rate (k, bucket, n, exp) VALUES ($k, $b, COALESCE($n, 0) + 1, $exp);', { k: key, b: bucket, exp: U64(exp) });
      return r ? num(r.n) : 1;
    },
    // у таблицы rate автоудаление по столбцу exp (TTL, см. миграцию): чистить руками не нужно и дорого (запрос читал бы всю таблицу)
    async purgeRate() {},

    // номер записи в журнале: счётчик в таблице state, в одной транзакции с записью. При одновременных записях YDB повторит запрос сам
    async appendChange(kind, data, ts) {
      const r = await one("$c = (SELECT COALESCE(CAST(v AS Int64), 0) FROM state WHERE k = 'seq'u);\n$s = COALESCE($c, 0) + 1;\nSELECT $s AS seq;\nUPSERT INTO changes (seq, kind, data, ts) VALUES ($s, $kind, $data, $ts);\nUPSERT INTO state (k, v) VALUES ('seq'u, CAST($s AS Utf8));", { kind, data: JSON.stringify(data), ts });
      return r ? num(r.seq) : 0;
    },
    async changesAfter(after, limit) { return (await q('SELECT seq, kind, data, ts FROM changes WHERE seq > $a ORDER BY seq LIMIT $l;', { a: after, l: U64(Math.min(limit, 1000)) })).map((r) => ({ seq: num(r.seq), kind: r.kind, data: JSON.parse(r.data), ts: num(r.ts) })); },
    async purgeChanges(beforeTs) { await q('DELETE FROM changes WHERE ts < $t;', { t: beforeTs }); return 0; },
    async getState(k) { const r = await one('SELECT v FROM state WHERE k = $k;', { k }); return r ? r.v : null; },
    async setState(k, v) { await q('UPSERT INTO state (k, v) VALUES ($k, $v);', { k, v: String(v) }); },
    async purgeBoards(beforeDay) { await q('DELETE FROM state WHERE k >= $from AND k < $to;', { from: 'board:', to: 'board:' + beforeDay }); }
  });
}
