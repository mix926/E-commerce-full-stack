'use client';

import { useState, useTransition } from 'react';
import { updateOrderStatus } from '@/actions/admin';
import { useLanguage } from '@/context/LanguageContext';

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function OrderStatusUpdater({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const { t } = useLanguage();
  const [status, setStatus] = useState(currentStatus);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      try {
        await updateOrderStatus(orderId, status);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch {
        // Keep the current selection; the action surfaced the error server-side.
        setStatus(currentStatus);
      }
    });
  }

  return (
    <div className="flex items-center gap-3">
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      >
        {statuses.map((s) => (
          <option key={s} value={s}>
            {t(`status.${s}`)}
          </option>
        ))}
      </select>
      <button
        onClick={handleSave}
        disabled={isPending}
        className="bg-[var(--p-accent)] text-[var(--p-accent-text)] px-4 py-2 rounded-lg text-sm font-medium hover:bg-[var(--p-accent-hover)] disabled:opacity-50 transition-colors"
      >
        {isPending ? t('admin.saving') : t('admin.save')}
      </button>
      {saved && !isPending && (
        <span className="text-xs font-semibold text-green-600">{t('admin.saved')}</span>
      )}
    </div>
  );
}
