import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import type { Category } from '../types';

export function AdminCategoriesPage() {
  const { lang } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [sortOrder, setSortOrder] = useState('0');

  const load = async () => {
    const res = await apiRequest<{ categories: Category[] }>('/api/admin/categories');
    setCategories(res.categories);
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setNameAr('');
    setNameEn('');
    setSortOrder('0');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      name_ar: nameAr.trim(),
      name_en: nameEn.trim(),
      sort_order: Number.parseInt(sortOrder || '0', 10) || 0,
      is_active: true,
    };
    if (editingId) {
      await apiRequest(`/api/admin/categories/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await apiRequest('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
    }
    resetForm();
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(lang === 'ar' ? 'حذف هذا القسم؟' : 'Delete category?')) return;
    await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold text-ink">
        {lang === 'ar' ? 'إدارة الأقسام' : 'Categories'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-canvas border border-stone-line p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
        <div className="space-y-1">
          <label className="text-xs font-medium">{lang === 'ar' ? 'الاسم (عربي) *' : 'Name (Arabic) *'}</label>
          <input
            required
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            className="w-full border border-stone-line px-3 py-2.5 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">{lang === 'ar' ? 'الاسم (إنجليزي)' : 'Name (English)'}</label>
          <input
            dir="ltr"
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            className="w-full border border-stone-line px-3 py-2.5 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">{lang === 'ar' ? 'الترتيب' : 'Sort Order'}</label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full border border-stone-line px-3 py-2.5 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 bg-emerald text-white py-2.5 text-sm inline-flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" />
            <span>{editingId ? (lang === 'ar' ? 'تحديث' : 'Update') : lang === 'ar' ? 'إضافة' : 'Add'}</span>
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="border border-stone-line px-3 py-2.5 text-xs">
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
          )}
        </div>
      </form>

      <div className="bg-canvas border border-stone-line overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-alabaster text-xs text-muted border-b border-stone-line">
            <tr>
              <th className="py-3 px-4 text-start">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
              <th className="py-3 px-4 text-start">{lang === 'ar' ? 'إنجليزي' : 'English'}</th>
              <th className="py-3 px-4 text-center">{lang === 'ar' ? 'المنتجات' : 'Products'}</th>
              <th className="py-3 px-4 text-end">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-line/60">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="py-3 px-4 font-medium">{c.name_ar}</td>
                <td className="py-3 px-4 text-muted">{c.name_en || '—'}</td>
                <td className="py-3 px-4 text-center">{c.product_count}</td>
                <td className="py-3 px-4 text-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(c.id);
                      setNameAr(c.name_ar);
                      setNameEn(c.name_en || '');
                      setSortOrder(String(c.sort_order));
                    }}
                    className="p-2 hover:text-emerald"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(c.id)} className="p-2 text-muted hover:text-danger">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
