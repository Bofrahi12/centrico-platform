import { redirect } from 'next/navigation';
import { adminCount } from '@/lib/auth';
import SetupForm from './SetupForm';

export const dynamic = 'force-dynamic';

/** First-run setup — permanently disabled once an admin account exists. */
export default async function AdminSetupPage() {
  if (await adminCount() > 0) redirect('/admin/login');
  return <SetupForm />;
}
