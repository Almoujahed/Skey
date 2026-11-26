import { SkeyUnavailableError } from '../../utils/errors';

/**
 * Skey schema configuration.
 *
 * This is the only place you need to edit when the real Skey PostgreSQL schema
 * is connected. Update the table names and column names below to match the Skey
 * database, and the rest of the application will continue to work without
 * changing the architecture.
 *
 * IMPORTANT: The default table/column names below are PLACEHOLDERS. When the
 * official Skey schema is provided, override these values via environment
 * variables (SKEY_*_TABLE / SKEY_*_COL) or edit this file. Until then, the
 * Skey integration is NOT connected to real Skey data.
 */

/**
 * Set to true once the real Skey schema has been explicitly configured.
 * In production Skey mode (SKEY_MODE=skey), the application will refuse to
 * execute any Skey SQL until this flag is true and no placeholder defaults
 * remain in use. This prevents guessing or inventing real Skey table/column
 * names in production.
 */
export const SKEY_SCHEMA_CONFIRMED = process.env.SKEY_SCHEMA_CONFIRMED === 'true';

export const categoryTableConfig = {
  tableName: process.env.SKEY_CATEGORY_TABLE || 'categories',
  columns: {
    id: process.env.SKEY_CATEGORY_ID_COL || 'id',
    parentId: process.env.SKEY_CATEGORY_PARENT_ID_COL || 'parent_id',
    name: process.env.SKEY_CATEGORY_NAME_COL || 'name',
    nameAr: process.env.SKEY_CATEGORY_NAME_AR_COL || 'name_ar',
    slug: process.env.SKEY_CATEGORY_SLUG_COL || 'slug',
    description: process.env.SKEY_CATEGORY_DESCRIPTION_COL || 'description',
    descriptionAr: process.env.SKEY_CATEGORY_DESCRIPTION_AR_COL || 'description_ar',
    icon: process.env.SKEY_CATEGORY_ICON_COL || 'icon',
    imageUrl: process.env.SKEY_CATEGORY_IMAGE_URL_COL || 'image_url',
    bannerImageUrl: process.env.SKEY_CATEGORY_BANNER_IMAGE_URL_COL || 'banner_image_url',
    color: process.env.SKEY_CATEGORY_COLOR_COL || 'color',
    sortOrder: process.env.SKEY_CATEGORY_SORT_ORDER_COL || 'sort_order',
    isActive: process.env.SKEY_CATEGORY_IS_ACTIVE_COL || 'is_active',
    isFeatured: process.env.SKEY_CATEGORY_IS_FEATURED_COL || 'is_featured',
    isVisibleOnHome: process.env.SKEY_CATEGORY_IS_VISIBLE_ON_HOME_COL || 'is_visible_on_home',
    productCount: process.env.SKEY_CATEGORY_PRODUCT_COUNT_COL || 'product_count',
    metaTitle: process.env.SKEY_CATEGORY_META_TITLE_COL || 'meta_title',
    metaDescription: process.env.SKEY_CATEGORY_META_DESCRIPTION_COL || 'meta_description',
    createdAt: process.env.SKEY_CATEGORY_CREATED_AT_COL || 'created_at',
    updatedAt: process.env.SKEY_CATEGORY_UPDATED_AT_COL || 'updated_at',
    deletedAt: process.env.SKEY_CATEGORY_DELETED_AT_COL || 'deleted_at',
  },
};

