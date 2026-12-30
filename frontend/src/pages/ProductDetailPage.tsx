import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShoppingBag, MessageCircle, Minus, Plus, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { buildQuickWhatsAppProductLink, formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { lang, dir } = useLanguage();
  const { addItem } = useCart();
  const { settings } = useSettings();
  const tr = t(lang);
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiRequest<{ product: Product }>(`/api/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        setProduct(res.product);
        const def = Math.max(0, res.product.variants.findIndex((v) => v.is_default));
        setSelectedIdx(def);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-24">
        <div className="h-96 bg-alabaster animate-pulse border border-stone-line" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-28 text-center space-y-4">
        <h1 className="font-display text-3xl">{lang === 'ar' ? 'المنتج غير موجود' : 'Product not found'}</h1>
        <Link to="/shop" className="inline-block bg-emerald text-white px-6 py-3 text-sm">
          {tr.navShop}
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants[selectedIdx] || product.variants[0];
  const title = lang === 'ar' ? product.name_ar : product.name_en || product.name_ar;
  const description = lang === 'ar' ? product.description_ar : product.description_en || product.description_ar;
  const categoryName = lang === 'ar' ? product.category_name_ar : product.category_name_en || product.category_name_ar;

  const handleAdd = () => {
    if (!activeVariant || activeVariant.price === null) return;
    addItem({
      product_id: product.id,
      variant_id: activeVariant.id,
      name_ar: product.name_ar,
      name_en: product.name_en,
      slug: product.slug,
      image_url: product.image_url,
      variant_label: activeVariant.label,
      unit_price: activeVariant.price,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 space-y-8">
      <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-muted hover:text-emerald transition-colors">
        <BackIcon className="w-4 h-4" />
        <span>{tr.navShop}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-6 bg-alabaster border border-stone-line p-8 hamama-frame aspect-square flex items-center justify-center">
          {product.image_url ? (
            <img src={product.image_url} alt={title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-canvas border border-stone-line flex flex-col items-center justify-center gap-4">
              <img src="/logo.png" alt="حمامة" className="w-32 h-32 object-contain opacity-85" />
              <span className="text-xs text-muted tracking-widest uppercase">{categoryName || tr.brand}</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-7 py-2">
          <div className="space-y-2 border-b border-stone-line pb-6">
            {categoryName && <p className="text-xs text-gold font-semibold tracking-wider uppercase">{categoryName}</p>}
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">{title}</h1>
            <p className="text-2xl font-bold text-emerald pt-2">
              {formatPrice(activeVariant?.price ?? null, lang)}
            </p>
          </div>

          {description && <p className="text-muted leading-relaxed text-base">{description}</p>}

          {/* Weight / Variant selection */}
          {product.variants.length > 0 && (
            <div className="space-y-3">
              <label className="text-xs font-semibold text-ink uppercase tracking-wider">
                {lang === 'ar' ? 'اختر الوزن / العبوة' : 'Select Size / Weight'}
              </label>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id || idx}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`px-5 py-2.5 text-sm border transition-colors ${
                      idx === selectedIdx
                        ? 'bg-emerald text-white border-emerald'
                        : 'bg-canvas text-ink border-stone-line hover:border-gold'
                    }`}
                  >
                    <span>{v.label}</span>
                    {v.price !== null && (
                      <span className="opacity-80 ms-2 text-xs">({formatPrice(v.price, lang)})</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="inline-flex items-center border border-stone-line h-12">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-4 h-full hover:bg-alabaster"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-5 text-sm font-semibold">{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} className="px-4 h-full hover:bg-alabaster">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {activeVariant?.price !== null && activeVariant?.price !== undefined && (
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-w-[200px] h-12 bg-emerald text-white hover:bg-emerald-deep text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                <span>{added ? tr.added : tr.addToCart}</span>
              </button>
            )}
          </div>

          <a
            href={buildQuickWhatsAppProductLink(
              product,
              activeVariant?.label || '',
              activeVariant?.price ?? null,
              settings.whatsapp_number
            )}
            target="_blank"
            rel="noreferrer"
            className="w-full h-12 border border-gold text-ink hover:bg-gold-soft/50 text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-emerald" />
            <span>{tr.orderWhatsApp}</span>
          </a>

          <div className="bg-alabaster border border-stone-line p-5 text-xs text-muted space-y-1.5">
            <p>
              • {lang === 'ar' ? 'الدفع عند الاستلام أو عبر إنستاباي على رقم:' : 'Cash on Delivery or InstaPay to:'}{' '}
              <strong className="text-ink" dir="ltr">{settings.instapay_number}</strong>
            </p>
            <p>
              • {lang === 'ar' ? 'تأكيد الطلبات والاستفسارات عبر واتساب:' : 'Order confirmation via WhatsApp:'}{' '}
              <strong className="text-ink" dir="ltr">{settings.whatsapp_number}</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
