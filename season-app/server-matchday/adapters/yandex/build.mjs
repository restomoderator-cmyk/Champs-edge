#!/usr/bin/env node
// Собирает папки для загрузки в Яндекс Cloud Functions. Запуск из папки server-matchday: node adapters/yandex/build.mjs
//   dist/yandex        основная функция (index.js, store-ydb.mjs, subscribe-ru.mjs, metadata-token.js, package.json, core/)
//   dist/yandex-tools  служебная функция для миграций и проверки базы (tools-fn.js, metadata-token.js, migrations.json, package.json)
// Зависимость ydb-sdk Яндекс ставит сам по package.json при загрузке версии. Порядок выкладки: DEPLOY-LOG-yandex-18dec.md.
import { mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, copyFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), out = new URL('dist/yandex/', root), tools = new URL('dist/yandex-tools/', root);
rmSync(out, { recursive: true, force: true }); mkdirSync(new URL('core/', out), { recursive: true });
for (const f of readdirSync(new URL('core/', root))) if (f.endsWith('.mjs') && f !== 'store-sql.mjs') copyFileSync(new URL('core/' + f, root), new URL('core/' + f, out));
writeFileSync(new URL('index.js', out), readFileSync(new URL('adapters/yandex/index.js', root), 'utf8').replace("'../../core/service.mjs'", "'./core/service.mjs'"));
copyFileSync(new URL('adapters/yandex/store-ydb.mjs', root), new URL('store-ydb.mjs', out)); copyFileSync(new URL('adapters/yandex/subscribe-ru.mjs', root), new URL('subscribe-ru.mjs', out)); copyFileSync(new URL('adapters/yandex/package.json', root), new URL('package.json', out));

rmSync(tools, { recursive: true, force: true }); mkdirSync(tools, { recursive: true });
copyFileSync(new URL('adapters/yandex/tools-fn.js', root), new URL('tools-fn.js', tools)); copyFileSync(new URL('adapters/yandex/package.json', root), new URL('package.json', tools));
const migs = readdirSync(new URL('migrations/ydb/', root)).filter((f) => f.endsWith('.yql')).sort().map((name) => ({ name, text: readFileSync(new URL('migrations/ydb/' + name, root), 'utf8') }));
writeFileSync(new URL('migrations.json', tools), JSON.stringify(migs));
for (const d of [out, tools]) copyFileSync(new URL('adapters/yandex/metadata-token.js', root), new URL('metadata-token.js', d));
console.log('готово: dist/yandex и dist/yandex-tools. Дальше: cd dist/yandex && zip -r ../matchday-yandex.zip .');
