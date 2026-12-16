// Acceptance test 2026-12-16: Admin Setup Center against a LOCAL
// synthetic server + fresh SQLite DB (synthetic owner, synthetic
// values only). No staging/production writes, nothing activated,
// no real message/email sent (SMTP listener is local 127.0.0.1).
// Run: npx tsx tests/setup-center-acceptance-2026-12-16.ts
import { spawn, type ChildProcess } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let pass = 0, fail = 0;
const ok = (c: boolean, n: string, d = '') => {
  c ? pass++ : fail++;
  console.log(c ? 'PASS' : 'FAIL', n, c ? '' : d);
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const DB = join(mkdtempSync(join(tmpdir(), 'centrico-accept-')), 'test.db');
const PORT = 3217, BASE = `http://127.0.0.1:${PORT}`;
const OWNER = { email: 'owner@accept.local', password: 'synthetic-owner-pass-1' };
const SECRET = 'SYNTHETIC-SECRET-VALUE-xyz-123';

function startServer(withKey: boolean): ChildProcess {
  const env: NodeJS.ProcessEnv = { ...process.env,
    DATABASE_PATH: DB, SETUP_DISABLED: '1',
    STAGING_OWNER_EMAIL: OWNER.email, STAGING_OWNER_PASSWORD: OWNER.password,
    NODE_ENV: 'production' };
  delete env.DATABASE_URL;
  if (withKey) env.INTEGRATIONS_ENCRYPTION_KEY = 'synthetic-encryption-key-acceptance';
  else delete env.INTEGRATIONS_ENCRYPTION_KEY;
  return spawn('npx', ['next', 'start', '-p', String(PORT)],
    { env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
}
async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`${BASE}/admin/login`); if (r.ok) return true; } catch {}
    await sleep(1000);
  }
  return false;
}
async function login(email: string, password: string) {
  const r = await fetch(`${BASE}/api/admin/login`, { method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }) });
  const cookie = (r.headers.get('set-cookie') || '').split(';')[0];
  return { status: r.status, cookie };
}
const api = (cookie: string, body?: any, origin?: string) => fetch(
  `${BASE}/api/admin/integrations`, body === undefined
    ? { headers: { cookie } }
    : { method: 'POST', headers: { cookie, 'content-type': 'application/json',
        ...(origin ? { origin } : {}) }, body: JSON.stringify(body) });

