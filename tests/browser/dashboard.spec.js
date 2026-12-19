import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('grafik penerbangan, filter, tabel, pengurutan, pagination, dan CSV', async ({ page }, testInfo) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('#month-count')).toHaveText('12');
  await expect(page.locator('#total-passengers')).toHaveText('5,71 juta');
  await expect(page.locator('#passenger-change')).toHaveText('+275,9%');
  expect(await page.evaluate(() => ['line-chart', 'bar-chart', 'pie-chart'].map(id => Chart.getChart(id)?.config.type))).toEqual(['line', 'bar', 'pie']);
  await page.evaluate(async () => { await document.fonts.ready; for (const id of ['line-chart', 'bar-chart', 'pie-chart']) { Chart.getChart(id).resize(); Chart.getChart(id).update('none'); } });
  await page.screenshot({ path: `screenshots/dashboard-${testInfo.project.name}.png`, fullPage: true });
  await page.locator('#quarter').selectOption('Q3');
  await expect(page.locator('#month-count')).toHaveText('3');
  await expect(page.locator('#pie-legend li')).toHaveCount(3);
  await page.locator('#year').selectOption('1949');
  await expect(page.locator('#passenger-change')).toHaveText('0,0%');
  await expect(page.locator('#insight-title')).toHaveText('Titik awal pengamatan.');
  await page.locator('#search').fill('Juli');
  await expect(page.locator('#monthly-body tr')).toHaveCount(1);
  await expect(page.locator('#monthly-body')).toContainText('148.000');
  await expect(page.locator('#monthly-body tr td').last()).toHaveText('—');
  await page.locator('#search').fill('tidak-ada-bulan');
  await expect(page.locator('#empty')).toBeVisible();
  await page.locator('#reset').click();
  await expect(page.locator('#search')).toHaveValue('');
  await page.locator('[data-sort="passengers"]').click();
  await expect(page.locator('#monthly-body tr').first()).toContainText('Juli');
  await page.locator('#next').click();
  await expect(page.locator('#page-label')).toHaveText('2 / 2');
  await page.locator('#quarter').selectOption('Q1');
  await page.locator('#bar-metric').selectOption('share');
  await expect(page.locator('#bar-title')).toHaveText('Porsi bulanan dalam setahun');
  const downloadEvent = page.waitForEvent('download'); await page.locator('#download').click(); const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('airpassengers-jeje-1960-Q1.csv');
  const csv = await readFile(await download.path(), 'utf8');
  expect(csv).toContain('1960,January,417'); expect(csv).not.toContain('July');
  expect(csv.split('\r\n')).toHaveLength(4);
  await page.locator('#reset').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('dataset penerbangan gagal dimuat dan pulih melalui coba lagi', async ({ page }) => {
  await page.route('**/data/flights.csv', route => route.fulfill({ status: 503, body: 'Unavailable' }));
  await page.goto('/'); await expect(page.locator('#error')).toBeVisible();
  await expect(page.locator('#dashboard')).toBeHidden(); await expect(page.locator('#download')).toBeDisabled();
  await page.unroute('**/data/flights.csv'); await page.locator('#retry').click();
  await expect(page.locator('#month-count')).toHaveText('12'); await expect(page.locator('#error')).toBeHidden();
});

test('tautan filter langsung dan layar sempit', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/?year=1955&quarter=Q3');
  await expect(page.locator('#month-count')).toHaveText('3');
  await expect(page.locator('#year')).toHaveValue('1955');
  await expect(page.locator('#quarter')).toHaveValue('Q3');
  await expect(page.locator('#total-passengers')).toHaveText('1,02 juta');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'screenshots/dashboard-360px.png', fullPage: true });
});