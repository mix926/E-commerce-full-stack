import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import AdminMessagesContent from './AdminMessagesContent';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    redirect('/signin');
  }

  // Newest first; include the linked account so signed-in senders are
  // distinguishable from anonymous ones in the list.
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { name: true, email: true } } },
  });

  const rows = messages.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    subject: m.subject,
    message: m.message,
    status: m.status,
    createdAt: m.createdAt.toISOString(),
    linkedUserName: m.user?.name ?? '',
    linkedUserEmail: m.user?.email ?? '',
  }));

  return <AdminMessagesContent messages={rows} />;
}
