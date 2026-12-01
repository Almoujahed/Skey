const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto('http://localhost:3001/admin/login', { waitUntil: 'networkidle', timeout: 30000 });
  const demoBtn = page.getByRole('button', { name: /Demo Admin/i });
  if (await demoBtn.count()) { await demoBtn.first().click(); await page.waitForTimeout(3000); }
  await page.goto('http://localhost:3001/admin/products', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  const buttons = await page.getByRole('button').all();
  console.log('all buttons:');
  for (const b of buttons.slice(0, 25)) {
    const t = (await b.innerText().catch(() => '')).trim().slice(0, 40);
    const aria = await b.getAttribute('aria-label').catch(() => '');
    if (t || aria) console.log(' -', JSON.stringify(t), aria ? `aria="${aria}"` : '');
  }
  // try edit (pencil) icon on first row
  const row = page.locator('table tbody tr, [role="row"]').first();
  if (await row.count()) {
    await row.click();
    await page.waitForTimeout(1200);
    const dialog = page.locator('[role="dialog"], form');
    console.log('form fields after row click:', await dialog.locator('input, select').count());
    const selects = dialog.locator('select');
    const sn = await selects.count();
    for (let i = 0; i < sn; i++) {
      const val = await selects.nth(i).inputValue().catch(() => null);
      const opts = (await selects.nth(i).locator('option').allTextContents()).slice(0,4);
      console.log(`form select[${i}] current="${val}" options:`, opts.join('|'));
    }
  }
  await browser.close();
})();
