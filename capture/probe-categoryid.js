const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  let captured = null;
  await page.route('**/api/v1/products*', async (route) => {
    const req = route.request();
    if (req.method() === 'POST' || req.method() === 'PUT') {
      captured = { method: req.method(), url: req.url(), payload: req.postData() };
      await route.abort(); // READ-ONLY: never reaches the server
    } else {
      await route.continue();
    }
  });

  // Login via demo admin
  await page.goto('http://localhost:3001/admin/login', { waitUntil: 'networkidle', timeout: 30000 });
  const demoBtn = page.getByRole('button', { name: /Demo Admin/i });
  if (await demoBtn.count()) { await demoBtn.first().click(); await page.waitForTimeout(3000); }

  await page.goto('http://localhost:3001/admin/products', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  // Find and click the add-product button
  const addBtn = page.getByRole('button', { name: /add|إضافة|new|جديد|create/i }).first();
  if (await addBtn.count()) { await addBtn.click(); await page.waitForTimeout(1200); }

  // Fill the form best-effort
  const selects = page.locator('form select, [role="dialog"] select, select');
  const n = await selects.count();
  console.log('selects found:', n);
  for (let i = 0; i < Math.min(n, 12); i++) {
    const opts = await selects.nth(i).locator('option').allTextContents();
    if (opts.length > 1) {
      const val = await selects.nth(i).locator('option').nth(1).getAttribute('value');
      await selects.nth(i).selectOption({ index: 1 });
      console.log(`select[${i}] options:`, opts.slice(0,5).join(' | '), '-> picked value:', val);
    }
  }
  const inputs = page.locator('form input:not([type=hidden]), [role="dialog"] input:not([type=hidden])');
  const ni = await inputs.count();
  console.log('inputs found:', ni);
  for (let i = 0; i < Math.min(ni, 20); i++) {
    const ph = await inputs.nth(i).getAttribute('placeholder').catch(() => null);
    const type = await inputs.nth(i).getAttribute('type').catch(() => 'text');
    if (type === 'text' || type === 'number') {
      await inputs.nth(i).fill('1').catch(() => {});
    }
    if (ph) console.log(`input[${i}] type=${type} placeholder="${ph}"`);
  }

  const saveBtn = page.getByRole('button', { name: /save|حفظ|submit|إنشاء|create/i }).first();
  if (await saveBtn.count()) { await saveBtn.click(); await page.waitForTimeout(2500); }

  console.log('CAPTURED REQUEST:', captured ? JSON.stringify(captured, null, 1) : 'NONE (form not submitted or different endpoint)');
  await browser.close();
})();
