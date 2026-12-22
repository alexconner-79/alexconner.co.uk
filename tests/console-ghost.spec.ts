import { expect, test } from '@playwright/test';

test('the ghost says hello in the console, once', async ({ page }) => {
  const logs: string[] = [];
  page.on('console', (message) => logs.push(message.text()));
  await page.goto('/');
  await page.getByRole('link', { name: 'Work', exact: true }).first().click();
  await page.waitForURL('**/work');
  expect(logs.filter((line) => line.includes('You looked under the sheet'))).toHaveLength(1);
});
