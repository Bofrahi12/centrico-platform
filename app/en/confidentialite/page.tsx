import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { CONFIDENTIALITE } from '@/lib/i18n/policy';

export const metadata = policyMetadata('en', '/confidentialite', CONFIDENTIALITE['en']);

export default function Page() {
  return <PolicyView lang='en' path="/confidentialite" doc={CONFIDENTIALITE['en']} />;
}
