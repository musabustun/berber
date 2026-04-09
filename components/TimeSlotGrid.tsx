'use client';

interface SlotInfo {
  time: string;
  seatsTaken: number[];
  seatsAvailable: number[];
  available: boolean;
}

interface TimeSlotGridProps {
  slots: SlotInfo[];
  selectedTime: string | null;
  selectedSeat: number | null;
  onSelectTime: (time: string) => void;
  onSelectSeat: (seat: number) => void;
}

export default function TimeSlotGrid({
  slots,
  selectedTime,
  selectedSeat,
  onSelectTime,
  onSelectSeat,
}: TimeSlotGridProps) {
  if (slots.length === 0) {
    return (
      <p className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
        Bu tarih için uygun slot bulunamadı.
      </p>
    );
  }

  const selectedSlot = slots.find((s) => s.time === selectedTime);

  return (
    <div className="space-y-4">
      {/* Saat grid */}
      <div className="grid grid-cols-4 gap-1.5">
        {slots.map((slot) => {
          const isSelected = selectedTime === slot.time;
          const isFull = !slot.available;

          return (
            <button
              key={slot.time}
              disabled={isFull}
              onClick={() => onSelectTime(slot.time)}
              className="flex flex-col items-center justify-center rounded-xl py-2.5 px-1 transition-all active:scale-95 text-sm font-medium"
              style={{
                background: isSelected
                  ? 'var(--accent)'
                  : 'var(--bg-subtle)',
                color: isSelected
                  ? 'var(--accent-fg)'
                  : isFull
                  ? 'var(--text-faint)'
                  : 'var(--text)',
                opacity: isFull ? 0.45 : 1,
                cursor: isFull ? 'not-allowed' : 'pointer',
                border: isSelected ? 'none' : '1px solid var(--border)',
              }}
            >
              <span>{slot.time}</span>
              <span
                className="text-[10px] mt-0.5"
                style={{
                  color: isSelected ? 'var(--accent-fg)' : 'var(--text-faint)',
                  opacity: isSelected ? 0.7 : 1,
                }}
              >
                {isFull ? 'dolu' : `${slot.seatsAvailable.length} boş`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Koltuk seçimi — saat seçilince açılır */}
      {selectedTime && selectedSlot && (
        <div
          className="rounded-xl p-4 space-y-3"
          style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
        >
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {selectedTime} için koltuk seç
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((seat) => {
              const isTaken = selectedSlot.seatsTaken.includes(seat);
              const isChosen = selectedSeat === seat;
              return (
                <button
                  key={seat}
                  disabled={isTaken}
                  onClick={() => onSelectSeat(seat)}
                  className="py-3 rounded-xl text-sm font-semibold transition-all active:scale-95"
                  style={{
                    background: isChosen
                      ? 'var(--accent)'
                      : 'var(--surface)',
                    color: isChosen
                      ? 'var(--accent-fg)'
                      : isTaken
                      ? 'var(--text-faint)'
                      : 'var(--text)',
                    border: isChosen ? 'none' : '1px solid var(--border)',
                    opacity: isTaken ? 0.4 : 1,
                    cursor: isTaken ? 'not-allowed' : 'pointer',
                    textDecoration: isTaken ? 'line-through' : 'none',
                  }}
                >
                  Koltuk {seat}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
