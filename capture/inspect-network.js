const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  page.on('request', req => {
    if (req.url().includes('/uploads') || req.url().includes('/api') || req.url().includes('/images')) {
      console.log('REQUEST:', req.method(), req.url());
    }
  });

  page.on('response', res => {
    if (res.url().includes('/uploads') || res.url().includes('/api') || res.url().includes('/images')) {
      console.log('RESPONSE:', res.status(), res.url());
    }
  });

  await page.goto('http://localhost:5173/products', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await browser.close();
})();
