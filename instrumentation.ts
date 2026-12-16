// Runs once when the server boots: populate an empty database (fresh or
// ephemeral staging FS) with the catalog seed. Idempotent; never creates
// an admin user, except the env-seeded staging owner when
// SETUP_DISABLED=1 (public /admin/setup is then hard-closed).
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { ensureSeeded } = await import('./lib/seed');
    try {
      await ensureSeeded();
    } catch (e) {
      console.error('ensureSeeded failed:', e);
    }
    // Staging (SETUP_DISABLED=1): seed owner from env, public setup closed.
    try {
      const { ensureEnvOwner, ensureStagingTestAdmin } = await import('./lib/auth');
      await ensureEnvOwner();
      await ensureStagingTestAdmin();
    } catch (e) {
      console.error('ensureEnvOwner failed:', e);
    }
  }
}
