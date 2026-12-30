import { Link } from 'react-router-dom';
import { Phone, MessageCircle, CreditCard, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { toEgyptWhatsApp } from '../lib/format';
import { t } from '../lib/i18n';

export function Footer() {
  const { lang } = useLanguage();
  const { settings } = useSettings();
  const tr = t(lang);
  const waLink = `https://wa.me/${toEgyptWhatsApp(settings.whatsapp_number || '01273598590')}`;

  return (
    <footer className="bg-obsidian text-gold-soft/90 border-t border-gold/25 mt-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2 space-y-5">
          <div className="flex items-center gap-4">
            <img src="/logo.png" alt="حمامة" className="w-16 h-16 object-contain" />
            <div>
              <h3 className="font-display text-3xl text-gold-bright font-bold">
                {lang === 'ar' ? settings.store_name_ar : settings.store_name_en}
              </h3>
              <p className="text-xs text-gold-soft/65 tracking-wider">
                {lang === 'ar' ? settings.tagline_ar : settings.tagline_en}
              </p>
            </div>
          </div>
          <p className="text-sm text-gold-soft/70 leading-relaxed max-w-md">
            {lang === 'ar' ? settings.about_text_ar : settings.about_text_en}
          </p>
        </div>

        <div className="space-y-4">
          <h4 className="text-xs uppercase tracking-widest text-gold font-semibold">
            {lang === 'ar' ? 'روابط سريعة' : 'Quick Links'}
          </h4>
          <ul className="space-y-2.5 text-sm text-gold-soft/75">
            <li>
              <Link to="/" className="hover:text-gold transition-colors">
                {tr.navHome}
              </Link>
            </li>
            <li>
              <Link to="/shop" className="hover:text-gold transition-colors">
                {tr.navShop}
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-gold transition-colors">
                {tr.navAbout}
              </Link>
            </li>
            <li>
              <Link to="/track" className="hover:text-gold transition-colors">
                {tr.navTrack}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="text-xs uppercase tracking-widest text-gold font-semibold">
            {lang === 'ar' ? 'التواصل والطلبات' : 'Contact & Orders'}
          </h4>
          <ul className="space-y-3 text-sm text-gold-soft/80">
            <li>
              <a href={`tel:${settings.phone_number}`} className="inline-flex items-center gap-2.5 hover:text-gold transition-colors">
                <Phone className="w-4 h-4 text-gold" />
                <span dir="ltr">{settings.phone_number}</span>
              </a>
            </li>
            <li>
              <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 hover:text-gold transition-colors">
                <MessageCircle className="w-4 h-4 text-gold" />
                <span>{lang === 'ar' ? 'واتساب للطلبات السريعة' : 'WhatsApp Orders'}</span>
              </a>
            </li>
            <li className="inline-flex items-center gap-2.5">
              <CreditCard className="w-4 h-4 text-gold" />
              <span>
                {lang === 'ar' ? `إنستاباي: ${settings.instapay_number}` : `InstaPay: ${settings.instapay_number}`}
              </span>
            </li>
            <li className="inline-flex items-center gap-2.5 text-gold-soft/65">
              <MapPin className="w-4 h-4 text-gold shrink-0" />
              <span>{lang === 'ar' ? settings.address_ar : settings.address_en}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-6 text-center text-xs text-gold-soft/50">
        © {new Date().getFullYear()} {lang === 'ar' ? 'حمامة للعطارة والمنتجات الطبيعية' : 'Hamama Herbalist & Dry Goods'}.{' '}
        {lang === 'ar' ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
      </div>
    </footer>
  );
}
