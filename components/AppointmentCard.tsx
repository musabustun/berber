'use client';

import { Appointment } from '@/lib/appointments';

interface AppointmentCardProps {
  appointment: Appointment;
  onDelete: (id: number) => void;
}

export default function AppointmentCard({ appointment, onDelete }: AppointmentCardProps) {
  return (
    <div
      className="flex items-center gap-4 rounded-xl px-4 py-3.5"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
      }}
    >
      <div className="min-w-[52px] text-center">
        <p className="text-base font-semibold leading-none" style={{ color: 'var(--text)' }}>
          {appointment.time}
        </p>
        <p className="text-xs mt-1" style={{ color: 'var(--text-faint)' }}>
          {appointment.duration === 30 ? '30 dk' : '1 saat'}
        </p>
      </div>

      <div
        className="self-stretch w-px mx-1"
        style={{ background: 'var(--border)' }}
      />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
          {appointment.name}
        </p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Koltuk {appointment.seat}
        </p>
      </div>

      <button
        onClick={() => onDelete(appointment.id)}
        className="flex items-center justify-center w-9 h-9 rounded-lg transition-all active:scale-95"
        style={{ color: 'var(--text-faint)' }}
        aria-label="Randevuyu sil"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
        </svg>
      </button>
    </div>
  );
}
