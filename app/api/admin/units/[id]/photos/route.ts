import { NextResponse } from 'next/server';
import { bustCatalogCache } from '@/components/server-data';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth';
import { audit } from '@/lib/db';
import {
  PHOTO_MAX_BYTES, addUnitPhoto, deleteUnitPhoto, listUnitPhotos, reorderUnitPhotos,
} from '@/lib/booking';

// Apartment photo gallery: upload (base64 JSON, validated type/size/magic
// bytes, stored in unit_photos.data_base64 so it survives with the DB),
// ordering and deletion. Served publicly via /api/photos/[id].
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { await requirePermission('units:read'); } catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { id } = await params;
  return NextResponse.json({ photos: await listUnitPhotos(Number(id)) });
}

const UploadBody = z.object({
  mimeType: z.string().max(60),
  // ~5 MB binary ≈ 6.7 MB base64; cap a little above, exact check in lib.
  dataBase64: z.string().min(1).max(Math.ceil(PHOTO_MAX_BYTES * 1.4)),
  alt: z.string().max(200).optional().default(''),
});
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let admin; try { admin = await requirePermission('units:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { id } = await params;
  const parsed = UploadBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'Photo invalide ou trop lourde (max 5 Mo, JPEG/PNG/WebP).' }, { status: 400 });
  try {
    const photo = await addUnitPhoto(Number(id), parsed.data.mimeType, parsed.data.dataBase64, parsed.data.alt);
    await audit(admin.email, 'unit_photo_upload', 'unit', id, `${photo.mimeType} ${photo.sizeBytes}o`);
    bustCatalogCache();
    return NextResponse.json({ photo, photos: await listUnitPhotos(Number(id)) }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, code: e.code },
      { status: e.code === 'NOT_FOUND' ? 404 : 400 });
  }
}

const ReorderBody = z.object({ order: z.array(z.number().int()).max(100) });
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let admin; try { admin = await requirePermission('units:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { id } = await params;
  const parsed = ReorderBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Ordre invalide' }, { status: 400 });
  try {
    const photos = await reorderUnitPhotos(Number(id), parsed.data.order);
    await audit(admin.email, 'unit_photo_reorder', 'unit', id, parsed.data.order.join(','));
    bustCatalogCache();
    return NextResponse.json({ photos });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, code: e.code }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let admin; try { admin = await requirePermission('units:mutate'); }
  catch { return NextResponse.json({ error: 'Non autorisé' }, { status: 401 }); }
  const { id } = await params;
  const photoId = Number(new URL(req.url).searchParams.get('photoId'));
  if (!photoId) return NextResponse.json({ error: 'photoId requis' }, { status: 400 });
  const deleted = await deleteUnitPhoto(Number(id), photoId);
  if (!deleted) return NextResponse.json({ error: 'Photo introuvable' }, { status: 404 });
  await audit(admin.email, 'unit_photo_delete', 'unit', id, String(photoId));
  bustCatalogCache();
    return NextResponse.json({ ok: true, photos: await listUnitPhotos(Number(id)) });
}
