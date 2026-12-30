import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Leaf, ShieldCheck, Truck, CreditCard, MessageCircle, Sparkles } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { toEgyptWhatsApp } from '../lib/format';
import { t } from '../lib/i18n';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickView } from '../components/ProductQuickView';
import { Reveal } from '../components/Reveal';

export function HomePage() {
  const { lang, dir } = useLanguage();
  const { settings } = useSettings();
  const tr = t(lang);
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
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

  const marqueeItems =
    lang === 'ar'
      ? [
          'أعشاب وتوابل طبيعية 100%',
          'تغليف زجاجي فاخر يحفظ العطر',
          'الدفع عبر إنستاباي 01273598590',
          'توصيل سريع لجميع المحافظات',
          'مختارة بعناية من أجود المزارع',
          'طلب فوري عبر واتساب 01273598590',
        ]
      : [
          '100% Pure Botanicals & Spices',
          'Aroma-Sealed Luxury Jars',
          'InstaPay Available · 01273598590',
          'Nationwide Express Delivery',
          'Curated from Premier Harvests',
          'Instant WhatsApp Orders · 01273598590',
        ];

  return (
    <div className="bg-canvas overflow-x-clip">
      {/* Silky Editorial Hero */}
      <section className="hero-aura">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-8 animate-page-fade">
            <div className="inline-flex items-center gap-2 rounded-full bg-gold-soft/75 text-emerald px-4 py-1.5 text-xs font-medium tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>{tr.storyTag}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink leading-[1.2] tracking-tight">
              {lang === 'ar' ? settings.hero_title_ar : settings.hero_title_en}
            </h1>

            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
              {lang === 'ar' ? settings.hero_subtitle_ar : settings.hero_subtitle_en}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-3 rounded-full bg-emerald text-white hover:bg-emerald-deep px-8 py-4 text-sm font-medium shadow-xl shadow-emerald/15 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300"
              >
                <span>{tr.heroCta}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full glass-surface border border-gold/50 text-ink hover:bg-gold-soft/50 px-7 py-4 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5"
              >
                <MessageCircle className="w-4 h-4 text-emerald" />
                <span>{tr.heroSecondary}</span>
              </a>
            </div>

            <div className="pt-8 border-t border-stone-line/60 flex flex-wrap gap-10 text-xs text-muted">
              <div className="space-y-0.5">
                <p className="font-display text-2xl text-emerald font-bold">100%</p>
                <p>{lang === 'ar' ? 'نقاء طبيعي' : 'Pure & Natural'}</p>
              </div>
              <div className="space-y-0.5">
                <p className="font-display text-2xl text-emerald font-bold">InstaPay</p>
                <p dir="ltr">{settings.instapay_number}</p>
              </div>
              <div className="space-y-0.5">
                <p className="font-display text-2xl text-emerald font-bold">WhatsApp</p>
                <p dir="ltr">{settings.whatsapp_number}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative animate-float-gentle">
              <div className="absolute -inset-4 rounded-[2.75rem] bg-gradient-to-tr from-gold/15 via-transparent to-emerald/10 blur-2xl pointer-events-none" />
              <div className="relative p-3 sm:p-4 rounded-[2.5rem] bg-canvas/85 shadow-[0_30px_70px_-28px_rgba(19,56,44,0.28)] border border-stone-line/60">
                <div className="aspect-square rounded-[2rem] overflow-hidden bg-obsidian">
                  <img
                    src="/identity.jpg"
                    alt="حمامة للعطارة الفاخرة"
                    className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                  />
                </div>
                <div className="hidden sm:flex absolute -bottom-5 start-8 glass-surface rounded-2xl border border-white/70 px-5 py-3.5 shadow-xl items-center gap-3.5">
                  <img src="/logo.png" alt="" className="w-10 h-10 object-contain" />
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
          </div>
        </div>
      </section>

      {/* Infinite Heritage Marquee Ribbon */}
      <div className="marquee-wrap overflow-hidden bg-emerald text-gold-soft/90 py-4 border-y border-gold/25">
        <div className="marquee-track">
          {[...marqueeItems, ...marqueeItems].map((label, i) => (
            <span key={i} className="inline-flex items-center gap-6 px-6 text-xs sm:text-sm tracking-wide whitespace-nowrap">
              <span className="text-gold">✦</span>
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Collections */}
      <section className="bg-alabaster/75 py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs text-gold font-semibold uppercase tracking-widest">{tr.brand}</p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-ink">{tr.categoriesTitle}</h2>
              <p className="text-sm text-muted">{tr.categoriesSub}</p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-canvas px-5 py-2.5 text-xs font-medium text-emerald shadow-sm hover:shadow-md transition-all"
            >
              <span>{tr.viewAll}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {categories.map((cat, idx) => (
              <Reveal key={cat.id} delay={idx * 60}>
                <Link
                  to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="group luxury-card rounded-3xl p-6 text-center flex flex-col items-center justify-center gap-3.5 h-full"
                >
                  <div className="w-13 h-13 rounded-2xl bg-alabaster group-hover:bg-gold-soft/70 flex items-center justify-center overflow-hidden transition-colors duration-300">
                    {cat.image_url ? (
                      <img src={cat.image_url} alt={cat.name_ar} className="w-full h-full object-cover" />
                    ) : (
                      <Leaf className="w-5 h-5 text-emerald group-hover:scale-110 transition-transform duration-300" />
                    )}
                  </div>
                  <span className="font-display text-lg text-ink group-hover:text-emerald transition-colors leading-snug">
                    {lang === 'ar' ? cat.name_ar : cat.name_en || cat.name_ar}
                  </span>
                  <span className="text-[11px] text-muted">
                    {cat.product_count} {lang === 'ar' ? 'منتج' : 'items'}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Signature Selection */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-28 space-y-14">
        <Reveal className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs text-gold uppercase tracking-widest font-semibold">✦ {tr.storyTag} ✦</p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink">{tr.featuredTitle}</h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">{tr.featuredSub}</p>
        </Reveal>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-[1.75rem] bg-alabaster animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {featured.map((prod, idx) => (
              <Reveal key={prod.id} delay={idx * 70}>
                <ProductCard product={prod} onQuickView={setQuickProduct} />
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="text-center pt-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-3 rounded-full bg-ink text-white hover:bg-emerald px-10 py-4 text-sm font-medium shadow-lg shadow-ink/10 hover:-translate-y-0.5 transition-all duration-300"
          >
            <span>{tr.viewAll}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </Reveal>
      </section>

      {/* Quality Pillars */}
      <section className="bg-alabaster/80 py-24 border-t border-stone-line/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {[
            { icon: Leaf, title: tr.quality1Title, sub: tr.quality1Sub },
            { icon: ShieldCheck, title: tr.quality2Title, sub: tr.quality2Sub },
            { icon: Truck, title: tr.quality3Title, sub: tr.quality3Sub },
            { icon: CreditCard, title: tr.quality4Title, sub: tr.quality4Sub },
          ].map((item, idx) => (
            <Reveal key={idx} delay={idx * 70}>
              <div className="luxury-card rounded-3xl p-7 space-y-3.5 h-full">
                <div className="w-12 h-12 rounded-2xl bg-gold-soft/75 flex items-center justify-center text-emerald">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-2xl font-bold text-ink">{item.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{item.sub}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Quick View Modal */}
      <ProductQuickView product={quickProduct} onClose={() => setQuickProduct(null)} />
    </div>
  );
}
