import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { assertSkeySchemaReady, getSchemaReadinessReport } from '../repositories/skey/skeySchemaConfig';

dotenv.config();

export const SKEY_ENABLED = process.env.SKEY_ENABLED === 'true';
export const SKEY_MODE = process.env.SKEY_MODE || 'development';
export const isSkeyProductionMode = (): boolean => SKEY_MODE === 'skey';

const skeyDataSourceOptions: any = {
  type: 'postgres',
  host: process.env.SKEY_DB_HOST || 'localhost',
  port: parseInt(process.env.SKEY_DB_PORT || '5432', 10),
  username: process.env.SKEY_DB_USERNAME || 'postgres',
  password: process.env.SKEY_DB_PASSWORD || 'postgres',
  database: process.env.SKEY_DB_NAME || 'skey',
  schema: process.env.SKEY_DB_SCHEMA || 'public',
  // Hosted/ERP PostgreSQL instances (e.g. Neon, RDS) require TLS. Enabled
  // explicitly via SKEY_DB_SSL=true — off by default, unchanged otherwise.
  ssl:
    process.env.SKEY_DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  poolSize: parseInt(process.env.SKEY_DB_POOL_SIZE || '10', 10),
  synchronize: false,
  logging: process.env.SKEY_DB_LOGGING === 'true',
  extra: {
    max: parseInt(process.env.SKEY_DB_POOL_MAX || '10', 10),
    idleTimeoutMillis: parseInt(process.env.SKEY_DB_IDLE_TIMEOUT || '30000', 10),
    connectionTimeoutMillis: parseInt(process.env.SKEY_DB_CONNECTION_TIMEOUT || '5000', 10),
  },
};

let SkeyDataSource: DataSource | null = null;
let skeyConnectionStatus: 'unknown' | 'connected' | 'failed' = 'unknown';

export const getSkeyDataSource = (): DataSource | null => SkeyDataSource;

export const isSkeyConnected = (): boolean => skeyConnectionStatus === 'connected';

export const initializeSkeyDatabase = async (): Promise<DataSource | null> => {
  if (!SKEY_ENABLED) {
    console.log('ℹ️ Skey integration is disabled (SKEY_ENABLED !== true)');
    return null;
  }

  if (SkeyDataSource?.isInitialized) {
    return SkeyDataSource;
  }

  // In production Skey mode, refuse to connect (and therefore refuse to map
  // data) until the real Skey schema has been explicitly confirmed.
  if (isSkeyProductionMode()) {
    try {
      assertSkeySchemaReady();
    } catch (error) {
      skeyConnectionStatus = 'failed';
      const report = getSchemaReadinessReport();
      console.error('🚨 Skey is configured as the source of truth (SKEY_MODE=skey) but the real schema is not confirmed.');
      console.error('   Missing configuration:', report.unconfirmedItems.join('; '));
      console.error('   Set SKEY_SCHEMA_CONFIRMED=true and provide the real SKEY_*_TABLE / SKEY_*_COL environment variables.');
      SkeyDataSource = null;
      return null;
    }
  }

  try {
    SkeyDataSource = new DataSource(skeyDataSourceOptions);
    await SkeyDataSource.initialize();
    skeyConnectionStatus = 'connected';
    console.log('✅ Skey PostgreSQL database connected successfully');
    return SkeyDataSource;
  } catch (error) {
    skeyConnectionStatus = 'failed';
    console.error('❌ Failed to connect to Skey PostgreSQL database:', (error as Error).message);
    if (isSkeyProductionMode()) {
      console.error('🚨 Skey is configured as the source of truth (SKEY_MODE=skey). Master-data requests will be rejected until Skey is available.');
    } else {
      console.warn('⚠️ Skey Store will fall back to local database for categories, products, customers and inventory');
    }
    SkeyDataSource = null;
    return null;
  }
};

export const closeSkeyDatabase = async (): Promise<void> => {
  if (SkeyDataSource?.isInitialized) {
    await SkeyDataSource.destroy();
    SkeyDataSource = null;
    skeyConnectionStatus = 'unknown';
    console.log('🔌 Skey database connection closed');
  }
};
