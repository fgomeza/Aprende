import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PROFILES_ENABLED } from '../src/lib/features';
import { testDb, uniqueName } from './db';

test.skip(!PROFILES_ENABLED, 'Profiles are off until Supabase is set up (docs/supabase.md)');

const created: string[] = [];

test.afterAll(async () => {
  if (created.length) await testDb().from('profiles').delete().in('name', created);
});

test('a new child creates a profile and lands on the home screen', async ({ page }) => {
  const name = uniqueName();
  created.push(name);

  await page.goto('/');
  await expect(page).toHaveURL(/\/perfiles$/);

  // The list may already have profiles from other runs; the ➕ tile is always there.
  const add = page.getByRole('button', { name: 'Nuevo perfil' });
  if (await add.isVisible()) await add.click();

  await page.getByLabel('Tu nombre').fill(name);
  await page.getByRole('button', { name: '¡Listo!' }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: '¿Qué quieres aprender?' })).toBeVisible();
  await expect(page.getByText(name)).toBeVisible();

  await page.reload();
  await expect(page.getByText(name)).toBeVisible();

  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);
});

test('an empty name is rejected with a kind message', async ({ page }) => {
  await page.goto('/perfiles');
  const add = page.getByRole('button', { name: 'Nuevo perfil' });
  if (await add.isVisible()) await add.click();
  await page.getByRole('button', { name: '¡Listo!' }).click();
  await expect(page.getByRole('alert')).toHaveText('Escribe tu nombre.');
});
