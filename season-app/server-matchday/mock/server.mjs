#!/usr/bin/env node
// Локальный сервер «Матча дня» для проб на своём компьютере. Только стандартная библиотека node (22.13+).
//   node mock/server.mjs                         один регион на http://localhost:8787, данные в памяти
//   node mock/server.mjs --two                   два региона (ru :8787 и na :8788) с обменом раз в 5 секунд
//   node mock/server.mjs --db /tmp/matchday.db   данные в файле SQLite (переживают перезапуск)
//   node mock/server.mjs --static ..             заодно раздаёт папку с игрой: http://localhost:8787/season-next.html
//   node mock/server.mjs --port 9000 --fast      --fast: не помечать результаты «слишком быстро» (удобно для проб)
// Секреты здесь учебные и годятся только для локальных проб. На настоящих серверах секреты задаются в настройках платформы.
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, extname, sep } from 'node:path';
import { createService } from '../core/service.mjs';
import { memoryStore } from '../core/store-memory.mjs';
import { sqlStore, nodeSqliteDb } from '../core/store-sql.mjs';

const args = process.argv.slice(2), flag = (n) => args.includes('--' + n), val = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const PORT = Number(val('port', process.env.PORT || 8787)), TWO = flag('two'), DBFILE = val('db', ''), STATIC = val('static', '') ? resolve(val('static', '')) : '';
const secrets = { auth: process.env.AUTH_SECRET || 'local-dev-auth-secret-not-for-production', sync: process.env.SYNC_SECRET || 'local-dev-sync-secret-not-for-production', admin: process.env.ADMIN_SECRET || 'local-admin' };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };

async function makeStore(region) {
  if (!DBFILE) return memoryStore();
  const { DatabaseSync } = await import('node:sqlite'), d = new DatabaseSync(TWO ? DBFILE + '.' + region : DBFILE);
  d.exec(readFileSync(new URL('../migrations/d1/0001_init.sql', import.meta.url), 'utf8')); return sqlStore(nodeSqliteDb(d));
}
function serveStatic(req, res) {
  if (!STATIC) return false; const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = resolve(join(STATIC, p === '/' ? 'index.html' : p));
  if (file !== STATIC && !file.startsWith(STATIC + sep)) return false; if (!existsSync(file) || !statSync(file).isFile()) return false;
  res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(readFileSync(file)); return true;
}
async function region(name, port, peerName, peerPort) {
  const peer = peerName ? { name: peerName, send: async (body, headers) => (await fetch('http://127.0.0.1:' + peerPort + '/v1/sync', { method: 'POST', headers, body })).text() } : null;
  const svc = createService({ store: await makeStore(name), region: name, secrets, peer, config: { publicUrl: 'http://localhost:' + PORT + '/', checkSpeed: !flag('fast') }, onError: (e) => console.error(e) });
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (!u.pathname.startsWith('/v1/')) { if (serveStatic(req, res)) return; res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('Сервер «Матча дня» (' + name + '). Проверка: /v1/health'); }
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > 4e6) req.destroy(); else chunks.push(c); });
    req.on('end', async () => {
      const r = await svc.handle({ method: req.method, path: u.pathname, query: Object.fromEntries(u.searchParams), headers: req.headers, body: Buffer.concat(chunks).toString('utf8'), ip: req.socket.remoteAddress || '', country: req.headers['x-country'] || '' });
      console.log(new Date().toISOString().slice(11, 19), name, req.method, u.pathname, r.status, r.body && r.body.error ? r.body.error : '');
      res.writeHead(r.status, r.headers); res.end(r.body == null ? '' : JSON.stringify(r.body));
    });
  });
  await new Promise((ok) => server.listen(port, ok));
  console.log('регион ' + name + ': http://localhost:' + port + '/v1/health');
  return { svc, server };
}

const a = await region(TWO ? 'ru' : val('region', 'ru'), PORT, TWO ? 'na' : '', PORT + 1);
if (TWO) { await region('na', PORT + 1, 'ru', PORT); setInterval(async () => { const r = await a.svc.cron(); if (r.sync && (r.sync.sent || r.sync.got || !r.sync.ok)) console.log('обмен:', JSON.stringify(r.sync)); }, 5000); }
else setInterval(() => a.svc.cron().catch(() => {}), 60000);
if (STATIC) console.log('игра: http://localhost:' + PORT + '/  (папка ' + STATIC + ')');
