import { isLocalUrl, resolveSupabase } from '@/lib/supabase-target';

const env = {
  SUPABASE_LOCAL_URL: 'http://127.0.0.1:54321',
  SUPABASE_LOCAL_SECRET_KEY: 'local-key',
  SUPABASE_CLOUD_URL: 'https://abc.supabase.co',
  SUPABASE_CLOUD_SECRET_KEY: 'cloud-key',
};

describe('resolveSupabase', () => {
  it('defaults to local', () => {
    expect(resolveSupabase(env)).toEqual({ target: 'local', url: env.SUPABASE_LOCAL_URL, key: 'local-key' });
  });

  it('switches to the cloud with one variable', () => {
    expect(resolveSupabase({ ...env, SUPABASE_TARGET: 'cloud' })).toEqual({
      target: 'cloud',
      url: env.SUPABASE_CLOUD_URL,
      key: 'cloud-key',
    });
  });

  it('rejects an unknown target', () => {
    expect(() => resolveSupabase({ ...env, SUPABASE_TARGET: 'prod' })).toThrow(/local" or "cloud/);
  });

  it('says how to fix missing local values', () => {
    expect(() => resolveSupabase({ SUPABASE_TARGET: 'local' })).toThrow(/npm run db:start/);
  });
});

describe('isLocalUrl', () => {
  it.each([
    ['http://127.0.0.1:54321', true],
    ['http://localhost:54321', true],
    ['https://abc.supabase.co', false],
    ['not a url', false],
  ])('%s → %s', (url, local) => expect(isLocalUrl(url)).toBe(local));
});
