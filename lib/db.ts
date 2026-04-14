import 'server-only';
import { createClient } from '@libsql/client';

const url = process.env.TURSO_DATABASE_URL ?? 'file:data/berber.db';
const authToken = process.env.TURSO_AUTH_TOKEN;

export const db = createClient({
  url,
  authToken,
});

let isInitialized = false;

export async function ensureInit() {
  if (isInitialized) return;
  
  try {
    // Check if table exists
    const result = await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='appointments'");
    if (result.rows.length === 0) {
      await initSchema();
    }
    isInitialized = true;
  } catch (err) {
    console.error('Failed to initialize schema:', err);
  }
}

export async function initSchema() {
  await db.batch([
    `CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      duration INTEGER NOT NULL,
      seat INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );`,
    {
      sql: `INSERT OR IGNORE INTO settings (key, value) VALUES
        ('open_days', '[1,2,3,4,5,6]'),
        ('open_time', '"09:00"'),
        ('close_time', '"19:00"');`,
      args: []
    }
  ], "write");
}
