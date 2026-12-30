import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingCart, TrendingUp, AlertTriangle, Plus, Upload } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice, getStatusLabel } from '../lib/format';
import type { AdminStats, Order } from '../types';

export function AdminDashboardPage() {
  const { lang } = useLanguage();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    apiRequest<{ stats: AdminStats; recentOrders: Order[] }>('/api/admin/stats')
      .then((res) => {
        setStats(res.stats);
        setRecentOrders(res.recentOrders);
      })
      .catch(() => {});
  }, []);

  const cards = [
    {
      label: lang === 'ar' ? 'إجمالي المبيعات' : 'Total Revenue',
      value: formatPrice(stats?.totalRevenue ?? 0, lang),
      icon: TrendingUp,
      accent: 'text-emerald',
    },
    {
      label: lang === 'ar' ? 'طلبات جديدة' : 'New Orders',
      value: String(stats?.newOrders ?? 0),
      icon: ShoppingCart,
      accent: 'text-gold',
    },
    {
      label: lang === 'ar' ? 'عدد المنتجات' : 'Total Products',
      value: String(stats?.totalProducts ?? 0),
      icon: Package,
      accent: 'text-ink',
    },
    {
      label: lang === 'ar' ? 'مخزون منخفض' : 'Low Stock Alerts',
      value: String(stats?.lowStockCount ?? 0),
      icon: AlertTriangle,
      accent: 'text-danger',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-ink">
          {lang === 'ar' ? 'لوحة المتابعة' : 'Overview'}
        </h1>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/import"
            className="inline-flex items-center gap-2 border border-stone-line bg-canvas px-4 py-2.5 text-xs font-medium hover:border-gold"
          >
            <Upload className="w-4 h-4" />
            <span>{lang === 'ar' ? 'استيراد CSV' : 'Import CSV'}</span>
          </Link>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-2 bg-emerald text-white px-4 py-2.5 text-xs font-medium hover:bg-emerald-deep"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ar' ? 'إدارة المنتجات' : 'Manage Products'}</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c, i) => (
          <div key={i} className="bg-canvas border border-stone-line p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">{c.label}</span>
              <c.icon className={`w-5 h-5 ${c.accent}`} />
            </div>
            <p className="font-display text-3xl font-bold text-ink">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-canvas border border-stone-line">
        <div className="px-6 py-4 border-b border-stone-line flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-ink">
            {lang === 'ar' ? 'أحدث الطلبات' : 'Recent Orders'}
          </h2>
          <Link to="/admin/orders" className="text-xs text-emerald hover:underline">
            {lang === 'ar' ? 'عرض الكل' : 'View all'}
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-alabaster text-xs text-muted">
              <tr>
                <th className="py-3 px-4 text-start">{lang === 'ar' ? 'رقم الطلب' : 'Order'}</th>
                <th className="py-3 px-4 text-start">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="py-3 px-4 text-start">{lang === 'ar' ? 'الدفع' : 'Payment'}</th>
                <th className="py-3 px-4 text-start">{lang === 'ar' ? 'الإجمالي' : 'Total'}</th>
                <th className="py-3 px-4 text-start">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-line/60">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted text-xs">
                    {lang === 'ar' ? 'لا توجد طلبات حتى الآن.' : 'No orders yet.'}
                  </td>
                </tr>
              ) : (
                recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-alabaster/50">
                    <td className="py-3 px-4 font-semibold text-emerald" dir="ltr">{o.order_number}</td>
                    <td className="py-3 px-4">{o.customer_name}</td>
                    <td className="py-3 px-4 text-xs text-muted">
                      {o.payment_method === 'instapay' ? 'InstaPay' : 'WhatsApp / COD'}
                    </td>
                    <td className="py-3 px-4 font-medium">{formatPrice(o.total, lang)}</td>
                    <td className="py-3 px-4">
                      <span className="inline-block bg-alabaster border border-stone-line px-2.5 py-0.5 text-[11px]">
                        {getStatusLabel(o.status, lang)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
