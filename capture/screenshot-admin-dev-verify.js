const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  await page.goto('http://localhost:5173/admin/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click Demo Admin to pre-fill
  await page.click('text=Demo Admin');
  await page.waitForTimeout(500);

  // Click Sign In
  await page.click('button:has-text("Sign In")');

  // Wait for navigation or fallback
  await page.waitForTimeout(3000);

  // If still on login, force admin URL
  await page.goto('http://localhost:5173/admin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  await page.screenshot({ path: '../admin-dev-branding.png', fullPage: false });

  console.log('Admin dev screenshot captured');
  await browser.close();
})();
