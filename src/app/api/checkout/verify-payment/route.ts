/**
 * POST /api/checkout/verify-payment
 *
 * ABA PayWay calls this endpoint after a transaction completes (return_url).
 * It also serves as the landing target when the user's browser is redirected back.
 *
 * We call ABA's check-transaction-2 to verify the status (never trust params alone),
 * then update the Order status accordingly and redirect the user to /payment/return.
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { clearCart } from '@/actions/cart';
import { checkTransaction } from '@/lib/payway';
import { decrementStock } from '@/lib/stock';
import { notifyPaidOrder } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    // ABA sends tran_id in the POST body (form-encoded or JSON — accept both)
    const contentType = req.headers.get('content-type') ?? '';
    let tran_id: string | null = null;

    if (contentType.includes('application/json')) {
      const json = await req.json();
      tran_id = json.tran_id ?? null;
    } else {
      // form-encoded
      const form = await req.formData();
      tran_id = (form.get('tran_id') as string) ?? null;
    }

    if (!tran_id) {
      return NextResponse.json({ error: 'Missing tran_id' }, { status: 400 });
    }

    await processPayment(tran_id);

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
    return NextResponse.redirect(`${appUrl}/payment/return?tran_id=${tran_id}`, 302);
  } catch (err) {
    console.error('[verify-payment POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ABA can also GET this URL in some configurations
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tran_id = searchParams.get('tran_id');
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');

  if (!tran_id) {
    return NextResponse.redirect(`${appUrl}/checkout`);
  }

  try {
    await processPayment(tran_id);
  } catch (err) {
    console.error('[verify-payment GET]', err);
  }

  return NextResponse.redirect(`${appUrl}/payment/return?tran_id=${tran_id}`);
}

// ── Shared logic ──────────────────────────────────────────────────────────────

async function processPayment(tran_id: string) {
  // Find the order
  const order = await prisma.order.findUnique({ where: { id: tran_id } });
  if (!order) {
    throw new Error(`Order ${tran_id} not found`);
  }

  // Already processed — idempotent
  if (order.status !== 'pending') return;

  // Verify with ABA
  const result = await checkTransaction(tran_id);

  let newStatus: string;
  switch (result.paymentStatus) {
    case 'APPROVED':
      newStatus = 'processing';
      break;
    case 'DECLINED':
    case 'CANCELLED':
      newStatus = 'cancelled';
      break;
    default:
      // PENDING / PRE-AUTH — leave as-is, the return page will reflect it
      newStatus = order.status;
  }

  await prisma.order.update({
    where: { id: tran_id },
    data: {
      status: newStatus,
      abaTransactionId: tran_id,
    },
  });

  // Only clear the cart after a confirmed successful payment
  if (newStatus === 'processing') {
    // Atomically decrement stock — throws if stock was already exhausted
    const orderItems = await prisma.orderItem.findMany({
      where: { orderId: tran_id },
      include: { product: true },
    });
    await decrementStock(
      orderItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        name: i.product.name,
      }))
    );

    await clearCart(order.userId);

    // Best-effort owner notification; DB updates are already committed.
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
      method: 'ABA PayWay',
    });
  }
}
