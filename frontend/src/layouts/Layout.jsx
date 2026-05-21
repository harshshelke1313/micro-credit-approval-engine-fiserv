import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const getUserNavItems = () => [
  { path: '/dashboard',  icon: 'dashboard',           label: 'Dashboard'   },
  { path: '/evaluate',   icon: 'assignment_turned_in', label: 'Evaluate'    },
  { path: '/history',    icon: 'history',              label: 'History'     },
  { path: '/portfolio',  icon: 'insert_chart',         label: 'Portfolio'   },
  { path: '/profile',    icon: 'account_circle',       label: 'Profile'     },
];

const getAdminNavItems = () => [
  { path: '/admin',      icon: 'admin_panel_settings', label: 'Admin Panel' },
  { path: '/dashboard',  icon: 'dashboard',            label: 'Dashboard'   },
  { path: '/evaluate',   icon: 'assignment_turned_in', label: 'Evaluate'    },
  { path: '/history',    icon: 'history',              label: 'History'     },
  { path: '/profile',    icon: 'account_circle',       label: 'Profile'     },
];

function ProfileDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all"
        style={{ background: open ? 'rgba(128,131,255,0.15)' : 'transparent', border: `1px solid ${open ? 'rgba(128,131,255,0.25)' : 'rgba(255,255,255,0.06)'}` }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #8083ff 0%, #494bd6 100%)', color: '#fff' }}>
          {initials}
        </div>
        <div className="hidden md:block text-left">
          <p className="text-xs font-semibold leading-tight" style={{ color: '#dae2fd' }}>{user?.full_name?.split(' ')[0]}</p>
          <p className="text-[10px] leading-tight" style={{ color: '#908fa0' }}>{user?.role}</p>
        </div>
        <span className="material-symbols-outlined text-sm" style={{ color: '#908fa0' }}>{open ? 'expand_less' : 'expand_more'}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl overflow-hidden z-50 shadow-2xl"
          style={{ background: 'rgba(23,31,51,0.97)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)' }}>
          <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <p className="text-sm font-semibold" style={{ color: '#dae2fd' }}>{user?.full_name}</p>
            <p className="text-xs" style={{ color: '#908fa0' }}>{user?.email}</p>
          </div>
          <div className="py-1">
            <button onClick={() => { navigate('/profile'); setOpen(false); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all text-left"
              style={{ color: '#c7c4d7' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
              <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>manage_accounts</span>
              My Profile
            </button>
            <button onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all text-left"
              style={{ color: '#ffb4ab' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(147,0,10,0.12)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
              <span className="material-symbols-outlined text-base">logout</span>
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navItems = isAdmin ? getAdminNavItems() : getUserNavItems();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen" style={{ background: '#0b1326' }}>
      {/* ── Sidebar ──────────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ width: '230px', background: 'rgba(11,19,38,0.97)', borderRight: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)' }}>

        {/* Brand */}
        <div className="flex items-center gap-3 px-6 h-16 flex-shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(128,131,255,0.14)', border: '1px solid rgba(128,131,255,0.3)' }}>
            <span className="material-symbols-outlined text-lg" style={{ color: '#c0c1ff', fontVariationSettings: "'FILL' 1" }}>account_balance</span>
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tighter leading-tight" style={{ color: '#c0c1ff' }}>MCAE</p>
            <p className="text-[9px] uppercase tracking-widest" style={{ color: '#464554' }}>Credit Engine</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ path, icon, label }) => (
            <NavLink key={path} to={path} end={path === '/dashboard' || path === '/admin'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${isActive ? 'sidebar-active' : 'sidebar-item'}`
              }>
              {({ isActive }) => (
                <>
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>{icon}</span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Status */}
        <div className="px-6 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#34d399', boxShadow: '0 0 6px #34d399' }} />
            <span className="text-[10px]" style={{ color: '#464554' }}>Engine Online — v1.0</span>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ── Main area ────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col md:ml-[230px]">
        {/* Top header */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 md:px-8 h-16"
          style={{ background: 'rgba(11,19,38,0.85)', borderBottom: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)' }}>
          <button className="md:hidden p-2 rounded-lg" style={{ color: '#908fa0' }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
          <div className="md:hidden flex items-center gap-2">
            <span className="material-symbols-outlined text-lg" style={{ color: '#c0c1ff', fontVariationSettings: "'FILL' 1" }}>account_balance</span>
            <span className="font-extrabold text-sm" style={{ color: '#c0c1ff' }}>MCAE</span>
          </div>
          <div className="hidden md:block" /> {/* spacer */}
          <ProfileDropdown user={user} onLogout={handleLogout} />
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center py-2 z-50"
        style={{ background: 'rgba(23,31,51,0.95)', borderTop: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>
        {navItems.slice(0, 5).map(({ path, icon, label }) => (
          <NavLink key={path} to={path} end={path === '/dashboard' || path === '/admin'}
            className="flex flex-col items-center px-3 py-1">
            {({ isActive }) => (
              <>
                <span className="material-symbols-outlined text-xl"
                  style={{ color: isActive ? '#c0c1ff' : '#908fa0', fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>{icon}</span>
                <span className="text-[9px] font-semibold mt-0.5" style={{ color: isActive ? '#c0c1ff' : '#908fa0' }}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