export const productTableConfig = {
  tableName: process.env.SKEY_PRODUCT_TABLE || 'products',
  columns: {
    id: process.env.SKEY_PRODUCT_ID_COL || 'id',
    sku: process.env.SKEY_PRODUCT_SKU_COL || 'sku',
    barcode: process.env.SKEY_PRODUCT_BARCODE_COL || 'barcode',
    name: process.env.SKEY_PRODUCT_NAME_COL || 'name',
    nameAr: process.env.SKEY_PRODUCT_NAME_AR_COL || 'name_ar',
    slug: process.env.SKEY_PRODUCT_SLUG_COL || 'slug',
    description: process.env.SKEY_PRODUCT_DESCRIPTION_COL || 'description',
    descriptionAr: process.env.SKEY_PRODUCT_DESCRIPTION_AR_COL || 'description_ar',
    shortDescription: process.env.SKEY_PRODUCT_SHORT_DESCRIPTION_COL || 'short_description',
    shortDescriptionAr: process.env.SKEY_PRODUCT_SHORT_DESCRIPTION_AR_COL || 'short_description_ar',
    categoryId: process.env.SKEY_PRODUCT_CATEGORY_ID_COL || 'category_id',
    subCategoryId: process.env.SKEY_PRODUCT_SUB_CATEGORY_ID_COL || 'sub_category_id',
    brandId: process.env.SKEY_PRODUCT_BRAND_ID_COL || 'brand_id',
    supplierId: process.env.SKEY_PRODUCT_SUPPLIER_ID_COL || 'supplier_id',
    basePrice: process.env.SKEY_PRODUCT_BASE_PRICE_COL || 'base_price',
    salePrice: process.env.SKEY_PRODUCT_SALE_PRICE_COL || 'sale_price',
    costPrice: process.env.SKEY_PRODUCT_COST_PRICE_COL || 'cost_price',
    taxRate: process.env.SKEY_PRODUCT_TAX_RATE_COL || 'tax_rate',
    taxAmount: process.env.SKEY_PRODUCT_TAX_AMOUNT_COL || 'tax_amount',
    weight: process.env.SKEY_PRODUCT_WEIGHT_COL || 'weight',
    weightUnit: process.env.SKEY_PRODUCT_WEIGHT_UNIT_COL || 'weight_unit',
    dimensions: process.env.SKEY_PRODUCT_DIMENSIONS_COL || 'dimensions',
    unit: process.env.SKEY_PRODUCT_UNIT_COL || 'unit',
    unitQuantity: process.env.SKEY_PRODUCT_UNIT_QUANTITY_COL || 'unit_quantity',
    minOrderQuantity: process.env.SKEY_PRODUCT_MIN_ORDER_QUANTITY_COL || 'min_order_quantity',
    maxOrderQuantity: process.env.SKEY_PRODUCT_MAX_ORDER_QUANTITY_COL || 'max_order_quantity',
    stockQuantity: process.env.SKEY_PRODUCT_STOCK_QUANTITY_COL || 'stock_quantity',
    lowStockThreshold: process.env.SKEY_PRODUCT_LOW_STOCK_THRESHOLD_COL || 'low_stock_threshold',
    isInStock: process.env.SKEY_PRODUCT_IS_IN_STOCK_COL || 'is_in_stock',
    isActive: process.env.SKEY_PRODUCT_IS_ACTIVE_COL || 'is_active',
    isFeatured: process.env.SKEY_PRODUCT_IS_FEATURED_COL || 'is_featured',
    isNew: process.env.SKEY_PRODUCT_IS_NEW_COL || 'is_new',
    isOrganic: process.env.SKEY_PRODUCT_IS_ORGANIC_COL || 'is_organic',
    isVegetarian: process.env.SKEY_PRODUCT_IS_VEGETARIAN_COL || 'is_vegetarian',
    isGlutenFree: process.env.SKEY_PRODUCT_IS_GLUTEN_FREE_COL || 'is_gluten_free',
    allergens: process.env.SKEY_PRODUCT_ALLERGENS_COL || 'allergens',
    ingredients: process.env.SKEY_PRODUCT_INGREDIENTS_COL || 'ingredients',
    ingredientsAr: process.env.SKEY_PRODUCT_INGREDIENTS_AR_COL || 'ingredients_ar',
    nutritionFacts: process.env.SKEY_PRODUCT_NUTRITION_FACTS_COL || 'nutrition_facts',
    storageInstructions: process.env.SKEY_PRODUCT_STORAGE_INSTRUCTIONS_COL || 'storage_instructions',
    storageInstructionsAr: process.env.SKEY_PRODUCT_STORAGE_INSTRUCTIONS_AR_COL || 'storage_instructions_ar',
    shelfLifeDays: process.env.SKEY_PRODUCT_SHELF_LIFE_DAYS_COL || 'shelf_life_days',
    originCountry: process.env.SKEY_PRODUCT_ORIGIN_COUNTRY_COL || 'origin_country',
    tags: process.env.SKEY_PRODUCT_TAGS_COL || 'tags',
    metaTitle: process.env.SKEY_PRODUCT_META_TITLE_COL || 'meta_title',
    metaDescription: process.env.SKEY_PRODUCT_META_DESCRIPTION_COL || 'meta_description',
    averageRating: process.env.SKEY_PRODUCT_AVERAGE_RATING_COL || 'average_rating',
    reviewCount: process.env.SKEY_PRODUCT_REVIEW_COUNT_COL || 'review_count',
    totalSold: process.env.SKEY_PRODUCT_TOTAL_SOLD_COL || 'total_sold',
    viewCount: process.env.SKEY_PRODUCT_VIEW_COUNT_COL || 'view_count',
    searchCount: process.env.SKEY_PRODUCT_SEARCH_COUNT_COL || 'search_count',
    metadata: process.env.SKEY_PRODUCT_METADATA_COL || 'metadata',
    createdAt: process.env.SKEY_PRODUCT_CREATED_AT_COL || 'created_at',
    updatedAt: process.env.SKEY_PRODUCT_UPDATED_AT_COL || 'updated_at',
    deletedAt: process.env.SKEY_PRODUCT_DELETED_AT_COL || 'deleted_at',
  },
};

