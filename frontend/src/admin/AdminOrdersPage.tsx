import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice, getStatusLabel, toEgyptWhatsApp } from '../lib/format';
import type { Order, OrderStatus } from '../types';

const STATUSES: OrderStatus[] = ['new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];

export function AdminOrdersPage() {
  const { lang } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>('all');

  const load = async () => {
    const qs = filter === 'all' ? '' : `?status=${filter}`;
    const res = await apiRequest<{ orders: Order[] }>(`/api/admin/orders${qs}`);
    setOrders(res.orders);
  };

  useEffect(() => {
    void load();
  }, [filter]);

  const updateStatus = async (orderId: number, status: OrderStatus) => {
    await apiRequest(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-ink">
          {lang === 'ar' ? 'إدارة الطلبات' : 'Orders'}
        </h1>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-stone-line bg-canvas px-4 py-2 text-sm"
        >
          <option value="all">{lang === 'ar' ? 'كل الحالات' : 'All Statuses'}</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              {getStatusLabel(st, lang)}
            </option>
          ))}
        </select>
      </div>

      {orders.length === 0 ? (
        <div className="bg-canvas border border-stone-line py-16 text-center text-muted text-sm">
          {lang === 'ar' ? 'لا توجد طلبات مطابقة.' : 'No orders found.'}
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="bg-canvas border border-stone-line p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-line pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-emerald text-lg" dir="ltr">{o.order_number}</span>
                    <span className="text-xs bg-alabaster border border-stone-line px-2 py-0.5">
                      {o.payment_method === 'instapay' ? 'InstaPay' : 'WhatsApp / COD'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-ink">
                    {o.customer_name} — <span dir="ltr">{o.customer_phone}</span>
                  </p>
                  <p className="text-xs text-muted">
                    {o.city} — {o.address}
                  </p>
                  {o.payment_reference && (
                    <p className="text-xs text-gold font-medium">
                      {lang === 'ar' ? 'مرجع إنستاباي:' : 'InstaPay Ref:'} {o.payment_reference}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value as OrderStatus)}
                    className="border border-stone-line bg-alabaster px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {getStatusLabel(st, lang)}
                      </option>
                    ))}
                  </select>

                  <a
                    href={`https://wa.me/${toEgyptWhatsApp(o.customer_phone)}?text=${encodeURIComponent(
                      `مرحباً ${o.customer_name}، بخصوص طلبك رقم ${o.order_number} من متجر حمامة 🌿`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-emerald text-white px-3.5 py-2 text-xs hover:bg-emerald-deep"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'مراسلة العميل' : 'WhatsApp'}</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {o.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between bg-alabaster px-3 py-2 border border-stone-line/60">
                    <span>
                      {it.product_name} ({it.variant_label}) × {it.quantity}
                    </span>
                    <span className="font-semibold">{formatPrice(it.line_total, lang)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end text-base font-bold text-emerald pt-2 border-t border-stone-line">
                {lang === 'ar' ? 'الإجمالي:' : 'Total:'} {formatPrice(o.total, lang)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
