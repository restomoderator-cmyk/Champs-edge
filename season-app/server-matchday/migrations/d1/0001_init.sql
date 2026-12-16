-- «Матч дня», база для Cloudflare D1 (SQLite). Применяется командой: wrangler d1 migrations apply matchday
-- Персональных данных нет: ник, страна (две буквы), очки. Номер игрока это отпечаток случайного номера устройства.

CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY, nick TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL DEFAULT 0, nick_at INTEGER NOT NULL DEFAULT 0,
  seen INTEGER NOT NULL DEFAULT 0, ban INTEGER NOT NULL DEFAULT 0, del INTEGER NOT NULL DEFAULT 0, origin TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS players_seen ON players (del, seen);

CREATE TABLE IF NOT EXISTS results (
  day INTEGER NOT NULL, pid TEXT NOT NULL, sl INTEGER NOT NULL, qz INTEGER NOT NULL, mt INTEGER NOT NULL, total INTEGER NOT NULL, mx INTEGER NOT NULL,
  at INTEGER NOT NULL, upd INTEGER NOT NULL DEFAULT 0, flags INTEGER NOT NULL DEFAULT 0, country TEXT NOT NULL DEFAULT '', origin TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (day, pid)
);
CREATE INDEX IF NOT EXISTS results_top ON results (day, flags, total DESC, at, pid);
CREATE INDEX IF NOT EXISTS results_country ON results (day, country, flags, total DESC, at, pid);
CREATE INDEX IF NOT EXISTS results_pid ON results (pid);

-- сколько игроков набрали столько-то очков: по этим счётчикам считается место без перебора всей таблицы
CREATE TABLE IF NOT EXISTS hist (day INTEGER NOT NULL, scope TEXT NOT NULL, total INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, scope, total));

CREATE TABLE IF NOT EXISTS friends (a TEXT NOT NULL, b TEXT NOT NULL, at INTEGER NOT NULL, off INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (a, b));
CREATE INDEX IF NOT EXISTS friends_b ON friends (b);

CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, owner TEXT NOT NULL, gen INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL, updated INTEGER NOT NULL, del INTEGER NOT NULL DEFAULT 0, origin TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS teams_owner ON teams (owner);
CREATE TABLE IF NOT EXISTS members (team TEXT NOT NULL, pid TEXT NOT NULL, at INTEGER NOT NULL, off INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (team, pid));
CREATE INDEX IF NOT EXISTS members_pid ON members (pid);

-- счётчики частоты запросов. Ключ для адреса это отпечаток с солью дня, сам адрес не хранится
CREATE TABLE IF NOT EXISTS rate (k TEXT NOT NULL, bucket INTEGER NOT NULL, n INTEGER NOT NULL, exp INTEGER NOT NULL, PRIMARY KEY (k, bucket));
CREATE INDEX IF NOT EXISTS rate_exp ON rate (exp);

-- журнал изменений для обмена со вторым регионом
CREATE TABLE IF NOT EXISTS changes (seq INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, data TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS changes_ts ON changes (ts);
CREATE TABLE IF NOT EXISTS state (k TEXT PRIMARY KEY, v TEXT NOT NULL);
