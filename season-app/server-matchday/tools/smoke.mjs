#!/usr/bin/env node
// Быстрая проверка живого сервера по всем действиям: node tools/smoke.mjs http://localhost:8787 [адрес второго региона]
// Создаёт двух пробных игроков, играет день, дружит, собирает команду и в конце стирает за собой всё.
// Со вторым адресом дополнительно ждёт, пока результат доедет до второго региона (до 5 минут).
import { codeMake, parseDay, dayKeyAt } from '../core/rules.mjs';

const base = (process.argv[2] || '').replace(/\/+$/, ''), base2 = (process.argv[3] || '').replace(/\/+$/, ''); if (!base) { console.error('нужен адрес: node tools/smoke.mjs https://...'); process.exit(2); }
let bad = 0; const ck = (ok, name, extra) => { if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (extra && !ok ? '  ' + JSON.stringify(extra) : '')); };
const call = async (b, method, path, body, tok) => { const r = await fetch(b + '/v1/' + path, { method, headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json(); } catch (e) {} return { status: r.status, body: j || {} }; };
const rnd = () => 'smoke-' + Math.random().toString(36).slice(2).padEnd(12, 'x') + Date.now().toString(36);
const day = dayKeyAt(Date.now()), res = (sl, qz, mt, more) => ({ day, sl, qz, mt, total: sl + qz + mt, max: 1000, code: codeMake(parseDay(day).idx, sl, qz, mt), ...more });

const h = await call(base, 'GET', 'health'); ck(h.body.ok === true, 'сервер отвечает, регион ' + h.body.region, h);
const A = (await call(base, 'POST', 'register', { device: rnd(), nick: 'Проба А' })).body, B = (await call(base, 'POST', 'register', { device: rnd(), nick: 'Проба Б' })).body;
ck(A.pid && B.pid, 'два игрока записаны', [A, B]); const ta = A.pid + '.' + A.token, tb = B.pid + '.' + B.token;
ck((await call(base, 'POST', 'nick', { nick: 'хуй' }, ta)).body.error === 'nick_bad', 'плохой ник не принят');
ck((await call(base, 'POST', 'nick', { nick: 'Проба АА' }, ta)).body.nick === 'Проба АА', 'ник меняется');
const st = await call(base, 'POST', 'day/start', { day }, ta); ck(!!st.body.start, 'пропуск начала дня выдан', st);
const r1 = await call(base, 'POST', 'day/result', res(30, 20, 0, { start: st.body.start }), ta); ck(r1.body.ok === true, 'результат принят', r1);
ck((await call(base, 'POST', 'day/result', res(30, 20, 0, { start: st.body.start }), ta)).body.dup === true, 'повтор не задвоил');
ck((await call(base, 'POST', 'day/result', res(300, 300, 400), ta)).body.error === 'already', 'вторая попытка за день отклонена');
ck((await call(base, 'POST', 'day/result', { ...res(300, 300, 400), total: 5000 }, tb)).status === 422, 'невозможные очки отклонены');
ck((await call(base, 'POST', 'day/result', res(10, 10, 0), tb)).body.ok === true, 'результат второго игрока принят');
const w = await call(base, 'GET', 'day/table?day=' + day + '&scope=world', null, ta); ck(Array.isArray(w.body.rows) && w.body.me && w.body.me.total === 50, 'мировая таблица читается', w);
ck((await call(base, 'GET', 'day/table?day=' + day + '&scope=country', null, ta)).status === 200, 'таблица страны читается');
const inv = await call(base, 'POST', 'invite', {}, ta); ck(!!inv.body.code, 'ссылка-приглашение создана', inv);
ck((await call(base, 'POST', 'invite/accept', { code: inv.body.code }, tb)).body.friend, 'приглашение принято');
const fr = await call(base, 'GET', 'day/table?day=' + day + '&scope=friends', null, tb); ck(fr.body.rows && fr.body.rows.length === 2, 'таблица друзей: двое', fr);
const tm = await call(base, 'POST', 'team', { name: 'Проба команда' }, ta); ck(tm.body.team && tm.body.team.code, 'команда создана', tm);
ck((await call(base, 'POST', 'team/join', { code: tm.body.team.code }, tb)).body.team, 'вход в команду по ссылке');
const tt = await call(base, 'GET', 'day/table?day=' + day + '&scope=team&team=' + tm.body.team.id, null, tb); ck(tt.body.rows && tt.body.rows.length === 2, 'таблица команды: двое', tt);
ck((await call(base, 'GET', 'team/members?team=' + tm.body.team.id, null, ta)).body.members.length === 2, 'состав команды читается');
ck((await call(base, 'POST', 'team/edit', { team: tm.body.team.id, name: 'Проба 2', newCode: true }, ta)).body.team, 'команда правится создателем');
ck((await call(base, 'GET', 'me', null, ta)).body.results.length === 1, 'мои данные читаются');
ck((await call(base, 'GET', 'friends', null, 'p' + 'a'.repeat(15) + '.' + 'a'.repeat(26))).status === 401, 'чужой пропуск не пускает');
if (base2) {
  let seen = false; for (let i = 0; i < 30 && !seen; i++) { const t2 = await call(base2, 'GET', 'day/table?day=' + day + '&scope=friends', null, tb); seen = !!(t2.body.rows && t2.body.rows.length === 2); if (!seen) await new Promise((r) => setTimeout(r, 10000)); }
  ck(seen, 'результаты и дружба доехали до второго региона');
}
ck((await call(base, 'POST', 'me/delete', {}, ta)).body.deleted && (await call(base, 'POST', 'me/delete', {}, tb)).body.deleted, 'пробные игроки стёрты');
console.log(bad ? 'НЕ ПРОШЛО: ' + bad : 'ВСЁ В ПОРЯДКЕ'); process.exit(bad ? 1 : 0);
