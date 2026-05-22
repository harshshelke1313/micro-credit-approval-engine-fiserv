import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPortfolioStats, getLoanHistory, downloadLoanReport } from '../api/loanApi';

function StatCard({ icon, label, value, color, sub }) {
  return (
    <div className="rounded-2xl p-6 flex items-center gap-4"
      style={{ background: 'rgba(23,31,51,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
        <span className="material-symbols-outlined text-2xl" style={{ color }}>{icon}</span>
      </div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: '#908fa0' }}>{label}</p>
        <p className="text-2xl font-bold tabular-nums mt-0.5" style={{ color }}>{value}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: '#464554' }}>{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);

  const handleDownload = useCallback(async (applicantId, customerName) => {
    setDownloading(applicantId);
    try {
      const safeName = (customerName || 'loan').replace(/[^a-z0-9]/gi, '-').toLowerCase();
      await downloadLoanReport(applicantId, `${safeName}-report.pdf`);
    } catch (err) {
      console.error('[PDF Download]', err);
      alert('Failed to download report. Please try again.');
    } finally {
      setDownloading(null);
    }
  }, []);

  useEffect(() => {
    Promise.all([getPortfolioStats(), getLoanHistory()])
      .then(([s, h]) => { setStats(s); setRecent(h.slice(0, 5)); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight" style={{ color: '#dae2fd', letterSpacing: '-0.01em' }}>
            {greeting}, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm mt-1" style={{ color: '#908fa0' }}>Here's your credit evaluation overview</p>
        </div>
        <Link to="/evaluate"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
          style={{ background: 'linear-gradient(135deg, #8083ff 0%, #494bd6 100%)', color: '#fff', boxShadow: '0 8px 24px rgba(73,75,214,0.35)' }}>
          <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
          New Evaluation
        </Link>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon="folder_open"  label="Total"    value={stats?.total_applications ?? 0} color="#c0c1ff" />
          <StatCard icon="check_circle" label="Approved" value={stats?.approved ?? 0}           color="#34d399" />
          <StatCard icon="cancel"       label="Rejected" value={stats?.rejected ?? 0}           color="#f87171" />
          <StatCard icon="speed"        label="Avg Score" value={stats?.average_credit_score ?? '—'} color="#fbbf24" sub="out of 900" />
        </div>
      )}

      {/* Recent Applications */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(23,31,51,0.55)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div>
            <h2 className="text-base font-semibold" style={{ color: '#dae2fd' }}>Recent Evaluations</h2>
            <p className="text-xs mt-0.5" style={{ color: '#908fa0' }}>Your last 5 loan applications</p>
          </div>
          <Link to="/history" className="text-xs font-semibold transition-colors" style={{ color: '#8083ff' }}>View all →</Link>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}
          </div>
        ) : recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <span className="material-symbols-outlined text-5xl" style={{ color: '#2d3449' }}>assignment</span>
            <p className="text-sm" style={{ color: '#908fa0' }}>No evaluations yet. Create your first one!</p>
            <Link to="/evaluate" className="text-sm font-semibold" style={{ color: '#8083ff' }}>Start evaluation →</Link>
          </div>
        ) : (
          <div>
            {recent.map((r, i) => {
              const approved = r.decision === 'APPROVED';
              return (
                <div key={r.applicant_id} className="flex items-center gap-4 px-6 py-4 transition-colors"
                  style={{ borderBottom: i < recent.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: approved ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)' }}>
                    <span className="material-symbols-outlined text-base" style={{ color: approved ? '#34d399' : '#f87171', fontVariationSettings: "'FILL' 1" }}>
                      {approved ? 'check_circle' : 'cancel'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: '#dae2fd' }}>{r.customer_name || 'Application'}</p>
                    <p className="text-xs font-mono" style={{ color: '#464554' }}>{r.applicant_id?.slice(0, 18)}…</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold tabular-nums" style={{ color: '#c0c1ff' }}>{r.score}</p>
                    <p className="text-xs" style={{ color: '#908fa0' }}>{r.created_at}</p>
                  </div>
                  <button
                    onClick={() => handleDownload(r.applicant_id, r.customer_name)}
                    disabled={downloading === r.applicant_id}
                    className="p-2 rounded-lg transition-all disabled:opacity-60 disabled:cursor-wait"
                    style={{ color: '#908fa0', background: 'rgba(255,255,255,0.04)' }}
                    title="Download PDF report"
                  >
                    {downloading === r.applicant_id
                      ? <div className="w-4 h-4 rounded-full border border-white/30 border-t-white spin-ring" />
                      : <span className="material-symbols-outlined text-base">download</span>}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { to: '/evaluate', icon: 'bolt', label: 'New Evaluation', desc: 'Run credit analysis', color: '#8083ff' },
          { to: '/history',  icon: 'history', label: 'Loan History', desc: 'View all applications', color: '#34d399' },
          { to: '/portfolio', icon: 'insert_chart', label: 'Portfolio Stats', desc: 'Analytics overview', color: '#fbbf24' },
        ].map((item) => (
          <Link key={item.to} to={item.to}
            className="flex items-center gap-4 p-5 rounded-2xl transition-all group"
            style={{ background: 'rgba(23,31,51,0.55)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
              style={{ background: `${item.color}14`, border: `1px solid ${item.color}25` }}>
              <span className="material-symbols-outlined" style={{ color: item.color }}>{item.icon}</span>
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: '#dae2fd' }}>{item.label}</p>
              <p className="text-xs" style={{ color: '#908fa0' }}>{item.desc}</p>
            </div>
            <span className="material-symbols-outlined ml-auto text-base transition-transform group-hover:translate-x-1" style={{ color: '#464554' }}>arrow_forward</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
