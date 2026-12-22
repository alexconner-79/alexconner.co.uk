import { expect, test } from '@playwright/test';

for (const width of [390, 768, 1440]) {
  test(`the header stays at the top while scrolling at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/work');
    await page.evaluate(() => scrollTo(0, 600));
    const header = page.locator('body > header');
    await expect.poll(async () => (await header.boundingBox())?.y).toBe(0);
    // Nothing on the page shows through or sits on top of it, all the way across.
    const covered = await page.evaluate(() => [1, innerWidth / 2, innerWidth - 20].every((x) => !document.elementFromPoint(x, 40)?.closest('main')));
    expect(covered).toBe(true);
  });
}

test('keyboard focus never lands under the header', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto('/');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.locator('main a').last().focus();
  for (let i = 0; i < 40; i++) {
    const tops = await page.evaluate(() => {
      const el = document.activeElement!;
      return el.closest('main') ? [el.getBoundingClientRect().top, document.querySelector('body > header')!.getBoundingClientRect().bottom] : null;
    });
    if (!tops) return;
    expect(tops[0]).toBeGreaterThanOrEqual(tops[1]);
    await page.keyboard.press('Shift+Tab');
  }
});

test('the header scrolls away when the screen is very short', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto('/');
  await page.evaluate(() => scrollTo(0, 600));
  await expect(page.locator('body > header')).not.toBeInViewport();
});
