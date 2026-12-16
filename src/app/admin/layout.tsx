import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-gray-50 transition-colors">
      <AdminSidebar />
      {/* Responsive top padding matches the admin mobile top bar's h-16
          (AdminSidebar, lg:hidden fixed top-0 z-40), so dashboard content is
          never clipped or overlapped on mobile; desktop keeps pt-0 since the
          bar is mobile-only. */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">{children}</main>
    </div>
  );
}
