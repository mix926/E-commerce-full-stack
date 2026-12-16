'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';

interface NavCartButtonProps {
  cartCount: number;
}

export default function NavCartButton({ cartCount }: NavCartButtonProps) {
  return (
    <Link
      href="/cart"
      aria-label="Cart"
      className="relative flex items-center justify-center p-2 sm:p-2.5 rounded-xl touch-target transition-colors duration-150 nav-cart-btn"
    >
      <style>{`
        .nav-cart-btn        { color: var(--p-structure); }
        .nav-cart-btn:hover  { color: var(--p-accent); background: var(--p-structure-pale); }
      `}</style>
      <ShoppingCart className="w-5 h-5" />
      {cartCount > 0 && (
        <span
          className="absolute -top-0.5 -right-0.5 text-[10px] font-extrabold rounded-full min-w-[1.1rem] min-h-[1.1rem] flex items-center justify-center leading-none px-1"
          style={{ background: 'var(--p-accent)', color: 'var(--p-accent-text)' }}
        >
          {cartCount > 9 ? '9+' : cartCount}
        </span>
      )}
    </Link>
  );
}
