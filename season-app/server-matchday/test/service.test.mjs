import test from 'node:test';
import assert from 'node:assert/strict';
import { world, result, play, STORES, clock, MIN, HOUR, DAY, ADMIN } from './helpers.mjs';
import { FLAG } from '../core/service.mjs';
import * as sign from '../core/sign.mjs';

const D17 = 20261217, D18 = 20261218;

for (const kind of Object.keys(STORES)) {
  const T = (name, fn) => test(`[${kind}] ${name}`, fn);

  T('запись игрока: номер и пропуск, повторная запись даёт того же игрока', async () => {
    const w = await world({ kind }), a = await w.player('Малой');
    assert.match(a.pid, /^p[a-z0-9]{15}$/); assert.equal(a.nick, 'Малой'); assert.equal(a.reg.country, 'RU');
    const again = await w.call('POST', 'register', { device: a.device, nick: 'Другой' }); assert.equal(again.body.pid, a.pid); assert.equal(again.body.nick, 'Малой', 'повторная запись ник не меняет');
    assert.equal((await w.call('POST', 'register', { device: 'коротко' })).body.error, 'bad_device');
    const bad = await w.call('POST', 'register', { device: 'device-with-bad-nick-0001', nick: 'хуй' }); assert.equal(bad.status, 200); assert.equal(bad.body.nickError, 'nick_bad'); assert.match(bad.body.nick, /^Игрок \d{4}$/);
    const en = await w.call('POST', 'register', { device: 'device-english-000000001', lang: 'en' }, null, { country: 'CA' }); assert.match(en.body.nick, /^Player \d{4}$/); assert.equal(en.body.country, 'CA');
  });

  T('без пропуска и с чужим пропуском не пускает', async () => {
    const w = await world({ kind }), a = await w.player('Малой');
    assert.equal((await w.call('GET', 'friends')).status, 401);
    assert.equal((await w.call('GET', 'friends', null, a.pid + '.' + 'a'.repeat(26))).body.error, 'bad_auth');
    assert.equal((await w.call('GET', 'friends', null, 'p' + 'a'.repeat(15) + '.' + a.token.split('.')[1])).body.error, 'bad_auth', 'пропуск одного игрока не подходит другому');
    assert.equal((await w.call('GET', 'friends', null, a.token)).status, 200);
  });

  T('результат дня: принят, место в мировой таблице, повтор не дублирует', async () => {
    const w = await world({ kind }), a = await w.player('Малой'), b = await w.player('Штанга'), c = await w.player('Юла');
    assert.deepEqual((await play(w, a, D17, 250, 200, 230)).body, { ok: true, total: 680, counted: true, world: { rank: 1, count: 1 } });
    assert.equal((await play(w, b, D17, 300, 300, 400)).body.world.rank, 1);
    assert.equal((await play(w, c, D17, 250, 200, 230)).body.world.rank, 2, 'равные очки делят место');
    const t = (await w.call('GET', 'day/table?day=' + D17 + '&scope=world', null, a.token)).body;
    assert.equal(t.count, 3); assert.deepEqual(t.rows.map((r) => [r.rank, r.n, r.total]), [[1, 'Штанга', 1000], [2, 'Малой', 680], [2, 'Юла', 680]]);
    assert.equal(t.rows[1].me, true); assert.equal(t.rows[0].pid, undefined, 'в мировой таблице номеров игроков нет'); assert.deepEqual(t.me, { total: 680, sl: 250, qz: 200, mt: 230, counted: true, rank: 2 });
  });

  T('повтор и подделка: тот же результат второй раз, другой результат за тот же день, чужой и поддельный пропуск начала', async () => {
    const w = await world({ kind }), a = await w.player('Малой'), b = await w.player('Штанга');
    const s = (await w.call('POST', 'day/start', { day: D17 }, a.token)).body.start; w.now.add(5 * MIN);
    const body = result(D17, 250, 200, 230, { start: s });
    assert.equal((await w.call('POST', 'day/result', body, a.token)).body.ok, true);
    const again = await w.call('POST', 'day/result', body, a.token); assert.equal(again.status, 200); assert.equal(again.body.dup, true); assert.equal(again.body.world.count, 1, 'повтор не добавил строку');
    const better = await w.call('POST', 'day/result', result(D17, 300, 300, 400, { start: s }), a.token); assert.equal(better.status, 409); assert.equal(better.body.error, 'already'); assert.equal(better.body.total, 680);
    // Штанга берёт пропуск начала Малого: не подходит
    assert.equal((await w.call('POST', 'day/result', result(D17, 300, 300, 400, { start: s }), b.token)).body.error, 'bad_start');
    // пропуск от другого дня
    assert.equal((await w.call('POST', 'day/result', result(D18, 300, 300, 400, { start: s }), b.token)).body.error, 'bad_start');
    // пропуск, подписанный чужим секретом, и просто мусор
    const forged = await sign.startMake('chuzhoj-sekret-0123456789', b.pid, D17, w.now() - 10 * MIN);
    assert.equal((await w.call('POST', 'day/result', result(D17, 300, 300, 400, { start: forged }), b.token)).body.error, 'bad_start');
    assert.equal((await w.call('POST', 'day/result', result(D17, 300, 300, 400, { start: 'abc' }), b.token)).body.error, 'bad_start');
    // пропуск «из будущего»
    const future = await sign.startMake('test-auth-secret-0123456789', b.pid, D17, w.now() + HOUR);
    assert.equal((await w.call('POST', 'day/result', result(D17, 300, 300, 400, { start: future }), b.token)).body.error, 'bad_start');
    // неверные очки не проходят и через сервер
    assert.equal((await w.call('POST', 'day/result', { ...result(D17, 300, 300, 400, { start: s }), total: 1200 }, b.token)).status, 422);
    assert.equal((await w.call('POST', 'day/result', 'не json', b.token)).body.error, 'bad_json');
    assert.equal((await w.call('GET', 'day/table?day=' + D17, null, a.token)).body.count, 1);
  });

  T('слишком быстро и без пропуска начала: результат принят, виден друзьям, но в мировую таблицу не идёт', async () => {
    const w = await world({ kind }), a = await w.player('Малой'), b = await w.player('Штанга'), c = await w.player('Юла');
    const s = (await w.call('POST', 'day/start', { day: D17 }, a.token)).body.start; w.now.add(3000);   // 1000 очков за три секунды
    const fast = await w.call('POST', 'day/result', result(D17, 300, 300, 400, { start: s }), a.token); assert.equal(fast.body.ok, true); assert.equal(fast.body.counted, false);
    assert.equal((await w.store.getResult(D17, a.pid)).flags, FLAG.TOO_FAST);
    const nostart = await w.call('POST', 'day/result', result(D17, 100, 100, 60), b.token); assert.equal(nostart.body.counted, false); assert.equal((await w.store.getResult(D17, b.pid)).flags, FLAG.NO_START);
    await play(w, c, D17, 120, 80, 0);
    const t = (await w.call('GET', 'day/table?day=' + D17, null, a.token)).body; assert.deepEqual(t.rows.map((r) => r.n), ['Юла']); assert.equal(t.count, 1); assert.equal(t.me.counted, false); assert.equal(t.me.rank, null);
    // дружат все трое: в таблице друзей видны все
    for (const x of [b, c]) { const inv = (await w.call('POST', 'invite', {}, a.token)).body.code; await w.call('POST', 'invite/accept', { code: inv }, x.token); }
    const f = (await w.call('GET', 'day/table?day=' + D17 + '&scope=friends', null, a.token)).body; assert.deepEqual(f.rows.map((r) => [r.rank, r.n, r.total]), [[1, 'Малой', 1000], [2, 'Штанга', 260], [3, 'Юла', 200]]); assert.ok(f.rows[1].pid);
  });

  T('смена дня и часовые пояса: завтрашний день закрыт, вчерашний принимается с запасом, потом закрывается', async () => {
    const now = clock('2026-12-17T12:00:00Z'), w = await world({ kind, now }), a = await w.player('Малой'), b = await w.player('Kiddo', { country: 'US' }), c = await w.player('Юла');
    assert.equal((await w.call('POST', 'day/start', { day: 20261219 }, a.token)).body.error, 'day_early');
    assert.equal((await w.call('POST', 'day/result', result(20261219, 100, 100, 0), a.token)).body.error, 'day_early');
    // 18-е уже идёт в поясах от UTC+12 и восточнее (там за полночь), сервер его принимает
    assert.equal((await w.call('POST', 'day/start', { day: D18 }, a.token)).status, 200);
    // а с поясом Москвы 18-е ещё не началось
    assert.equal((await w.call('POST', 'day/start', { day: D18, tz: 180 }, a.token)).body.error, 'day_early');
    assert.equal((await play(w, a, D17, 200, 200, 230)).body.ok, true);
    // Москва перешла на 18-е (21:00 по Гринвичу), в Америке ещё 17-е: оба дня открыты одновременно, таблицы у них разные
    now.set('2026-12-17T22:00:00Z');
    assert.equal((await play(w, b, D17, 300, 250, 400)).body.world.rank, 1); assert.equal((await play(w, a, D18, 150, 100, 0)).body.world.count, 1);
    assert.equal((await w.call('GET', 'day/table?day=' + D17, null, a.token)).body.count, 2); assert.equal((await w.call('GET', 'day/table?day=' + D18, null, a.token)).body.count, 1);
    // 17-е кончилось везде, начать его уже нельзя, но результат без сети ещё сутки принимается
    now.set('2026-12-18T14:00:00Z');
    assert.equal((await w.call('POST', 'day/start', { day: D17 }, c.token)).body.error, 'day_closed');
    const late = await w.call('POST', 'day/result', result(D17, 100, 100, 0), c.token); assert.equal(late.body.ok, true); assert.equal(late.body.counted, false, 'без пропуска начала идёт только в таблицы друзей и команды');
    assert.equal((await w.call('GET', 'day/table?day=' + D17, null, a.token)).body.state, 'grace');
    now.set('2026-12-19T13:00:00Z');
    const d = await w.player('Пушка'); assert.equal((await w.call('POST', 'day/result', result(D17, 100, 100, 0), d.token)).body.error, 'day_closed');
    // таблица прошедшего дня читается
    assert.equal((await w.call('GET', 'day/table?day=' + D17, null, d.token)).body.rows[0].n, 'Kiddo');
  });

  T('таблица страны', async () => {
    const w = await world({ kind }), ru1 = await w.player('Малой'), ru2 = await w.player('Штанга'), ca = await w.player('Maple', { country: 'CA' }), us = await w.player('Kiddo', { country: 'US' });
    await play(w, ru1, D17, 100, 100, 0); await play(w, ru2, D17, 200, 100, 0); await play(w, ca, D17, 300, 300, 400); await play(w, us, D17, 300, 200, 0);
    const t = (await w.call('GET', 'day/table?day=' + D17 + '&scope=country', null, ru1.token)).body; assert.equal(t.title, 'RU'); assert.equal(t.count, 2); assert.deepEqual(t.rows.map((r) => r.n), ['Штанга', 'Малой']); assert.equal(t.me.rank, 2);
    const wt = (await w.call('GET', 'day/table?day=' + D17 + '&scope=world&limit=2', null, ru1.token)).body; assert.equal(wt.rows.length, 2); assert.equal(wt.count, 4); assert.equal(wt.me.rank, 4); assert.equal(wt.rows[0].c, 'CA');
    assert.equal((await w.call('GET', 'day/table?day=' + D17 + '&scope=galaxy', null, ru1.token)).body.error, 'bad_scope');
  });

  T('друзья по ссылке: приглашение, взаимность, сам себя, протухшая и поддельная ссылка, удаление', async () => {
    const w = await world({ kind }), a = await w.player('Малой'), b = await w.player('Штанга'), c = await w.player('Юла');
    const inv = (await w.call('POST', 'invite', {}, a.token)).body; assert.match(inv.code, /^[a-z0-9]{21}$/); assert.equal(inv.url, 'https://edgeseason.com/?f=' + inv.code); assert.ok(inv.until > w.now() + 7 * DAY - 1);
    assert.equal((await w.call('POST', 'invite/accept', { code: inv.code }, a.token)).body.error, 'self');
    const ok = await w.call('POST', 'invite/accept', { code: inv.code.toUpperCase() }, b.token); assert.equal(ok.body.friend.nick, 'Малой');
    assert.equal((await w.call('POST', 'invite/accept', { code: inv.code }, b.token)).body.already, true);
    assert.deepEqual((await w.call('GET', 'friends', null, a.token)).body.friends.map((f) => f.nick), ['Штанга'], 'дружба взаимная');
    const bad = inv.code.slice(0, 20) + (inv.code[20] === 'a' ? 'b' : 'a'); assert.equal((await w.call('POST', 'invite/accept', { code: bad }, c.token)).body.error, 'bad_invite');
    assert.equal((await w.call('POST', 'invite/accept', { code: 'мусор' }, c.token)).body.error, 'bad_invite');
    w.now.add(15 * DAY); assert.equal((await w.call('POST', 'invite/accept', { code: inv.code }, c.token)).body.error, 'bad_invite', 'через две недели ссылка не работает');
    await w.call('POST', 'friends/remove', { pid: a.pid }, b.token);
    assert.equal((await w.call('GET', 'friends', null, a.token)).body.friends.length, 0); assert.equal((await w.call('GET', 'friends', null, b.token)).body.friends.length, 0);
  });

  T('команда: тренер создаёт, ребята входят по ссылке, таблица команды, смена ссылки, исключение, выход', async () => {
    const w = await world({ kind, config: { teamMax: 3 } }), coach = await w.player('Тренер'), a = await w.player('Малой'), b = await w.player('Штанга'), c = await w.player('Юла'), out = await w.player('Чужой');
    assert.equal((await w.call('POST', 'team', { name: 'жопа' }, coach.token)).body.error, 'nick_bad');
    const team = (await w.call('POST', 'team', { name: 'Грани 2014' }, coach.token)).body.team; assert.match(team.id, /^t[a-z0-9]{10}$/); assert.equal(team.owner, true); assert.equal(team.url, 'https://edgeseason.com/?t=' + team.code);
    const j = await w.call('POST', 'team/join', { code: team.code }, a.token); assert.equal(j.body.team.name, 'Грани 2014'); assert.equal(j.body.team.members, 2); assert.equal(j.body.team.code, undefined, 'ссылку видит только создатель');
    assert.equal((await w.call('POST', 'team/join', { code: team.code }, a.token)).body.already, true);
    await w.call('POST', 'team/join', { code: team.code }, b.token);
    assert.equal((await w.call('POST', 'team/join', { code: team.code }, c.token)).body.error, 'team_full');
    assert.equal((await w.call('POST', 'team/join', { code: team.code.slice(0, 15) + (team.code[15] === 'a' ? 'b' : 'a') }, c.token)).body.error, 'bad_code');
    await play(w, coach, D17, 100, 100, 0); await play(w, a, D17, 300, 200, 230); await play(w, b, D17, 50, 50, 0); await play(w, out, D17, 300, 300, 400);
    const t = (await w.call('GET', 'day/table?day=' + D17 + '&scope=team&team=' + team.id, null, a.token)).body; assert.equal(t.title, 'Грани 2014'); assert.deepEqual(t.rows.map((r) => r.n), ['Малой', 'Тренер', 'Штанга']);
    assert.equal((await w.call('GET', 'day/table?day=' + D17 + '&scope=team&team=' + team.id, null, out.token)).body.error, 'not_member');
    assert.equal((await w.call('GET', 'team/members?team=' + team.id, null, a.token)).body.members.length, 3);
    // править команду может только создатель
    assert.equal((await w.call('POST', 'team/edit', { team: team.id, name: 'Моя' }, a.token)).body.error, 'not_owner');
    const e = (await w.call('POST', 'team/edit', { team: team.id, name: 'Грани 2015', newCode: true, kick: b.pid }, coach.token)).body.team; assert.equal(e.name, 'Грани 2015'); assert.equal(e.members, 2); assert.notEqual(e.code, team.code);
    assert.equal((await w.call('POST', 'team/join', { code: team.code }, c.token)).body.error, 'bad_code', 'старая ссылка больше не работает');
    assert.equal((await w.call('POST', 'team/join', { code: e.code }, c.token)).body.team.members, 3);
    await w.call('POST', 'team/leave', { team: team.id }, a.token); assert.deepEqual((await w.call('GET', 'teams', null, a.token)).body.teams, []);
    assert.equal((await w.call('GET', 'teams', null, coach.token)).body.teams[0].members, 2);
    // создатель ушёл: команда закрыта
    assert.equal((await w.call('POST', 'team/leave', { team: team.id }, coach.token)).body.closed, true); assert.deepEqual((await w.call('GET', 'teams', null, c.token)).body.teams, []);
    assert.equal((await w.call('POST', 'team/join', { code: e.code }, a.token)).body.error, 'no_team');
  });

  T('смена ника: фильтр и не чаще трёх раз в сутки', async () => {
    const w = await world({ kind }), a = await w.player('Малой');
    assert.equal((await w.call('POST', 'nick', { nick: 'су4ка' }, a.token)).body.error, 'nick_bad'); assert.equal((await w.call('POST', 'nick', { nick: 'a' }, a.token)).body.error, 'nick_short');
    for (const n of ['Малой 1', 'Малой 2', 'Малой 3']) assert.equal((await w.call('POST', 'nick', { nick: n }, a.token)).body.nick, n);
    const r = await w.call('POST', 'nick', { nick: 'Малой 4' }, a.token); assert.equal(r.status, 429); assert.ok(+r.headers['retry-after'] > 0);
    await play(w, a, D17, 100, 100, 0); assert.equal((await w.call('GET', 'day/table?day=' + D17, null, a.token)).body.rows[0].n, 'Малой 3', 'в таблице всегда текущий ник');
    w.now.add(DAY); assert.equal((await w.call('POST', 'nick', { nick: 'Малой 4' }, a.token)).status, 200);
  });

  T('частота: результаты, запись с одного адреса, чтение', async () => {
    const w = await world({ kind, config: { limits: { register: [3, HOUR], submit: [2, DAY], read: [5, 10 * MIN] } } }), a = await w.player('Малой', { ip: '1.1.1.1' });
    for (const d of [D17, 20261216]) assert.equal((await w.call('POST', 'day/result', result(d, 10, 10, 0), a.token)).status, 200);
    assert.equal((await w.call('POST', 'day/result', result(20261218, 10, 10, 0), a.token)).status, 429, 'третий результат за сутки');
    assert.equal((await w.call('POST', 'day/result', result(D17, 10, 10, 0), a.token)).body.dup, true, 'повтор принятого в счёт не идёт');
    await w.player('Вв', { ip: '2.2.2.2' }); await w.player('Гг', { ip: '2.2.2.2' }); await w.player('Дд', { ip: '2.2.2.2' });
    assert.equal((await w.call('POST', 'register', { device: 'device-flood-000000000001' }, null, { ip: '2.2.2.2' })).status, 429);
    assert.equal((await w.call('POST', 'register', { device: 'device-flood-000000000001' }, null, { ip: '3.3.3.3' })).status, 200, 'с другого адреса можно');
    w.now.add(HOUR); assert.equal((await w.call('POST', 'register', { device: 'device-flood-000000000002' }, null, { ip: '2.2.2.2' })).status, 200, 'через час снова можно');
    for (let i = 0; i < 5; i++) assert.equal((await w.call('GET', 'friends', null, a.token)).status, 200);
    assert.equal((await w.call('GET', 'friends', null, a.token)).status, 429);
  });

  T('мои данные и удаление по запросу: стирается всё, место в таблице освобождается', async () => {
    const w = await world({ kind }), a = await w.player('Малой'), b = await w.player('Штанга');
    await play(w, a, D17, 300, 300, 400); await play(w, b, D17, 100, 100, 0);
    const inv = (await w.call('POST', 'invite', {}, a.token)).body.code; await w.call('POST', 'invite/accept', { code: inv }, b.token);
    const team = (await w.call('POST', 'team', { name: 'Двор' }, a.token)).body.team; await w.call('POST', 'team/join', { code: team.code }, b.token);
    const me = (await w.call('GET', 'me', null, a.token)).body; assert.equal(me.player.nick, 'Малой'); assert.equal(me.results.length, 1); assert.deepEqual(me.friends, [b.pid]); assert.deepEqual(Object.keys(me.player).sort(), ['country', 'created', 'lang', 'lastDay', 'nick', 'pid']);
    assert.equal((await w.call('POST', 'me/delete', {}, a.token)).body.deleted, true);
    assert.equal((await w.call('GET', 'me', null, a.token)).body.error, 'gone');
    const t = (await w.call('GET', 'day/table?day=' + D17, null, b.token)).body; assert.equal(t.count, 1); assert.equal(t.me.rank, 1);
    assert.equal((await w.call('GET', 'friends', null, b.token)).body.friends.length, 0); assert.deepEqual((await w.call('GET', 'teams', null, b.token)).body.teams, []);
    assert.equal((await w.store.resultsOf(a.pid)).length, 0); const tomb = await w.store.getPlayer(a.pid); assert.equal(tomb.del, 1); assert.equal(tomb.nick, '');
    // то же устройство может начать заново с чистого листа
    const again = await w.call('POST', 'register', { device: a.device, nick: 'Новый' }); assert.equal(again.body.pid, a.pid); assert.equal(again.body.nick, 'Новый'); assert.equal((await w.call('GET', 'me', null, a.token)).body.results.length, 0);
  });

  T('уборка: старые результаты и давно не заходившие игроки стираются', async () => {
    const w = await world({ kind, config: { keepDays: 35, playerIdleDays: 400 } }), a = await w.player('Малой'), b = await w.player('Штанга');
    await play(w, a, D17, 100, 100, 0); w.now.add(36 * DAY); await w.svc.cleanup(); assert.equal((await w.store.resultsOf(a.pid)).length, 0, 'результат старше 35 дней стёрт');
    assert.equal((await w.store.histGet(D17, 'W')).length, 0);
    w.now.add(200 * DAY); const day = 20270810; await w.call('POST', 'day/result', result(day, 10, 10, 0), b.token);   // Штанга заходил
    w.now.add(200 * DAY); const out = await w.svc.cleanup(); assert.equal(out.idle, 1);
    assert.equal((await w.store.getPlayer(a.pid)).del, 1); assert.equal((await w.store.getPlayer(b.pid)).del, 0);
    w.now.add(31 * DAY); await w.svc.cleanup(); assert.equal(await w.store.getPlayer(a.pid), null, 'отметка об удалении тоже уходит');
  });

  T('модерация: скрыть игрока и сбросить ник можно только с секретом', async () => {
    const w = await world({ kind }), a = await w.player('Малой'), b = await w.player('Штанга');
    await play(w, a, D17, 300, 300, 400); await play(w, b, D17, 100, 100, 0);
    assert.equal((await w.call('POST', 'admin/ban', { pid: a.pid })).status, 404); assert.equal((await w.call('POST', 'admin/ban', { pid: a.pid }, null, { headers: { 'x-admin': 'ne-tot' } })).status, 404);
    const found = (await w.call('POST', 'admin/find', { day: D17, nick: 'мал' }, null, { headers: { 'x-admin': ADMIN } })).body.players; assert.equal(found[0].pid, a.pid);
    const r = await w.call('POST', 'admin/ban', { pid: a.pid, resetNick: 1 }, null, { headers: { 'x-admin': ADMIN } }); assert.equal(r.body.ban, 1); assert.match(r.body.player.nick, /^Игрок/);
    const t = (await w.call('GET', 'day/table?day=' + D17, null, b.token)).body; assert.deepEqual(t.rows.map((x) => x.n), ['Штанга']); assert.equal(t.me.rank, 1);
    await w.call('POST', 'admin/ban', { pid: a.pid, ban: 0 }, null, { headers: { 'x-admin': ADMIN } }); assert.equal((await w.call('GET', 'day/table?day=' + D17, null, b.token)).body.count, 2);
    // счётчики мест можно пересчитать с нуля
    await w.store.histAdd(D17, 'W', 500, 7); assert.equal((await w.call('GET', 'day/table?day=' + D17, null, b.token)).body.count, 9);
    await w.call('POST', 'admin/rebuild', { day: D17 }, null, { headers: { 'x-admin': ADMIN } }); assert.equal((await w.call('GET', 'day/table?day=' + D17, null, b.token)).body.count, 2);
  });

  T('вход по HTTP: проверка связи, неизвестный адрес, большой запрос, разрешённые сайты', async () => {
    const w = await world({ kind, config: { origins: ['https://edgeseason.com'] } }), a = await w.player('Малой');
    const h = await w.call('GET', 'health'); assert.equal(h.body.ok, true); assert.equal(h.body.region, 'ru');
    assert.equal((await w.call('GET', 'nothing', null, a.token)).status, 404); assert.equal((await w.call('POST', 'nick', 'x'.repeat(9000), a.token)).status, 413);
    const ok = await w.call('OPTIONS', 'day/result', null, null, { headers: { origin: 'https://edgeseason.com' } }); assert.equal(ok.status, 204); assert.equal(ok.headers['access-control-allow-origin'], 'https://edgeseason.com');
    const no = await w.call('GET', 'health', null, null, { headers: { origin: 'https://evil.example' } }); assert.equal(no.headers['access-control-allow-origin'], undefined);
  });
}

