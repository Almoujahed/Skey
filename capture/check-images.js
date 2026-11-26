const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto('http://localhost:5173/products', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const srcs = await page.locator('img').evaluateAll(imgs => imgs.map(i => i.src).filter(s => s.includes('uploads') || s.includes('products')));
  console.log(JSON.stringify(srcs, null, 2));
  await browser.close();
})();
