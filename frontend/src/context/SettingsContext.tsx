import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import type { StoreSettings } from '../types';

const DEFAULT_SETTINGS: StoreSettings = {
  store_name_ar: 'حمامة',
  store_name_en: 'Hamama',
  tagline_ar: 'عطارة فاخرة ومنتجات طبيعية منتقاة بعناية',
  tagline_en: 'Luxury Herbalist & Curated Dry Goods',
  whatsapp_number: '01273598590',
  phone_number: '01273598590',
  instapay_number: '01273598590',
  instapay_name: 'Hamama Herbalist',
  delivery_fee: '45',
  free_shipping_threshold: '600',
  announcement_ar: 'شحن مجاني للطلبات فوق 600 ج.م — اطلب عبر الموقع أو واتساب 01273598590',
  announcement_en: 'Free delivery on orders over 600 EGP — Order online or via WhatsApp 01273598590',
  hero_title_ar: 'أصالة العطارة بلمسة عصرية فاخرة',
  hero_subtitle_ar: 'أعشاب، توابل، ومواد جافة طبيعية 100% منتقاة من أجود المصادر ومعبأة بعناية لتحفظ عطرها وجودتها.',
  hero_title_en: 'Heritage Apothecary, Refined for Today',
  hero_subtitle_en: '100% natural herbs, rare spices, and curated dry goods packed to preserve their aroma, purity, and potency.',
  about_text_ar: 'تأسست حمامة لتجمع بين عبق العطارة الأصيلة وأرقى معايير الجودة والتغليف الحديث.',
  about_text_en: 'Hamama brings together timeless Egyptian herbalist heritage and modern luxury standards.',
  address_ar: 'مصر — خدمة التوصيل لجميع المحافظات',
  address_en: 'Egypt — Nationwide Delivery',
};

interface SettingsContextValue {
  settings: StoreSettings;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  const refreshSettings = async () => {
    try {
      const res = await apiRequest<{ settings: Record<string, string> }>('/api/settings');
      setSettings((prev) => ({ ...prev, ...res.settings }));
    } catch {
      // Keep default settings if API is momentarily unreachable
    }
  };

  useEffect(() => {
    void refreshSettings();
  }, []);

  return <SettingsContext.Provider value={{ settings, refreshSettings }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
