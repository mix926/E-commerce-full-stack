import Link from 'next/link';
import { getSession } from '@/lib/session';
import { getCartCount } from '@/actions/cart';
import { getCategories, getCategoryTranslations } from '@/lib/categories';
import { ShoppingBag } from 'lucide-react';
import UserMenu from './UserMenu';
import WishlistNavButton from './WishlistNavButton';
import MobileNav from './MobileNav';
import LanguageSwitcher from './LanguageSwitcher';
import NavAuthButtons from './NavAuthButtons';
import NavCategoryBar from './NavCategoryBar';
import NavSearchBar from './NavSearchBar';
import NavCartButton from './NavCartButton';

export default async function Navbar() {
  const [session, categories, categoryTranslations] = await Promise.all([
    getSession(),
    getCategories(),
    getCategoryTranslations(),
  ]);
  const cartCount = session ? await getCartCount() : 0;

  const translationsObj: Record<string, string> = {};
  categoryTranslations.forEach((value, key) => {
    translationsObj[key] = value;
  });

  return (
    <header className="sticky top-0 z-40 backdrop-blur-lg border-b shadow-sm transition-colors duration-200"
      style={{ background: 'var(--p-bg-surface)', borderColor: 'var(--p-border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl text-[var(--p-structure-text)] flex items-center justify-center shadow-md transition-colors touch-target"
              style={{ background: 'var(--p-structure)' }}>
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="flex flex-col">
              <span className="leading-none text-base sm:text-lg font-extrabold tracking-tight"
                style={{ color: 'var(--p-structure)' }}>
                E<span style={{ color: 'var(--p-accent)' }}>-Shop</span>
              </span>
              <span className="text-[8px] sm:text-[9px] font-semibold tracking-[0.15em] uppercase mt-0.5 hidden sm:block"
                style={{ color: 'var(--p-muted)' }}>
                Premium Store
              </span>
            </div>
          </Link>

          {/* Desktop Search */}
          <NavSearchBar />

          {/* Category strip — inline segment of this single header row (xl+) */}
          <NavCategoryBar categories={categories} categoryTranslations={translationsObj} />

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <LanguageSwitcher />

            <WishlistNavButton />

            <NavCartButton cartCount={cartCount} />

            {session ? (
              <UserMenu name={session.name} email={session.email} role={session.role} />
            ) : (
              <NavAuthButtons />
            )}

            <MobileNav
              cartCount={cartCount}
              user={session ? { name: session.name, email: session.email } : null}
              categories={categories}
              categoryTranslations={translationsObj}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
