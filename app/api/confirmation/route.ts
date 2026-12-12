import { NextResponse } from 'next/server';
import { getPublicReservationByReference } from '@/lib/booking';
import { clientIp } from '@/lib/ratelimit';

/** Public confirmation lookup by reference (rate-limited per IP).
 *  Returns display-safe fields only — no guest PII, no internal notes.
 *  The 64-bit reference is the bearer token; unknown reference = 404. */
export async function GET(req: Request) {
  const reference = new URL(req.url).searchParams.get('reference') || '';
  if (!/^CTR-[0-9A-Fa-f-]{4,40}$/.test(reference))
    return NextResponse.json({ error: 'Référence invalide' }, { status: 400 });
  try {
    const record = await getPublicReservationByReference(
      reference.toUpperCase(), { ip: clientIp(req) });
    if (!record)
      return NextResponse.json({ error: 'Réservation introuvable' }, { status: 404 });
    return NextResponse.json({ reservation: record });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, code: e.code },
      { status: e.status ?? 400 });
  }
}
