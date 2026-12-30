import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function AdminLoginPage() {
  const { user, login } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-alabaster flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-canvas border border-stone-line p-8 sm:p-10 space-y-8 hamama-frame shadow-sm">
        <div className="text-center space-y-3">
          <img src="/logo.png" alt="حمامة" className="w-16 h-16 mx-auto object-contain" />
          <h1 className="font-display text-3xl font-bold text-ink">
            {lang === 'ar' ? 'لوحة تحكم حمامة' : 'Hamama Admin'}
          </h1>
          <p className="text-xs text-muted">
            {lang === 'ar' ? 'تسجيل دخول مالك المتجر لإدارة المنتجات والطلبات' : 'Sign in to manage products, prices, and orders'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ink">
              {lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hamama.eg"
              className="w-full border border-stone-line px-4 py-3 text-sm focus:outline-none focus:border-emerald"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ink">
              {lang === 'ar' ? 'كلمة المرور' : 'Password'}
            </label>
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-stone-line px-4 py-3 text-sm focus:outline-none focus:border-emerald"
            />
          </div>

          {error && <div className="bg-danger/10 border border-danger/30 text-danger text-xs p-3">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald text-white hover:bg-emerald-deep py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? '...' : lang === 'ar' ? 'دخول' : 'Sign In'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
