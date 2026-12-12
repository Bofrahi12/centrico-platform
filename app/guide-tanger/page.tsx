import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { GUIDE_TANGER } from '@/lib/i18n/guide';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('fr', '/guide-tanger', GUIDE_TANGER.fr);

export default function Page() {
  return <PolicyView lang='fr' path='/guide-tanger' doc={GUIDE_TANGER.fr} />;
}
