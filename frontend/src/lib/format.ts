import type { Lang, Order, Product } from '../types';

export function formatPrice(amount: number | null | undefined, lang: Lang = 'ar'): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return lang === 'ar' ? 'تواصل للسعر' : 'Contact for price';
  }
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', {
    maximumFractionDigits: 2,
  }).format(amount);
  return lang === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
}

export function toEgyptWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('20')) return digits;
  if (digits.startsWith('0')) return `20${digits.slice(1)}`;
  return `20${digits}`;
}

export function buildWhatsAppOrderLink(order: Order, whatsappNumber = '01273598590'): string {
  const lines = [
    `السلام عليكم، طلب جديد من متجر حمامة 🌿`,
    `رقم الطلب: ${order.order_number}`,
    ``,
    `الاسم: ${order.customer_name}`,
    `الهاتف: ${order.customer_phone}`,
    `المدينة: ${order.city}`,
    `العنوان: ${order.address}`,
    order.notes ? `ملاحظات: ${order.notes}` : '',
    ``,
    `طريقة الدفع: ${order.payment_method === 'instapay' ? 'إنستاباي (InstaPay)' : 'الدفع عند الاستلام'}`,
    order.payment_reference ? `مرجع التحويل: ${order.payment_reference}` : '',
    ``,
    `المنتجات:`,
    ...order.items.map(
      (it) => `• ${it.product_name} (${it.variant_label}) × ${it.quantity} = ${it.line_total} ج.م`
    ),
    ``,
    `المجموع الفرعي: ${order.subtotal} ج.م`,
    `التوصيل: ${order.delivery_fee === 0 ? 'مجاني' : `${order.delivery_fee} ج.م`}`,
    `الإجمالي النهائي: ${order.total} ج.م`,
  ].filter((l) => l !== '');

  return `https://wa.me/${toEgyptWhatsApp(whatsappNumber)}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildQuickWhatsAppProductLink(
  product: Product,
  variantLabel: string,
  price: number | null,
  whatsappNumber = '01273598590'
): string {
  const priceText = price !== null ? `${price} ج.م` : 'أرجو إفادتي بالسعر';
  const text = `السلام عليكم، أرغب في طلب المنتج من متجر حمامة:\n• ${product.name_ar} (${variantLabel})\nالسعر: ${priceText}`;
  return `https://wa.me/${toEgyptWhatsApp(whatsappNumber)}?text=${encodeURIComponent(text)}`;
}

export function getStatusLabel(status: string, lang: Lang): string {
  const map: Record<string, { ar: string; en: string }> = {
    new: { ar: 'طلب جديد', en: 'New' },
    confirmed: { ar: 'تم التأكيد', en: 'Confirmed' },
    preparing: { ar: 'جاري التجهيز', en: 'Preparing' },
    shipped: { ar: 'في الطريق', en: 'Shipped' },
    delivered: { ar: 'تم التوصيل', en: 'Delivered' },
    cancelled: { ar: 'ملغي', en: 'Cancelled' },
  };
  return map[status]?.[lang] || status;
}
