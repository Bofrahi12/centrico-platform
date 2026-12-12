'use client';
import { useCallback, useEffect, useState } from 'react';
import { ErrorBox, Field, SuccessBox, apiFetch } from './shared';

interface AdminUser { id: number; email: string; role: string; active: number; created_at: string }
const ROLE_LABEL: Record<string, string> = {
  owner: 'Super Admin (propriétaire)', admin: 'Property Manager',
  staff: 'Réception (lecture)', marketing: 'Marketing',
};

/** Owner-only user management. Non-owners get a clear 401 message from
 *  the API; the section then explains itself instead of breaking. */
export default function UsersSection() {
  // Raw fetch (not apiFetch/useLoad): a manager's 401 here means
  // "owner-only section", not an expired session — never bounce to login.
  const [data, setData] = useState<{ users: AdminUser[] } | null>(null);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.status === 401) {
        setError('Section réservée au propriétaire (OWNER).'); return;
      }
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      setData(await res.json()); setError('');
    } catch (e: any) { setError(e.message || 'Erreur de chargement'); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'staff' | 'marketing'>('staff');
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');

  async function create() {
    setFormError(''); setMsg('');
    try {
      await apiFetch('/api/admin/users', {
        method: 'POST', body: JSON.stringify({ email, password, role }),
      });
      setMsg(`Compte créé pour ${email} (${ROLE_LABEL[role]}). Communiquez le mot de passe en personne.`);
      setEmail(''); setPassword('');
      await reload();
    } catch (e: any) { setFormError(e.message); }
  }
  async function patch(id: number, body: Record<string, unknown>, done: string) {
    setFormError(''); setMsg('');
    try {
      await apiFetch('/api/admin/users', { method: 'PATCH', body: JSON.stringify({ id, ...body }) });
      setMsg(done);
      await reload();
    } catch (e: any) { setFormError(e.message); }
  }

  return (
    <section className="adm-card">
      <h2>Comptes administrateurs</h2>
      <p className="adm-muted">
        Super Admin (propriétaire) : tout, y compris les comptes et les modes
        instant/paiement. Property Manager : appartements, tarifs, réservations,
        clients, paiements. Réception : lecture + notifications. Marketing :
        leads/campagnes, sans données clients ni revenus. Seul le propriétaire
        peut gérer les comptes.
      </p>
      <ErrorBox error={formError} /><SuccessBox msg={msg} />
      {error ? <p className="adm-empty">{error}</p> : data ? (
        <>
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>E-mail</th><th>Rôle</th><th>État</th><th>Actions</th></tr></thead>
            <tbody>{data.users.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td>
                <td>{ROLE_LABEL[u.role] ?? u.role}</td>
                <td>{u.active ? 'Actif' : 'Désactivé'}</td>
                <td>
                  <div className="adm-actions">
                    {u.active ? (
                      <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm"
                        onClick={() => patch(u.id, { active: false }, `Compte ${u.email} désactivé, sessions révoquées.`)}>
                        Désactiver</button>
                    ) : (
                      <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm"
                        onClick={() => patch(u.id, { active: true }, `Compte ${u.email} réactivé.`)}>
                        Réactiver</button>
                    )}
                    <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm"
                      onClick={() => {
                        const pw = window.prompt(`Nouveau mot de passe pour ${u.email} (10 caractères min) :`);
                        if (pw) patch(u.id, { newPassword: pw }, `Mot de passe réinitialisé pour ${u.email}, sessions révoquées.`);
                      }}>Réinitialiser le mot de passe</button>
                  </div>
                </td>
              </tr>))}
            </tbody></table></div>
          <div className="adm-grid adm-grid-2">
            <Field label="Nouvel e-mail"><input className="adm-input" type="email" value={email}
              onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label="Mot de passe initial (10+ caractères)"><input className="adm-input" type="password"
              value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
            <Field label="Rôle">
              <select className="adm-input" value={role} onChange={(e) => setRole(e.target.value as any)}>
                <option value="staff">Réception (lecture)</option>
                <option value="admin">Property Manager</option>
                <option value="marketing">Marketing</option>
              </select></Field>
          </div>
          <button type="button" className="adm-btn adm-btn-bronze" onClick={create}>
            Créer le compte</button>
        </>
      ) : <p className="adm-empty">Chargement…</p>}
    </section>
  );
}
