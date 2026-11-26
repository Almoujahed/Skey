import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import path from 'path';

import {
  User, Role, Permission, UserRole, RolePermission,
  UserAddress, UserPaymentMethod, RefreshToken,
  Category, Brand, Product, ProductImage, ProductVariant, ProductReview, ImageAsset,
  ShoppingCart, CartItem, Order, OrderItem, OrderStatusHistory,
  Wallet, WalletTransaction, Notification, Coupon,
  DeliveryZone, Driver, DriverAssignment, Banner
} from '../models';

dotenv.config();

const isSqlite = process.env.DB_TYPE === 'sqlite';
const sqliteFile = process.env.DB_FILE || path.join(process.cwd(), 'data', 'blinkit.sqlite');
const databaseUrl = process.env.DATABASE_URL;

const dataSourceOptions: any = {
  type: isSqlite ? 'sqlite' : 'postgres',
  database: isSqlite ? sqliteFile : process.env.DB_NAME || 'blinkit',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.DB_LOGGING === 'true',
  entities: [
    User, Role, Permission, UserRole, RolePermission,
    UserAddress, UserPaymentMethod, RefreshToken,
    Category, Brand, Product, ProductImage, ProductVariant, ProductReview,
    ShoppingCart, CartItem, Order, OrderItem, OrderStatusHistory, ImageAsset,
    Wallet, WalletTransaction, Notification, Coupon,
    DeliveryZone, Driver, DriverAssignment, Banner
  ],
  // NOTE: migrations are not executed at runtime (migrationsRun is not enabled) and the
  // schema is managed via synchronize/one-time bootstrap. The glob must target compiled
  // .js files only: TypeORM loads migration files during initialize(), and requiring
  // .ts sources from a dist/ or serverless build throws "Unexpected strict mode reserved word".
  migrations: isSqlite ? [] : [path.join(__dirname, '../../migrations/**/*.js')],
  subscribers: [path.join(__dirname, '../subscribers/**/*.ts')],
};

if (isSqlite) {
  dataSourceOptions.database = sqliteFile;
  dataSourceOptions.synchronize = true;
} else if (databaseUrl) {
  // External hosting style DATABASE_URL takes precedence
  dataSourceOptions.url = databaseUrl;
  dataSourceOptions.ssl = process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined;
} else {
  dataSourceOptions.host = process.env.DB_HOST || 'localhost';
  dataSourceOptions.port = parseInt(process.env.DB_PORT || '5432', 10);
  dataSourceOptions.username = process.env.DB_USERNAME || 'postgres';
  dataSourceOptions.password = process.env.DB_PASSWORD || 'postgres';
  dataSourceOptions.schema = process.env.DB_SCHEMA || 'public';
  dataSourceOptions.poolSize = parseInt(process.env.DB_POOL_SIZE || '20', 10);
  dataSourceOptions.extra = {
    max: parseInt(process.env.DB_POOL_MAX || '20', 10),
    idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10),
    connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || '2000', 10),
  };
}

export const AppDataSource = new DataSource(dataSourceOptions);

export const initializeDatabase = async (): Promise<DataSource> => {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
    console.log('✅ Database connected successfully');
  }
  return AppDataSource;
};

export const closeDatabase = async (): Promise<void> => {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
    console.log('🔌 Database connection closed');
  }
};
