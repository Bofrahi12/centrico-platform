import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { ABOUT_CENTRICO } from '@/lib/i18n/about';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('ar', '/a-propos', ABOUT_CENTRICO.ar);

export default function Page() {
  return <PolicyView lang='ar' path='/a-propos' doc={ABOUT_CENTRICO.ar} />;
}
