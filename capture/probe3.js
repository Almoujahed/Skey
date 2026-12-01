const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  let captured = [];
  await page.route('**/api/v1/**', async (route) => {
    const r = route.request();
    if (['POST', 'PUT', 'PATCH'].includes(r.method()) && !r.url().includes('/auth/')) {
      captured.push({ m: r.method(), u: r.url().replace('http://localhost:3001', ''), body: r.postData() });
      await route.abort();
    } else await route.continue();
  });
  await page.goto('http://localhost:3001/admin/login', { waitUntil: 'networkidle', timeout: 30000 });
  const demoBtn = page.getByRole('button', { name: /Demo Admin/i });
  if (await demoBtn.count()) { await demoBtn.first().click(); await page.waitForTimeout(3000); }
  await page.goto('http://localhost:3001/admin/products', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1200);

  const allBtns = page.locator('button, [role="button"]');
  const n = await allBtns.count();
  console.log('total clickable elements:', n);
  for (let i = 0; i < n; i++) {
    const el = allBtns.nth(i);
    const html = (await el.innerHTML().catch(() => '')).slice(0, 60);
    const visible = await el.isVisible().catch(() => false);
    if (!visible) continue;
    if (/svg|\+/.test(html) || (await el.innerText().catch(() => '')).trim() === '') {
      console.log(`clicking icon-button[${i}]:`, html.replace(/\s+/g, ' '));
      await el.click().catch(() => {});
      await page.waitForTimeout(700);
      const dialog = page.locator('[role="dialog"] form, form');
      const dc = await dialog.count();
      if (dc > 0) {
        const inputs = await dialog.first().locator('input, select').count();
        console.log('  → FORM OPENED with fields:', inputs);
        // dump the category select values
        const sel = dialog.first().locator('select');
        for (let s = 0; s < await sel.count(); s++) {
          const opts = await sel.nth(s).locator('option').evaluateAll(os => os.map(o => `${o.value}=${o.textContent.trim().slice(0,15)}`));
          console.log('  select options:', opts.slice(0, 6).join(' | '));
        }
        break;
      }
    }
  }
  console.log('mutation requests captured:', JSON.stringify(captured.slice(0, 4), null, 1));
  await browser.close();
})();
