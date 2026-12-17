import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import AdminCategoriesContent from './AdminCategoriesContent';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  // Check admin authorization
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    redirect('/signin');
  }

  // Every distinct category with its product count and Khmer translation.
  // Kept outside try/catch: failures propagate to the framework error
  // boundary instead of rendering UI from a catch block.
  const [categories, counts, translations] = await Promise.all([
    prisma.product.findMany({
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    }),
    prisma.product.groupBy({ by: ['category'], _count: true }),
    prisma.categoryTranslation.findMany({
      where: { lang: 'km' },
      select: { categoryName: true, translation: true },
    }),
  ]);

  const countMap = new Map(counts.map((c) => [c.category, c._count]));
  const translationMap = new Map(translations.map((t) => [t.categoryName, t.translation]));

  const categoriesWithCounts = categories.map((c) => ({
    name: c.category,
    productCount: countMap.get(c.category) || 0,
    nameKm: translationMap.get(c.category) || '',
  }));

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white">
      <AdminCategoriesContent categories={categoriesWithCounts} />
    </div>
  );
}
