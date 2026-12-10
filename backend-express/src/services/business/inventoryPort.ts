import { EntityManager } from 'typeorm';
import { Product } from '../../models/Product';
import { InventoryMovement } from '../../models/InventoryMovement';
import { ValidationError } from '../../utils/errors';
import { SKEY_ENABLED, isSkeyProductionMode } from '../../config/skeyDatabase';

/**
 * Inventory port — the single write gateway for product stock.
 *
 * Current implementation: atomic conditional updates on the LOCAL products
 * table, correct on both SQLite and PostgreSQL. The conditional
 * `stock_quantity >= :qty` guard in the same UPDATE statement makes the
 * check-and-deduct race-safe — never read-then-write.
 *
 * ERP readiness: when Skey ERP becomes the stock authority
 * (SKEY_ENABLED && SKEY_MODE=skey), a SkeyErpStockAdapter implementing the
 * same operations (reserve/commit/cancel/restore with ERP-side idempotency
 * keys) replaces the local functions behind this port, so orderService does
 * not change. The official ERP reservation/commit interface is BLOCKED on
 * the Skey ERP team; nothing here pretends it exists.
 */

// Throws when the store is in production Skey mode: the local products table
// must not be written as a competing source of stock truth.
export const assertLocalStockAuthority = (): void => {
  if (SKEY_ENABLED && isSkeyProductionMode()) {
    throw new ValidationError(
      'Local stock writes are disabled: Skey ERP is the source of truth for inventory.'
    );
  }
};

// SQLite is a single-writer engine: two overlapping transactions on the
// driver's one connection corrupt each other's commit ("cannot start a
// transaction within a transaction" / lost commit). Stock-mutating order
// operations are therefore serialized in-process on SQLite — the engine
// serializes writers anyway, so nothing is lost. PostgreSQL production uses
// row-level locking through the atomic conditional updates and skips this.
let stockQueue: Promise<unknown> = Promise.resolve();

export const withStockLock = <T>(fn: () => Promise<T>): Promise<T> => {
  if (process.env.DB_TYPE !== 'sqlite') {
    return fn();
  }
  const run = stockQueue.then(fn, fn);
  stockQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
};

const assertPositiveInteger = (quantity: number): number => {
  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    throw new ValidationError('Stock quantity must be a positive integer');
  }
  return qty;
};

// Keeps the derived is_in_stock flag in sync without a read-modify-write race.
const syncInStockFlag = async (manager: EntityManager, productId: string): Promise<void> => {
  await manager
    .getRepository(Product)
    .createQueryBuilder()
    .update(Product)
    .set({ isInStock: () => 'stock_quantity > 0' })
    .where('id = :id', { id: productId })
    .execute();
};

/**
 * Atomically deducts stock. Fails with ValidationError when the available
 * quantity is insufficient — the caller's transaction then rolls back, so a
 * failed multi-item order never leaves partial deductions.
 */
export const deductStock = async (
  manager: EntityManager,
  productId: string,
  quantity: number,
  opts?: { source?: string; referenceId?: string | null }
): Promise<void> => {
  // Fail loudly (never deduct silently) when Skey ERP owns inventory but no
  // ERP stock adapter is active: an unverified local deduction is worse than
  // a clear refusal.
  assertLocalStockAuthority();
  const qty = assertPositiveInteger(quantity);
  const product = await manager.getRepository(Product).findOne({
    where: { id: productId },
    ...(process.env.DB_TYPE !== 'sqlite' ? { lock: { mode: 'pessimistic_write' as const } } : {}),
  });
  if (!product) throw new ValidationError(`Product ${productId} not found`);
  const stockBefore = Number(product.stockQuantity);

  const result = await manager
    .getRepository(Product)
    .createQueryBuilder()
    .update(Product)
    .set({ stockQuantity: () => `stock_quantity - ${qty}` })
    .where('id = :id', { id: productId })
    .andWhere('stock_quantity >= :qty', { qty })
    .execute();

  if (!result.affected) {
    throw new ValidationError(`Insufficient stock for product ${productId}`);
  }
  await manager.getRepository(InventoryMovement).save(
    manager.getRepository(InventoryMovement).create({
      productId,
      kind: 'deduct',
      quantity: qty,
      stockBefore,
      stockAfter: stockBefore - qty,
      source: opts?.source ?? 'stock.deduct',
      referenceId: opts?.referenceId ?? null,
    })
  );
  console.log(`📦 STOCK_MOVEMENT kind=deduct productId=${productId} quantity=${qty}`);
  await syncInStockFlag(manager, productId);
};

/**
 * Restores previously deducted stock. Addition cannot violate availability;
 * idempotency (restore exactly once per order lifecycle) is enforced by the
 * status guards in orderService, not here.
 */
export const restoreStock = async (
  manager: EntityManager,
  productId: string,
  quantity: number,
  opts?: { source?: string; referenceId?: string | null }
): Promise<void> => {
  assertLocalStockAuthority();
  const qty = assertPositiveInteger(quantity);
  const product = await manager.getRepository(Product).findOne({
    where: { id: productId },
    ...(process.env.DB_TYPE !== 'sqlite' ? { lock: { mode: 'pessimistic_write' as const } } : {}),
  });
  if (!product) throw new ValidationError(`Product ${productId} not found`);
  const stockBefore = Number(product.stockQuantity);
  await manager
    .getRepository(Product)
    .createQueryBuilder()
    .update(Product)
    .set({ stockQuantity: () => `stock_quantity + ${qty}` })
    .where('id = :id', { id: productId })
    .execute();
  await manager.getRepository(InventoryMovement).save(
    manager.getRepository(InventoryMovement).create({
      productId,
      kind: 'restore',
      quantity: qty,
      stockBefore,
      stockAfter: stockBefore + qty,
      source: opts?.source ?? 'stock.restore',
      referenceId: opts?.referenceId ?? null,
    })
  );
  console.log(`📦 STOCK_MOVEMENT kind=restore productId=${productId} quantity=${qty}`);
  await syncInStockFlag(manager, productId);
};

/**
 * Records a completed sale (cash on delivery: at first delivery).
 * Independent from stock deduction — counting sales is accounting, not
 * inventory. Idempotency comes from orderService's first-delivery guard.
 */
export const recordSale = async (
  manager: EntityManager,
  productId: string,
  quantity: number
): Promise<void> => {
  const qty = assertPositiveInteger(quantity);
  await manager
    .getRepository(Product)
    .createQueryBuilder()
    .update(Product)
    .set({ totalSold: () => `total_sold + ${qty}` })
    .where('id = :id', { id: productId })
    .execute();
};

/**
 * Reverses a previously recorded sale when a delivered order is cancelled or
 * returned. Floors at zero so accounting can never go negative.
 */
export const voidSale = async (
  manager: EntityManager,
  productId: string,
  quantity: number
): Promise<void> => {
  const qty = assertPositiveInteger(quantity);
  await manager
    .getRepository(Product)
    .createQueryBuilder()
    .update(Product)
    .set({ totalSold: () => `CASE WHEN total_sold >= ${qty} THEN total_sold - ${qty} ELSE 0 END` })
    .where('id = :id', { id: productId })
    .execute();
};
