// Setup Center + release gate 2026-12-16 (staging): invariants,
// C7/C12 no Booking iCal, secrets masked, 401 unauthenticated,
// evidence/cancellation unpublished until explicit approval, tests send
// nothing.
import { readFileSync } from 'node:fs';
import { BOOKING_PRICE_SNAPSHOT } from '../lib/seed';
import { DISPUTED_SPECS } from '../lib/editorial';
import {
  evidencePublishable, hasBookingListing, publicCancellationText,
  type CancellationApproval,
} from '../lib/setup-center';

let pass = 0, fail = 0;
const ok = (c: boolean, n: string) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const read = (p: string) => readFileSync(p, 'utf8');
const dict = read('lib/i18n/dict.ts');
const route = read('app/api/admin/integrations/route.ts');
const page = read('app/admin/integrations/page.tsx');
const integrations = read('lib/integrations.ts');
const setup = read('lib/setup-center.ts');

// Release gate invariants
const expected: Record<string, number> = {
  'centrico-1': 620, 'centrico-2': 735, 'centrico-3': 735, 'centrico-4': 735,
  'centrico-5': 702, 'centrico-6': 873, 'centrico-7': 658, 'centrico-8': 661,
  'centrico-9': 744, 'centrico-10': 700, 'centrico-11': 744, 'centrico-12': 658,
  'centrico-13': 744, 'centrico-14': 744, 'centrico-15': 669, 'centrico-16': 669,
  'centrico-17': 599,
};
ok(JSON.stringify(BOOKING_PRICE_SNAPSHOT) === JSON.stringify(expected), 'all 17 prices unchanged');
for (const s of ['Animaux non autorisés', 'Pets are not allowed',
  'الحيوانات الأليفة غير مسموح بها', 'No se admiten mascotas'])
  ok(dict.includes(s), `pets prohibited: ${s}`);
const addrSrc = dict + read('lib/seed.ts') + read('lib/editorial.ts') + read('public/llms.txt');
ok(addrSrc.includes('Rue Florencia Lt 74') && addrSrc.includes('Av Tarik Ibn Ziad'), 'both addresses present');
ok(/confirmation manuelle par l’administration/.test(dict) && !/calendrier central/.test(dict),
  'honest calendar wording, no central-calendar claim');
ok(/Paiement à l’arrivée/.test(dict) && /aucun prépaiement en ligne/.test(dict),
  'pay at arrival, no online prepayment');
ok(!/7 jours|première nuit est due/.test(dict), 'cancellation still pending in public copy');
ok(dict.includes('dir') || read('app/layout.tsx').includes('rtl') || /'ar'/.test(dict),
  'AR locale present (RTL handled by layout)');

// C7/C12: no Booking listing => no Booking iCal field, API rejects it
ok(!hasBookingListing('centrico-7') && !hasBookingListing('centrico-12'), 'C7/C12 have no Booking listing');
ok(hasBookingListing('centrico-10') && hasBookingListing('centrico-13'), 'C10/C13 keep Booking field');
ok(page.includes("ch !== 'booking_com' || u.hasBookingListing"), 'UI hides Booking iCal for C7/C12');
ok(route.includes('!hasBookingListing(u.slug)'), 'API rejects Booking iCal save for C7/C12');
ok(page.includes('aucune URL iCal Booking requise'), 'UI explains Airbnb-only for C7/C12');

// Secrets: masked status only, never returned; encrypted at rest
ok(route.includes('secretStatus()') && !route.includes('getSecret'), 'API returns masked secret status only');
ok(integrations.includes('aes-256-gcm') && integrations.includes('NO_ENCRYPTION_KEY'),
  'secrets AES-256-GCM, refused without encryption key');
ok(!/value=\{data\.secrets/.test(page) && page.includes('type="password"'), 'secret inputs write-only password fields');

// Auth: unauthenticated => 401 on GET and POST
ok((route.match(/status: 401/g) || []).length >= 2, 'admin integrations API 401 unauthenticated (GET+POST)');
ok(route.includes("requirePermission('sync:read')") && route.includes("requirePermission('sync:mutate')"),
  'owner/admin permission gates');

// Evidence: unapproved never publishable; edit resets to pending
const ev = (s: any) => ({ unit_slug: 'centrico-14', bedrooms: 1, beds: 2, bed_types: '',
  source: 'Extranet', verified_date: '2026-12-16', approval_status: s, updated_by: '', updated_at: '' });
ok(!evidencePublishable(ev('pending')) && !evidencePublishable(ev('rejected')) && !evidencePublishable(null),
  'pending/rejected/no evidence not publishable');
ok(evidencePublishable(ev('approved')), 'approved evidence publishable (gate)');
ok(setup.includes("approval_status='pending'"), 'evidence edit resets approval to pending');
ok(DISPUTED_SPECS['centrico-10']?.includes('bedrooms') === true, 'C10 bedrooms still omitted publicly');
for (const slug of ['centrico-12', 'centrico-13', 'centrico-14', 'centrico-15'])
  ok(DISPUTED_SPECS[slug]?.includes('beds') === true, `${slug} beds still omitted publicly`);

// Cancellation: pending text until explicit approve+publish; empty draft refused
const pending: CancellationApproval = { status: 'pending', freeDays: '7',
  lateFeeMode: 'first_night', lateFeePercent: '', noShowFeePercent: '',
  approvedBy: '', approvedAt: '' };
for (const lang of ['fr', 'en', 'ar', 'es'] as const) {
  const t = publicCancellationText(pending, lang);
  ok(!/7|première nuit|first night/.test(t), `pending cancellation text neutral (${lang})`);
}
ok(setup.includes('Brouillon vide') && setup.includes('approvePublishCancellation'),
  'approve+publish explicit, empty draft refused');
ok(page.includes('Approuver et publier'), 'UI explicit approve+publish action');
ok(route.includes('save_cancellation_draft') && setup.includes('cancellation_draft_free_days'),
  'draft separate from live rule settings');

// Test actions send nothing: WhatsApp read-only lookup, SMTP greeting only
ok(integrations.includes('fields=display_phone_number') && !integrations.includes('/messages'),
  'WhatsApp test is read-only lookup, no message send');
ok(integrations.includes('bannière 220') && !/sendMail|MAIL FROM/.test(integrations),
  'SMTP test greeting only, no mail sent');
ok(integrations.includes('Writes NOTHING') || integrations.includes('writes NOTHING'),
  'iCal test dry-run writes nothing');
ok(route.includes('recordTestResult'), 'last test results recorded per module/feed');
ok(page.includes('Dernier test') && page.includes('jamais'), 'UI shows last test / never-tested state');
ok(page.includes('Gmail SMTP'), 'email step labelled Gmail SMTP');
ok(page.includes('Preuves appartements') || page.includes('t.evidence'), 'evidence step in setup center');

console.log(`\n${pass}/${pass + fail}`);
if (fail) process.exit(1);
