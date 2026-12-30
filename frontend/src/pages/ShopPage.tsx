import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { t } from '../lib/i18n';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';

export function ShopPage() {
  const { lang } = useLanguage();
  const tr = t(lang);
  const [params, setParams] = useSearchParams();

  const activeCategory = params.get('category') || 'all';
  const [search, setSearch] = useState(params.get('search') || '');
  const [sort, setSort] = useState(params.get('sort') || 'default');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/api/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (activeCategory !== 'all') qs.set('category', activeCategory);
    if (search.trim()) qs.set('search', search.trim());
    if (sort !== 'default') qs.set('sort', sort);

    const timer = setTimeout(() => {
      apiRequest<{ products: Product[] }>(`/api/products?${qs.toString()}`)
        .then((res) => setProducts(res.products))
        .catch(() => setProducts([]))
        .finally(() => setLoading(false));
    }, 180);

    return () => clearTimeout(timer);
  }, [activeCategory, search, sort]);

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(params);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 space-y-10">
      <div className="space-y-2 border-b border-stone-line pb-8">
        <p className="text-xs text-gold uppercase tracking-widest font-semibold">{tr.brand}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">{tr.navShop}</h1>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr.searchPlaceholder}
            className="w-full border border-stone-line bg-canvas ps-10 pe-4 py-2.5 text-sm focus:outline-none focus:border-emerald"
          />
        </div>

        <div className="flex items-center gap-3">
          <SlidersHorizontal className="w-4 h-4 text-muted shrink-0" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-stone-line bg-canvas px-4 py-2.5 text-sm focus:outline-none focus:border-emerald"
          >
            <option value="default">{tr.sortDefault}</option>
            <option value="price_asc">{tr.sortPriceAsc}</option>
            <option value="price_desc">{tr.sortPriceDesc}</option>
            <option value="newest">{tr.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`px-4 py-2 text-xs font-medium border transition-colors ${
            activeCategory === 'all'
              ? 'bg-emerald text-white border-emerald'
              : 'bg-canvas text-ink border-stone-line hover:border-gold'
          }`}
        >
          {tr.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`px-4 py-2 text-xs font-medium border transition-colors ${
              activeCategory === cat.slug
                ? 'bg-emerald text-white border-emerald'
                : 'bg-canvas text-ink border-stone-line hover:border-gold'
            }`}
          >
            {lang === 'ar' ? cat.name_ar : cat.name_en || cat.name_ar}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-alabaster border border-stone-line animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-24 text-center border border-stone-line bg-alabaster space-y-3">
          <img src="/logo.png" alt="حمامة" className="w-16 h-16 mx-auto opacity-40 object-contain" />
          <p className="text-muted text-sm">{tr.noProducts}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
