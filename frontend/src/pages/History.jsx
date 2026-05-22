import { useEffect, useState, useCallback } from 'react';
import { getLoanHistory, downloadLoanReport } from '../api/loanApi';
import { useAuth } from '../context/AuthContext';

export default function History() {
  const { isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [filterDecision, setFilterDecision] = useState('');
  const [filterRisk, setFilterRisk] = useState('');
  // Track which applicant_id is currently downloading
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
    getLoanHistory()
      .then(setRecords)
      .catch(() => setError('Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = records.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch = !q
      || r.customer_name?.toLowerCase().includes(q)
      || r.customer_email?.toLowerCase().includes(q)
      || r.applicant_id?.toLowerCase().includes(q)
      || r.user_name?.toLowerCase().includes(q);
    const matchDecision = !filterDecision || r.decision === filterDecision;
    const matchRisk = !filterRisk || r.risk_band === filterRisk;
    return matchSearch && matchDecision && matchRisk;
  });

  const clearFilters = useCallback(() => { setSearch(''); setFilterDecision(''); setFilterRisk(''); }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: '#dae2fd' }}>Loan History</h1>
          <p className="text-sm mt-1" style={{ color: '#908fa0' }}>
            {isAdmin ? 'All platform evaluations' : 'Your personal loan evaluations'} — latest first
          </p>
        </div>
        {isAdmin && (
          <span className="self-start px-3 py-1 rounded-full text-xs font-bold uppercase"
            style={{ background: 'rgba(128,131,255,0.15)', color: '#c0c1ff', border: '1px solid rgba(128,131,255,0.25)' }}>
            Admin View — All Records
          </span>
        )}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-base" style={{ color: '#8083ff' }}>search</span>
          </span>
          <input
            type="text"
            placeholder="Search by name, email or application ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl py-3 pl-11 pr-4 text-sm"
            style={{ background: 'rgba(45,52,73,0.5)', border: '1px solid rgba(255,255,255,0.08)', color: '#dae2fd' }}
          />
        </div>
        <select value={filterDecision} onChange={(e) => setFilterDecision(e.target.value)}
          className="rounded-xl py-3 px-4 text-sm"
          style={{ background: 'rgba(45,52,73,0.5)', border: '1px solid rgba(255,255,255,0.08)', color: '#dae2fd' }}>
          <option value="">All Decisions</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select value={filterRisk} onChange={(e) => setFilterRisk(e.target.value)}
          className="rounded-xl py-3 px-4 text-sm"
          style={{ background: 'rgba(45,52,73,0.5)', border: '1px solid rgba(255,255,255,0.08)', color: '#dae2fd' }}>
          <option value="">All Risk Bands</option>
          <option value="LOW">Low Risk</option>
          <option value="MEDIUM">Medium Risk</option>
          <option value="HIGH">High Risk</option>
        </select>
        {(search || filterDecision || filterRisk) && (
          <button onClick={clearFilters} className="px-4 py-3 rounded-xl text-sm font-semibold transition-all"
            style={{ background: 'rgba(128,131,255,0.1)', color: '#c0c1ff', border: '1px solid rgba(128,131,255,0.2)' }}>
            Clear
          </button>
        )}
      </div>

      {/* Results count */}
      {!loading && !error && (
        <p className="text-xs" style={{ color: '#464554' }}>
          Showing <span style={{ color: '#c0c1ff' }}>{filtered.length}</span> of {records.length} records
        </p>
      )}

      {loading && (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      )}

      {error && (
        <div className="rounded-xl p-4 text-sm flex items-center gap-2"
          style={{ background: 'rgba(147,0,10,0.2)', border: '1px solid rgba(255,180,171,0.2)', color: '#ffb4ab' }}>
          <span className="material-symbols-outlined text-base">error_outline</span>
          {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 gap-4 rounded-2xl"
          style={{ background: 'rgba(23,31,51,0.3)', border: '1px solid rgba(255,255,255,0.04)' }}>
          <span className="material-symbols-outlined text-5xl" style={{ color: '#2d3449' }}>history</span>
          <p className="text-sm" style={{ color: '#908fa0' }}>
            {records.length === 0 ? 'No evaluations yet. Submit your first loan application!' : 'No records match your filters.'}
          </p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.07)' }}>
          {/* Table header */}
          <div className={`grid px-6 py-3 text-[11px] font-bold uppercase tracking-widest ${isAdmin ? 'grid-cols-7' : 'grid-cols-6'}`}
            style={{ background: 'rgba(19,27,46,0.9)', color: '#908fa0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <span>Customer</span>
            {isAdmin && <span>User Account</span>}
            <span className="text-center">Score</span>
            <span className="text-center">Decision</span>
            <span className="text-center">Risk</span>
            <span className="text-center">Date</span>
            <span className="text-center">Report</span>
          </div>

          {filtered.map((r, i) => {
            const approved = r.decision === 'APPROVED';
            return (
              <div key={r.applicant_id}
                className={`grid px-6 py-4 items-center text-sm ${isAdmin ? 'grid-cols-7' : 'grid-cols-6'}`}
                style={{ background: i % 2 === 0 ? 'rgba(23,31,51,0.5)' : 'rgba(19,27,46,0.5)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="min-w-0">
                  <p className="font-semibold truncate" style={{ color: '#dae2fd' }}>{r.customer_name || '—'}</p>
                  <p className="text-xs truncate" style={{ color: '#464554' }}>{r.customer_email || r.applicant_id?.slice(0, 16) + '…'}</p>
                </div>
                {isAdmin && <span className="text-xs truncate" style={{ color: '#908fa0' }}>{r.user_name || '—'}</span>}
                <span className="text-center font-bold tabular-nums" style={{ color: '#c0c1ff' }}>{r.score}</span>
                <span className="text-center">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                    style={approved
                      ? { background: 'rgba(52,211,153,0.12)', color: '#34d399', border: '1px solid rgba(52,211,153,0.25)' }
                      : { background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}>
                    {r.decision}
                  </span>
                </span>
                <span className="text-center">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                    style={{ color: r.risk_band === 'LOW' ? '#34d399' : r.risk_band === 'MEDIUM' ? '#fbbf24' : '#f87171' }}>
                    {r.risk_band}
                  </span>
                </span>
                <span className="text-center text-xs font-mono" style={{ color: '#908fa0' }}>{r.created_at ?? '—'}</span>
                <div className="text-center">
                  <button
                    onClick={() => handleDownload(r.applicant_id, r.customer_name)}
                    disabled={downloading === r.applicant_id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all disabled:opacity-60 disabled:cursor-wait"
                    style={{ background: 'rgba(128,131,255,0.12)', color: '#c0c1ff', border: '1px solid rgba(128,131,255,0.2)' }}
                    onMouseEnter={(e) => { if (downloading !== r.applicant_id) e.currentTarget.style.background = 'rgba(128,131,255,0.25)'; }}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(128,131,255,0.12)'}
                    title="Download PDF report"
                  >
                    {downloading === r.applicant_id
                      ? <><div className="w-3 h-3 rounded-full border border-white/30 border-t-white spin-ring" />…</>
                      : <><span className="material-symbols-outlined text-sm">download</span>PDF</>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
