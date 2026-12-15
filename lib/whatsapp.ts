import { getSetting } from './db';

// WhatsApp deep links only. A WhatsApp message is NOT a confirmed reservation;
// the administration reviews and registers it in the central calendar.
// No automatic sending is claimed (no WhatsApp Business API credentials).
export function normalizeWhatsapp(raw: string): string {
  let d = (raw || '').replace(/[^\d]/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '212' + d.slice(1);
  return d.length >= 9 ? d : '212660021117';
}
export async function whatsappNumber(): Promise<string> {
  return normalizeWhatsapp((await getSetting('whatsapp_number', '+212660021117')) || '+212660021117');
}

export function whatsappLinkFor(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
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
