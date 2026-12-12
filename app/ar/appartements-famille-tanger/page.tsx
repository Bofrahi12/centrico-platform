import LandingView, { landingMetadata } from '@/components/views/LandingView';

export const dynamic = 'force-dynamic';
export const metadata = landingMetadata('ar', 'appartements-famille-tanger');

export default function Page() {
  return <LandingView lang='ar' slug='appartements-famille-tanger' />;
}
