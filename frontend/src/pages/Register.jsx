import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const getPasswordStrength = (pwd) => {
  if (!pwd) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const levels = [
    { label: 'Weak', color: '#f87171' },
    { label: 'Fair', color: '#fbbf24' },
    { label: 'Good', color: '#60a5fa' },
    { label: 'Strong', color: '#34d399' },
  ];
  return { score, ...levels[score - 1] || { label: '', color: '' } };
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm_password: '', phone_number: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));
  const strength = getPasswordStrength(form.password);

  const validate = () => {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Full name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(form.password)) errs.password = 'Password must contain an uppercase letter';
    else if (!/[0-9]/.test(form.password)) errs.password = 'Password must contain a number';
    if (form.password !== form.confirm_password) errs.confirm_password = 'Passwords do not match';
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
      await register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone_number: form.phone_number.trim() || undefined,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message;
      setServerError(
        msg || (err.code === 'ERR_NETWORK'
          ? 'Cannot connect to server. Please try again later.'
          : 'Registration failed. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  }, [form, register, navigate]);


  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden auth-bg">
      <div className="fixed top-1/4 -right-32 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(128,131,255,0.1) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <div className="fixed inset-0 grid-texture pointer-events-none z-0" />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'rgba(128,131,255,0.14)', border: '1px solid rgba(128,131,255,0.3)', boxShadow: '0 0 32px rgba(128,131,255,0.2)' }}>
            <span className="material-symbols-outlined text-4xl" style={{ color: '#c0c1ff', fontVariationSettings: "'FILL' 1" }}>person_add</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: '#dae2fd', letterSpacing: '-0.02em' }}>Create account</h1>
          <p className="text-sm mt-2" style={{ color: '#908fa0' }}>Join Micro Credit Approval Engine</p>
        </div>

        <div className="auth-card rounded-2xl p-8 space-y-5">
          {serverError && (
            <div className="flex items-center gap-3 rounded-xl p-4 text-sm"
              style={{ background: 'rgba(147,0,10,0.15)', border: '1px solid rgba(248,113,113,0.25)', color: '#ffb4ab' }}>
              <span className="material-symbols-outlined text-base">error_outline</span>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="auth-label">Full name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>person</span>
                </span>
                <input id="reg_name" type="text" autoComplete="name" value={form.full_name} onChange={set('full_name')}
                  placeholder="Raj Sharma" className="auth-input pl-11"
                  style={errors.full_name ? { borderColor: 'rgba(248,113,113,0.5)' } : {}} />
              </div>
              {errors.full_name && <p className="auth-error">{errors.full_name}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="auth-label">Email address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>mail</span>
                </span>
                <input id="reg_email" type="email" autoComplete="email" value={form.email} onChange={set('email')}
                  placeholder="you@example.com" className="auth-input pl-11"
                  style={errors.email ? { borderColor: 'rgba(248,113,113,0.5)' } : {}} />
              </div>
              {errors.email && <p className="auth-error">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="auth-label">Phone number <span style={{ color: '#464554' }}>(optional)</span></label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>phone</span>
                </span>
                <input id="reg_phone" type="tel" autoComplete="tel" value={form.phone_number} onChange={set('phone_number')}
                  placeholder="9876543210" className="auth-input pl-11" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="auth-label">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>lock</span>
                </span>
                <input id="reg_password" type={showPassword ? 'text' : 'password'} autoComplete="new-password"
                  value={form.password} onChange={set('password')} placeholder="Min 8 chars, 1 uppercase, 1 number"
                  className="auth-input pl-11 pr-12"
                  style={errors.password ? { borderColor: 'rgba(248,113,113,0.5)' } : {}} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-4 flex items-center" style={{ color: '#908fa0' }}>
                  <span className="material-symbols-outlined text-base">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
              {/* Strength indicator */}
              {form.password && (
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex gap-1 flex-1">
                    {[1,2,3,4].map((i) => (
                      <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                        style={{ background: i <= strength.score ? strength.color : 'rgba(255,255,255,0.08)' }} />
                    ))}
                  </div>
                  <span className="text-xs font-medium" style={{ color: strength.color }}>{strength.label}</span>
                </div>
              )}
              {errors.password && <p className="auth-error">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="auth-label">Confirm password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>lock_reset</span>
                </span>
                <input id="reg_confirm" type="password" autoComplete="new-password" value={form.confirm_password}
                  onChange={set('confirm_password')} placeholder="••••••••" className="auth-input pl-11"
                  style={errors.confirm_password ? { borderColor: 'rgba(248,113,113,0.5)' } : {}} />
              </div>
              {errors.confirm_password && <p className="auth-error">{errors.confirm_password}</p>}
            </div>

            <button id="reg_submit" type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold tracking-wider uppercase transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #8083ff 0%, #494bd6 100%)', color: '#fff', boxShadow: '0 8px 32px rgba(73,75,214,0.35)' }}>
              {loading
                ? <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white spin-ring" />Creating account…</>
                : <><span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>how_to_reg</span>Create Account</>}
            </button>
          </form>

          <div className="text-center text-sm" style={{ color: '#908fa0' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold" style={{ color: '#c0c1ff' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
