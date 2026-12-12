import ContactView, { contactMetadata } from '@/components/views/ContactView';

export const dynamic = 'force-dynamic';
export const metadata = contactMetadata('ar');

export default function Page() {
  return <ContactView lang='ar' />;
}
