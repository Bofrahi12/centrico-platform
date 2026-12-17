// Reservation + confirmation views (/reservation… + /ar/… + /en/…).
import type { Metadata } from 'next';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import ReservationForm, { type ResaUnit } from '@/components/ReservationForm';
import TrackLink from '@/components/TrackLink';
import PageView from '@/components/PageView';
import { getPhotosByUnit, listUnits } from '@/components/server-data';
import {
  CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL, displayName,
} from '@/components/format';
import { getPublicReservationByReference, parseBookingReference, todayCasablanca } from '@/lib/booking';
import { cancellationApproval, overridePendingCancellation } from '@/lib/setup-center';
import { getPropertyBySlug } from '@/components/server-data';
import { lux, orderUnitPhotos } from '@/lib/editorial';
import { whatsappLink } from '@/lib/whatsapp';
import {
  bookingWhatsappMessageLang, confirmationStatusKey, dict, formatDateLang,
  formatMadLang, guestsLabelLang, localePath, localizeUnitName,
  nightsLabelLang, pageMetadata, tpl, type Lang,
} from '@/lib/i18n';

export interface ReservationSearchParams {
  unit?: string; checkIn?: string; checkOut?: string; guests?: string;
}

export function reservationMetadata(lang: Lang): Metadata {
  const t = dict(lang);
  return pageMetadata({
    lang,
    path: '/reservation',
    title: t.reservation.metaTitle,
    absoluteTitle: true,
    description: t.reservation.metaDescription,
    index: false,
  });
}

