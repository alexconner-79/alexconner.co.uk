import { expect, test, type Page } from '@playwright/test';

const parts = (page: Page) => {
  const ghost = page.getByRole('link', { name: 'Alex Conner, home' }).locator('svg');
  return { ghost, group: ghost.locator('g'), body: ghost.locator('path').first(), pupils: ghost.locator('path').last() };
};
/** The logo as drawn, read from the page's HTML before any script runs. */
const drawn = async (page: Page) => {
  const html = await (await page.request.get('/')).text();
  return [...html.slice(html.indexOf('<header')).matchAll(/<path d="([^"]+)"/g)].slice(0, 2).map((match) => match[1]);
};

for (const width of [390, 768, 1440]) {
  test(`the ghost floats in and lands as the logo at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const [body, pupils] = await drawn(page);
    await page.goto('/');
    const { ghost, group, ...paths } = parts(page);
    await expect(group).toHaveAttribute('transform', /translate\(-/);
    // A path the browser can't read is cut short, which leaves him with half a body.
    const size = await paths.body.evaluate((path: SVGPathElement) => [path.getBBox().width, path.getBBox().height]);
    expect(size[0]).toBeGreaterThan(24.9);
    expect(size[1]).toBeGreaterThan(28);
    expect(await paths.body.evaluate((path: SVGPathElement) => path.isPointInFill(new DOMPoint(22, 20)))).toBe(true);
    await expect(group).not.toHaveAttribute('transform', /./, { timeout: 8000 });
    await expect(paths.body).toHaveAttribute('d', body);
    await expect(paths.pupils).toHaveAttribute('d', pupils);
    await expect(ghost).toBeVisible();
  });
}

test('the ghost makes one entrance, not one per page', async ({ page }) => {
  await page.goto('/');
  const { group } = parts(page);
  await expect(group).toHaveAttribute('transform', /./);
  await expect(group).not.toHaveAttribute('transform', /./, { timeout: 8000 });
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/about');
  await page.waitForTimeout(600);
  await expect(group).not.toHaveAttribute('transform', /./);
});

test('the ghost watches the cursor, blinks, then settles', async ({ page }) => {
  await page.goto('/');
  const [body, pupils] = await drawn(page);
  const { group, ...paths } = parts(page);
  await expect(group).toHaveAttribute('transform', /./);
  await expect(group).not.toHaveAttribute('transform', /./, { timeout: 8000 });
  await page.mouse.move(20, 400);
  await expect(paths.pupils).not.toHaveAttribute('d', pupils);
  const lidTop = () => paths.body.evaluate((path) => Number(path.getAttribute('d')!.split('Z')[1].match(/[\d.]+/g)![1]));
  await expect.poll(lidTop, { intervals: [16], timeout: 2500 }).toBeLessThan(14);
  await expect(paths.pupils).toHaveAttribute('d', pupils, { timeout: 6000 });
  await expect(paths.body).toHaveAttribute('d', body);
});

for (const [width, unit] of [[390, 48], [1440, 72]]) {
  test(`the ghost takes three different wanders in turn at ${width}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.clock.install();
    await page.setViewportSize({ width, height: 900 });
    const [body] = await drawn(page);
    await page.goto('/');
    const { group, ...paths } = parts(page);
    await page.clock.runFor(4000);
    await expect(group).not.toHaveAttribute('transform', /./);

    const wanders: { x: number; y: number; ms: number }[] = [];
    let current: { x: number; y: number; ms: number } | null = null;
    for (let ms = 0; ms < 100_000 && wanders.length < 4; ms += 100) {
      if (ms % 1000 === 0) await page.mouse.move(200 + (ms % 7000) / 100, 500);
      await page.clock.runFor(100);
      const at = await group.evaluate((el) => (el.getAttribute('transform')?.match(/-?[\d.]+/g) ?? [0, 0]).map(Number));
      const away = Math.abs(at[0]) > 0.5 || Math.abs(at[1]) > 0.5;
      if (away) {
        current ??= { x: 0, y: 0, ms: 0 };
        current = { x: Math.max(current.x, at[0]), y: Math.max(current.y, at[1]), ms: current.ms + 100 };
      } else if (current) {
        wanders.push(current);
        current = null;
      }
    }
    expect(wanders.map(({ x, y }) => [Math.round((x / unit) * 100) / 100, y > 40])).toEqual([[1, false], [1.25, true], [1.6, false], [1, false]]);
    for (const { ms } of wanders) expect(ms).toBeLessThan(5000);

    // Left alone, he settles into the logo and doesn't set off again.
    await page.clock.runFor(8000);
    await expect(paths.body).toHaveAttribute('d', body);
    await page.clock.runFor(30_000);
    await expect(group).not.toHaveAttribute('transform', /./);
    expect(await paths.body.getAttribute('d')).toBe(body);
  });
}

test('the ghost stays still with reduced motion on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const [, pupils] = await drawn(page);
  const { ghost, group, ...paths } = parts(page);
  await expect(ghost).toBeVisible();
  await expect(ghost).toHaveAttribute('data-ready', '');
  await page.mouse.move(20, 400);
  await page.waitForTimeout(500);
  await expect(group).not.toHaveAttribute('transform', /./);
  await expect(paths.pupils).toHaveAttribute('d', pupils);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the ghost is just there', async ({ page }) => {
    await page.goto('/');
    await expect(parts(page).ghost).toBeVisible();
  });
});

test('typing boo makes him glow until the page reloads', async ({ page }) => {
  const ghost = page.getByRole('link', { name: 'Alex Conner, home' }).locator('svg');
  await page.goto('/contact');
  await page.getByRole('textbox', { name: 'Your name' }).pressSequentially('boo');
  await expect(ghost).not.toHaveAttribute('data-boo');

  await page.getByRole('heading', { level: 1 }).click();
  await page.keyboard.type('bob');
  await expect(ghost).not.toHaveAttribute('data-boo');
  await page.keyboard.type('oo');
  await expect(ghost).toHaveAttribute('data-boo');

  await page.getByRole('link', { name: 'Work', exact: true }).first().click();
  await page.waitForURL('**/work');
  await expect(ghost).toHaveAttribute('data-boo');
  await page.reload();
  await expect(ghost).not.toHaveAttribute('data-boo');
});

test('the stand-in ghost is skipped by screen readers when the image is decorative', async ({ page }) => {
  await page.route(/_next\/image/, (route) => route.abort());
  await page.goto('/work');
  const standIns = page.locator('main a [aria-hidden="true"]:has(> svg)');
  await expect(standIns.first()).toBeVisible();
  await expect(page.locator('main a [role="img"]')).toHaveCount(0);
});
