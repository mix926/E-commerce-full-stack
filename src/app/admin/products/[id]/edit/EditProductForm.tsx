'use client';

import { useTransition, useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateProduct } from '@/actions/admin';
import { isNextRedirect } from '@/lib/nextRedirect';
import type { Product } from '@prisma/client';
import { extractPinterestImage } from '@/actions/image';
import { PlusCircle, Tag, Ruler, Palette, Star, Loader2, Globe, Images, X } from 'lucide-react';

const PRESET_SIZES  = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '6', '7', '8', '9', '10', '11', '12'];
const PRESET_COLORS = [
  { name: 'Black',  hex: '#1f2937' },
  { name: 'White',  hex: '#f9fafb' },
  { name: 'Red',    hex: '#ef4444' },
  { name: 'Blue',   hex: '#3b82f6' },
  { name: 'Green',  hex: '#22c55e' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Purple', hex: '#a855f7' },
  { name: 'Pink',   hex: '#ec4899' },
  { name: 'Gray',   hex: '#9ca3af' },
  { name: 'Brown',  hex: '#92400e' },
];

const MAX_IMAGES = 6;

interface EditProductFormProps { product: Product; categories: string[]; }

export default function EditProductForm({ product, categories }: EditProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition]            = useTransition();
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [selectedCategory, setSelectedCategory]   = useState(product.category);
  const [customCategory, setCustomCategory]       = useState('');
  const [categoryTranslation, setCategoryTranslation] = useState<string>('');
  const [translatingCategory, setTranslatingCategory] = useState(false);
  const [imageUrl, setImageUrl]                   = useState(product.image);
  const [isLoadingImage, setIsLoadingImage]       = useState(false);
  const [selectedSizes, setSelectedSizes]   = useState<string[]>(
    product.sizes ? product.sizes.split(',').map(s => s.trim()).filter(Boolean) : []
  );
  const [selectedColors, setSelectedColors] = useState<string[]>(
    product.colors ? product.colors.split(',').map(c => c.trim()).filter(Boolean) : []
  );
  const [featured, setFeatured] = useState(product.featured ?? false);

  // Parse existing images field — first URL is the main image, the rest are extras
  const existingImages: string[] = product.images
    ? product.images.split(',').map(u => u.trim()).filter(Boolean)
    : [];
  // Skip index 0 since that maps to the main image field; show extras from index 1 onward
  const initialExtras = existingImages.length > 1 ? existingImages.slice(1) : [''];
  const [extraImages, setExtraImages]   = useState<string[]>(initialExtras);
  const [extraLoading, setExtraLoading] = useState<boolean[]>(initialExtras.map(() => false));

  const toggleSize  = (s: string) => setSelectedSizes(p  => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);
  const toggleColor = (c: string) => setSelectedColors(p => p.includes(c) ? p.filter(x => x !== c) : [...p, c]);

  async function handleImageUrlChange(value: string) {
    setImageUrl(value);
    if (value.includes('pinterest.com')) {
      setIsLoadingImage(true);
      try {
        const extracted = await extractPinterestImage(value);
        setImageUrl(extracted);
      } catch { /* keep original */ } finally {
        setIsLoadingImage(false);
      }
    }
  }

  async function handleExtraImageChange(index: number, value: string) {
    const updated = [...extraImages];
    updated[index] = value;
    setExtraImages(updated);

    if (value.includes('pinterest.com')) {
      const loadingUpdated = [...extraLoading];
      loadingUpdated[index] = true;
      setExtraLoading(loadingUpdated);
      try {
        const extracted = await extractPinterestImage(value);
        const next = [...extraImages];
        next[index] = extracted;
        setExtraImages(next);
      } catch { /* keep original */ } finally {
        const loadingNext = [...extraLoading];
        loadingNext[index] = false;
        setExtraLoading(loadingNext);
      }
    }
  }

  function addImageSlot() {
    if (extraImages.length < MAX_IMAGES - 1) {
      setExtraImages(p => [...p, '']);
      setExtraLoading(p => [...p, false]);
    }
  }

  function removeImageSlot(index: number) {
    setExtraImages(p => p.filter((_, i) => i !== index));
    setExtraLoading(p => p.filter((_, i) => i !== index));
  }

  async function handleCustomCategoryChange(value: string) {
    setCustomCategory(value);
    if (value.trim().length > 2) {
      setTranslatingCategory(true);
      try {
        const encodedText = encodeURIComponent(value);
        const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodedText}&langpair=en|km`, {
          method: 'GET',
          headers: { 'User-Agent': 'Mozilla/5.0' },
        });
        const data = (await response.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
        if (data.responseStatus === 200 && data.responseData?.translatedText) {
          setCategoryTranslation(data.responseData.translatedText);
        }
      } catch { /* ignore */ } finally {
        setTranslatingCategory(false);
      }
    } else {
      setCategoryTranslation('');
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set('category', useCustomCategory ? customCategory.trim() : selectedCategory);
    if (useCustomCategory && categoryTranslation.trim()) {
      formData.set('categoryKm', categoryTranslation.trim());
    }
    formData.set('image',    imageUrl);
    formData.set('sizes',    selectedSizes.join(','));
    formData.set('colors',   selectedColors.join(','));
    formData.set('featured', String(featured));

    // Collect all gallery images, filter empty
    const allImages = [imageUrl, ...extraImages].filter(u => u.trim());
    formData.set('images', allImages.join(','));

    startTransition(async () => {
      try {
        await updateProduct(product.id, formData);
        router.push('/admin/products');
      } catch (error) {
        if (!isNextRedirect(error)) console.error('Update product failed:', error);
      }
    });
  }

  const input = 'border border-gray-200 rounded-xl px-4 py-2.5 w-full text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-white shadow-sm';
  const label = 'block text-sm font-semibold text-gray-700 mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      <div>
        <label className={label}>Product Name</label>
        <input name="name" type="text" required defaultValue={product.name} className={input} />
      </div>

      <div>
        <label className={label}>Description</label>
        <textarea name="description" required rows={3} defaultValue={product.description} className={`${input} resize-none`} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={label}>Price ($)</label>
          <input name="price" type="number" step="0.01" min="0" required defaultValue={product.price} className={input} />
        </div>
        <div>
          <label className={label}>Stock</label>
          <input name="stock" type="number" min="0" required defaultValue={product.stock} className={input} />
        </div>
      </div>

      {/* Main Image */}
      <div>
        <label className={label}>Main Image URL <span className="text-gray-400 font-normal">(Image 1 of {MAX_IMAGES})</span></label>
        <div className="flex gap-2">
          <input name="image" type="text" required className={input} value={imageUrl}
            onChange={e => handleImageUrlChange(e.target.value)} disabled={isLoadingImage}
            placeholder="https://… or paste Pinterest link" />
          {isLoadingImage && <Loader2 className="w-5 h-5 animate-spin text-indigo-500 mt-2.5 flex-shrink-0" />}
        </div>
        {imageUrl && (
          <div className="mt-2 w-24 h-24 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
            <img src={imageUrl} alt="preview" className="w-full h-full object-cover" />
          </div>
        )}
        <p className="text-xs text-gray-400 mt-1">💡 Tip: Paste Pinterest links directly&mdash;we&apos;ll extract the image for you!</p>
      </div>

      {/* Extra Gallery Images */}
      <div>
        <label className={`${label} flex items-center gap-1.5`}>
          <Images className="w-4 h-4 text-indigo-500" />
          Gallery Images <span className="text-gray-400 font-normal">(optional, up to {MAX_IMAGES - 1} more)</span>
        </label>
        <div className="space-y-3">
          {extraImages.map((url, idx) => (
            <div key={idx} className="flex gap-2 items-start">
              <div className="flex-1">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={`Image ${idx + 2} URL or Pinterest link`}
                    value={url}
                    onChange={e => handleExtraImageChange(idx, e.target.value)}
                    disabled={extraLoading[idx]}
                    className={input}
                  />
                  {extraLoading[idx] && <Loader2 className="w-5 h-5 animate-spin text-indigo-500 mt-2.5 flex-shrink-0" />}
                </div>
                {url && (
                  <div className="mt-1.5 w-16 h-16 rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                    <img src={url} alt={`gallery ${idx + 2}`} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              <button type="button" onClick={() => removeImageSlot(idx)}
                className="mt-2 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        {extraImages.length < MAX_IMAGES - 1 && (
          <button type="button" onClick={addImageSlot}
            className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
            <PlusCircle className="w-3.5 h-3.5" /> Add another image
          </button>
        )}
        {/* Gallery preview strip */}
        {([imageUrl, ...extraImages].filter(u => u.trim()).length > 1) && (
          <div className="mt-3 flex gap-2 flex-wrap">
            {[imageUrl, ...extraImages].filter(u => u.trim()).map((u, i) => (
              <div key={i} className={`w-14 h-14 rounded-lg overflow-hidden border-2 ${i === 0 ? 'border-indigo-500' : 'border-gray-200'} bg-gray-50`}>
                <img src={u} alt={`img ${i + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Category */}
      <div>
        <label className={`${label} flex items-center gap-1.5`}>
          <Tag className="w-4 h-4 text-indigo-500" /> Category
        </label>
        {!useCustomCategory ? (
          <div className="space-y-2">
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className={input}>
              <option value="">— Select category —</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <button type="button" onClick={() => { setUseCustomCategory(true); setSelectedCategory(''); }}
              className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              <PlusCircle className="w-3.5 h-3.5" /> Create a new category
            </button>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {categories.map(cat => (
                <button key={cat} type="button" onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                    selectedCategory === cat ? 'bg-[var(--p-accent)] text-[var(--p-accent-text)] border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <input type="text" value={customCategory} onChange={e => handleCustomCategoryChange(e.target.value)}
              placeholder="e.g. Furniture" required className={input} autoFocus />
            <p className="text-xs text-gray-400">New category appears in the navbar automatically.</p>

            {customCategory.trim().length > 2 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-semibold text-blue-900">Khmer Translation</span>
                  {translatingCategory && <Loader2 className="w-3 h-3 animate-spin text-blue-600" />}
                  <button
                    type="button"
                    onClick={async () => {
                      if (translatingCategory || !customCategory.trim()) return;
                      setTranslatingCategory(true);
                      try {
                        const encodedText = encodeURIComponent(customCategory);
                        const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodedText}&langpair=en|km`, {
                          method: 'GET',
                          headers: { 'User-Agent': 'Mozilla/5.0' },
                        });
                        const data = (await response.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
                        if (data.responseStatus === 200 && data.responseData?.translatedText) {
                          setCategoryTranslation(data.responseData.translatedText);
                        }
                      } catch { /* ignore */ } finally {
                        setTranslatingCategory(false);
                      }
                    }}
                    className="ml-auto text-[10px] font-bold text-blue-600 hover:text-blue-800 underline"
                  >
                    {translatingCategory ? 'Translating...' : '↻ Auto-translate'}
                  </button>
                </div>
                <input
                  type="text"
                  value={categoryTranslation}
                  onChange={e => setCategoryTranslation(e.target.value)}
                  placeholder="បញ្ចូលឈ្មោះប្រភេទជាភាសាខ្មែរ"
                  className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <p className="text-[10px] text-blue-500 mt-1.5">Edit this field or click Auto-translate to generate.</p>
              </div>
            )}

            <button type="button" onClick={() => { setUseCustomCategory(false); setSelectedCategory(product.category); setCustomCategory(''); setCategoryTranslation(''); }}
              className="text-xs font-semibold text-gray-500 hover:text-gray-700">← Use existing category</button>
          </div>
        )}
      </div>

      {/* Sizes */}
      <div>
        <label className={`${label} flex items-center gap-1.5`}>
          <Ruler className="w-4 h-4 text-indigo-500" /> Sizes <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <div className="flex flex-wrap gap-2 mb-2">
          {PRESET_SIZES.map(s => (
            <button key={s} type="button" onClick={() => toggleSize(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                selectedSizes.includes(s) ? 'bg-[var(--p-accent)] text-[var(--p-accent-text)] border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'}`}>
              {s}
            </button>
          ))}
        </div>
        <input type="text" placeholder="Or type custom: 28, 30, 32…" className={`${input} text-xs`}
          onBlur={e => { const v = e.target.value.trim(); if (v) { v.split(',').map(s => s.trim()).filter(Boolean).forEach(s => { if (!selectedSizes.includes(s)) setSelectedSizes(p => [...p, s]); }); e.target.value = ''; } }} />
        {selectedSizes.length > 0 && (
          <p className="text-xs text-indigo-600 mt-1.5 font-medium">Selected: {selectedSizes.join(', ')}</p>
        )}
      </div>

      {/* Colors */}
      <div>
        <label className={`${label} flex items-center gap-1.5`}>
          <Palette className="w-4 h-4 text-indigo-500" /> Colors <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <div className="flex flex-wrap gap-2.5 mb-2">
          {PRESET_COLORS.map(c => (
            <button key={c.name} type="button" onClick={() => toggleColor(c.name)} title={c.name}
              className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                selectedColors.includes(c.name) ? 'border-indigo-600 scale-110 shadow-md' : 'border-transparent hover:border-gray-300'}`}
              style={{ background: c.hex }}>
              {selectedColors.includes(c.name) && (
                <span className="flex items-center justify-center w-full h-full text-[var(--p-structure-text)] text-xs font-black">✓</span>
              )}
            </button>
          ))}
        </div>
        {selectedColors.length > 0 && (
          <p className="text-xs text-indigo-600 font-medium">Selected: {selectedColors.join(', ')}</p>
        )}
      </div>

      {/* Featured toggle */}
      <div className="flex items-center justify-between p-4 bg-amber-50 border border-amber-100 rounded-xl">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <div>
            <p className="text-sm font-bold text-[var(--p-heading)]">Featured Product</p>
            <p className="text-xs text-gray-400">Show in homepage Top Rated section</p>
          </div>
        </div>
        <button type="button" onClick={() => setFeatured(p => !p)}
          className={`w-12 h-6 rounded-full transition-all duration-200 relative ${featured ? 'bg-amber-500' : 'bg-gray-200'}`}>
          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${featured ? 'left-6' : 'left-0.5'}`} />
        </button>
      </div>

      <button type="submit"
        disabled={isPending || (!useCustomCategory && !selectedCategory) || (useCustomCategory && !customCategory.trim())}
        className="w-full py-3 rounded-xl font-black text-sm text-[var(--p-accent-text)] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: 'var(--p-accent)', boxShadow: '0 6px 20px var(--p-accent-glow)' }}>
        {isPending ? 'Saving…' : 'Save Changes'}
      </button>
    </form>
  );
}
