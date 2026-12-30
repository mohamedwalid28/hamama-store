import { useState, type FormEvent } from 'react';
import { Search, Package } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice, getStatusLabel } from '../lib/format';
import type { Order } from '../types';

const STATUS_STEPS = ['new', 'confirmed', 'preparing', 'shipped', 'delivered'];

export function TrackOrderPage() {
  const { lang } = useLanguage();
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    try {
      const qs = new URLSearchParams({ order_number: orderNumber.trim(), phone: phone.trim() });
      const res = await apiRequest<{ order: Order }>(`/api/orders/track?${qs.toString()}`);
      setOrder(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  const activeStep = order ? STATUS_STEPS.indexOf(order.status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 space-y-10">
      <div className="text-center space-y-2">
        <Package className="w-9 h-9 text-gold mx-auto" />
        <h1 className="font-display text-4xl font-bold text-ink">
          {lang === 'ar' ? 'تتبع طلبك' : 'Track Your Order'}
        </h1>
        <p className="text-sm text-muted">
          {lang === 'ar' ? 'أدخل رقم الطلب ورقم الهاتف لمعرفة حالة الشحنة.' : 'Enter your order number and phone number to check live status.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-alabaster border border-stone-line p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <input
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="HM-12345"
          dir="ltr"
          className="border border-stone-line bg-canvas px-4 py-3 text-sm focus:outline-none focus:border-emerald"
        />
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={lang === 'ar' ? 'رقم الهاتف' : 'Phone number'}
          dir="ltr"
          className="border border-stone-line bg-canvas px-4 py-3 text-sm focus:outline-none focus:border-emerald"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-emerald text-white hover:bg-emerald-deep px-6 py-3 text-sm font-medium inline-flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4" />
          <span>{lang === 'ar' ? 'بحث' : 'Track'}</span>
        </button>
      </form>

      {error && <p className="text-center text-sm text-danger">{error}</p>}

      {order && (
        <div className="border border-stone-line bg-canvas p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-line pb-4">
            <div>
              <p className="text-xs text-muted">{lang === 'ar' ? 'رقم الطلب' : 'Order'}</p>
              <p className="font-bold text-lg text-emerald" dir="ltr">{order.order_number}</p>
            </div>
            <span className="bg-emerald text-gold-soft px-3 py-1 text-xs">
              {getStatusLabel(order.status, lang)}
            </span>
          </div>

          {order.status !== 'cancelled' && (
            <div className="grid grid-cols-5 gap-2 text-center">
              {STATUS_STEPS.map((st, idx) => (
                <div key={st} className="space-y-2">
                  <div className={`h-1.5 ${idx <= activeStep ? 'bg-emerald' : 'bg-stone-line'}`} />
                  <p className={`text-[10px] sm:text-xs ${idx <= activeStep ? 'text-emerald font-semibold' : 'text-muted'}`}>
                    {getStatusLabel(st, lang)}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 text-sm border-t border-stone-line pt-4">
            {order.items.map((it, i) => (
              <div key={i} className="flex justify-between">
                <span>
                  {it.product_name} ({it.variant_label}) × {it.quantity}
                </span>
                <span>{formatPrice(it.line_total, lang)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-emerald pt-2 border-t border-stone-line">
              <span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
              <span>{formatPrice(order.total, lang)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
