import { test, expect } from '@playwright/test';

test('penggeser tahun dapat dipakai dengan keyboard dan tersinkron dengan data', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#year-range')).toBeEnabled();
  await page.locator('#year-range').focus();
  await page.keyboard.press('Home');
  await expect(page.locator('#year')).toHaveValue('1949');
  await expect(page.locator('#year-output')).toHaveText('1949');
  await expect(page.locator('#passenger-change')).toHaveText('0,0%');
  await expect(page.locator('#baseline-total')).toHaveText('1,52');
  await expect(page.locator('#current-total')).toHaveText('1,52');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#year')).toHaveValue('1950');
  await expect(page.locator('#year-range')).toHaveAttribute('aria-valuetext', 'Tahun 1950');
  await expect(page).toHaveURL(/year=1950/);
  await page.locator('#year').selectOption('1955');
  await expect(page.locator('#year-range')).toHaveValue('1955');
  await expect(page.locator('#comparison-year')).toHaveText('1955');
  await page.locator('#quarter').selectOption('Q3');
  await expect(page.locator('#month-count')).toHaveText('3');
  await expect(page.locator('#baseline-total')).toHaveText('0,43');
  await page.locator('#reset').click();
  await expect(page.locator('#year-range')).toHaveValue('1960');
  await expect(page.locator('#current-total')).toHaveText('5,71');
  const points = await page.evaluate(() => Chart.getChart('line-chart').data.datasets[0].data.length);
  expect(points).toBe(12);
});

test('navigasi dan tata letak muat pada berbagai viewport, font lokal termuat', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#month-count')).toHaveText('12');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px "Instrument Sans"') && document.fonts.check('32px "Crimson Pro"'))).toBe(true);
  for (const width of [320, 360, 390, 540, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), { message: `Page overflow at ${width}px` }).toBe(true);
    for (const link of await page.locator('.nav-link').all()) {
      const rect = await link.boundingBox();
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(width + 1);
      expect(rect.height).toBeGreaterThanOrEqual(44);
    }
  }
  const tables = page.locator('.trend-panel .chart-data');
  await tables.first().locator('summary').click();
  await expect(page.locator('#trend-body tr')).toHaveCount(12);
  await expect(tables.first().locator('.table-scroll')).toHaveAttribute('tabindex', '0');
});