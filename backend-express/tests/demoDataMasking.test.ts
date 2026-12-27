/**
 * demoDataMasking — masks PII in customer-data JSON responses when
 * API_READ_ONLY=true, keeps every field present with plausible values (UI
 * keeps rendering), never touches catalog payloads, and is fully inert when
 * the flag is absent (production behavior).
 */

process.env.API_PREFIX = '/api/v1';

import express from 'express';
import http from 'http';
import { demoDataMasking, maskPayload } from '../src/middleware/demoDataMasking';

jest.setTimeout(60000);

const ORDER_PAYLOAD = {
  success: true,
  data: [
    {
      id: 'o1',
      orderNumber: 'ORD-1',
      total: 460,
      user: { firstName: 'Mohammed', lastName: 'Mojahed', email: 'mojahed@example.com', phone: '+966598754876' },
      address: {
        city: 'Addis Ababa',
        subCity: 'Bole',
        streetAddress: 'Bole Road 12',
        buildingName: 'Tower A',
        apartmentNumber: '101',
        postalCode: '1000',
        phone: '+251911000999',
        latitude: 9.0054,
        longitude: 38.7636,
      },
      items: [{ name: 'Fresh Fish', quantity: 2 }],
      notes: 'Call on arrival',
    },
  ],
  meta: { page: 1, total: 1, totalPages: 1 },
};

const CUSTOMER_PAYLOAD = {
  success: true,
  data: [
    { id: 'c1', firstName: 'Tigist', lastName: 'Bekele', email: 'tigist@realmail.com', phone: '+251911222333' },
  ],
};

const CATALOG_PAYLOAD = {
  success: true,
  data: [{ id: 'p1', name: 'Fresh Fish', description: 'Call on arrival', price: 120 }],
};

const app = express();
app.use('/api/v1', demoDataMasking);
app.get('/api/v1/admin/orders', (_req, res) => res.json(ORDER_PAYLOAD));
app.get('/api/v1/admin/customers', (_req, res) => res.json(CUSTOMER_PAYLOAD));
app.get('/api/v1/products', (_req, res) => res.json(CATALOG_PAYLOAD));

let server: http.Server;
let baseUrl = '';

beforeAll(async () => {
  server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

const getJson = async (path: string): Promise<any> => {
  const res = await fetch(`${baseUrl}${path}`);
  return { status: res.status, body: await res.json() };
};

describe('maskPayload (pure function)', () => {
  it('masks phones, emails, names, address fields and geo while keeping keys', () => {
    const masked = maskPayload(ORDER_PAYLOAD) as any;
    const order = masked.data[0];

    expect(order.orderNumber).toBe('ORD-1'); // business data untouched
    expect(order.total).toBe(460);
    expect(order.items[0].name).toBe('Fresh Fish');

    expect(order.user.phone).toBe('+••• ••• •••');
    expect(order.user.email).toBe('•••@example.com');
    expect(order.user.firstName).toBe('M.');
    expect(order.user.lastName).toBe('M.');

    expect(order.address.streetAddress).toBe('••••••');
    expect(order.address.buildingName).toBe('••••••');
    expect(order.address.apartmentNumber).toBe('••••••');
    expect(order.address.postalCode).toBe('••••••');
    expect(order.address.phone).toBe('+••• ••• •••');
    expect(order.address.latitude).toBe(0);
    expect(order.address.longitude).toBe(0);
    expect(order.address.city).toBe('Addis Ababa'); // city kept for UI realism
    expect(order.address.subCity).toBe('Bole');

    expect(order.notes).toBe('••••••');

    // structure preserved — same key set as the source
    expect(Object.keys(order.address).sort()).toEqual(Object.keys(ORDER_PAYLOAD.data[0].address).sort());
  });

  it('passes Date instances through untouched so timestamps survive JSON serialization', () => {
    const createdAt = new Date('2026-12-25T10:00:00.000Z');
    const masked = maskPayload({ createdAt, lastOrderAt: null, nested: { deliveredAt: createdAt } }) as any;
    expect(masked.createdAt).toBe(createdAt);
    expect(masked.lastOrderAt).toBeNull();
    expect(masked.nested.deliveredAt).toBe(createdAt);
  });
});

describe('demoDataMasking middleware with API_READ_ONLY=true', () => {
  beforeEach(() => {
    process.env.API_READ_ONLY = 'true';
  });
  afterEach(() => {
    delete process.env.API_READ_ONLY;
  });

  it('masks admin orders payloads', async () => {
    const { status, body } = await getJson('/api/v1/admin/orders');
    expect(status).toBe(200);
    const order = body.data[0];
    expect(order.user.phone).toBe('+••• ••• •••');
    expect(order.user.email).toBe('•••@example.com');
    expect(order.address.streetAddress).toBe('••••••');
  });

  it('masks admin customers payloads', async () => {
    const { body } = await getJson('/api/v1/admin/customers');
    const customer = body.data[0];
    expect(customer.phone).toBe('+••• ••• •••');
    expect(customer.email).toBe('•••@realmail.com');
    expect(customer.firstName).toBe('T.');
  });

  it('never masks catalog/product payloads', async () => {
    const { body } = await getJson('/api/v1/products');
    expect(body.data[0].description).toBe('Call on arrival');
    expect(body.data[0].name).toBe('Fresh Fish');
  });
});

describe('demoDataMasking inertness (production behavior)', () => {
  it('returns raw payloads when the flag is absent', async () => {
    delete process.env.API_READ_ONLY;
    const { body } = await getJson('/api/v1/admin/orders');
    const order = body.data[0];
    expect(order.user.phone).toBe('+966598754876');
    expect(order.user.email).toBe('mojahed@example.com');
    expect(order.address.streetAddress).toBe('Bole Road 12');
  });

  it('returns raw payloads for non-matching paths even with the flag on', async () => {
    process.env.API_READ_ONLY = 'true';
    const { body } = await getJson('/api/v1/products');
    expect(body.data[0].description).toBe('Call on arrival');
    delete process.env.API_READ_ONLY;
  });
});