export const customerTableConfig = {
  tableName: process.env.SKEY_CUSTOMER_TABLE || 'customers',
  columns: {
    id: process.env.SKEY_CUSTOMER_ID_COL || 'id',
    email: process.env.SKEY_CUSTOMER_EMAIL_COL || 'email',
    phone: process.env.SKEY_CUSTOMER_PHONE_COL || 'phone',
    firstName: process.env.SKEY_CUSTOMER_FIRST_NAME_COL || 'first_name',
    lastName: process.env.SKEY_CUSTOMER_LAST_NAME_COL || 'last_name',
    displayName: process.env.SKEY_CUSTOMER_DISPLAY_NAME_COL || 'display_name',
    avatarUrl: process.env.SKEY_CUSTOMER_AVATAR_URL_COL || 'avatar_url',
    dateOfBirth: process.env.SKEY_CUSTOMER_DATE_OF_BIRTH_COL || 'date_of_birth',
    gender: process.env.SKEY_CUSTOMER_GENDER_COL || 'gender',
    isActive: process.env.SKEY_CUSTOMER_IS_ACTIVE_COL || 'is_active',
    isVerified: process.env.SKEY_CUSTOMER_IS_VERIFIED_COL || 'is_verified',
    lastLoginAt: process.env.SKEY_CUSTOMER_LAST_LOGIN_AT_COL || 'last_login_at',
    loginCount: process.env.SKEY_CUSTOMER_LOGIN_COUNT_COL || 'login_count',
    preferredLanguage: process.env.SKEY_CUSTOMER_PREFERRED_LANGUAGE_COL || 'preferred_language',
    preferredCurrency: process.env.SKEY_CUSTOMER_PREFERRED_CURRENCY_COL || 'preferred_currency',
    timezone: process.env.SKEY_CUSTOMER_TIMEZONE_COL || 'timezone',
    metadata: process.env.SKEY_CUSTOMER_METADATA_COL || 'metadata',
    createdAt: process.env.SKEY_CUSTOMER_CREATED_AT_COL || 'created_at',
    updatedAt: process.env.SKEY_CUSTOMER_UPDATED_AT_COL || 'updated_at',
    deletedAt: process.env.SKEY_CUSTOMER_DELETED_AT_COL || 'deleted_at',
  },
};

