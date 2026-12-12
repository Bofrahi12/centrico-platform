import { ReservationView, reservationMetadata, type ReservationSearchParams } from '@/components/views/ReservationViews';

export const dynamic = 'force-dynamic';
export const metadata = reservationMetadata('en');

export default async function Page({ searchParams }: { searchParams: Promise<ReservationSearchParams> }) {
  const sp = await searchParams;
  return <ReservationView lang='en' sp={sp} />;
}
