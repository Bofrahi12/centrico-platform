// Runs once when the server boots: populate an empty database (fresh or
// ephemeral staging FS) with the catalog seed. Idempotent; never creates
// an admin user (first-run /admin/setup handles that).
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { ensureSeeded } = await import('./lib/seed');
    try {
      await ensureSeeded();
    } catch (e) {
      console.error('ensureSeeded failed:', e);
    }
  }
}
