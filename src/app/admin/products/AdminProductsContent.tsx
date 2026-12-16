'use client';

import { useLanguage } from '@/context/LanguageContext';
import { useRouter } from 'next/navigation';
import { deleteProduct } from '@/actions/admin';
import { useToast } from '@/context/ToastContext';
import { Plus, Trash2, Edit2, Package, Search, Star } from 'lucide-react';
import Link from 'next/link';
import type { Product } from '@prisma/client';
import AdminHeader from '@/components/admin/AdminHeader';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { useState, useMemo } from 'react';

export default function AdminProductsContent({ products }: { products: Product[] }) {
  const { t } = useLanguage();
  const router = useRouter();
  const toast = useToast();
  const [localProducts, setLocalProducts] = useState(products);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');

  const handleDelete = async (id: string) => {
    const product = localProducts.find(p => p.id === id);
    try {
      await deleteProduct(id);
      setLocalProducts(prev => prev.filter(p => p.id !== id));
      toast.success(`"${product?.name}" deleted`);
      router.refresh();
    } catch (error) {
      setLocalProducts(products);
      const msg = error instanceof Error ? error.message : 'Failed to delete product';
      toast.error(msg);
    }
  };

  const categories = useMemo(
    () => Array.from(new Set(localProducts.map(p => p.category))).sort(),
    [localProducts],
  );

  const filteredProducts = useMemo(() => {
    return localProducts.filter(product => {
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        if (!product.name.toLowerCase().includes(q) && !product.category.toLowerCase().includes(q)) return false;
      }
      if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
      if (stockFilter === 'out_of_stock' && product.stock !== 0) return false;
      if (stockFilter === 'low_stock' && (product.stock === 0 || product.stock > 10)) return false;
      if (stockFilter === 'in_stock' && product.stock <= 10) return false;
      return true;
    });
  }, [localProducts, searchTerm, categoryFilter, stockFilter]);

  const stockBadge = (stock: number) => {
    if (stock === 0)   return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">Out of stock</span>;
    if (stock <= 10)   return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">⚠ {stock} left</span>;
    return               <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">✓ {stock}</span>;
  };

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
      <AdminHeader
        title={t('admin.products')}
        subtitle={`${localProducts.length} products in your catalog`}
        breadcrumbs={[{ label: 'Admin' }, { label: 'Products' }]}
        actions={
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 bg-[var(--p-accent)] text-[var(--p-accent-text)] px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[var(--p-accent-hover)] transition-colors shadow-md hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            {t('admin.addProduct')}
          </Link>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">

        {/* Filter bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search name or category…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Category */}
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-white"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>

            {/* Stock */}
            <select
              value={stockFilter}
              onChange={e => setStockFilter(e.target.value as typeof stockFilter)}
              className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-white"
            >
              <option value="all">All Stock</option>
              <option value="in_stock">✓ In Stock</option>
              <option value="low_stock">⚠ Low Stock</option>
              <option value="out_of_stock">✕ Out of Stock</option>
            </select>

            <span className="hidden sm:flex items-center text-sm text-slate-500 font-medium whitespace-nowrap">
              {filteredProducts.length} / {localProducts.length}
            </span>
          </div>
        </div>

        {/* Product List */}
        {filteredProducts.length > 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            {/* Table header — hidden on mobile */}
            <div className="hidden md:grid grid-cols-[56px_1fr_120px_90px_80px_90px_160px] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <span></span>
              <span>Product</span>
              <span>Category</span>
              <span>Price</span>
              <span>Rating</span>
              <span>Stock</span>
              <span className="text-right">Actions</span>
            </div>

            {/* Rows */}
            <ul className="divide-y divide-slate-100">
              {filteredProducts.map(product => (
                <li
                  key={product.id}
                  className="flex flex-col md:grid md:grid-cols-[56px_1fr_120px_90px_80px_90px_160px] md:items-center gap-3 md:gap-4 px-5 py-4 hover:bg-slate-50 transition-colors"
                >
                  {/* Thumbnail */}
                  <div className="hidden md:block w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  </div>

                  {/* Mobile: image + name row */}
                  <div className="flex items-center gap-3 md:contents">
                    <div className="md:hidden w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>

                    {/* Name + featured badge */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-[var(--p-heading)] text-sm truncate">{product.name}</span>
                        {product.featured && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200 shrink-0">
                            <Star className="w-2.5 h-2.5 fill-current" /> Featured
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{product.description}</p>
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                      {product.category}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="text-sm font-bold text-[var(--p-heading)]">
                    ${product.price.toFixed(2)}
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-semibold text-slate-700">{product.rating.toFixed(1)}</span>
                  </div>

                  {/* Stock */}
                  <div>{stockBadge(product.stock)}</div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 md:justify-end">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </Link>
                    <ConfirmDialog
                      title="Delete Product"
                      description={`Delete "${product.name}"? This cannot be undone.`}
                      isDangerous
                      confirmText="Delete"
                      onConfirm={() => handleDelete(product.id)}
                    >
                      {onOpen => (
                        <button
                          onClick={onOpen}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </ConfirmDialog>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <Package className="w-14 h-14 text-[var(--p-muted)] mx-auto mb-4" />
            <p className="text-slate-700 font-bold text-lg mb-1">No products found</p>
            <p className="text-slate-500 text-sm mb-6">
              {searchTerm || categoryFilter !== 'all' || stockFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Create your first product to get started'}
            </p>
            {(searchTerm || categoryFilter !== 'all' || stockFilter !== 'all') && (
              <button
                onClick={() => { setSearchTerm(''); setCategoryFilter('all'); setStockFilter('all'); }}
                className="px-5 py-2 bg-[var(--p-accent)] text-[var(--p-accent-text)] rounded-xl text-sm font-semibold hover:bg-[var(--p-accent-hover)] transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
