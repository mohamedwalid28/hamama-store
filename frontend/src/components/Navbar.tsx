import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, X, Globe, ShieldCheck, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { apiRequest } from '../lib/api';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import type { Product } from '../types';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const { lang, toggleLang } = useLanguage();
  const { count, openCart } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const tr = t(lang);

  const announcement = lang === 'ar' ? settings.announcement_ar : settings.announcement_en;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || !query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest<{ products: Product[] }>(`/api/products?search=${encodeURIComponent(query.trim())}`)
        .then((res) => setResults(res.products.slice(0, 5)))
        .catch(() => setResults([]));
    }, 180);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative text-sm tracking-wide py-1 transition-colors duration-300 after:content-[''] after:absolute after:bottom-0 after:start-0 after:h-[1.5px] after:bg-gold after:transition-all after:duration-300 ${
      isActive
        ? 'text-emerald font-semibold after:w-full'
        : 'text-ink/70 hover:text-emerald after:w-0 hover:after:w-full'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-500">
      {announcement && !scrolled && (
        <div className="bg-emerald text-gold-soft/95 text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide transition-all">
          {announcement}
        </div>
      )}

      <div
        className={`transition-all duration-500 ${
          scrolled
            ? 'glass-surface shadow-[0_10px_35px_-18px_rgba(19,56,44,0.2)] border-b border-stone-line/50'
            : 'bg-canvas/90 backdrop-blur-md border-b border-stone-line/40'
        }`}
      >
        <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4 transition-all duration-500 ${scrolled ? 'h-17' : 'h-21'}`}>
          {/* Mobile Menu */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="w-10 h-10 rounded-full hover:bg-alabaster flex items-center justify-center text-ink transition-colors"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Brand */}
          <div className="flex items-center gap-3">
            <BrandLogo size={scrolled ? 'sm' : 'md'} />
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
          <nav className="hidden md:flex items-center gap-9">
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
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="w-10 h-10 rounded-full hover:bg-alabaster flex items-center justify-center text-ink/75 hover:text-emerald transition-colors"
            >
              <Search className="w-4.5 h-4.5" />
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-emerald hover:bg-alabaster px-3 py-2 rounded-full transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <Link
              to="/admin"
              title={tr.navAdmin}
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full text-muted hover:text-emerald hover:bg-alabaster transition-colors"
            >
              <ShieldCheck className="w-4.5 h-4.5" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex items-center gap-2 bg-emerald text-white hover:bg-emerald-deep px-4 sm:px-5 py-2.5 rounded-full text-sm font-medium shadow-md shadow-emerald/15 hover:shadow-lg transition-all active:scale-95"
              aria-label={tr.cartTitle}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{tr.cartTitle}</span>
              {count > 0 && (
                <span className="absolute -top-1 -end-1 min-w-5 h-5 px-1 rounded-full bg-gold text-obsidian text-[11px] font-bold flex items-center justify-center shadow-sm">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden glass-surface border-b border-stone-line/60 px-6 py-6 flex flex-col gap-4 shadow-xl animate-page-fade">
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
            className="pt-3 border-t border-stone-line/60 text-sm text-muted hover:text-emerald flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            {tr.navAdmin}
          </Link>
        </div>
      )}

      {/* Smooth Instant Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="fixed inset-0 bg-obsidian/35 backdrop-blur-sm" onClick={() => setSearchOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl bg-canvas rounded-3xl shadow-2xl overflow-hidden animate-modal-pop">
            <div className="flex items-center gap-3 px-6 py-4 border-b border-stone-line/60">
              <Search className="w-5 h-5 text-gold shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim()) {
                    setSearchOpen(false);
                    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
                  }
                }}
                placeholder={tr.searchPlaceholder}
                className="flex-1 text-sm sm:text-base bg-transparent focus:outline-none text-ink"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-alabaster flex items-center justify-center text-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {results.length > 0 && (
              <div className="p-3 space-y-1 max-h-80 overflow-y-auto">
                {results.map((p) => {
                  const firstPrice = p.variants[0]?.price ?? null;
                  return (
                    <Link
                      key={p.id}
                      to={`/product/${encodeURIComponent(p.slug)}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-4 p-2.5 rounded-2xl hover:bg-alabaster transition-colors"
                    >
                      <div className="w-13 h-13 rounded-xl overflow-hidden bg-alabaster shrink-0">
                        {p.image_url ? (
                          <img src={p.image_url} alt={p.name_ar} className="w-full h-full object-cover" />
                        ) : (
                          <img src="/logo.png" alt="" className="w-8 h-8 m-2.5 object-contain opacity-60" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-ink truncate">
                          {lang === 'ar' ? p.name_ar : p.name_en || p.name_ar}
                        </p>
                        <p className="text-xs text-muted">{p.category_name_ar}</p>
                      </div>
                      <span className="text-sm font-bold text-emerald">{formatPrice(firstPrice, lang)}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
