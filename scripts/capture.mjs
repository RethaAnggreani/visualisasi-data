import { chromium, devices } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const server = spawn(process.execPath, ['scripts/serve.mjs'], { cwd: root, stdio: 'ignore', windowsHide: true });
let browser;
try {
  let ready = false;
  for (let i = 0; i < 40; i++) {
    try { if ((await fetch('http://127.0.0.1:4187')).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  if (!ready) throw new Error('Server lokal tidak dapat dijalankan.');
  await mkdir(resolve(root, 'screenshots'), { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  for (const [name, options, query] of [
    ['desktop', { viewport: { width: 1440, height: 1000 } }, ''],
    ['mobile', devices['iPhone 13'], ''],
    ['360px', { viewport: { width: 360, height: 800 } }, '?year=1955&quarter=Q3'],
  ]) {
    const context = await browser.newContext({ ...options, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4187/' + query);
    await page.waitForFunction(() => document.querySelector('#dashboard').getAttribute('aria-busy') === 'false' && document.querySelector('#month-count').textContent !== '—');
    await page.evaluate(async () => {
      await document.fonts.ready;
      for (const id of ['line-chart','bar-chart','pie-chart']) {
        const chart = Chart.getChart(id); chart.resize(); chart.update('none');
      }
    });
    await page.screenshot({ path: resolve(root, `screenshots/dashboard-${name}.png`), fullPage: true });
    console.log(`Screenshot ${name} disimpan.`);
    await context.close();
  }
} finally {
  await browser?.close();
  server.kill();
}