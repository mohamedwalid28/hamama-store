import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { t } from '../lib/i18n';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickView } from '../components/ProductQuickView';
import { Reveal } from '../components/Reveal';

export function ShopPage() {
  const { lang } = useLanguage();
  const tr = t(lang);
  const [params, setParams] = useSearchParams();

  const activeCategory = params.get('category') || 'all';
  const [search, setSearch] = useState(params.get('search') || '');
  const [sort, setSort] = useState(params.get('sort') || 'default');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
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
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 space-y-10 animate-page-fade">
      <div className="space-y-2 pb-6 border-b border-stone-line/60">
        <p className="text-xs text-gold uppercase tracking-widest font-semibold">{tr.brand}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">{tr.navShop}</h1>
      </div>

      {/* Soft Pill Controls */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gold absolute top-1/2 -translate-y-1/2 start-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr.searchPlaceholder}
            className="w-full rounded-full border border-stone-line/80 bg-alabaster/70 ps-11 pe-5 py-3 text-sm focus:bg-canvas focus:outline-none focus:border-gold focus:shadow-sm transition-all"
          />
        </div>

        <div className="flex items-center gap-3">
          <SlidersHorizontal className="w-4 h-4 text-muted shrink-0" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-stone-line/80 bg-alabaster/70 px-5 py-3 text-sm focus:bg-canvas focus:outline-none focus:border-gold transition-all"
          >
            <option value="default">{tr.sortDefault}</option>
            <option value="price_asc">{tr.sortPriceAsc}</option>
            <option value="price_desc">{tr.sortPriceDesc}</option>
            <option value="newest">{tr.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`rounded-full px-5 py-2.5 text-xs font-medium transition-all duration-300 ${
            activeCategory === 'all'
              ? 'bg-emerald text-white shadow-md shadow-emerald/15'
              : 'bg-alabaster text-ink/80 hover:bg-gold-soft/70'
          }`}
        >
          {tr.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`rounded-full px-5 py-2.5 text-xs font-medium transition-all duration-300 ${
              activeCategory === cat.slug
                ? 'bg-emerald text-white shadow-md shadow-emerald/15'
                : 'bg-alabaster text-ink/80 hover:bg-gold-soft/70'
            }`}
          >
            {lang === 'ar' ? cat.name_ar : cat.name_en || cat.name_ar}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-[1.75rem] bg-alabaster animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-24 rounded-3xl bg-alabaster text-center space-y-3">
          <img src="/logo.png" alt="حمامة" className="w-16 h-16 mx-auto opacity-40 object-contain" />
          <p className="text-muted text-sm">{tr.noProducts}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {products.map((p, idx) => (
            <Reveal key={p.id} delay={Math.min(idx * 50, 300)}>
              <ProductCard product={p} onQuickView={setQuickProduct} />
            </Reveal>
          ))}
        </div>
      )}

      <ProductQuickView product={quickProduct} onClose={() => setQuickProduct(null)} />
    </div>
  );
}
