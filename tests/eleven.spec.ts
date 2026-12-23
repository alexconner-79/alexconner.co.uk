import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const cover = (page: Page) => page.getByRole('dialog', { name: '11', exact: true });
const turnUp = async (page: Page) => {
  await page.getByRole('button', { name: '11', exact: true }).click();
  await expect(cover(page)).toBeVisible();
};
const turnDown = async (page: Page) => {
  await page.getByRole('button', { name: 'Turn it down' }).click();
  await expect(cover(page)).toHaveCount(0, { timeout: 20_000 });
};
const startAt = (page: Page, mode: number) => page.addInitScript((n) => { if (!sessionStorage.getItem('set')) localStorage.setItem('lab-11', String(n)); sessionStorage.setItem('set', '1'); }, mode);

test.describe.configure({ timeout: 90_000 });

test('11 plays a different one each time, and remembers where it got to', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 900, height: 600 });
  await page.goto('/lab');
  for (const mode of ['falls-apart', 'trip']) {
    await turnUp(page);
    await expect(cover(page)).toHaveAttribute('data-mode', mode);
    await page.waitForTimeout(3500);
    await turnDown(page);
  }
  await page.reload();
  for (const mode of ['gig', 'falls-apart']) {
    await turnUp(page);
    await expect(cover(page)).toHaveAttribute('data-mode', mode);
    await turnDown(page);
  }
  expect(errors).toEqual([]);
});

test('nothing for 11 is downloaded until someone reaches for the dial', async ({ page }) => {
  const scripts: string[] = [];
  page.on('response', async (response) => {
    if (response.request().resourceType() === 'script') scripts.push(await response.text().catch(() => ''));
  });
  await page.goto('/lab');
  await page.waitForLoadState('networkidle');
  const got = (word: string) => scripts.some((text) => text.includes(word));
  expect(got('Turn it down')).toBe(false);
  await page.getByRole('button', { name: 'Turn the dial' }).hover();
  await expect.poll(() => got('Turn it down')).toBe(true);
  // Only the one that's next.
  expect(got('gl_FragColor')).toBe(false);
});

test('the page is out of reach during 11, and comes back as it was', async ({ page }) => {
  await startAt(page, 2);
  await page.setViewportSize({ width: 900, height: 600 });
  await page.goto('/lab');
  await page.getByRole('button', { name: 'Sound', exact: true }).click();
  await turnUp(page);
  await expect(page.getByRole('button', { name: 'Turn it down' })).toBeFocused();
  await expect(page.locator('body > header')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(cover(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator('[inert]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Turn the dial' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('the page never shows below the stage, as it would behind the toolbar on an iPhone', async ({ page }) => {
  await startAt(page, 0);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/lab');
  // Stands in for the toolbar.
  await page.addStyleTag({ content: '[data-eleven] { bottom: 100px !important; }' });
  await turnUp(page);
  await page.waitForTimeout(1000);
  const cut = () => page.locator('main').evaluate((el) => {
    let part = el as HTMLElement;
    while (part.parentElement !== document.body) part = part.parentElement!;
    return [part.style.clipPath, document.body.style.background];
  });
  expect((await cut())[0]).toMatch(/^inset\(.*[1-9]\d*px\)$/);
  expect((await cut())[1]).toBe('rgb(255, 255, 255)');
  await turnDown(page);
  expect(await cut()).toEqual(['', '']);
});

test('turning the dial straight to another lab goes there', async ({ page }) => {
  await startAt(page, 1);
  await page.setViewportSize({ width: 900, height: 600 });
  await page.goto('/lab');
  await turnUp(page);
  await page.waitForTimeout(1500);
  await cover(page).getByRole('button', { name: 'Sound', exact: true }).click();
  await expect(cover(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'New beat' })).toBeVisible();
});

test('it asks first when motion is reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab');
  await page.getByRole('button', { name: '11', exact: true }).click();
  const ask = page.getByRole('dialog', { name: 'This one moves a lot' });
  await expect(ask).toBeVisible();
  await page.getByRole('button', { name: 'Leave it' }).click();
  await expect(ask).toBeHidden();
  await expect(cover(page)).toHaveCount(0);
  await page.getByRole('button', { name: '11', exact: true }).click();
  await page.getByRole('button', { name: 'Turn it up' }).click();
  await expect(cover(page)).toBeVisible();
});

test('leaving the page during 11 cleans up', async ({ page }) => {
  await page.goto('/work');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Lab' }).click();
  await turnUp(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/work$/);
  await expect(cover(page)).toHaveCount(0);
  await expect(page.locator('[inert]')).toHaveCount(0);
});

for (const [index, mode] of ['falls-apart', 'trip', 'gig'].entries()) {
  test(`the buttons are top left, clear of the dial: ${mode}`, async ({ page }) => {
    await startAt(page, index);
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/lab');
      await page.evaluate((n) => localStorage.setItem('lab-11', String(n)), index);
      await page.reload();
      await turnUp(page);
      await expect(cover(page)).toHaveAttribute('data-mode', mode);
      if (mode === 'trip') await expect(page.getByRole('button', { name: 'Next world' })).toBeVisible({ timeout: 30_000 });
      await page.waitForTimeout(1500);
      const edge = width < 768 ? 16 : 24;
      expect(await page.getByRole('button', { name: 'Turn it down' }).boundingBox()).toMatchObject({ x: edge, y: edge });
      // Phones and the first mode have no dial.
      const knob = cover(page).locator('[data-dial]');
      const dial = (await knob.isVisible()) ? await knob.boundingBox() : null;
      for (const button of dial ? await cover(page).getByRole('button', { name: 'Turn it down' }).locator('xpath=../*').all() : []) {
        const box = (await button.boundingBox())!;
        expect(box.x + box.width <= dial!.x || box.y >= dial!.y + dial!.height).toBe(true);
      }
    }
  });
}

for (const width of [390, 768, 1440]) {
  test(`the gig's controls meet WCAG 2.2 AA at ${width}`, async ({ page }) => {
    await startAt(page, 2);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/lab');
    await turnUp(page);
    const pedal = cover(page).getByRole('button', { name: 'Resolver' });
    await expect(pedal).toBeVisible({ timeout: 60_000 });
    await page.keyboard.press('2');
    await expect(pedal).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(1500);
    const { violations } = await new AxeBuilder({ page }).include('[data-eleven]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
}
