/**
 * Acceptance tests: authentication, role-based redirect, dashboard guards.
 *
 * Live against the dev frontend (:3000, fix target) and the served build
 * (:3001, must remain unaffected). Creates ONE disposable customer account
 * via the public register API (dev DB only) because no customer credentials
 * are available; prints no passwords or tokens.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const seed = fs.readFileSync(
  path.join(__dirname, '../backend-express/src/scripts/seed.ts'),
  'utf8'
);
const ADMIN_PW = seed.match(/hashPassword\('([^']+)'\)/)[1];
const API = 'http://localhost:3001/api/v1';
const CUSTOMER = {
  email: `phase3.customer.${Date.now()}@test.com`,
  password: crypto.randomBytes(12).toString('hex') + 'Aa1!',
};

const results = [];
const record = (name, pass, detail = '') =>
  results.push({ name, pass: !!pass, detail });

async function apiPost(pathname, body, token) {
  const res = await fetch(`${API}${pathname}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch { /* ignore */ }
  return { status: res.status, json };
}

async function loginViaUi(browser, base, email, password) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(String(e).slice(0, 200)));
  await page.goto(`${base}/login`, { waitUntil: 'networkidle', timeout: 25000 });
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(4000);
  return { context, page, consoleErrors };
}

(async () => {
  // --- Prepare customer account (dev only, via public register API) ---
  const reg = await apiPost('/auth/register', {
    email: CUSTOMER.email,
    password: CUSTOMER.password,
    firstName: 'Phase3',
    lastName: 'Customer',
  });
  record('setup: register disposable customer (dev)', reg.status === 201 || reg.status === 200, `HTTP ${reg.status}`);

  // --- Backend authorization checks ---
  const noTok = await fetch(`${API}/admin/dashboard/stats`);
  record('backend: no token -> admin API rejected (401)', noTok.status === 401, `HTTP ${noTok.status}`);

  const custLogin = await apiPost('/auth/login', { email: CUSTOMER.email, password: CUSTOMER.password });
  const custTok = custLogin.json?.data?.token;
  record('backend: customer login via API', custLogin.status === 200 && !!custTok, `HTTP ${custLogin.status}, role=${custLogin.json?.data?.user?.role}`);
  if (custTok) {
    const forbidden = await fetch(`${API}/admin/dashboard/stats`, { headers: { Authorization: `Bearer ${custTok}` } });
    record('backend: customer token on admin API -> 403', forbidden.status === 403, `HTTP ${forbidden.status}`);
  }

  const badLogin = await apiPost('/auth/login', { email: 'admin@skeystore.com', password: 'wrong-password-000' });
  record('backend: wrong password rejected (401, generic message)', badLogin.status === 401 && badLogin.json?.error?.message === 'Invalid credentials', `HTTP ${badLogin.status}`);

  const browser = await chromium.launch({ channel: 'msedge' });

  // --- UI: admin login -> /admin (dev frontend) ---
  {
    const { context, page, consoleErrors } = await loginViaUi(browser, 'http://localhost:3000', 'admin@skeystore.com', ADMIN_PW);
    record('dev UI: admin login lands on /admin', page.url().endsWith(':3000/admin'), page.url());
    const sidebars = await page.locator('.admin-sidebar').count();
    record('dev UI: admin dashboard renders single layout (no duplicate sidebar)', sidebars === 1, `sidebar count=${sidebars}`);
    record('dev UI: no page errors after admin login', consoleErrors.length === 0, consoleErrors.join(' | '));

    // reload persistence: must stay on /admin (no bounce to /login)
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    record('dev UI: reload on /admin keeps session (no bounce)', page.url().endsWith(':3000/admin'), page.url());

    // logout regression: clear auth like Profile logout does, then guard must block
    await page.evaluate(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); });
    await page.goto('http://localhost:3000/admin', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    record('dev UI: after logout, /admin redirects to /login', page.url().includes('/login'), page.url());
    await context.close();
  }

  // --- UI: customer login -> / and blocked from /admin (dev frontend) ---
  {
    const { context, page } = await loginViaUi(browser, 'http://localhost:3000', CUSTOMER.email, CUSTOMER.password);
    record('dev UI: customer login lands on / (home)', page.url().endsWith(':3000/'), page.url());
    await page.goto('http://localhost:3000/admin', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    record('dev UI: customer opening /admin is redirected to /', page.url().endsWith(':3000/'), page.url());
    await context.close();
  }

  // --- UI: anonymous /admin -> /login (dev frontend) ---
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('http://localhost:3000/admin', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    record('dev UI: anonymous /admin redirects to /login', page.url().includes('/login'), page.url());

    // store regression: home renders products
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    const productCards = await page.locator('.product-card, [class*="product"]').count();
    record('dev UI: store home still renders products (regression)', productCards > 0, `cards=${productCards}`);

    // wrong password stays on /login with error
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle' });
    await page.locator('input[type="email"]').first().fill('admin@skeystore.com');
    await page.locator('input[type="password"]').first().fill('wrong-password-000');
    await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(2500);
    const errVisible = await page.locator('.error-message').count();
    record('dev UI: wrong password shows error and stays on /login', page.url().includes('/login') && errVisible > 0, page.url());
    await context.close();
  }

  // --- Built app (:3001) must remain unaffected ---
  {
    const { context, page } = await loginViaUi(browser, 'http://localhost:3001', 'admin@skeystore.com', ADMIN_PW);
    record('built app: admin login still lands on /admin', page.url().endsWith(':3001/admin'), page.url());
    await context.close();
  }

  await browser.close();

  const passed = results.filter((r) => r.pass).length;
  console.log(JSON.stringify({ passed, total: results.length, results }, null, 1));
  process.exit(passed === results.length ? 0 : 1);
})();
