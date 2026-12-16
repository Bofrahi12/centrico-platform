'use client';

// Vision 3.0 — the Collection: all 17 units as large editorial cards with
// honest client-side filters/sort (2026-12-12).
//
// DATA HONESTY (binding):
// - Only units with a stored price (C1/C2/C4 today) show a figure, labelled
//   indicative. Every other unit reads «selon les dates» — never a number.
// - Price sort ranks ONLY priced units; unpriced units follow in
//   recommended order and the UI says so explicitly (count computed live).
// - Disputed specs (C14/C15 beds, C10 bedrooms — DISPUTED_SPECS) render
//   «à confirmer» and are excluded from the bedroom filter (audit B1).
// - Amenity filters use BUILDING-level facilities from the property record
//   and are labelled as such; there are no per-unit amenities in the data,
//   so none are claimed. «Terrasse (certains appartements)» is not a filter:
//   it cannot be attributed to a specific unit.
// - Ratings render only when sourced (Booking/Airbnb + review count when
//   known); C2 has none and shows none.
// Strings are local (no dict import) so this island does not pull all three
// dictionaries into the client bundle. Props arrive pre-localized from the
// server (HomeView) and are plain serializable data.
import { useMemo, useState, type CSSProperties } from 'react';
import LuxImage from './LuxImage';
import Tilt from './Tilt';
import { trackFirstPartyEvent } from './format';
import { airbnbRatingCheckedAt } from '@/lib/disclosures';

export type CollectionLang = 'fr' | 'ar' | 'en' | 'es';
export type FacilityKey = 'wifi' | 'kitchen' | 'ac';

export interface CollectionUnit {
  slug: string;
  /** Localized display name, e.g. «Centrico 4 — Terrasse». */
  name: string;
  /** «CENTRICO 1 · Idrissia» (localized district). */
  buildingLabel: string;
  /** Street address from the property record, e.g.
   *  «Av Tarik Ibn Ziad N°64, Idrissia · Tanger» (DB verbatim + city). */
  address: string;
  propertySlug: string;
  href: string;
  reserveHref: string;
  cover: string | null;
  coverAlt: string;
  /** One-line documented character (editorial), may be empty. */
  character: string;
  accent: string | null;
  capacity: number;
  bedrooms: number | null;
  bedroomsDisputed: boolean;
  beds: number | null;
  bedsDisputed: boolean;
  sizeM2: number | null;
  priceMad: number | null;
  priceUnverified?: boolean;
  bookingRating: number | null;
  bookingReviews: number | null;
  airbnbRating: number | null;
  airbnbReviews: number | null;
  ratingsCheckedAt: string | null;
  /** Building-level facility keys (property record), not unit amenities. */
  facilities: FacilityKey[];
  /** Editorial recommended rank (lower first). */
  rank: number;
}

