import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem, subtotal } = useCart();
  const { lang, dir } = useLanguage();
  const { settings } = useSettings();
  const tr = t(lang);

  if (!isOpen) return null;

  const baseDelivery = Number.parseFloat(settings.delivery_fee || '0') || 0;
  const threshold = Number.parseFloat(settings.free_shipping_threshold || '0') || 0;
  const deliveryFee = items.length === 0 ? 0 : threshold > 0 && subtotal >= threshold ? 0 : baseDelivery;
  const total = subtotal + deliveryFee;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-obsidian/45 backdrop-blur-xs" onClick={closeCart} />

      <aside
        className={`relative z-10 w-full max-w-md bg-canvas h-full shadow-2xl flex flex-col ${
          dir === 'rtl' ? 'mr-auto' : 'ml-auto'
        }`}
      >
        <div className="px-6 py-5 border-b border-stone-line flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-emerald" />
            <h2 className="font-display text-2xl text-ink">{tr.cartTitle}</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-2 text-muted hover:text-ink transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-4">
              <div className="w-16 h-16 rounded-full bg-alabaster border border-stone-line flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-gold" />
              </div>
              <p className="font-display text-2xl text-ink">{tr.cartEmpty}</p>
              <p className="text-sm text-muted max-w-xs">{tr.cartEmptySub}</p>
              <Link
                to="/shop"
                onClick={closeCart}
                className="mt-2 bg-emerald text-white px-6 py-2.5 text-sm hover:bg-emerald-deep transition-colors"
              >
                {tr.heroCta}
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="flex gap-4 pb-5 border-b border-stone-line/70">
                <div className="w-20 h-20 bg-alabaster border border-stone-line shrink-0 flex items-center justify-center overflow-hidden">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name_ar} className="w-full h-full object-cover" />
                  ) : (
                    <img src="/logo.png" alt="حمامة" className="w-11 h-11 object-contain opacity-80" />
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-ink text-sm leading-snug">
                        {lang === 'ar' ? item.name_ar : item.name_en || item.name_ar}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{item.variant_label}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="text-muted hover:text-danger transition-colors p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-stone-line">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.quantity - 1)}
                        className="p-1.5 hover:bg-alabaster text-ink"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.quantity + 1)}
                        className="p-1.5 hover:bg-alabaster text-ink"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-emerald">
                      {formatPrice(item.unit_price * item.quantity, lang)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-line bg-alabaster px-6 py-5 space-y-3">
            <div className="flex justify-between text-sm text-muted">
              <span>{tr.subtotal}</span>
              <span>{formatPrice(subtotal, lang)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted">
              <span>{tr.delivery}</span>
              <span>{deliveryFee === 0 ? tr.free : formatPrice(deliveryFee, lang)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-ink pt-2 border-t border-stone-line">
              <span>{tr.total}</span>
              <span className="text-emerald">{formatPrice(total, lang)}</span>
            </div>

            <Link
              to="/checkout"
              onClick={closeCart}
              className="block w-full text-center bg-emerald text-white py-3.5 text-sm font-medium hover:bg-emerald-deep transition-colors mt-2"
            >
              {tr.checkoutBtn}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
