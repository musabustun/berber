import 'server-only';
import { db } from './db';

export interface Appointment {
  id: number;
  name: string;
  date: string;
  time: string;
  duration: number;
  seat: number;
  created_at: string;
}

export interface SlotInfo {
  time: string;
  seatsTaken: number[];
  seatsAvailable: number[];
  available: boolean;
}

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function fromMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function isSeatFreeForSlot(
  seat: number,
  startTime: string,
  duration: number,
  appointments: Appointment[]
): boolean {
  const startMin = toMinutes(startTime);
  const endMin = startMin + duration;
  return !appointments.some((appt) => {
    if (appt.seat !== seat) return false;
    const apptStart = toMinutes(appt.time);
    const apptEnd = apptStart + appt.duration;
    return apptStart < endMin && apptEnd > startMin;
  });
}

export function getAppointmentsByDate(date: string): Appointment[] {
  return db
    .prepare('SELECT * FROM appointments WHERE date = ? ORDER BY time, seat')
    .all(date) as Appointment[];
}

export function getAvailableSlots(
  date: string,
  duration: number,
  openTime: string,
  closeTime: string
): SlotInfo[] {
  const appointments = getAppointmentsByDate(date);
  const openMin = toMinutes(openTime);
  const closeMin = toMinutes(closeTime);
  const slots: SlotInfo[] = [];

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const currentMin = now.getHours() * 60 + now.getMinutes();

  for (let t = openMin; t <= closeMin - duration; t += 30) {
    const timeStr = fromMinutes(t);
    const isPast = date === todayStr && t <= currentMin;

    const seatsTaken: number[] = [];
    const seatsAvailable: number[] = [];

    for (const seat of [1, 2, 3]) {
      const free = isSeatFreeForSlot(seat, timeStr, duration, appointments);
      if (free) {
        seatsAvailable.push(seat);
      } else {
        seatsTaken.push(seat);
      }
    }

    slots.push({
      time: timeStr,
      seatsTaken,
      seatsAvailable,
      available: seatsAvailable.length > 0 && !isPast,
    });
  }

  return slots;
}

export function createAppointment(
  name: string,
  date: string,
  time: string,
  duration: number
): { appointment?: Appointment; error?: string } {
  const appointments = getAppointmentsByDate(date);

  let assignedSeat: number | null = null;
  for (const seat of [1, 2, 3]) {
    if (isSeatFreeForSlot(seat, time, duration, appointments)) {
      assignedSeat = seat;
      break;
    }
  }

  if (assignedSeat === null) {
    return { error: 'SLOT_FULL' };
  }

  const stmt = db.prepare(
    'INSERT INTO appointments (name, date, time, duration, seat) VALUES (?, ?, ?, ?, ?)'
  );
  const result = stmt.run(name, date, time, duration, assignedSeat);
  const appointment = db
    .prepare('SELECT * FROM appointments WHERE id = ?')
    .get(result.lastInsertRowid) as Appointment;

  return { appointment };
}

export function deleteAppointment(id: number): boolean {
  const result = db.prepare('DELETE FROM appointments WHERE id = ?').run(id);
  return result.changes > 0;
}
