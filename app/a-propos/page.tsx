import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { ABOUT_CENTRICO } from '@/lib/i18n/about';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('fr', '/a-propos', ABOUT_CENTRICO.fr);

export default function Page() {
  return <PolicyView lang='fr' path='/a-propos' doc={ABOUT_CENTRICO.fr} />;
}
