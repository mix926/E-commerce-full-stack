'use client';

import { Product } from '@prisma/client';
import Link from 'next/link';
import {
  ArrowRight, Star, ShieldCheck, Truck, RefreshCw,
  Zap, TrendingUp, Tag, CheckCircle2,
} from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { useLanguage } from '@/context/LanguageContext';
import { useEffect, useRef, useState } from 'react';

interface HomeContentProps {
  products: Product[];
  featuredProducts: Product[];
  searchQuery: string;
  categoryTranslations?: Record<string, string>;
}

function useReveal(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

export default function HomeContent({ products, featuredProducts, searchQuery, categoryTranslations = {} }: HomeContentProps) {
  const { t } = useLanguage();
  const productsReveal = useReveal();
  const featuredReveal = useReveal();
  const statsReveal = useReveal(0.3);

  // ── Product carousel state ──
  const showcaseProducts = products.slice(0, 6);
  const [activeIdx, setActiveIdx] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  useEffect(() => {
    if (showcaseProducts.length < 2) return;
    const id = setInterval(() => {
      setDirection('next');
      setAnimating(true);
      setTimeout(() => {
        setActiveIdx(i => (i + 1) % showcaseProducts.length);
        setAnimating(false);
      }, 350);
    }, 4000);
    return () => clearInterval(id);
  }, [showcaseProducts.length]);

  const goTo = (idx: number) => {
    if (idx === activeIdx || animating) return;
    setDirection(idx > activeIdx ? 'next' : 'prev');
    setAnimating(true);
    setTimeout(() => { setActiveIdx(idx); setAnimating(false); }, 350);
  };

  const activeProduct = showcaseProducts[activeIdx];

  const features = [
    { icon: <Truck className="w-6 h-6" style={{ color: 'var(--p-structure)' }} />, title: t('home.features.freeShipping'), desc: t('home.features.freeShippingDesc'), bg: 'var(--p-bg-card)', border: 'var(--p-border)' },
    { icon: <RefreshCw className="w-6 h-6" style={{ color: 'var(--p-structure)' }} />, title: t('home.features.easyReturns'), desc: t('home.features.easyReturnsDesc'), bg: 'var(--p-bg-card)', border: 'var(--p-border)' },
    { icon: <ShieldCheck className="w-6 h-6" style={{ color: 'var(--p-structure)' }} />, title: t('home.features.securePayment'), desc: t('home.features.securePaymentDesc'), bg: 'var(--p-bg-card)', border: 'var(--p-border)' },
    { icon: <Star className="w-6 h-6" style={{ color: 'var(--p-accent)' }} />, title: t('home.features.topQuality'), desc: t('home.features.topQualityDesc'), bg: 'var(--p-bg-card)', border: 'var(--p-border)' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--p-bg)' }}>
      <style>{`
        @keyframes fadeUp      { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeLeft    { from{opacity:0;transform:translateX(-24px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeRight   { from{opacity:0;transform:translateX(24px)}  to{opacity:1;transform:translateX(0)} }
        @keyframes cardPop     { from{opacity:0;transform:translateY(12px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes slideInNext { from{opacity:0;transform:translateX(32px)} to{opacity:1;transform:translateX(0)} }
        @keyframes slideInPrev { from{opacity:0;transform:translateX(-32px)} to{opacity:1;transform:translateX(0)} }
        @keyframes progressBar { from{width:0%} to{width:100%} }
        @keyframes pulse-soft  { 0%, 100% { opacity: 1 } 50% { opacity: 0.7 } }
      `}</style>

      {/* ═══════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════ */}
      {!searchQuery && (
        <section className="relative overflow-hidden min-h-[500px] sm:min-h-[600px] lg:min-h-[650px]"
          style={{ borderBottom: '1px solid #DDE3ED' }}>
          {/* subtle background glow */}
          <div className="absolute inset-0 pointer-events-none opacity-30">
            <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl"
              style={{ background: 'var(--p-announcement-text)' }} />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl"
              style={{ background: '#FFF3B0' }} />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
            <div className="grid lg:grid-cols-2 gap-12 items-center">

              {/* ── Copy ── */}
              <div className="text-center lg:text-left" style={{ animation: 'fadeLeft .65s cubic-bezier(.22,1,.36,1) both' }}>

                <h1 className="font-black tracking-tight leading-tight mb-6" style={{ fontSize: 'clamp(1.875rem, 6vw, 3.75rem)' }}>
                  <span className="block" style={{ color: 'var(--p-structure)' }}>{t('home.hero.title1')}</span>
                  <span className="block" style={{ color: 'var(--p-accent)' }}>{t('home.hero.title2')}</span>
                </h1>

                <p className="text-lg leading-relaxed mb-8 max-w-md mx-auto lg:mx-0 font-medium"
                  style={{ color: 'var(--p-muted)' }}>
                  {t('home.hero.subtitle')}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-10">
                  {/* 10% accent: primary CTA */}
                  <Link href="/products"
                    className="group inline-flex items-center justify-center gap-2 font-bold px-8 py-4 rounded-2xl transition-all duration-200 hover:-translate-y-1 active:scale-95"
                    style={{ background: 'var(--p-accent)', color: 'var(--p-accent-text)', boxShadow: '0 4px 20px var(--p-accent-glow)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--p-accent-hover)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--p-accent)'; }}>
                    {t('home.hero.shopNow')}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  {/* 30% cobalt secondary */}
                  <Link href="/products?category=Electronics"
                    className="inline-flex items-center justify-center gap-2 font-semibold px-8 py-4 rounded-2xl transition-all duration-200 hover:-translate-y-1 active:scale-95"
                    style={{ color: 'var(--p-structure)', background: 'var(--p-bg-card)', border: '2px solid #DDE3ED' }}>
                    {t('home.hero.viewElectronics')}
                  </Link>
                </div>

                <div className="flex flex-wrap gap-6 justify-center lg:justify-start">
                  {[
                    { icon: <CheckCircle2 className="w-4 h-4" />, label: 'Secure checkout' },
                    { icon: <Truck className="w-4 h-4" />, label: 'Free shipping $50+' },
                    { icon: <RefreshCw className="w-4 h-4" />, label: '30-day returns' },
                  ].map(b => (
                    <span key={b.label} className="flex items-center gap-2 text-sm font-medium"
                      style={{ color: 'var(--p-muted)' }}>
                      <span style={{ color: 'var(--p-structure)' }}>{b.icon}</span>{b.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* ── Product carousel showcase ── */}
              {activeProduct && (
                <div className="hidden lg:flex flex-col shrink-0 w-full" style={{ animation: 'fadeRight .7s cubic-bezier(.22,1,.36,1) .1s both' }}>
                  <Link href={`/products/${activeProduct.id}`}
                    className="group block rounded-3xl overflow-hidden relative hover:shadow-2xl transition-all duration-300"
                    style={{ boxShadow: '0 20px 60px var(--p-accent-glow)' }}>

                    {/* Image */}
                    <div className="relative overflow-hidden" style={{ aspectRatio: '1', background: 'var(--p-bg-muted)' }}>
                      <img
                        key={activeProduct.id}
                        src={activeProduct.image}
                        alt={activeProduct.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        style={{
                          animation: animating ? undefined : `${direction === 'next' ? 'slideInNext' : 'slideInPrev'} .5s cubic-bezier(.22,1,.36,1) both`,
                        }}
                      />
                      <div className="absolute inset-0 pointer-events-none"
                        style={{ background: 'linear-gradient(to bottom right, rgba(255,255,255,.15), transparent)' }} />
                      {/* Category badge — 30% cobalt */}
                      <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur"
                        style={{ background: 'var(--p-structure)', color: 'var(--p-structure-pale)' }}>
                        {activeProduct.category}
                      </div>
                      {/* Rating badge */}
                      <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur"
                        style={{ background: 'var(--p-bg-card)', color: 'var(--p-body)' }}>
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {activeProduct.rating.toFixed(1)}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-6"
                      style={animating
                        ? { opacity: 0, background: 'var(--p-bg-card)', borderTop: '2px solid #DDE3ED' }
                        : { animation: `${direction === 'next' ? 'slideInNext' : 'slideInPrev'} .5s cubic-bezier(.22,1,.36,1) .05s both`, background: 'var(--p-bg-card)', borderTop: '2px solid #DDE3ED' }
                      }>
                      <p className="font-bold text-lg leading-snug line-clamp-2 mb-2"
                        style={{ color: 'var(--p-body)' }}>
                        {activeProduct.name}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-3xl font-black" style={{ color: 'var(--p-structure)' }}>
                          ${activeProduct.price.toFixed(2)}
                        </span>
                        {/* 10% sunshine: view button */}
                        <span className="text-xs font-bold px-3 py-2 rounded-xl"
                          style={{ background: 'var(--p-accent)', color: 'var(--p-accent-text)' }}>
                          View →
                        </span>
                      </div>
                    </div>

                    {/* Auto-progress bar */}
                    <div className="h-1 w-full" style={{ background: 'var(--p-border)' }}>
                      <div key={`${activeIdx}-bar`} className="h-full"
                        style={{ background: 'var(--p-accent)', animation: 'progressBar 4s linear both' }} />
                    </div>
                  </Link>

                  {/* Navigation dots */}
                  <div className="flex items-center justify-center gap-3 mt-6">
                    {showcaseProducts.map((_, i) => (
                      <button key={i} onClick={() => goTo(i)}
                        className="transition-all duration-300 rounded-full"
                        style={{
                          width: i === activeIdx ? 28 : 8,
                          height: 8,
                          background: i === activeIdx ? 'var(--p-structure)' : 'var(--p-border)',
                          cursor: 'pointer',
                          border: 'none',
                          padding: 0,
                        }} />
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════
          STATS BAR
      ═══════════════════════════════════════════ */}
      {!searchQuery && (
        <div ref={statsReveal.ref} style={{ background: 'var(--p-bg-card)', borderBottom: '1px solid #DDE3ED' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4" style={{ borderColor: 'var(--p-border)' }}>
              {[
                { value: '500+', label: t('home.products'), color: 'var(--p-structure)' },
                { value: '10k+', label: t('home.customers'), color: 'var(--p-structure)' },
                { value: '4.9★', label: t('home.rating'), color: 'var(--p-accent)' },
                { value: 'Free', label: 'Shipping on $50+', color: 'var(--p-structure)' },
              ].map((s, i) => (
                <div key={s.label} className="py-6 sm:py-8 px-3 sm:px-6 text-center"
                  style={statsReveal.visible
                    ? { animation: `fadeUp .5s cubic-bezier(.22,1,.36,1) ${i * 60}ms both`, borderRight: i < 3 ? '1px solid #DDE3ED' : 'none' }
                    : { opacity: 0 }}>
                  <p className="text-2xl sm:text-3xl font-black" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-xs mt-1.5 font-semibold uppercase tracking-wide" style={{ color: 'var(--p-muted)' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════
          FEATURES SECTION
      ═══════════════════════════════════════════ */}
      {!searchQuery && (
        <section style={{ background: 'var(--p-bg)', borderBottom: '1px solid #DDE3ED' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {features.map((f) => (
                <div key={f.title} className="rounded-2xl p-4 sm:p-6 hover:shadow-lg transition-all duration-300 group cursor-default"
                  style={{ background: f.bg, border: `1px solid ${f.border}` }}>
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="p-2 sm:p-3 rounded-xl group-hover:scale-110 transition-transform duration-300 shadow-sm shrink-0"
                      style={{ background: 'var(--p-structure-pale)' }}>
                      {f.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm sm:text-base leading-tight" style={{ color: 'var(--p-body)' }}>{f.title}</p>
                      <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--p-muted)' }}>{f.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════
          MAIN CONTENT
      ═══════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16" style={{ background: 'var(--p-bg)' }}>

        {searchQuery && (
          <div className="mb-8 sm:mb-10 p-4 sm:p-6 rounded-2xl border-2 flex items-start gap-4"
            style={{ background: 'var(--p-structure-pale)', borderColor: 'var(--p-structure)' }}>
            <Tag className="w-5 h-5 sm:w-6 sm:h-6 mt-0.5 shrink-0" style={{ color: 'var(--p-structure)' }} />
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-base sm:text-lg" style={{ color: 'var(--p-body)' }}>
                {t('home.searchResults')} <span style={{ color: 'var(--p-structure)' }} className="break-words">&ldquo;{searchQuery}&rdquo;</span>
              </h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--p-muted)' }}>{products.length} {t('home.productsFound')}</p>
              <Link href="/" className="mt-3 inline-flex items-center gap-1 text-xs sm:text-sm font-bold transition-colors"
                style={{ color: 'var(--p-structure)' }}>
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 rotate-180" /> {t('home.clearSearch')}
              </Link>
            </div>
          </div>
        )}

        {/* Section header */}
        {!searchQuery && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 mb-8 sm:mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black" style={{ color: 'var(--p-structure)' }}>{t('home.allProducts')}</h2>
              <p className="text-xs sm:text-sm mt-1 font-medium" style={{ color: 'var(--p-muted)' }}>{products.length} {t('home.productsAvailable')}</p>
            </div>
            {/* 10% sunshine: View All CTA */}
            <Link href="/products"
              className="group text-xs sm:text-sm font-bold flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl transition-all duration-200 hover:-translate-y-0.5 touch-target shrink-0"
              style={{ background: 'var(--p-accent)', color: 'var(--p-accent-text)', boxShadow: '0 4px 14px var(--p-accent-glow)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--p-accent-hover)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--p-accent)'; }}>
              {t('home.viewAll')} <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        )}

        {products.length === 0 ? (
          <div className="text-center py-24 rounded-3xl border-2"
            style={{ background: 'var(--p-bg-card)', borderColor: 'var(--p-border)' }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: 'var(--p-structure-pale)' }}>
              <Star className="w-10 h-10" style={{ color: 'var(--p-accent)' }} />
            </div>
            <h3 className="text-2xl font-black mb-3" style={{ color: 'var(--p-structure)' }}>{t('home.noProductsFound')}</h3>
            <p className="mb-8 text-base max-w-md mx-auto" style={{ color: 'var(--p-muted)' }}>{t('home.noProductsDesc')}</p>
            <Link href="/" className="inline-flex items-center gap-2 px-8 py-3 rounded-xl transition-all font-bold hover:-translate-y-0.5"
              style={{ background: 'var(--p-accent)', color: 'var(--p-accent-text)', boxShadow: '0 4px 14px var(--p-accent-glow)' }}>
              {t('home.browseAll')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div ref={productsReveal.ref} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {productsReveal.visible && products.map((product, i) => (
              <div key={product.id} style={{ animation: `cardPop .5s cubic-bezier(.22,1,.36,1) ${i * 40}ms both` }}>
                <ProductCard product={product} categoryTranslations={categoryTranslations} />
              </div>
            ))}
          </div>
        )}

        {/* Top Rated Section */}
        {!searchQuery && featuredProducts.length > 0 && (
          <section className="mt-24">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-black flex items-center gap-3" style={{ color: 'var(--p-structure)' }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--p-structure-pale)' }}>
                    <TrendingUp className="w-6 h-6" style={{ color: 'var(--p-accent)' }} />
                  </div>
                  {t('home.topRated')}
                </h2>
                <p className="text-sm mt-2 font-medium" style={{ color: 'var(--p-muted)' }}>{t('home.topRatedDesc')}</p>
              </div>
            </div>
            <div ref={featuredReveal.ref} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {featuredReveal.visible && featuredProducts.map((product, i) => (
                <div key={product.id} style={{ animation: `cardPop .5s cubic-bezier(.22,1,.36,1) ${i * 50}ms both` }}>
                  <ProductCard product={product} categoryTranslations={categoryTranslations} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        {!searchQuery && (
          <div className="mt-24 rounded-3xl overflow-hidden relative text-center py-16 px-6 border-2"
            style={{ background: 'var(--p-cta-banner-bg)', borderColor: 'var(--p-cta-banner-border)' }}>
            {/* Decorative glows */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full mix-blend-screen filter blur-3xl"
                style={{ background: 'var(--p-structure-pale)' }} />
              <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full mix-blend-screen filter blur-3xl"
                style={{ background: 'var(--p-accent)' }} />
            </div>

            <div className="relative">
              <div className="inline-flex items-center gap-2 border text-xs font-bold px-4 py-2 rounded-full mb-5"
                style={{ background: 'var(--p-cta-pill-bg)', borderColor: 'var(--p-cta-pill-border)', color: 'var(--p-cta-pill-text)' }}>
                <Zap className="w-4 h-4" style={{ color: 'var(--p-accent)' }} /> {t('home.cta.badge')}
              </div>
              <h3 className="text-4xl sm:text-5xl font-black mb-4" style={{ color: 'var(--p-cta-banner-text)' }}>{t('home.cta.title')}</h3>
              <p className="text-lg mb-10 max-w-md mx-auto" style={{ color: 'var(--p-cta-banner-sub)' }}>
                {t('home.cta.subtitle')}
              </p>
              {/* 10% sunshine: bottom CTA */}
              <Link href="/products"
                className="group inline-flex items-center justify-center gap-2 font-bold px-10 py-4 rounded-2xl transition-all duration-200 hover:-translate-y-1 active:scale-95"
                style={{ background: 'var(--p-accent)', color: 'var(--p-accent-text)', boxShadow: '0 4px 20px var(--p-accent-glow)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--p-accent-hover)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--p-accent)'; }}>
                {t('home.browseAll')} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
