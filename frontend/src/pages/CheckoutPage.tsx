import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Check, CreditCard, MessageCircle, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { apiRequest } from '../lib/api';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import type { Order } from '../types';

export function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { lang } = useLanguage();
  const { settings } = useSettings();
  const tr = t(lang);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('القاهرة');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'whatsapp_cod' | 'instapay'>('whatsapp_cod');
  const [paymentRef, setPaymentRef] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const baseDelivery = Number.parseFloat(settings.delivery_fee || '0') || 0;
  const threshold = Number.parseFloat(settings.free_shipping_threshold || '0') || 0;
  const deliveryFee = threshold > 0 && subtotal >= threshold ? 0 : baseDelivery;
  const total = subtotal + deliveryFee;

  const copyInstaPay = async () => {
    try {
      await navigator.clipboard.writeText(settings.instapay_number || '01273598590');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-28 text-center space-y-5">
        <h1 className="font-display text-4xl text-ink">{tr.cartEmpty}</h1>
        <p className="text-muted text-sm">{tr.cartEmptySub}</p>
        <Link to="/shop" className="inline-block bg-emerald text-white px-8 py-3 text-sm">
          {tr.heroCta}
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          city,
          address,
          notes,
          payment_method: paymentMethod,
          payment_reference: paymentRef,
          items: items.map((i) => ({
            product_id: i.product_id,
            variant_id: i.variant_id,
            product_name: i.name_ar,
            variant_label: i.variant_label,
            quantity: i.quantity,
          })),
        }),
      });
      clearCart();
      navigate('/order-success', { state: { order: res.order } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-14 space-y-10">
      <div className="border-b border-stone-line pb-6">
        <p className="text-xs text-gold uppercase tracking-widest font-semibold">{tr.brand}</p>
        <h1 className="font-display text-4xl font-bold text-ink">{tr.checkoutBtn}</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Customer & Payment Form */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-5">
            <h2 className="font-display text-2xl text-ink">
              {lang === 'ar' ? 'بيانات التوصيل' : 'Delivery Details'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink">
                  {lang === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-stone-line px-4 py-3 text-sm focus:outline-none focus:border-emerald"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink">
                  {lang === 'ar' ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
                </label>
                <input
                  required
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full border border-stone-line px-4 py-3 text-sm focus:outline-none focus:border-emerald"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink">
                {lang === 'ar' ? 'المحافظة / المدينة *' : 'City / Governorate *'}
              </label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-stone-line px-4 py-3 text-sm focus:outline-none focus:border-emerald"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink">
                {lang === 'ar' ? 'العنوان بالتفصيل *' : 'Full Address *'}
              </label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-stone-line px-4 py-3 text-sm focus:outline-none focus:border-emerald"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink">
                {lang === 'ar' ? 'ملاحظات إضافية (اختياري)' : 'Notes (optional)'}
              </label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border border-stone-line px-4 py-3 text-sm focus:outline-none focus:border-emerald"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl text-ink">
              {lang === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
            </h2>

            <div className="grid grid-cols-1 gap-3">
              <label
                className={`border p-4 cursor-pointer flex items-start gap-3 transition-colors ${
                  paymentMethod === 'whatsapp_cod' ? 'border-emerald bg-alabaster' : 'border-stone-line'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'whatsapp_cod'}
                  onChange={() => setPaymentMethod('whatsapp_cod')}
                  className="mt-1 accent-emerald"
                />
                <div className="space-y-1">
                  <p className="font-medium text-sm text-ink flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-emerald" />
                    {tr.paymentCod}
                  </p>
                  <p className="text-xs text-muted">
                    {lang === 'ar'
                      ? 'بعد تأكيد الطلب، سيتم فتح رسالة واتساب جاهزة على رقم 01273598590.'
                      : 'Confirm your order directly via WhatsApp on 01273598590.'}
                  </p>
                </div>
              </label>

              <label
                className={`border p-4 cursor-pointer flex items-start gap-3 transition-colors ${
                  paymentMethod === 'instapay' ? 'border-emerald bg-alabaster' : 'border-stone-line'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'instapay'}
                  onChange={() => setPaymentMethod('instapay')}
                  className="mt-1 accent-emerald"
                />
                <div className="space-y-3 flex-1">
                  <p className="font-medium text-sm text-ink flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-gold" />
                    {tr.paymentInstaPay}
                  </p>

                  {paymentMethod === 'instapay' && (
                    <div className="bg-canvas border border-gold/60 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs text-muted">{lang === 'ar' ? 'رقم إنستاباي' : 'InstaPay Number'}</p>
                          <p className="text-lg font-bold text-emerald" dir="ltr">
                            {settings.instapay_number}
                          </p>
                          {settings.instapay_name && (
                            <p className="text-[11px] text-muted">{settings.instapay_name}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={copyInstaPay}
                          className="inline-flex items-center gap-1.5 border border-stone-line px-3 py-1.5 text-xs hover:border-gold"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copied ? tr.copied : tr.copy}</span>
                        </button>
                      </div>

                      <input
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        placeholder={
                          lang === 'ar'
                            ? 'رقم المرجع أو آخر 4 أرقام للتحويل (اختياري)'
                            : 'Transfer reference / last 4 digits (optional)'
                        }
                        className="w-full border border-stone-line px-3 py-2 text-xs focus:outline-none focus:border-emerald"
                      />
                    </div>
                  )}
                </div>
              </label>
            </div>
          </div>

          {error && <div className="bg-danger/10 border border-danger/30 text-danger text-sm p-3">{error}</div>}
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="bg-alabaster border border-stone-line p-6 sm:p-8 space-y-6 sticky top-28 hamama-frame">
            <h2 className="font-display text-2xl text-ink border-b border-stone-line pb-4">
              {lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto">
              {items.map((it) => (
                <div key={it.key} className="flex justify-between gap-3 text-sm">
                  <div>
                    <p className="text-ink font-medium">{lang === 'ar' ? it.name_ar : it.name_en || it.name_ar}</p>
                    <p className="text-xs text-muted">
                      {it.variant_label} × {it.quantity}
                    </p>
                  </div>
                  <span className="text-ink font-medium whitespace-nowrap">
                    {formatPrice(it.unit_price * it.quantity, lang)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-line pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>{tr.subtotal}</span>
                <span>{formatPrice(subtotal, lang)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>{tr.delivery}</span>
                <span>{deliveryFee === 0 ? tr.free : formatPrice(deliveryFee, lang)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-ink pt-2 border-t border-stone-line">
                <span>{tr.total}</span>
                <span className="text-emerald">{formatPrice(total, lang)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald text-white hover:bg-emerald-deep py-4 text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submitting ? (lang === 'ar' ? 'جاري تسجيل الطلب...' : 'Placing order...') : tr.placeOrder}
            </button>

            <p className="text-[11px] text-muted flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-gold" />
              <span>{lang === 'ar' ? 'طلبك محفوظ ويمكنك متابعته في أي وقت' : 'Your order is saved and trackable anytime'}</span>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
