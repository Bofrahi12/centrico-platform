import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { GUIDE_COMPARE } from '@/lib/i18n/guide-compare';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('es', '/guide-idrissia-bendiban', GUIDE_COMPARE.en);

export default function Page() {
  return <PolicyView lang='es' path='/guide-idrissia-bendiban' doc={GUIDE_COMPARE.en} />;
}
