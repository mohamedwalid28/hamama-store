import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { t } from '../lib/i18n';

export function AboutPage() {
  const { lang } = useLanguage();
  const { settings } = useSettings();
  const tr = t(lang);

  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-10 py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <p className="text-xs text-gold uppercase tracking-widest font-semibold">{tr.storyTag}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
            {lang === 'ar' ? 'قصة حمامة' : 'The Hamama Story'}
          </h1>
          <p className="text-muted leading-relaxed text-base">
            {lang === 'ar' ? settings.about_text_ar : settings.about_text_en}
          </p>
          <p className="text-muted leading-relaxed text-sm">
            {lang === 'ar'
              ? 'نحرص في كل عبوة على تقديم أعلى معايير النظافة والنقاء والانتقاء الدقيق، لتصل إليك خيرات الطبيعة بعبقها الأصلي وجودتها الفاخرة.'
              : 'Every jar reflects our dedication to purity, aroma, and careful craftsmanship—bringing heritage botanicals to your kitchen.'}
          </p>
          <Link to="/shop" className="inline-block bg-emerald text-white hover:bg-emerald-deep px-8 py-3.5 text-sm font-medium transition-colors">
            {tr.heroCta}
          </Link>
        </div>

        <div className="bg-alabaster border border-stone-line p-5 hamama-frame">
          <img src="/identity.jpg" alt="حمامة" className="w-full aspect-square object-cover" />
        </div>
      </div>
    </div>
  );
}
