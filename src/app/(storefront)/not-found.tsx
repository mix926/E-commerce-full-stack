export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
      <div className="text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h1 className="text-4xl font-black text-[var(--p-heading)] mb-2">404</h1>
        <p className="text-xl text-slate-600 mb-8">Page not found</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--p-accent)] text-[var(--p-accent-text)] font-bold rounded-lg hover:bg-[var(--p-accent-hover)] transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