export const inventoryTableConfig = {
  tableName: process.env.SKEY_INVENTORY_TABLE || 'inventory',
  columns: {
    id: process.env.SKEY_INVENTORY_ID_COL || 'id',
    productId: process.env.SKEY_INVENTORY_PRODUCT_ID_COL || 'product_id',
    sku: process.env.SKEY_INVENTORY_SKU_COL || 'sku',
    productName: process.env.SKEY_INVENTORY_PRODUCT_NAME_COL || 'product_name',
    warehouseId: process.env.SKEY_INVENTORY_WAREHOUSE_ID_COL || 'warehouse_id',
    warehouseName: process.env.SKEY_INVENTORY_WAREHOUSE_NAME_COL || 'warehouse_name',
    quantity: process.env.SKEY_INVENTORY_QUANTITY_COL || 'quantity',
    reservedQuantity: process.env.SKEY_INVENTORY_RESERVED_QUANTITY_COL || 'reserved_quantity',
    availableQuantity: process.env.SKEY_INVENTORY_AVAILABLE_QUANTITY_COL || 'available_quantity',
    reorderLevel: process.env.SKEY_INVENTORY_REORDER_LEVEL_COL || 'reorder_level',
    reorderQuantity: process.env.SKEY_INVENTORY_REORDER_QUANTITY_COL || 'reorder_quantity',
    location: process.env.SKEY_INVENTORY_LOCATION_COL || 'location',
    batchNumber: process.env.SKEY_INVENTORY_BATCH_NUMBER_COL || 'batch_number',
    expiryDate: process.env.SKEY_INVENTORY_EXPIRY_DATE_COL || 'expiry_date',
    lastUpdated: process.env.SKEY_INVENTORY_LAST_UPDATED_COL || 'last_updated',
  },
};

export const shippingCompanyTableConfig = {
  tableName: process.env.SKEY_SHIPPING_COMPANY_TABLE || 'shipping_companies',
  envKey: 'SKEY_SHIPPING_COMPANY_TABLE',
  columns: {
    id: process.env.SKEY_SHIPPING_COMPANY_ID_COL || 'id',
    name: process.env.SKEY_SHIPPING_COMPANY_NAME_COL || 'name',
    nameAr: process.env.SKEY_SHIPPING_COMPANY_NAME_AR_COL || 'name_ar',
    code: process.env.SKEY_SHIPPING_COMPANY_CODE_COL || 'code',
    phone: process.env.SKEY_SHIPPING_COMPANY_PHONE_COL || 'phone',
    isActive: process.env.SKEY_SHIPPING_COMPANY_IS_ACTIVE_COL || 'is_active',
    createdAt: process.env.SKEY_SHIPPING_COMPANY_CREATED_AT_COL || 'created_at',
    updatedAt: process.env.SKEY_SHIPPING_COMPANY_UPDATED_AT_COL || 'updated_at',
  },
};

export const warehouseTableConfig = {
  tableName: process.env.SKEY_WAREHOUSE_TABLE || 'warehouses',
  envKey: 'SKEY_WAREHOUSE_TABLE',
  columns: {
    id: process.env.SKEY_WAREHOUSE_ID_COL || 'id',
    name: process.env.SKEY_WAREHOUSE_NAME_COL || 'name',
    code: process.env.SKEY_WAREHOUSE_CODE_COL || 'code',
    location: process.env.SKEY_WAREHOUSE_LOCATION_COL || 'location',
    isActive: process.env.SKEY_WAREHOUSE_IS_ACTIVE_COL || 'is_active',
    createdAt: process.env.SKEY_WAREHOUSE_CREATED_AT_COL || 'created_at',
    updatedAt: process.env.SKEY_WAREHOUSE_UPDATED_AT_COL || 'updated_at',
  },
};

