import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { GUIDE_COMPARE } from '@/lib/i18n/guide-compare';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('fr', '/guide-idrissia-bendiban', GUIDE_COMPARE.fr);

export default function Page() {
  return <PolicyView lang='fr' path='/guide-idrissia-bendiban' doc={GUIDE_COMPARE.fr} />;
}
