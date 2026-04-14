import { getAppointmentsByDate, getAvailableSlots, createAppointment } from '@/lib/appointments';
import { getSettings } from '@/lib/settings';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') ?? new Date().toISOString().split('T')[0];
  const duration = parseInt(searchParams.get('duration') ?? '0');

  if (duration === 30 || duration === 60) {
    const settings = await getSettings();
    const slots = await getAvailableSlots(date, duration, settings.open_time, settings.close_time);
    return Response.json(slots);
  }

  const appointments = await getAppointmentsByDate(date);
  return Response.json(appointments);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, date, time, duration } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return Response.json({ error: 'İsim gerekli' }, { status: 400 });
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return Response.json({ error: 'Geçersiz tarih' }, { status: 400 });
    }
    if (!time || !/^\d{2}:\d{2}$/.test(time)) {
      return Response.json({ error: 'Geçersiz saat' }, { status: 400 });
    }
    if (duration !== 30 && duration !== 60) {
      return Response.json({ error: 'Süre 30 veya 60 olmalı' }, { status: 400 });
    }

    const seat = parseInt(body.seat);
    if (![1, 2, 3].includes(seat)) {
      return Response.json({ error: 'Koltuk 1, 2 veya 3 olmalı' }, { status: 400 });
    }

    const result = await createAppointment(name.trim(), date, time, duration, seat);
    if (result.error === 'SEAT_TAKEN') {
      return Response.json({ error: 'Bu koltuk dolu' }, { status: 409 });
    }

    return Response.json(result.appointment, { status: 201 });
  } catch {
    return Response.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
