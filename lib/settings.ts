import 'server-only';
import { db } from './db';

export interface Settings {
  open_days: number[];
  open_time: string;
  close_time: string;
}

export function getSettings(): Settings {
  const rows = db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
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

export function updateSettings(settings: Partial<Settings>): void {
  const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  const updateMany = db.transaction((data: Partial<Settings>) => {
    if (data.open_days !== undefined) stmt.run('open_days', JSON.stringify(data.open_days));
    if (data.open_time !== undefined) stmt.run('open_time', JSON.stringify(data.open_time));
    if (data.close_time !== undefined) stmt.run('close_time', JSON.stringify(data.close_time));
  });
  updateMany(settings);
}
