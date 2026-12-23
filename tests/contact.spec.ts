import { expect, test } from '@playwright/test';

test('the contact sentence can be copied as a message', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/contact');
  const copied = async () => {
    await page.getByRole('button', { name: /^(Copy message|Copied)$/ }).click();
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
    return page.evaluate(() => navigator.clipboard.readText());
  };

  // Blanks are left out.
  expect(await copied()).toBe('Hi Alex,\n\nI’d like to talk about a job.');

  await page.getByLabel('Your name').fill('Sam & Jo');
  await page.getByLabel('Your company').fill('Acme Ltd.');
  await page.getByLabel('Job title').fill('Lead designer');
  expect(await copied()).toBe('Hi Alex,\n\nI’m Sam & Jo from Acme Ltd. I’d like to talk about a job. The role is Lead designer.');

  await page.getByLabel('What you’d like to talk about').selectOption('lab');
  await expect(page.getByLabel('Which Lab project')).toHaveValue('');
  expect(await copied()).toContain('something in the Lab.');
});

test('a long answer stays inside the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/contact');
  await page.getByLabel('Your company').fill('The Extraordinarily Long Company Name Partnership of London');
  await page.getByLabel('What you’d like to talk about').selectOption('lab');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
