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
  onSelect: (time: string) => void;
}

export default function TimeSlotGrid({ slots, selectedTime, onSelect }: TimeSlotGridProps) {
  if (slots.length === 0) {
    return (
      <p className="text-center text-[#94a3b8] py-8 text-sm">
        Bu tarih için uygun slot bulunamadı.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {slots.map((slot) => {
        const isSelected = selectedTime === slot.time;
        const isFull = !slot.available;

        return (
          <button
            key={slot.time}
            disabled={isFull}
            onClick={() => onSelect(slot.time)}
            className={`
              relative flex flex-col items-center justify-center rounded-xl py-3 px-2 transition-all active:scale-95
              ${isFull
                ? 'bg-[#1e293b] opacity-40 cursor-not-allowed'
                : isSelected
                  ? 'bg-amber-400 text-[#0f172a]'
                  : 'bg-[#1e293b] text-white hover:bg-[#263548]'
              }
            `}
          >
            <span className={`text-sm font-bold ${isSelected ? 'text-[#0f172a]' : 'text-white'}`}>
              {slot.time}
            </span>
            <div className="flex gap-1 mt-1.5">
              {[1, 2, 3].map((seat) => (
                <span
                  key={seat}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    slot.seatsTaken.includes(seat)
                      ? isSelected
                        ? 'bg-[#0f172a]/50'
                        : 'bg-[#94a3b8]'
                      : isSelected
                        ? 'bg-[#0f172a]/20'
                        : 'bg-[#334155]'
                  }`}
                />
              ))}
            </div>
            {!isFull && !isSelected && (
              <span className="text-[10px] text-[#94a3b8] mt-0.5">
                {slot.seatsAvailable.length}/3 boş
              </span>
            )}
            {isFull && (
              <span className="text-[10px] text-[#94a3b8] mt-0.5">Dolu</span>
            )}
            {isSelected && (
              <span className="text-[10px] text-[#0f172a]/70 mt-0.5">Seçildi</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
