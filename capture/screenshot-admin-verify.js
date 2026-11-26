const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  // Login via demo admin
  await page.goto('http://localhost:5175/admin/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.click('text=Demo Admin');
  await page.waitForTimeout(1000);
  await page.click('button:has-text("Sign In")');
  await page.waitForTimeout(3000);
  await page.goto('http://localhost:5175/admin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../admin-dashboard-branding.png', fullPage: false });

  console.log('Admin screenshot captured');
  await browser.close();
})();
