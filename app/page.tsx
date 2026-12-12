import HomeView, { homeMetadata } from '@/components/views/HomeView';

export const dynamic = 'force-dynamic';
export const metadata = homeMetadata('fr');

export default function Page() {
  return <HomeView lang='fr' />;
}
