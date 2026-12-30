import { useEffect, useState, type FormEvent } from 'react';
import { Save, Check } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import type { StoreSettings } from '../types';

export function AdminSettingsPage() {
  const { lang } = useLanguage();
  const { refreshSettings } = useSettings();
  const [form, setForm] = useState<Partial<StoreSettings>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiRequest<{ settings: StoreSettings }>('/api/admin/settings')
      .then((res) => setForm(res.settings))
      .catch(() => {});
  }, []);

  const update = (key: string, val: string) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(form),
    });
    await refreshSettings();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const fields: Array<{ key: string; labelAr: string; labelEn: string; ltr?: boolean; multiline?: boolean }> = [
    { key: 'whatsapp_number', labelAr: 'رقم الواتساب لاستلام الطلبات', labelEn: 'WhatsApp Number', ltr: true },
    { key: 'phone_number', labelAr: 'رقم الهاتف', labelEn: 'Phone Number', ltr: true },
    { key: 'instapay_number', labelAr: 'رقم إنستاباي (InstaPay)', labelEn: 'InstaPay Number', ltr: true },
    { key: 'instapay_name', labelAr: 'اسم حساب إنستاباي', labelEn: 'InstaPay Account Name', ltr: true },
    { key: 'delivery_fee', labelAr: 'تكلفة التوصيل (ج.م)', labelEn: 'Delivery Fee (EGP)', ltr: true },
    { key: 'free_shipping_threshold', labelAr: 'الشحن المجاني فوق (ج.م)', labelEn: 'Free Shipping Over (EGP)', ltr: true },
    { key: 'announcement_ar', labelAr: 'شريط الإعلانات العلوي (عربي)', labelEn: 'Top Announcement (AR)' },
    { key: 'announcement_en', labelAr: 'شريط الإعلانات العلوي (إنجليزي)', labelEn: 'Top Announcement (EN)', ltr: true },
    { key: 'hero_title_ar', labelAr: 'عنوان الواجهة الرئيسية (عربي)', labelEn: 'Hero Title (AR)' },
    { key: 'hero_subtitle_ar', labelAr: 'وصف الواجهة الرئيسية (عربي)', labelEn: 'Hero Subtitle (AR)', multiline: true },
    { key: 'hero_title_en', labelAr: 'عنوان الواجهة الرئيسية (إنجليزي)', labelEn: 'Hero Title (EN)', ltr: true },
    { key: 'hero_subtitle_en', labelAr: 'وصف الواجهة الرئيسية (إنجليزي)', labelEn: 'Hero Subtitle (EN)', ltr: true, multiline: true },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-display text-3xl font-bold text-ink">
        {lang === 'ar' ? 'إعدادات المتجر' : 'Store Settings'}
      </h1>

      <form onSubmit={handleSave} className="bg-canvas border border-stone-line p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {fields.map((f) => (
            <div key={f.key} className={`space-y-1.5 ${f.multiline ? 'sm:col-span-2' : ''}`}>
              <label className="text-xs font-medium text-ink">{lang === 'ar' ? f.labelAr : f.labelEn}</label>
              {f.multiline ? (
                <textarea
                  rows={2}
                  dir={f.ltr ? 'ltr' : undefined}
                  value={form[f.key] || ''}
                  onChange={(e) => update(f.key, e.target.value)}
                  className="w-full border border-stone-line px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald"
                />
              ) : (
                <input
                  dir={f.ltr ? 'ltr' : undefined}
                  value={form[f.key] || ''}
                  onChange={(e) => update(f.key, e.target.value)}
                  className="w-full border border-stone-line px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald"
                />
              )}
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-stone-line flex items-center gap-4">
          <button
            type="submit"
            className="bg-emerald text-white hover:bg-emerald-deep px-7 py-3 text-sm font-medium inline-flex items-center gap-2"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{saved ? (lang === 'ar' ? 'تم الحفظ' : 'Saved') : lang === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
