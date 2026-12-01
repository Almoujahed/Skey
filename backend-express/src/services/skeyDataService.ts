import { AppDataSource } from '../config/database';
import { SKEY_ENABLED, initializeSkeyDatabase, isSkeyConnected, isSkeyProductionMode } from '../config/skeyDatabase';
import {
  assertSkeySchemaReady,
  SKEY_SCHEMA_CONFIRMED,
  shippingCompanyTableConfig,
  warehouseTableConfig,
  isDomainMappingConfigured,
} from '../repositories/skey/skeySchemaConfig';
import { SkeyRepository } from '../repositories/skey/SkeyRepository';
import { NotFoundError, SkeyUnavailableError } from '../utils/errors';
import { Category } from '../models/Category';
import { Product } from '../models/Product';
import { User } from '../models/User';
import type {
  SkeyCategory,
  SkeyCustomer,
  SkeyInventoryItem,
  SkeyProduct,
  SkeyProductFilter,
  SkeyShippingCompany,
  SkeyWarehouse,
} from '../types/skey';
import { getOrFetch, SKEY_CACHE_TTL } from './skeyCache';

/**
 * SkeyDataService is the single source of truth gateway for master data.
 *
 * - When Skey integration is enabled and connected, all reads come from the
 *   Skey PostgreSQL database via the repository layer.
 * - When Skey is disabled or unreachable, the service transparently falls back
 *   to Skey Store's local database so the application keeps running.
 */
class SkeyDataService {
  private initPromise: Promise<void> | null = null;
  private skeyRepository: SkeyRepository | null = null;

