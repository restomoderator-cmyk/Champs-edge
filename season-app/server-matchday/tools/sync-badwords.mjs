#!/usr/bin/env node
// Переносит список плохих слов из двора (season-app/minigames/dvor-next.js, DVBAD) в core/nick.mjs.
// Запускать, когда список во дворе поменялся: node tools/sync-badwords.mjs. Тест test/nick.test.mjs сам заметит расхождение.
import { readFileSync, writeFileSync } from 'node:fs';
const yard = readFileSync(new URL('../../minigames/dvor-next.js', import.meta.url), 'utf8'), a = yard.indexOf('var DVBAD = {'), b = yard.indexOf('};', a) + 2;
if (a < 0) { console.error('в dvor-next.js не найден DVBAD'); process.exit(1); }
const list = yard.slice(a, b).replace('var DVBAD =', 'export const BAD =').replace(/^  /gm, '');
const file = new URL('../core/nick.mjs', import.meta.url), src = readFileSync(file, 'utf8'), A = '// --- список: начало (переносится автоматически) ---\n', B = '\n// --- список: конец ---';
const i = src.indexOf(A), j = src.indexOf(B); if (i < 0 || j < 0) { console.error('в nick.mjs нет меток списка'); process.exit(1); }
writeFileSync(file, src.slice(0, i + A.length) + list + src.slice(j)); console.log('список перенесён');
