/**
 * /payment/return
 *
 * ABA PayWay redirects the user here after payment via continue_success_url.
 * The verify-payment API route already updated the order status at this point.
 * We read the order from the DB and show success, pending, or failure.
 */

import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  XCircle,
  ShoppingBag,
  Home,
  ArrowRight,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ tran_id?: string }>;
}

export default async function PaymentReturnPage({ searchParams }: PageProps) {
  const session = await getSession();
  if (!session) redirect('/signin');

  const { tran_id } = await searchParams;

  if (!tran_id) {
    redirect('/');
  }

  const order = await prisma.order.findFirst({
    where: { id: tran_id, userId: session.userId },
    include: { items: { include: { product: true } } },
  });

  if (!order) {
    redirect('/orders');
  }

  // ── Determine state ───────────────────────────────────────────────────────
  const isSuccess = order.status === 'processing' || order.status === 'shipped' || order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';
  const isPending = order.status === 'pending';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        {/* Status card */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Top colour strip */}
          <div
            className={`h-2 w-full ${
              isSuccess
                ? 'bg-gradient-to-r from-emerald-400 to-emerald-600'
                : isCancelled
                ? 'bg-gradient-to-r from-red-400 to-red-600'
                : 'bg-gradient-to-r from-amber-400 to-amber-500'
            }`}
          />

          <div className="p-8 text-center space-y-5">
            {/* Icon */}
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${
                isSuccess
                  ? 'bg-emerald-50'
                  : isCancelled
                  ? 'bg-red-50'
                  : 'bg-amber-50'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              ) : isCancelled ? (
                <XCircle className="w-10 h-10 text-red-500" />
              ) : (
                <Clock className="w-10 h-10 text-amber-500" />
              )}
            </div>

            {/* Heading */}
            <div>
              <h1 className="text-2xl font-black text-gray-900">
                {isSuccess
                  ? 'Payment Successful!'
                  : isCancelled
                  ? 'Payment Failed'
                  : 'Payment Pending'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {isSuccess
                  ? 'Your order has been confirmed and is being processed.'
                  : isCancelled
                  ? 'Your payment was declined or cancelled. No charge was made.'
                  : 'We are waiting for payment confirmation from ABA PayWay.'}
              </p>
            </div>

            {/* Order details */}
            <div className="bg-gray-50 rounded-2xl p-4 space-y-2 text-left">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Order ID</span>
                <span className="font-mono font-semibold text-gray-700 truncate ml-2">
                  {order.id.slice(0, 18)}…
                </span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Payment method</span>
                <span className="font-semibold text-gray-700">
                  {order.paymentMethod ?? 'ABA PayWay'}
                </span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Items</span>
                <span className="font-semibold text-gray-700">
                  {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-1 border-t border-gray-200 mt-1">
                <span>Total paid</span>
                <span className="text-blue-600">${order.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Items preview */}
            {order.items.length > 0 && (
              <div className="space-y-2">
                {order.items.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 text-left"
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-gray-100">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-800 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        Qty {item.quantity} × ${item.price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
                {order.items.length > 3 && (
                  <p className="text-xs text-gray-400 text-center">
                    +{order.items.length - 3} more item(s)
                  </p>
                )}
              </div>
            )}

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {isSuccess ? (
                <>
                  <Link
                    href={`/orders/${order.id}`}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 px-4 rounded-xl transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    View Order
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/"
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold py-3 px-4 rounded-xl transition-colors"
                  >
                    <Home className="w-4 h-4" />
                    Home
                  </Link>
                </>
              ) : isCancelled ? (
                <>
                  <Link
                    href="/checkout"
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 px-4 rounded-xl transition-colors"
                  >
                    Try Again
                  </Link>
                  <Link
                    href="/"
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold py-3 px-4 rounded-xl transition-colors"
                  >
                    <Home className="w-4 h-4" />
                    Home
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href={`/orders/${order.id}`}
                    className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold py-3 px-4 rounded-xl transition-colors"
                  >
                    <Clock className="w-4 h-4" />
                    Check Status
                  </Link>
                  <Link
                    href="/"
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold py-3 px-4 rounded-xl transition-colors"
                  >
                    <Home className="w-4 h-4" />
                    Home
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-xs text-gray-400 text-center mt-6">
          {isSuccess
            ? 'A confirmation email will be sent to your registered email address.'
            : isPending
            ? 'If your payment was completed, the status will update within a few minutes.'
            : 'Need help? Contact our support team.'}
        </p>
      </div>
    </div>
  );
}
