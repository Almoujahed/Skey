const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto('http://localhost:5173/products', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const imgs = await page.locator('img').evaluateAll(imgs => imgs.map(i => ({ src: i.src, alt: i.alt, complete: i.complete, naturalWidth: i.naturalWidth })));
  console.log(JSON.stringify(imgs, null, 2));
  await browser.close();
})();
