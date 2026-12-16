'use client';
import { useEffect, useState } from 'react';
import { ErrorBox, Loading, PageHead, SuccessBox, apiFetch, useLoad } from '@/components/admin/shared';

// Admin Integration Center — guided setup (FR/AR), save & resume server-side,
// test buttons, explicit activation. Secrets are write-only (masked status).
type Lang = 'fr' | 'ar';
const T = {
  fr: { title: 'Centre d’intégration & configuration des appartements', sub: 'iCal, WhatsApp, e-mail/Gmail SMTP, politique d’annulation et preuves appartements. Rien ne s’active ni ne se publie automatiquement.',
    overview: 'Vue d’ensemble', ical: 'Calendriers iCal (Airbnb / Booking.com)', wa: 'WhatsApp Business', email: 'E-mail / Gmail SMTP',
    report: 'Rapport final', cancellation: 'Politique d’annulation', evidence: 'Preuves appartements', save: 'Enregistrer', test: 'Tester', activate: 'Activer', deactivate: 'Désactiver',
    notConfigured: 'NON CONFIGURÉ', configured: 'Configuré', active: 'ACTIF', inactive: 'Inactif',
    secretSet: 'Secret enregistré (masqué)', secretMissing: 'Secret manquant',
    icalHelp: 'Collez l’URL iCal d’export de chaque appartement (Airbnb : Calendrier → Exporter ; Booking.com : Calendrier → Synchroniser). Testez, puis activez. Les réservations directes ne sont jamais écrasées.',
    waHelp: 'Depuis Meta Business : WABA ID, Phone Number ID et un token permanent. Le webhook ci-dessous se colle dans Meta. Aucun envoi avant activation.',
    emailHelp: 'Boîte existante contact@centrico.ma sur mail.centrico.ma (pas Gmail). Demandez host/port/mot de passe au technicien.', smtpTestNote: 'Test de connexion uniquement — authentification non vérifiée. Aucun e-mail n’est envoyé par ce test.',
    progress: 'Progression', syncNow: 'Synchroniser', conflicts: 'Conflits détectés', lastSync: 'Dernière sync' },
  ar: { title: 'مركز التكامل وإعداد الشقق', sub: 'iCal وواتساب والإيميل وسياسة الإلغاء وأدلة الشقق. لا شيء يتفعل أو يُنشر تلقائياً.',
    overview: 'نظرة عامة', ical: 'تقويمات iCal (Airbnb / Booking.com)', wa: 'واتساب بيزنس', email: 'الإيميل / SMTP',
    report: 'التقرير النهائي', cancellation: 'سياسة الإلغاء', evidence: 'أدلة الشقق', save: 'حفظ', test: 'اختبار', activate: 'تفعيل', deactivate: 'إيقاف',
    notConfigured: 'غير مضبوط', configured: 'مضبوط', active: 'مفعّل', inactive: 'غير مفعّل',
    secretSet: 'السر محفوظ (مخفي)', secretMissing: 'السر ناقص',
    icalHelp: 'الصق رابط iCal لكل شقة، اختبره، ثم فعّل. الحجوزات المباشرة لا تُمس أبداً.',
    waHelp: 'من Meta Business: WABA ID وPhone Number ID وtoken دائم. لا إرسال قبل التفعيل.',
    emailHelp: 'البريد الحالي contact@centrico.ma على mail.centrico.ma (ليس Gmail). اطلب المعلومات من التقني.', smtpTestNote: 'اختبار اتصال فقط — المصادقة غير مُتحقق منها. لا يُرسل أي بريد في هذا الاختبار.',
    progress: 'التقدم', syncNow: 'مزامنة', conflicts: 'تعارضات', lastSync: 'آخر مزامنة' },
} as const;

