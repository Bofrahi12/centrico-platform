// Smart Assistant data, fetched on first open (lane A perf,
// 2026-12-15). Previously the 17-unit DTO set was serialized into
// every public page and the dialog bundle shipped in First Load JS.
// Public catalog facts only (same sanitized DTOs as before); no
// availability — that stays POST /api/availability, always fresh.
// no-store: prices/ratings/WhatsApp number are read at open time, so
// an admin edit is never masked by a cached response.
import { NextResponse } from 'next/server';
import { buildAssistantUnits } from '@/lib/assistant-units';
import { smartAssistantEnabled } from '@/lib/assistant';
import { whatsappNumber } from '@/lib/whatsapp';
import { isLang } from '@/lib/i18n';
import { rateLimit, clientIp } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!smartAssistantEnabled())
    return NextResponse.json({ error: 'Assistant disabled' }, { status: 404 });
  if (!rateLimit('assistant:' + clientIp(req), 60, 60_000))
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const langParam = new URL(req.url).searchParams.get('lang');
  const lang = isLang(langParam) ? langParam : 'fr';
  try {
    const [units, wa] = await Promise.all([
      buildAssistantUnits(lang), whatsappNumber(),
    ]);
    return NextResponse.json(
      { units, whatsappNumber: wa },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch {
    return NextResponse.json({ error: 'Assistant unavailable' }, { status: 503 });
  }
}
