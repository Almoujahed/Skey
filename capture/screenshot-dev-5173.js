const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  const errors = [];
  page.on('pageerror', err => {
    errors.push('PAGE ERROR: ' + err.message);
    console.log('PAGE ERROR:', err.message);
  });
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push('CONSOLE: ' + msg.text());
      console.log('CONSOLE ERROR:', msg.text());
    }
  });
  page.on('response', res => {
    if (res.url().includes('/api/') && res.status() >= 400) {
      console.log('API ERROR:', res.status(), res.url());
    }
  });

  await page.goto('http://localhost:5173/products', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  const productCount = await page.locator('img').count();
  console.log('Product images found:', productCount);
  await page.screenshot({ path: '../products-5173-final.png', fullPage: false });

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../homepage-5173-final.png', fullPage: false });

  console.log('Errors count:', errors.length);
  await browser.close();
})();
