import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Leaf, ShieldCheck, Truck, CreditCard, MessageCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { toEgyptWhatsApp } from '../lib/format';
import { t } from '../lib/i18n';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  const { lang, dir } = useLanguage();
  const { settings } = useSettings();
  const tr = t(lang);
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ categories: Category[] }>('/api/categories'),
      apiRequest<{ products: Product[] }>('/api/products?featured=1'),
    ])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.categories);
        setFeatured(prodRes.products.slice(0, 8));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const waLink = `https://wa.me/${toEgyptWhatsApp(settings.whatsapp_number || '01273598590')}`;

  return (
    <div className="bg-canvas">
      {/* Luxury Negative-White-Space Hero */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-6 space-y-8">
          <div className="inline-flex items-center gap-2.5 border-b border-gold pb-2 text-xs text-emerald tracking-widest uppercase font-medium">
            <span className="w-2 h-2 rounded-full bg-gold" />
            <span>{tr.storyTag}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink leading-[1.18]">
            {lang === 'ar' ? settings.hero_title_ar : settings.hero_title_en}
          </h1>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
            {lang === 'ar' ? settings.hero_subtitle_ar : settings.hero_subtitle_en}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-3 bg-emerald text-white hover:bg-emerald-deep px-8 py-4 text-sm font-medium tracking-wide transition-colors"
            >
              <span>{tr.heroCta}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 border border-gold text-ink hover:bg-gold-soft/50 px-7 py-4 text-sm font-medium transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald" />
              <span>{tr.heroSecondary}</span>
            </a>
          </div>

          <div className="pt-6 border-t border-stone-line flex flex-wrap gap-8 text-xs text-muted">
            <div>
              <p className="font-display text-2xl text-emerald font-bold">100%</p>
              <p>{lang === 'ar' ? 'طبيعي ونقي' : 'Pure & Natural'}</p>
            </div>
            <div>
              <p className="font-display text-2xl text-emerald font-bold">InstaPay</p>
              <p dir="ltr">{settings.instapay_number}</p>
            </div>
            <div>
              <p className="font-display text-2xl text-emerald font-bold">WhatsApp</p>
              <p dir="ltr">{settings.whatsapp_number}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative p-4 sm:p-6 border border-stone-line bg-alabaster hamama-frame">
            <div className="aspect-[4/4] overflow-hidden bg-obsidian">
              <img
                src="/identity.jpg"
                alt="حمامة للعطارة الفاخرة"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:flex absolute -bottom-5 start-8 bg-canvas border border-gold/60 px-6 py-3.5 shadow-sm items-center gap-3">
              <img src="/logo.png" alt="" className="w-9 h-9 object-contain" />
              <div>
                <p className="font-display text-lg text-emerald font-bold leading-none">
                  {lang === 'ar' ? 'حمامة' : 'Hamama'}
                </p>
                <p className="text-[11px] text-muted mt-1">
                  {lang === 'ar' ? 'تعبئة فاخرة تحفظ العطر' : 'Sealed for lasting aroma'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="bg-alabaster border-y border-stone-line py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">{tr.categoriesTitle}</h2>
              <p className="text-sm text-muted">{tr.categoriesSub}</p>
            </div>
            <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-emerald hover:text-gold font-medium">
              <span>{tr.viewAll}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="group bg-canvas border border-stone-line hover:border-gold p-6 text-center transition-all duration-300 flex flex-col items-center justify-center gap-3"
              >
                <div className="w-12 h-12 rounded-full bg-alabaster border border-stone-line group-hover:border-gold flex items-center justify-center overflow-hidden">
                  {cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name_ar} className="w-full h-full object-cover" />
                  ) : (
                    <Leaf className="w-5 h-5 text-emerald group-hover:text-gold transition-colors" />
                  )}
                </div>
                <span className="font-display text-lg text-ink group-hover:text-emerald transition-colors">
                  {lang === 'ar' ? cat.name_ar : cat.name_en || cat.name_ar}
                </span>
                <span className="text-[11px] text-muted">
                  {cat.product_count} {lang === 'ar' ? 'منتج' : 'items'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Selection */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-24 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs text-gold uppercase tracking-widest font-semibold">{tr.storyTag}</p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-ink">{tr.featuredTitle}</h2>
          <p className="text-sm sm:text-base text-muted">{tr.featuredSub}</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-alabaster border border-stone-line animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        )}

        <div className="text-center pt-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2.5 border border-ink text-ink hover:bg-emerald hover:border-emerald hover:text-white px-9 py-3.5 text-sm font-medium transition-colors"
          >
            <span>{tr.viewAll}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Quality Pillars */}
      <section className="border-t border-stone-line bg-alabaster/70 py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {[
            { icon: Leaf, title: tr.quality1Title, sub: tr.quality1Sub },
            { icon: ShieldCheck, title: tr.quality2Title, sub: tr.quality2Sub },
            { icon: Truck, title: tr.quality3Title, sub: tr.quality3Sub },
            { icon: CreditCard, title: tr.quality4Title, sub: tr.quality4Sub },
          ].map((item, idx) => (
            <div key={idx} className="space-y-3 text-center sm:text-start">
              <div className="w-11 h-11 mx-auto sm:mx-0 border border-gold/60 bg-canvas flex items-center justify-center text-emerald">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-ink">{item.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
