// Dynamic /llms.txt (middleware rewrites /llms.txt here). Source text is
// the static public/llms.txt; when management has approve+published
// cancellation terms, the pending cancellation bullet is replaced with
// the approved terms so AI assistants never quote stale policy.
// Pending state returns the static file byte-identical.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cancellationApproval, publicCancellationText } from '@/lib/setup-center';

export const dynamic = 'force-dynamic';

const PENDING_BULLET = `- Cancellation: conditions are confirmed by the administration at
  booking; no cancellation deadline or fee is published. Payment is
  on arrival, with no online prepayment. See the cancellation policy
  page above.`;

export async function GET() {
  let text = await readFile(
    path.join(process.cwd(), 'public', 'llms.txt'), 'utf8');
  const approval = await cancellationApproval().catch(() => null);
  if (approval?.status === 'approved_published') {
    text = text.replace(PENDING_BULLET,
      `- Cancellation (management-approved, published): ${publicCancellationText(approval, 'en')} See the cancellation policy page above.`);
  }
  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'private, no-store',
    },
  });
}
