import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderKanban,
  ShoppingCart,
  Settings,
  Upload,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const { lang } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-alabaster text-muted text-sm">
        {lang === 'ar' ? 'جاري التحميل...' : 'Loading...'}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const links = [
    { to: '/admin', end: true, icon: LayoutDashboard, label: lang === 'ar' ? 'نظرة عامة' : 'Dashboard' },
    { to: '/admin/products', end: false, icon: Package, label: lang === 'ar' ? 'المنتجات والأسعار' : 'Products & Prices' },
    { to: '/admin/categories', end: false, icon: FolderKanban, label: lang === 'ar' ? 'الأقسام' : 'Categories' },
    { to: '/admin/orders', end: false, icon: ShoppingCart, label: lang === 'ar' ? 'الطلبات' : 'Orders' },
    { to: '/admin/import', end: false, icon: Upload, label: lang === 'ar' ? 'استيراد CSV' : 'Import CSV' },
    { to: '/admin/settings', end: false, icon: Settings, label: lang === 'ar' ? 'الإعدادات' : 'Settings' },
  ];

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-white/10 flex items-center gap-3">
        <img src="/logo.png" alt="حمامة" className="w-10 h-10 object-contain" />
        <div>
          <p className="font-display text-xl text-gold-bright font-bold leading-none">
            {lang === 'ar' ? 'حمامة' : 'Hamama'}
          </p>
          <p className="text-[10px] text-gold-soft/60 mt-1">
            {lang === 'ar' ? 'إدارة المتجر' : 'Admin Console'}
          </p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                isActive
                  ? 'bg-emerald-soft text-white font-medium border-s-2 border-gold'
                  : 'text-gold-soft/75 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <l.icon className="w-4 h-4 shrink-0" />
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-3 px-4 py-2.5 text-xs text-gold-soft/75 hover:text-gold transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span>{lang === 'ar' ? 'عرض المتجر' : 'View Storefront'}</span>
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-gold-soft/75 hover:text-danger transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-alabaster flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-obsidian shrink-0 sticky top-0 h-screen">{navContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-obsidian h-full">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 end-4 text-gold-soft p-1"
            >
              <X className="w-5 h-5" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-canvas border-b border-stone-line h-16 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-ink"
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <p className="text-sm font-medium text-ink">
            {lang === 'ar' ? `مرحباً، ${user.name}` : `Welcome, ${user.name}`}
          </p>
          <Link to="/" className="text-xs text-emerald hover:underline hidden sm:inline">
            {lang === 'ar' ? 'العودة للموقع' : 'Back to Site'}
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
