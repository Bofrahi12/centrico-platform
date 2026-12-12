import LandingView, { landingMetadata } from '@/components/views/LandingView';

export const dynamic = 'force-dynamic';
export const metadata = landingMetadata('en', 'appartements-centre-tanger');

export default function Page() {
  return <LandingView lang='en' slug='appartements-centre-tanger' />;
}