// ──────────────────────────────────────────────────────────────────────────
// Identifier validation
//
// Table and column names are interpolated into SQL, so they may only come
// from configuration/environment — never from HTTP requests or user input.
// Every configured identifier must match this strict pattern before use.
// ──────────────────────────────────────────────────────────────────────────

const IDENTIFIER_PATTERN = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

export function isValidSqlIdentifier(value: unknown): value is string {
  return typeof value === 'string' && IDENTIFIER_PATTERN.test(value);
}

interface SchemaTableConfig {
  tableName: string;
  columns: Record<string, string>;
}

/**
 * Returns true only when every configured table/column identifier is present
 * and strictly valid. Used as a safety gate before any SQL is executed.
 */
export function isSchemaConfigValid(config: SchemaTableConfig): boolean {
  if (!isValidSqlIdentifier(config.tableName)) return false;
  return Object.values(config.columns).every(isValidSqlIdentifier);
}

/**
 * Returns true only when a domain's mapping was explicitly provided via
 * environment variables (placeholder defaults do not count) and every
 * identifier is valid. Domains gated this way never run SQL against
 * unconfirmed placeholder schema.
 */
export function isDomainMappingConfigured(config: SchemaTableConfig & { envKey: string }): boolean {
  const explicitTable = process.env[config.envKey];
  if (!explicitTable || !isValidSqlIdentifier(explicitTable)) return false;
  return isSchemaConfigValid(config);
}

/**
 * Logs a one-time warning when the Skey schema is using placeholder defaults.
 * Call this once after the Skey connection is initialized.
 */
let schemaWarningLogged = false;
export function logSchemaPlaceholderWarning(): void {
  if (schemaWarningLogged) return;
  schemaWarningLogged = true;

  const report = getSchemaReadinessReport();

  if (!report.confirmed) {
    console.warn(
      '⚠️  SkeyRepository is using placeholder schema defaults. Set SKEY_*_TABLE and SKEY_*_COL environment variables to map to the real Skey PostgreSQL schema.'
    );
  }
}

/**
 * Reports which Skey schema items are still using placeholder defaults.
 * Returns a human-readable list suitable for error messages.
 */
export function getSchemaReadinessReport(): {
  confirmed: boolean;
  unconfirmedItems: string[];
} {
  const unconfirmedItems: string[] = [];

  const tables = [
    { env: 'SKEY_CATEGORY_TABLE', name: 'categories' },
    { env: 'SKEY_PRODUCT_TABLE', name: 'products' },
    { env: 'SKEY_CUSTOMER_TABLE', name: 'customers' },
    { env: 'SKEY_INVENTORY_TABLE', name: 'inventory' },
    { env: 'SKEY_SHIPPING_COMPANY_TABLE', name: 'shipping companies' },
    { env: 'SKEY_WAREHOUSE_TABLE', name: 'warehouses' },
  ];

  for (const table of tables) {
    if (!process.env[table.env]) {
      unconfirmedItems.push(`${table.env} (real ${table.name} table name)`);
    }
  }

  // When the schema is not explicitly confirmed, report the confirmation flag
  // itself as missing so operators know exactly why Skey is unavailable.
  if (!SKEY_SCHEMA_CONFIRMED) {
    unconfirmedItems.push('SKEY_SCHEMA_CONFIRMED=true');
  }

  return {
    confirmed: SKEY_SCHEMA_CONFIRMED && unconfirmedItems.length === 0,
    unconfirmedItems,
  };
}

/**
 * Throws SkeyUnavailableError with the exact missing schema information.
 * Call this in production Skey mode before executing any Skey SQL.
 */
export function assertSkeySchemaReady(): void {
  const report = getSchemaReadinessReport();
  if (!report.confirmed) {
    throw new SkeyUnavailableError(
      `Skey schema is not configured. The following real schema information is required before Skey can be used as the source of truth: ${report.unconfirmedItems.join('; ')}`
    );
  }
}
