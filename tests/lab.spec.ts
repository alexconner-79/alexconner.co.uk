import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const show = async (page: Page, name: 'Type' | 'Code' | 'Sound') => {
  await page.getByRole('button', { name, exact: true }).click();
  await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
};
const line = (page: Page) => page.getByRole('slider', { name: 'Page and code' });

// Type is covered with the other pages in site.spec.ts.
for (const name of ['Code', 'Sound'] as const) {
  for (const width of [390, 768, 1440]) {
    test(`the ${name} view meets WCAG 2.2 AA at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/lab');
      await show(page, name);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    });
  }

  test(`the ${name} view never scrolls sideways`, async ({ page }) => {
    for (const width of [320, 767, 768, 1023, 1024, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/lab');
      await show(page, name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}`).toBeLessThanOrEqual(0);
    }
  });
}

test('the dial works by keyboard and by dragging', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab');
  const dial = page.getByRole('button', { name: 'Turn the dial' });
  const on = (name: string) => expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await dial.focus();
  await page.keyboard.press('ArrowRight');
  await on('Code');
  await page.keyboard.press('ArrowRight');
  await on('Sound');
  const box = (await dial.boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 10, box.y + 50, { steps: 5 });
  await page.mouse.up();
  await on('Type');
  await expect(page.locator('main h1')).toHaveCount(1);
});

test('the code covers the header, and lets go of it afterwards', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab');
  const covered = () => page.evaluate(() => getComputedStyle(document.querySelector('body > header')!, '::before').backgroundImage.includes('gradient'));
  await show(page, 'Code');
  await expect(line(page)).toHaveAttribute('aria-valuenow', '50');
  expect(await covered()).toBe(true);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect.poll(covered).toBe(false);
});

test('the numbers in the code change the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab');
  await show(page, 'Code');
  await line(page).focus();
  await page.keyboard.press('Home');
  const radius = page.getByRole('spinbutton', { name: 'Corner radius' }).first();
  await radius.focus();
  await page.keyboard.press('ArrowUp');
  await expect(radius).toHaveText('21');
  await page.getByRole('button', { name: 'Haunted: false' }).first().click();
  await expect(page.getByRole('button', { name: 'Haunted: true' })).toHaveCount(3);
});

test('the line moves out of the way of keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab');
  await show(page, 'Code');
  await expect(line(page)).toHaveAttribute('aria-valuenow', '50');
  await page.getByRole('button', { name: 'Turn the dial' }).focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.locator('a[href="/lab/resolver"]')).toBeFocused();
  expect(Number(await line(page).getAttribute('aria-valuenow'))).toBeGreaterThan(90);
});

test('a beat can be added, made louder and removed', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab');
  await show(page, 'Sound');
  const step = page.getByRole('group', { name: 'Resolver beat' }).getByRole('button', { name: /^Step 2\b/ });
  await expect(step).toHaveAttribute('aria-pressed', 'false');
  await step.click();
  await expect(step).toHaveAccessibleName('Step 2');
  await expect(step).toHaveAttribute('aria-pressed', 'true');
  await step.click();
  await expect(step).toHaveAccessibleName('Step 2, loud');
  await step.click();
  await expect(step).toHaveAttribute('aria-pressed', 'false');
  await page.waitForTimeout(450);
  await step.focus();
  await page.keyboard.press('Enter');
  await expect(step).toHaveAttribute('aria-pressed', 'true');
});

test('the beat plays, and stops when you leave', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/lab');
  await show(page, 'Sound');
  await page.getByRole('button', { name: 'New beat' }).click();
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await page.waitForTimeout(1200);
  await show(page, 'Type');
  await page.waitForTimeout(300);
  await show(page, 'Sound');
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the sound plays on an iPhone in silent mode', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } }));
  await page.goto('/lab');
  await page.getByRole('button', { name: 'Sound', exact: true }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  expect(await page.evaluate(() => (navigator as unknown as { audioSession: { type: string } }).audioSession.type)).toBe('playback');
});

test('nothing plays by itself with reduced motion on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab');
  const name = page.locator('main h2').first();
  const before = await name.innerHTML();
  await page.waitForTimeout(1500);
  expect(await name.innerHTML()).toBe(before);
});

test('nothing in the code view needs dragging', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab');
  await show(page, 'Code');
  await expect(line(page)).toHaveAttribute('aria-valuenow', '50');
  await line(page).click();
  await expect(line(page)).toHaveAttribute('aria-valuenow', '0');
  const radius = page.getByRole('spinbutton', { name: 'Corner radius' }).first();
  await radius.click();
  await expect(radius).toHaveText('60');
  await line(page).click();
  await expect(line(page)).toHaveAttribute('aria-valuenow', '100');
});

test('keyboard focus shows on the dark side', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab');
  await show(page, 'Code');
  const ring = () => page.evaluate(() => getComputedStyle(document.activeElement!).boxShadow);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Turn the dial' })).toBeFocused();
  expect(await ring()).toContain('rgb(255, 255, 255)');
  await line(page).focus();
  expect(await ring()).toContain('rgb(255, 255, 255)');
});

test('names that play by themselves on a phone finish within five seconds', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lab');
  const row = page.locator('main li', { hasText: 'Super Claudio Brothers' });
  const hero = row.locator('h2 svg');
  await page.waitForTimeout(6000);
  await expect(hero).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, 0));
  await row.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect(hero).toHaveCount(1);
  const start = Date.now();
  await expect(hero).toHaveCount(0, { timeout: 7000 });
  expect(Date.now() - start).toBeLessThan(5000);
});
