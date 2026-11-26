const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  const screenshot = async (url, path, waitFor = 3000) => {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(waitFor);
    await page.screenshot({ path, fullPage: false });
    console.log('Captured', path);
  };

  await screenshot('http://localhost:5173/', '../homepage-after-fix.png', 3000);
  await screenshot('http://localhost:5173/products', '../products-after-fix.png', 3000);

  await browser.close();
})();
