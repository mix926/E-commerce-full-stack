'use client';

import Link from 'next/link';
import { User, Package, Star, LogOut, ShoppingCart, Heart, Lock, Settings, ChevronRight, Shield, Bell } from 'lucide-react';
import { logoutUser } from '@/actions/auth';
import { useLanguage } from '@/context/LanguageContext';
import { useMemo } from 'react';

interface ProfileContentProps {
  user: { name: string | null; email: string; createdAt: string };
  orderCount: number;
  reviewCount: number;
}

export default function ProfileContent({ user, orderCount, reviewCount }: ProfileContentProps) {
  const { t } = useLanguage();

  const memberSince = useMemo(
    () => new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [user.createdAt],
  );

  const initials = (user.name || user.email).slice(0, 2).toUpperCase();
  const displayName = user.name || user.email.split('@')[0];

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="relative h-48 sm:h-56 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 overflow-hidden">
        {/* decorative circles */}
        <div className="absolute -top-10 -right-10 w-64 h-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-16 -left-10 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute top-6 left-1/3 w-24 h-24 rounded-full bg-white/5" />
      </div>

      {/* ── Avatar row (overlaps hero) ───────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="relative -mt-16 mb-6 flex items-end gap-5">
          {/* Avatar */}
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 border-4 border-white shadow-xl flex items-center justify-center shrink-0">
            <span className="text-4xl sm:text-5xl font-black text-[var(--p-structure-text)] tracking-tight">{initials}</span>
          </div>
          {/* Name + meta */}
          <div className="pb-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--p-heading)] leading-tight">{displayName}</h1>
            <p className="text-sm text-slate-500 mt-0.5">{user.email}</p>
            <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
              <Star className="w-3 h-3 fill-current" /> Member since {memberSince}
            </span>
          </div>
        </div>

        {/* ── Stats row ─────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: 'Orders', value: orderCount, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Wishlist', value: 0,          icon: Heart,   color: 'text-rose-500', bg: 'bg-rose-50' },
            { label: 'Reviews', value: reviewCount, icon: Star,    color: 'text-amber-500', bg: 'bg-amber-50' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm text-center">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className="text-2xl font-black text-[var(--p-heading)]">{value}</p>
              <p className="text-xs text-slate-500 font-medium mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* ── Two-column content ────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 pb-16">

          {/* Left col */}
          <div className="lg:col-span-2 space-y-4">

            {/* Account info card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                  <User className="w-4 h-4 text-blue-600" />
                </div>
                <h2 className="font-bold text-[var(--p-heading)]">Account Info</h2>
              </div>
              <div className="divide-y divide-slate-100">
                <div className="px-5 py-3.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Full Name</p>
                  <p className="text-sm font-semibold text-[var(--p-heading)]">{user.name || <span className="text-slate-400 italic">Not set</span>}</p>
                </div>
                <div className="px-5 py-3.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Email</p>
                  <p className="text-sm font-semibold text-[var(--p-heading)] break-all">{user.email}</p>
                </div>
                <div className="px-5 py-3.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Member Since</p>
                  <p className="text-sm font-semibold text-[var(--p-heading)]">
                    {new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
            </div>

            {/* Sign out card */}
            <div className="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
                <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
                  <LogOut className="w-4 h-4 text-red-500" />
                </div>
                <h2 className="font-bold text-[var(--p-heading)]">Sign Out</h2>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs text-slate-500 mb-4">You will need to sign in again to access your account.</p>
                <form action={logoutUser}>
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-[var(--p-structure-text)] text-sm font-bold transition-colors active:scale-95"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('profile.signOut')}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Right col */}
          <div className="lg:col-span-3 space-y-4">

            {/* Quick links */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4 text-indigo-600" />
                </div>
                <h2 className="font-bold text-[var(--p-heading)]">Quick Links</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  { href: '/orders',   icon: Package,      label: 'My Orders',      sub: `${orderCount} orders placed`,    color: 'text-blue-600',   bg: 'bg-blue-50' },
                  { href: '/wishlist', icon: Heart,        label: 'My Wishlist',    sub: 'Saved items',                    color: 'text-rose-500',   bg: 'bg-rose-50' },
                  { href: '/products', icon: ShoppingCart, label: 'Browse Products',sub: 'Shop the latest products',       color: 'text-indigo-600', bg: 'bg-indigo-50' },
                ].map(({ href, icon: Icon, label, sub, color, bg }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors group"
                  >
                    <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center shrink-0`}>
                      <Icon className={`w-5 h-5 ${color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[var(--p-heading)]">{label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--p-structure-text)] group-hover:text-slate-500 transition-colors shrink-0" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Security */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
                <div className="w-8 h-8 bg-violet-50 rounded-lg flex items-center justify-center">
                  <Shield className="w-4 h-4 text-violet-600" />
                </div>
                <h2 className="font-bold text-[var(--p-heading)]">Security & Settings</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  { icon: Lock,     label: 'Change Password',          sub: 'Update your password' },
                  { icon: Bell,     label: 'Notifications',             sub: 'Manage email alerts' },
                  { icon: Settings, label: 'Account Preferences',       sub: 'Language, theme & more' },
                ].map(({ icon: Icon, label, sub }) => (
                  <button
                    key={label}
                    className="w-full flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors group text-left"
                  >
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-slate-200 transition-colors">
                      <Icon className="w-5 h-5 text-slate-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[var(--p-heading)]">{label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--p-structure-text)] group-hover:text-slate-500 transition-colors shrink-0" />
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
