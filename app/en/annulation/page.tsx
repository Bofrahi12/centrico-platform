import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { ANNULATION } from '@/lib/i18n/policy';

export const dynamic = 'force-dynamic';

export const metadata = policyMetadata('en', '/annulation', ANNULATION['en']);

export default function Page() {
  return <PolicyView lang='en' path="/annulation" doc={ANNULATION['en']} />;
}
