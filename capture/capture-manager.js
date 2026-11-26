const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    serviceWorkers: 'block',
  });
  const page = await context.newPage();

  const screenshot = async (url, path, waitFor = 2000) => {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(waitFor);
    await page.screenshot({ path, fullPage: true });
    console.log('Captured', path);
  };

  // Admin login
  await screenshot('http://localhost:3001/admin/login', '../admin-login.png', 1000);

  // Login as demo admin and capture dashboard
  await page.getByRole('button', { name: /Demo Admin/i }).click();
  await page.waitForURL('http://localhost:3001/admin', { timeout: 10000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../admin-dashboard.png', fullPage: true });
  console.log('Captured admin-dashboard.png');

  // Mobile homepage
  await page.setViewportSize({ width: 390, height: 844 });
  await screenshot('http://localhost:3001/', '../homepage-mobile.png', 2000);

  await browser.close();
})();
