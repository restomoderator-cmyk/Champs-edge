import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { badName, cleanNick, defaultNick, BAD } from '../core/nick.mjs';

test('обычные ники проходят', () => {
  for (const n of ['Малой', 'Штанга 17', 'Kiddo_99', 'Валенок', 'Юла!', 'SNIPER-88', 'Ёжик', 'Рикошет #9', 'Puck Hog', 'Саша']) assert.deepEqual(cleanNick(n), { ok: true, nick: n }, n);
  assert.equal(cleanNick('  Дед   Мороз  ').nick, 'Дед Мороз');
});
test('плохие слова не проходят, в том числе с заменой букв и цифрами', () => {
  for (const n of ['хуй', 'ХУЙ', 'xyй', 'х у й', 'пи3да', 'su4ka', 'f u c k', 'FuCk1ng', 'sh1t', 'бляха', 'Гитлер', 'n1gger', 'жопа', 'ass', 'лох']) { assert.equal(badName(n), true, n); assert.equal(cleanNick(n.length < 2 ? n + n : n).ok, false, n); }
  assert.equal(badName('Штанга'), false); assert.equal(badName('Classic'), false, 'слово ass внутри другого слова не мешает');
});
test('длина, знаки и контакты', () => {
  assert.equal(cleanNick('я').code, 'nick_short'); assert.equal(cleanNick('').code, 'nick_short'); assert.equal(cleanNick(null).code, 'nick_short');
  assert.equal(cleanNick('ОченьДлинныйНикИгрока').code, 'nick_long'); assert.equal(cleanNick('Команда мечты 2014', 24).ok, true);
  assert.equal(cleanNick('<b>я</b>').code, 'nick_chars'); assert.equal(cleanNick('😀😀😀').code, 'nick_chars'); assert.equal(cleanNick('a\u202eb').nick, 'ab');
  assert.equal(cleanNick('vasya@mail').code, 'nick_chars'); assert.equal(cleanNick('site.ru').code, 'nick_contact'); assert.equal(cleanNick('8 916 123-45').code, 'nick_contact'); assert.equal(cleanNick('www.игра').code, 'nick_contact');
});
test('ник по умолчанию: без ввода, одинаковый для одного игрока', () => {
  assert.match(defaultNick('pabc', 'ru'), /^Игрок \d{4}$/); assert.match(defaultNick('pabc', 'en'), /^Player \d{4}$/); assert.equal(defaultNick('pabc', 'ru'), defaultNick('pabc', 'ru')); assert.equal(cleanNick(defaultNick('pabc', 'ru')).ok, true);
});
test('сверка с двором: список плохих слов тот же, что в dvor-next.js', (t) => {
  const file = new URL('../../minigames/dvor-next.js', import.meta.url); if (!existsSync(file)) return t.skip('файла двора рядом нет');
  const src = readFileSync(file, 'utf8'), a = src.indexOf('var DVBAD = {'), b = src.indexOf('};', a) + 1, yard = new Function('return ' + src.slice(a + 'var DVBAD = '.length, b))();
  assert.deepEqual(BAD.sub, yard.sub); assert.deepEqual(BAD.exact, yard.exact);
});
