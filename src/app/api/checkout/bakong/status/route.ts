/**
 * GET /api/checkout/bakong/status?orderId=...
 *
 * Polled by the client while the QR is displayed.
 * Calls the Bakong Open API (check_transaction_by_md5) with the order's md5:
 *  - paid      → mark order 'processing', store the bakong hash, clear the cart
 *  - not paid  → return pending (client keeps polling)
 *  - expired   → return expired so the client stops polling
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { clearCart } from '@/actions/cart';
import { checkTransactionByMD5 } from '@/lib/bakong';
import { decrementStock } from '@/lib/stock';
import { notifyPaidOrder } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('orderId');
    if (!orderId) {
      return NextResponse.json({ error: 'Missing orderId' }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: session.userId },
    });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // ── Already paid? ────────────────────────────────────────────────────────
    if (order.status !== 'pending') {
      return NextResponse.json({
        status: order.status === 'processing' || order.status === 'shipped' || order.status === 'delivered'
          ? 'paid'
          : order.status,
        orderId: order.id,
      });
    }

    // ── Expired? ───────────────────────────────────────────────────────────────
    if (order.qrExpiration && Date.now() > order.qrExpiration.getTime()) {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: 'cancelled' },
      });
      return NextResponse.json({ status: 'expired', orderId: order.id });
    }

    if (!order.bakongMd5) {
      return NextResponse.json({ status: 'error', message: 'Order has no QR' }, { status: 400 });
    }

    // ── Check Bakong ──────────────────────────────────────────────────────────
    const { paid, transaction } = await checkTransactionByMD5(order.bakongMd5);

    if (paid && transaction) {
      // Atomically decrement stock — throws if stock was already exhausted
      const orderItems = await prisma.orderItem.findMany({
        where: { orderId: order.id },
        include: { product: true },
      });
      await decrementStock(
        orderItems.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          name: i.product.name,
        }))
      );

      await prisma.order.update({
        where: { id: order.id },
        data: { status: 'processing', bakongHash: transaction.hash },
      });

      await clearCart(order.userId);

      // Best-effort owner notification; the DB is already updated, so a
      // Telegram outage must not fail the poll response.
      const buyer = await prisma.user.findUnique({
        where: { id: order.userId },
        select: { name: true, email: true },
      });
      await notifyPaidOrder({
        orderId: order.id,
        total: order.total,
        items: orderItems.map((i) => ({
          name: i.product.name,
          quantity: i.quantity,
          price: i.price,
        })),
        buyerName: buyer?.name ?? null,
        buyerEmail: buyer?.email ?? '',
        method: 'Bakong KHQR',
      });

      return NextResponse.json({
        status: 'paid',
        orderId: order.id,
        transaction: {
          hash: transaction.hash,
          fromAccountId: transaction.fromAccountId,
          toAccountId: transaction.toAccountId,
          amount: transaction.amount,
          currency: transaction.currency,
        },
      });
    }

    return NextResponse.json({ status: 'pending', orderId: order.id });
  } catch (err) {
    console.error('[bakong/status]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
