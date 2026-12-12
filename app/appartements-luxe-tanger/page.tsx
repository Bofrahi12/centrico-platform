import LandingView, { landingMetadata } from '@/components/views/LandingView';

export const dynamic = 'force-dynamic';
export const metadata = landingMetadata('fr', 'appartements-luxe-tanger');

export default function Page() {
  return <LandingView lang='fr' slug='appartements-luxe-tanger' />;
}
