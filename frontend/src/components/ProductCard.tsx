import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Eye } from 'lucide-react';
import type { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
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
    <article className="group luxury-card rounded-[1.75rem] overflow-hidden flex flex-col">
      {/* Studio Image Container */}
      <div className="relative aspect-square bg-alabaster overflow-hidden">
        <Link to={`/product/${encodeURIComponent(product.slug)}`} className="block w-full h-full">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 hamama-frame bg-gradient-to-b from-alabaster to-parchment/60">
              <img src="/logo.png" alt="حمامة" className="w-16 h-16 object-contain opacity-85" />
              <span className="text-[11px] text-muted tracking-widest uppercase">
                {categoryName || tr.brand}
              </span>
            </div>
          )}
        </Link>

        {/* Soft signature badge */}
        {product.is_featured && (
          <span className="absolute top-4 start-4 z-10 glass-surface text-emerald text-[10px] font-semibold tracking-wider px-3 py-1 rounded-full shadow-sm">
            {lang === 'ar' ? '✦ مختار' : '✦ Signature'}
          </span>
        )}

        {/* Quick View pill on hover */}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute bottom-4 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-10 glass-surface text-ink hover:text-emerald px-4 py-2 rounded-full text-xs font-medium shadow-md opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'نظرة سريعة' : 'Quick View'}</span>
          </button>
        )}
      </div>

      {/* Details */}
      <div className="p-5 sm:p-6 flex flex-col flex-1 gap-3.5">
        <div className="space-y-1">
          {categoryName && (
            <p className="text-[11px] text-gold font-medium tracking-wide">{categoryName}</p>
          )}
          <Link to={`/product/${encodeURIComponent(product.slug)}`}>
            <h3 className="font-display text-xl text-ink group-hover:text-emerald transition-colors duration-300 line-clamp-1">
              {title}
            </h3>
          </Link>
        </div>

        {/* Soft pill weight selectors */}
        {product.variants.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((v, idx) => (
              <button
                key={v.id || idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`text-[11px] px-3 py-1 rounded-full transition-all duration-300 ${
                  idx === selectedIdx
                    ? 'bg-emerald text-white shadow-sm'
                    : 'bg-alabaster text-muted hover:bg-gold-soft/70 hover:text-ink'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        {/* Price + Pill CTA */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-emerald tracking-tight">
            {formatPrice(activeVariant?.price ?? null, lang)}
          </span>

          {activeVariant?.price !== null && activeVariant?.price !== undefined ? (
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-4 py-2.5 rounded-full transition-all duration-300 active:scale-95 ${
                justAdded
                  ? 'bg-gold text-obsidian shadow-sm'
                  : 'bg-emerald/95 text-white hover:bg-emerald-deep shadow-sm hover:shadow-md'
              }`}
            >
              {justAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
              <span>{justAdded ? tr.added : tr.addToCart}</span>
            </button>
          ) : (
            <Link
              to={`/product/${encodeURIComponent(product.slug)}`}
              className="text-xs px-4 py-2 rounded-full bg-gold-soft text-emerald hover:bg-gold/30 transition-colors"
            >
              {lang === 'ar' ? 'استفسر' : 'Inquire'}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
