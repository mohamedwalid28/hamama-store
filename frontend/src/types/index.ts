export type Lang = 'ar' | 'en';

export interface ProductVariant {
  id: number;
  product_id?: number;
  label: string;
  price: number | null;
  compare_at_price?: number | null;
  stock_qty: number;
  is_default: boolean;
  sort_order?: number;
}

export interface Product {
  id: number;
  category_id: number | null;
  category_name_ar?: string;
  category_name_en?: string;
  category_slug?: string;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string;
  description_en: string;
  image_url: string;
  gallery?: string[];
  is_featured: boolean;
  is_available: boolean;
  sort_order: number;
  variants: ProductVariant[];
}

export interface Category {
  id: number;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string;
  image_url: string;
  sort_order: number;
  is_active?: boolean;
  product_count: number;
}

export interface CartItem {
  key: string; // `${product_id}-${variant_id}`
  product_id: number;
  variant_id: number | null;
  name_ar: string;
  name_en: string;
  slug: string;
  image_url: string;
  variant_label: string;
  unit_price: number;
  quantity: number;
}

export interface OrderItem {
  id?: number;
  product_id?: number;
  variant_id?: number | null;
  product_name: string;
  variant_label: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export type OrderStatus = 'new' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  address: string;
  notes?: string;
  payment_method: 'whatsapp_cod' | 'instapay';
  payment_reference?: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: OrderStatus;
  created_at?: string;
  items: OrderItem[];
}

export interface StoreSettings {
  store_name_ar: string;
  store_name_en: string;
  tagline_ar: string;
  tagline_en: string;
  whatsapp_number: string;
  phone_number: string;
  instapay_number: string;
  instapay_name: string;
  delivery_fee: string;
  free_shipping_threshold: string;
  announcement_ar: string;
  announcement_en: string;
  hero_title_ar: string;
  hero_subtitle_ar: string;
  hero_title_en: string;
  hero_subtitle_en: string;
  about_text_ar: string;
  about_text_en: string;
  address_ar: string;
  address_en: string;
  [key: string]: string;
}

export interface AdminStats {
  totalProducts: number;
  totalOrders: number;
  newOrders: number;
  totalRevenue: number;
  lowStockCount: number;
}
