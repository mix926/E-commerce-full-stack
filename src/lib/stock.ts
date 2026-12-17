/**
 * Atomic stock decrement utility.
 *
 * Uses a Prisma interactive transaction with conditional updates
 * (`UPDATE ... WHERE stock >= quantity`) so that two concurrent requests
 * for the last unit cannot both succeed: the database compares-and-decrements
 * in one statement, and a row whose stock is too low matches zero rows.
 *
 * Flow per item:
 *   1. Conditionally decrement: UPDATE Product SET stock = stock - qty
 *      WHERE id = ? AND stock >= qty  (atomic, race-free)
 *   2. If zero rows matched → product is missing or stock is
 *     insufficient → throw, transaction rolls back everything
 *
 * No raw SQL is used: Prisma quotes table/column identifiers correctly
 * ("Product"), which matters on Postgres where unquoted identifiers fold
 * to lowercase.
 */

import { prisma } from '@/lib/prisma';

export interface StockItem {
  productId: string;
  quantity: number;
  name?: string; // for error messages
}

/**
 * Atomically decrement stock for multiple items inside a single
 * transaction. Throws if any item has insufficient stock.
 *
 * Usage:
 *   await decrementStock([{ productId, quantity, name }])
 */
export async function decrementStock(items: StockItem[]): Promise<void> {
  await prisma.$transaction(async (tx) => {
    for (const item of items) {
      const result = await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      if (result.count === 0) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stock: true },
        });

        if (!product) {
          throw new Error(`Product not found: ${item.productId}`);
        }

        const label = item.name ? `"${item.name}"` : item.productId;
        throw new Error(
          product.stock === 0
            ? `${label} is out of stock.`
            : `Only ${product.stock} left in stock for ${label} (you requested ${item.quantity}).`
        );
      }
    }
  });
}

