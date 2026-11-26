/**
 * Diagnostic: reproduce the "admin login succeeds but dashboard navigation
 * fails" report across the served build (:3001) and the dev frontend (:3000).
 *
 * Read-only against the app: performs logins only, prints no credentials or
 * tokens — only booleans, roles, URLs, console errors and failed requests.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const seed = fs.readFileSync(
  path.join(__dirname, '../backend-express/src/scripts/seed.ts'),
  'utf8'
);
const PW = seed.match(/hashPassword\('([^']+)'\)/)[1];

const TARGETS = [
  { name: 'built-app /login (:3001)', url: 'http://localhost:3001/login' },
  { name: 'built-app /admin/login (:3001)', url: 'http://localhost:3001/admin/login' },
  { name: 'dev-frontend /login (:3000)', url: 'http://localhost:3000/login' },
];

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const results = [];

  for (const target of TARGETS) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200));
    });
    page.on('pageerror', (e) => consoleErrors.push('PAGEERROR: ' + String(e).slice(0, 250)));
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url().replace('http://localhost', '')}`);
    });

    try {
      await page.goto(target.url, { waitUntil: 'networkidle', timeout: 25000 });
      const emailInput = page.locator('input[type="email"]').first();
      const passInput = page.locator('input[type="password"]').first();
      await emailInput.fill('admin@skeystore.com');
      await passInput.fill(PW);
      await page.locator('button[type="submit"]').first().click();
      await page.waitForTimeout(4500);

      const finalUrl = page.url();
      const authState = await page.evaluate(() => {
        const out = {};
        const ba = localStorage.getItem('blinkit-auth');
        out.blinkitAuth = ba
          ? (() => {
              try {
                const p = JSON.parse(ba);
                return {
                  hasToken: !!((p.state || {}).token),
                  role: (p.state || {}).user ? p.state.user.role : undefined,
                  isAuthenticated: (p.state || {}).isAuthenticated,
                };
              } catch {
                return 'parse-error';
              }
            })()
          : null;
        out.legacyTokenPresent = !!localStorage.getItem('token');
        const u = localStorage.getItem('user');
        out.legacyUserRole = u
          ? (() => {
              try {
                return JSON.parse(u).role;
              } catch {
                return 'parse-error';
              }
            })()
          : null;
        return out;
      });
      const visibleText = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 220));

      results.push({
        target: target.name,
        finalUrl: finalUrl.replace('http://localhost', ''),
        authState,
        consoleErrors: consoleErrors.slice(0, 5),
        failedRequests: failedRequests.slice(0, 8),
        visibleText,
      });
    } catch (err) {
      results.push({ target: target.name, error: String(err).slice(0, 300), consoleErrors, failedRequests });
    }
    await context.close();
  }

  console.log(JSON.stringify(results, null, 1));
  await browser.close();
})();
