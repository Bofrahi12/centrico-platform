// Staging test-admin gating + SMTP label + evidence gate (2026-12-16).
// Pure checks, no DB/network. Run: npx tsx tests/staging-test-admin-2026-12-16.ts
import { readFileSync } from 'node:fs';
import { stagingTestAdminConfig } from '../lib/auth';
import { evidencePublishable } from '../lib/setup-center';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean) => {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name); }
};

const HASH = '$2b$12$g5fEEFhM7l7JgOynpaRa7OVg1MqCHC9Cva2LjMsGtUPcG8ohKFA7q';
const base = {
  SETUP_DISABLED: '1',
  STAGING_TEST_ADMIN_ENABLED: '1',
  STAGING_TEST_ADMIN_EMAIL: 'acceptance@staging-test.local',
  STAGING_TEST_ADMIN_PASSWORD_HASH: HASH,
};

ok('armed with full staging env', stagingTestAdminConfig(base)?.email === base.STAGING_TEST_ADMIN_EMAIL);
ok('refused without SETUP_DISABLED', stagingTestAdminConfig({ ...base, SETUP_DISABLED: undefined }) === null);
ok('refused without explicit enable flag', stagingTestAdminConfig({ ...base, STAGING_TEST_ADMIN_ENABLED: undefined }) === null);
ok('refused for non-reserved email domain', stagingTestAdminConfig({ ...base, STAGING_TEST_ADMIN_EMAIL: 'a@centrico.ma' }) === null);
ok('refused for plaintext password', stagingTestAdminConfig({ ...base, STAGING_TEST_ADMIN_PASSWORD_HASH: 'plaintext123' }) === null);
ok('refused on production hostname', stagingTestAdminConfig({ ...base, RENDER_EXTERNAL_URL: 'https://centrico.ma' }) === null);
ok('refused on www production hostname', stagingTestAdminConfig({ ...base, SITE_URL: 'https://www.centrico.ma/' }) === null);
ok('refused with Postgres DATABASE_URL', stagingTestAdminConfig({ ...base, DATABASE_URL: 'postgres://x/y' }) === null);
ok('allowed on staging hostname', stagingTestAdminConfig({ ...base, RENDER_EXTERNAL_URL: 'https://centrico-staging.onrender.com' }) !== null);

const page = readFileSync('app/admin/integrations/page.tsx', 'utf8');
ok('SMTP FR label: connection test, auth not verified', page.includes('authentification non vérifiée'));
ok('SMTP AR label present', page.includes('المصادقة غير مُتحقق منها'));
const integrations = readFileSync('lib/integrations.ts', 'utf8');
ok('SMTP API note honest', integrations.includes('authentification NON vérifiée'));

const ev = (approval_status: string) => ({
  unit_slug: 'centrico-10', bedrooms: 2, bed_count: 4, bed_types: 'x',
  source: 'test', verified_on: '2026-12-16', approval_status,
  updated_by: 'test', updated_at: '',
}) as any;
ok('evidence pending not publishable', evidencePublishable(ev('pending')) === false);
ok('evidence rejected not publishable', evidencePublishable(ev('rejected')) === false);
// Approved evidence is admin-only by design: no public surface reads
// apartment_evidence (checked by grep in acceptance report).
const publicFiles = ['app/page.tsx'];
ok('no public evidence wiring (home)', !readFileSync(publicFiles[0], 'utf8').includes('apartment_evidence'));

console.log(`\n${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);
