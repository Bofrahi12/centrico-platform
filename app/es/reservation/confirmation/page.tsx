import { ConfirmationView, confirmationMetadata, type ConfirmationSearchParams } from '@/components/views/ReservationViews';

export const dynamic = 'force-dynamic';
export const metadata = confirmationMetadata('es');

export default async function Page({ searchParams }: { searchParams: Promise<ConfirmationSearchParams> }) {
  const sp = await searchParams;
  return <ConfirmationView lang='es' sp={sp} />;
}
