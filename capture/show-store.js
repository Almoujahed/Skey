const { chromium } = require('playwright');

const BASE = 'http://localhost:3001';

(async () => {
  const browser = await chromium.launch();
  const errors = [];

  async function shoot(name, { path: url, width = 1440, height = 900, full = true, wait = 3500, mobile = false } = {}) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
    });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${url}] ${m.text().slice(0, 200)}`); });
    page.on('pageerror', (e) => errors.push(`[${url}] PAGEERROR: ${String(e).slice(0, 200)}`));
    try {
      await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(wait);
      await page.screenshot({ path: name, fullPage: full });
      console.log('OK', name);
    } catch (e) {
      console.log('FAIL', name, String(e).slice(0, 150));
    }
    await ctx.close();
  }

  await shoot('store-home-desktop.png', { path: '/', width: 1440, height: 900 });
  await shoot('store-home-mobile.png', { path: '/', width: 390, height: 844, mobile: true, full: false });
  await shoot('store-products.png', { path: '/products', width: 1440, height: 900 });
  await shoot('store-categories.png', { path: '/categories', width: 1440, height: 900 });
  await shoot('store-cart.png', { path: '/cart', width: 1440, height: 900 });
  await shoot('store-login.png', { path: '/login', width: 1440, height: 900, full: false });

  await browser.close();
  console.log('--- console errors:', errors.length);
  errors.slice(0, 10).forEach((e) => console.log(e));
})();
