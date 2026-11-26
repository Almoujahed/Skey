/**
 * Skey data transfer objects.
 *
 * These types represent the data as it comes from the Skey PostgreSQL database.
 * When the real Skey schema is connected, update the mapping methods in the
 * repository implementations (src/repositories/skey/*.ts) to match the actual
 * column names and table structure.
 */

export interface SkeyCategory {
  id: string;
  parentId: string | null;
  name: string;
  nameAr: string | null;
  slug: string;
  description: string | null;
  descriptionAr: string | null;
  icon: string | null;
  imageUrl: string | null;
  bannerImageUrl: string | null;
  color: string | null;
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  isVisibleOnHome: boolean;
  productCount: number;
  metaTitle: string | null;
  metaDescription: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt: Date | string | null;
  children?: SkeyCategory[];
}

export interface SkeyProduct {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  nameAr: string | null;
  slug: string;
  description: string | null;
  descriptionAr: string | null;
  shortDescription: string | null;
  shortDescriptionAr: string | null;
  categoryId: string;
  subCategoryId: string | null;
  brandId: string | null;
  supplierId: string | null;
  basePrice: number;
  salePrice: number | null;
  costPrice: number | null;
  taxRate: number;
  taxAmount: number;
  weight: number | null;
  weightUnit: string;
  dimensions: Record<string, unknown> | null;
  unit: string;
  unitQuantity: number;
  minOrderQuantity: number;
  maxOrderQuantity: number;
  stockQuantity: number;
  lowStockThreshold: number;
  isInStock: boolean;
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isOrganic: boolean;
  isVegetarian: boolean;
  isGlutenFree: boolean;
  allergens: string[] | null;
  ingredients: string | null;
  ingredientsAr: string | null;
  nutritionFacts: Record<string, unknown> | null;
  storageInstructions: string | null;
  storageInstructionsAr: string | null;
  shelfLifeDays: number | null;
  originCountry: string | null;
  tags: string[] | null;
  metaTitle: string | null;
  metaDescription: string | null;
  averageRating: number;
  reviewCount: number;
  totalSold: number;
  viewCount: number;
  searchCount: number;
  metadata: Record<string, unknown> | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt: Date | string | null;
  // Related objects populated by the service when needed
  category?: any;
  brand?: any | null;
  images?: any[];
  variants?: any[];
}

export interface SkeyCustomer {
  id: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  displayName: string | null;
  avatarUrl: string | null;
  dateOfBirth: Date | string | null;
  gender: string | null;
  isActive: boolean;
  isVerified: boolean;
  lastLoginAt: Date | string | null;
  loginCount: number;
  preferredLanguage: string;
  preferredCurrency: string;
  timezone: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt: Date | string | null;
}

export interface SkeyInventoryItem {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  warehouseId: string | null;
  warehouseName: string | null;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  reorderLevel: number;
  reorderQuantity: number;
  location: string | null;
  batchNumber: string | null;
  expiryDate: Date | string | null;
  lastUpdated: Date | string;
}

export interface SkeyProductFilter {
  search?: string;
  category?: string;
  // categoryId filters by the category's real identifier. Unlike `category`
  // (whose meaning differs between the Skey and local paths), categoryId has
  // the same identifier semantics on both data sources.
  categoryId?: string;
  // categoryIds filters by a set of category identifiers (e.g. a group and
  // its child categories). Empty/undefined means no filter.
  categoryIds?: string[];
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  isNew?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Shipping company master data from the Skey ERP.
 * Populated only when the real Skey schema mapping is configured;
 * never sourced from Skey Store's local database.
 */
export interface SkeyShippingCompany {
  id: string;
  name: string;
  nameAr: string | null;
  code: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: Date | string | null;
  updatedAt: Date | string | null;
}

/**
 * Warehouse master data from the Skey ERP.
 * Stock per warehouse comes through SkeyInventoryItem (warehouseId/warehouseName).
 */
export interface SkeyWarehouse {
  id: string;
  name: string;
  code: string | null;
  location: string | null;
  isActive: boolean;
  createdAt: Date | string | null;
  updatedAt: Date | string | null;
}
