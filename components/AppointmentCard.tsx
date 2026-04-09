'use client';

import { Appointment } from '@/lib/appointments';

interface AppointmentCardProps {
  appointment: Appointment;
  onDelete: (id: number) => void;
}

const SEAT_COLORS = [
  'border-amber-400',
  'border-sky-400',
  'border-rose-400',
];

const SEAT_BG = [
  'bg-amber-400/10',
  'bg-sky-400/10',
  'bg-rose-400/10',
];

const SEAT_TEXT = [
  'text-amber-400',
  'text-sky-400',
  'text-rose-400',
];

export default function AppointmentCard({ appointment, onDelete }: AppointmentCardProps) {
  const seatIdx = appointment.seat - 1;

  return (
    <div
      className={`flex items-center gap-4 rounded-2xl bg-[#1e293b] border-l-4 ${SEAT_COLORS[seatIdx]} px-4 py-3.5 shadow-sm`}
    >
      <div className="min-w-[56px] text-center">
        <p className="text-xl font-bold text-white leading-none">{appointment.time}</p>
        <p className="text-xs text-[#94a3b8] mt-1">
          {appointment.duration === 30 ? '30 dk' : '1 saat'}
        </p>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-base font-semibold text-white truncate">{appointment.name}</p>
        <span
          className={`inline-block mt-0.5 text-xs font-medium px-2 py-0.5 rounded-full ${SEAT_BG[seatIdx]} ${SEAT_TEXT[seatIdx]}`}
        >
          Koltuk {appointment.seat}
        </span>
      </div>

      <button
        onClick={() => onDelete(appointment.id)}
        className="ml-2 flex items-center justify-center w-11 h-11 rounded-xl text-[#94a3b8] hover:text-rose-400 hover:bg-rose-400/10 active:scale-95 transition-all"
        aria-label="Randevuyu sil"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
        </svg>
      </button>
    </div>
  );
}
