import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
export const fixture = JSON.parse(readFileSync(new URL('../fixture.json', import.meta.url), 'utf8'));

export const test = base.extend<{ runtimeChecks: void }>({
  runtimeChecks: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      const url = new URL(response.url());
      const base = new URL(process.env.PLAYWRIGHT_BASE_URL || 'http://bike-adk.ddev.site');
      if (url.host === base.host && response.status() >= 400 && /\.(js|css)(\?|$)/.test(url.pathname)) {
        errors.push(`${response.status()} ${url.pathname}`);
      }
    });
    // Analytics and marketing widgets have no bearing on local visitor behavior.
    await page.route(/google-analytics\.com|googletagmanager\.com|facebook\.net|graph\.instagram\.com/, route => route.fulfill({ status: 204, body: '' }));
    await page.route(/ridewithgps\.com\/embeds|trailforks\.com\/widgets\/region_map/, route => route.fulfill({ status: 200, contentType: 'text/html', body: '<p>Route map preview</p>' }));
    await use();
    expect(errors, 'Unexpected JS errors or missing first-party assets').toEqual([]);
  }, { auto: true }],
});
export { expect };
