import 'server-only';
import { db, ensureInit } from './db';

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

export async function getAppointmentsByDate(date: string): Promise<Appointment[]> {
  await ensureInit();
  const result = await db.execute({
    sql: 'SELECT * FROM appointments WHERE date = ? ORDER BY time, seat',
    args: [date]
  });
  return result.rows as unknown as Appointment[];
}

export async function getAvailableSlots(
  date: string,
  duration: number,
  openTime: string,
  closeTime: string
): Promise<SlotInfo[]> {
  const appointments = await getAppointmentsByDate(date);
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

export async function createAppointment(
  name: string,
  date: string,
  time: string,
  duration: number,
  seat: number
): Promise<{ appointment?: Appointment; error?: string }> {
  await ensureInit();
  const appointments = await getAppointmentsByDate(date);

  if (!isSeatFreeForSlot(seat, time, duration, appointments)) {
    return { error: 'SEAT_TAKEN' };
  }

  const assignedSeat = seat;

  const result = await db.execute({
    sql: 'INSERT INTO appointments (name, date, time, duration, seat) VALUES (?, ?, ?, ?, ?)',
    args: [name, date, time, duration, assignedSeat]
  });

  const appointmentResult = await db.execute({
    sql: 'SELECT * FROM appointments WHERE id = ?',
    args: [result.lastInsertRowid as any]
  });
  
  const appointment = appointmentResult.rows[0] as unknown as Appointment;

  return { appointment };
}

export async function deleteAppointment(id: number): Promise<boolean> {
  await ensureInit();
  const result = await db.execute({
    sql: 'DELETE FROM appointments WHERE id = ?',
    args: [id]
  });
  return result.rowsAffected > 0;
}
