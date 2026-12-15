import { WHATSAPP_DIGITS, normalizePhoneDigits } from './contact';

// WhatsApp deep links only. A WhatsApp message is NOT a confirmed reservation;
// the administration reviews and registers it in the central calendar.
// No automatic sending is claimed (no WhatsApp Business API credentials).
// The number is the canonical lib/contact.ts value — the legacy DB
// setting whatsapp_number is ignored so link and display never diverge.
export function normalizeWhatsapp(raw: string): string {
  return normalizePhoneDigits(raw) || WHATSAPP_DIGITS;
}
export async function whatsappNumber(): Promise<string> {
  return WHATSAPP_DIGITS;
}

export function whatsappLinkFor(number: string, message: string): string {
  return `https://wa.me/${normalizeWhatsapp(number)}?text=${encodeURIComponent(message)}`;
}

export async function whatsappLink(message: string): Promise<string> {
  return whatsappLinkFor(await whatsappNumber(), message);
}

export function bookingWhatsappMessage(opts: {
  propertyName?: string; unitName?: string; checkIn?: string; checkOut?: string;
  guests?: number; totalMad?: number | null; reference?: string;
}): string {
  const lines = ['Bonjour CENTRICO HOSPITALITY, je souhaite réserver :'];
  if (opts.propertyName) lines.push(`• Établissement : ${opts.propertyName}`);
  if (opts.unitName) lines.push(`• Appartement : ${opts.unitName}`);
  if (opts.checkIn) lines.push(`• Arrivée : ${opts.checkIn}`);
  if (opts.checkOut) lines.push(`• Départ : ${opts.checkOut}`);
  if (opts.guests) lines.push(`• Voyageurs : ${opts.guests}`);
  if (opts.totalMad != null) lines.push(`• Estimation : ${opts.totalMad} Dirham marocain (MAD) (paiement à l'arrivée)`);
  if (opts.reference) lines.push(`• Référence : ${opts.reference}`);
  lines.push('Merci de me confirmer la disponibilité.');
  return lines.join('\n');
}
