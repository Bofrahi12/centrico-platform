import type { Metadata } from 'next';
import { ReactNode } from 'react';
import { currentAdmin } from '@/lib/auth';
import Sidebar from '@/components/admin/Sidebar';
import './admin.css';

export const dynamic = 'force-dynamic';

// Admin must never be indexed (staging or centrico.ma): robots.txt
// disallow alone can still leave URL-only index entries.
export const metadata: Metadata = {
  title: 'Administration — CENTRICO',
  robots: { index: false, follow: false },
};

/**
 * The login page lives under /admin too, so this layout cannot hard-redirect
 * unauthenticated visitors (it would loop on /admin/login and layouts cannot
 * read the pathname). Instead: no session → render children bare (the login
 * page); every other admin page loads data from the API, which returns 401
 * and the client helper redirects to /admin/login.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await currentAdmin();
  if (!admin) return <>{children}</>;
  return (
    <div className="adm-shell">
      <Sidebar email={admin.email} role={admin.role} />
      <main className="adm-main">{children}</main>
    </div>
  );
}
