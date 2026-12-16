import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { CONDITIONS } from '@/lib/i18n/policy';

export const dynamic = 'force-dynamic';

export const metadata = policyMetadata('fr', '/conditions', CONDITIONS['fr']);

export default function Page() {
  return <PolicyView lang='fr' path="/conditions" doc={CONDITIONS['fr']} />;
}
