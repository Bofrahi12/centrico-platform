import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { GUIDE_COMPARE } from '@/lib/i18n/guide-compare';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('ar', '/guide-idrissia-bendiban', GUIDE_COMPARE.ar);

export default function Page() {
  return <PolicyView lang='ar' path='/guide-idrissia-bendiban' doc={GUIDE_COMPARE.ar} />;
}
