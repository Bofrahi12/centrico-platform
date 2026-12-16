import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { ANNULATION } from '@/lib/i18n/policy';

export const dynamic = 'force-dynamic';

export const metadata = policyMetadata('fr', '/annulation', ANNULATION['fr']);

export default function Page() {
  return <PolicyView lang='fr' path="/annulation" doc={ANNULATION['fr']} />;
}
