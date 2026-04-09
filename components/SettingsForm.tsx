'use client';

import { useState, useEffect, useRef } from 'react';

interface Settings {
  open_days: number[];
  open_time: string;
  close_time: string;
}

const DAYS = [
  { label: 'Pzt', value: 1 },
  { label: 'Sal', value: 2 },
  { label: 'Çar', value: 3 },
  { label: 'Per', value: 4 },
  { label: 'Cum', value: 5 },
  { label: 'Cmt', value: 6 },
  { label: 'Paz', value: 0 },
];

export default function SettingsForm() {
  const [settings, setSettings] = useState<Settings>({
    open_days: [1, 2, 3, 4, 5, 6],
    open_time: '09:00',
    close_time: '19:00',
  });
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => { setSettings(data); setLoading(false); });
  }, []);

  const save = async (next: Settings) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setError('');
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } else {
        const data = await res.json();
        setError(data.error ?? 'Kayıt başarısız');
      }
    }, 600);
  };

  const toggleDay = (day: number) => {
    const next = {
      ...settings,
      open_days: settings.open_days.includes(day)
        ? settings.open_days.filter((d) => d !== day)
        : [...settings.open_days, day],
    };
    setSettings(next);
    save(next);
  };

  const handleTimeChange = (key: 'open_time' | 'close_time', value: string) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    save(next);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div
          className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: 'var(--border-strong)', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Çalışma günleri */}
      <section
        className="rounded-xl p-4"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>
          Çalışma Günleri
        </p>
        <div className="flex gap-2 flex-wrap">
          {DAYS.map((day) => {
            const active = settings.open_days.includes(day.value);
            return (
              <button
                key={day.value}
                onClick={() => toggleDay(day.value)}
                className="px-3.5 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
                style={{
                  background: active ? 'var(--accent)' : 'var(--bg-subtle)',
                  color: active ? 'var(--accent-fg)' : 'var(--text-muted)',
                  border: active ? 'none' : '1px solid var(--border)',
                }}
              >
                {day.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Mesai saatleri */}
      <section
        className="rounded-xl overflow-hidden"
        style={{ border: '1px solid var(--border)' }}
      >
        <div
          className="flex items-center justify-between px-4 py-3.5"
          style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}
        >
          <span className="text-sm" style={{ color: 'var(--text)' }}>İlk Randevu</span>
          <input
            type="time"
            value={settings.open_time}
            onChange={(e) => handleTimeChange('open_time', e.target.value)}
            className="text-sm font-medium focus:outline-none bg-transparent [color-scheme:light] dark:[color-scheme:dark]"
            style={{ color: 'var(--text)' }}
          />
        </div>
        <div
          className="flex items-center justify-between px-4 py-3.5"
          style={{ background: 'var(--surface)' }}
        >
          <span className="text-sm" style={{ color: 'var(--text)' }}>Son Randevu</span>
          <input
            type="time"
            value={settings.close_time}
            onChange={(e) => handleTimeChange('close_time', e.target.value)}
            className="text-sm font-medium focus:outline-none bg-transparent [color-scheme:light] dark:[color-scheme:dark]"
            style={{ color: 'var(--text)' }}
          />
        </div>
      </section>

      {error && <p className="text-sm" style={{ color: 'var(--danger)' }}>{error}</p>}
      {saved && (
        <p className="text-sm text-center font-medium" style={{ color: 'var(--text-muted)' }}>
          Kaydedildi
        </p>
      )}

      <p className="text-xs" style={{ color: 'var(--text-faint)' }}>
        Randevu slotları 30 dakikalık aralıklarla listelenir. Aynı saatte 3 koltuğa kadar randevu alınabilir.
      </p>
    </div>
  );
}