  private async ensureInitialized(): Promise<void> {
    if (!SKEY_ENABLED) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const dataSource = await initializeSkeyDatabase();
      if (dataSource) {
        this.skeyRepository = new SkeyRepository(dataSource);
      }
    })();

    return this.initPromise;
  }

  isSkeyEnabled(): boolean {
    return SKEY_ENABLED;
  }

  isSkeyConnected(): boolean {
    return isSkeyConnected();
  }

  private shouldUseSkey(): boolean {
    return SKEY_ENABLED && isSkeyConnected();
  }

  // In-flight request deduplication so identical concurrent calls share one promise
  private inFlight = new Map<string, Promise<unknown>>();

  private async runDeduped<T>(key: string, factory: () => Promise<T>): Promise<T> {
    const existing = this.inFlight.get(key) as Promise<T> | undefined;
    if (existing) {
      return existing;
    }

    const promise = factory().finally(() => this.inFlight.delete(key));
    this.inFlight.set(key, promise as unknown as Promise<unknown>);
    return promise;
  }

  private cacheKey(prefix: string, ...parts: (string | number | undefined)[]): string {
    return `${prefix}:${parts.filter((p) => p !== undefined).join(':')}`;
  }

  private async cachedRead<T>(
    prefix: string,
    ttl: number,
    keyParts: (string | number | undefined)[],
    skeyFetcher: () => Promise<T>,
    localFetcher: () => Promise<T>
  ): Promise<T> {
    // In production Skey mode, never serve cached or local fallback data when Skey is unavailable.
    // Also refuse to run any Skey mapping until the real schema has been explicitly confirmed.
    if (isSkeyProductionMode()) {
      assertSkeySchemaReady();
      if (!this.shouldUseSkey() || !this.skeyRepository) {
        throw new SkeyUnavailableError();
      }
    }

    const key = this.cacheKey(prefix, ...keyParts);
    return this.runDeduped(key, () =>
      getOrFetch(
        prefix,
        ttl,
        async () => {
          if (isSkeyProductionMode()) {
            if (!this.shouldUseSkey() || !this.skeyRepository) {
              throw new SkeyUnavailableError();
            }
            return await skeyFetcher();
          }

          if (this.shouldUseSkey() && this.skeyRepository) {
            try {
              return await skeyFetcher();
            } catch (error) {
              console.error(`Skey ${prefix} fetch failed, falling back to local DB:`, (error as Error).message);
            }
          }
          return localFetcher();
        },
        ...keyParts
      )
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Categories (and product categories)
  // ──────────────────────────────────────────────────────────────────────────

  async getCategories(activeOnly = false): Promise<SkeyCategory[]> {
    await this.ensureInitialized();
    return this.cachedRead(
      'categories',
      SKEY_CACHE_TTL.categories,
      [activeOnly ? 'active' : 'all'],
      () => this.skeyRepository!.getCategories(activeOnly),
      () => this.getLocalCategories(activeOnly)
    );
  }



  async getCategoryBySlug(slug: string): Promise<SkeyCategory | null> {
    await this.ensureInitialized();
    return this.cachedRead(
      'category-slug',
      SKEY_CACHE_TTL.categories,
      [slug],
      () => this.skeyRepository!.getCategoryBySlug(slug),
      async () => {
        const local = await AppDataSource.getRepository(Category).findOne({
          where: { slug, isActive: true },
          relations: ['children', 'parent'],
        });
        return local ? this.mapLocalCategory(local) : null;
      }
    );
  }

  async getCategoryById(id: string): Promise<SkeyCategory | null> {
    await this.ensureInitialized();
    return this.cachedRead(
      'category-id',
      SKEY_CACHE_TTL.categories,
      [id],
      () => this.skeyRepository!.getCategoryById(id),
      async () => {
        const local = await AppDataSource.getRepository(Category).findOne({
          where: { id, isActive: true },
          relations: ['children', 'parent'],
        });
        return local ? this.mapLocalCategory(local) : null;
      }
    );
  }

  async getProductCategories(): Promise<SkeyCategory[]> {
    await this.ensureInitialized();
    return this.cachedRead(
      'product-categories',
      SKEY_CACHE_TTL.productCategories,
      ['all'],
      () => this.skeyRepository!.getProductCategories(),
      () => this.getLocalCategories(true)
    );
  }

  async getCategoryCount(activeOnly = false): Promise<number> {
    await this.ensureInitialized();
    return this.cachedRead(
      'category-count',
      SKEY_CACHE_TTL.categories,
      [activeOnly ? 'active' : 'all'],
      () => this.skeyRepository!.getCategoryCount(activeOnly),
      () =>
        AppDataSource.getRepository(Category).count({
          where: activeOnly ? { isActive: true } : undefined,
        })
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Products
  // ──────────────────────────────────────────────────────────────────────────

  async getProducts(filter: SkeyProductFilter): Promise<{ items: SkeyProduct[]; total: number }> {
    await this.ensureInitialized();
    const keyParts = [
      filter.page || 1,
      filter.limit || 24,
      filter.sortBy || 'createdAt',
      filter.sortOrder || 'desc',
      filter.search || '',
      filter.category || '',
      filter.categoryId || '',
      filter.categoryIds?.join(',') || '',
      filter.brand || '',
      filter.minPrice ?? '',
      filter.maxPrice ?? '',
      filter.isFeatured ? 'featured' : '',
      filter.isNew ? 'new' : '',
    ];
    return this.cachedRead(
      'products',
      SKEY_CACHE_TTL.productsList,
      keyParts,
      () => this.skeyRepository!.getProducts(filter),
      () => this.getLocalProducts(filter)
    );
  }

  async getProductBySlug(slug: string): Promise<SkeyProduct | null> {
    await this.ensureInitialized();
    return this.cachedRead(
      'product-slug',
      SKEY_CACHE_TTL.productDetails,
      [slug],
      () => this.skeyRepository!.getProductBySlug(slug),
      async () => {
        const local = await AppDataSource.getRepository(Product).findOne({
          where: { slug, isActive: true },
          relations: ['category', 'brand', 'images', 'variants', 'reviews'],
        });
        return local ? this.mapLocalProduct(local) : null;
      }
    );
  }

  async getProductById(id: string): Promise<SkeyProduct | null> {
    await this.ensureInitialized();
    return this.cachedRead(
      'product-id',
      SKEY_CACHE_TTL.productDetails,
      [id],
      () => this.skeyRepository!.getProductById(id),
      async () => {
        const local = await AppDataSource.getRepository(Product).findOne({
          where: { id, isActive: true },
          relations: ['category', 'brand', 'images', 'variants', 'reviews'],
        });
        return local ? this.mapLocalProduct(local) : null;
      }
    );
  }

  async getProductDetails(id: string): Promise<SkeyProduct | null> {
    return this.getProductById(id);
  }

  async searchProducts(term: string): Promise<SkeyProduct[]> {
    await this.ensureInitialized();
    return this.cachedRead(
      'search',
      SKEY_CACHE_TTL.searchResults,
      [term],
      () => this.skeyRepository!.searchProducts(term),
      async () => {
        const result = await this.getLocalProducts({ search: term, limit: 100 });
        return result.items;
      }
    );
  }

  async getProductPrice(productId: string): Promise<number> {
    await this.ensureInitialized();
    return this.cachedRead(
      'price',
      SKEY_CACHE_TTL.price,
      [productId],
      () => this.skeyRepository!.getProductPrice(productId),
      async () => {
        const local = await AppDataSource.getRepository(Product).findOne({
          where: { id: productId, isActive: true },
        });
        if (!local) {
          throw new NotFoundError('Product');
        }
        return Number(local.salePrice || local.basePrice);
      }
    );
  }

  async getProductCount(): Promise<number> {
    await this.ensureInitialized();
    return this.cachedRead(
      'product-count',
      SKEY_CACHE_TTL.productsList,
      ['all'],
      () => this.skeyRepository!.getProductCount(),
      () =>
        AppDataSource.getRepository(Product).count({
          where: { isActive: true },
        })
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Customers
  // ──────────────────────────────────────────────────────────────────────────

  async getCustomers(): Promise<SkeyCustomer[]> {
    await this.ensureInitialized();
    return this.cachedRead(
      'customers',
      SKEY_CACHE_TTL.customersList,
      ['all'],
      () => this.skeyRepository!.getCustomers(),
      async () => {
        const users = await AppDataSource.getRepository(User).find({
          where: { isActive: true },
          order: { createdAt: 'DESC' },
        });
        return users.map((user) => this.mapLocalCustomer(user));
      }
    );
  }

  async getCustomerCount(): Promise<number> {
    await this.ensureInitialized();
    return this.cachedRead(
      'customer-count',
      SKEY_CACHE_TTL.customersList,
      ['all'],
      () => this.skeyRepository!.getCustomerCount(),
      () =>
        AppDataSource.getRepository(User).count({
          where: { isActive: true },
        })
    );
  }

  async getCustomer(id: string): Promise<SkeyCustomer | null> {
    await this.ensureInitialized();
    return this.cachedRead(
      'customer',
      SKEY_CACHE_TTL.customer,
      [id],
      () => this.skeyRepository!.getCustomerById(id),
      async () => {
        const local = await AppDataSource.getRepository(User).findOne({
          where: { id, isActive: true },
        });
        return local ? this.mapLocalCustomer(local) : null;
      }
    );
  }

  async createCustomer(data: Partial<SkeyCustomer>): Promise<SkeyCustomer> {
    await this.ensureInitialized();

    if (isSkeyProductionMode()) {
      assertSkeySchemaReady();
      if (!this.shouldUseSkey() || !this.skeyRepository) {
        throw new SkeyUnavailableError();
      }
    }

    if (this.shouldUseSkey() && this.skeyRepository) {
      try {
        return await this.skeyRepository.createCustomer(data);
      } catch (error) {
        console.error('Skey customer creation failed:', (error as Error).message);
        throw error;
      }
    }

    throw new Error('Skey integration is required for customer creation');
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Inventory
  // ──────────────────────────────────────────────────────────────────────────

  async getInventory(): Promise<SkeyInventoryItem[]> {
    await this.ensureInitialized();
    return this.cachedRead(
      'inventory',
      SKEY_CACHE_TTL.inventory,
      ['all'],
      () => this.skeyRepository!.getInventory(),
      async () => {
        const products = await AppDataSource.getRepository(Product).find({
          where: { isActive: true },
          select: ['id', 'sku', 'name', 'stockQuantity'],
        });

        return products.map(
          (product): SkeyInventoryItem => ({
            id: `inv-${product.id}`,
            productId: product.id,
            sku: product.sku,
            productName: product.name,
            warehouseId: null,
            warehouseName: null,
            quantity: product.stockQuantity,
            reservedQuantity: 0,
            availableQuantity: product.stockQuantity,
            reorderLevel: 10,
            reorderQuantity: 50,
            location: null,
            batchNumber: null,
            expiryDate: null,
            lastUpdated: new Date().toISOString(),
          })
        );
      }
    );
  }

  async getAvailableStock(productId: string): Promise<number> {
    await this.ensureInitialized();
    return this.cachedRead(
      'stock',
      SKEY_CACHE_TTL.stock,
      [productId],
      () => this.skeyRepository!.getAvailableStock(productId),
      async () => {
        const local = await AppDataSource.getRepository(Product).findOne({
          where: { id: productId, isActive: true },
          select: ['id', 'stockQuantity'],
        });
        if (!local) {
          throw new NotFoundError('Product');
        }
        return local.stockQuantity;
      }
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Shipping companies
  //
  // There is no local fallback source for shipping companies: they exist only
  // in the Skey ERP. A domain is considered available only when ALL of the
  // following hold:
  //   1. SKEY_ENABLED=true and the Skey connection is up
  //   2. SKEY_SCHEMA_CONFIRMED=true
  //   3. the domain's mapping was explicitly provided via environment
  //      variables (placeholder defaults never count) with valid identifiers
  // Until then no SQL is executed for the domain.
  // ──────────────────────────────────────────────────────────────────────────

  isShippingCompanyMappingAvailable(): boolean {
    return (
      SKEY_ENABLED && SKEY_SCHEMA_CONFIRMED && isDomainMappingConfigured(shippingCompanyTableConfig) && this.shouldUseSkey()
    );
  }

  isWarehouseMappingAvailable(): boolean {
    return (
      SKEY_ENABLED && SKEY_SCHEMA_CONFIRMED && isDomainMappingConfigured(warehouseTableConfig) && this.shouldUseSkey()
    );
  }

  async getShippingCompanies(): Promise<SkeyShippingCompany[]> {
    await this.ensureInitialized();
    if (!this.isShippingCompanyMappingAvailable()) {
      throw new SkeyUnavailableError('Shipping company mapping is not configured.');
    }
    return this.runDeduped('shippingCompanies:all', () =>
      getOrFetch(
        'shippingCompanies',
        SKEY_CACHE_TTL.shippingCompanies,
        () => this.skeyRepository!.getShippingCompanies(),
        'all'
      )
    );
  }

  async getShippingCompanyById(id: string): Promise<SkeyShippingCompany | null> {
    await this.ensureInitialized();
    if (!this.isShippingCompanyMappingAvailable()) {
      throw new SkeyUnavailableError('Shipping company mapping is not configured.');
    }
    return this.runDeduped(`shippingCompanies:${id}`, () =>
      getOrFetch(
        'shippingCompanies',
        SKEY_CACHE_TTL.shippingCompanies,
        () => this.skeyRepository!.getShippingCompanyById(id),
        id
      )
    );
  }

  async getWarehouses(): Promise<SkeyWarehouse[]> {
    await this.ensureInitialized();
    if (!this.isWarehouseMappingAvailable()) {
      throw new SkeyUnavailableError('Warehouse mapping is not configured.');
    }
    return this.runDeduped('warehouses:all', () =>
      getOrFetch('warehouses', SKEY_CACHE_TTL.warehouses, () => this.skeyRepository!.getWarehouses(), 'all')
    );
  }

  async getWarehouseById(id: string): Promise<SkeyWarehouse | null> {
    await this.ensureInitialized();
    if (!this.isWarehouseMappingAvailable()) {
      throw new SkeyUnavailableError('Warehouse mapping is not configured.');
    }
    return this.runDeduped(`warehouses:${id}`, () =>
      getOrFetch('warehouses', SKEY_CACHE_TTL.warehouses, () => this.skeyRepository!.getWarehouseById(id), id)
    );
  }

  async getWarehouseStock(warehouseId: string): Promise<SkeyInventoryItem[]> {
    await this.ensureInitialized();
    if (!this.isWarehouseMappingAvailable()) {
      throw new SkeyUnavailableError('Warehouse mapping is not configured.');
    }
    return this.runDeduped(`warehouseStock:${warehouseId}`, () =>
      getOrFetch(
        'warehouseStock',
        SKEY_CACHE_TTL.warehouseStock,
        () => this.skeyRepository!.getInventoryByWarehouseId(warehouseId),
        warehouseId
      )
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Local fallback helpers
  // ──────────────────────────────────────────────────────────────────────────

  private async getLocalCategories(activeOnly: boolean): Promise<SkeyCategory[]> {
    const categories = await AppDataSource.getRepository(Category).find({
      where: activeOnly ? { isActive: true } : undefined,
      relations: ['children'],
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
    return categories.map((category) => this.mapLocalCategory(category));
  }

  private async getLocalProducts(filter: SkeyProductFilter): Promise<{ items: SkeyProduct[]; total: number }> {
    const repo = AppDataSource.getRepository(Product);
    const queryBuilder = repo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.images', 'images')
      .leftJoinAndSelect('product.variants', 'variants')
      .where('product.isActive = :isActive', { isActive: true })
      .andWhere('product.deletedAt IS NULL');

    if (filter.search) {
      const term = `%${filter.search.toLowerCase()}%`;
      queryBuilder.andWhere(
        '(LOWER(product.name) LIKE :term OR LOWER(COALESCE(product.description, \'\')) LIKE :term)',
        { term }
      );
    }

    if (filter.category) {
      queryBuilder.andWhere('category.slug = :category', { category: filter.category });
    }

    if (filter.categoryId) {
      queryBuilder.andWhere('product.categoryId = :categoryId', { categoryId: filter.categoryId });
    }

    if (filter.categoryIds && filter.categoryIds.length > 0) {
      queryBuilder.andWhere('product.categoryId IN (:...categoryIds)', { categoryIds: filter.categoryIds });
    }

    if (filter.brand) {
      queryBuilder.andWhere('brand.slug = :brand', { brand: filter.brand });
    }

    if (filter.minPrice !== undefined) {
      queryBuilder.andWhere('product.basePrice >= :minPrice', { minPrice: filter.minPrice });
    }

    if (filter.maxPrice !== undefined) {
      queryBuilder.andWhere('product.basePrice <= :maxPrice', { maxPrice: filter.maxPrice });
    }

    if (filter.isFeatured) {
      queryBuilder.andWhere('product.isFeatured = :isFeatured', { isFeatured: true });
    }

    if (filter.isNew) {
      queryBuilder.andWhere('product.isNew = :isNew', { isNew: true });
    }

    const sortBy = filter.sortBy || 'createdAt';
    const sortOrder = filter.sortOrder === 'asc' ? 'ASC' : 'DESC';
    queryBuilder.orderBy(`product.${sortBy}`, sortOrder);

    const page = Math.max(1, filter.page || 1);
    const limit = Math.min(100, Math.max(1, filter.limit || 24));
    const [items, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items: items.map((product) => this.mapLocalProduct(product)), total };
  }

  private mapLocalCategory(category: Category): SkeyCategory {
    return {
      id: category.id,
      parentId: category.parentId,
      name: category.name,
      nameAr: category.nameAr,
      slug: category.slug,
      description: category.description,
      descriptionAr: category.descriptionAr,
      icon: category.icon,
      imageUrl: category.imageUrl,
      bannerImageUrl: category.bannerImageUrl,
      color: category.color,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      isFeatured: category.isFeatured,
      isVisibleOnHome: category.isVisibleOnHome,
      productCount: category.productCount,
      metaTitle: category.metaTitle,
      metaDescription: category.metaDescription,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
      deletedAt: category.deletedAt,
      children: category.children?.map(this.mapLocalCategory),
    };
  }

  private mapLocalProduct(product: Product): SkeyProduct {
    // costPrice is intentionally excluded: it must not leak into public Product API responses.
    const { costPrice, ...publicProduct } = product;
    void costPrice;
    return {
      ...publicProduct,
      category: product.category || undefined,
      brand: product.brand || undefined,
      images: product.images || [],
      variants: product.variants || [],
    } as unknown as SkeyProduct;
  }

  private mapLocalCustomer(user: User): SkeyCustomer {
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      dateOfBirth: user.dateOfBirth,
      gender: user.gender,
      isActive: user.isActive,
      isVerified: user.isVerified,
      lastLoginAt: user.lastLoginAt,
      loginCount: user.loginCount,
      preferredLanguage: user.preferredLanguage,
      preferredCurrency: user.preferredCurrency,
      timezone: user.timezone,
      metadata: user.metadata,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      deletedAt: user.deletedAt,
    };
  }
}

export const skeyDataService = new SkeyDataService();
