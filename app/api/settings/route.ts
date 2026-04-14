import { getSettings, updateSettings } from '@/lib/settings';

export async function GET() {
  const settings = await getSettings();
  return Response.json(settings);
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { open_days, open_time, close_time } = body;

    if (open_days !== undefined && !Array.isArray(open_days)) {
      return Response.json({ error: 'open_days dizi olmalı' }, { status: 400 });
    }
    if (open_time && close_time && open_time >= close_time) {
      return Response.json({ error: 'Kapanış saati açılış saatinden sonra olmalı' }, { status: 400 });
    }

    await updateSettings({ open_days, open_time, close_time });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
