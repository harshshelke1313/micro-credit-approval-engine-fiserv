import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function InfoRow({ label, value, icon }) {
  return (
    <div className="flex items-center gap-4 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: 'rgba(128,131,255,0.1)', border: '1px solid rgba(128,131,255,0.2)' }}>
        <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>{icon}</span>
      </div>
      <div className="flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#908fa0' }}>{label}</p>
        <p className="text-sm font-semibold mt-0.5" style={{ color: '#dae2fd' }}>{value || '—'}</p>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: '#dae2fd' }}>My Profile</h1>
        <p className="text-sm mt-1" style={{ color: '#908fa0' }}>Manage your account information</p>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(23,31,51,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
        {/* Header gradient */}
        <div className="h-24 relative" style={{ background: 'linear-gradient(135deg, rgba(128,131,255,0.2) 0%, rgba(73,75,214,0.15) 100%)' }}>
          <div className="absolute -bottom-8 left-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-extrabold"
              style={{ background: 'linear-gradient(135deg, #8083ff 0%, #494bd6 100%)', color: '#fff', border: '3px solid #0b1326', boxShadow: '0 8px 24px rgba(73,75,214,0.4)' }}>
              {initials}
            </div>
          </div>
        </div>

        <div className="pt-12 pb-6 px-8">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold" style={{ color: '#dae2fd' }}>{user?.full_name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase"
                  style={user?.role === 'admin'
                    ? { background: 'rgba(128,131,255,0.15)', color: '#c0c1ff', border: '1px solid rgba(128,131,255,0.25)' }
                    : { background: 'rgba(52,211,153,0.1)', color: '#34d399', border: '1px solid rgba(52,211,153,0.2)' }}>
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <InfoRow label="Full Name"    value={user?.full_name}    icon="person" />
            <InfoRow label="Email"        value={user?.email}        icon="mail" />
            <InfoRow label="Phone Number" value={user?.phone_number} icon="phone" />
            <InfoRow label="Account Role" value={user?.role}         icon="shield" />
          </div>
        </div>
      </div>

      {/* Account Actions */}
      <div className="rounded-2xl p-6" style={{ background: 'rgba(23,31,51,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <h3 className="text-sm font-semibold mb-4" style={{ color: '#dae2fd' }}>Account Actions</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl"
            style={{ background: 'rgba(19,27,46,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-base" style={{ color: '#908fa0' }}>security</span>
              <div>
                <p className="text-sm font-semibold" style={{ color: '#dae2fd' }}>Session Security</p>
                <p className="text-xs" style={{ color: '#908fa0' }}>JWT-authenticated, 15-min access tokens</p>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#34d399', boxShadow: '0 0 6px #34d399' }} />
          </div>

          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 p-4 rounded-xl transition-all text-left"
            style={{ background: 'rgba(147,0,10,0.08)', border: '1px solid rgba(248,113,113,0.15)', color: '#ffb4ab' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(147,0,10,0.18)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(147,0,10,0.08)'}>
            <span className="material-symbols-outlined text-base">logout</span>
            <div>
              <p className="text-sm font-semibold">Sign out</p>
              <p className="text-xs" style={{ color: '#908fa0' }}>You'll need to sign in again to access your account</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
