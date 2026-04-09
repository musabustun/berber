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
    year: 'numeric',
    weekday: 'long',
  });
}

export default function HomePage() {
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const dateChips = getDateChips();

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
    <div className="min-h-dvh bg-[#0f172a] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#0f172a]/95 backdrop-blur border-b border-[#1e293b]">
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">✂️</span>
            <h1 className="text-xl font-bold text-white tracking-tight">Berber</h1>
          </div>
          <Link
            href="/settings"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[#94a3b8] hover:bg-[#1e293b] transition"
            aria-label="Ayarlar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </Link>
        </div>

        {/* Date chips */}
        <div className="flex gap-2 px-5 pb-4 overflow-x-auto scrollbar-hide">
          {dateChips.map((dateStr) => {
            const { top, bottom } = formatChipDate(dateStr);
            const isSelected = selectedDate === dateStr;
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                className={`flex-shrink-0 flex flex-col items-center px-4 py-2 rounded-2xl transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-amber-400 text-[#0f172a]'
                    : 'bg-[#1e293b] text-[#94a3b8] hover:bg-[#263548]'
                }`}
              >
                <span className={`text-xs font-semibold ${isSelected ? 'text-[#0f172a]' : 'text-[#94a3b8]'}`}>
                  {top}
                </span>
                <span className={`text-xs mt-0.5 ${isSelected ? 'text-[#0f172a]/80' : 'text-[#475569]'}`}>
                  {bottom}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-5 pt-5 pb-28">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[#94a3b8] capitalize">{formatFullDate(selectedDate)}</p>
          {!loading && (
            <span className="text-xs font-medium bg-[#1e293b] text-[#94a3b8] px-2.5 py-1 rounded-full">
              {appointments.length} randevu
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">📅</div>
            <p className="text-[#94a3b8] text-base font-medium">Bu gün için randevu yok</p>
            <p className="text-[#475569] text-sm mt-1">
              Aşağıdaki butona tıklayarak ekleyebilirsin
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <AppointmentCard key={appt.id} appointment={appt} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      <div className="fixed bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/90 to-transparent pointer-events-none">
        <button
          onClick={() => setIsSheetOpen(true)}
          className="pointer-events-auto w-full py-4 rounded-2xl bg-amber-400 text-[#0f172a] font-bold text-base shadow-lg shadow-amber-400/20 hover:bg-amber-300 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Randevu Ekle
        </button>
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
