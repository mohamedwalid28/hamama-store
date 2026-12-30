import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X, Globe, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { t } from '../lib/i18n';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const { lang, toggleLang } = useLanguage();
  const { count, openCart } = useCart();
  const { settings } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const tr = t(lang);

  const announcement = lang === 'ar' ? settings.announcement_ar : settings.announcement_en;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm tracking-wide transition-colors duration-200 ${
      isActive ? 'text-emerald font-semibold' : 'text-ink/75 hover:text-emerald'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/95 backdrop-blur-md border-b border-stone-line">
      {announcement && (
        <div className="bg-emerald text-gold-soft text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide">
          {announcement}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
        {/* Mobile menu button */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 text-ink hover:text-emerald transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Brand */}
        <div className="flex items-center gap-3">
          <BrandLogo size="md" />
          <Link to="/" className="hidden sm:flex flex-col leading-tight">
            <span className="font-display text-2xl font-bold text-emerald tracking-wide">
              {lang === 'ar' ? settings.store_name_ar : settings.store_name_en}
            </span>
            <span className="text-[10px] text-muted tracking-widest uppercase">
              {lang === 'ar' ? 'عطارة فاخرة' : 'Fine Herbalist'}
            </span>
          </Link>
        </div>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/" end className={navLinkClass}>
            {tr.navHome}
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            {tr.navShop}
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            {tr.navAbout}
          </NavLink>
          <NavLink to="/track" className={navLinkClass}>
            {tr.navTrack}
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-emerald px-2.5 py-1.5 border border-stone-line rounded-full transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          <Link
            to="/admin"
            title={tr.navAdmin}
            className="hidden sm:inline-flex items-center justify-center p-2 text-muted hover:text-emerald transition-colors"
          >
            <ShieldCheck className="w-5 h-5" />
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex items-center gap-2 bg-emerald text-white hover:bg-emerald-deep px-3.5 sm:px-4 py-2 rounded-full text-sm transition-colors"
            aria-label={tr.cartTitle}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">{tr.cartTitle}</span>
            {count > 0 && (
              <span className="absolute -top-1.5 -end-1.5 min-w-5 h-5 px-1 rounded-full bg-gold text-obsidian text-[11px] font-bold flex items-center justify-center">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-canvas border-t border-stone-line px-6 py-5 flex flex-col gap-4">
          <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {tr.navHome}
          </NavLink>
          <NavLink to="/shop" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {tr.navShop}
          </NavLink>
          <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {tr.navAbout}
          </NavLink>
          <NavLink to="/track" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            {tr.navTrack}
          </NavLink>
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="pt-3 border-t border-stone-line text-sm text-muted hover:text-emerald flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            {tr.navAdmin}
          </Link>
        </div>
      )}
    </header>
  );
}
