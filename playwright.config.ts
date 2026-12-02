import { defineConfig, devices } from '@playwright/test';
import { config as loadEnv } from 'dotenv';

import { PROFILES_ENABLED } from './src/lib/features';
import { isLocalUrl, resolveSupabase } from './src/lib/supabase-target';

// E2E always runs against the local Docker stack, whatever SUPABASE_TARGET says in .env.local,
// and refuses any other URL so a test can never write to the cloud project.
loadEnv({ path: '.env.local', quiet: true });
process.env.SUPABASE_TARGET = 'local';
if (PROFILES_ENABLED) {
  const supabase = resolveSupabase();
  if (!isLocalUrl(supabase.url)) throw new Error(`E2E must use local Supabase, got ${supabase.url}`);
}

const PORT = 3100;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', locale: 'es-ES' },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
    {
      name: 'tablet',
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, hasTouch: true },
    },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  // A production build on its own port, so it never reuses a `npm run dev` that may point at the cloud.
  webServer: {
    command: `npx next build && npx next start --port ${PORT}`,
    url: `http://localhost:${PORT}/perfiles`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { SUPABASE_TARGET: 'local' },
  },
});