test('готовая таблица: при потоке запросов база читается раз в 20 секунд, свой результат виден сразу', async () => {
  const w = await world({ config: { boardTtlMs: 20000, checkSpeed: false } }), a = await w.player('Малой'), b = await w.player('Штанга'), sb = (await w.call('POST', 'day/start', { day: D17 }, b.token)).body.start;
  let reads = 0; const top = w.store.topResults; w.store.topResults = (...x) => { reads++; return top(...x); };
  await play(w, a, D17, 100, 100, 0); reads = 0;
  for (let i = 0; i < 50; i++) await w.call('GET', 'day/table?day=' + D17, null, a.token);
  assert.ok(reads <= 1, 'за 50 запросов таблица собрана из базы не больше одного раза: ' + reads);
  // Штанга сыграл, пока готовая таблица ещё старая: в строках его пока нет, но своё место и число игроков он видит верно
  w.now.add(1000); const r = await w.call('POST', 'day/result', result(D17, 300, 300, 400, { start: sb }), b.token); assert.deepEqual(r.body.world, { rank: 1, count: 2 });
  const stale = (await w.call('GET', 'day/table?day=' + D17, null, b.token)).body; assert.equal(stale.me.rank, 1); assert.equal(stale.count, 2);
  w.now.add(21000); const fresh = (await w.call('GET', 'day/table?day=' + D17, null, a.token)).body; assert.deepEqual(fresh.rows.map((x) => x.n), ['Штанга', 'Малой']); assert.equal(fresh.me.rank, 2);
  // второй экземпляр сервера (другая функция в облаке) берёт готовую таблицу из базы, а не собирает заново
  const { createService } = await import('../core/service.mjs'); reads = 0;
  const twin = createService({ store: w.store, region: 'ru', now: w.now, secrets: { auth: 'test-auth-secret-0123456789' }, config: { boardTtlMs: 20000 } });
  const t = await twin.handle({ method: 'GET', path: '/v1/day/table', query: { day: String(D17) }, headers: { authorization: 'Bearer ' + a.token }, body: '' }); assert.equal(t.body.rows.length, 2); assert.equal(reads, 0);
  w.now.add(4 * 864e5); await w.svc.cleanup(); assert.equal(await w.store.getState('board:' + D17 + ':W'), null, 'старые готовые таблицы убираются');
});
