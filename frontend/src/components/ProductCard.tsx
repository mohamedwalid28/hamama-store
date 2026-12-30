import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check } from 'lucide-react';
import type { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const tr = t(lang);

  const defaultIdx = Math.max(
    0,
    product.variants.findIndex((v) => v.is_default)
  );
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant = product.variants[selectedIdx] || product.variants[0];
  const title = lang === 'ar' ? product.name_ar : product.name_en || product.name_ar;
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
      quantity: 1,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group bg-canvas border border-stone-line hover:border-gold/70 transition-all duration-300 flex flex-col">
      {/* Visual container with generous white/alabaster framing */}
      <Link
        to={`/product/${encodeURIComponent(product.slug)}`}
        className="relative aspect-[4/4] bg-alabaster overflow-hidden flex items-center justify-center p-6"
      >
        {product.is_featured && (
          <span className="absolute top-3 start-3 z-10 bg-emerald text-gold-soft text-[10px] tracking-wider px-2.5 py-1">
            {lang === 'ar' ? 'مختار' : 'Signature'}
          </span>
        )}
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full border border-stone-line/80 bg-canvas flex flex-col items-center justify-center gap-3 hamama-frame transition-transform duration-500 group-hover:scale-[1.02]">
            <img src="/logo.png" alt="حمامة" className="w-16 h-16 object-contain opacity-85" />
            <span className="text-[11px] text-muted tracking-widest uppercase">
              {categoryName || tr.brand}
            </span>
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div className="space-y-1">
          {categoryName && (
            <p className="text-[11px] text-gold font-medium tracking-wide">{categoryName}</p>
          )}
          <Link to={`/product/${encodeURIComponent(product.slug)}`}>
            <h3 className="font-display text-xl text-ink group-hover:text-emerald transition-colors line-clamp-1">
              {title}
            </h3>
          </Link>
        </div>

        {/* Weight / Variant Pills */}
        {product.variants.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((v, idx) => (
              <button
                key={v.id || idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`text-[11px] px-2.5 py-1 border transition-colors ${
                  idx === selectedIdx
                    ? 'border-emerald bg-emerald text-white'
                    : 'border-stone-line text-muted hover:border-gold hover:text-ink'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        {/* Price + CTA */}
        <div className="mt-auto pt-3 border-t border-stone-line/60 flex items-center justify-between gap-2">
          <span className="text-base font-semibold text-emerald">
            {formatPrice(activeVariant?.price ?? null, lang)}
          </span>

          {activeVariant?.price !== null && activeVariant?.price !== undefined ? (
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center gap-1.5 text-xs px-3.5 py-2 transition-colors ${
                justAdded
                  ? 'bg-gold text-obsidian font-semibold'
                  : 'bg-ink text-white hover:bg-emerald'
              }`}
            >
              {justAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
              <span>{justAdded ? tr.added : tr.addToCart}</span>
            </button>
          ) : (
            <Link
              to={`/product/${encodeURIComponent(product.slug)}`}
              className="text-xs px-3 py-2 border border-gold text-emerald hover:bg-gold/10 transition-colors"
            >
              {lang === 'ar' ? 'استفسر' : 'Inquire'}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
