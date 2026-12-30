import { expect, test } from '@playwright/test';
import themes from '../content/lab/claudio-themes.json' with { type: 'json' };

const page_ = '/lab/super-claudio-brothers';
type Game = Window & { claudio: { start: () => void; pause: () => void; fixed: string[][] } };

test.beforeEach(async ({ page }) => {
  // Tests never touch the real leaderboard.
  await page.route(/supabase\.co/, (route) => route.abort());
});

for (const { id, name } of themes) {
  test(`${name} loads, and its level can be finished as written`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`/claudio/game.html?theme=${id}`);
    await page.waitForFunction(() => 'claudio' in window);
    await expect(page).toHaveTitle(`${name}: Super Claudio Brothers`);
    expect(await page.evaluate(() => (window as unknown as Game).claudio.fixed)).toEqual([[], []]);
    await page.keyboard.press('Enter');
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(700);
    await page.keyboard.up('ArrowRight');
    expect(errors).toEqual([]);
  });
}

test('picking a theme changes the game and the code, and the back button still leaves', async ({ page }) => {
  await page.goto('/lab');
  await page.locator(`main a[href="${page_}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(`${page_}$`));
  await page.getByRole('button', { name: 'Low Orbit' }).click();
  await expect(page.getByRole('button', { name: 'Low Orbit' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('iframe')).toHaveAttribute('src', /low-orbit/);
  await expect(page.locator('pre').first()).toContainText("name: 'Low Orbit'");
  await page.goBack();
  await expect(page).toHaveURL(/\/lab$/);
});

test('the keyboard can get into the game and out again', async ({ page }) => {
  await page.goto(page_);
  const canvas = page.frameLocator('iframe').locator('canvas');
  await canvas.focus();
  await expect(canvas).toBeFocused();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  await expect(canvas).not.toBeFocused();
});

test('phones get buttons', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.route(/supabase\.co/, (route) => route.abort());
  await page.goto(page_);
  const game = page.frames().find((frame) => frame.url().includes('game.html')) ?? (await page.locator('iframe').elementHandle().then((el) => el!.contentFrame()))!;
  await game.waitForFunction(() => 'claudio' in window);
  await game.evaluate(() => (window as unknown as Game).claudio.start());
  await expect(page.frameLocator('iframe').getByRole('button', { name: 'Jump' })).toBeVisible();
  await context.close();
});

test('the game shows when it has keyboard focus, and tells screen readers what is happening', async ({ page }) => {
  await page.goto('/claudio/game.html');
  await page.keyboard.press('Tab');
  await expect(page.locator('canvas')).toBeFocused();
  expect(await page.locator('canvas').evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
  const status = page.getByRole('status');
  await expect(status).toContainText('Press Enter to play');
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Playing');
  await page.keyboard.press('p');
  await expect(status).toContainText('Paused');
  await page.keyboard.press('q');
  await expect(status).toContainText('Press Enter to play');
});

for (const { id, name } of themes) {
  test(`${name} has enough contrast`, async ({ page }) => {
    await page.goto(`/claudio/game.html?theme=${id}`);
    // The game's own functions, so this checks the colours it really draws.
    const low = await page.evaluate(`[above, under].flatMap((p) => [
      ...['text', 'note'].filter((k) => contrast(p[k], p.sky) < 4.5),
      ...['block', 'coin', 'foe', 'claudio'].filter((k) => contrast(p[k], p.sky) < 3),
      ...(contrast(p.text, p.ground) < 4.5 ? ['ground'] : []),
    ])`);
    expect(low).toEqual([]);
  });
}

test('the outline shows for the Tab key, around the outside, and never after a click', async ({ page }) => {
  await page.goto(page_);
  const frame = page.locator('iframe');
  await page.frameLocator('iframe').getByRole('status').waitFor({ state: 'attached' });
  const radius = () => frame.evaluate((el) => getComputedStyle(el).borderRadius);
  const rounded = await radius();
  await page.getByRole('button', { name: 'Thin Ice' }).click();
  await page.frameLocator('iframe').locator('canvas').click({ position: { x: 20, y: 200 } });
  await expect(frame).not.toHaveAttribute('data-focus');
  expect(await frame.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(frame).toHaveAttribute('data-focus', '');
  expect(await frame.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
  expect(await radius()).toBe(rounded);
});
