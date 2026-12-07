/**
 * POST /api/checkout/bakong/create
 *
 * Bakong KHQR payment flow:
 * 1. Validate session + cart, compute totals server-side.
 * 2. Create a PENDING order in the DB.
 * 3. Generate a dynamic KHQR string (tied to the order via bill number)
 *    and render it as a QR image (data URL).
 * 4. Save the md5 + expiration on the order.
 * 5. Return the QR image + order info. The client shows it in a modal
 *    and polls /api/checkout/bakong/status until paid or expired.
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { getOrCreateCart } from '@/actions/cart';
import { generateKHQRForOrder, renderQRImage } from '@/lib/bakong';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
    }

    // ── Parse body ────────────────────────────────────────────────────────────
    const body = await req.json();
    const { address, city, zip, country, notes, promoCode = '' } = body as {
      address: string;
      city: string;
      zip: string;
      country: string;
      notes?: string;
      promoCode?: string;
    };

    if (!address || !city || !zip || !country) {
      return NextResponse.json({ error: 'All address fields are required' }, { status: 400 });
    }

    let fullAddress = `${address}, ${city}, ${zip}, ${country}`;
    if (notes) fullAddress += ` (Note: ${notes})`;

    // ── Cart ──────────────────────────────────────────────────────────────────
    const cart = await getOrCreateCart(session.userId);
    if (!cart.items || cart.items.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty' }, { status: 400 });
    }

    // ── Totals (computed server-side, never trust the client) ───────────────
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const promo = promoCode.trim().toUpperCase();
    let discount = 0;
    let shipping = subtotal > 50 ? 0 : 9.99;

    if (promo === 'WELCOME10') discount = subtotal * 0.1;
    else if (promo === 'SAVE20' && subtotal >= 100) discount = 20;
    else if (promo === 'FREESHIP') shipping = 0;

    const grandTotal =
      Math.round(Math.max(0, subtotal - discount + shipping) * 100) / 100;

    if (grandTotal <= 0) {
      return NextResponse.json({ error: 'Invalid order amount' }, { status: 400 });
    }

    // ── Create PENDING order ──────────────────────────────────────────────────
    const order = await prisma.order.create({
      data: {
        userId: session.userId,
        total: grandTotal,
        address: fullAddress,
        status: 'pending',
        paymentMethod: 'Bakong KHQR',
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
    });

    // ── Generate KHQR ─────────────────────────────────────────────────────────
    let khqr;
    try {
      khqr = generateKHQRForOrder({
        amount: grandTotal,
        billNumber: order.id,
      });
    } catch (err) {
      // Roll back the order if KHQR generation fails
      await prisma.order.delete({ where: { id: order.id } });
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'KHQR generation failed' },
        { status: 500 }
      );
    }

    // ── Render QR image ───────────────────────────────────────────────────────
    const qrImage = await renderQRImage(khqr.qr);

    // ── Persist md5 + expiration ──────────────────────────────────────────────
    await prisma.order.update({
      where: { id: order.id },
      data: {
        bakongMd5: khqr.md5,
        qrExpiration: new Date(khqr.expiresAt),
      },
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: grandTotal,
      currency: 'USD',
      qrImage,       // data:image/png;base64,...
      qrMd5: khqr.md5,
      expiresAt: khqr.expiresAt,
      merchantName: process.env.BAKONG_MERCHANT_NAME ?? 'E-Commerce Store',
    });
  } catch (err) {
    console.error('[bakong/create]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