export default function IntegrationsPage() {
  const { data, error, loading, reload } = useLoad<any>('/api/admin/integrations');
  const [lang, setLangState] = useState<Lang>('fr');
  // D2: keep admin sidebar language/dir in sync with this page.
  const setLang = (l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem('centrico_admin_lang', l); } catch { /* private mode */ }
    window.dispatchEvent(new CustomEvent('centrico-admin-lang', { detail: l }));
  };
  useEffect(() => {
    const saved = window.localStorage.getItem('centrico_admin_lang');
    if (saved === 'ar' || saved === 'fr') setLangState(saved);
  }, []);
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [form, setForm] = useState<Record<string, string>>({});
  const [secrets, setSecrets] = useState<Record<string, string>>({});
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [ev, setEv] = useState<Record<string, any>>({});
  const [canc, setCanc] = useState<Record<string, string>>({});
  const t = T[lang];
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const cfg = { ...data.config, ...form };
  const steps = [t.overview, t.ical, t.wa, t.email, t.cancellation, t.evidence, t.report];
  const icalDone = data.units.filter((u: any) => u.ical_booking_url || u.ical_airbnb_url).length;
  const waDone = Boolean(cfg.int_whatsapp_phone_id && data.secrets.whatsapp_token.set);
  const emailDone = Boolean(cfg.smtp_host && cfg.smtp_user && (data.secrets.smtp_password_ui.set));
  const progress = Math.round(((icalDone > 0 ? 1 : 0) + (waDone ? 1 : 0) + (emailDone ? 1 : 0)) / 3 * 100);

  async function act(key: string, body: any, okMsg?: string) {
    setBusy(key); setErr(''); setMsg('');
    try {
      const out = await apiFetch<any>('/api/admin/integrations', { method: 'POST', body: JSON.stringify(body) });
      setMsg(okMsg || out.note || out.error || (out.ok ? 'OK' : JSON.stringify(out)));
      if (out.ok === false && out.error) { setErr(out.error); setMsg(''); }
      await reload();
      return out;
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(''); }
  }
  const field = (label: string, key: string, ph = '', type = 'text') => (
    <label style={{ display: 'block', marginBottom: 10 }}>{label}
      <input type={type} value={cfg[key] || ''} placeholder={ph} autoComplete="off"
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        style={{ display: 'block', width: '100%', padding: 10, marginTop: 4, borderRadius: 8, border: '1px solid #d8cdb4' }} />
    </label>);
  const secretField = (label: string, key: string) => (
    <label style={{ display: 'block', marginBottom: 10 }}>{label}
      {' '}<span className={data.secrets[key].set ? 'adm-badge-green' : 'adm-badge-amber'}>
        {data.secrets[key].set ? t.secretSet : t.secretMissing}</span>
      <input type="password" value={secrets[key] || ''} autoComplete="new-password"
        placeholder="••••••••"
        onChange={(e) => setSecrets({ ...secrets, [key]: e.target.value })}
        style={{ display: 'block', width: '100%', padding: 10, marginTop: 4, borderRadius: 8, border: '1px solid #d8cdb4' }} />
    </label>);
  const moduleHead = (name: string, module: string, done: boolean) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
      <h2>{name} — {done ? t.configured : t.notConfigured} · {data.active[module] ? t.active : t.inactive}</h2>
      <button disabled={busy !== ''} onClick={() => act('active-' + module,
        { action: 'set_active', module, active: !data.active[module] })}>
        {data.active[module] ? t.deactivate : t.activate}</button>
    </div>);

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <PageHead title={t.title} subtitle={t.sub} />
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <button onClick={() => setLang('fr')}>Français</button>
        <button onClick={() => setLang('ar')}>العربية</button>
        <span>{t.progress} : {progress}%</span>
        <div style={{ flex: 1, minWidth: 120, background: '#e9e0cb', borderRadius: 8, height: 14 }}>
          <div style={{ width: progress + '%', background: '#b08d57', height: 14, borderRadius: 8 }} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {steps.map((s, i) => (
          <button key={s} onClick={() => { setStep(i); act('step', { action: 'save_config', config: { int_wizard_step: String(i) } }, ''); }}
            style={{ fontWeight: step === i ? 700 : 400, borderColor: step === i ? '#b08d57' : undefined }}>
            {i + 1}. {s}</button>))}
      </div>
      {msg && <SuccessBox msg={msg} />}{err && <ErrorBox error={err} />}
      {!data.encryptionReady && <div className="adm-alert adm-alert-warn">
        Chiffrement des secrets non prêt : définir INTEGRATIONS_ENCRYPTION_KEY dans les secrets de l’hébergeur.</div>}

      {step === 0 && <div className="adm-card"><h2>{t.overview}</h2>
        <p>iCal : {icalDone}/17 appartements avec URL · {data.active.ical ? t.active : t.inactive}</p>
        <p>WhatsApp : {waDone ? t.configured : t.notConfigured} · {data.active.whatsapp ? t.active : t.inactive}</p>
        <p>E-mail : {emailDone ? t.configured : t.notConfigured} · {data.active.email ? t.active : t.inactive}</p>
        <p>{t.conflicts} : {data.conflicts.length}</p>
        <p>WhatsApp — dernier test : {data.lastTests?.whatsapp ? `${data.lastTests.whatsapp.at} (${data.lastTests.whatsapp.ok ? 'OK' : 'échec'})` : 'jamais testé'}</p>
        <p>E-mail — dernier test : {data.lastTests?.email ? `${data.lastTests.email.at} (${data.lastTests.email.ok ? 'OK' : 'échec'})` : 'jamais testé'}</p>
        <p>Annulation : {data.cancellation?.status === 'approved_published' ? 'approuvée et publiée' : 'EN ATTENTE d’approbation direction'}</p>
        <p>Preuves appartements : {(data.evidence || []).filter((e: any) => e.approval_status === 'approved').length} approuvée(s), {(data.evidence || []).filter((e: any) => e.approval_status === 'pending').length} en attente</p></div>}

      {step === 1 && <div className="adm-card">{moduleHead(t.ical, 'ical', icalDone > 0)}
        <p>{t.icalHelp}</p>
        {data.units.map((u: any) => (
          <div key={u.id} style={{ borderTop: '1px solid #eee3cb', padding: '10px 0' }}>
            <strong>{u.name}</strong> <span>({u.property_name})</span>
            {(['booking_com', 'airbnb'] as const).filter((ch) => ch !== 'booking_com' || u.hasBookingListing).map((ch) => {
              const k = `${u.id}:${ch}`;
              const current = ch === 'booking_com' ? u.ical_booking_url : u.ical_airbnb_url;
              const last = ch === 'booking_com' ? u.booking : u.airbnb;
              return <div key={ch} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                <span style={{ minWidth: 110 }}>{ch === 'booking_com' ? 'Booking.com' : 'Airbnb'}</span>
                <span className={current ? 'adm-badge-green' : 'adm-badge-amber'}>{current ? t.configured : t.notConfigured}</span>
                <span>{data.active.ical && current ? t.active : t.inactive}</span>
                <input value={urls[k] ?? current ?? ''} placeholder="https://…/calendar.ics"
                  onChange={(e) => setUrls({ ...urls, [k]: e.target.value })}
                  style={{ flex: 1, minWidth: 200, padding: 8, borderRadius: 8, border: '1px solid #d8cdb4' }} />
                <button disabled={busy !== ''} onClick={() => act('save-' + k,
                  { action: 'save_ical_url', unitId: u.id, channel: ch, url: urls[k] ?? current ?? '' })}>{t.save}</button>
                <button disabled={busy !== ''} onClick={() => act('test-' + k,
                  { action: 'test_ical', unitId: u.id, channel: ch, url: urls[k] ?? current ?? '' })}>{t.test}</button>
                <span>{last ? `${t.lastSync} : ${last.created_at} (${last.status}, ${last.imported_count})` : `${t.lastSync} : jamais`}</span>
                <span>{u.lastTest?.[ch] ? `Dernier test : ${u.lastTest[ch].at} (${u.lastTest[ch].ok ? 'OK' : 'échec — ' + u.lastTest[ch].detail})` : 'Dernier test : jamais'}</span>
              </div>;
            })}
            {!u.hasBookingListing && <p>Pas d’annonce Booking.com pour cet appartement — aucune URL iCal Booking requise (Airbnb uniquement).</p>}
            <button disabled={busy !== ''} style={{ marginTop: 6 }}
              onClick={() => act('sync-' + u.id, { action: 'manual_sync', unitId: u.id })}>{t.syncNow}</button>
          </div>))}
        {data.conflicts.length > 0 && <div className="adm-alert adm-alert-warn">
          {t.conflicts} : {data.conflicts.map((c: any) => `${c.unit_name} ${c.ext_check_in}→${c.ext_check_out} (${c.reference})`).join(' ; ')}</div>}
      </div>}

      {step === 2 && <div className="adm-card">{moduleHead(t.wa, 'whatsapp', waDone)}
        <p>{t.waHelp}</p>
        {field('WhatsApp Business Account ID (WABA)', 'int_whatsapp_waba_id')}
        {field('Phone Number ID', 'int_whatsapp_phone_id')}
        {field('Templates approuvés (séparés par virgule)', 'int_whatsapp_templates', 'booking_confirmation, booking_reminder')}
        {secretField('Access Token (permanent)', 'whatsapp_token')}
        {secretField('Webhook Verify Token', 'whatsapp_verify_token')}
        <p>Webhook URL : <code>{typeof window !== 'undefined' ? window.location.origin : ''}{data.webhookUrl}</code></p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button disabled={busy !== ''} onClick={async () => {
            await act('wa-cfg', { action: 'save_config', config: form });
            for (const k of ['whatsapp_token', 'whatsapp_verify_token'])
              if (secrets[k]) await act('wa-' + k, { action: 'save_secret', secretKey: k, secretValue: secrets[k] });
            setSecrets({}); }}>{t.save}</button>
          <button disabled={busy !== ''} onClick={() => act('wa-test', { action: 'test_whatsapp' })}>{t.test}</button>
          <button disabled={busy !== ''} onClick={() => act('wa-tpl', { action: 'validate_templates' })}>Templates</button>
        </div></div>}

      {step === 3 && <div className="adm-card">{moduleHead(t.email, 'email', emailDone)}
        <p>{t.emailHelp}</p><p><strong>{t.smtpTestNote}</strong></p><p>{data.emailProvider.note}</p>
        {field('SMTP Host', 'smtp_host', 'mail.centrico.ma')}
        {field('Port', 'smtp_port', '587')}
        {field('Chiffrement (STARTTLS / SSL)', 'int_email_encryption', 'STARTTLS')}
        {field('Username', 'smtp_user', 'contact@centrico.ma')}
        {field('Sender', 'smtp_from', 'contact@centrico.ma')}
        {secretField('SMTP Password', 'smtp_password_ui')}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button disabled={busy !== ''} onClick={async () => {
            await act('em-cfg', { action: 'save_config', config: form });
            if (secrets.smtp_password_ui) await act('em-pw',
              { action: 'save_secret', secretKey: 'smtp_password_ui', secretValue: secrets.smtp_password_ui });
            setSecrets({}); }}>{t.save}</button>
          <button disabled={busy !== ''} onClick={() => act('em-test', { action: 'test_email' })}>{t.test}</button>
        </div></div>}

      {step === 4 && <div className="adm-card"><h2>{t.cancellation}</h2>
        <p>Statut : <strong>{data.cancellation.status === 'approved_published'
          ? `approuvée et publiée par ${data.cancellation.approvedBy} le ${data.cancellation.approvedAt}`
          : 'EN ATTENTE — le site public affiche des conditions neutres, aucun délai ni frais promis.'}</strong></p>
        <p>Saisissez les conditions approuvées par la direction, enregistrez le brouillon, puis utilisez le bouton explicite « Approuver et publier ». Rien n’est publié avant cette action.</p>
        {([['freeDays', 'Annulation gratuite jusqu’à (jours avant arrivée)'],
           ['lateFeePercent', 'Frais annulation tardive (% du total, si mode %)'],
           ['noShowFeePercent', 'Frais non-présentation (% du total)']] as const).map(([k, label]) => (
          <label key={k} style={{ display: 'block', marginBottom: 10 }}>{label}
            <input value={canc[k] ?? data.cancellation[k] ?? ''} inputMode="numeric"
              onChange={(e) => setCanc({ ...canc, [k]: e.target.value })}
              style={{ display: 'block', width: '100%', padding: 10, marginTop: 4, borderRadius: 8, border: '1px solid #d8cdb4' }} />
          </label>))}
        <label style={{ display: 'block', marginBottom: 10 }}>Mode frais tardifs
          <select value={canc.lateFeeMode ?? data.cancellation.lateFeeMode}
            onChange={(e) => setCanc({ ...canc, lateFeeMode: e.target.value })}
            style={{ display: 'block', width: '100%', padding: 10, marginTop: 4, borderRadius: 8, border: '1px solid #d8cdb4' }}>
            <option value="percent">Pourcentage du total</option>
            <option value="first_night">Première nuit</option>
          </select></label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button disabled={busy !== ''} onClick={() => act('canc-draft', { action: 'save_cancellation_draft',
            cancellation: { freeDays: canc.freeDays ?? data.cancellation.freeDays ?? '',
              lateFeeMode: canc.lateFeeMode ?? data.cancellation.lateFeeMode,
              lateFeePercent: canc.lateFeePercent ?? data.cancellation.lateFeePercent ?? '',
              noShowFeePercent: canc.noShowFeePercent ?? data.cancellation.noShowFeePercent ?? '' } })}>{t.save} (brouillon)</button>
          <button disabled={busy !== ''} onClick={() => act('canc-publish',
            { action: 'approve_publish_cancellation' })}>Approuver et publier</button>
          {data.cancellation.status === 'approved_published' &&
            <button disabled={busy !== ''} onClick={() => act('canc-unpublish',
              { action: 'unpublish_cancellation' })}>Retirer la publication</button>}
        </div></div>}

      {step === 5 && <div className="adm-card"><h2>{t.evidence}</h2>
        <p>Enregistrez chambres, lits, types de lits, source et date de vérification. Toute modification repasse en « en attente ». Les spécifications contestées restent masquées sur le site public tant qu’elles ne sont pas approuvées ici puis intégrées dans une version ultérieure.</p>
        {data.units.map((u: any) => {
          const saved = (data.evidence || []).find((e: any) => e.unit_slug === u.slug) || {};
          const f = { ...saved, ...(ev[u.slug] || {}) };
          const set = (k: string, v: any) => setEv({ ...ev, [u.slug]: { ...(ev[u.slug] || {}), [k]: v } });
          const inp = (label: string, k: string, type = 'text') => (
            <label style={{ display: 'block' }}>{label}
              <input type={type} value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)}
                style={{ display: 'block', width: '100%', padding: 8, marginTop: 4, borderRadius: 8, border: '1px solid #d8cdb4' }} />
            </label>);
          return <div key={u.slug} style={{ borderTop: '1px solid #eee3cb', padding: '10px 0' }}>
            <strong>{u.name}</strong> <span className={saved.approval_status === 'approved' ? 'adm-badge-green' : 'adm-badge-amber'}>
              {saved.approval_status || 'aucune preuve'}</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 8, marginTop: 8 }}>
              {inp('Chambres', 'bedrooms', 'number')}{inp('Lits (nombre)', 'beds', 'number')}
              {inp('Types de lits', 'bed_types')}{inp('Source de vérification', 'source')}
              {inp('Date vérifiée', 'verified_date', 'date')}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <button disabled={busy !== ''} onClick={() => act('ev-' + u.slug, { action: 'save_evidence',
                unitSlug: u.slug,
                bedrooms: f.bedrooms === '' || f.bedrooms == null ? null : Number(f.bedrooms),
                beds: f.beds === '' || f.beds == null ? null : Number(f.beds),
                bedTypes: f.bed_types || '', source: f.source || '', verifiedDate: f.verified_date || '' })}>{t.save}</button>
              <button disabled={busy !== '' || !saved.unit_slug} onClick={() => act('ev-ok-' + u.slug,
                { action: 'set_evidence_status', unitSlug: u.slug, evidenceStatus: 'approved' })}>Approuver</button>
              <button disabled={busy !== '' || !saved.unit_slug} onClick={() => act('ev-no-' + u.slug,
                { action: 'set_evidence_status', unitSlug: u.slug, evidenceStatus: 'rejected' })}>Rejeter</button>
            </div></div>;
        })}</div>}

      {step === 6 && <div className="adm-card"><h2>{t.report}</h2>
        <ul>
          <li>iCal : {icalDone}/17 URL · {data.active.ical ? t.active : t.inactive} · {t.conflicts} {data.conflicts.length}</li>
          <li>WhatsApp : {waDone ? t.configured : t.notConfigured} · {data.active.whatsapp ? t.active : t.inactive}</li>
          <li>E-mail : {emailDone ? t.configured : t.notConfigured} · {data.active.email ? t.active : t.inactive}</li>
          <li>Annulation : {data.cancellation.status === 'approved_published' ? 'approuvée/publiée' : 'en attente d’approbation direction'}</li>
          <li>Preuves : {(data.evidence || []).length}/17 appartement(s) avec preuve enregistrée</li>
        </ul>
        <p>Manquant côté management : URL iCal par appartement, identifiants Meta WhatsApp,
          mot de passe SMTP du technicien. Rien n’est envoyé ni synchronisé sans activation explicite.</p>
      </div>}
    </div>
  );
}
