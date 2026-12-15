import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { growthReport } from '@/lib/growth';

/** Growth funnel/capacity/follow-up — actual records only. */
export async function GET() {
  const admin = await currentAdmin();
  if (!admin || (!hasPermission(admin.role, 'revenue:read') &&
      !hasPermission(admin.role, 'marketing:read')))
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  return NextResponse.json(await growthReport());
}
