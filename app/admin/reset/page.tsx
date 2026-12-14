'use client';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ErrorBox, Field } from '@/components/admin/shared';

/** One-time owner password reset page. Token arrives via ?token= and is
 *  stripped from the URL immediately; form posts to /api/admin/reset. */
export default function AdminResetPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('token') || '';
    setToken(t);
    if (t) window.history.replaceState(null, '', '/admin/reset');
    fetch('/api/admin/reset').then((r) => r.json())
      .then((d) => setEnabled(!!d?.enabled)).catch(() => setEnabled(false));
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/admin/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Réinitialisation impossible');
      router.push('/admin/login');
    } catch (err: any) {
      setError(err.message || 'Réinitialisation impossible');
      setBusy(false);
    }
  }

  return (
    <div className="adm-login-wrap">
      <div className="adm-login-card">
        <div className="adm-brand-name">CENTRICO</div>
        <div className="adm-brand-sub">Réinitialisation du mot de passe</div>
        <ErrorBox error={error} />
        {enabled === false ? (
          <p>Ce lien de réinitialisation n’est plus actif.</p>
        ) : (
          <form onSubmit={submit}>
            <Field label="Adresse e-mail du compte propriétaire">
              <input className="adm-input" type="email" required autoComplete="username"
                value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@centrico.ma" />
            </Field>
            <Field label="Nouveau mot de passe (10 caractères minimum)">
              <input className="adm-input" type="password" required minLength={10} autoComplete="new-password"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <button className="adm-btn adm-btn-bronze" type="submit" disabled={busy || !token}>
              {busy ? 'Réinitialisation…' : 'Définir le nouveau mot de passe'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
