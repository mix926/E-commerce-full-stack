'use client';

import { useState } from 'react';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const { t } = useLanguage();

  if (dismissed) return null;

  return (
    <div className="text-xs sm:text-sm py-2 px-4 shadow-sm relative z-50"
      style={{ background: 'var(--p-announcement-bg)', borderBottom: '1px solid var(--p-border)' }}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex-1 flex items-center justify-center gap-2 text-center flex-wrap">
          <span className="inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full text-xs"
            style={{ background: 'var(--p-announcement-pill)', color: 'var(--p-structure-pale)' }}>
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--p-accent)' }} /> {t('announcement.offer')}
          </span>
          <span style={{ color: 'var(--p-announcement-text)' }}>
            {t('announcement.text')}{' '}
            <span className="font-mono font-bold px-1.5 py-0.5 rounded text-xs select-all"
              style={{ background: 'var(--p-accent)', color: 'var(--p-accent-text)' }}>
              WELCOME10
            </span>
          </span>
          <span className="hidden md:inline" style={{ color: 'var(--p-announcement-muted)' }}>• {t('announcement.freeDelivery')}</span>
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-1 font-semibold underline underline-offset-2 transition-colors ml-1"
            style={{ color: 'var(--p-accent)' }}
          >
            {t('announcement.shopNow')} <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded transition-colors shrink-0"
          style={{ color: 'var(--p-announcement-muted)' }}
          aria-label="Dismiss banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
