import type { NextConfig } from 'next';

// Cache Components is off: nearly every page depends on the active profile (a cookie), and with it on
// each cookie read must sit behind a Suspense boundary. Revisit once the app is migrated.
const nextConfig: NextConfig = {
  async redirects() {
    // Short links to La materia's activities.
    return ['cambios', 'explorar', 'recordar'].map((a) => ({
      source: `/${a}`,
      destination: `/materia/${a}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
