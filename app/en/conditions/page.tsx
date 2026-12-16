import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { CONDITIONS } from '@/lib/i18n/policy';

export const dynamic = 'force-dynamic';

export const metadata = policyMetadata('en', '/conditions', CONDITIONS['en']);

export default function Page() {
  return <PolicyView lang='en' path="/conditions" doc={CONDITIONS['en']} />;
}
