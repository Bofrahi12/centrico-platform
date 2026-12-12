'use client';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ErrorBox, Field } from '@/components/admin/shared';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // First run (no admin account yet) → setup; already signed in → dashboard.
  useEffect(() => {
    fetch('/api/admin/setup').then((r) => r.json()).then((d) => {
      if (d?.needed) router.replace('/admin/setup');
    }).catch(() => {});
    fetch('/api/admin/overview').then(async (r) => {
      if (r.ok) { router.replace('/admin'); return; }
      // Marketing role has no overview access: land on its module.
      const m = await fetch('/api/admin/marketing').catch(() => null);
      if (m?.ok) router.replace('/admin/marketing');
    }).catch(() => {});
  }, [router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Identifiants invalides');
      router.push(data?.admin?.role === 'marketing' ? '/admin/marketing' : '/admin');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Connexion impossible');
      setBusy(false);
    }
  }

  return (
    <div className="adm-login-wrap">
      <div className="adm-login-card">
        <div className="adm-brand-name">CENTRICO</div>
        <div className="adm-brand-sub">Administration</div>
        <ErrorBox error={error} />
        <form onSubmit={submit}>
          <Field label="Adresse e-mail">
            <input className="adm-input" type="email" required autoComplete="username"
              value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@centrico.ma" />
          </Field>
          <Field label="Mot de passe">
            <input className="adm-input" type="password" required autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <button className="adm-btn adm-btn-bronze" type="submit" disabled={busy}>
            {busy ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
}
