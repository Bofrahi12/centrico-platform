import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { GUIDE_TANGER } from '@/lib/i18n/guide';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('ar', '/guide-tanger', GUIDE_TANGER.ar);

export default function Page() {
  return <PolicyView lang='ar' path='/guide-tanger' doc={GUIDE_TANGER.ar} />;
}
