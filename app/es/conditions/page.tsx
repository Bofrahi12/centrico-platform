import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { CONDITIONS } from '@/lib/i18n/policy';

export const dynamic = 'force-dynamic';

export const metadata = policyMetadata('es', '/conditions', CONDITIONS['es']);

export default function Page() {
  return <PolicyView lang='es' path="/conditions" doc={CONDITIONS['es']} />;
}
