'use client';

import { useState, useTransition } from 'react';
import { Trash2, Edit2, FolderOpen, Plus, Check, X, Globe, Loader2, Tag, Languages } from 'lucide-react';
import { deleteCategory, renameCategory, createCategory } from '@/actions/admin';
import { isNextRedirect } from '@/lib/nextRedirect';
import { useToast } from '@/context/ToastContext';
import AdminHeader from '@/components/admin/AdminHeader';
import DataTable from '@/components/admin/DataTable';

interface Category {
  name: string;
  productCount: number;
  nameKm: string;
}

interface Props {
  categories: Category[];
}

interface CategoryRow {
  id: string; // category name doubles as the row id
  name: string;
  nameKm: string;
  productCount: number;
}

export default function AdminCategoriesContent({ categories }: Props) {
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  // Rename panel state (one category at a time)
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newNameKm, setNewNameKm] = useState('');

  // Create form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createNameEn, setCreateNameEn] = useState('');
  const [createNameKm, setCreateNameKm] = useState('');
  const [translating, setTranslating] = useState(false);

  async function handleAutoTranslate() {
    if (!createNameEn.trim() || translating) return;
    setTranslating(true);
    try {
      const encodedText = encodeURIComponent(createNameEn);
      const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodedText}&langpair=en|km`, {
        method: 'GET',
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      const data = (await response.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
      if (data.responseStatus === 200 && data.responseData?.translatedText) {
        setCreateNameKm(data.responseData.translatedText);
      }
    } catch { /* ignore */ } finally {
      setTranslating(false);
    }
  }

  function handleStartEdit(category: string, nameKm: string) {
    setEditingCategory(category);
    setNewName(category);
    setNewNameKm(nameKm);
  }

  function handleCancelEdit() {
    setEditingCategory(null);
    setNewName('');
    setNewNameKm('');
  }

  function handleSaveRename(oldName: string) {
    if (!newName.trim()) {
      handleCancelEdit();
      return;
    }

    startTransition(async () => {
      try {
        await renameCategory(oldName, newName.trim(), newNameKm.trim() || undefined);
        toast.success(`Category renamed to "${newName}"`);
        handleCancelEdit();
        window.location.reload();
      } catch (error) {
        if (isNextRedirect(error)) return; // navigation handled by Next
        const message = error instanceof Error ? error.message : 'Failed to rename category';
        console.error('Rename error:', error);
        toast.error(message);
      }
    });
  }

  function handleDelete(category: string) {
    if (!window.confirm(`Delete category "${category}"?\n\nThis action cannot be undone.`)) {
      return;
    }

    startTransition(async () => {
      try {
        await deleteCategory(category);
        toast.success(`Category "${category}" deleted successfully`);
        window.location.reload();
      } catch (error) {
        if (isNextRedirect(error)) return; // navigation handled by Next
        const message = error instanceof Error ? error.message : 'Failed to delete category';
        console.error('Delete error:', error);
        toast.error(message);
      }
    });
  }

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!createNameEn.trim()) return;

    const formData = new FormData();
    formData.set('nameEn', createNameEn.trim());
    if (createNameKm.trim()) formData.set('nameKm', createNameKm.trim());

    startTransition(async () => {
      try {
        await createCategory(formData);
        toast.success(`Category "${createNameEn}" created successfully`);
        setShowCreateForm(false);
        setCreateNameEn('');
        setCreateNameKm('');
        window.location.reload();
      } catch (error) {
        if (isNextRedirect(error)) return; // navigation handled by Next
        const message = error instanceof Error ? error.message : 'Failed to create category';
        console.error('Create error:', error);
        toast.error(message);
      }
    });
  }

  const rows: CategoryRow[] = categories.map((c) => ({
    id: c.name,
    name: c.name,
    nameKm: c.nameKm,
    productCount: c.productCount,
  }));

  const totalProducts = categories.reduce((sum, c) => sum + c.productCount, 0);
  const missingKm = categories.filter((c) => !c.nameKm).length;

  const input = 'border border-gray-200 rounded-xl px-4 py-2.5 w-full text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-white shadow-sm';

  return (
    <div>
      <AdminHeader
        title="Category Management"
        subtitle="Manage product categories with bilingual (English + Khmer) support."
        breadcrumbs={[{ label: 'Admin' }, { label: 'Categories' }]}
        actions={
          <button
            onClick={() => setShowCreateForm((v) => !v)}
            disabled={isPending}
            className="flex items-center gap-2 px-5 py-3 bg-[var(--p-accent)] text-[var(--p-accent-text)] font-bold rounded-xl hover:bg-[var(--p-accent-hover)] transition-colors shadow-md disabled:opacity-50"
          >
            <Plus className="w-5 h-5" />
            New Category
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
        {/* Summary chips */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-2xl px-5 py-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600"><FolderOpen className="w-5 h-5" /></div>
            <div>
              <p className="text-xl font-black text-[var(--p-heading)] leading-none">{categories.length}</p>
              <p className="text-xs text-gray-500 mt-1">Categories</p>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl px-5 py-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600"><Tag className="w-5 h-5" /></div>
            <div>
              <p className="text-xl font-black text-[var(--p-heading)] leading-none">{totalProducts}</p>
              <p className="text-xs text-gray-500 mt-1">Categorised products</p>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl px-5 py-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600"><Languages className="w-5 h-5" /></div>
            <div>
              <p className="text-xl font-black text-[var(--p-heading)] leading-none">{categories.length - missingKm}/{categories.length}</p>
              <p className="text-xs text-gray-500 mt-1">Khmer translations</p>
            </div>
          </div>
        </div>

        {/* Create New Category form */}
        {showCreateForm && (
          <form onSubmit={handleCreate} className="bg-white border-2 border-indigo-200 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[var(--p-heading)] flex items-center gap-2">
                <Tag className="w-5 h-5 text-indigo-600" />
                Create New Category
              </h3>
              <button
                type="button"
                onClick={() => { setShowCreateForm(false); setCreateNameEn(''); setCreateNameKm(''); }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* English */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Category Name (English) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={createNameEn}
                  onChange={e => setCreateNameEn(e.target.value)}
                  placeholder="e.g. Electronics"
                  required
                  autoFocus
                  className={input}
                />
              </div>

              {/* Khmer */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Category Name (Khmer) <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={createNameKm}
                    onChange={e => setCreateNameKm(e.target.value)}
                    placeholder="ឧ. អេឡិចត្រូនិច"
                    className={input}
                  />
                  <button
                    type="button"
                    onClick={handleAutoTranslate}
                    disabled={translating || !createNameEn.trim()}
                    className="flex items-center gap-1.5 px-3 py-2.5 bg-blue-50 border border-blue-200 text-blue-600 font-semibold rounded-xl hover:bg-blue-100 transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {translating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                    Auto
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                type="submit"
                disabled={isPending || !createNameEn.trim()}
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-3 bg-[var(--p-accent)] text-[var(--p-accent-text)] font-bold rounded-xl hover:bg-[var(--p-accent-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {isPending ? 'Creating...' : 'Create Category'}
              </button>
              <button
                type="button"
                onClick={() => { setShowCreateForm(false); setCreateNameEn(''); setCreateNameKm(''); }}
                className="px-4 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Rename panel */}
        {editingCategory && (
          <div className="bg-white border-2 border-indigo-300 rounded-2xl p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--p-heading)] flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                Rename “{editingCategory}”
              </h3>
              <button type="button" onClick={handleCancelEdit} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">English</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className={input}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Khmer</label>
                <input
                  type="text"
                  value={newNameKm}
                  onChange={(e) => setNewNameKm(e.target.value)}
                  placeholder="ភាសាខ្មែរ (optional)"
                  className={input}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleSaveRename(editingCategory)}
                disabled={isPending || !newName.trim()}
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-3 bg-[var(--p-accent)] text-[var(--p-accent-text)] font-bold rounded-xl hover:bg-[var(--p-accent-hover)] transition-colors disabled:opacity-50"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Save Changes
              </button>
              <button
                onClick={handleCancelEdit}
                disabled={isPending}
                className="px-4 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Categories list */}
        <DataTable<CategoryRow>
          columns={[
            { key: 'name', label: 'Category', sortable: true, render: (value: string) => (
                <span className="font-bold text-[var(--p-heading)]">{value}</span>
              ) },
            { key: 'nameKm', label: 'Khmer', sortable: true, render: (value: string) => (
                value ? (
                  <span className="text-indigo-600 font-medium">{value}</span>
                ) : (
                  <span className="text-gray-400">—</span>
                )
              ) },
            { key: 'productCount', label: 'Products', sortable: true, width: '140px', render: (value: number) => (
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">
                  {value} product{value !== 1 ? 's' : ''}
                </span>
              ) },
          ]}
          data={rows}
          searchableColumns={['name', 'nameKm']}
          actions={(row) => (
            <>
              <button
                onClick={() => handleStartEdit(row.name, row.nameKm)}
                disabled={isPending}
                title="Rename category"
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-50 border border-indigo-200 text-indigo-600 text-xs font-bold rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-50"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Rename
              </button>
              <button
                onClick={() => handleDelete(row.name)}
                disabled={isPending || row.productCount > 0}
                title={row.productCount > 0 ? 'Cannot delete category with products' : 'Delete category'}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </>
          )}
          emptyState={{
            title: 'No Categories Found',
            description: 'Create a new category above or add products with categories.',
            icon: <FolderOpen className="w-14 h-14 text-[var(--p-muted)]" />,
          }}
        />
      </div>
    </div>
  );
}
