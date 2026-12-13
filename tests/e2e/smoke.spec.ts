import { test, expect, fixture } from './support.js';
for (const path of ['/', fixture.event, ...fixture.rides, fixture.contact, '/user/login']) {
  test(`read-only page smoke ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('body')).not.toContainText('The website encountered an unexpected error');
    await expect(page.locator('nav#mainMenu')).toBeAttached();
    await expect(page.locator('link[rel="stylesheet"]').first()).toBeAttached();
  });
}
