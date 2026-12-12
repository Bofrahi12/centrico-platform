import type { Metadata } from 'next';
import PropertyView, { propertyMetadata } from '@/components/views/PropertyView';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return propertyMetadata('es', slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PropertyView lang='es' slug={slug} />;
}
