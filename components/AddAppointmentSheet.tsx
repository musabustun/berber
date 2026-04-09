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
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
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
    setSelectedSeat(null);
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

  const handleSelectTime = (time: string) => {
    setSelectedTime(time);
    setSelectedSeat(null);
  };

  const handleSubmit = async () => {
    if (!name.trim()) { setError('İsim gerekli'); return; }
    if (!selectedTime) { setError('Lütfen bir saat seçin'); return; }
    if (!selectedSeat) { setError('Lütfen bir koltuk seçin'); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), date, time: selectedTime, duration, seat: selectedSeat }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? 'Bir hata oluştu');
        return;
      }
      setName('');
      setSelectedTime(null);
      setSelectedSeat(null);
      onSuccess();
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setName('');
    setSelectedTime(null);
    setSelectedSeat(null);
    setError('');
    onClose();
  };

  const canSubmit = !submitting && !!selectedTime && !!selectedSeat && !!name.trim();

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ background: 'rgba(0,0,0,0.4)' }}
        onClick={handleClose}
      />

      {/* Sheet */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl transition-transform duration-300 ease-out max-h-[92dvh] overflow-y-auto ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full" style={{ background: 'var(--border-strong)' }} />
        </div>

        <div className="px-5 pb-10 pt-3">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Yeni Randevu
            </h2>
            <button
              onClick={handleClose}
              className="w-9 h-9 flex items-center justify-center rounded-xl transition"
              style={{ color: 'var(--text-muted)' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Ad */}
          <div className="mb-4">
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Müşteri Adı
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ad Soyad"
              autoFocus
              className="w-full rounded-xl px-4 py-3 text-base focus:outline-none transition"
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
            />
          </div>

          {/* Tarih */}
          <div className="mb-4">
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Tarih
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-base focus:outline-none transition [color-scheme:light] dark:[color-scheme:dark]"
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
            />
          </div>

          {/* Süre */}
          <div className="mb-4">
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Süre
            </label>
            <div className="grid grid-cols-2 gap-2">
              {([30, 60] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className="py-3 rounded-xl text-sm font-medium transition-all active:scale-95"
                  style={{
                    background: duration === d ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: duration === d ? 'var(--accent-fg)' : 'var(--text)',
                    border: duration === d ? 'none' : '1px solid var(--border)',
                  }}
                >
                  {d === 30 ? '30 Dakika' : '1 Saat'}
                </button>
              ))}
            </div>
          </div>

          {/* Slot grid + koltuk seçimi */}
          <div className="mb-6">
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Saat & Koltuk
            </label>
            {loadingSlots ? (
              <div className="flex justify-center py-8">
                <div
                  className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: 'var(--border-strong)', borderTopColor: 'transparent' }}
                />
              </div>
            ) : (
              <TimeSlotGrid
                slots={slots}
                selectedTime={selectedTime}
                selectedSeat={selectedSeat}
                onSelectTime={handleSelectTime}
                onSelectSeat={setSelectedSeat}
              />
            )}
          </div>

          {error && (
            <p className="text-sm mb-4 text-center" style={{ color: 'var(--danger)' }}>{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full py-3.5 rounded-xl font-semibold text-base transition-all active:scale-95"
            style={{
              background: canSubmit ? 'var(--accent)' : 'var(--bg-subtle)',
              color: canSubmit ? 'var(--accent-fg)' : 'var(--text-faint)',
              cursor: canSubmit ? 'pointer' : 'not-allowed',
              border: canSubmit ? 'none' : '1px solid var(--border)',
            }}
          >
            {submitting ? 'Kaydediliyor...' : 'Randevu Kaydet'}
          </button>
        </div>
      </div>
    </>
  );
}
