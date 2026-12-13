import { test, expect, fixture } from './support.js';
for (const [name, path] of Object.entries({ home: '/', rides: '/find-ride/road', event: fixture.event, contact: fixture.contact })) {
  test(`${name} visual baseline`, async ({ page }, info) => {
    expect(process.env.BIKE_TEST_DISPOSABLE).toBe('1');
    // jQuery measures animation progress with Date.now(), so let time advance
    // during startup and pause only after the menu animation has completed.
    await page.clock.install({ time: new Date('2026-12-13T11:59:00Z') });
    await page.goto(String(path));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addStyleTag({ content: '*,*::before,*::after { animation:none!important; transition:none!important; }' });
    await page.waitForFunction(() => {
      const jquery = (window as unknown as {
        jQuery: ((selector: string) => { length: number }) & { isReady: boolean };
      }).jQuery;
      return jquery?.isReady && jquery(':animated').length === 0;
    });
    await page.evaluate(async () => {
      document.querySelectorAll<HTMLImageElement>('img').forEach(image => image.loading = 'eager');
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode().catch(() => undefined)));
      for (const element of document.querySelectorAll('.slick-initialized')) {
        const slider = (element as HTMLElement & { slick: { slickPause(): void; slickGoTo(index: number, skipAnimation: boolean): void; setPosition(): void } }).slick;
        slider.slickPause();
        slider.slickGoTo(0, true);
        slider.setPosition();
      }
    });
    await page.clock.pauseAt(new Date('2026-12-13T12:00:00Z'));
    const broken = await page.locator('img').evaluateAll(images => images.filter(image => {
      const rect = image.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0 && (image as HTMLImageElement).naturalWidth === 0;
    }).map(image => image.getAttribute('src')));
    expect(broken, 'Visible fixture images must load before approving a baseline').toEqual([]);
    const candidate = info.outputPath('baseline-candidate.png');
    await page.screenshot({ path: candidate, scale: 'css', animations: 'disabled', mask: [page.locator('#instafeed')] });
    await info.attach('baseline-candidate', { path: candidate, contentType: 'image/png' });
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: false, mask: [page.locator('#instafeed')] });
  });
}
