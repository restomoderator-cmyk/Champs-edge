#!/usr/bin/env node
// Собирает папку для загрузки в Яндекс Cloud Functions: dist/yandex (index.js, store-ydb.mjs, package.json, core/).
// Запуск из папки server-matchday: node adapters/yandex/build.mjs. Потом папку запаковать в zip и загрузить (см. DEPLOY.md).
import { mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, copyFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), out = new URL('dist/yandex/', root);
rmSync(out, { recursive: true, force: true }); mkdirSync(new URL('core/', out), { recursive: true });
for (const f of readdirSync(new URL('core/', root))) if (f.endsWith('.mjs') && f !== 'store-sql.mjs') copyFileSync(new URL('core/' + f, root), new URL('core/' + f, out));
writeFileSync(new URL('index.js', out), readFileSync(new URL('adapters/yandex/index.js', root), 'utf8').replace("'../../core/service.mjs'", "'./core/service.mjs'"));
copyFileSync(new URL('adapters/yandex/store-ydb.mjs', root), new URL('store-ydb.mjs', out)); copyFileSync(new URL('adapters/yandex/package.json', root), new URL('package.json', out));
console.log('готово: dist/yandex. Дальше: cd dist/yandex && zip -r ../matchday-yandex.zip .');
