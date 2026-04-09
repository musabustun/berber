'use client';

import { useState, useEffect, useCallback } from 'react';
import TimeSlotGrid from './TimeSlotGrid';

interface SlotInfo {
  time: string;
  seatsTaken: number[];
  seatsAvailable: number[];
  available: boolean;
}

interface AddAppointmentSheetProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultDate: string;
}

export default function AddAppointmentSheet({
  open,
  onClose,
  onSuccess,
  defaultDate,
}: AddAppointmentSheetProps) {
  const [name, setName] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [duration, setDuration] = useState<30 | 60>(30);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDate(defaultDate);
  }, [defaultDate]);

  const fetchSlots = useCallback(async () => {
    setLoadingSlots(true);
    setSelectedTime(null);
    try {
      const res = await fetch(`/api/appointments?date=${date}&duration=${duration}`);
      const data = await res.json();
      setSlots(data);
    } finally {
      setLoadingSlots(false);
    }
  }, [date, duration]);

  useEffect(() => {
    if (open) fetchSlots();
  }, [open, fetchSlots]);

  useEffect(() => {
    if (open) fetchSlots();
  }, [date, duration]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async () => {
    if (!name.trim()) { setError('İsim gerekli'); return; }
    if (!selectedTime) { setError('Lütfen bir saat seçin'); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), date, time: selectedTime, duration }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? 'Bir hata oluştu');
        return;
      }
      setName('');
      setSelectedTime(null);
      onSuccess();
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setName('');
    setSelectedTime(null);
    setError('');
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={handleClose}
      />

      {/* Sheet */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 bg-[#0f172a] rounded-t-3xl transition-transform duration-300 ease-out max-h-[92dvh] overflow-y-auto ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#334155]" />
        </div>

        <div className="px-5 pb-8 pt-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Yeni Randevu</h2>
            <button
              onClick={handleClose}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-[#94a3b8] hover:bg-[#1e293b] transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Ad */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-[#94a3b8] mb-2">Müşteri Adı</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ad Soyad"
              autoFocus
              className="w-full bg-[#1e293b] border border-[#334155] rounded-xl px-4 py-3 text-white placeholder-[#475569] focus:outline-none focus:border-amber-400 transition text-base"
            />
          </div>

          {/* Tarih */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-[#94a3b8] mb-2">Tarih</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#1e293b] border border-[#334155] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-400 transition text-base [color-scheme:dark]"
            />
          </div>

          {/* Süre */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-[#94a3b8] mb-2">Süre</label>
            <div className="grid grid-cols-2 gap-2">
              {([30, 60] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={`py-3 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
                    duration === d
                      ? 'bg-amber-400 text-[#0f172a]'
                      : 'bg-[#1e293b] text-white border border-[#334155] hover:border-amber-400/50'
                  }`}
                >
                  {d === 30 ? '30 Dakika' : '1 Saat'}
                </button>
              ))}
            </div>
          </div>

          {/* Slot grid */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-[#94a3b8] mb-2">Saat Seç</label>
            {loadingSlots ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <TimeSlotGrid slots={slots} selectedTime={selectedTime} onSelect={setSelectedTime} />
            )}
          </div>

          {error && (
            <p className="text-rose-400 text-sm mb-4 text-center">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={submitting || !selectedTime || !name.trim()}
            className="w-full py-4 rounded-2xl font-bold text-base transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed bg-amber-400 text-[#0f172a] hover:bg-amber-300"
          >
            {submitting ? 'Kaydediliyor...' : 'Randevu Kaydet'}
          </button>
        </div>
      </div>
    </>
  );
}
