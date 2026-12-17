// Служебная функция для Яндекс YDB: создать таблицы по migrations/ydb/*.yql, посчитать строки, выполнить запрос.
// Нужна потому, что база отвечает только изнутри облака (gRPC), а из песочницы помощника до неё не достучаться.
// Ставится временно рядом с основной функцией, вызывается через отдельный шлюз с секретом x-admin, после работы удаляется.
// Сборка: node adapters/yandex/build.mjs (кладёт в dist/yandex-tools вместе с текстом миграций). Порядок: DEPLOY-LOG-yandex-18dec.md.
// Вход: POST {"op":"migrate"} | {"op":"count"} | {"op":"yql","text":"...","params":{...}}; заголовок x-admin = ADMIN_SECRET.

const ydb = require('ydb-sdk');
const crypto = require('node:crypto');
const { metadataTokenService } = require('./metadata-token.js');
const MIGRATIONS = require('./migrations.json');   // [{ name, text }], кладёт build.mjs
const TABLES = ['players', 'results', 'hist', 'friends', 'teams', 'members', 'rate', 'changes', 'state'];

let drv = null;
async function driver() {
  if (drv) return drv;
  const d = new ydb.Driver({ endpoint: process.env.YDB_ENDPOINT, database: process.env.YDB_DATABASE, authService: new ydb.MetadataAuthService(metadataTokenService()) });
  if (!(await d.ready(10000))) throw new Error('YDB не отвечает');
  return (drv = d);
}
// команды из файла: без строк-комментариев, по точке с запятой в конце строки
function statements(text) { return text.split('\n').filter((l) => !/^\s*--/.test(l)).join('\n').split(/;\s*(?:\n|$)/).map((s) => s.trim()).filter(Boolean); }
function cell(v) {
  if (!v || v.nullFlagValue != null) return null;
  for (const k of ['textValue', 'int64Value', 'uint64Value', 'int32Value', 'uint32Value', 'doubleValue', 'boolValue']) if (v[k] != null) return /int/.test(k) ? Number(String(v[k])) : v[k];
  if (v.bytesValue != null) return Buffer.from(v.bytesValue).toString('utf8');
  if (v.nestedValue) return cell(v.nestedValue);
  return null;
}
// params: число -> Int64, строка -> Utf8, список -> List<Utf8> (как в store-ydb.mjs)
function prep(params) {
  let decl = ''; const out = {};
  for (const [k, v] of Object.entries(params || {})) {
    if (Array.isArray(v)) { decl += `DECLARE $${k} AS List<Utf8>;\n`; out['$' + k] = ydb.TypedValues.list(ydb.Types.UTF8, v); }
    else if (typeof v === 'number') { decl += `DECLARE $${k} AS Int64;\n`; out['$' + k] = ydb.TypedValues.int64(v); }
    else { decl += `DECLARE $${k} AS Utf8;\n`; out['$' + k] = ydb.TypedValues.utf8(String(v)); }
  }
  return { decl, out };
}
async function dml(d, text, params) {
  const { decl, out } = prep(params);
  let ru = 0; const st = new ydb.ExecuteQuerySettings(); st.onResponseMetadata = (m) => { ru += Number((m.get('x-ydb-consumed-units') || [])[0]) || 0; };
  const r = await d.tableClient.withSessionRetry((s) => s.executeQuery(decl + text, out, undefined, st));
  return { ru, sets: (r.resultSets || []).map((rs) => (rs.rows || []).map((row) => Object.fromEntries(rs.columns.map((c, i) => [c.name, cell(row.items[i])])))) };
}
async function ddl(d, text) { await d.queryClient.do({ fn: async (s) => { const r = await s.execute({ text }); for await (const rs of r.resultSets) for await (const _ of rs.rows) {} await r.opFinished; } }); }

module.exports.handler = async function (event) {
  const h = {}; for (const k of Object.keys((event && event.headers) || {})) h[k.toLowerCase()] = String(event.headers[k]);
  const want = String(process.env.ADMIN_SECRET || ''), got = String(h['x-admin'] || '');
  if (!want || got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return { statusCode: 404, body: '{"error":"not_found"}' };
  let body = event.body || ''; if (event.isBase64Encoded) body = Buffer.from(body, 'base64').toString('utf8');
  let b = {}; try { b = JSON.parse(body || '{}'); } catch (e) { return { statusCode: 400, body: '{"error":"bad_json"}' }; }
  const out = [];
  try {
    const d = await driver();
    if (b.op === 'migrate') {
      for (const m of MIGRATIONS) for (const s of statements(m.text)) {
        try { await ddl(d, s); out.push({ ok: true, s: s.slice(0, 60) }); }
        catch (e) { out.push({ ok: /already exists|path exist|name conflict/i.test(String(e.message)), s: s.slice(0, 60), e: String(e.message || e).slice(0, 600) }); }
      }
    } else if (b.op === 'count') {
      for (const t of TABLES) { const r = await dml(d, 'SELECT COUNT(*) AS n FROM `' + t + '`;'); out.push({ t, n: r.sets[0][0].n, ru: r.ru }); }
    } else if (b.op === 'yql') {
      if (b.ddl) { await ddl(d, String(b.text)); out.push({ ok: true }); } else out.push(await dml(d, String(b.text), b.params));
    } else return { statusCode: 400, body: '{"error":"op"}' };
  } catch (e) { return { statusCode: 200, body: JSON.stringify({ ok: false, error: String((e && e.message) || e).slice(0, 2000), out }) }; }
  return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, out }) };
};
