const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('console', msg => console.log('CONSOLE', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGEERROR', err.message));
  page.on('requestfailed', req => console.log('REQUESTFAILED', req.method(), req.url(), req.failure().errorText));
  await page.goto('http://localhost:3001/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(8000);
  const text = await page.innerText('body').catch(e => e.message);
  console.log('BODY TEXT:', text.slice(0, 500));
  await page.screenshot({ path: 'debug2-home.png' });
  await browser.close();
})();
