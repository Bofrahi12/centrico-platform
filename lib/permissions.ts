// Roles v2 (Ultimate backend, 2026-12-12).
//
// Stored role values stay backward-compatible with existing accounts:
//   owner     = OWNER     (Super Admin — everything, incl. users + flags)
//   admin     = MANAGER   (Property Manager — operations, pricing, sync,
//                          payments; NOT user management, NOT feature flags)
//   staff     = RECEPTION (front desk — reservations/calendar/overview/
//                          notifications READ; no iCal secrets, no CRM
//                          internal notes, no revenue, no mutations)
//   marketing = MARKETING (leads/campaigns/analytics READ + campaign
//                          management; NO reservation mutation, NO pricing,
//                          NO guest PII lists, NO revenue figures)
//
// This matrix is the single source of truth and is enforced server-side
// in every admin API route via requirePermission() (lib/auth.ts).
// The admin UI may hide what a role cannot use, but hiding is never the
// control — the API refuses regardless of what the UI shows.

export type Role = 'owner' | 'admin' | 'staff' | 'marketing';

export const ALL_ROLES: Role[] = ['owner', 'admin', 'staff', 'marketing'];

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'OWNER (Super Admin)',
  admin: 'MANAGER (Property Manager)',
  staff: 'RECEPTION (Réception)',
  marketing: 'MARKETING',
};

export type Permission =
  | 'overview:read'
  | 'reservations:read'
  | 'reservations:mutate'        // approve/reject/cancel/check-in/out, manual entry, alternative offer
  | 'reservations:delete'        // OWNER ONLY: hard-delete test/cancelled/expired bookings
  | 'reservations:internal_notes' // read internal_notes + audit_note style fields
  | 'calendar:read'
  | 'units:read'
  | 'units:mutate'
  | 'units:secrets'              // iCal import URLs, export tokens, audit notes
  | 'pricing:read'
  | 'pricing:mutate'
  | 'clients:read'               // CRM incl. internal notes + paid amounts
  | 'clients:mutate'
  | 'revenue:read'
  | 'payments:read'
  | 'payments:mutate'            // record payment/refund, create intents, issue receipts
  | 'promos:read'
  | 'promos:mutate'              // promo codes change prices => manager+
  | 'addons:read'
  | 'addons:mutate'
  | 'sync:read'                  // sync status incl. URLs/tokens surface
  | 'sync:mutate'
  | 'notifications:read'
  | 'notifications:mark_read'
  | 'notifications:manual_sent'  // claim a WhatsApp message was sent by hand
  | 'settings:read'              // incl. SMTP host/user (never the password: env-only)
  | 'settings:mutate'
  | 'flags:read'
  | 'flags:mutate'               // instant booking / online payment switches
  | 'marketing:read'             // leads, campaigns, conversion (no PII, no revenue)
  | 'campaigns:mutate'
  | 'export:reservations'
  | 'users:manage';

const OWNER: Permission[] = [
  'overview:read', 'reservations:read', 'reservations:mutate', 'reservations:delete',
  'reservations:internal_notes', 'calendar:read', 'units:read',
  'units:mutate', 'units:secrets', 'pricing:read', 'pricing:mutate',
  'clients:read', 'clients:mutate', 'revenue:read', 'payments:read',
  'payments:mutate', 'promos:read', 'promos:mutate', 'addons:read',
  'addons:mutate', 'sync:read', 'sync:mutate', 'notifications:read',
  'notifications:mark_read', 'notifications:manual_sent', 'settings:read',
  'settings:mutate', 'flags:read', 'flags:mutate', 'marketing:read',
  'campaigns:mutate', 'export:reservations', 'users:manage',
];

const MANAGER: Permission[] = OWNER.filter(
  (p) => p !== 'users:manage' && p !== 'flags:mutate' && p !== 'reservations:delete');

const RECEPTION: Permission[] = [
  'overview:read', 'reservations:read', 'calendar:read', 'units:read',
  'pricing:read', 'addons:read', 'notifications:read',
  'notifications:mark_read', 'flags:read',
];

const MARKETING: Permission[] = [
  'marketing:read', 'campaigns:mutate', 'promos:read', 'flags:read',
];

export const PERMISSION_MATRIX: Record<Role, readonly Permission[]> = {
  owner: OWNER,
  admin: MANAGER,
  staff: RECEPTION,
  marketing: MARKETING,
};

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ALL_ROLES as string[]).includes(value);
}

export function hasPermission(role: string, permission: Permission): boolean {
  return isRole(role) && PERMISSION_MATRIX[role].includes(permission);
}

/** Roles allowed a permission — for requireAdmin-style call sites/tests. */
export function rolesWith(permission: Permission): Role[] {
  return ALL_ROLES.filter((r) => hasPermission(r, permission));
}
