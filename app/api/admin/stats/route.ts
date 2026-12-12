import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { businessStats } from '@/lib/stats';

/** BI dashboard data — actual records only, visitors honestly null. */
export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  return NextResponse.json(await businessStats());
}
