import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { ANNULATION } from '@/lib/i18n/policy';

export const dynamic = 'force-dynamic';

export const metadata = policyMetadata('es', '/annulation', ANNULATION['es']);

export default function Page() {
  return <PolicyView lang='es' path="/annulation" doc={ANNULATION['es']} />;
}
