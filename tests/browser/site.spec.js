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

test('mobile navigation links remain accessible and navigate to sections', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.locator('header nav');
  await expect(nav).toBeVisible();
  const link = nav.locator('a[href="#about"]');
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator('#about')).toBeVisible();
});

test('theme switch changes the active theme', async ({ page }) => {
  await page.goto('/');
  const before = await page.locator('html').getAttribute('data-theme');
  await page.locator('#tg').click();
  const after = await page.locator('html').getAttribute('data-theme');
  expect(after).toMatch(/^(dark|light)$/);
  expect(after).not.toBe(before);
});

test('phone has a real Three.js chassis and responds to touch or pointer drag', async ({ page }) => {
  await page.goto('/');
  const chassis = page.locator('#phone3d');
  await expect(chassis).toBeVisible();
  await expect(chassis).toHaveAttribute('data-ready', 'true');
  const phone = page.locator('#phone');
  await phone.scrollIntoViewIfNeeded();
  const before = await phone.evaluate(el => getComputedStyle(el).transform);
  const notch = await phone.locator('.notch').boundingBox();
  await page.mouse.move(notch.x + notch.width / 2, notch.y + notch.height / 2);
  await page.mouse.down();
  await page.mouse.move(notch.x + notch.width / 2 + 55, notch.y + notch.height / 2 + 12, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => phone.evaluate(el => getComputedStyle(el).transform)).not.toBe(before);
  await expect(phone.locator('#scr')).toBeVisible();
});

test('3D robot canvas initializes and responds to drag', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('#cv');
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('data-ready', 'true');
  const bounds = await canvas.boundingBox();
  await page.mouse.move(bounds.x + bounds.width * 0.45, bounds.y + bounds.height * 0.45);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * 0.7, bounds.y + bounds.height * 0.5, { steps: 6 });
  await page.mouse.up();
  await expect(canvas).toHaveAttribute('data-dragged', 'true');
});

test('real account entry opens an accessible authentication panel', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => typeof window.supabase?.createClient)).toBe('function');
  const open = page.getByRole('button', { name: 'ورود / ثبت‌نام' });
  await expect(open).toBeVisible();
  await open.click();
  const dialog = page.getByRole('dialog', { name: 'ورود به حساب' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('ایمیل')).toBeVisible();
  await expect(dialog.getByLabel('گذرواژه')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'ساخت حساب' })).toBeVisible();
  await dialog.getByRole('button', { name: 'بستن' }).click();
  await expect(dialog).toBeHidden();
});

test('chat treats hostile HTML as text and never executes it', async ({ page }) => {
  let dialogs = 0;
  page.on('dialog', async dialog => { dialogs++; await dialog.dismiss(); });
  await page.goto('/');
  await page.locator('#app').click();
  const payload = '<img src=x onerror=alert(1)><svg onload=alert(2)>';
  await page.locator('#pa-input').fill(payload);
  await page.locator('#pa-send').click();
  const message = page.locator('.pa-msg.user').last();
  await expect(message).toHaveText(payload);
  await expect(message.locator('img, svg')).toHaveCount(0);
  expect(dialogs).toBe(0);
});

test('feedback and chat interactions do not send network requests', async ({ page }) => {
  await page.goto('/');
  const requests = [];
  page.on('request', request => {
    if (!request.isNavigationRequest() && !request.url().startsWith('http://127.0.0.1:4173/')) requests.push(request.url());
  });
  await page.locator('#app').click();
  await page.locator('#pa-input').fill('آزمون ارسال');
  await page.locator('#pa-send').click();
  await page.locator('#contact textarea').fill('بازخورد آزمایشی');
  await page.locator('#fb').click();
  expect(requests).toEqual([]);
  await expect(page.locator('#fm')).toContainText('چیزی ارسال نشد');
});

test('roadmap demo state persists after reload', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('#rm .tk').first();
  await first.click();
  await expect(first).toHaveClass(/on/);
  await page.reload();
  await expect(page.locator('#rm .tk').first()).toHaveClass(/on/);
  await expect(page.locator('#pt')).toContainText('۱ از ۶');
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
  test.setTimeout(60000);
  const context = await browser.newContext({ bypassCSP: true });
  const page = await context.newPage();
  const AxeBuilder = require('@axe-core/playwright').default;
  try {
    await page.goto('http://127.0.0.1:4173/');
    for (const theme of ['dark', 'light']) {
      const current = await page.locator('html').getAttribute('data-theme');
      if (current !== theme) {
        await page.locator('#tg').click();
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
