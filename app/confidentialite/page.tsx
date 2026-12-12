import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { CONFIDENTIALITE } from '@/lib/i18n/policy';

export const metadata = policyMetadata('fr', '/confidentialite', CONFIDENTIALITE['fr']);

export default function Page() {
  return <PolicyView lang='fr' path="/confidentialite" doc={CONFIDENTIALITE['fr']} />;
}
