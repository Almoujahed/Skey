const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', msg => console.log('CONSOLE', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGEERROR', err.message));
  await page.goto('http://localhost:3001/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(5000);
  const html = await page.content();
  console.log('HTML length', html.length);
  console.log('Visible text sample:', await page.innerText('body').then(t => t.slice(0, 500)).catch(e => e.message));
  await page.screenshot({ path: 'debug-home.png' });
  await browser.close();
})();
