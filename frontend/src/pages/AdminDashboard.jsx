import { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { getAdminAnalytics, getAdminUsers, getAdminApplications } from '../api/loanApi';

const PIE_COLORS = ['#34d399', '#fbbf24', '#f87171'];

function StatCard({ icon, label, value, color, trend }) {
  return (
    <div className="rounded-2xl p-6" style={{ background: 'rgba(23,31,51,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: `${color}18`, border: `1px solid ${color}25` }}>
          <span className="material-symbols-outlined" style={{ color }}>{icon}</span>
        </div>
        {trend !== undefined && (
          <span className="text-xs font-bold px-2 py-1 rounded-full"
            style={{ background: trend >= 0 ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)', color: trend >= 0 ? '#34d399' : '#f87171' }}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-widest mt-4" style={{ color: '#908fa0' }}>{label}</p>
      <p className="text-3xl font-extrabold tabular-nums mt-1" style={{ color }}>{value}</p>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl p-3 text-sm" style={{ background: 'rgba(23,31,51,0.95)', border: '1px solid rgba(255,255,255,0.1)', color: '#dae2fd' }}>
      <p className="font-semibold mb-1" style={{ color: '#908fa0' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [apps, setApps] = useState([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    getAdminAnalytics()
      .then((d) => setAnalytics(d.analytics))
      .catch(console.error)
      .finally(() => setLoadingAnalytics(false));
    getAdminUsers()
      .then((d) => setUsers(d.users))
      .catch(console.error)
      .finally(() => setLoadingUsers(false));
    getAdminApplications({ limit: 10 })
      .then((d) => setApps(d.applications))
      .catch(console.error);
  }, []);

  const riskData = analytics ? [
    { name: 'Low Risk', value: analytics.low_risk },
    { name: 'Medium Risk', value: analytics.medium_risk },
    { name: 'High Risk', value: analytics.high_risk },
  ] : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider"
              style={{ background: 'rgba(128,131,255,0.15)', color: '#c0c1ff', border: '1px solid rgba(128,131,255,0.25)' }}>
              Admin
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight" style={{ color: '#dae2fd', letterSpacing: '-0.01em' }}>
            Platform Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: '#908fa0' }}>Real-time analytics across all users and applications</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {['overview', 'users', 'applications'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
            style={tab === t
              ? { background: 'rgba(128,131,255,0.2)', color: '#c0c1ff', border: '1px solid rgba(128,131,255,0.3)' }
              : { background: 'transparent', color: '#908fa0', border: '1px solid rgba(255,255,255,0.07)' }}>
            {t}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ─────────────────────────────────────────────── */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {loadingAnalytics ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon="group"        label="Total Users"      value={analytics?.total_users ?? 0}       color="#c0c1ff" />
                <StatCard icon="folder_open"  label="Total Apps"       value={analytics?.total_applications ?? 0} color="#adc6ff" />
                <StatCard icon="check_circle" label="Approval Rate"    value={`${analytics?.approval_rate ?? 0}%`} color="#34d399" />
                <StatCard icon="speed"        label="Avg Credit Score" value={analytics?.avg_score ?? 0}         color="#fbbf24" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Monthly Trend */}
                <div className="lg:col-span-2 rounded-2xl p-6" style={{ background: 'rgba(23,31,51,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <h3 className="text-sm font-semibold mb-6" style={{ color: '#dae2fd' }}>Monthly Application Trend</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={analytics?.monthly_trend || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="month" tick={{ fill: '#908fa0', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#908fa0', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ color: '#908fa0', fontSize: 12 }} />
                      <Line type="monotone" dataKey="total"    name="Total"    stroke="#8083ff" strokeWidth={2} dot={{ fill: '#8083ff', r: 3 }} />
                      <Line type="monotone" dataKey="approved" name="Approved" stroke="#34d399" strokeWidth={2} dot={{ fill: '#34d399', r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Risk Distribution */}
                <div className="rounded-2xl p-6" style={{ background: 'rgba(23,31,51,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <h3 className="text-sm font-semibold mb-4" style={{ color: '#dae2fd' }}>Risk Distribution</h3>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={riskData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                        {riskData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-3">
                    {riskData.map((d, i) => (
                      <div key={d.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                          <span style={{ color: '#c7c4d7' }}>{d.name}</span>
                        </div>
                        <span className="font-bold" style={{ color: PIE_COLORS[i] }}>{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Approved vs Rejected Bar */}
              <div className="rounded-2xl p-6" style={{ background: 'rgba(23,31,51,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <h3 className="text-sm font-semibold mb-6" style={{ color: '#dae2fd' }}>Approval vs Rejection Overview</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Approved', value: analytics?.approved, color: '#34d399' },
                    { label: 'Rejected', value: analytics?.rejected, color: '#f87171' },
                    { label: 'Avg DTI', value: `${analytics?.avg_dti}%`, color: '#fbbf24' },
                    { label: 'High Risk', value: analytics?.high_risk, color: '#ef4444' },
                  ].map((item) => (
                    <div key={item.label} className="text-center rounded-xl p-4"
                      style={{ background: 'rgba(19,27,46,0.7)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <p className="text-[11px] uppercase tracking-widest font-semibold mb-2" style={{ color: '#908fa0' }}>{item.label}</p>
                      <p className="text-2xl font-extrabold tabular-nums" style={{ color: item.color }}>{item.value ?? 0}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Risky Users */}
              {analytics?.top_risky_users?.length > 0 && (
                <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(23,31,51,0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <h3 className="text-sm font-semibold" style={{ color: '#dae2fd' }}>⚠ Top High-Risk Customers</h3>
                  </div>
                  {analytics.top_risky_users.map((u, i) => (
                    <div key={i} className="flex items-center gap-4 px-6 py-3"
                      style={{ borderBottom: i < analytics.top_risky_users.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: 'rgba(248,113,113,0.12)', color: '#f87171' }}>{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: '#dae2fd' }}>{u.full_name}</p>
                        <p className="text-xs" style={{ color: '#908fa0' }}>{u.email}</p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.2)' }}>
                        {u.high_risk_count} high-risk
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── USERS TAB ────────────────────────────────────────────────── */}
      {tab === 'users' && (
        <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(23,31,51,0.55)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 className="text-base font-semibold" style={{ color: '#dae2fd' }}>All Users ({users.length})</h2>
          </div>
          {loadingUsers ? (
            <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: 'rgba(19,27,46,0.8)', color: '#908fa0' }}>
                    {['Name', 'Email', 'Phone', 'Role', 'Applications', 'Approved', 'Joined'].map((h) => (
                      <th key={h} className="px-6 py-3 text-left text-[11px] font-bold uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td className="px-6 py-3.5 font-semibold" style={{ color: '#dae2fd' }}>{u.full_name}</td>
                      <td className="px-6 py-3.5" style={{ color: '#908fa0' }}>{u.email}</td>
                      <td className="px-6 py-3.5" style={{ color: '#908fa0' }}>{u.phone_number || '—'}</td>
                      <td className="px-6 py-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                          style={u.role === 'admin'
                            ? { background: 'rgba(128,131,255,0.15)', color: '#c0c1ff', border: '1px solid rgba(128,131,255,0.25)' }
                            : { background: 'rgba(52,211,153,0.1)', color: '#34d399', border: '1px solid rgba(52,211,153,0.2)' }}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 tabular-nums font-bold" style={{ color: '#c0c1ff' }}>{u.total_applications || 0}</td>
                      <td className="px-6 py-3.5 tabular-nums" style={{ color: '#34d399' }}>{u.approved_count || 0}</td>
                      <td className="px-6 py-3.5 text-xs" style={{ color: '#464554' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── APPLICATIONS TAB ─────────────────────────────────────────── */}
      {tab === 'applications' && (
        <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(23,31,51,0.55)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 className="text-base font-semibold" style={{ color: '#dae2fd' }}>Recent Applications</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'rgba(19,27,46,0.8)', color: '#908fa0' }}>
                  {['Customer', 'User', 'Score', 'Decision', 'Risk', 'DTI', 'Date'].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-[11px] font-bold uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {apps.map((a, i) => {
                  const approved = a.decision === 'APPROVED';
                  return (
                    <tr key={a.applicant_id} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td className="px-6 py-3.5">
                        <p className="font-semibold" style={{ color: '#dae2fd' }}>{a.customer_name || '—'}</p>
                        <p className="text-xs" style={{ color: '#464554' }}>{a.customer_email || ''}</p>
                      </td>
                      <td className="px-6 py-3.5" style={{ color: '#908fa0' }}>{a.user_name || '—'}</td>
                      <td className="px-6 py-3.5 font-bold tabular-nums" style={{ color: '#c0c1ff' }}>{a.score}</td>
                      <td className="px-6 py-3.5">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                          style={approved
                            ? { background: 'rgba(52,211,153,0.12)', color: '#34d399', border: '1px solid rgba(52,211,153,0.25)' }
                            : { background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}>
                          {a.decision}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold"
                          style={{ color: a.risk_band === 'LOW' ? '#34d399' : a.risk_band === 'MEDIUM' ? '#fbbf24' : '#f87171' }}>
                          {a.risk_band}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 tabular-nums" style={{ color: a.dti_percentage > 60 ? '#f87171' : '#908fa0' }}>{a.dti_percentage}%</td>
                      <td className="px-6 py-3.5 text-xs" style={{ color: '#464554' }}>{new Date(a.created_at).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
