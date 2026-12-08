/**
 * Route-level method tests: POST on the public categories collection must
 * fail loudly (405) instead of silently returning the read list — the old
 * behavior faked creation success and misled API consumers.
 */

process.env.DB_TYPE = 'sqlite';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'category-method-test-secret';
process.env.VERCEL = '1'; // importing server.ts must not start a listener

const http = require('http');
const { AppDataSource } = require('../src/config/database');

let server: any;
let port: number;

beforeAll(async () => {
  await AppDataSource.initialize();
  const app = require('../src/server').default;
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  port = server.address().port;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  await AppDataSource.destroy();
});

describe('POST /api/v1/categories (public collection)', () => {
  test('returns 405 METHOD_NOT_ALLOWED and points to the admin endpoint', async () => {
    const res = await fetch(`http://127.0.0.1:${port}/api/v1/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Should Not Create' }),
    });

    expect(res.status).toBe(405);
    const json: any = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('METHOD_NOT_ALLOWED');
    expect(json.error.message).toContain('/api/v1/admin/categories');
  });

  test('does not create anything (fake-success regression guard)', async () => {
    await fetch(`http://127.0.0.1:${port}/api/v1/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ghost Category' }),
    });

    const list = await fetch(`http://127.0.0.1:${port}/api/v1/categories`).then((r) => r.json());
    expect(JSON.stringify(list)).not.toContain('Ghost Category');
  });

  test('GET /api/v1/categories keeps working unchanged', async () => {
    const res = await fetch(`http://127.0.0.1:${port}/api/v1/categories`);
    expect(res.status).toBe(200);
    const json: any = await res.json();
    expect(json.success).toBe(true);
    expect(Array.isArray(json.data)).toBe(true);
  });

  test('GET /health keeps working (server import sanity)', async () => {
    const res = await fetch(`http://127.0.0.1:${port}/health`);
    expect(res.status).toBe(200);
  });
});
export {};
