// Single source of truth for Centrico's public contact numbers
// (P1-tech 2026-12-15). Every surface — wa.me links, header/footer/
// contact display, tel: links, JSON-LD telephone, meta descriptions,
// guest notification templates, seed settings — derives from the two
// digit strings below. Change a number HERE only; the legacy DB
// settings whatsapp_number / phone_display / phone_fixed are seeded
// from these values and are no longer editable in admin, so display
// and link can never diverge again. Pure module: safe for client
// components (no DB access).
export const WHATSAPP_DIGITS = '212660021117';
export const FIXED_DIGITS = '212539434740';

/** '+212 6 60 02 11 17' style grouping for a Moroccan international
 *  number (212 + 9 digits). Non-Moroccan input is returned as +digits. */
export function formatMaDisplay(digits: string): string {
  const d = String(digits || '').replace(/\D/g, '');
  if (d.startsWith('212') && d.length === 12) {
    const n = d.slice(3); // 9 digits: 6 60 02 11 17
    return `+212 ${n[0]} ${n.slice(1, 3)} ${n.slice(3, 5)} ${n.slice(5, 7)} ${n.slice(7, 9)}`;
  }
  return d ? `+${d}` : '';
}

export const WHATSAPP_E164 = `+${WHATSAPP_DIGITS}`;
export const WHATSAPP_DISPLAY = formatMaDisplay(WHATSAPP_DIGITS);
export const WHATSAPP_TEL = `tel:${WHATSAPP_E164}`;
export const FIXED_E164 = `+${FIXED_DIGITS}`;
/** Landline is displayed in national format: 05 39 43 47 40. */
export const FIXED_DISPLAY = (() => {
  const n = '0' + FIXED_DIGITS.slice(3); // 0539434740
  return `${n.slice(0, 2)} ${n.slice(2, 4)} ${n.slice(4, 6)} ${n.slice(6, 8)} ${n.slice(8, 10)}`;
})();
export const FIXED_TEL = `tel:${FIXED_E164}`;

/** Normalize any phone to international digits for wa.me: strips
 *  formatting, 00 prefix, and Moroccan trunk 0 (0660… -> 212660…).
 *  Returns '' when the result cannot be a real number (8–15 digits),
 *  so callers never queue a message to a guessed/house number. */
export function normalizePhoneDigits(raw: string | null | undefined): string {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 10) d = '212' + d.slice(1);
  return d.length >= 8 && d.length <= 15 ? d : '';
}
