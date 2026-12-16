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
  MapPin,
  ArrowRight,
  Package,
  Truck,
  QrCode,
  CreditCard,
  Banknote,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ tran_id?: string }>;
}

const METHOD_ICON: Record<string, React.ReactNode> = {
  'Bakong KHQR': <QrCode className="w-4 h-4" />,
  'ABA PayWay': <CreditCard className="w-4 h-4" />,
  'Cash on Delivery (COD)': <Banknote className="w-4 h-4" />,
};

export default async function PaymentReturnPage({ searchParams }: PageProps) {
  const session = await getSession();
  if (!session) redirect('/signin');

  const { tran_id } = await searchParams;
  if (!tran_id) redirect('/');

  const order = await prisma.order.findFirst({
    where: { id: tran_id, userId: session.userId },
    include: { items: { include: { product: true } } },
  });

  if (!order) redirect('/orders');

  const isSuccess =
    order.status === 'processing' ||
    order.status === 'shipped' ||
    order.status === 'delivered';
  const isCancelled = order.status === 'cancelled';

  const orderDate = new Date(order.createdAt);
  const estDelivery = new Date(orderDate);
  estDelivery.setDate(orderDate.getDate() + 3);

  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white px-4 py-10">
      <div className="max-w-2xl mx-auto space-y-5">

        {/* ── Status banner ─────────────────────────────────────────────── */}
        <div className={`rounded-2xl overflow-hidden shadow-lg ${
          isSuccess ? 'bg-emerald-600' : isCancelled ? 'bg-red-500' : 'bg-amber-500'
        }`}>
          <div className="px-6 py-8 text-center text-[var(--p-structure-text)]">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              isSuccess ? 'bg-white/20' : 'bg-white/20'
            }`}>
              {isSuccess
                ? <CheckCircle2 className="w-9 h-9 text-[var(--p-structure-text)]" />
                : isCancelled
                ? <XCircle className="w-9 h-9 text-[var(--p-structure-text)]" />
                : <Clock className="w-9 h-9 text-[var(--p-structure-text)]" />}
            </div>
            <h1 className="text-2xl font-black">
              {isSuccess ? '🎉 Payment Successful!' : isCancelled ? 'Payment Failed' : 'Payment Pending'}
            </h1>
            <p className="text-[var(--p-structure-text)]/80 text-sm mt-1">
              {isSuccess
                ? 'Your order is confirmed and being processed.'
                : isCancelled
                ? 'Your payment was not completed. No charge was made.'
                : 'Waiting for payment confirmation.'}
            </p>
            {isSuccess && (
              <div className="mt-4 inline-flex items-center gap-2 bg-white/20 rounded-xl px-4 py-2 text-sm font-bold">
                <Package className="w-4 h-4" />
                Order #{order.id.slice(-8).toUpperCase()}
              </div>
            )}
          </div>
        </div>

        {/* ── Receipt card ───────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

          {/* Receipt header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Order placed</p>
              <p className="text-sm font-bold text-[var(--p-heading)]">
                {orderDate.toLocaleDateString('en-US', {
                  weekday: 'short', year: 'numeric',
                  month: 'short', day: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Est. delivery</p>
              <p className="text-sm font-bold text-emerald-600 flex items-center gap-1 justify-end">
                <Truck className="w-3.5 h-3.5" />
                {estDelivery.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Items list */}
          <div className="divide-y divide-gray-50 px-6">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--p-heading)] truncate">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Qty {item.quantity} × ${item.price.toFixed(2)}
                  </p>
                </div>
                <p className="text-sm font-bold text-[var(--p-heading)] shrink-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Subtotal ({order.items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-semibold text-gray-700">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Shipping</span>
              <span className="text-emerald-600 font-semibold">FREE</span>
            </div>
            <div className="flex justify-between text-base font-black text-[var(--p-heading)] pt-2 border-t border-gray-200">
              <span>Total Paid</span>
              <span className="text-blue-600">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* ── Payment + Delivery info ────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Payment method */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Payment Method</p>
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--p-heading)]">
              <span className="text-blue-600">
                {METHOD_ICON[order.paymentMethod ?? ''] ?? <CreditCard className="w-4 h-4" />}
              </span>
              {order.paymentMethod ?? 'Online Payment'}
            </div>
            {order.bakongHash && (
              <p className="text-[11px] text-gray-400 font-mono mt-2 truncate">
                Ref: {order.bakongHash.slice(0, 20)}…
              </p>
            )}
            <div className={`mt-3 inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
              isSuccess
                ? 'bg-emerald-50 text-emerald-700'
                : isCancelled
                ? 'bg-red-50 text-red-700'
                : 'bg-amber-50 text-amber-700'
            }`}>
              {isSuccess ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
              {isSuccess ? 'Paid' : isCancelled ? 'Failed' : 'Pending'}
            </div>
          </div>

          {/* Delivery address */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Delivery Address</p>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700 leading-relaxed">
                {order.address}
              </p>
            </div>
          </div>
        </div>

        {/* ── CTA buttons ────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-3">
          {isSuccess ? (
            <>
              <Link
                href={`/orders/${order.id}`}
                className="flex-1 flex items-center justify-center gap-2 bg-[var(--p-accent)] hover:bg-[var(--p-accent-hover)] text-[var(--p-accent-text)] font-bold py-3.5 px-4 rounded-xl transition-colors text-sm"
              >
                <Package className="w-4 h-4" />
                Track My Order
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products"
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-[var(--p-heading)] font-bold py-3.5 px-4 rounded-xl transition-colors text-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                Continue Shopping
              </Link>
            </>
          ) : isCancelled ? (
            <>
              <Link
                href="/cart"
                className="flex-1 flex items-center justify-center gap-2 bg-[var(--p-accent)] hover:bg-[var(--p-accent-hover)] text-[var(--p-accent-text)] font-bold py-3.5 px-4 rounded-xl transition-colors text-sm"
              >
                Try Again
              </Link>
              <Link
                href="/"
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-[var(--p-heading)] font-bold py-3.5 px-4 rounded-xl transition-colors text-sm"
              >
                <Home className="w-4 h-4" />
                Home
              </Link>
            </>
          ) : (
            <>
              <Link
                href={`/orders/${order.id}`}
                className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-[var(--p-structure-text)] font-bold py-3.5 px-4 rounded-xl transition-colors text-sm"
              >
                <Clock className="w-4 h-4" />
                Check Order Status
              </Link>
              <Link
                href="/"
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-[var(--p-heading)] font-bold py-3.5 px-4 rounded-xl transition-colors text-sm"
              >
                <Home className="w-4 h-4" />
                Home
              </Link>
            </>
          )}
        </div>

        {/* Footer note */}
        {isSuccess && (
          <p className="text-center text-xs text-gray-400">
            A confirmation will be sent to your registered email. Thank you for shopping! 🛍️
          </p>
        )}
      </div>
    </div>
  );
}
