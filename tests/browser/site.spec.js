const { test, expect } = require('@playwright/test');

test('home page loads in Persian RTL with correct metadata', async ({ page }) => {
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page).toHaveTitle(/KROVEX/);
  await expect(page.getByRole('heading', { name: /فراتر از مرزها/ })).toBeVisible();
});

test('all in-page navigation links resolve to unique section IDs', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
    const links = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1));
    return { unique: ids.length === new Set(ids).size, broken: links.filter(id => !document.getElementById(id)) };
  });
  expect(result.unique).toBe(true);
  expect(result.broken).toEqual([]);
});

test('mobile navigation opens and closes accessibly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'باز کردن منو' });
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#nav')).toHaveClass(/open/);
  await page.locator('#nav a[href="#about"]').click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#nav')).not.toHaveClass(/open/);
});

test('theme switch changes theme and persists locally', async ({ page }) => {
  await page.goto('/');
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('chat treats hostile HTML as text and never executes it', async ({ page }) => {
  let dialogs = 0;
  page.on('dialog', async dialog => { dialogs++; await dialog.dismiss(); });
  await page.goto('/');
  const payload = '<img src=x onerror=alert(1)><svg onload=alert(2)>';
  await page.locator('#chatInput').fill(payload);
  await page.locator('#chatForm button[type="submit"]').click();
  await expect(page.locator('.bubble.you').last()).toHaveText(payload);
  await expect(page.locator('.bubble.you img, .bubble.you svg')).toHaveCount(0);
  expect(dialogs).toBe(0);
});

test('feedback and chat forms do not send network requests', async ({ page }) => {
  await page.goto('/');
  const requests = [];
  page.on('request', request => {
    if (request.isNavigationRequest() === false && !request.url().startsWith('http://127.0.0.1:4173/')) requests.push(request.url());
  });
  await page.locator('#chatInput').fill('آزمون ارسال');
  await page.locator('#chatForm button[type="submit"]').click();
  await page.locator('#feedbackText').fill('بازخورد آزمایشی');
  await page.locator('#feedbackForm button[type="submit"]').click();
  expect(requests).toEqual([]);
  await expect(page.locator('#toast')).toContainText('پیامی ارسال نشد');
});

test('roadmap demo state persists after reload', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('[data-task="0"]');
  await first.check();
  await page.reload();
  await expect(page.locator('[data-task="0"]')).toBeChecked();
  await expect(page.locator('#progressText')).toContainText('۱ از ۶');
});

test('FAQ details can be opened by keyboard and pointer', async ({ page }) => {
  await page.goto('/');
  const item = page.locator('#faq details').first();
  await item.locator('summary').click();
  await expect(item).toHaveAttribute('open', '');
  await item.locator('summary').press('Enter');
  await expect(item).not.toHaveAttribute('open', '');
});

test('no horizontal overflow at common viewport widths', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 360, 390, 430, 768, 1024, 1365]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth
    }));
    expect(dimensions.scroll, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.client + 1);
  }
});

test('no uncaught page errors during initial render', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});


test('WCAG accessibility audit passes in dark and light themes', async ({ browser }) => {
  // Axe injects its audit script; bypass CSP only in this isolated audit context.
  // All functional/security tests continue to run with the real CSP enabled.
  const context = await browser.newContext({ bypassCSP: true });
  const page = await context.newPage();
  const AxeBuilder = require('@axe-core/playwright').default;
  try {
    await page.goto('http://127.0.0.1:4173/');
    for (const theme of ['dark', 'light']) {
      if (await page.locator('html').getAttribute('data-theme') !== theme) {
        await page.locator('#theme').click();
        await page.waitForTimeout(300);
      }
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations, `accessibility violations in ${theme} theme`).toEqual([]);
    }
  } finally {
    await context.close();
  }
});
