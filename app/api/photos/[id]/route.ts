import { getDb } from '@/lib/db';
import { ensurePhase2Schema } from '@/lib/notify';
import { rateLimit, clientIp } from '@/lib/ratelimit';

// Serves admin-uploaded apartment photos stored in the DB (unit_photos).
// Public by design: these are listing photos, same as /media/* files.
// Hardening: generous per-IP limit (a gallery page legitimately loads
// many photos; this only stops scraping/DB-decode abuse), strict id,
// mime allowlist (stored value is never reflected verbatim), ETag/304.
const MIME_ALLOWLIST = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!rateLimit('photo:' + clientIp(req), 600, 60_000))
    return new Response('Too many requests', {
      status: 429, headers: { 'Retry-After': '60' },
    });
  const { id } = await params;
  if (!/^\d{1,10}$/.test(id)) return new Response('Not found', { status: 404 });
  await ensurePhase2Schema();
  const row = await getDb().prepare(
    'SELECT data_base64, mime_type FROM unit_photos WHERE id = ? AND data_base64 IS NOT NULL'
  ).get(Number(id)) as { data_base64: string; mime_type: string } | undefined;
  if (!row) return new Response('Not found', { status: 404 });
  const bytes = Buffer.from(row.data_base64, 'base64');
  const etag = `"photo-${id}-${bytes.length}"`;
  const headers = {
    'Content-Type': MIME_ALLOWLIST.has(row.mime_type)
      ? row.mime_type : 'application/octet-stream',
    'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    'X-Content-Type-Options': 'nosniff',
    ETag: etag,
  };
  if (req.headers.get('if-none-match') === etag)
    return new Response(null, { status: 304, headers });
  return new Response(new Uint8Array(bytes), {
    headers: { ...headers, 'Content-Length': String(bytes.length) },
  });
}
