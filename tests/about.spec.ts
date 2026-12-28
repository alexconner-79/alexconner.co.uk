import { expect, test, type Page } from '@playwright/test';

const slider = (page: Page) => page.getByRole('slider', { name: 'How long have you got?' });
const sentence = (page: Page) => page.locator('main p:has([data-word])');
const photos = (page: Page) => page.getByRole('img', { name: /^Some of my photos/ }).locator('span');

test('the slider goes from one line to everything, and back', async ({ page }) => {
  await page.goto('/about');
  await expect(sentence(page)).toHaveText('I design products, and I\u00a0build them in code.');
  await expect(slider(page)).toHaveAttribute('aria-valuetext', '10 seconds');
  await expect(page.getByRole('heading', { name: 'Research and framing' })).toBeHidden();
  await expect(photos(page)).toHaveCount(10);

  await slider(page).press('End');
  await expect(slider(page)).toHaveAttribute('aria-valuetext', 'All day');
  await expect(sentence(page)).toContainText('across fintech, enterprise SaaS and e-commerce.');
  await expect(page.getByRole('heading', { name: 'Research and framing' })).toBeVisible();
  await expect(photos(page)).toHaveCount(50);

  await slider(page).press('Home');
  await expect(sentence(page)).toHaveText('I design products, and I\u00a0build them in code.');
});

test('the slider can be dragged, and its handle keeps up', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about');
  const box = (await slider(page).boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 95, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, y, { steps: 12 });
  await page.mouse.up();
  await expect(slider(page)).toHaveAttribute('aria-valuetext', 'A minute');
  const handle = page.getByText('A minute', { exact: true });
  await expect.poll(async () => { const at = (await handle.boundingBox())!; return Math.round(at.x + at.width / 2 - (box.x + box.width / 2)); }).toBe(0);
});

test('words that carry over keep their place in the page', async ({ page }) => {
  await page.goto('/about');
  const id = () => page.locator('[data-word]', { hasText: 'build' }).getAttribute('data-word');
  const first = await id();
  await slider(page).press('End');
  expect(await id()).toBe(first);
});

test('nothing moves with reduced motion on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about');
  await slider(page).press('End');
  expect(await page.locator('main').evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  await photos(page).first().hover();
  await expect(photos(page).first()).toHaveCSS('scale', 'none');
});

test('a photo pops up when pointed at', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about');
  await photos(page).nth(4).hover();
  await expect(photos(page).nth(4)).toHaveCSS('scale', '1.5');
});

for (const width of [390, 768, 1440]) {
  test(`every stop fits at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/about');
    for (let stop = 0; stop < 9; stop++) {
      if (stop) await slider(page).press('ArrowRight');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `stop ${stop}`).toBeLessThanOrEqual(0);
    }
    await expect(slider(page)).toHaveAttribute('aria-valuetext', 'All day');
  });
}

test('ghosts stand in for the photos if they are missing', async ({ page }) => {
  await page.route(/about\/hero\.webp/, (route) => route.abort());
  await page.goto('/about');
  await expect(photos(page).first().locator('svg')).toBeVisible();
});

test('the slider and photos scroll under the header', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 500 });
  await page.goto('/about');
  for (const part of [page.getByText('10 seconds', { exact: true }), photos(page).first()]) {
    await part.evaluate((el) => scrollBy(0, el.getBoundingClientRect().top - 20));
    await page.mouse.move(150, 90);
    expect(await page.evaluate(() => Boolean(document.elementFromPoint(150, 40)?.closest('header')))).toBe(true);
  }
});
