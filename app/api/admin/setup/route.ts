import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminCount, createFirstAdmin, login } from '@/lib/auth';
import { rateLimit, clientIp } from '@/lib/ratelimit';
import { audit } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Is first-run setup still open? (No admin account exists yet.) */
export async function GET() {
  return NextResponse.json({ needed: await adminCount() === 0 });
}

const Body = z.object({
  email: z.string().email(),
  password: z.string().min(10).max(200),
});

/** Create the owner account — first run only, then permanently disabled. */
export async function POST(req: Request) {
  if (!rateLimit('setup:' + clientIp(req), 5, 900_000))
    return NextResponse.json({ error: 'Trop de tentatives' }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'E-mail valide et mot de passe de 10 caractères minimum requis' }, { status: 400 });
  const admin = await createFirstAdmin(parsed.data.email, parsed.data.password);
  if (!admin)
    return NextResponse.json({ error: 'Configuration déjà effectuée — connectez-vous.' }, { status: 409 });
  await audit(admin.email, 'first_admin_created');
  await login(parsed.data.email, parsed.data.password);
  return NextResponse.json({ admin });
}
