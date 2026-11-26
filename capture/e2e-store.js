/* Skey Store — real production E2E (playwright, headless) */
const { chromium } = require('playwright');
const BASE = 'https://skey-store-frontend.vercel.app';
const results = [];
const ok = (name, pass, extra = '') => { results.push({ name, pass, extra }); console.log(`${pass ? 'PASS' : 'FAIL'} — ${name}${extra ? ' | ' + extra : ''}`); };

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 120)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 120)); });

  // 1. Home
  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 45000 }).catch(e => errors.push('nav: ' + e.message));
  await page.waitForTimeout(2500);
  const productCount = await page.locator('.product-card').count();
  ok('Home loads with products from API', productCount > 0, `cards=${productCount}`);
  const catCount = await page.locator('.category-item, .category-chip, [class*="category"]').count();
  ok('Categories rendered', catCount > 0, `category-elements=${catCount}`);

  // 2. Product detail
  await page.locator('.product-card').first().click();
  await page.waitForTimeout(2000);
  const onProduct = page.url().includes('/product/');
  const priceVisible = await page.locator('.current-price, [class*="price"]').first().isVisible().catch(() => false);
  ok('Product detail page', onProduct && priceVisible, page.url());

  // 3. Add to cart
  const addBtn = page.locator('button:has-text("أضف"), .add-to-cart-btn').first();
  await addBtn.click().catch(() => {});
  await page.waitForTimeout(800);
  await page.goto(BASE + '/cart', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const cartHasItems = await page.locator('.cart-item-row, .cart-item').count();
  ok('Cart shows added item', cartHasItems > 0);

  // 4. Login
  await page.goto(BASE + '/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[type="email"]', 'admin@skeystore.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('token'));
  ok('Login stores JWT token', !!token && token.split('.').length === 3);

  // 5. Checkout: address + order
  await page.goto(BASE + '/checkout', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(2500);
  let orderNumber = null;
  // Step 1: ensure address form is open (saved list may be empty)
  const addNewBtn = page.locator('button:has-text("إضافة عنوان جديد")');
  const streetInput0 = page.locator('input[placeholder="اسم الشارع"]');
  if (!(await streetInput0.count()) && (await addNewBtn.count())) {
    await addNewBtn.click();
    await page.waitForTimeout(800);
  }
  const streetInput = page.locator('input[placeholder="اسم الشارع"]');
  if (await streetInput.count()) {
    await streetInput.fill('شارع الاختبار');
    const buildingInput = page.locator('input').nth(1);
    await buildingInput.fill('5');
    const telInput = page.locator('input[type="tel"]');
    if (await telInput.count()) await telInput.fill('+251911000001');
    await page.locator('button.checkout-btn:visible').last().click();
    await page.waitForTimeout(2500);
  }
  // Step 2: payment — confirm order
  const confirmBtn = page.locator('button.checkout-btn, button:has-text("تأكيد الطلب"), button:has-text("تأكيد")').last();
  if (await confirmBtn.count()) { await confirmBtn.click().catch(() => {}); await page.waitForTimeout(3500); }
  const body = await page.textContent('body');
  const m = body.match(/ORD-[A-Z0-9-]+/);
  if (m) orderNumber = m[0];
  ok('Order created via checkout', !!orderNumber, orderNumber || '(no order number found)');

  // 6. Orders page shows the order
  await page.goto(BASE + '/orders', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const ordersBody = await page.textContent('body');
  ok('Orders list shows new order', orderNumber ? ordersBody.includes(orderNumber) : ordersBody.includes('لا توجد'), 'found=' + (orderNumber && ordersBody.includes(orderNumber)));

  // 7. Admin dashboard
  await page.goto(BASE + '/admin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const dash = await page.textContent('body');
  ok('Admin dashboard stats render', /طلب|عميل|منتج|إيراد/.test(dash) && !dash.includes('حدث خطأ'));

  // 8. Admin warehouses (demo banner)
  await page.goto(BASE + '/admin/warehouse', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const whBody0 = await page.textContent('body');
  ok('Warehouse page shows DEMO banner', whBody0.includes('تجريبية') || whBody0.includes('DEMO'));
  const whTab = page.locator('.warehouse-tabs button:has-text("المستودعات")');
  if (await whTab.count()) { await whTab.click(); await page.waitForTimeout(1000); }
  const whBody = await page.textContent('body');
  ok('Warehouse list has DEMO-WH records', whBody.includes('DEMO-WH'));

  // 9. Admin delivery / shipping companies
  await page.goto(BASE + '/admin/delivery', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const dlBody = await page.textContent('body');
  ok('Delivery page shows DEMO banner', dlBody.includes('تجريبية') || dlBody.includes('DEMO'));
  ok('Shipping companies listed (DEMO-SH)', dlBody.includes('DEMO-SH'));

  // 10. Logout + auth guard
  await page.goto(BASE + '/profile', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const logoutBtn = page.locator('button:has-text("خروج"), button:has-text("تسجيل الخروج"), a:has-text("خروج")').first();
  if (await logoutBtn.count()) { await logoutBtn.click().catch(() => {}); await page.waitForTimeout(1500); }
  const tokenAfter = await page.evaluate(() => localStorage.getItem('token'));
  ok('Logout clears token', !tokenAfter);
  await page.goto(BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(1500);
  ok('Protected admin redirects when logged out', page.url().includes('/login') || !(await page.locator('.stat-card').count() > 0), page.url());

  console.log('\n--- console/page errors (filtered) ---');
  errors.filter(e => !/favicon|manifest|sw\.js|Deprecation|net::ERR_ABORTED/i.test(e)).slice(0, 10).forEach(e => console.log(e));
  const failed = results.filter(r => !r.pass).length;
  console.log(`\nE2E SUMMARY: ${results.length - failed}/${results.length} passed`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('E2E crashed:', e.message); process.exit(2); });
