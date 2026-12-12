import LandingView, { landingMetadata } from '@/components/views/LandingView';

export const dynamic = 'force-dynamic';
export const metadata = landingMetadata('fr', 'sejour-romantique-tanger');

export default function Page() {
  return <LandingView lang='fr' slug='sejour-romantique-tanger' />;
}
