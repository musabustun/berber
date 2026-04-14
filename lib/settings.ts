import 'server-only';
import { db, ensureInit } from './db';

export interface Settings {
  open_days: number[];
  open_time: string;
  close_time: string;
}

export async function getSettings(): Promise<Settings> {
  await ensureInit();
  const result = await db.execute('SELECT key, value FROM settings');
  const rows = result.rows as unknown as { key: string; value: string }[];
  const map: Record<string, string> = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return {
    open_days: JSON.parse(map['open_days'] ?? '[1,2,3,4,5,6]'),
    open_time: JSON.parse(map['open_time'] ?? '"09:00"'),
    close_time: JSON.parse(map['close_time'] ?? '"19:00"'),
  };
}

export async function updateSettings(settings: Partial<Settings>): Promise<void> {
  await ensureInit();
  const statements: any[] = [];
  
  if (settings.open_days !== undefined) {
    statements.push({
      sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      args: ['open_days', JSON.stringify(settings.open_days)]
    });
  }
  if (settings.open_time !== undefined) {
    statements.push({
      sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      args: ['open_time', JSON.stringify(settings.open_time)]
    });
  }
  if (settings.close_time !== undefined) {
    statements.push({
      sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      args: ['close_time', JSON.stringify(settings.close_time)]
    });
  }

  if (statements.length > 0) {
    await db.batch(statements, "write");
  }
}
