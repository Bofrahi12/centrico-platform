'use client';
import { ReactNode, useCallback, useEffect, useState } from 'react';

/** Fetch helper: JSON in/out, surfaces API error message, 401 → login. */
export async function apiFetch<T = any>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (res.status === 401) {
    // Mutations also return 401 for the read-only 'staff' role — don't bounce
    // a valid session to login for that; only a failed read means no session.
    if (!init?.method || init.method === 'GET') {
      window.location.href = '/admin/login';
      throw new Error('Session expirée, veuillez vous reconnecter.');
    }
    throw new Error('Non autorisé : session expirée ou rôle insuffisant (action réservée owner/admin).');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const conflicts = Array.isArray(data?.conflicts) && data.conflicts.length
      ? ` (${data.conflicts.join(' ; ')})` : '';
    throw new Error((data?.error || `Erreur ${res.status}`) + conflicts);
  }
  return data as T;
}

/** Load-on-mount hook with reload. */
export function useLoad<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    try { setData(await apiFetch<T>(url)); setError(''); }
    catch (e: any) { setError(e.message || 'Erreur de chargement'); }
    finally { setLoading(false); }
  }, [url]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, loading, reload, setError };
}

export const fmtMad = (n: number | null | undefined) =>
  n === null || n === undefined ? '—' : `${Number(n).toLocaleString('fr-FR')} MAD`;

export function fmtDate(d: string | null | undefined): string {
  if (!d) return '—';
  const dt = new Date(d.length === 10 ? d + 'T12:00:00' : d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Phase 2 statuses: Pending / Approved / Rejected / Cancelled / Checked-in /
// Checked-out / Completed (+ Expired). Stored legacy names are aliases.
export const RES_STATUS: Record<string, { label: string; cls: string }> = {
  PENDING_ADMIN_CONFIRMATION: { label: 'En attente (Pending)', cls: 'adm-badge-amber' },
  ADMIN_REVIEW: { label: 'À examiner (Pending)', cls: 'adm-badge-bronze' },
  CONFIRMED: { label: 'Approuvée (Approved)', cls: 'adm-badge-green' },
  REJECTED: { label: 'Refusée (Rejected)', cls: 'adm-badge-red' },
  CANCELLED: { label: 'Annulée (Cancelled)', cls: 'adm-badge-grey' },
  CHECKED_IN: { label: 'Client sur place (Checked-in)', cls: 'adm-badge-blue' },
  CHECKED_OUT: { label: 'Parti (Checked-out)', cls: 'adm-badge-bronze' },
  COMPLETED: { label: 'Terminée (Completed)', cls: 'adm-badge-grey' },
  EXPIRED: { label: 'Expirée (auto)', cls: 'adm-badge-grey' },
  AWAITING_PAYMENT: { label: 'En attente de paiement', cls: 'adm-badge-amber' },
  NO_SHOW: { label: 'No-show (absent)', cls: 'adm-badge-red' },
};
export const PAY_STATUS: Record<string, { label: string; cls: string }> = {
  unpaid: { label: 'Non payé (Unpaid)', cls: 'adm-badge-amber' },
  paid_at_arrival: { label: "Payé à l'arrivée (Paid)", cls: 'adm-badge-green' },
  paid: { label: 'Payé', cls: 'adm-badge-green' },
  partially_paid: { label: 'Partiellement payé (Partially paid)', cls: 'adm-badge-amber' },
  due_at_arrival: { label: "À payer à l'arrivée", cls: 'adm-badge-amber' },
  refunded: { label: 'Remboursé (Refunded)', cls: 'adm-badge-grey' },
  deposit_paid: { label: 'Acompte payé', cls: 'adm-badge-blue' },
  paid_online: { label: 'Payé en ligne', cls: 'adm-badge-green' },
  waived: { label: 'Offert / exonéré', cls: 'adm-badge-grey' },
};
export const SOURCE_LABEL: Record<string, string> = {
  website: 'Site web', whatsapp: 'WhatsApp', walk_in: 'Sur place',
  booking_com: 'Booking.com', airbnb: 'Airbnb', other: 'Autre',
};

export function Badge({ map, value }: { map: Record<string, { label: string; cls: string }>; value: string | null | undefined }) {
  if (!value) return <span className="adm-badge adm-badge-grey">—</span>;
  const m = map[value] ?? { label: value, cls: 'adm-badge-grey' };
  return <span className={`adm-badge ${m.cls}`}>{m.label}</span>;
}

export const UnverifiedBadge = () => <span className="adm-badge adm-badge-unverified">⚠ À vérifier</span>;
export const VerifiedBadge = () => <span className="adm-badge adm-badge-green">Vérifié</span>;

export function PageHead({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="adm-page-head">
      <div>
        <h1 className="adm-h1">{title}</h1>
        {subtitle ? <p className="adm-subtitle">{subtitle}</p> : <p className="adm-subtitle" />}
      </div>
      {children ? <div className="adm-actions">{children}</div> : null}
    </div>
  );
}

export const ErrorBox = ({ error }: { error: string }) =>
  error ? <div className="adm-error" role="alert">{error}</div> : null;
export const SuccessBox = ({ msg }: { msg: string }) =>
  msg ? <div className="adm-success" role="status">{msg}</div> : null;
export const Loading = () => <p className="adm-empty">Chargement…</p>;

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span>{label}{hint ? <> <small>({hint})</small></> : null}</span>
      {children}
    </label>
  );
}

/** Parse an optional integer input; empty → null. */
export const optInt = (v: string): number | null => {
  const t = v.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? Math.trunc(n) : null;
};
export const reqInt = (v: string, fallback = 0): number => optInt(v) ?? fallback;