function ratingDate(iso: string | null, lang: CollectionLang): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '11/12/2026';
  if (lang === 'en') {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}`;
  }
  return `${m[3]}/${m[2]}/${m[1]}`;
}

const STR = {
  fr: {
    filtersLabel: 'Filtrer la collection',
    building: 'Adresse',
    allBuildings: 'Toutes les adresses',
    guests: 'Voyageurs',
    anyGuests: 'Tous',
    guestsPlus: '{n}+ voyageurs',
    bedrooms: 'Chambres',
    anyBedrooms: 'Toutes',
    bedroomOne: '1 chambre',
    bedroomMany: '{n} chambres',
    amenities: 'Services de l’adresse',
    amenitiesNote: 'Équipements au niveau de l’établissement, confirmés par l’administration selon l’appartement.',
    facility: {
      wifi: 'Wi-Fi haut débit', kitchen: 'Cuisine équipée', ac: 'Climatisation',
    } as Record<FacilityKey, string>,
    sort: 'Trier',
    sortRecommended: 'Recommandés',
    sortGuests: 'Capacité (voyageurs)',
    sortPrice: 'Tarif indicatif croissant',
    priceSortNote: '{priced} appartements avec tarif indicatif d’abord ; les {unpriced} autres sont « selon les dates » (prix sur demande) et ne sont pas classés par prix.',
    count: '{shown} / {total} appartements',
    reset: 'Réinitialiser les filtres',
    emptyTitle: 'Aucun appartement ne correspond à ces critères.',
    emptyText: 'Élargissez vos filtres — ou écrivez-nous, nous vous orienterons vers l’adresse adaptée.',
    upTo: 'Jusqu’à {n} voyageurs',
    bedOne: '1 lit',
    bedMany: '{n} lits',
    bedroomsToConfirm: 'Chambres : à confirmer',
    bedsToConfirm: 'Couchages : à confirmer',
    toConfirmNote: 'Certaines caractéristiques sont en cours de confirmation par l’administration.',
    fromPrice: 'dès {amount} Dirham marocain (MAD) / nuit',
    priceNote: 'tarif indicatif, selon les dates',
    priceToConfirm: 'Tarif à confirmer par notre équipe',
    priceOnDates: 'Selon les dates',
    priceConfirmedAdmin: 'tarif confirmé par l’administration',
    reviews: '{n} avis',
    ratingChecked: 'relevé le {date}',
    discover: 'Découvrir',
    request: 'Demander',
  },
  en: {
    filtersLabel: 'Filter the collection',
    building: 'Address',
    allBuildings: 'All addresses',
    guests: 'Guests',
    anyGuests: 'Any',
    guestsPlus: '{n}+ guests',
    bedrooms: 'Bedrooms',
    anyBedrooms: 'Any',
    bedroomOne: '1 bedroom',
    bedroomMany: '{n} bedrooms',
    amenities: 'Services at the address',
    amenitiesNote: 'Building-level facilities, confirmed by our team for each apartment.',
    facility: {
      wifi: 'High-speed Wi-Fi', kitchen: 'Fitted kitchen', ac: 'Air conditioning',
    } as Record<FacilityKey, string>,
    sort: 'Sort',
    sortRecommended: 'Recommended',
    sortGuests: 'Capacity (guests)',
    sortPrice: 'Indicative rate, low to high',
    priceSortNote: '{priced} apartments with an indicative rate first; the other {unpriced} are priced depending on dates (on request) and are not ranked by price.',
    count: '{shown} / {total} apartments',
    reset: 'Reset filters',
    emptyTitle: 'No apartment matches these criteria.',
    emptyText: 'Widen your filters — or write to us and we will point you to the right address.',
    upTo: 'Sleeps up to {n} guests',
    bedOne: '1 bed',
    bedMany: '{n} beds',
    bedroomsToConfirm: 'Bedrooms: to be confirmed',
    bedsToConfirm: 'Beds: to be confirmed',
    toConfirmNote: 'Some details are being confirmed by our team.',
    fromPrice: 'from {amount} Moroccan Dirham (MAD) / night',
    priceNote: 'indicative rate, depending on dates',
    priceToConfirm: 'Rate to be confirmed by our team',
    priceOnDates: 'Depending on dates',
    priceConfirmedAdmin: 'rate confirmed by our team',
    reviews: '{n} reviews',
    ratingChecked: 'checked {date}',
    discover: 'Discover',
    request: 'Request',
  },
  ar: {
    filtersLabel: 'تصفية المجموعة',
    building: 'العنوان',
    allBuildings: 'كل العناوين',
    guests: 'الضيوف',
    anyGuests: 'الكل',
    guestsPlus: '{n}+ ضيوف',
    bedrooms: 'غرف النوم',
    anyBedrooms: 'الكل',
    bedroomOne: 'غرفة نوم واحدة',
    bedroomMany: '{n} غرف نوم',
    amenities: 'خدمات العنوان',
    amenitiesNote: 'تجهيزات على مستوى المؤسسة، يؤكدها فريق الإدارة حسب كل شقة.',
    facility: {
      wifi: 'واي فاي عالي السرعة', kitchen: 'مطبخ مجهز', ac: 'تكييف الهواء',
    } as Record<FacilityKey, string>,
    sort: 'الترتيب',
    sortRecommended: 'الموصى بها',
    sortGuests: 'السعة (الضيوف)',
    sortPrice: 'السعر الاسترشادي تصاعديًا',
    priceSortNote: '{priced} شقق بسعر استرشادي أولًا؛ والشقق الـ{unpriced} الأخرى أسعارها حسب التواريخ (عند الطلب) ولا تُرتَّب حسب السعر.',
    count: '{shown} / {total} شقة',
    reset: 'إعادة تعيين عوامل التصفية',
    emptyTitle: 'لا توجد شقة تطابق هذه المعايير.',
    emptyText: 'وسّعوا عوامل التصفية — أو راسلونا وسنرشدكم إلى العنوان المناسب.',
    upTo: 'تتسع لما يصل إلى {n} ضيوف',
    bedOne: 'سرير واحد',
    bedMany: '{n} أسرّة',
    bedroomsToConfirm: 'غرف النوم: قيد التأكيد',
    bedsToConfirm: 'الأسرّة: قيد التأكيد',
    toConfirmNote: 'بعض التفاصيل قيد التأكيد من فريق الإدارة.',
    fromPrice: 'ابتداءً من {amount} درهم مغربي / ليلة',
    priceNote: 'سعر استرشادي، حسب التواريخ',
    priceToConfirm: 'السعر تؤكده إدارتنا',
    priceOnDates: 'حسب التواريخ',
    priceConfirmedAdmin: 'يؤكده فريق الإدارة',
    reviews: '{n} تقييمًا',
    ratingChecked: 'تم التحقق في {date}',
    discover: 'اكتشفوا',
    request: 'اطلبوا',
  },
  es: {
    filtersLabel: 'Filtrar la colección',
    building: 'Dirección',
    allBuildings: 'Todas las direcciones',
    guests: 'Huéspedes',
    anyGuests: 'Todos',
    guestsPlus: '{n}+ huéspedes',
    bedrooms: 'Dormitorios',
    anyBedrooms: 'Todos',
    bedroomOne: '1 dormitorio',
    bedroomMany: '{n} dormitorios',
    amenities: 'Servicios de la dirección',
    amenitiesNote: 'Equipamiento a nivel del establecimiento, confirmado por la administración según el apartamento.',
    facility: {
      wifi: 'Wi-Fi de alta velocidad', kitchen: 'Cocina equipada', ac: 'Aire acondicionado',
    } as Record<FacilityKey, string>,
    sort: 'Ordenar',
    sortRecommended: 'Recomendados',
    sortGuests: 'Capacidad (huéspedes)',
    sortPrice: 'Tarifa orientativa creciente',
    priceSortNote: '{priced} apartamentos con tarifa orientativa primero; los otros {unpriced} son «según las fechas» (precio bajo petición) y no se ordenan por precio.',
    count: '{shown} / {total} apartamentos',
    reset: 'Restablecer los filtros',
    emptyTitle: 'Ningún apartamento coincide con estos criterios.',
    emptyText: 'Amplíe sus filtros — o escríbanos y le orientaremos hacia la dirección adecuada.',
    upTo: 'Hasta {n} huéspedes',
    bedOne: '1 cama',
    bedMany: '{n} camas',
    bedroomsToConfirm: 'Dormitorios: por confirmar',
    bedsToConfirm: 'Camas: por confirmar',
    toConfirmNote: 'Algunas características están en curso de confirmación por la administración.',
    fromPrice: 'desde {amount} Dírham marroquí (MAD) / noche',
    priceNote: 'tarifa orientativa, según las fechas',
    priceToConfirm: 'Tarifa a confirmar por nuestro equipo',
    priceOnDates: 'Según las fechas',
    priceConfirmedAdmin: 'tarifa confirmada por la administración',
    reviews: '{n} opiniones',
    ratingChecked: 'consultada el {date}',
    discover: 'Descubrir',
    request: 'Solicitar',
  },
} as const;

const FACILITY_ORDER: FacilityKey[] = ['wifi', 'kitchen', 'ac'];
/** Asymmetric desktop rhythm (12-col spans); mobile collapses to one column. */
const SPANS = [7, 5, 4, 4, 4, 5, 7, 4, 4, 4, 12];

type SortKey = 'recommended' | 'guests' | 'price';

const fill = (tpl: string, vars: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => (vars[k] != null ? String(vars[k]) : `{${k}}`));

export default function Collection({
  units,
  lang,
  buildings,
}: {
  units: CollectionUnit[];
  lang: CollectionLang;
  /** Filter choices in display order: [{ slug, label }] (localized). */
  buildings: { slug: string; label: string }[];
}) {
  const t = STR[lang];
  const [building, setBuilding] = useState<string>('all');
  const [guests, setGuests] = useState<number>(0);
  const [bedrooms, setBedrooms] = useState<number>(0);
  const [amenities, setAmenities] = useState<FacilityKey[]>([]);
  const [sort, setSort] = useState<SortKey>('recommended');

  const availableFacilities = useMemo(
    () => FACILITY_ORDER.filter((k) => units.some((u) => u.facilities.includes(k))),
    [units],
  );

  const shown = useMemo(() => {
    const filtered = units.filter((u) => {
      if (building !== 'all' && u.propertySlug !== building) return false;
      if (guests > 0 && u.capacity < guests) return false;
      // Disputed bedroom counts never satisfy a bedroom filter (B1).
      if (bedrooms > 0 && (u.bedroomsDisputed || u.bedrooms !== bedrooms)) return false;
      if (amenities.some((k) => !u.facilities.includes(k))) return false;
      return true;
    });
    const byRank = (a: CollectionUnit, b: CollectionUnit) => a.rank - b.rank;
    if (sort === 'guests') {
      return [...filtered].sort((a, b) => b.capacity - a.capacity || byRank(a, b));
    }
    if (sort === 'price') {
      // Only priced units are ranked by price; unpriced follow, unranked.
      const priced = filtered.filter((u) => u.priceMad != null)
        .sort((a, b) => (a.priceMad ?? 0) - (b.priceMad ?? 0) || byRank(a, b));
      const unpriced = filtered.filter((u) => u.priceMad == null).sort(byRank);
      return [...priced, ...unpriced];
    }
    return [...filtered].sort(byRank);
  }, [units, building, guests, bedrooms, amenities, sort]);

  const filtersActive =
    building !== 'all' || guests > 0 || bedrooms > 0 || amenities.length > 0 || sort !== 'recommended';
  const trackFilter = (location: string) =>
    trackFirstPartyEvent('collection_filter', { lang, location });
  const reset = () => {
    trackFilter('reset');
    setBuilding('all'); setGuests(0); setBedrooms(0); setAmenities([]); setSort('recommended');
  };
  const toggleAmenity = (k: FacilityKey) => {
    trackFilter(`amenity_${k}`);
    setAmenities((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));
  };

  const score = (n: number, source: 'booking' | 'airbnb') => {
    const s = n.toFixed(source === 'airbnb' ? 2 : 1);
    return lang === 'en' ? s : s.replace('.', ',');
  };
  const amount = (n: number) =>
    new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-GB' : lang === 'es' ? 'es-ES' : 'fr-FR').format(n);

  const chip = (active: boolean, onClick: () => void, label: string) => (
    <button
      type="button"
      className={`v3-chip${active ? ' active' : ''}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </button>
  );

  const signature = `${building}|${guests}|${bedrooms}|${amenities.join(',')}|${sort}`;

  return (
    <div className="v3-collection">
      <div className="v3-filters" role="group" aria-label={t.filtersLabel}>
        <div className="v3-filter-group">
          <span className="v3-filter-label" id="v3-f-building">{t.building}</span>
          <div className="v3-chip-row" role="group" aria-labelledby="v3-f-building">
            {chip(building === 'all', () => { trackFilter('building_all'); setBuilding('all'); }, t.allBuildings)}
            {buildings.map((b) => (
              <span key={b.slug}>{chip(building === b.slug, () => { trackFilter(`building_${b.slug}`); setBuilding(b.slug); }, b.label)}</span>
            ))}
          </div>
        </div>
        <div className="v3-filter-group">
          <span className="v3-filter-label" id="v3-f-guests">{t.guests}</span>
          <div className="v3-chip-row" role="group" aria-labelledby="v3-f-guests">
            {chip(guests === 0, () => { trackFilter('guests_any'); setGuests(0); }, t.anyGuests)}
            {[2, 3, 5].map((n) => (
              <span key={n}>{chip(guests === n, () => { trackFilter(`guests_${n}`); setGuests(n); }, fill(t.guestsPlus, { n }))}</span>
            ))}
          </div>
        </div>
        <div className="v3-filter-group">
          <span className="v3-filter-label" id="v3-f-bedrooms">{t.bedrooms}</span>
          <div className="v3-chip-row" role="group" aria-labelledby="v3-f-bedrooms">
            {chip(bedrooms === 0, () => { trackFilter('bedrooms_any'); setBedrooms(0); }, t.anyBedrooms)}
            {chip(bedrooms === 1, () => { trackFilter('bedrooms_1'); setBedrooms(1); }, t.bedroomOne)}
            {chip(bedrooms === 2, () => { trackFilter('bedrooms_2'); setBedrooms(2); }, fill(t.bedroomMany, { n: 2 }))}
          </div>
        </div>
        {availableFacilities.length > 0 && (
          <div className="v3-filter-group">
            <span className="v3-filter-label" id="v3-f-amenities">{t.amenities}</span>
            <div className="v3-chip-row" role="group" aria-labelledby="v3-f-amenities">
              {availableFacilities.map((k) => (
                <span key={k}>{chip(amenities.includes(k), () => toggleAmenity(k), t.facility[k])}</span>
              ))}
            </div>
            <p className="v3-filter-note">{t.amenitiesNote}</p>
          </div>
        )}
        <div className="v3-filter-group v3-sort-group">
          <label className="v3-filter-label" htmlFor="v3-sort">{t.sort}</label>
          <select
            id="v3-sort"
            className="v3-sort"
            value={sort}
            onChange={(e) => { trackFirstPartyEvent('collection_sort', { lang, location: e.target.value }); setSort(e.target.value as SortKey); }}
          >
            <option value="recommended">{t.sortRecommended}</option>
            <option value="guests">{t.sortGuests}</option>
            <option value="price">{t.sortPrice}</option>
          </select>
        </div>
      </div>

      <div className="v3-collection-meta">
        <p className="v3-count" aria-live="polite">
          {fill(t.count, { shown: shown.length, total: units.length })}
        </p>
        {filtersActive && (
          <button type="button" className="v3-reset" onClick={reset}>{t.reset}</button>
        )}
      </div>
      {sort === 'price' && (
        <p className="v3-price-note">
          {fill(t.priceSortNote, { priced: shown.filter((u) => u.priceMad != null).length, unpriced: shown.filter((u) => u.priceMad == null).length })}
        </p>
      )}

      {shown.length === 0 ? (
        <div className="v3-empty">
          <p className="v3-empty-title">{t.emptyTitle}</p>
          <p>{t.emptyText}</p>
          <button type="button" className="btn ghost small-btn" onClick={reset}>{t.reset}</button>
        </div>
      ) : (
        <div className="v3-grid" key={signature}>
          {shown.map((u, i) => {
            const span = SPANS[i % SPANS.length];
            const style = {
              '--v3-span': span,
              '--v3-i': i,
              ...(u.accent ? { '--unit-accent': u.accent } : {}),
            } as CSSProperties;
            const hasRating = u.bookingRating != null || u.airbnbRating != null;
            return (
              <article key={u.slug} className={`v3-card v3-span-${span} mx-io`} style={style}>
                <Tilt className="r26-card-tilt">
                <a className="v3-card-media" href={u.href} aria-label={`${t.discover} — ${u.name}`}>
                  {u.cover && (
                    <LuxImage
                      src={u.cover}
                      alt={u.coverAlt}
                      sizes={span >= 12 ? '(max-width:700px) 100vw, 1240px' : span >= 7 ? '(max-width:700px) 100vw, 760px' : '(max-width:700px) 100vw, 560px'}
                    />
                  )}
                  <span className="v3-card-shade" aria-hidden="true" />
                  {/* Building label + rating pill live in the card body,
                      NOT overlaid here: the arch mask (170px top radius +
                      overflow:hidden) clipped both at the top corners. */}
                  <span className="v3-card-cta" aria-hidden="true">
                    {t.discover} <span className="v3-arrow">→</span>
                  </span>
                </a>
                </Tilt>
                <div className="v3-card-body">
                  {/* Static overrides: .v3-card-building is styled as an
                      absolute ivory overlay (arch-clipped, see above). */}
                  <span
                    className="v3-card-building"
                    style={{ position: 'static', color: 'var(--bronze-dark)', textShadow: 'none' }}
                  >
                    {u.buildingLabel}
                  </span>
                  <h3><a href={u.href}>{u.name}</a></h3>
                  {u.address && (
                    <p
                      className="v3-card-address"
                      dir="auto"
                      style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginTop: -4 }}
                    >
                      {u.address}
                    </p>
                  )}
                  {u.character && <p className="v3-card-character">{u.character}</p>}
                  <ul className="v3-specs">
                    <li>{fill(t.upTo, { n: u.capacity })}</li>
                    {u.bedroomsDisputed ? (
                      <li className="v3-to-confirm">{t.bedroomsToConfirm}</li>
                    ) : u.bedrooms != null ? (
                      <li>{u.bedrooms === 1 ? t.bedroomOne : fill(t.bedroomMany, { n: u.bedrooms })}</li>
                    ) : null}
                    {u.bedsDisputed ? (
                      <li className="v3-to-confirm">{t.bedsToConfirm}</li>
                    ) : u.beds != null ? (
                      <li>{u.beds === 1 ? t.bedOne : fill(t.bedMany, { n: u.beds })}</li>
                    ) : null}
                    {u.sizeM2 != null && <li dir="ltr">{u.sizeM2} m²</li>}
                  </ul>
                  {(u.bedroomsDisputed || u.bedsDisputed) && (
                    <p className="v3-card-note">{t.toConfirmNote}</p>
                  )}
                  {hasRating && (
                    /* Static override: .v3-rating-pill is styled absolute
                       (arch-clipped over the media, see above). */
                    <span
                      className="v3-rating-pill"
                      style={{
                        position: 'static', justifySelf: 'start',
                        border: '1px solid var(--line)', boxShadow: 'none',
                      }}
                    >
                      {u.bookingRating != null && (
                        <span>
                          <b dir="ltr">{score(u.bookingRating, 'booking')}/10</b> Booking.com
                          {u.bookingReviews != null ? <> · {fill(t.reviews, { n: u.bookingReviews })}</> : <> · {fill(t.ratingChecked, { date: ratingDate(u.ratingsCheckedAt, lang) })}</>}
                        </span>
                      )}
                      {u.airbnbRating != null && (
                        <span>
                          <b dir="ltr">{score(u.airbnbRating, 'airbnb')}★</b> Airbnb
                          {u.airbnbReviews != null ? <> · {fill(t.reviews, { n: u.airbnbReviews })}</> : <> · {fill(t.ratingChecked, { date: ratingDate(airbnbRatingCheckedAt(u.slug, u.ratingsCheckedAt) ?? null, lang) })}</>}
                        </span>
                      )}
                    </span>
                  )}
                  <div className="v3-card-foot">
                    <p className="v3-price">
                      <span className="v3-price-amount">
                        {u.priceMad != null ? fill(t.fromPrice, { amount: amount(u.priceMad) }) : t.priceOnDates}
                      </span>
                      <span className="v3-price-note">
                        {u.priceMad != null ? (u.priceUnverified ? t.priceToConfirm : t.priceNote) : t.priceConfirmedAdmin}
                      </span>
                    </p>
                    <a className="btn small-btn v3-request" href={u.reserveHref}>{t.request}</a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
