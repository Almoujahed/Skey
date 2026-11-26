const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  // Helper
  const screenshot = async (url, path, waitFor) => {
    await page.goto(url, { waitUntil: 'networkidle' });
    if (waitFor) await page.waitForTimeout(waitFor);
    await page.screenshot({ path, fullPage: true });
    console.log('Captured', path);
  };

  // Customer - desktop
  await screenshot('http://localhost:3001/', '../homepage-desktop.png', 2000);
  await screenshot('http://localhost:3001/products', '../products-desktop.png', 2000);

  // Admin login + dashboard
  await page.goto('http://localhost:3001/admin/login', { waitUntil: 'networkidle' });
  await page.screenshot({ path: '../admin-login.png', fullPage: true });
  await page.getByRole('button', { name: /Demo Admin/i }).click();
  await page.waitForURL('http://localhost:3001/admin', { timeout: 10000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../admin-dashboard.png', fullPage: true });
  console.log('Captured admin-dashboard.png');

  // Customer - mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await screenshot('http://localhost:3001/', '../homepage-mobile.png', 2000);

  await browser.close();
})();
