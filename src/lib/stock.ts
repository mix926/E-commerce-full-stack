/**
 * Atomic stock decrement utility.
 *
 * Uses a Prisma interactive transaction with a raw SQL
 * `SELECT ... FOR UPDATE` row lock so that two concurrent
 * requests for the last unit cannot both succeed.
 *
 * Flow per item:
 *   1. Lock the product row (FOR UPDATE — blocks other transactions)
 *   2. Read current stock
 *   3. If stock < requested quantity → throw, transaction rolls back
 *   4. Decrement stock
 *
 * The MySQL CHECK constraint (stock >= 0) is a final safety net at
 * the DB level in case this logic is ever bypassed.
 */

import { prisma } from '@/lib/prisma';

export interface StockItem {
  productId: string;
  quantity: number;
  name?: string; // for error messages
}

/**
 * Atomically decrement stock for multiple items inside a single
 * serialisable transaction. Throws if any item has insufficient stock.
 *
 * Usage:
 *   await decrementStock([{ productId, quantity, name }])
 *
 * Call this inside the same Prisma transaction you use to create
 * the order, or call it on its own — it manages its own transaction.
 */
export async function decrementStock(items: StockItem[]): Promise<void> {
  await prisma.$transaction(async (tx) => {
    for (const item of items) {
      // Lock the row for this product so no other transaction can
      // read/write it until we commit.
      const rows = await tx.$queryRaw<{ stock: number }[]>`
        SELECT stock FROM Product
        WHERE id = ${item.productId}
        FOR UPDATE
      `;

      if (!rows.length) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      const currentStock = rows[0].stock;

      if (currentStock < item.quantity) {
        const label = item.name ? `"${item.name}"` : item.productId;
        throw new Error(
          currentStock === 0
            ? `${label} is out of stock.`
            : `Only ${currentStock} left in stock for ${label} (you requested ${item.quantity}).`
        );
      }

      await tx.$executeRaw`
        UPDATE Product
        SET stock = stock - ${item.quantity}
        WHERE id = ${item.productId}
      `;
    }
  });
}
