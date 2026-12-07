/**
 * POST /api/checkout/create-payment
 *
 * Flow:
 * 1. Validate the user session and cart.
 * 2. Compute totals and promo discounts (server-side only — never trust client).
 * 3. Create a PENDING Order in the database.
 * 4. Build + sign the ABA PayWay purchase parameters (HMAC-SHA512 hash).
 * 5. Return the signed fields to the client.
 * 6. The client auto-submits a hidden <form> directly to ABA's checkout endpoint
 *    (this is the standard ABA hosted-checkout integration pattern).
 *
 * ABA then handles the payment and POSTs back to /api/checkout/verify-payment,
 * and also redirects the user's browser to /payment/return.
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { getOrCreateCart } from '@/actions/cart';
import { getReqTime, generateHash, MERCHANT_ID, BASE_URL } from '@/lib/payway';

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

    // ── Totals (computed server-side) ─────────────────────────────────────────
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const promo = promoCode.trim().toUpperCase();
    let discount = 0;
    let shippingFee = subtotal > 50 ? 0 : 9.99;

    if (promo === 'WELCOME10') discount = subtotal * 0.1;
    else if (promo === 'SAVE20' && subtotal >= 100) discount = 20;
    else if (promo === 'FREESHIP') shippingFee = 0;

    const grandTotal =
      Math.round(Math.max(0, subtotal - discount + shippingFee) * 100) / 100;

    // ── Create PENDING order ──────────────────────────────────────────────────
    const order = await prisma.order.create({
      data: {
        userId: session.userId,
        total: grandTotal,
        address: fullAddress,
        status: 'pending',
        paymentMethod: 'ABA PayWay',
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
    });

    // ── Build signed ABA PayWay params ────────────────────────────────────────
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
    const req_time = getReqTime();
    const tran_id = order.id;
    const amount = grandTotal.toFixed(2);

    // Items — base64-encoded JSON (description only, not used for pricing by ABA)
    const itemsB64 = Buffer.from(
      JSON.stringify(
        cart.items.map((i) => ({
          name: i.product.name,
          quantity: i.quantity,
          price: i.product.price,
        }))
      )
    ).toString('base64');

    // return_url must be base64-encoded per ABA docs
    const return_url = Buffer.from(
      `${appUrl}/api/checkout/verify-payment`
    ).toString('base64');

    const cancel_url = `${appUrl}/checkout`;
    const continue_success_url = `${appUrl}/payment/return?tran_id=${order.id}`;

    const nameParts = (session.name ?? '').split(' ');
    const firstname = nameParts[0] ?? '';
    const lastname = nameParts.slice(1).join(' ');

    const shippingStr = shippingFee > 0 ? String(shippingFee.toFixed(2)) : '';

    const hash = generateHash({
      req_time,
      tran_id,
      amount,
      items: itemsB64,
      shipping: shippingStr,
      firstname,
      lastname,
      email: session.email ?? '',
      return_url,
      cancel_url,
      continue_success_url,
    });

    // ── Return form fields to client ──────────────────────────────────────────
    return NextResponse.json({
      success: true,
      orderId: order.id,
      // The client POSTs these fields directly to ABA's purchase endpoint
      abaEndpoint: `${BASE_URL}/api/payment-gateway/v1/payments/purchase`,
      fields: {
        req_time,
        merchant_id: MERCHANT_ID,
        tran_id,
        amount,
        items: itemsB64,
        ...(shippingStr ? { shipping: shippingStr } : {}),
        firstname,
        lastname,
        email: session.email ?? '',
        return_url,
        cancel_url,
        continue_success_url,
        hash,
      },
    });
  } catch (err) {
    console.error('[create-payment]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
