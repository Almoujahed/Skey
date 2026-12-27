import { AppDataSource } from '../../config/database';
import { MerchantStore, MerchantStoreStatus } from '../../models/MerchantStore';
import { User } from '../../models/User';
import { Role } from '../../models/Role';
import { UserRole } from '../../models/UserRole';
import { Product } from '../../models/Product';
import { Order } from '../../models/Order';
import { ValidationError, NotFoundError, ConflictError } from '../../utils/errors';
import { generateRandomToken, hashPassword } from '../../utils/helpers';

const SUBDOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESERVED_SUBDOMAINS = new Set(['www', 'admin', 'api', 'app', 'portal', 'merchant', 'merchants', 'store', 'm', 'login']);

export const normalizeSubdomain = (raw: unknown): string => {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63)
    .replace(/-+$/g, '');
};

export class MerchantService {
  async listStores() {
    const stores = await AppDataSource.getRepository(MerchantStore).find({
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });

    return Promise.all(
      stores.map(async (store) => {
        const productCount = await AppDataSource.getRepository(Product).count({
          where: { supplierId: store.id },
        });
        return {
          id: store.id,
          storeName: store.storeName,
          subdomain: store.subdomain,
          partnerEmail: store.partnerEmail,
          status: store.status,
          ownerName: store.user ? `${store.user.firstName} ${store.user.lastName}`.trim() : '',
          ownerEmail: store.user?.email ?? '',
          productCount,
          createdAt: store.createdAt,
        };
      })
    );
  }

  async createStore(input: Record<string, unknown>) {
    const storeName = typeof input.storeName === 'string' ? input.storeName.trim() : '';
    if (storeName.length < 2 || storeName.length > 150) {
      throw new ValidationError('Store name must be between 2 and 150 characters');
    }

    const subdomain = normalizeSubdomain(input.subdomain || storeName);
    if (!SUBDOMAIN_RE.test(subdomain) || RESERVED_SUBDOMAINS.has(subdomain)) {
      throw new ValidationError('Subdomain must be 3–63 lowercase letters, numbers or hyphens and not reserved');
    }

    const partnerEmail = typeof input.partnerEmail === 'string' ? input.partnerEmail.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(partnerEmail)) {
      throw new ValidationError('A valid partnerEmail is required');
    }

    const ownerFirstName = typeof input.ownerFirstName === 'string' ? input.ownerFirstName.trim() : '';
    const ownerLastName = typeof input.ownerLastName === 'string' ? input.ownerLastName.trim() : '';
    if (ownerFirstName.length < 2 || ownerLastName.length < 2) {
      throw new ValidationError('Owner first and last names are required');
    }

