'use client';

import Link from 'next/link';
import { ArrowLeft, Calendar, CheckCircle2, Clock, CreditCard, Hash, Mail, MapPin, Truck, User, XCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import AdminHeader from '@/components/admin/AdminHeader';
import StatusBadge from '@/components/admin/StatusBadge';
import OrderStatusUpdater from './OrderStatusUpdater';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: { id: string; name: string; image: string };
}

type PaymentStatus = 'paid' | 'unpaid' | 'failed' | 'cod';

interface Props {
  order: {
    id: string;
    status: string;
    total: number;
    address: string;
    paymentMethod: string | null;
    paymentStatus: PaymentStatus;
    transactionId: string | null;
    createdAt: string;
    updatedAt: string;
    user: { name: string | null; email: string };
    items: OrderItem[];
  };
}

const PAYMENT_BADGES: Record<PaymentStatus, { className: string; icon: React.ReactNode }> = {
  paid: { className: 'bg-green-50 text-green-700 border-green-200', icon: <CheckCircle2 className="w-4 h-4" /> },
  unpaid: { className: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: <Clock className="w-4 h-4" /> },
  failed: { className: 'bg-red-50 text-red-700 border-red-200', icon: <XCircle className="w-4 h-4" /> },
  cod: { className: 'bg-blue-50 text-blue-700 border-blue-200', icon: <Truck className="w-4 h-4" /> },
};

export default function AdminOrderDetailContent({ order }: Props) {
  const { t } = useLanguage();

  const shortId = `#${order.id.slice(-8).toUpperCase()}`;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const placedOn = new Date(order.createdAt).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const updatedOn = new Date(order.updatedAt).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="bg-gray-50 min-h-full">
      <AdminHeader
        title={`${t('admin.orderDetails')} ${shortId}`}
        subtitle={`${t('order.placedOn')} ${placedOn}`}
        breadcrumbs={[
          { label: 'Admin' },
          { label: t('admin.orders'), href: '/admin/orders' },
          { label: shortId },
        ]}
        actions={
          <span className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${PAYMENT_BADGES[order.paymentStatus].className}`}
            >
              {PAYMENT_BADGES[order.paymentStatus].icon}
              {t(`admin.payment.${order.paymentStatus}`)}
            </span>
          </span>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t('order.backToOrders')}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Customer & payment info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-[var(--p-heading)] mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                {t('admin.customer')}
              </h2>
              <div className="space-y-2 text-sm text-gray-700">
                <p className="flex items-start gap-2">
                  <span className="font-medium min-w-24">{t('admin.name')}:</span>
                  <span>{order.user.name ?? '—'}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                  <span>{order.user.email}</span>
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-[var(--p-heading)] mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                {t('order.shippingDetails')}
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed">{order.address}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-3">
              <h2 className="text-lg font-semibold text-[var(--p-heading)] flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-600" />
                {t('admin.paymentMethod')}
              </h2>
              <p className="text-sm text-gray-700">{order.paymentMethod ?? '—'}</p>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${PAYMENT_BADGES[order.paymentStatus].className}`}
              >
                {PAYMENT_BADGES[order.paymentStatus].icon}
                {t(`admin.payment.${order.paymentStatus}`)}
              </span>
              {order.transactionId && (
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5" />
                  {t('admin.transactionId')}: <span className="font-mono">{order.transactionId}</span>
                </p>
              )}
              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {t('admin.status')}: {updatedOn}
              </p>
            </div>
          </div>

          {/* Order items */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-[var(--p-heading)]">
                {t('order.orderItems')} ({itemCount})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-3 text-left">{t('admin.productName')}</th>
                    <th className="px-6 py-3 text-left">{t('order.qty')}</th>
                    <th className="px-6 py-3 text-left">{t('admin.price')}</th>
                    <th className="px-6 py-3 text-left">{t('admin.total')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {order.items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <Link
                          href={`/products/${item.product.id}`}
                          className="flex items-center gap-3 group"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-10 h-10 object-cover rounded-lg"
                          />
                          <span className="font-medium text-[var(--p-heading)] group-hover:text-blue-600 transition-colors">
                            {item.product.name}
                          </span>
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{item.quantity}</td>
                      <td className="px-6 py-4 text-gray-700">${item.price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-gray-700">
                        ${(item.price * item.quantity).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 mt-auto flex justify-end">
              <p className="text-base font-bold text-[var(--p-heading)]">
                {t('admin.total')}: ${order.total.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Status updater */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-[var(--p-heading)] mb-3">{t('admin.status')}</h2>
          <OrderStatusUpdater orderId={order.id} currentStatus={order.status} />
        </div>
      </div>
    </div>
  );
}
