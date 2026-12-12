'use client';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ErrorBox, Field } from '@/components/admin/shared';

export default function SetupForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError('Les mots de passe ne correspondent pas'); return; }
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Configuration impossible');
      router.push('/admin');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Configuration impossible');
      setBusy(false);
    }
  }

  return (
    <div className="adm-login-wrap">
      <div className="adm-login-card">
        <div className="adm-brand-name">CENTRICO</div>
        <div className="adm-brand-sub">Première configuration</div>
        <p style={{ fontSize: 14, lineHeight: 1.5, margin: '0 0 16px' }}>
          Aucun compte administrateur n'existe encore. Créez le compte
          propriétaire — cette page se désactive définitivement ensuite.
        </p>
        <ErrorBox error={error} />
        <form onSubmit={submit}>
          <Field label="Adresse e-mail">
            <input className="adm-input" type="email" required autoComplete="username"
              value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@centrico.ma" />
          </Field>
          <Field label="Mot de passe (10 caractères minimum)">
            <input className="adm-input" type="password" required minLength={10} autoComplete="new-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label="Confirmer le mot de passe">
            <input className="adm-input" type="password" required minLength={10} autoComplete="new-password"
              value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          <button className="adm-btn adm-btn-bronze" type="submit" disabled={busy}>
            {busy ? 'Création…' : 'Créer le compte propriétaire'}
          </button>
        </form>
      </div>
    </div>
  );
}
