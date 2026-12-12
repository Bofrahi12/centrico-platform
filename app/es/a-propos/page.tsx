import PolicyView, { policyMetadata } from '@/components/views/PolicyView';
import { ABOUT_CENTRICO } from '@/lib/i18n/about';

export const dynamic = 'force-dynamic';
export const metadata = policyMetadata('es', '/a-propos', ABOUT_CENTRICO.en);

export default function Page() {
  return <PolicyView lang='es' path='/a-propos' doc={ABOUT_CENTRICO.en} />;
}
