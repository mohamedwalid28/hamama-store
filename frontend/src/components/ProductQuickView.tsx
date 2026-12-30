import { useEffect, useState } from 'react';
import { X, ShoppingBag, MessageCircle, Minus, Plus, Check, ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { buildQuickWhatsAppProductLink, formatPrice } from '../lib/format';
import { t } from '../lib/i18n';

interface ProductQuickViewProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductQuickView({ product, onClose }: ProductQuickViewProps) {
  const { lang, dir } = useLanguage();
  const { addItem } = useCart();
  const { settings } = useSettings();
  const tr = t(lang);
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    const def = Math.max(0, product.variants.findIndex((v) => v.is_default));
    setSelectedIdx(def);
    setQty(1);
    setAdded(false);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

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
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="fixed inset-0 bg-obsidian/45 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="relative z-10 w-full max-w-4xl bg-canvas rounded-[2rem] shadow-2xl overflow-hidden animate-modal-pop grid grid-cols-1 md:grid-cols-2 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 end-4 z-20 w-10 h-10 rounded-full glass-surface shadow-sm flex items-center justify-center text-ink hover:text-emerald hover:scale-105 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image */}
        <div className="bg-alabaster p-6 sm:p-8 flex items-center justify-center aspect-square">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={title}
              className="w-full h-full object-cover rounded-2xl shadow-md"
            />
          ) : (
            <div className="w-full h-full rounded-2xl bg-canvas flex flex-col items-center justify-center gap-3 hamama-frame">
              <img src="/logo.png" alt="حمامة" className="w-24 h-24 object-contain opacity-85" />
              <span className="text-xs text-muted">{categoryName}</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="p-7 sm:p-10 flex flex-col justify-center gap-5">
          <div className="space-y-1.5">
            {categoryName && (
              <p className="text-xs font-semibold text-gold tracking-wider uppercase">{categoryName}</p>
            )}
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink leading-tight">{title}</h2>
            <p className="text-2xl font-bold text-emerald pt-1">
              {formatPrice(activeVariant?.price ?? null, lang)}
            </p>
          </div>

          {description && <p className="text-sm text-muted leading-relaxed">{description}</p>}

          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-ink/80">
                {lang === 'ar' ? 'اختر الوزن' : 'Choose Weight'}
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id || idx}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 ${
                      idx === selectedIdx
                        ? 'bg-emerald text-white shadow-sm'
                        : 'bg-alabaster text-ink/80 hover:bg-gold-soft/70'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-full bg-alabaster px-1.5 h-12">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full hover:bg-canvas flex items-center justify-center transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="w-8 h-8 rounded-full hover:bg-canvas flex items-center justify-center transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {activeVariant?.price !== null && activeVariant?.price !== undefined && (
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 h-12 rounded-full bg-emerald text-white hover:bg-emerald-deep text-sm font-medium inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald/15 transition-all active:scale-[0.98]"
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
            className="h-11 rounded-full border border-gold/50 text-emerald hover:bg-gold-soft/45 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{tr.orderWhatsApp}</span>
          </a>

          <Link
            to={`/product/${encodeURIComponent(product.slug)}`}
            onClick={onClose}
            className="inline-flex items-center justify-center gap-1.5 text-xs text-muted hover:text-emerald transition-colors pt-1"
          >
            <span>{lang === 'ar' ? 'عرض تفاصيل المنتج الكاملة' : 'View full product details'}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
