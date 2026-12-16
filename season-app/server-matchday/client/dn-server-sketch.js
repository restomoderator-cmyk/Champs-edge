/* НАБРОСОК клиента сервера «Матча дня». В игру пока НЕ подключён: как подключить, написано в CLIENT.md.
   Стиль как в игре (var, function, без сборки). Проверен тестом test/client.test.mjs против ядра сервера.

   var srv = dnServerMake({ urls: [...], lang: 'ru', onUpdate: function () { перерисовать экран } });
   srv.ready            true, когда адреса заданы
   srv.start(day)       день начат: взять у сервера пропуск начала (звать перед первым этапом в зачёт)
   srv.send(res)        отправить итог дня. Не дошло: лежит в очереди в телефоне и уйдёт при следующем заходе
   srv.table(day, scope, team)   строки таблицы из памяти (или null) и запрос свежих в фоне; придут: вызовется onUpdate
   srv.nick(text), srv.invite(), srv.accept(code), srv.friends(), srv.teamCreate(name), srv.teamJoin(code), srv.teams(), srv.erase()
   Всё, кроме table, возвращает Promise с ответом сервера. Ошибка: Promise с { error: 'код' }.
   В телефоне хранится: номер устройства (случайный), пропуск, очередь неотправленных итогов. Больше ничего. */
