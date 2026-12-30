import { MessageCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { toEgyptWhatsApp } from '../lib/format';
import { useLanguage } from '../context/LanguageContext';

export function WhatsAppFloat() {
  const { settings } = useSettings();
  const { lang } = useLanguage();
  const href = `https://wa.me/${toEgyptWhatsApp(settings.whatsapp_number || '01273598590')}?text=${encodeURIComponent(
    lang === 'ar' ? 'السلام عليكم، أود الاستفسار عن منتجات متجر حمامة 🌿' : 'Hello, I would like to inquire about Hamama products.'
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp"
      className="fixed bottom-5 start-5 z-30 w-13 h-13 rounded-full bg-emerald text-gold-soft border border-gold/50 shadow-lg hover:bg-emerald-deep hover:scale-105 transition-all flex items-center justify-center"
    >
      <MessageCircle className="w-6 h-6" />
    </a>
  );
}
