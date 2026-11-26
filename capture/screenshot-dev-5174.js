const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  page.on('request', req => {
    if (req.url().includes('/uploads')) {
      console.log('UPLOAD REQ:', req.method(), req.url());
    }
  });
  page.on('response', res => {
    if (res.url().includes('/uploads')) {
      console.log('UPLOAD RES:', res.status(), res.url());
    }
  });

  await page.goto('http://localhost:5174/products', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../products-dev-5174-v2.png', fullPage: false });
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '../homepage-dev-5174-v2.png', fullPage: false });
  console.log('Screenshots saved');
  await browser.close();
})();
