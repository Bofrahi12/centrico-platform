/** C6 no exact comparable Booking rate; C7/C12 no approved Booking price. */
export const PRICE_UNVERIFIED_SLUGS = new Set<string>(['centrico-6','centrico-7','centrico-12']);
export const isPriceUnverified = (slug: string) => PRICE_UNVERIFIED_SLUGS.has(slug);
