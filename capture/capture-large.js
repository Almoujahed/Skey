const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    serviceWorkers: 'block',
  });
  const page = await context.newPage();

  // Large homepage
  await page.goto('http://localhost:3001/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../homepage-1920.png', fullPage: true });
  console.log('Captured homepage-1920.png');

  // Admin dashboard
  await page.goto('http://localhost:3001/admin/login', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Demo Admin/i }).click();
  await page.waitForURL('http://localhost:3001/admin', { timeout: 10000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../admin-dashboard-1920.png', fullPage: true });
  console.log('Captured admin-dashboard-1920.png');

  await browser.close();
})();
