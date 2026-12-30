import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Search, X, Upload, Star } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../lib/format';
import type { Category, Product, ProductVariant } from '../types';

interface VariantDraft {
  label: string;
  price: string;
  stock_qty: string;
}

export function AdminProductsPage() {
  const { lang } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  // Form state
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [descAr, setDescAr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [variants, setVariants] = useState<VariantDraft[]>([{ label: '100 جم', price: '', stock_qty: '50' }]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    const [pRes, cRes] = await Promise.all([
      apiRequest<{ products: Product[] }>('/api/admin/products'),
      apiRequest<{ categories: Category[] }>('/api/admin/categories'),
    ]);
    setProducts(pRes.products);
    setCategories(cRes.categories);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setNameAr('');
    setNameEn('');
    setCategoryId(categories[0] ? String(categories[0].id) : '');
    setDescAr('');
    setDescEn('');
    setImageUrl('');
    setIsFeatured(false);
    setIsAvailable(true);
    setVariants([{ label: '100 جم', price: '', stock_qty: '50' }]);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setNameAr(p.name_ar);
    setNameEn(p.name_en || '');
    setCategoryId(p.category_id ? String(p.category_id) : '');
    setDescAr(p.description_ar || '');
    setDescEn(p.description_en || '');
    setImageUrl(p.image_url || '');
    setIsFeatured(p.is_featured);
    setIsAvailable(p.is_available);
    setVariants(
      p.variants.length > 0
        ? p.variants.map((v: ProductVariant) => ({
            label: v.label,
            price: v.price === null ? '' : String(v.price),
            stock_qty: String(v.stock_qty ?? 50),
          }))
        : [{ label: '100 جم', price: '', stock_qty: '50' }]
    );
    setError('');
    setModalOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await apiRequest<{ url: string }>('/api/admin/upload', {
        method: 'POST',
        body: form,
      });
      setImageUrl(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        category_id: categoryId ? Number(categoryId) : null,
        name_ar: nameAr.trim(),
        name_en: nameEn.trim(),
        description_ar: descAr.trim(),
        description_en: descEn.trim(),
        image_url: imageUrl.trim(),
        is_featured: isFeatured,
        is_available: isAvailable,
        variants: variants
          .filter((v) => v.label.trim().length > 0)
          .map((v, idx) => ({
            label: v.label.trim(),
            price: v.price.trim() === '' ? null : Number.parseFloat(v.price),
            stock_qty: Number.parseInt(v.stock_qty || '0', 10) || 0,
            is_default: idx === 0,
          })),
      };

      if (editing) {
        await apiRequest(`/api/admin/products/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذا المنتج؟' : 'Delete this product?')) return;
    await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE' });
    await loadData();
  };

  const toggleField = async (p: Product, field: 'is_available' | 'is_featured') => {
    await apiRequest(`/api/admin/products/${p.id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ field, value: !p[field] }),
    });
    await loadData();
  };

  const filtered = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return p.name_ar.toLowerCase().includes(q) || (p.name_en || '').toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-ink">
          {lang === 'ar' ? 'المنتجات والأسعار' : 'Products & Prices'}
        </h1>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-emerald text-white hover:bg-emerald-deep px-5 py-2.5 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة منتج جديد' : 'Add Product'}</span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-muted absolute top-1/2 -translate-y-1/2 start-3.5" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'ar' ? 'ابحث باسم المنتج...' : 'Search product...'}
          className="w-full border border-stone-line bg-canvas ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:border-emerald"
        />
      </div>

      <div className="bg-canvas border border-stone-line overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-alabaster text-xs text-muted border-b border-stone-line">
            <tr>
              <th className="py-3 px-4 text-start">{lang === 'ar' ? 'المنتج' : 'Product'}</th>
              <th className="py-3 px-4 text-start">{lang === 'ar' ? 'القسم' : 'Category'}</th>
              <th className="py-3 px-4 text-start">{lang === 'ar' ? 'الأوزان والأسعار' : 'Weights & Prices'}</th>
              <th className="py-3 px-4 text-center">{lang === 'ar' ? 'مميز' : 'Featured'}</th>
              <th className="py-3 px-4 text-center">{lang === 'ar' ? 'متاح' : 'Available'}</th>
              <th className="py-3 px-4 text-end">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-line/60">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-alabaster/40">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-alabaster border border-stone-line shrink-0 flex items-center justify-center overflow-hidden">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.name_ar} className="w-full h-full object-cover" />
                      ) : (
                        <img src="/logo.png" alt="" className="w-7 h-7 object-contain opacity-60" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-ink">{p.name_ar}</p>
                      {p.name_en && <p className="text-[11px] text-muted">{p.name_en}</p>}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-xs text-muted">{p.category_name_ar || '—'}</td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1.5">
                    {p.variants.map((v) => (
                      <span
                        key={v.id}
                        className="text-[11px] bg-alabaster border border-stone-line px-2 py-0.5 text-ink"
                      >
                        {v.label}: <strong className="text-emerald">{formatPrice(v.price, lang)}</strong>
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <button
                    type="button"
                    onClick={() => toggleField(p, 'is_featured')}
                    className={`p-1.5 ${p.is_featured ? 'text-gold' : 'text-stone-line hover:text-gold'}`}
                  >
                    <Star className={`w-4 h-4 ${p.is_featured ? 'fill-gold' : ''}`} />
                  </button>
                </td>
                <td className="py-3 px-4 text-center">
                  <button
                    type="button"
                    onClick={() => toggleField(p, 'is_available')}
                    className={`text-[11px] px-2.5 py-1 border ${
                      p.is_available
                        ? 'bg-emerald/10 border-emerald text-emerald'
                        : 'bg-danger/10 border-danger text-danger'
                    }`}
                  >
                    {p.is_available ? (lang === 'ar' ? 'متاح' : 'On') : lang === 'ar' ? 'مخفي' : 'Off'}
                  </button>
                </td>
                <td className="py-3 px-4 text-end whitespace-nowrap">
                  <button type="button" onClick={() => openEdit(p)} className="p-2 text-ink hover:text-emerald">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(p.id)} className="p-2 text-muted hover:text-danger">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-canvas w-full max-w-2xl max-h-[92vh] overflow-y-auto border border-stone-line shadow-2xl">
            <div className="sticky top-0 bg-canvas border-b border-stone-line px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-ink">
                {editing
                  ? lang === 'ar'
                    ? 'تعديل المنتج'
                    : 'Edit Product'
                  : lang === 'ar'
                    ? 'إضافة منتج جديد'
                    : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium">{lang === 'ar' ? 'اسم المنتج (عربي) *' : 'Name (Arabic) *'}</label>
                  <input
                    required
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="w-full border border-stone-line px-3 py-2.5 text-sm focus:outline-none focus:border-emerald"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">{lang === 'ar' ? 'اسم المنتج (إنجليزي)' : 'Name (English)'}</label>
                  <input
                    dir="ltr"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="w-full border border-stone-line px-3 py-2.5 text-sm focus:outline-none focus:border-emerald"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">{lang === 'ar' ? 'القسم' : 'Category'}</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full border border-stone-line px-3 py-2.5 text-sm bg-canvas focus:outline-none focus:border-emerald"
                >
                  <option value="">{lang === 'ar' ? 'بدون قسم' : 'No category'}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name_ar}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">{lang === 'ar' ? 'صورة المنتج' : 'Product Picture'}</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    dir="ltr"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or upload"
                    className="flex-1 min-w-[200px] border border-stone-line px-3 py-2.5 text-sm focus:outline-none focus:border-emerald"
                  />
                  <label className="inline-flex items-center gap-2 border border-gold bg-gold-soft/40 px-4 py-2.5 text-xs font-medium cursor-pointer hover:bg-gold-soft">
                    <Upload className="w-4 h-4 text-emerald" />
                    <span>{uploading ? '...' : lang === 'ar' ? 'رفع صورة' : 'Upload'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
                {imageUrl && (
                  <img src={imageUrl} alt="Preview" className="mt-2 w-24 h-24 object-cover border border-stone-line" />
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">{lang === 'ar' ? 'الوصف (عربي)' : 'Description (Arabic)'}</label>
                <textarea
                  rows={2}
                  value={descAr}
                  onChange={(e) => setDescAr(e.target.value)}
                  className="w-full border border-stone-line px-3 py-2 text-sm focus:outline-none focus:border-emerald"
                />
              </div>

              {/* Variants */}
              <div className="space-y-3 border-t border-stone-line pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-ink">
                    {lang === 'ar' ? 'الأوزان والأسعار والمخزون' : 'Weights, Prices & Stock'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setVariants((prev) => [...prev, { label: '', price: '', stock_qty: '50' }])}
                    className="text-xs text-emerald hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'إضافة وزن' : 'Add Variant'}</span>
                  </button>
                </div>

                {variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      placeholder={lang === 'ar' ? 'الوزن (مثال: 100 جم)' : 'Label (e.g. 100g)'}
                      value={v.label}
                      onChange={(e) =>
                        setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                      }
                      className="col-span-5 border border-stone-line px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder={lang === 'ar' ? 'السعر (ج.م)' : 'Price'}
                      value={v.price}
                      onChange={(e) =>
                        setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, price: e.target.value } : x)))
                      }
                      className="col-span-3 border border-stone-line px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      placeholder={lang === 'ar' ? 'الكمية' : 'Stock'}
                      value={v.stock_qty}
                      onChange={(e) =>
                        setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, stock_qty: e.target.value } : x)))
                      }
                      className="col-span-3 border border-stone-line px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={variants.length <= 1}
                      onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-1 text-muted hover:text-danger disabled:opacity-30 flex justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="accent-emerald"
                  />
                  <span>{lang === 'ar' ? 'متاح للبيع' : 'Available'}</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-gold"
                  />
                  <span>{lang === 'ar' ? 'عرض ضمن المختارات المميزة' : 'Show in Signature Selection'}</span>
                </label>
              </div>

              {error && <div className="bg-danger/10 text-danger text-xs p-3">{error}</div>}

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-line">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 text-sm border border-stone-line hover:bg-alabaster"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 text-sm bg-emerald text-white hover:bg-emerald-deep disabled:opacity-60"
                >
                  {saving ? '...' : lang === 'ar' ? 'حفظ المنتج' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
