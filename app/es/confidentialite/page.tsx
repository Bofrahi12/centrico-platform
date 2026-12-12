import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { CONFIDENTIALITE } from '@/lib/i18n/policy';

export const metadata = policyMetadata('es', '/confidentialite', CONFIDENTIALITE['es']);

export default function Page() {
  return <PolicyView lang='es' path="/confidentialite" doc={CONFIDENTIALITE['es']} />;
}
