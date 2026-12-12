import LandingView, { landingMetadata } from '@/components/views/LandingView';

export const dynamic = 'force-dynamic';
export const metadata = landingMetadata('es', 'appartements-famille-tanger');

export default function Page() {
  return <LandingView lang='es' slug='appartements-famille-tanger' />;
}
