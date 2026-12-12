import type { Metadata } from 'next';
import ApartmentView, { apartmentMetadata } from '@/components/views/ApartmentView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return apartmentMetadata('en', slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ApartmentView lang='en' slug={slug} />;
}