function dnServerMake(o) {
  o = o || {};
  var urls = (o.urls || []).slice(), store = o.storage || (typeof localStorage !== 'undefined' ? localStorage : null), doFetch = o.fetch || (typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null);
  var KEY = 'ce_dn_srv', st = load(), cache = {}, busy = {}, good = 0, TIMEOUT = o.timeout || 6000, FRESH = o.fresh || 20000;
  function load() { try { return JSON.parse(store.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save() { try { store.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function rnd() { var a = new Uint8Array(16), s = '', i; (globalThis.crypto || {}).getRandomValues ? globalThis.crypto.getRandomValues(a) : a.forEach(function (_, j) { a[j] = Math.floor(Math.random() * 256); }); for (i = 0; i < 16; i++) s += (a[i] < 16 ? '0' : '') + a[i].toString(16); return s; }
  function tz() { return -new Date().getTimezoneOffset(); }

  // запрос: сначала адрес, который ответил в прошлый раз, потом остальные. Отказ сервера (ответ с кодом) это ответ, а не повод идти на второй адрес
  function call(method, path, body, noAuth, i) {
    i = i || 0; if (!doFetch || !urls.length) return Promise.resolve({ error: 'off' }); if (i >= urls.length) return Promise.resolve({ error: 'net' });
    var base = urls[(good + i) % urls.length], ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, TIMEOUT) : 0;
    var h = { 'content-type': 'application/json' }; if (!noAuth && st.pid) h.authorization = 'Bearer ' + st.pid + '.' + st.token;
    return doFetch(base + '/v1/' + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(t); if (r.status >= 500) throw new Error('5xx'); return r.json().then(function (j) { good = (good + i) % urls.length; return j || {}; }); })
      .catch(function () { clearTimeout(t); return call(method, path, body, noAuth, i + 1); });
  }
  // игрок записывается сам при первом обращении: случайный номер устройства -> открытый номер и пропуск
  var joining = null;
  function me() {
    if (st.pid && st.token) return Promise.resolve(st);
    if (joining) return joining; if (!st.dev) { st.dev = rnd(); save(); }
    joining = call('POST', 'register', { device: st.dev, nick: o.nick || '', lang: o.lang === 'en' ? 'en' : 'ru', country: o.country || '' }, true).then(function (r) {
      joining = null; if (r && r.pid) { st.pid = r.pid; st.token = r.token; st.nick = r.nick; st.country = r.country; save(); } return st;
    });
    return joining;
  }
  function authed(method, path, body) {
    return me().then(function (s) { if (!s.pid) return { error: 'net' }; return call(method, path, body); }).then(function (r) {
      // сервер нас не знает (стёрли данные или сменился секрет): записываемся заново и повторяем один раз
      if (r && (r.error === 'gone' || r.error === 'bad_auth') && !body_retry(body)) { delete st.pid; delete st.token; save(); return me().then(function (s) { return s.pid ? call(method, path, mark(body)) : r; }); }
      return r;
    });
  }
  function mark(b) { b = b || {}; b.__again = 1; return b; } function body_retry(b) { return !!(b && b.__again); }

  function start(day) {
    return authed('POST', 'day/start', { day: day, tz: tz() }).then(function (r) { if (r && r.start) { st.start = { day: day, token: r.start }; save(); } return r; });
  }
  // очередь неотправленных итогов. Уходит по одному, самые старые первыми; сервер сам отбросит повтор и опоздавших
  function flush() {
    var q = st.out || []; if (!q.length || busy.flush) return Promise.resolve(null); busy.flush = 1; var item = q[0];
    return authed('POST', 'day/result', item).then(function (r) {
      busy.flush = 0; var done = r && (r.ok || ['already', 'day_closed', 'day_early', 'bad_score', 'bad_code', 'bad_raw', 'bad_day', 'bad_start', 'bad_body'].indexOf(r.error) >= 0);
      if (done) { st.out = (st.out || []).filter(function (x) { return x.day !== item.day; }); if (r.ok) { st.sent = st.sent || {}; st.sent[item.day] = { total: r.total, counted: r.counted, rank: r.world && r.world.rank, count: r.world && r.world.count }; } save(); cache = {}; if (o.onUpdate) try { o.onUpdate(); } catch (e) {} if ((st.out || []).length) return flush(); }
      return r;
    });
  }
  function send(res) {
    var item = { day: res.day, sl: res.sl, qz: res.qz, mt: res.mt, total: res.total, max: res.max || 1000, code: res.code, tz: tz() };
    if (res.raw) item.raw = res.raw; if (st.start && st.start.day === res.day) item.start = st.start.token;
    st.out = (st.out || []).filter(function (x) { return x.day !== res.day; }); st.out.push(item); while (st.out.length > 7) st.out.shift(); save();
    return flush();
  }
  // таблица: отдаём то, что в памяти, и тихо обновляем. Игра рисует синхронно, поэтому так
  function table(day, scope, team) {
    scope = scope || 'world'; var k = day + '|' + scope + '|' + (team || ''), c = cache[k], now = Date.now();
    if ((!c || now - c.at > FRESH) && !busy[k]) {
      busy[k] = 1;
      authed('GET', 'day/table?day=' + day + '&scope=' + scope + (team ? '&team=' + encodeURIComponent(team) : '')).then(function (r) {
        busy[k] = 0; if (r && r.rows) { cache[k] = { at: Date.now(), data: r }; if (o.onUpdate) try { o.onUpdate(); } catch (e) {} } else if (!cache[k]) cache[k] = { at: Date.now() - FRESH + 5000, data: null };
      });
      if ((st.out || []).length) flush();
    }
    return c && c.data ? c.data.rows.map(function (r) { return { n: r.n, total: r.total, me: !!r.me, rank: r.rank, c: r.c, pid: r.pid }; }) : null;
  }
  function info(day, scope, team) { var c = cache[day + '|' + (scope || 'world') + '|' + (team || '')]; return c && c.data ? { count: c.data.count, me: c.data.me, title: c.data.title } : null; }

  return {
    ready: !!(urls.length && doFetch && store), start: start, send: send, table: table, info: info, flush: flush,
    me: me, state: function () { return { pid: st.pid || '', nick: st.nick || '', waiting: (st.out || []).length, sent: st.sent || {} }; },
    nick: function (text) { return authed('POST', 'nick', { nick: text }).then(function (r) { if (r && r.nick) { st.nick = r.nick; save(); cache = {}; } return r; }); },
    invite: function () { return authed('POST', 'invite', {}); },
    accept: function (code) { return authed('POST', 'invite/accept', { code: code }).then(function (r) { cache = {}; return r; }); },
    friends: function () { return authed('GET', 'friends'); },
    unfriend: function (pid) { return authed('POST', 'friends/remove', { pid: pid }).then(function (r) { cache = {}; return r; }); },
    teamCreate: function (name) { return authed('POST', 'team', { name: name }); },
    teamJoin: function (code) { return authed('POST', 'team/join', { code: code }); },
    teamLeave: function (id) { return authed('POST', 'team/leave', { team: id }); },
    teamEdit: function (id, ch) { ch = ch || {}; ch.team = id; return authed('POST', 'team/edit', ch); },
    teams: function () { return authed('GET', 'teams'); },
    members: function (id) { return authed('GET', 'team/members?team=' + encodeURIComponent(id)); },
    myData: function () { return authed('GET', 'me'); },
    erase: function () { return authed('POST', 'me/delete', {}).then(function (r) { if (r && r.deleted) { st = {}; save(); cache = {}; } return r; }); }
  };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { dnServerMake: dnServerMake };
