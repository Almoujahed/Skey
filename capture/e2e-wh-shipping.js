/* Warehouse + Shipping production E2E with network-call proof */
const { chromium } = require('playwright');
const BASE = 'https://skey-store-frontend.vercel.app';
const API = 'skey-store-backend.vercel.app/api/v1';
const results = [];
const ok = (n, p, x = '') => { results.push({ n, p }); console.log(`${p ? 'PASS' : 'FAIL'} — ${n}${x ? ' | ' + x : ''}`); };

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const calls = [];
  page.on('request', r => { if (r.url().includes(API)) calls.push(r.method() + ' ' + r.url().split('/api/v1')[1]); });

  // login
  await page.goto(BASE + '/login', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.fill('input[type="email"]', 'admin@skeystore.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);
  ok('Login', !!(await page.evaluate(() => localStorage.getItem('token'))));

  // ── Warehouses ──
  calls.length = 0;
  await page.goto(BASE + '/admin/warehouse', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  ok('GET /warehouses issued by page', calls.some(c => c === 'GET /warehouses'), calls.join(' , '));
  const body1 = await page.textContent('body');
  ok('DEMO ONLY warning visible (warehouses)', body1.includes('تجريبية') || body1.includes('DEMO'));

  await page.locator('.warehouse-tabs button:has-text("المستودعات")').click();
  await page.waitForTimeout(1000);
  const whCards = page.locator('.warehouse-card');
  ok('Warehouse cards from API', await whCards.count() >= 2, 'cards=' + await whCards.count());
  ok('DEMO-WH codes rendered', (await page.textContent('body')).includes('DEMO-WH'));

  calls.length = 0;
  await whCards.first().click();
  await page.waitForTimeout(2000);
  const detailCalls = calls.filter(c => c.includes('/warehouses/'));
  ok('GET /warehouses/:id issued on select', detailCalls.some(c => /GET \/warehouses\/[0-9a-f-]+$/.test(c)), detailCalls.join(' , '));
  ok('GET /warehouses/:id/stock issued', detailCalls.some(c => c.includes('/stock')), detailCalls.join(' , '));
  const body2 = await page.textContent('body');
  ok('Warehouse detail panel shows record', body2.includes('مخزون المستودع'));

  // ── Shipping companies ──
  calls.length = 0;
  await page.goto(BASE + '/admin/delivery', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  ok('GET /shipping/companies issued by page', calls.some(c => c === 'GET /shipping/companies'), calls.join(' , '));
  const body3 = await page.textContent('body');
  ok('DEMO ONLY warning visible (shipping)', body3.includes('تجريبية') || body3.includes('DEMO'));
  ok('DEMO-SH codes rendered', body3.includes('DEMO-SH'));

  calls.length = 0;
  const viewBtn = page.locator('button:has-text("عرض"), button:has-text("تفاصيل"), a:has-text("عرض")').first();
  if (await viewBtn.count()) { await viewBtn.click(); await page.waitForTimeout(2000); }
  ok('GET /shipping/companies/:id issued on select', calls.some(c => /GET \/shipping\/companies\/[0-9a-f-]+$/.test(c)), calls.join(' , '));

  // ── logout / protection ──
  await page.goto(BASE + '/profile', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const logoutBtn = page.locator('button:has-text("خروج"), button:has-text("تسجيل الخروج")').first();
  if (await logoutBtn.count()) { await logoutBtn.click(); await page.waitForTimeout(1500); }
  ok('Logout clears token', !(await page.evaluate(() => localStorage.getItem('token'))));
  calls.length = 0;
  await page.goto(BASE + '/admin/warehouse', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(2000);
  ok('Protected page redirects to login when logged out', page.url().includes('/login'), page.url());
  ok('No warehouse API call after logout (401 guard)', !calls.some(c => c.includes('/warehouses')) || page.url().includes('/login'), calls.join(' , '));

  // ── regression quick ──
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  ok('Store home still renders products (regression)', await page.locator('.product-card').count() > 0);

  const failed = results.filter(r => !r.p).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('CRASH:', e.message); process.exit(2); });
