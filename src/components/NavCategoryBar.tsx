'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface NavCategoryBarProps {
  categories: string[];
  categoryTranslations?: Record<string, string>;
}

export default function NavCategoryBar({ categories, categoryTranslations = {} }: NavCategoryBarProps) {
  const { t, lang } = useLanguage();

  function getCategoryLabel(cat: string): string {
    if (lang === 'km') {
      if (categoryTranslations[cat]) return categoryTranslations[cat];
      const key = `category.${cat.toLowerCase()}`;
      const translated = t(key);
      if (translated !== key) return translated;
    }
    return cat;
  }

  return (
    // Inline segment of the single-row storefront header (xl+). Below xl the
    // category list lives in the MobileNav drawer (lg:hidden trigger), so
    // category navigation stays reachable on every breakpoint.
    <div className="hidden xl:flex items-center gap-3 min-w-0 overflow-x-auto scrollbar-hide text-[11px] font-medium text-gray-600">
      <Link
        href="/products"
        className="text-blue-600 font-semibold hover:text-blue-700 transition-colors shrink-0 flex items-center gap-1.5 touch-target h-6"
      >
        <Sparkles className="w-3 h-3 text-amber-500 flex-shrink-0" />
        {t('nav.allProducts')}
      </Link>

      {categories.map((cat) => (
        <Link
          key={cat}
          href={`/products?category=${encodeURIComponent(cat)}`}
          className="hover:text-blue-600 transition-colors shrink-0 whitespace-nowrap touch-target h-6 flex items-center"
        >
          {getCategoryLabel(cat)}
        </Link>
      ))}

      <div className="flex items-center gap-3 text-gray-400 shrink-0">
        <Link href="/faq" className="hover:text-gray-600 transition-colors touch-target h-6 flex items-center">
          {t('nav.help')}
        </Link>
        <Link href="/contact" className="hover:text-gray-600 transition-colors touch-target h-6 flex items-center">
          {t('nav.contact')}
        </Link>
      </div>
    </div>
  );
}
