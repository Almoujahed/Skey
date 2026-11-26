const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  await page.goto('http://localhost:5175/admin/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: '../admin-login-branding.png', fullPage: false });

  await page.goto('http://localhost:5175/admin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../admin-sidebar-branding.png', fullPage: false });

  console.log('Screenshots captured');
  await browser.close();
})();
