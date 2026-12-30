import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppOrderLink, formatPrice } from '../lib/format';
import type { Order } from '../types';

export function OrderSuccessPage() {
  const { lang } = useLanguage();
  const { settings } = useSettings();
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order;

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-28 text-center space-y-4">
        <h1 className="font-display text-3xl">{lang === 'ar' ? 'شكراً لتسوقك من حمامة' : 'Thank you for shopping with Hamama'}</h1>
        <Link to="/shop" className="inline-block bg-emerald text-white px-7 py-3 text-sm">
          {lang === 'ar' ? 'العودة للمتجر' : 'Back to Shop'}
        </Link>
      </div>
    );
  }

  const waUrl = buildWhatsAppOrderLink(order, settings.whatsapp_number || '01273598590');

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <div className="bg-alabaster border border-gold/60 p-8 sm:p-12 text-center space-y-6 hamama-frame">
        <CheckCircle2 className="w-14 h-14 text-emerald mx-auto" />
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-bold text-ink">
            {lang === 'ar' ? 'تم استلام طلبك بنجاح' : 'Order Received'}
          </h1>
          <p className="text-sm text-muted">
            {lang === 'ar' ? 'رقم الطلب الخاص بك:' : 'Your order number:'}{' '}
            <strong className="text-emerald text-base" dir="ltr">{order.order_number}</strong>
          </p>
        </div>

        <div className="bg-canvas border border-stone-line p-5 text-start text-sm space-y-2">
          {order.items.map((it, idx) => (
            <div key={idx} className="flex justify-between gap-2">
              <span>
                {it.product_name} ({it.variant_label}) × {it.quantity}
              </span>
              <span className="font-medium">{formatPrice(it.line_total, lang)}</span>
            </div>
          ))}
          <div className="border-t border-stone-line pt-2 mt-2 flex justify-between font-bold text-emerald">
            <span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
            <span>{formatPrice(order.total, lang)}</span>
          </div>
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full inline-flex items-center justify-center gap-2.5 bg-emerald text-white hover:bg-emerald-deep py-4 px-6 text-sm font-semibold transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          <span>
            {lang === 'ar'
              ? `إرسال وتأكيد الطلب عبر واتساب (${settings.whatsapp_number})`
              : `Send & Confirm on WhatsApp (${settings.whatsapp_number})`}
          </span>
        </a>

        <div className="flex items-center justify-center gap-6 pt-2 text-xs text-muted">
          <Link to="/track" className="hover:text-emerald underline">
            {lang === 'ar' ? 'تتبع الطلب' : 'Track Order'}
          </Link>
          <Link to="/shop" className="hover:text-emerald underline">
            {lang === 'ar' ? 'مواصلة التسوق' : 'Continue Shopping'}
          </Link>
        </div>
      </div>
    </div>
  );
}
