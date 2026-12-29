import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Scrolls through the page, then waits for timed motion to finish. Scroll-linked motion follows the scroll, so it's never waited on. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((done) => setTimeout(done, 60));
    }
    scrollTo(0, 0);
  });
  await page.waitForFunction(() => document.getAnimations().every((a) => !(a.timeline instanceof DocumentTimeline) || a.playState !== 'running'));
}

const pages = [
  '/', '/work', '/lab', '/about', '/contact', '/lab/xtal', '/lab/resolver', '/lab/super-claudio-brothers',
  ...['freemarket', 'forever-giving', 'go-discover', 'aviva-score', 'xertilox-mobile-app', 'super-cashback-app', 'super-merchant-portal', 'homebook'].map((name) => `/work/${name}`),
];

for (const path of pages) {
  for (const width of [390, 768, 1440]) {
    test(`${path} meets WCAG 2.2 AA at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      // Contrast is checked on the finished design: with motion off, nothing is caught halfway through a fade.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await settle(page);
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

for (const width of [390, 768, 1440]) {
  test(`the 404 page meets WCAG 2.2 AA at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const response = await page.goto('/nothing-here');
    expect(response!.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page doesn’t exist');
    await expect(page.getByRole('main').getByRole('link')).toHaveText(['Home', 'Work', 'Lab']);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
}

test('the 404 page never scrolls sideways', async ({ page }) => {
  for (const width of [320, 767, 768, 1023, 1024, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/nothing-here');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `at ${width}`).toBeLessThanOrEqual(0);
  }
});

test('the ghost on the 404 page watches the cursor, unless motion is reduced', async ({ page }) => {
  await page.goto('/nothing-here');
  const pupil = page.locator('main [data-pupil]').first();
  await page.mouse.move(5, 400);
  const left = (await pupil.boundingBox())!.x;
  await page.mouse.move(1200, 400);
  expect((await pupil.boundingBox())!.x).toBeGreaterThan(left + 5);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const still = (await pupil.boundingBox())!.x;
  await page.mouse.move(5, 400);
  expect((await pupil.boundingBox())!.x).toBe(still);
});

test('every page has an icon, and a title, description and picture for shared links', async ({ request }) => {
  for (const path of pages) {
    const html = await (await request.get(path)).text();
    for (const tag of ['og:title', 'og:description', 'og:image', 'og:image:alt', 'twitter:card']) expect(html, `${tag} on ${path}`).toMatch(new RegExp(`(property|name)="${tag}" content="[^"]+"`));
    expect(html, path).toContain('rel="icon"');
    expect(html, path).toContain('rel="apple-touch-icon"');
  }
});

test('the homepage tells Google which picture to preview', async ({ page }) => {
  await page.goto('/');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data.primaryImageOfPage).toBe(await page.locator('meta[property="og:image"]').getAttribute('content'));
});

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

test('demos open in a new tab, and screen readers are told', async ({ page }) => {
  for (const [path, label] of [['/lab/resolver', 'Try the demo'], ['/work/go-discover', 'Try the prototype']]) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: `${label} (opens in a new tab)`, exact: true })).toHaveAttribute('target', '_blank');
  }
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

test('the Resolver mark plays once, and not at all with reduced motion on', async ({ page }) => {
  const running = () => page.locator('a[href="/lab/resolver"] svg').first().evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab');
  expect(await running()).toBe(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await expect.poll(running).toBeGreaterThan(0);
  await expect.poll(running, { timeout: 10_000 }).toBe(0);
});

test('the ghost stands in for missing media', async ({ page }) => {
  await page.route(/freemarket\/collage\.webp/, (route) => route.abort());
  await page.goto('/work/freemarket');
  const collage = page.getByRole('img', { name: /^Freemarket logo and brand pattern/ });
  await collage.scrollIntoViewIfNeeded();
  await expect(collage).toHaveJSProperty('tagName', 'DIV');
});

for (const [from, to] of [['/freemarket', '/work/freemarket'], ['/forevergiving', '/work/forever-giving'], ['/godiscover', '/work/go-discover'], ['/homebook', '/work/homebook'], ['/resolver', '/lab/resolver'], ['/xtal', '/lab/xtal'], ['/Contact', '/contact']]) {
  test(`old address ${from} goes to ${to}`, async ({ page }) => {
    await page.goto(from);
    expect(new URL(page.url()).pathname).toBe(to);
  });
}

test('the sitemap lists every page, and robots.txt points to it', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>https:\/\/www\.alexconner\.co\.uk([^<]*)<\/loc>/g)].map(([, path]) => path || '/');
  expect(listed.sort()).toEqual([...pages].sort());
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://www.alexconner.co.uk/sitemap.xml');
});

test('only the real domain can be found in search', async ({ request }) => {
  const preview = await request.get('/', { headers: { host: 'alexconnercouk.vercel.app' } });
  const live = await request.get('/', { headers: { host: 'www.alexconner.co.uk' } });
  expect(preview.headers()['x-robots-tag']).toBe('noindex');
  expect(live.headers()['x-robots-tag']).toBeUndefined();
});
