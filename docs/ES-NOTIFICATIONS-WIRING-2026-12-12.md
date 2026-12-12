# Guest notification language — wiring note (2026-12-12)

Owner of this note: frontend/ES/SEO lane. Backend lane owns
`lib/booking.ts`, `lib/notify.ts`, `lib/db.ts` — **nothing below was
applied there**, to avoid parallel-edit conflicts. The template layer
is implemented and tested; the backend steps are small and exact.

## Schema check (done 2026-12-12)

- `reservations` has **no language column**.
- `analytics_events.lang` exists (funnel only).
- `crm_profiles.language` exists as free text (admin CRM) — usable as
  a fallback, but per-booking language is the correct source: a guest
  can book in Spanish and later browse in French.
- The booking API already receives `lang` (fr/ar/en/es) and uses it
  for error copy + analytics, then strips it before
  `createBookingRequest`.

## Implemented in the ES lane

- `lib/i18n/notifications.ts` — `guestNotification(lang, event, vars)`
  returning `{ subject, body }` in FR/AR/EN/ES for:
  `acknowledgment`, `confirmation`, `rejection`, `expired`,
  `pre_arrival`, `post_stay`. Dates formatted in the guest language;
  facts mirror the current French messages (pending confirmation,
  pay on arrival, check-in 14:00–23:00, check-out 08:00–12:00,
  WhatsApp +212 6 60 02 11 17). Admin alerts must stay French and
  must not use this function.
- API language enums accept `es` (bookings, availability, events,
  admin CRM clients) and guest-facing API errors are localized.
- `app/api/bookings/route.ts` success message is now localized.

## Backend steps to wire (additive, no behavior change for FR)

1. **Migration (additive):** in `lib/db.ts` schema init, next to the
   other `ALTER TABLE … ADD COLUMN` guards:
   `ALTER TABLE reservations ADD COLUMN lang TEXT NOT NULL DEFAULT 'fr'`
   (guard with the existing column-exists pattern). Legacy rows read
   as `fr`, matching today's messages.
2. **Persist:** in `app/api/bookings/route.ts`, stop stripping `lang`
   from the payload passed to `createBookingRequest`; add
   `lang?: Lang` to its input type and write it in the INSERT.
   Optionally also upsert `crm_profiles.language` from it.
3. **Acknowledgment:** in `lib/booking.ts`, the guest email after
   insert (`Votre demande … est en attente`) →
   `guestNotification(lang, 'acknowledgment', { name, reference, unit, checkIn, checkOut })`.
4. **Confirmation / rejection:** the status-change guest emails in
   `lib/booking.ts` → `'confirmation'` / `'rejection'` with the
   stored `reservations.lang`.
5. **Pre-arrival / post-stay / expired:** the sweep in
   `lib/notify.ts` → `'pre_arrival'` (arrival tomorrow),
   `'post_stay'` (departure passed), `'expired'` (pending TTL),
   each with the stored language. Queue copy (`notifications`
   table subject/body) then carries the guest language end to end.
6. **Remove the ES stay-date shim:** add `es` to
   `stayDateMessage()` in `lib/booking.ts` (copy in
   `lib/i18n/es-api.ts`) and delete that file + its two route imports.

## Management question (unchanged from audit)

`availableLanguage: es` and the Spanish WhatsApp CTAs promise a
Spanish answer. Confirm the team can reply in Spanish, or ES stays
marketing-only and those two signals should be softened.
