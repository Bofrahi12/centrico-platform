// Reservation + confirmation views (/reservation… + /ar/… + /en/…).
import type { Metadata } from 'next';
import Chrome, { WhatsAppIcon } from '@/components/Chrome';
import ReservationForm, { type ResaUnit } from '@/components/ReservationForm';
import TrackLink from '@/components/TrackLink';
import { getPhotosByUnit, listUnits } from '@/components/server-data';
import {
  CHECKIN, CHECKOUT, PHONE_FIXED_DISPLAY, PHONE_FIXED_TEL, displayName,
} from '@/components/format';
import { getUnitBySlug } from '@/lib/booking';
import { getPropertyBySlug } from '@/components/server-data';
import { lux, orderUnitPhotos } from '@/lib/editorial';
import { whatsappLink } from '@/lib/whatsapp';
import {
  bookingWhatsappMessageLang, dict, formatDateLang, formatMadLang, guestsLabelLang,
  localePath, localizeUnitName, nightsLabelLang, pageMetadata, tpl, type Lang,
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

  return (
    <Chrome whatsappHref={wa} variant="solid" lang={lang} currentPath="/reservation">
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
            units={units}
            lang={lang}
            initial={{
              unit: sp.unit || '',
              checkIn: sp.checkIn || '',
              checkOut: sp.checkOut || '',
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
  const ref = sp.ref && /^CTR-[A-F0-9]{6}$/i.test(sp.ref) ? sp.ref.toUpperCase() : null;
  const unit = sp.unit ? await getUnitBySlug(sp.unit) : undefined;
  const property = unit?.property_slug ? await getPropertyBySlug(unit.property_slug) : undefined;
  const unitName = unit ? localizeUnitName(lang, displayName(unit.name)) : undefined;
  const guests = Number.parseInt(sp.guests || '', 10);
  const nights = Number.parseInt(sp.nights || '', 10);
  const total = Number.parseInt(sp.total || '', 10);

  const wa = await whatsappLink(
    bookingWhatsappMessageLang(lang, {
      propertyName: unit?.property_name,
      unitName,
      checkIn: sp.checkIn,
      checkOut: sp.checkOut,
      guests: Number.isFinite(guests) ? guests : undefined,
      totalMad: Number.isFinite(total) ? total : undefined,
      reference: ref || undefined,
    }),
  );

  return (
    <Chrome whatsappHref={wa} variant="solid" lang={lang} currentPath="/reservation/confirmation">
      <section className="plain-head">
        <div className="wrap" style={{ textAlign: 'center', display: 'grid', justifyItems: 'center' }}>
          <p className="eyebrow center">{t.confirmation.eyebrow}</p>
          <h1>{t.confirmation.titleA} <em>{t.confirmation.titleB}</em></h1>
          <p className="lead" style={{ textAlign: 'center' }}>
            {t.confirmation.leadA} <strong>{t.confirmation.leadStrong}</strong>{t.confirmation.leadB}
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 44 }}>
        <div className="wrap">
          <div className="confirm-card">
            {ref ? (
              <>
                <span className="badge ok">{t.confirmation.badge}</span>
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

            {(unitName || sp.checkIn || sp.checkOut) && (
              <p>
                {unitName && <><strong>{unitName}</strong>{unit?.property_name ? ` — ${unit.property_name}` : ''}<br /></>}
                {sp.checkIn && sp.checkOut && (
                  <>
                    {tpl(t.confirmation.fromTo, {
                      from: formatDateLang(lang, sp.checkIn),
                      to: formatDateLang(lang, sp.checkOut),
                    })}
                    {Number.isFinite(nights) ? ` · ${nightsLabelLang(lang, nights)}` : ''}
                    {Number.isFinite(guests) ? ` · ${guestsLabelLang(lang, guests)}` : ''}<br />
                  </>
                )}
                {Number.isFinite(total) && (
                  <>{tpl(t.confirmation.totalEstimated, { total: formatMadLang(lang, total) })}</>
                )}
              </p>
            )}

            <div className="steps">
              {t.confirmation.steps.map((step) => (
                <div className="step" key={step.title}>
                  <b>{step.title}</b>
                  <p>{tpl(step.text, { checkin: CHECKIN, checkout: CHECKOUT })}</p>
                </div>
              ))}
            </div>

            <div className="arrival-box">
              <h3>{lux(lang, 'arrivalTitle')}</h3>
              <ul className="check-list">
                <li>{tpl(t.common.checkInOut, { checkin: CHECKIN, checkout: CHECKOUT })}</li>
                <li>{t.common.noPrepayment}</li>
                {property && (
                  <li>{lux(lang, 'addressLabel')} : {property.name} — {property.address}, {property.city}</li>
                )}
                <li>{t.common.petsOnRequest} · {t.common.noParking}</li>
              </ul>
            </div>

            <p className="small">
              {ref ? tpl(t.confirmation.speedUpRef, { ref }) : t.confirmation.speedUp}
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
              <TrackLink href={wa} event="whatsapp_click" eventParams={{ location: 'confirmation', reference: ref }} className="btn wa">
                <WhatsAppIcon size={18} /> {t.confirmation.confirmWhatsapp}
              </TrackLink>
              <TrackLink href={PHONE_FIXED_TEL} event="phone_click" eventParams={{ location: 'confirmation' }} className="btn ghost">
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