    const ownerEmail = typeof input.ownerEmail === 'string' ? input.ownerEmail.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(ownerEmail)) {
      throw new ValidationError('A valid ownerEmail is required');
    }

    const storeRepo = AppDataSource.getRepository(MerchantStore);
    const subOwner = await storeRepo
      .createQueryBuilder('store')
      .where('store.subdomain = :subdomain', { subdomain })
      .withDeleted()
      .getOne();
    if (subOwner) throw new ConflictError(`Subdomain '${subdomain}' is already taken`);

    const emailOwner = await storeRepo
      .createQueryBuilder('store')
      .where('store.partnerEmail = :partnerEmail', { partnerEmail })
      .withDeleted()
      .getOne();
    if (emailOwner) throw new ConflictError('Partner email is already registered');

    const userEmailOwner = await AppDataSource.getRepository(User)
      .createQueryBuilder('user')
      .where('user.email = :ownerEmail', { ownerEmail })
      .withDeleted()
      .getOne();
    if (userEmailOwner) throw new ConflictError('Owner email is already registered');

    const status: MerchantStoreStatus = input.status === 'trial' || input.status === 'suspended' ? input.status : 'active';
    const tempPassword =
      typeof input.password === 'string' && input.password.length >= 8 ? input.password : generateRandomToken(16);
    const passwordHash = await hashPassword(tempPassword);

    const saved = await AppDataSource.transaction(async (manager) => {
      const user = await manager.getRepository(User).save(
        manager.getRepository(User).create({
          email: ownerEmail,
          passwordHash,
          firstName: ownerFirstName,
          lastName: ownerLastName,
          role: 'merchant',
          isActive: true,
          isVerified: true,
          preferredLanguage: 'ar',
          preferredCurrency: 'YER',
        } as Partial<User>)
      );

      const roleRepo = manager.getRepository(Role);
      let merchantRole = await roleRepo.findOne({ where: { name: 'merchant' } });
      if (!merchantRole) {
        merchantRole = await roleRepo.save(
          roleRepo.create({ name: 'merchant', displayName: 'Merchant', description: 'Partner merchant store owner' })
        );
      }
      await manager.getRepository(UserRole).save({ userId: user.id, roleId: merchantRole.id });

      return manager.getRepository(MerchantStore).save(
        manager.getRepository(MerchantStore).create({
          userId: user.id,
          storeName,
          subdomain,
          partnerEmail,
          status,
        })
      );
    });

    return {
      id: saved.id,
      storeName: saved.storeName,
      subdomain: saved.subdomain,
      partnerEmail: saved.partnerEmail,
      status: saved.status,
      ownerName: `${ownerFirstName} ${ownerLastName}`,
      ownerEmail,
      createdAt: saved.createdAt,
      ...(typeof input.password === 'string' && input.password.length >= 8 ? {} : { temporaryPassword: tempPassword }),
    };
  }

  async getPublicStorefront(subdomainRaw: string) {
    const subdomain = normalizeSubdomain(subdomainRaw);
    const store = await AppDataSource.getRepository(MerchantStore).findOne({
      where: { subdomain },
      relations: ['user'],
    });
    if (!store || store.status === 'suspended') {
      throw new NotFoundError('Merchant store not found');
    }

    const products = await AppDataSource.getRepository(Product).find({
      where: { supplierId: store.id, isActive: true },
      relations: ['images', 'category'],
      take: 60,
    });

    return {
      id: store.id,
      storeName: store.storeName,
      subdomain: store.subdomain,
      status: store.status,
      ownerName: store.user ? `${store.user.firstName} ${store.user.lastName}`.trim() : '',
      products: products.map((p) => {
        const { costPrice, ...safe } = p;
        void costPrice;
        return safe;
      }),
    };
  }

  async getMyStore(userId: string) {
    const store = await AppDataSource.getRepository(MerchantStore).findOne({
      where: { userId },
      relations: ['user'],
    });
    if (!store) throw new NotFoundError('Merchant store not found for this account');

    const products = await AppDataSource.getRepository(Product).find({
      where: { supplierId: store.id },
      relations: ['images'],
    });

    const productIds = products.map((p) => p.id);
    let ordersCount = 0;
    let revenue = 0;
    if (productIds.length > 0) {
      const rows = await AppDataSource.getRepository(Order)
        .createQueryBuilder('order')
        .leftJoin('order.items', 'item')
        .select('COUNT(DISTINCT order.id)', 'ordersCount')
        .addSelect('COALESCE(SUM(item.total), 0)', 'revenue')
        .where('item.productId IN (:...productIds)', { productIds })
        .andWhere('order.deletedAt IS NULL')
        .andWhere("order.status != 'cancelled'")
        .getRawOne();
      ordersCount = Number(rows?.ordersCount) || 0;
      revenue = Math.round((Number(rows?.revenue) || 0) * 100) / 100;
    }

    return {
      id: store.id,
      storeName: store.storeName,
      subdomain: store.subdomain,
      partnerEmail: store.partnerEmail,
      status: store.status,
      ownerName: `${store.user.firstName} ${store.user.lastName}`.trim(),
      createdAt: store.createdAt,
      stats: {
        productsCount: products.length,
        activeProductsCount: products.filter((p) => p.isActive).length,
        ordersCount,
        revenue,
      },
      products: products.map((p) => {
        const { costPrice, ...safe } = p;
        void costPrice;
        return safe;
      }),
    };
  }
}

export const merchantService = new MerchantService();
