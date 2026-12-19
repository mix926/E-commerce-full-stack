import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import AdminOrderDetailContent from './AdminOrderDetailContent';

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { product: true } },
    },
  });

  if (!order) notFound();

  // Derive whether the customer actually paid.
  // - Online gateways (Bakong KHQR, ABA PayWay) keep status 'pending' until
  //   payment is confirmed; failed/expired payments end as 'cancelled'.
  // - placeOrder() (COD / card-at-placement) stores the method inside the
  //   address string ("• Method: ...") because paymentMethod stays null there.
  const method =
    order.paymentMethod ?? order.address.match(/Method:\s*([^)]+)\)/)?.[1]?.trim() ?? null;
  const isCod = /cod|cash on delivery/i.test(`${order.paymentMethod ?? ''} ${order.address}`);
  const paymentStatus: 'paid' | 'unpaid' | 'failed' | 'cod' =
    order.status === 'pending'
      ? 'unpaid'
      : order.status === 'cancelled'
        ? 'failed'
        : isCod
          ? 'cod'
          : 'paid';

  // Map to a plain serializable object before crossing the server/client
  // boundary, like the storefront order detail page does.
  const orderView = {
    id: order.id,
    status: order.status,
    total: order.total,
    address: order.address,
    paymentMethod: method,
    paymentStatus,
    transactionId: order.bakongHash ?? order.abaTransactionId ?? null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    user: {
      name: order.user.name,
      email: order.user.email,
    },
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      price: item.price,
      product: {
        id: item.product.id,
        name: item.product.name,
        image: item.product.image,
      },
    })),
  };

  return <AdminOrderDetailContent order={orderView} />;
}
