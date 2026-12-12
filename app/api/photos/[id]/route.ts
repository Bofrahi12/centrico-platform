import { getDb } from '@/lib/db';
import { ensurePhase2Schema } from '@/lib/notify';

// Serves admin-uploaded apartment photos stored in the DB (unit_photos).
// Public by design: these are listing photos, same as /media/* files.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensurePhase2Schema();
  const { id } = await params;
  const row = await getDb().prepare(
    'SELECT data_base64, mime_type FROM unit_photos WHERE id = ? AND data_base64 IS NOT NULL'
  ).get(Number(id)) as { data_base64: string; mime_type: string } | undefined;
  if (!row) return new Response('Not found', { status: 404 });
  const bytes = Buffer.from(row.data_base64, 'base64');
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': row.mime_type || 'application/octet-stream',
      'Content-Length': String(bytes.length),
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
