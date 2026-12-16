'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag, Mail, Phone, MapPin,
  Send, ShieldCheck, CheckCircle2, Heart,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const [email, setEmail]         = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { t } = useLanguage();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  return (
    <footer style={{ background: 'var(--p-bg-card)', borderTop: '1px solid #DDE3ED' }}>

      {/* ── Top bar ── */}
      <div style={{ borderBottom: '1px solid #DDE3ED' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8 md:gap-10">

            {/* Brand */}
            <div className="lg:col-span-2 space-y-4">
              <Link href="/" className="inline-flex items-center gap-2 sm:gap-2.5 font-black text-lg sm:text-xl tracking-tight touch-target"
                style={{ color: 'var(--p-structure)' }}>
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shadow-md flex-shrink-0"
                  style={{ background: 'var(--p-structure)' }}>
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--p-structure-text)]" />
                </div>
                E<span style={{ color: 'var(--p-accent)' }}>-Shop</span>
              </Link>

              <p className="text-xs sm:text-sm leading-relaxed max-w-xs" style={{ color: 'var(--p-muted)' }}>
                {t('footer.tagline')}
              </p>

              <div className="space-y-1.5 sm:space-y-2 text-[11px] sm:text-xs pt-1" style={{ color: 'var(--p-muted)' }}>
                <div className="flex items-center gap-2 sm:gap-2.5">
                  <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" style={{ color: 'var(--p-structure)' }} />
                  <span className="break-words">Monivong Blvd, Phnom Penh, Cambodia</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-2.5">
                  <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" style={{ color: 'var(--p-structure)' }} />
                  <span>+855 (0) 23 888 999</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-2.5">
                  <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" style={{ color: 'var(--p-structure)' }} />
                  <span>support@eshop-demo.com</span>
                </div>
              </div>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-3 sm:mb-4"
                style={{ color: 'var(--p-structure)' }}>
                {t('footer.categories')}
              </h3>
              <ul className="space-y-1.5 sm:space-y-2.5 text-xs sm:text-sm">
                {[
                  { value: 'Electronics', key: 'category.electronics' },
                  { value: 'Accessories', key: 'category.accessories' },
                  { value: 'Clothing',    key: 'category.clothing' },
                  { value: 'Home',        key: 'category.home' },
                  { value: 'Sports',      key: 'category.sports' },
                  { value: 'Books',       key: 'category.books' },
                ].map((cat) => (
                  <li key={cat.value}>
                    <Link href={`/products?category=${cat.value}`}
                      className="font-medium touch-target inline-block py-1.5 transition-colors"
                      style={{ color: 'var(--p-muted)' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--p-structure)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--p-muted)'; }}>
                      {t(cat.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Care */}
            <div>
              <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-3 sm:mb-4"
                style={{ color: 'var(--p-structure)' }}>
                {t('footer.customerCare')}
              </h3>
              <ul className="space-y-1.5 sm:space-y-2.5 text-xs sm:text-sm">
                {[
                  { href: '/faq',     label: t('footer.helpFaq') },
                  { href: '/orders',  label: t('footer.trackOrder') },
                  { href: '/wishlist',label: t('footer.myWishlist') },
                  { href: '/contact', label: t('footer.shipping') },
                  { href: '/contact', label: t('footer.returns') },
                  { href: '/contact', label: t('footer.contactSupport') },
                ].map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}
                      className="font-medium touch-target inline-block py-1.5 transition-colors"
                      style={{ color: 'var(--p-muted)' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--p-structure)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--p-muted)'; }}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-3 sm:mb-4"
                style={{ color: 'var(--p-structure)' }}>
                {t('footer.newsletter')}
              </h3>
              <p className="text-[11px] sm:text-xs mb-4 leading-relaxed" style={{ color: 'var(--p-muted)' }}>
                {t('footer.newsletterDesc')}
              </p>

              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email" value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder={t('footer.emailPlaceholder')} required
                    className="w-full text-xs sm:text-sm rounded-xl px-3 sm:px-3.5 py-2.5 sm:py-3 border focus:outline-none transition-all input-mobile"
                    style={{ background: 'var(--p-bg)', color: 'var(--p-body)', borderColor: 'var(--p-border)' }}
                    onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--p-accent)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 0 0 2px var(--p-accent-glow)'; }}
                    onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--p-border)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                  />
                  {/* 10% sunshine: subscribe button */}
                  <button type="submit" aria-label="Subscribe"
                    className="absolute right-1 top-1 bottom-1 px-2.5 sm:px-3 rounded-lg flex items-center justify-center transition-colors touch-target"
                    style={{ background: 'var(--p-accent)', color: 'var(--p-accent-text)' }}>
                    <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                {subscribed && (
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm p-2 sm:p-2.5 rounded-lg border"
                    style={{ color: 'var(--p-structure)', background: 'var(--p-structure-pale)', borderColor: 'var(--p-border)' }}>
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" style={{ color: 'var(--p-structure)' }} />
                    <span className="line-clamp-1">{t('footer.subscribed')}</span>
                  </div>
                )}
              </form>

              <div className="flex items-center gap-2 mt-4 text-[10px] sm:text-xs" style={{ color: 'var(--p-muted)' }}>
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" style={{ color: 'var(--p-structure)' }} />
                <span className="line-clamp-2">{t('footer.privacy')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom strip ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">

          {/* Payment badges */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1 sm:gap-2">
            <span className="text-[11px] sm:text-xs mr-0 sm:mr-1" style={{ color: 'var(--p-muted)' }}>{t('footer.securePayments')}</span>
            {['VISA', 'Mastercard', 'KHQR / ABA', 'PayPal', 'Cash on Delivery'].map((m) => (
              <span key={m}
                className="text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-lg"
                style={{ background: 'var(--p-bg)', border: '1px solid #DDE3ED', color: 'var(--p-muted)' }}>
                {m}
              </span>
            ))}
          </div>

          {/* Copyright */}
          <div className="text-[11px] sm:text-xs text-center sm:text-right" style={{ color: 'var(--p-muted)' }}>
            <p>© {new Date().getFullYear()} {t('footer.copyright')}</p>
            <p className="mt-0.5 flex items-center justify-center sm:justify-end gap-1" style={{ color: 'var(--p-border)' }}>
              {t('footer.crafted')} <Heart className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-rose-400 text-rose-400" /> {t('footer.forShoppers')}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
