import type { NextConfig } from 'next';

// Cache Components is off: nearly every page depends on the active profile (a cookie), and with it on
// each cookie read must sit behind a Suspense boundary. Revisit once the app is migrated.
// One id per build, inlined into server and client alike: /version.json reports the deployed
// one, and UpdateRoot compares it with the one it is running. Netlify sets DEPLOY_ID.
const BUILD_ID = process.env.DEPLOY_ID ?? process.env.COMMIT_REF ?? String(Date.now());

const nextConfig: NextConfig = {
  env: { APP_BUILD_ID: BUILD_ID },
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
