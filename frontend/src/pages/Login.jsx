import { useState, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email address';
    if (!form.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setServerError('');
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password);
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message;
      setServerError(
        msg || (err.code === 'ERR_NETWORK'
          ? 'Cannot connect to server. Please try again later.'
          : 'Login failed. Please check your credentials and try again.')
      );
    } finally {
      setLoading(false);
    }
  }, [form, login, navigate, from]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden auth-bg">
      {/* Background blobs */}
      <div className="fixed top-1/4 -right-32 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(128,131,255,0.1) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <div className="fixed -bottom-24 -left-24 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(5,102,217,0.08) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <div className="fixed inset-0 grid-texture pointer-events-none z-0" />

      <div className="relative z-10 w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'rgba(128,131,255,0.14)', border: '1px solid rgba(128,131,255,0.3)', boxShadow: '0 0 32px rgba(128,131,255,0.2)' }}>
            <span className="material-symbols-outlined text-4xl" style={{ color: '#c0c1ff', fontVariationSettings: "'FILL' 1" }}>account_balance</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: '#dae2fd', letterSpacing: '-0.02em' }}>
            Welcome back
          </h1>
          <p className="text-sm mt-2" style={{ color: '#908fa0' }}>Sign in to Micro Credit Approval Engine</p>
        </div>

        {/* Card */}
        <div className="auth-card rounded-2xl p-8 space-y-6">
          {serverError && (
            <div className="flex items-center gap-3 rounded-xl p-4 text-sm"
              style={{ background: 'rgba(147,0,10,0.15)', border: '1px solid rgba(248,113,113,0.25)', color: '#ffb4ab' }}>
              <span className="material-symbols-outlined text-base flex-shrink-0">error_outline</span>
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Email */}
            <div className="space-y-1.5">
              <label className="auth-label" htmlFor="login_email">Email address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>mail</span>
                </span>
                <input
                  id="login_email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@example.com"
                  className="auth-input pl-11"
                  style={errors.email ? { borderColor: 'rgba(248,113,113,0.5)' } : {}}
                  disabled={loading}
                />
              </div>
              {errors.email && <p className="auth-error">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="auth-label" htmlFor="login_password">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>lock</span>
                </span>
                <input
                  id="login_password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={set('password')}
                  placeholder="••••••••"
                  className="auth-input pl-11 pr-12"
                  style={errors.password ? { borderColor: 'rgba(248,113,113,0.5)' } : {}}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-4 flex items-center"
                  style={{ color: '#908fa0' }}
                  tabIndex={-1}
                >
                  <span className="material-symbols-outlined text-base">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {errors.password && <p className="auth-error">{errors.password}</p>}
            </div>

            <button
              id="login_submit"
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold tracking-wider uppercase transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #8083ff 0%, #494bd6 100%)', color: '#fff', boxShadow: '0 8px 32px rgba(73,75,214,0.35)' }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white spin-ring" />
                  Signing in…
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>login</span>
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="text-center text-sm" style={{ color: '#908fa0' }}>
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold transition-colors"
              style={{ color: '#c0c1ff' }}
              onMouseEnter={(e) => e.target.style.color = '#8083ff'}
              onMouseLeave={(e) => e.target.style.color = '#c0c1ff'}
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
