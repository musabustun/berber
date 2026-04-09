'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import AppointmentCard from '@/components/AppointmentCard';
import AddAppointmentSheet from '@/components/AddAppointmentSheet';

interface Appointment {
  id: number;
  name: string;
  date: string;
  time: string;
  duration: number;
  seat: number;
  created_at: string;
}

function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

function getDateChips() {
  const chips = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    chips.push(d.toISOString().split('T')[0]);
  }
  return chips;
}

function formatChipDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  const today = getTodayStr();
  if (dateStr === today) {
    return {
      top: 'Bugün',
      bottom: d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
    };
  }
  return {
    top: d.toLocaleDateString('tr-TR', { weekday: 'short' }),
    bottom: d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
  };
}

function formatFullDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });
}

export default function HomePage() {
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const dateChips = getDateChips();

  // Dark mode: persist in localStorage, default light
  useEffect(() => {
    const stored = localStorage.getItem('theme');
    const isDark = stored === 'dark';
    setDarkMode(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/appointments?date=${selectedDate}`);
      const data = await res.json();
      setAppointments(data);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleDelete = async (id: number) => {
    await fetch(`/api/appointments/${id}`, { method: 'DELETE' });
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="min-h-dvh flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-30 backdrop-blur"
        style={{
          background: 'color-mix(in srgb, var(--bg) 90%, transparent)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
            Randevular
          </h1>
          <div className="flex items-center gap-1">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDark}
              className="w-9 h-9 flex items-center justify-center rounded-lg transition"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Tema değiştir"
            >
              {darkMode ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </button>
            <Link
              href="/settings"
              className="w-9 h-9 flex items-center justify-center rounded-lg transition"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Ayarlar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
            </Link>
          </div>
        </div>

        {/* Date chips */}
        <div className="flex gap-1.5 px-4 pb-3 overflow-x-auto scrollbar-hide">
          {dateChips.map((dateStr) => {
            const { top, bottom } = formatChipDate(dateStr);
            const isSelected = selectedDate === dateStr;
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                className="flex-shrink-0 flex flex-col items-center px-3 py-2 rounded-xl transition-all active:scale-95 min-w-[52px]"
                style={{
                  background: isSelected ? 'var(--accent)' : 'var(--bg-subtle)',
                  border: isSelected ? 'none' : '1px solid var(--border)',
                }}
              >
                <span
                  className="text-xs font-semibold"
                  style={{ color: isSelected ? 'var(--accent-fg)' : 'var(--text-muted)' }}
                >
                  {top}
                </span>
                <span
                  className="text-xs mt-0.5"
                  style={{ color: isSelected ? 'var(--accent-fg)' : 'var(--text-faint)', opacity: isSelected ? 0.75 : 1 }}
                >
                  {bottom}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 pt-4 pb-28">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
            {formatFullDate(selectedDate)}
          </p>
          {!loading && (
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'var(--bg-subtle)', color: 'var(--text-faint)', border: '1px solid var(--border)' }}
            >
              {appointments.length} randevu
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div
              className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: 'var(--border-strong)', borderTopColor: 'transparent' }}
            />
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Bu gün için randevu yok
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>
              Aşağıdan randevu ekleyebilirsin
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {appointments.map((appt) => (
              <AppointmentCard key={appt.id} appointment={appt} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      <div
        className="fixed bottom-0 left-0 right-0 px-4 py-4"
        style={{
          background: 'linear-gradient(to top, var(--bg) 60%, transparent)',
        }}
      >
        <button
          onClick={() => setIsSheetOpen(true)}
          className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all active:scale-95 flex items-center justify-center gap-2"
          style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Randevu Ekle
        </button>
        <p className="text-center text-[10px] mt-2" style={{ color: 'var(--text-faint)' }}>
          developed by Musab Ustun
        </p>
      </div>

      <AddAppointmentSheet
        open={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onSuccess={() => {
          setIsSheetOpen(false);
          fetchAppointments();
        }}
        defaultDate={selectedDate}
      />
    </div>
  );
}
