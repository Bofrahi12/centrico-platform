import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { GUIDE_TANGER } from '@/lib/i18n/guide';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('es', '/guide-tanger', GUIDE_TANGER.en);

export default function Page() {
  return <PolicyView lang='es' path='/guide-tanger' doc={GUIDE_TANGER.en} />;
}
