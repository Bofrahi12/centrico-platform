import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { CONFIDENTIALITE } from '@/lib/i18n/policy';

export const metadata = policyMetadata('ar', '/confidentialite', CONFIDENTIALITE['ar']);

export default function Page() {
  return <PolicyView lang='ar' path="/confidentialite" doc={CONFIDENTIALITE['ar']} />;
}
