import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { CONDITIONS } from '@/lib/i18n/policy';

export const dynamic = 'force-dynamic';

export const metadata = policyMetadata('ar', '/conditions', CONDITIONS['ar']);

export default function Page() {
  return <PolicyView lang='ar' path="/conditions" doc={CONDITIONS['ar']} />;
}
