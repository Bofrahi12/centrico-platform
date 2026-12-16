import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { ANNULATION } from '@/lib/i18n/policy';

export const dynamic = 'force-dynamic';

export const metadata = policyMetadata('ar', '/annulation', ANNULATION['ar']);

export default function Page() {
  return <PolicyView lang='ar' path="/annulation" doc={ANNULATION['ar']} />;
}
