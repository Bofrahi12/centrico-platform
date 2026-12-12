import LandingView, { landingMetadata } from '@/components/views/LandingView';

export const dynamic = 'force-dynamic';
export const metadata = landingMetadata('en', 'appartements-famille-tanger');

export default function Page() {
  return <LandingView lang='en' slug='appartements-famille-tanger' />;
}
