import type { SkeyInventoryItem, SkeyShippingCompany, SkeyWarehouse } from '../types/skey';

/**
 * DEMO catalog — isolated demonstration data.
 *
 * These records exist ONLY so consultants can exercise the Shipping Company
 * and Warehouse API contracts before the official Skey ERP schema is
 * provided. They are NOT real Skey ERP records and must never be presented
 * as such. They are served only when SKEY_DEMO_DATA=true and the real Skey
 * mapping is unavailable; `available` stays false and every response carries
 * a demo marker plus DEMO_DATA_NOTICE.
 *
 * IDs are fixed, syntactically-valid UUIDs in an obviously synthetic range
 * (00000000-...) so they can never collide with real records.
 */

export const DEMO_DATA_NOTICE =
  'DEMO DATA — NOT REAL SKEY DATA. Real Skey mapping is not configured.';

export const DEMO_WAREHOUSES: SkeyWarehouse[] = [
  {
    id: '00000000-0000-4000-8000-0000000000d1',
    name: 'Skey Store Main Demo Warehouse',
    code: 'DEMO-WH-001',
    location: 'Demo Central Warehouse',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-0000000000d2',
    name: 'Skey Store Beauty Demo Warehouse',
    code: 'DEMO-WH-002',
    location: 'Demo Beauty Distribution Warehouse',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export const DEMO_SHIPPING_COMPANIES: SkeyShippingCompany[] = [
  {
    id: '00000000-0000-4000-8000-0000000000e1',
    name: 'Demo Express',
    nameAr: 'ديمو إكسبريس',
    code: 'DEMO-SH-001',
    phone: '+967700000001',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-0000000000e2',
    name: 'Skey Demo Delivery',
    nameAr: 'سكي ديمو للتوصيل',
    code: 'DEMO-SH-002',
    phone: '+967700000002',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-0000000000e3',
    name: 'Demo Fast Logistics',
    nameAr: 'ديمو لوجستيك السريعة',
    code: 'DEMO-SH-003',
    phone: '+967700000003',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

const demoStock: Record<string, SkeyInventoryItem[]> = {
  '00000000-0000-4000-8000-0000000000d1': [
    {
      id: 'demo-inv-001',
      productId: '00000000-0000-4000-8000-0000000000c1',
      sku: 'DEMO-SKU-001',
      productName: 'Demo Product A',
      warehouseId: '00000000-0000-4000-8000-0000000000d1',
      warehouseName: 'Skey Store Main Demo Warehouse',
      quantity: 120,
      reservedQuantity: 5,
      availableQuantity: 115,
      reorderLevel: 20,
      reorderQuantity: 50,
      location: 'DEMO-A-01',
      batchNumber: 'DEMO-BATCH-1',
      expiryDate: null,
      lastUpdated: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'demo-inv-002',
      productId: '00000000-0000-4000-8000-0000000000c2',
      sku: 'DEMO-SKU-002',
      productName: 'Demo Product B',
      warehouseId: '00000000-0000-4000-8000-0000000000d1',
      warehouseName: 'Skey Store Main Demo Warehouse',
      quantity: 60,
      reservedQuantity: 0,
      availableQuantity: 60,
      reorderLevel: 10,
      reorderQuantity: 30,
      location: 'DEMO-A-02',
      batchNumber: 'DEMO-BATCH-1',
      expiryDate: null,
      lastUpdated: '2026-01-01T00:00:00.000Z',
    },
  ],
  '00000000-0000-4000-8000-0000000000d2': [
    {
      id: 'demo-inv-003',
      productId: '00000000-0000-4000-8000-0000000000c3',
      sku: 'DEMO-SKU-003',
      productName: 'Demo Beauty Product',
      warehouseId: '00000000-0000-4000-8000-0000000000d2',
      warehouseName: 'Skey Store Beauty Demo Warehouse',
      quantity: 45,
      reservedQuantity: 3,
      availableQuantity: 42,
      reorderLevel: 15,
      reorderQuantity: 25,
      location: 'DEMO-B-01',
      batchNumber: 'DEMO-BATCH-2',
      expiryDate: null,
      lastUpdated: '2026-01-01T00:00:00.000Z',
    },
  ],
};

export function findDemoWarehouse(id: string): SkeyWarehouse | null {
  return DEMO_WAREHOUSES.find((warehouse) => warehouse.id === id) ?? null;
}

export function findDemoShippingCompany(id: string): SkeyShippingCompany | null {
  return DEMO_SHIPPING_COMPANIES.find((company) => company.id === id) ?? null;
}

export function getDemoWarehouseStock(warehouseId: string): SkeyInventoryItem[] {
  return demoStock[warehouseId] ?? [];
}

export function isDemoDataEnabled(): boolean {
  return process.env.SKEY_DEMO_DATA === 'true';
}
