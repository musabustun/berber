import 'server-only';
import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'berber.db');

const globalForDb = globalThis as unknown as { db: Database.Database };

export const db: Database.Database =
  globalForDb.db ??
  (() => {
    const instance = new Database(DB_PATH);
    instance.pragma('journal_mode = WAL');
    instance.pragma('foreign_keys = ON');
    initSchema(instance);
    return instance;
  })();

if (process.env.NODE_ENV !== 'production') globalForDb.db = db;

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      duration INTEGER NOT NULL,
      seat INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    INSERT OR IGNORE INTO settings (key, value) VALUES
      ('open_days', '[1,2,3,4,5,6]'),
      ('open_time', '"09:00"'),
      ('close_time', '"19:00"');
  `);
}
