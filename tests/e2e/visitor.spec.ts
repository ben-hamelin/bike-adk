import { test, expect, fixture } from './support.js';
test.beforeEach(() => {
  expect(process.env.BIKE_TEST_DISPOSABLE, 'Full acceptance requires the isolated test environment').toBe('1');
});

test('navigation and mobile menu', async ({ page, isMobile }) => {
  await page.goto('/');
  const menu = page.locator('nav#mainMenu');
  if (isMobile) {
    await page.locator('.mobileBtnWrapper__icon').click();
    await expect(menu).toBeVisible();
    await page.locator('.mobileBtnWrapper__icon').click();
    await expect(menu).toBeHidden();
  } else {
    await expect(menu).toBeVisible();
  }
  await expect(menu.getByRole('link', { name: /Events/, exact: false, includeHidden: true }).first()).toBeAttached();
  await expect(page.locator('a[href="/find-ride/road"]').first()).toBeAttached();
  if (isMobile) await page.locator('.mobileBtnWrapper__icon').click();
  const navigation = page.waitForResponse(response => response.url().endsWith('/signature-events') && response.request().isNavigationRequest());
  await menu.getByRole('link', { name: 'Events', exact: true }).click();
  expect((await navigation).status()).toBe(200);
  await expect(page).toHaveURL(/\/signature-events$/);
});

for (const path of fixture.rides as string[]) {
  test(`ride filtering and reset ${path}`, async ({ page }) => {
    await page.goto(path);
    const form = page.locator('form[id^="views-exposed-form-find-a-ride"]');
    await expect(form).toBeVisible();
    const boxes = form.locator('input[type="checkbox"]');
    expect(await boxes.count()).toBeGreaterThan(0);
    const map = page.locator('iframe[src*="ridewithgps.com"], iframe[src*="trailforks.com"]').first();
    await expect(map).toBeAttached();
    await expect(map).toHaveAttribute('src', /(?:id|rid)=\d+/);
    const initial = await page.locator('.tab__component .tab-toggle').allTextContents();
    await boxes.first().check();
    const submit = form.locator('input[type="submit"]');
    if (await submit.isVisible()) await submit.click();
    await expect.poll(() => page.url()).toContain('?');
    await expect(form.locator('input[type="checkbox"]').first()).toBeChecked();
    const filtered = await page.locator('.tab__component .tab-toggle').allTextContents();
    expect(filtered.join('')).not.toEqual(initial.join(''));
    await page.goto(path);
    await expect(form.locator('input:checked')).toHaveCount(0);
    await expect.poll(() => page.locator('.tab__component .tab-toggle').allTextContents()).toEqual(initial);
  });
}

test('event details and gallery controls', async ({ page }) => {
  await page.goto(fixture.event);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Weekender');
  const gallery = page.locator('.fullwidth-swiper');
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery).toHaveClass(/swiper-initialized/);
  await expect(gallery.locator('.swiper-slide').first().locator('img')).toBeVisible();
  const previous = await gallery.locator('.swiper-slide-active img').getAttribute('src');
  await page.locator('.fullwidth-photo-gallery .swiper-button-next').click();
  await expect.poll(() => gallery.locator('.swiper-slide-active img').getAttribute('src')).not.toBe(previous);
});

test('contact validation and successful locally captured submission', async ({ page }) => {
  await page.goto(fixture.contact);
  const form = page.locator('#webform-submission-contact-add-form');
  await form.getByRole('button', { name: 'Send message' }).click();
  await expect(form.locator(':invalid').first()).toBeVisible();
  await form.getByLabel('Your Name', { exact: false }).fill('Acceptance visitor');
  await form.getByLabel('Your Email', { exact: false }).fill('invalid');
  expect(await form.locator('input[type="email"]').evaluate((input: HTMLInputElement) => input.validity.valid)).toBe(false);
  await form.getByLabel('Your Email', { exact: false }).fill('visitor@example.test');
  await form.getByLabel('Subject', { exact: true }).fill('Acceptance contact test');
  await form.getByLabel('Message', { exact: true }).fill('Synthetic visitor message for isolated acceptance testing.');
  await form.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('body')).toContainText(/Thanks for reaching out! We'll get in touch with you soon\./);
});


test('empty ride results remain usable', async ({ page }) => {
  await page.goto('/find-ride/road');
  const form = page.locator('form[id^="views-exposed-form-find-a-ride"]');
  for (const box of await form.locator('input[type="checkbox"]').all()) await box.check();
  await form.locator('input[type="submit"]').click();
  await expect(page.getByText("Sorry, we couldn't find any rides to match your search.", { exact: true })).toBeVisible();
  await expect(page.locator('.tab__component .tab-toggle')).toHaveCount(0);
  await expect(form).toBeVisible();
});

test('photo lightbox opens and closes', async ({ page }) => {
  await page.goto(fixture.lightbox);
  const photo = page.locator('a[data-fslightbox]').first();
  await expect(photo).toBeVisible();
  await photo.click();
  await expect(page.locator('.fslightbox-container')).toBeVisible();
  await expect.poll(() => page.locator('.fslightbox-container img').first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.fslightbox-container')).toBeHidden();
});