async function main() {
  let server = startServer(true);
  let serverLog = '';
  server.stdout?.on('data', (d) => { serverLog += d; });
  server.stderr?.on('data', (d) => { serverLog += d; });
  try {
    ok(await waitUp(), 'local synthetic server up');

    // Unauthenticated rejection
    ok((await api('')).status === 401, 'GET integrations unauthenticated 401');
    ok((await api('', { action: 'save_evidence', unitSlug: 'centrico-10' })).status === 401,
      'POST integrations unauthenticated 401');

    const { status, cookie } = await login(OWNER.email, OWNER.password);
    ok(status === 200 && cookie.includes('centrico_admin_session'), 'synthetic owner login', String(status));

    // CSRF: cross-origin mutation rejected
    const csrf = await api(cookie, { action: 'save_evidence', unitSlug: 'centrico-10' },
      'https://evil.example');
    ok(csrf.status === 403, 'cross-origin POST rejected 403 (CSRF)', String(csrf.status));

    let data: any = await (await api(cookie)).json();
    ok(data.units?.length === 17, 'GET returns 17 units', String(data.units?.length));
    ok(data.active && !data.active.ical && !data.active.whatsapp && !data.active.email,
      'all modules inactive initially');
    const c7 = data.units.find((u: any) => u.slug === 'centrico-7');
    const c12 = data.units.find((u: any) => u.slug === 'centrico-12');
    const c10 = data.units.find((u: any) => u.slug === 'centrico-10');
    ok(c7.hasBookingListing === false && c12.hasBookingListing === false,
      'C7/C12 hasBookingListing=false');
    ok(c10.hasBookingListing === true, 'C10 hasBookingListing=true');

    // iCal save + persistence after re-GET, not activated
    const save = await api(cookie, { action: 'save_ical_url', unitId: c10.id,
      channel: 'airbnb', url: 'https://example.com/synthetic-test.ics' });
    ok(save.status === 200, 'save synthetic Airbnb iCal URL', String(save.status));
    data = await (await api(cookie)).json();
    const c10b = data.units.find((u: any) => u.slug === 'centrico-10');
    ok(c10b.ical_airbnb_url === 'https://example.com/synthetic-test.ics',
      'iCal URL persists after reload/re-GET');
    ok(!data.active.ical, 'iCal module still inactive after save');

    // C7/C12 Booking iCal rejected
    for (const u of [c7, c12]) {
      const r = await api(cookie, { action: 'save_ical_url', unitId: u.id,
        channel: 'booking_com', url: 'https://example.com/x.ics' });
      ok(r.status === 400, `Booking iCal save rejected for ${u.slug}`, String(r.status));
    }

    // Secret save: masked in GET, absent from response/log/HTML
    const ss = await api(cookie, { action: 'save_secret',
      secretKey: 'whatsapp_token', secretValue: SECRET });
    ok(ss.status === 200, 'save synthetic WhatsApp secret (encrypted)', String(ss.status));
    const getText = await (await api(cookie)).text();
    ok(!getText.includes(SECRET), 'secret absent from GET response');
    data = JSON.parse(getText);
    ok(data.secrets?.whatsapp_token?.set === true, 'secret status masked set=true');
    const pageHtml = await (await fetch(`${BASE}/admin/integrations`,
      { headers: { cookie } })).text();
    ok(!pageHtml.includes(SECRET), 'secret absent from rendered admin HTML');

    // WhatsApp test: synthetic phone id + fake token => read-only lookup
    // fails at Meta, sends nothing (no /messages path exists).
    await api(cookie, { action: 'save_config',
      config: { int_whatsapp_phone_id: '000000000000000' } });
    const wa: any = await (await api(cookie, { action: 'test_whatsapp' })).json();
    ok(wa.ok === false && wa.configured === true,
      'WhatsApp test with synthetic values fails read-only, no message sent',
      JSON.stringify(wa).slice(0, 160));

    // SMTP test against LOCAL listener: greeting only, assert client
    // sends nothing (no EHLO/MAIL FROM) and no email is delivered.
    const received: string[] = [];
    const smtp = createServer((sock) => {
      sock.write('220 synthetic.local ESMTP ready\r\n');
      sock.on('data', (d) => received.push(d.toString()));
    });
    await new Promise<void>((r) => smtp.listen(0, '127.0.0.1', r));
    const smtpPort = (smtp.address() as any).port;
    await api(cookie, { action: 'save_config', config: {
      smtp_host: '127.0.0.1', smtp_port: String(smtpPort),
      smtp_user: 'synthetic@test.local', smtp_from: 'synthetic@test.local' } });
    await api(cookie, { action: 'save_secret',
      secretKey: 'smtp_password_ui', secretValue: SECRET });
    const em: any = await (await api(cookie, { action: 'test_email' })).json();
    await sleep(300); smtp.close();
    ok(em.ok === true, 'SMTP test greeting OK (local listener)', JSON.stringify(em).slice(0, 160));
    ok(received.join('') === '', 'SMTP client sent nothing: no EHLO/MAIL FROM, no email',
      JSON.stringify(received));

    // Cancellation: draft has no public effect; approve+publish on
    // synthetic DB; unpublish back to pending.
    const annBefore = await (await fetch(`${BASE}/annulation`)).text();
    ok(!/7 jours|première nuit est due/.test(annBefore),
      'public cancellation pending before draft');
    await api(cookie, { action: 'save_cancellation_draft', cancellation: {
      freeDays: '5', lateFeeMode: 'percent', lateFeePercent: '50',
      noShowFeePercent: '100' } });
    data = await (await api(cookie)).json();
    ok(data.cancellation.status === 'pending', 'draft saved, status still pending');
    const annDraft = await (await fetch(`${BASE}/annulation`)).text();
    ok(!/5 jours/.test(annDraft), 'draft does not change public copy');
    const pub = await api(cookie, { action: 'approve_publish_cancellation' });
    ok(pub.status === 200, 'approve+publish on synthetic DB', String(pub.status));
    data = await (await api(cookie)).json();
    ok(data.cancellation.status === 'approved_published', 'status approved_published');
    // D1 fix: approved terms render publicly x4 without redeploy.
    const annPub = await (await fetch(`${BASE}/annulation`)).text();
    ok(/5 jours/.test(annPub) && /50 %/.test(annPub),
      'D1 approved terms on /annulation FR', annPub.slice(0, 200));
    const annEn = await (await fetch(`${BASE}/en/annulation`)).text();
    ok(/5 days/.test(annEn) && /50%/.test(annEn), 'D1 approved terms on /en/annulation');
    const annAr = await (await fetch(`${BASE}/ar/annulation`)).text();
    ok(/5 أيام/.test(annAr), 'D1 approved terms on /ar/annulation');
    const annEs = await (await fetch(`${BASE}/es/annulation`)).text();
    ok(/5 días/.test(annEs), 'D1 approved terms on /es/annulation');
    const homePub = await (await fetch(`${BASE}/`)).text();
    ok(/5 jours/.test(homePub), 'D1 approved terms in home FAQ FR');
    const llmsPub = await (await fetch(`${BASE}/llms.txt`)).text();
    ok(/management-approved/.test(llmsPub) && /5 days/.test(llmsPub),
      'D1 approved terms in /llms.txt');
    const asst = await (await fetch(`${BASE}/api/assistant?lang=fr`)).json();
    ok(/5 jours/.test(asst.cancellationText || ''),
      'D1 approved terms via /api/assistant', JSON.stringify(asst.cancellationText));
    await api(cookie, { action: 'unpublish_cancellation' });
    data = await (await api(cookie)).json();
    ok(data.cancellation.status === 'pending', 'unpublish returns to pending');
    const annUnpub = await (await fetch(`${BASE}/annulation`)).text();
    ok(!/5 jours/.test(annUnpub) &&
      /confirmées par l’administration/.test(annUnpub),
      'D1 unpublish restores pending wording on /annulation');
    const llmsUnpub = await (await fetch(`${BASE}/llms.txt`)).text();
    ok(/no cancellation deadline or fee is published/.test(llmsUnpub),
      'D1 unpublish restores pending llms.txt');

    // Evidence: save -> approve -> edit resets pending -> reject;
    // approval alone does not change public apartment data.
    const aptBefore = await (await fetch(`${BASE}/appartements/centrico-14`)).text();
    await api(cookie, { action: 'save_evidence', unitSlug: 'centrico-14',
      bedrooms: 1, beds: 2, bedTypes: 'synthetic double + sofa',
      source: 'synthetic acceptance', verifiedDate: '2026-12-16' });
    data = await (await api(cookie)).json();
    let ev = data.evidence.find((e: any) => e.unit_slug === 'centrico-14');
    ok(ev?.approval_status === 'pending', 'evidence saved as pending');
    await api(cookie, { action: 'set_evidence_status',
      unitSlug: 'centrico-14', evidenceStatus: 'approved' });
    data = await (await api(cookie)).json();
    ev = data.evidence.find((e: any) => e.unit_slug === 'centrico-14');
    ok(ev?.approval_status === 'approved', 'evidence approved');
    const aptAfter = await (await fetch(`${BASE}/appartements/centrico-14`)).text();
    ok(!aptAfter.includes('synthetic double'),
      'evidence approval alone does not publish public data');
    await api(cookie, { action: 'save_evidence', unitSlug: 'centrico-14',
      bedrooms: 1, beds: 3, bedTypes: 'synthetic edited',
      source: 'synthetic acceptance', verifiedDate: '2026-12-16' });
    data = await (await api(cookie)).json();
    ev = data.evidence.find((e: any) => e.unit_slug === 'centrico-14');
    ok(ev?.approval_status === 'pending' && ev?.beds === 3,
      'evidence edit resets approval to pending');
    await api(cookie, { action: 'set_evidence_status',
      unitSlug: 'centrico-14', evidenceStatus: 'rejected' });
    data = await (await api(cookie)).json();
    ev = data.evidence.find((e: any) => e.unit_slug === 'centrico-14');
    ok(ev?.approval_status === 'rejected', 'evidence rejected');
    void aptBefore;

    // Non-admin (marketing) role rejected: insert synthetic user+session
    const db = new DatabaseSync(DB);
    const ins = db.prepare(
      "INSERT INTO admin_users(email,password_hash,role,active) VALUES(?,?,?,1)")
      .run('marketing@accept.local', 'x', 'marketing');
    const token = randomBytes(32).toString('hex');
    db.prepare('INSERT INTO admin_sessions(id,admin_id,expires_at) VALUES(?,?,?)')
      .run(createHash('sha256').update(token).digest('hex'),
        Number(ins.lastInsertRowid),
        new Date(Date.now() + 86400_000).toISOString());
    db.close();
    const mCookie = `centrico_admin_session=${token}`;
    ok((await api(mCookie)).status === 401, 'marketing role GET rejected 401');
    ok((await api(mCookie, { action: 'save_evidence', unitSlug: 'centrico-10' })).status === 401,
      'marketing role POST rejected 401');

    ok(!serverLog.includes(SECRET), 'secret absent from server logs');
    data = await (await api(cookie)).json();
    ok(!data.active.ical && !data.active.whatsapp && !data.active.email,
      'no module activated during acceptance');
  } finally {
    try { process.kill(-server.pid!, 'SIGTERM'); } catch {} await sleep(1500); try { process.kill(-server.pid!, 'SIGKILL'); } catch {}
  }

  // Encryption failure blocks secret saving (no key in env)
  server = startServer(false);
  try {
    ok(await waitUp(), 'server up without encryption key');
    const { cookie } = await login(OWNER.email, OWNER.password);
    const r = await api(cookie, { action: 'save_secret',
      secretKey: 'whatsapp_verify_token', secretValue: SECRET });
    const body: any = await r.json().catch(() => ({}));
    ok(r.status === 503 && /chiffrement/i.test(body.error || ''),
      'missing encryption key blocks secret save (503)', `${r.status} ${body.error || ''}`);
    const data: any = await (await api(cookie)).json();
    ok(data.encryptionReady === false, 'encryptionReady=false reported');
    ok(data.secrets?.whatsapp_verify_token?.set === false,
      'blocked secret was not stored');
  } finally {
    try { process.kill(-server.pid!, 'SIGTERM'); } catch {} await sleep(1500); try { process.kill(-server.pid!, 'SIGKILL'); } catch {}
  }

  console.log(`\n${pass}/${pass + fail}`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
