import LandingView, { landingMetadata } from '@/components/views/LandingView';

export const dynamic = 'force-dynamic';
export const metadata = landingMetadata('fr', 'appartements-centre-tanger');

export default function Page() {
  return <LandingView lang='fr' slug='appartements-centre-tanger' />;
}
