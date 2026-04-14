import { deleteAppointment } from '@/lib/appointments';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numId = parseInt(id);
  if (isNaN(numId)) {
    return Response.json({ error: 'Geçersiz ID' }, { status: 400 });
  }
  const deleted = await deleteAppointment(numId);
  if (!deleted) {
    return Response.json({ error: 'Randevu bulunamadı' }, { status: 404 });
  }
  return new Response(null, { status: 204 });
}
