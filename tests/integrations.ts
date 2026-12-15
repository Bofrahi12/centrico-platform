// Integration Center unit checks (no network, no real credentials).
process.env.INTEGRATIONS_ENCRYPTION_KEY = 'test-only-key-0123456789abcdef';
import assert from 'node:assert';
import { getDb } from '../lib/db';
import {
  encryptionReady, getSecret, moduleActive, secretStatus, setSecret,
  testWhatsApp, testSmtp, verifyWhatsAppWebhook,
} from '../lib/integrations';

let pass = 0;
const ok = (name: string, cond: boolean) => { assert(cond, name); pass++; console.log('ok', name); };

async function main() {
  const db = getDb();
  ok('encryption ready with env key', encryptionReady());
  await setSecret('whatsapp_verify_token', 'verify-test-value', db);
  ok('secret roundtrip', (await getSecret('whatsapp_verify_token', db)) === 'verify-test-value');
  const st = await secretStatus(db);
  ok('secret status masked (no value)', st.whatsapp_verify_token.set && !JSON.stringify(st).includes('verify-test-value'));
  const raw = await db.prepare("SELECT ciphertext FROM integration_secrets WHERE key='whatsapp_verify_token'").get() as any;
  ok('ciphertext at rest', raw && !raw.ciphertext.includes('verify-test-value'));
  ok('webhook verify ok', (await verifyWhatsAppWebhook('subscribe', 'verify-test-value', 'CH', db)) === 'CH');
  ok('webhook verify rejects wrong', (await verifyWhatsAppWebhook('subscribe', 'wrong', 'CH', db)) === null);
  ok('modules inactive by default', !(await moduleActive('ical', db)) && !(await moduleActive('whatsapp', db)));
  const wa = await testWhatsApp(db, (async () => { throw new Error('must not fetch unconfigured'); }) as any);
  ok('whatsapp NOT CONFIGURED honest', !wa.ok && wa.configured === false);
  const em: any = await testSmtp(db);
  ok('email NOT CONFIGURED honest', !em.ok && em.configured === false);
  console.log(`integrations ${pass}/${pass} PASS`);
}
main().catch((e) => { console.error(e); process.exit(1); });
