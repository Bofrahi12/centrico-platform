import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { businessStats } from '@/lib/stats';

/** BI dashboard data — actual records only, visitors honestly null.
 *  Role-scoped: reception has no analytics/revenue access; marketing
 *  reads conversion/occupancy with every revenue figure removed. */
export async function GET() {
  const admin = await currentAdmin();
  if (!admin || (!hasPermission(admin.role, 'revenue:read') &&
      !hasPermission(admin.role, 'marketing:read')))
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const stats: any = await businessStats();
  if (!hasPermission(admin.role, 'revenue:read')) {
    stats.totals.recordedRevenueMad = null;
    stats.totals.pricedConfirmedTotalMad = null;
    stats.organic.recordedRevenueMad = null;
    stats.organic.pricedConfirmedTotalMad = null;
    for (const u of stats.perUnit) u.adrMad = null;
    stats.revenueVisible = false;
  } else {
    stats.revenueVisible = true;
  }
  return NextResponse.json(stats);
}
