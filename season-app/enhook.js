// Английский режим для ботов и проверок: SEASON_LANG=en ставит язык в сохранение, а всё, что игра не смогла перевести
// (русские буквы на экране или на льду), пишется в файл SEASON_LEAK (по строке JSON на находку). Используют botplay.js, pathbot.js, encheck.js.
const fs = require('fs');
module.exports = function (page, state, where) {
  const lang = process.env.SEASON_LANG; if (lang && state) state.lang = lang;
  const file = process.env.SEASON_LEAK; const seen = module.exports.seen;
  page.on('console', m => { let t; try { t = m.text(); } catch (e) { return; } if (t.indexOf('ENLEAK\t') !== 0) return; const q = t.split('\t'); if (seen[q[1]]) return; seen[q[1]] = q[2];
    if (file) fs.appendFileSync(file, JSON.stringify({ ru: q[1], got: q[2], from: q[3] || '', where: typeof where === 'function' ? where() : where || '' }) + '\n'); });
  return state;
};
module.exports.seen = {};
