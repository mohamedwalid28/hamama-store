import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, Truck } from 'lucide-react';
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
  const remaining = Math.max(0, threshold - subtotal);
  const progress = threshold > 0 ? Math.min(100, (subtotal / threshold) * 100) : 100;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-obsidian/40 backdrop-blur-sm transition-opacity" onClick={closeCart} />

      <aside
        className={`relative z-10 w-full max-w-md bg-canvas h-full shadow-2xl flex flex-col ${
          dir === 'rtl'
            ? 'mr-auto rounded-e-none rounded-s-[2rem] animate-drawer-rtl'
            : 'ml-auto rounded-s-[2rem] animate-drawer-ltr'
        }`}
      >
        <div className="px-7 py-6 border-b border-stone-line/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald/10 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-emerald" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ink">{tr.cartTitle}</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="w-9 h-9 rounded-full hover:bg-alabaster flex items-center justify-center text-muted hover:text-ink transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        {items.length > 0 && threshold > 0 && (
          <div className="px-7 py-3.5 bg-alabaster/80 border-b border-stone-line/50 space-y-2">
            <p className="text-xs text-ink/80 flex items-center gap-2">
              <Truck className="w-3.5 h-3.5 text-emerald shrink-0" />
              {remaining > 0 ? (
                <span>
                  {lang === 'ar'
                    ? `أضف ${formatPrice(remaining, lang)} للحصول على شحن مجاني`
                    : `Add ${formatPrice(remaining, lang)} for free delivery`}
                </span>
              ) : (
                <span className="text-emerald font-semibold">
                  {lang === 'ar' ? '✦ مبارك! حصلت على شحن مجاني' : '✦ You unlocked free delivery!'}
                </span>
              )}
            </p>
            <div className="h-1.5 w-full rounded-full bg-stone-line/70 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald to-gold transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-4">
              <div className="w-20 h-20 rounded-full bg-alabaster flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-gold" />
              </div>
              <p className="font-display text-2xl font-bold text-ink">{tr.cartEmpty}</p>
              <p className="text-sm text-muted max-w-xs leading-relaxed">{tr.cartEmptySub}</p>
              <Link
                to="/shop"
                onClick={closeCart}
                className="mt-2 bg-emerald text-white px-7 py-3 rounded-full text-sm font-medium hover:bg-emerald-deep transition-all shadow-md shadow-emerald/15"
              >
                {tr.heroCta}
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="flex gap-4 pb-5 border-b border-stone-line/50">
                <div className="w-22 h-22 rounded-2xl bg-alabaster shrink-0 flex items-center justify-center overflow-hidden shadow-sm">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name_ar} className="w-full h-full object-cover" />
                  ) : (
                    <img src="/logo.png" alt="حمامة" className="w-11 h-11 object-contain opacity-80" />
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-ink text-sm leading-snug">
                        {lang === 'ar' ? item.name_ar : item.name_en || item.name_ar}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{item.variant_label}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="text-muted hover:text-danger transition-colors p-1 rounded-full hover:bg-danger/5"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full bg-alabaster px-1">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.quantity - 1)}
                        className="w-7 h-7 rounded-full hover:bg-canvas flex items-center justify-center text-ink transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.quantity + 1)}
                        className="w-7 h-7 rounded-full hover:bg-canvas flex items-center justify-center text-ink transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-emerald">
                      {formatPrice(item.unit_price * item.quantity, lang)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-line/60 bg-alabaster/70 px-7 py-6 space-y-3 rounded-es-[2rem]">
            <div className="flex justify-between text-sm text-muted">
              <span>{tr.subtotal}</span>
              <span>{formatPrice(subtotal, lang)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted">
              <span>{tr.delivery}</span>
              <span>{deliveryFee === 0 ? tr.free : formatPrice(deliveryFee, lang)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-ink pt-2.5 border-t border-stone-line/60">
              <span>{tr.total}</span>
              <span className="text-emerald">{formatPrice(total, lang)}</span>
            </div>

            <Link
              to="/checkout"
              onClick={closeCart}
              className="block w-full text-center rounded-full bg-emerald text-white py-4 text-sm font-semibold hover:bg-emerald-deep transition-all shadow-lg shadow-emerald/15 active:scale-[0.98] mt-2"
            >
              {tr.checkoutBtn}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
