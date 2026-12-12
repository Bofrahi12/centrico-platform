import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import { syncConflicts, syncUnitIcal, unitChannelUrls } from '@/lib/ical';
import { ensurePhase2Schema } from '@/lib/notify';

export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const db = getDb();
  const units = await db.prepare(
    `SELECT u.id, u.name, u.slug, u.ical_import_url, u.ical_booking_url, u.ical_airbnb_url,
            u.ical_export_token, p.name AS property_name
     FROM accommodation_units u JOIN properties p ON p.id = u.property_id ORDER BY p.id, u.id`
  ).all() as any[];
  const unitStatus = await Promise.all(units.map(async (u) => {
    const channels = await Promise.all((['booking_com', 'airbnb', 'other'] as const).map(async (channel) => {
      const configured = unitChannelUrls(u).find((c) => c.channel === channel);
      const last = await db.prepare(
        `SELECT status, imported_count, message, created_at FROM sync_logs
         WHERE unit_id = ? AND channel = ? ORDER BY id DESC LIMIT 1`).get(u.id, channel) as any;
      return {
        channel, configured: Boolean(configured), url: configured?.url ?? null,
        lastSyncAt: last?.created_at ?? null, lastStatus: last?.status ?? null,
        lastImported: last?.imported_count ?? null, lastError: last?.status === 'failed' ? last.message : null,
        lastMessage: last?.message ?? null,
      };
    }));
    return { ...u, channels, connected: channels.some((c) => c.configured) };
  }));
  const anyBooking = unitStatus.some((u) => u.channels[0].configured);
  const anyAirbnb = unitStatus.some((u) => u.channels[1].configured);
  return NextResponse.json({
    // Honest connection state: no URLs pasted yet = not connected.
    connected: { booking_com: anyBooking, airbnb: anyAirbnb },
    units: unitStatus,
    conflicts: await syncConflicts(),
    logs: await db.prepare(`SELECT s.*, u.name AS unit_name FROM sync_logs s
      LEFT JOIN accommodation_units u ON u.id = s.unit_id ORDER BY s.id DESC LIMIT 100`).all(),
    externalReservations: await db.prepare(`SELECT e.*, u.name AS unit_name FROM external_reservations e
      JOIN accommodation_units u ON u.id = e.unit_id ORDER BY e.check_in`).all(),
    channels: await db.prepare('SELECT * FROM external_channels').all(),
  });
}

export async function POST(req: Request) {
  let admin; try { admin = await requireAdmin(['owner', 'admin']); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  await ensurePhase2Schema();
  const parsed = z.object({ unitId: z.number().int().optional() }).safeParse(await req.json().catch(() => ({})));
  const db = getDb();
  const units = parsed.success && parsed.data.unitId
    ? [{ id: parsed.data.unitId }]
    : await db.prepare(`SELECT id FROM accommodation_units
                  WHERE ical_import_url IS NOT NULL OR ical_booking_url IS NOT NULL
                     OR ical_airbnb_url IS NOT NULL`).all() as any[];
  const results = [];
  for (const u of units) results.push({ unitId: u.id, ...(await syncUnitIcal(u.id)) });
  await audit(admin.email, 'ical_sync', 'sync', '', JSON.stringify(results).slice(0, 300));
  return NextResponse.json({ results });
}
