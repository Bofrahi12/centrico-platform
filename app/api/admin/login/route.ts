import { NextResponse } from 'next/server';
import { z } from 'zod';
import { login } from '@/lib/auth';
import { rateLimit, clientIp } from '@/lib/ratelimit';
import { audit } from '@/lib/db';
const Body = z.object({ email: z.string().email(), password: z.string().min(1).max(200) });
export async function POST(req: Request) {
  if (!rateLimit('login:' + clientIp(req), 10, 900_000))
    return NextResponse.json({ error: 'Trop de tentatives' }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Identifiants invalides' }, { status: 400 });
  const admin = await login(parsed.data.email, parsed.data.password);
  if (!admin) { await audit(parsed.data.email, 'login_failed'); return NextResponse.json({ error: 'Identifiants invalides' }, { status: 401 }); }
  await audit(admin.email, 'login');
  return NextResponse.json({ admin });
}
