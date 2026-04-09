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
        <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Çalışma günleri */}
      <div>
        <h2 className="text-xs font-semibold text-[#94a3b8] uppercase tracking-widest mb-4">
          Çalışma Günleri
        </h2>
        <div className="flex gap-2 flex-wrap">
          {DAYS.map((day) => {
            const active = settings.open_days.includes(day.value);
            return (
              <button
                key={day.value}
                onClick={() => toggleDay(day.value)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
                  active
                    ? 'bg-amber-400 text-[#0f172a]'
                    : 'bg-[#1e293b] text-[#94a3b8] border border-[#334155] hover:border-amber-400/40'
                }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mesai saatleri */}
      <div>
        <h2 className="text-xs font-semibold text-[#94a3b8] uppercase tracking-widest mb-4">
          Mesai Saatleri
        </h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-[#1e293b] rounded-xl px-4 py-3 border border-[#334155]">
            <span className="text-sm text-white">İlk Randevu</span>
            <input
              type="time"
              value={settings.open_time}
              onChange={(e) => handleTimeChange('open_time', e.target.value)}
              className="bg-transparent text-amber-400 font-bold text-base focus:outline-none [color-scheme:dark]"
            />
          </div>
          <div className="flex items-center justify-between bg-[#1e293b] rounded-xl px-4 py-3 border border-[#334155]">
            <span className="text-sm text-white">Son Randevu</span>
            <input
              type="time"
              value={settings.close_time}
              onChange={(e) => handleTimeChange('close_time', e.target.value)}
              className="bg-transparent text-amber-400 font-bold text-base focus:outline-none [color-scheme:dark]"
            />
          </div>
        </div>
      </div>

      {error && <p className="text-rose-400 text-sm">{error}</p>}
      {saved && (
        <p className="text-emerald-400 text-sm text-center font-medium">
          Ayarlar kaydedildi
        </p>
      )}

      {/* Bilgi kutusu */}
      <div className="bg-[#1e293b] border border-[#334155] rounded-2xl p-4">
        <p className="text-xs text-[#94a3b8] leading-relaxed">
          Randevu slotları 30 dakikalık aralıklarla oluşturulur. 3 koltuk için aynı saatte
          en fazla 3 randevu alınabilir.
        </p>
      </div>
    </div>
  );
}
