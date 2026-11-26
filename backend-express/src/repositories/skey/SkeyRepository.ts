import type { DataSource } from 'typeorm';
import {
  categoryTableConfig,
  productTableConfig,
  customerTableConfig,
  inventoryTableConfig,
  shippingCompanyTableConfig,
  warehouseTableConfig,
  isSchemaConfigValid,
  logSchemaPlaceholderWarning,
} from './skeySchemaConfig';
import type {
  SkeyCategory,
  SkeyCustomer,
  SkeyInventoryItem,
  SkeyProduct,
  SkeyProductFilter,
  SkeyShippingCompany,
  SkeyWarehouse,
} from '../../types/skey';

/**
 * SkeyRepository is the single access layer to the Skey PostgreSQL database.
 *
 * All raw SQL strings for Skey master data live in this file. Sub-repositories
 * are kept as pure delegators so that SkeyRepository remains the only file
 * containing actual SQL.
 *
 * Schema readiness is enforced by SkeyDataService and skeyDatabase before any
 * repository method is invoked in production Skey mode (SKEY_MODE=skey).
 */
export class SkeyRepository {
  constructor(private readonly dataSource: DataSource) {
    logSchemaPlaceholderWarning();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Categories (and product categories)
  // ──────────────────────────────────────────────────────────────────────────

  async getCategories(activeOnly = false): Promise<SkeyCategory[]> {
    const c = categoryTableConfig.columns;
    let sql = `
      SELECT ${this.selectCategoryColumns()}
      FROM ${categoryTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
    `;

    if (activeOnly) {
      sql += ` AND ${c.isActive} = true`;
    }

    sql += ` ORDER BY ${c.sortOrder} ASC, ${c.name} ASC`;

    const rows = await this.dataSource.query(sql);
    return rows.map((row: any) => this.mapCategoryRow(row));
  }

  async getCategoryCount(activeOnly = false): Promise<number> {
    const c = categoryTableConfig.columns;
    let sql = `
      SELECT COUNT(*) AS total
      FROM ${categoryTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
    `;
    if (activeOnly) {
      sql += ` AND ${c.isActive} = true`;
    }
    const result = await this.dataSource.query(sql);
    return Number(result[0]?.total) || 0;
  }

  async getCategoryBySlug(slug: string): Promise<SkeyCategory | null> {
    const c = categoryTableConfig.columns;
    const sql = `
      SELECT ${this.selectCategoryColumns()}
      FROM ${categoryTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
        AND ${c.slug} = $1
      LIMIT 1
    `;
    const rows = await this.dataSource.query(sql, [slug]);
    return rows.length ? this.mapCategoryRow(rows[0]) : null;
  }

  async getCategoryById(id: string): Promise<SkeyCategory | null> {
    const c = categoryTableConfig.columns;
    const sql = `
      SELECT ${this.selectCategoryColumns()}
      FROM ${categoryTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
        AND ${c.id} = $1
      LIMIT 1
    `;
    const rows = await this.dataSource.query(sql, [id]);
    return rows.length ? this.mapCategoryRow(rows[0]) : null;
  }

  async getProductCategories(): Promise<SkeyCategory[]> {
    return this.getCategories(true);
  }

  private selectCategoryColumns(): string {
    const c = categoryTableConfig.columns;
    return `
      ${c.id} AS id,
      ${c.parentId} AS "parentId",
      ${c.name} AS name,
      ${c.nameAr} AS "nameAr",
      ${c.slug} AS slug,
      ${c.description} AS description,
      ${c.descriptionAr} AS "descriptionAr",
      ${c.icon} AS icon,
      ${c.imageUrl} AS "imageUrl",
      ${c.bannerImageUrl} AS "bannerImageUrl",
      ${c.color} AS color,
      ${c.sortOrder} AS "sortOrder",
      ${c.isActive} AS "isActive",
      ${c.isFeatured} AS "isFeatured",
      ${c.isVisibleOnHome} AS "isVisibleOnHome",
      ${c.productCount} AS "productCount",
      ${c.metaTitle} AS "metaTitle",
      ${c.metaDescription} AS "metaDescription",
      ${c.createdAt} AS "createdAt",
      ${c.updatedAt} AS "updatedAt",
      ${c.deletedAt} AS "deletedAt"
    `;
  }

  private mapCategoryRow(row: any): SkeyCategory {
    return {
      id: row.id,
      parentId: row.parentId ?? null,
      name: row.name,
      nameAr: row.nameAr ?? null,
      slug: row.slug,
      description: row.description ?? null,
      descriptionAr: row.descriptionAr ?? null,
      icon: row.icon ?? null,
      imageUrl: row.imageUrl ?? null,
      bannerImageUrl: row.bannerImageUrl ?? null,
      color: row.color ?? null,
      sortOrder: Number(row.sortOrder) || 0,
      isActive: row.isActive === true || row.isActive === 'true' || row.isActive === 1,
      isFeatured: row.isFeatured === true || row.isFeatured === 'true' || row.isFeatured === 1,
      isVisibleOnHome:
        row.isVisibleOnHome === true || row.isVisibleOnHome === 'true' || row.isVisibleOnHome === 1,
      productCount: Number(row.productCount) || 0,
      metaTitle: row.metaTitle ?? null,
      metaDescription: row.metaDescription ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      deletedAt: row.deletedAt ?? null,
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Products
  // ──────────────────────────────────────────────────────────────────────────

  async getProducts(filter: SkeyProductFilter): Promise<{ items: SkeyProduct[]; total: number }> {
    const c = productTableConfig.columns;
    const page = Math.max(1, filter.page || 1);
    const limit = Math.min(100, Math.max(1, filter.limit || 24));
    const offset = (page - 1) * limit;

    const conditions: string[] = [`${c.deletedAt} IS NULL`];
    const params: any[] = [];

    if (filter.search) {
      params.push(`%${filter.search.toLowerCase()}%`);
      conditions.push(
        `(LOWER(${c.name}) LIKE $${params.length} OR LOWER(COALESCE(${c.description}, '')) LIKE $${params.length})`
      );
    }

    if (filter.category) {
      params.push(filter.category);
      conditions.push(`${c.categoryId} = $${params.length}`);
    }

    if (filter.categoryId) {
      params.push(filter.categoryId);
      conditions.push(`${c.categoryId} = $${params.length}`);
    }

    if (filter.categoryIds && filter.categoryIds.length > 0) {
      params.push(filter.categoryIds);
      conditions.push(`${c.categoryId} = ANY($${params.length})`);
    }

    if (filter.brand) {
      params.push(filter.brand);
      conditions.push(`${c.brandId} = $${params.length}`);
    }

    if (filter.minPrice !== undefined) {
      params.push(filter.minPrice);
      conditions.push(`${c.basePrice} >= $${params.length}`);
    }

    if (filter.maxPrice !== undefined) {
      params.push(filter.maxPrice);
      conditions.push(`${c.basePrice} <= $${params.length}`);
    }

    if (filter.isFeatured) {
      conditions.push(`${c.isFeatured} = true`);
    }

    if (filter.isNew) {
      conditions.push(`${c.isNew} = true`);
    }

    const whereClause = conditions.join(' AND ');

    const sortField = ['basePrice', 'name', 'createdAt'].includes(filter.sortBy || '')
      ? filter.sortBy
      : 'createdAt';
    const sortDirection = filter.sortOrder === 'asc' ? 'ASC' : 'DESC';

    const countSql = `SELECT COUNT(*) AS total FROM ${productTableConfig.tableName} WHERE ${whereClause}`;
    const countResult = await this.dataSource.query(countSql, params);
    const total = Number(countResult[0]?.total) || 0;

    const dataSql = `
      SELECT ${this.selectProductColumns()}
      FROM ${productTableConfig.tableName}
      WHERE ${whereClause}
      ORDER BY ${c[sortField as keyof typeof c]} ${sortDirection}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    const dataParams = [...params, limit, offset];
    const rows = await this.dataSource.query(dataSql, dataParams);

    return {
      items: rows.map((row: any) => this.mapProductRow(row)),
      total,
    };
  }

  async getProductCount(): Promise<number> {
    const c = productTableConfig.columns;
    const sql = `
      SELECT COUNT(*) AS total
      FROM ${productTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
        AND ${c.isActive} = true
    `;
    const result = await this.dataSource.query(sql);
    return Number(result[0]?.total) || 0;
  }

  async getProductBySlug(slug: string): Promise<SkeyProduct | null> {
    const c = productTableConfig.columns;
    const sql = `
      SELECT ${this.selectProductColumns()}
      FROM ${productTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
        AND ${c.slug} = $1
        AND ${c.isActive} = true
      LIMIT 1
    `;
    const rows = await this.dataSource.query(sql, [slug]);
    return rows.length ? this.mapProductRow(rows[0]) : null;
  }

  async getProductById(id: string): Promise<SkeyProduct | null> {
    const c = productTableConfig.columns;
    const sql = `
      SELECT ${this.selectProductColumns()}
      FROM ${productTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
        AND ${c.id} = $1
      LIMIT 1
    `;
    const rows = await this.dataSource.query(sql, [id]);
    return rows.length ? this.mapProductRow(rows[0]) : null;
  }

  async getProductPrice(productId: string): Promise<number> {
    const product = await this.getProductById(productId);
    if (!product) {
      throw new Error(`Product ${productId} not found`);
    }
    return Number(product.salePrice || product.basePrice);
  }

  async searchProducts(term: string): Promise<SkeyProduct[]> {
    const { items } = await this.getProducts({ search: term, limit: 100 });
    return items;
  }

  private selectProductColumns(): string {
    return Object.entries(productTableConfig.columns)
      .map(([key, col]) => {
        const alias = key === 'id' ? 'id' : `"${key}"`;
        return `${col} AS ${alias}`;
      })
      .join(',\n      ');
  }

  private mapProductRow(row: any): SkeyProduct {
    const toBool = (value: any) => value === true || value === 'true' || value === 1;
    const toNumber = (value: any) => (value === null || value === undefined ? null : Number(value));
    const toJson = (value: any) => {
      if (value === null || value === undefined) return null;
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return null;
        }
      }
      return value;
    };

    return {
      id: row.id,
      sku: row.sku,
      barcode: row.barcode ?? null,
      name: row.name,
      nameAr: row.nameAr ?? null,
      slug: row.slug,
      description: row.description ?? null,
      descriptionAr: row.descriptionAr ?? null,
      shortDescription: row.shortDescription ?? null,
      shortDescriptionAr: row.shortDescriptionAr ?? null,
      categoryId: row.categoryId,
      subCategoryId: row.subCategoryId ?? null,
      brandId: row.brandId ?? null,
      supplierId: row.supplierId ?? null,
      basePrice: Number(row.basePrice) || 0,
      salePrice: toNumber(row.salePrice),
      costPrice: toNumber(row.costPrice),
      taxRate: Number(row.taxRate) || 0,
      taxAmount: Number(row.taxAmount) || 0,
      weight: toNumber(row.weight),
      weightUnit: row.weightUnit || 'kg',
      dimensions: toJson(row.dimensions),
      unit: row.unit || 'piece',
      unitQuantity: Number(row.unitQuantity) || 1,
      minOrderQuantity: Number(row.minOrderQuantity) || 1,
      maxOrderQuantity: Number(row.maxOrderQuantity) || 100,
      stockQuantity: Number(row.stockQuantity) || 0,
      lowStockThreshold: Number(row.lowStockThreshold) || 10,
      isInStock: toBool(row.isInStock),
      isActive: toBool(row.isActive),
      isFeatured: toBool(row.isFeatured),
      isNew: toBool(row.isNew),
      isOrganic: toBool(row.isOrganic),
      isVegetarian: toBool(row.isVegetarian),
      isGlutenFree: toBool(row.isGlutenFree),
      allergens: Array.isArray(row.allergens) ? row.allergens : null,
      ingredients: row.ingredients ?? null,
      ingredientsAr: row.ingredientsAr ?? null,
      nutritionFacts: toJson(row.nutritionFacts),
      storageInstructions: row.storageInstructions ?? null,
      storageInstructionsAr: row.storageInstructionsAr ?? null,
      shelfLifeDays: toNumber(row.shelfLifeDays),
      originCountry: row.originCountry ?? null,
      tags: Array.isArray(row.tags) ? row.tags : null,
      metaTitle: row.metaTitle ?? null,
      metaDescription: row.metaDescription ?? null,
      averageRating: Number(row.averageRating) || 0,
      reviewCount: Number(row.reviewCount) || 0,
      totalSold: Number(row.totalSold) || 0,
      viewCount: Number(row.viewCount) || 0,
      searchCount: Number(row.searchCount) || 0,
      metadata: toJson(row.metadata),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      deletedAt: row.deletedAt ?? null,
      category: undefined,
      brand: undefined,
      images: [],
      variants: [],
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Customers
  // ──────────────────────────────────────────────────────────────────────────

  async getCustomers(): Promise<SkeyCustomer[]> {
    const c = customerTableConfig.columns;
    const sql = `
      SELECT ${this.selectCustomerColumns()}
      FROM ${customerTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
      ORDER BY ${c.createdAt} DESC
    `;
    const rows = await this.dataSource.query(sql);
    return rows.map((row: any) => this.mapCustomerRow(row));
  }

  async getCustomerCount(): Promise<number> {
    const c = customerTableConfig.columns;
    const sql = `
      SELECT COUNT(*) AS total
      FROM ${customerTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
        AND ${c.isActive} = true
    `;
    const result = await this.dataSource.query(sql);
    return Number(result[0]?.total) || 0;
  }

  async getCustomerById(id: string): Promise<SkeyCustomer | null> {
    const c = customerTableConfig.columns;
    const sql = `
      SELECT ${this.selectCustomerColumns()}
      FROM ${customerTableConfig.tableName}
      WHERE ${c.deletedAt} IS NULL
        AND ${c.id} = $1
      LIMIT 1
    `;
    const rows = await this.dataSource.query(sql, [id]);
    return rows.length ? this.mapCustomerRow(rows[0]) : null;
  }

  async createCustomer(data: Partial<SkeyCustomer>): Promise<SkeyCustomer> {
    const c = customerTableConfig.columns;
    const now = new Date().toISOString();
    const id = data.id || crypto.randomUUID();
    const firstName = data.firstName || '';
    const lastName = data.lastName || '';
    const email = data.email || '';
    const phone = data.phone ?? null;
    const displayName = data.displayName ?? (`${firstName} ${lastName}`.trim() || null);
    const preferredLanguage = data.preferredLanguage || 'ar';
    const preferredCurrency = data.preferredCurrency || 'ETB';
    const timezone = data.timezone || 'Africa/Addis_Ababa';

    const sql = `
      INSERT INTO ${customerTableConfig.tableName} (
        ${c.id}, ${c.email}, ${c.phone}, ${c.firstName}, ${c.lastName},
        ${c.displayName}, ${c.isActive}, ${c.isVerified}, ${c.preferredLanguage},
        ${c.preferredCurrency}, ${c.timezone}, ${c.createdAt}, ${c.updatedAt}
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING ${this.selectCustomerColumns()}
    `;

    const params = [
      id,
      email,
      phone,
      firstName,
      lastName,
      displayName,
      true,
      false,
      preferredLanguage,
      preferredCurrency,
      timezone,
      now,
      now,
    ];

    const rows = await this.dataSource.query(sql, params);
    return this.mapCustomerRow(rows[0]);
  }

  private selectCustomerColumns(): string {
    const c = customerTableConfig.columns;
    return Object.entries(c)
      .map(([key, col]) => {
        const alias = key === 'id' ? 'id' : `"${key}"`;
        return `${col} AS ${alias}`;
      })
      .join(',\n      ');
  }

  private mapCustomerRow(row: any): SkeyCustomer {
    return {
      id: row.id,
      email: row.email,
      phone: row.phone ?? null,
      firstName: row.firstName,
      lastName: row.lastName,
      displayName: row.displayName ?? null,
      avatarUrl: row.avatarUrl ?? null,
      dateOfBirth: row.dateOfBirth ?? null,
      gender: row.gender ?? null,
      isActive: row.isActive === true || row.isActive === 'true' || row.isActive === 1,
      isVerified: row.isVerified === true || row.isVerified === 'true' || row.isVerified === 1,
      lastLoginAt: row.lastLoginAt ?? null,
      loginCount: Number(row.loginCount) || 0,
      preferredLanguage: row.preferredLanguage || 'ar',
      preferredCurrency: row.preferredCurrency || 'ETB',
      timezone: row.timezone || 'Africa/Addis_Ababa',
      metadata: row.metadata ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      deletedAt: row.deletedAt ?? null,
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Inventory
  // ──────────────────────────────────────────────────────────────────────────

  async getInventory(): Promise<SkeyInventoryItem[]> {
    const c = inventoryTableConfig.columns;
    const sql = `
      SELECT ${this.selectInventoryColumns()}
      FROM ${inventoryTableConfig.tableName}
      ORDER BY ${c.lastUpdated} DESC
    `;
    const rows = await this.dataSource.query(sql);
    return rows.map((row: any) => this.mapInventoryRow(row));
  }

  async getInventoryByProductId(productId: string): Promise<SkeyInventoryItem[]> {
    const c = inventoryTableConfig.columns;
    const sql = `
      SELECT ${this.selectInventoryColumns()}
      FROM ${inventoryTableConfig.tableName}
      WHERE ${c.productId} = $1
      ORDER BY ${c.lastUpdated} DESC
    `;
    const rows = await this.dataSource.query(sql, [productId]);
    return rows.map((row: any) => this.mapInventoryRow(row));
  }

  async getAvailableStock(productId: string): Promise<number> {
    const items = await this.getInventoryByProductId(productId);
    if (items.length === 0) {
      return 0;
    }
    return items.reduce((sum, item) => sum + (item.availableQuantity || 0), 0);
  }

  private selectInventoryColumns(): string {
    const c = inventoryTableConfig.columns;
    return Object.entries(c)
      .map(([key, col]) => {
        const alias = key === 'id' ? 'id' : `"${key}"`;
        return `${col} AS ${alias}`;
      })
      .join(',\n      ');
  }

  private mapInventoryRow(row: any): SkeyInventoryItem {
    return {
      id: row.id,
      productId: row.productId,
      sku: row.sku,
      productName: row.productName,
      warehouseId: row.warehouseId ?? null,
      warehouseName: row.warehouseName ?? null,
      quantity: Number(row.quantity) || 0,
      reservedQuantity: Number(row.reservedQuantity) || 0,
      availableQuantity: Number(row.availableQuantity) || 0,
      reorderLevel: Number(row.reorderLevel) || 0,
      reorderQuantity: Number(row.reorderQuantity) || 0,
      location: row.location ?? null,
      batchNumber: row.batchNumber ?? null,
      expiryDate: row.expiryDate ?? null,
      lastUpdated: row.lastUpdated,
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Shipping companies
  // Only executed when the domain mapping has been explicitly configured and
  // schema-confirmed by SkeyDataService; identifiers are config-driven.
  // ──────────────────────────────────────────────────────────────────────────

  private assertDomainConfigValid(domain: string, config: { tableName: string; columns: Record<string, string> }): void {
    if (!isSchemaConfigValid(config)) {
      throw new Error(`Skey ${domain} schema configuration contains invalid identifiers`);
    }
  }

  async getShippingCompanies(): Promise<SkeyShippingCompany[]> {
    this.assertDomainConfigValid('shipping company', shippingCompanyTableConfig);
    const c = shippingCompanyTableConfig.columns;
    const sql = `
      SELECT ${this.selectShippingCompanyColumns()}
      FROM ${shippingCompanyTableConfig.tableName}
      ORDER BY ${c.name} ASC
    `;
    const rows = await this.dataSource.query(sql);
    return rows.map((row: any) => this.mapShippingCompanyRow(row));
  }

  async getShippingCompanyById(id: string): Promise<SkeyShippingCompany | null> {
    this.assertDomainConfigValid('shipping company', shippingCompanyTableConfig);
    const c = shippingCompanyTableConfig.columns;
    const sql = `
      SELECT ${this.selectShippingCompanyColumns()}
      FROM ${shippingCompanyTableConfig.tableName}
      WHERE ${c.id} = $1
    `;
    const rows = await this.dataSource.query(sql, [id]);
    return rows.length > 0 ? this.mapShippingCompanyRow(rows[0]) : null;
  }

  private selectShippingCompanyColumns(): string {
    const c = shippingCompanyTableConfig.columns;
    return Object.entries(c)
      .map(([key, col]) => `${col} AS "${key}"`)
      .join(',\n      ');
  }

  private mapShippingCompanyRow(row: any): SkeyShippingCompany {
    return {
      id: row.id,
      name: row.name,
      nameAr: row.nameAr ?? null,
      code: row.code ?? null,
      phone: row.phone ?? null,
      isActive: row.isActive === true || row.isActive === 't' || row.isActive === 'true' || row.isActive === 1,
      createdAt: row.createdAt ?? null,
      updatedAt: row.updatedAt ?? null,
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Warehouses
  // Only executed when the domain mapping has been explicitly configured and
  // schema-confirmed by SkeyDataService; identifiers are config-driven.
  // ──────────────────────────────────────────────────────────────────────────

  async getWarehouses(): Promise<SkeyWarehouse[]> {
    this.assertDomainConfigValid('warehouse', warehouseTableConfig);
    const c = warehouseTableConfig.columns;
    const sql = `
      SELECT ${this.selectWarehouseColumns()}
      FROM ${warehouseTableConfig.tableName}
      ORDER BY ${c.name} ASC
    `;
    const rows = await this.dataSource.query(sql);
    return rows.map((row: any) => this.mapWarehouseRow(row));
  }

  async getWarehouseById(id: string): Promise<SkeyWarehouse | null> {
    this.assertDomainConfigValid('warehouse', warehouseTableConfig);
    const c = warehouseTableConfig.columns;
    const sql = `
      SELECT ${this.selectWarehouseColumns()}
      FROM ${warehouseTableConfig.tableName}
      WHERE ${c.id} = $1
    `;
    const rows = await this.dataSource.query(sql, [id]);
    return rows.length > 0 ? this.mapWarehouseRow(rows[0]) : null;
  }

  async getInventoryByWarehouseId(warehouseId: string): Promise<SkeyInventoryItem[]> {
    this.assertDomainConfigValid('inventory', inventoryTableConfig);
    const c = inventoryTableConfig.columns;
    const sql = `
      SELECT ${this.selectInventoryColumns()}
      FROM ${inventoryTableConfig.tableName}
      WHERE ${c.warehouseId} = $1
      ORDER BY ${c.lastUpdated} DESC
    `;
    const rows = await this.dataSource.query(sql, [warehouseId]);
    return rows.map((row: any) => this.mapInventoryRow(row));
  }

  private selectWarehouseColumns(): string {
    const c = warehouseTableConfig.columns;
    return Object.entries(c)
      .map(([key, col]) => `${col} AS "${key}"`)
      .join(',\n      ');
  }

  private mapWarehouseRow(row: any): SkeyWarehouse {
    return {
      id: row.id,
      name: row.name,
      code: row.code ?? null,
      location: row.location ?? null,
      isActive: row.isActive === true || row.isActive === 't' || row.isActive === 'true' || row.isActive === 1,
      createdAt: row.createdAt ?? null,
      updatedAt: row.updatedAt ?? null,
    };
  }
}
