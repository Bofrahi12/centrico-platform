import { exportUnitIcal } from '@/lib/ical';
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ics = await exportUnitIcal(token.replace(/\.ics$/, ''));
  if (!ics) return new Response('Not found', { status: 404 });
  return new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
}
