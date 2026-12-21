import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = ['/', '/work/freemarket', '/lab/xtal', '/about', '/contact'];

for (const path of pages) {
  for (const width of [390, 768, 1440]) {
    test(`${path} meets WCAG 2.2 AA at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    });
  }

  test(`${path} never scrolls sideways`, async ({ page }) => {
    for (const width of [320, 767, 768, 1023, 1024, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}`).toBeLessThanOrEqual(0);
    }
  });
}

test('the phone menu works from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'Contact' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: 'Contact' })).toBeHidden();
  await expect(menu).toBeFocused();
});

test('recordings stay still with reduced motion on, until asked', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/work/freemarket');
  const play = page.getByRole('button', { name: /^Play video: Making payments/ });
  await play.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await expect(play).toBeVisible();
});

test('a paused recording stays paused', async ({ page }) => {
  await page.goto('/work/freemarket');
  await page.locator('video').first().scrollIntoViewIfNeeded();
  const pause = page.getByRole('button', { name: /^Pause video: Making payments/ });
  const play = page.getByRole('button', { name: /^Play video: Making payments/ });
  await pause.click();
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(200);
  await play.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await expect(play).toBeVisible();
});

test('the ghost stands in for missing media', async ({ page }) => {
  await page.route(/hero\.png|_next\/image/, (route) => route.abort());
  await page.goto('/about');
  await expect(page.getByRole('img', { name: 'A grid of my travel and street photos' })).toHaveJSProperty('tagName', 'DIV');
});

for (const [from, to] of [['/freemarket', '/work/freemarket'], ['/xtal', '/lab/xtal'], ['/Contact', '/contact']]) {
  test(`old address ${from} goes to ${to}`, async ({ page }) => {
    await page.goto(from);
    expect(new URL(page.url()).pathname).toBe(to);
  });
}