export async function ReservationView({ lang, sp }: { lang: Lang; sp: ReservationSearchParams }) {
  const t = dict(lang);

  const photos = await getPhotosByUnit();
  const units: ResaUnit[] = (await listUnits()).map((u) => ({
    slug: u.slug,
    name: displayName(u.name),
    propertyName: u.property_name || '',
    capacity: u.capacity,
    basePriceMad: u.base_price_mad,
    photo: orderUnitPhotos(u.slug, photos.get(u.id) ?? [])[0]?.url ?? null,
  }));
  const guests = Number.parseInt(sp.guests || '2', 10);
  const wa = await whatsappLink(bookingWhatsappMessageLang(lang, {}));
  // SSR default dates (today+7/+9 Casablanca) — panel/form never render
  // empty date fields (audit 2026-12-12).
  const addDays = (isoDate: string, days: number) => {
    const d = new Date(`${isoDate}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  };
  const today = todayCasablanca();

  return (
    <Chrome common={t.common} whatsappHref={wa} variant="solid" lang={lang} currentPath="/reservation">
      <PageView event="reservation_view" lang={lang} />
      <section className="plain-head">
        <div className="wrap">
          <p className="eyebrow">{t.reservation.eyebrow}</p>
          <h1>{t.reservation.titleA} <em>{t.reservation.titleB}</em></h1>
          <p className="lead">{t.reservation.lead}</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 44 }}>
        <div className="wrap">
          <ReservationForm
            strings={{ reservation: t.reservation, common: t.common }}
            units={units}
            lang={lang}
            initial={{
              unit: sp.unit || '',
              checkIn: sp.checkIn || addDays(today, 7),
              checkOut: sp.checkOut || addDays(today, 9),
              guests: Number.isFinite(guests) ? guests : 2,
            }}
          />
        </div>
      </section>
    </Chrome>
  );
}

export interface ConfirmationSearchParams {
  ref?: string; unit?: string; checkIn?: string; checkOut?: string;
  guests?: string; nights?: string; total?: string;
}

export function confirmationMetadata(lang: Lang): Metadata {
  const t = dict(lang);
  return {
    title: t.confirmation.metaTitle,
    description: t.confirmation.metaDescription,
    robots: { index: false, follow: false },
  };
}

export async function ConfirmationView({ lang, sp }: { lang: Lang; sp: ConfirmationSearchParams }) {
  const t = dict(lang);
  const cancApproval = await cancellationApproval().catch(() => null);
  const cancText = cancApproval
    ? overridePendingCancellation(t.common.freeCancellation, cancApproval, lang)
    : t.common.freeCancellation;

  // P1 (audit 2026-12-12): never trust URL params. Unit/dates/guests/
  // nights/total render ONLY from the DB record found by reference;
  // an unknown/fabricated reference shows the honest no-reference state.
  const refParam = parseBookingReference(sp.ref);
  const record = refParam ? await getPublicReservationByReference(refParam) : null;
  const ref = record?.reference ?? null;
  const unitName = record ? localizeUnitName(lang, displayName(record.unitName)) : undefined;
  const property = record ? await getPropertyBySlug(record.propertySlug) : undefined;
  const guests = record?.guests;
  const nights = record?.nights;
  const total = record?.totalMad ?? undefined;
  // P0 (2026-12-14): render the record's REAL status. A confirmed guest
  // must not read "awaiting confirmation", a rejected/expired/cancelled
  // guest must not read copy implying a live request. No record (unknown
  // reference) keeps the honest no-reference pending copy below.
  const statusKey = record ? confirmationStatusKey(record.status) : null;
  const statusCopy = statusKey ? t.confirmation.statuses[statusKey] : null;
  const badgeClass = statusKey === 'approved' || statusKey === 'checkedIn' ||
      statusKey === 'checkedOut' || statusKey === 'completed' ? 'badge ok'
    : statusKey === 'rejected' || statusKey === 'cancelled' ||
      statusKey === 'expired' || statusKey === 'noShow' ? 'badge no'
    : 'badge';
  // Verification steps only make sense while a decision is outstanding;
  // arrival details only while a stay is upcoming / in progress.
  const showSteps = !statusKey || statusKey === 'pending' || statusKey === 'awaitingPayment';
  const showArrival = !statusKey || statusKey === 'pending' ||
    statusKey === 'awaitingPayment' || statusKey === 'approved' || statusKey === 'checkedIn';
  // Hard checkout gate: an AWAITING_PAYMENT guest gets the real open
  // intent's checkout link + amount + deadline from the DB record
  // (never URL params). No open intent -> no fake button; the status
  // note + WhatsApp CTA remain the honest path.
  const checkout = record?.status === 'AWAITING_PAYMENT'
    ? record.paymentCheckout : null;
  const checkoutCopy = {
    fr: { pay: 'Finaliser le paiement', due: 'Montant à payer en ligne',
      deadline: 'avant le', mock: 'Page de test (mock) — aucun paiement réel.' },
    en: { pay: 'Complete payment', due: 'Amount due online',
      deadline: 'before', mock: 'Test page (mock) — no real payment.' },
    ar: { pay: 'إتمام الدفع', due: 'المبلغ المستحق عبر الإنترنت',
      deadline: 'قبل', mock: 'صفحة اختبار — دون دفع حقيقي.' },
    es: { pay: 'Completar el pago', due: 'Importe a pagar en línea',
      deadline: 'antes del', mock: 'Página de prueba (mock): sin pago real.' },
  }[lang];
  const checkoutDeadline = checkout?.expiresAt || record?.holdExpiresAt || null;

  const wa = await whatsappLink(
    bookingWhatsappMessageLang(lang, {
      propertyName: record?.propertyName,
      unitName,
      checkIn: record?.checkIn,
      checkOut: record?.checkOut,
      guests,
      totalMad: total,
      reference: ref || undefined,
    }),
  );

  return (
    <Chrome common={t.common} whatsappHref={wa} variant="solid" lang={lang} currentPath="/reservation/confirmation">
      <PageView event="confirmation_view" lang={lang} />
      <section className="plain-head">
        <div className="wrap" style={{ textAlign: 'center', display: 'grid', justifyItems: 'center' }}>
          <p className="eyebrow center">{statusCopy ? statusCopy.badge : t.confirmation.eyebrow}</p>
          {statusCopy ? (
            <>
              <h1>{statusCopy.title}</h1>
              <p className="lead" style={{ textAlign: 'center' }}>{statusCopy.lead}</p>
            </>
          ) : (
            <>
              <h1>{t.confirmation.titleA} <em>{t.confirmation.titleB}</em></h1>
              <p className="lead" style={{ textAlign: 'center' }}>
                {t.confirmation.leadA} <strong>{t.confirmation.leadStrong}</strong>{t.confirmation.leadB}
              </p>
            </>
          )}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 44 }}>
        <div className="wrap">
          <div className="confirm-card">
            {ref ? (
              <>
                <span className={badgeClass}>{statusCopy ? statusCopy.badge : t.confirmation.badge}</span>
                <div>
                  <p className="small" style={{ letterSpacing: '.24em', textTransform: 'uppercase', fontWeight: 700 }}>
                    {t.confirmation.yourReference}
                  </p>
                  <p className="ref" dir="ltr">{ref}</p>
                </div>
              </>
            ) : (
              <p className="lead">{t.confirmation.noRef}</p>
            )}

            {record && (
              <p>
                <strong>{unitName}</strong>{record.propertyName ? ` — ${record.propertyName}` : ''}<br />
                {tpl(t.confirmation.fromTo, {
                  from: formatDateLang(lang, record.checkIn),
                  to: formatDateLang(lang, record.checkOut),
                })}
                {nights != null ? ` · ${nightsLabelLang(lang, nights)}` : ''}
                {guests != null ? ` · ${guestsLabelLang(lang, guests)}` : ''}<br />
                {total != null && (
                  <>{tpl(t.confirmation.totalEstimated, { total: formatMadLang(lang, total) })}</>
                )}
              </p>
            )}

            {statusCopy && <p className="small">{statusCopy.note}</p>}

            {checkout && (
              <div className="arrival-box">
                <p>
                  <strong>{checkoutCopy.due} : {formatMadLang(lang, checkout.amountMad)}</strong>
                  {checkoutDeadline && (
                    <><br />{checkoutCopy.deadline}{' '}
                      <span dir="ltr">{checkoutDeadline.replace('T', ' ').slice(0, 16)} UTC</span></>
                  )}
                  {checkout.isMock && <><br />{checkoutCopy.mock}</>}
                </p>
                <p>
                  <a className="btn" href={checkout.checkoutUrl}>
                    {checkoutCopy.pay} — {formatMadLang(lang, checkout.amountMad)}
                  </a>
                </p>
              </div>
            )}

            {showSteps && (
            <div className="steps">
              {t.confirmation.steps.map((step) => (
                <div className="step" key={step.title}>
                  <b>{step.title}</b>
                  <p>{tpl(step.text, { checkin: CHECKIN, checkout: CHECKOUT })}</p>
                </div>
              ))}
            </div>
            )}

            {showArrival && (
            <div className="arrival-box">
              <h3>{lux(lang, 'arrivalTitle')}</h3>
              <ul className="check-list">
                <li>{tpl(t.common.checkInOut, { checkin: CHECKIN, checkout: CHECKOUT })}</li>
                {statusKey !== 'awaitingPayment' && <li>{t.common.noPrepayment}</li>}
                {property && (
                  <li>{lux(lang, 'addressLabel')} : {property.name} — {property.address}, {property.city}</li>
                )}
                <li>{t.common.petsOnRequest} · {t.common.noParking}</li>
                <li>{cancText}</li>
              </ul>
            </div>
            )}

            {(!statusKey || statusKey === 'pending' || statusKey === 'awaitingPayment') && (
              <p className="small">
                {ref ? tpl(t.confirmation.speedUpRef, { ref }) : t.confirmation.speedUp}
              </p>
            )}
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
              {/* Phase 24 Lane C (Phase 23 B-12): the booking reference is
                  a bearer lookup key for this page — it must NEVER go to
                  GA4/dataLayer. It stays in the WhatsApp message itself
                  (guest-initiated) and on screen only. */}
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'confirmation', lang }} className="btn wa">
                <WhatsAppIcon size={18} /> {statusCopy ? statusCopy.cta : t.confirmation.confirmWhatsapp}
              </TrackLink>
              <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'confirmation', lang }} className="btn ghost">
                <span dir="ltr">{PHONE_FIXED_DISPLAY}</span>
              </TrackLink>
              <a className="btn ghost" href={localePath(lang, '/')}>{t.confirmation.backHome}</a>
            </div>
          </div>
        </div>
      </section>
    </Chrome>
  );
}
