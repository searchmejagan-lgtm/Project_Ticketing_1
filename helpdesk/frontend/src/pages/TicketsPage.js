// src/pages/TicketsPage.js
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from './DashboardPage';

const STATUSES  = ['Open','Assigned','In Progress','Pending Customer Response','Escalated','Resolved','Closed'];
const PRIORITIES = ['Critical','High','Medium','Low'];

export default function TicketsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cats, setCats] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', category: '', search: '' });
  const [page, setPage] = useState(1);

  const loadTickets = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) });
    API.get(`/complaints?${params}`).then(r => {
      setTickets(r.data.complaints);
      setTotal(r.data.total);
    }).finally(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => { loadTickets(); }, [loadTickets]);
  useEffect(() => { API.get('/users/categories').then(r => setCats(r.data)); }, []);

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1); };

  const slaColor = (t) => {
    if (!t.slaDeadline || ['Resolved','Closed'].includes(t.status)) return null;
    const diff = new Date(t.slaDeadline) - new Date();
    if (diff < 0) return '#FEF2F2';
    if (diff < 3600000 * 2) return '#FFFBEB';
    return null;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Tickets</h1>
          <p>{total} total tickets</p>
        </div>
        {['admin','supervisor','agent'].includes(user?.role) && (
          <button className="btn btn-primary" onClick={() => navigate('/tickets/new')}>+ New Ticket</button>
        )}
      </div>

      {/* Filters */}
      <div className="filters-row">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input className="form-control" placeholder="Search tickets…" style={{ paddingLeft: 32 }}
            value={filters.search} onChange={e => setFilter('search', e.target.value)} />
        </div>
        <select className="form-control" style={{ minWidth: 140 }} value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="form-control" style={{ minWidth: 130 }} value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
          <option value="">All Priorities</option>
          {PRIORITIES.map(p => <option key={p}>{p}</option>)}
        </select>
        <select className="form-control" style={{ minWidth: 150 }} value={filters.category} onChange={e => setFilter('category', e.target.value)}>
          <option value="">All Categories</option>
          {cats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
        {(filters.status || filters.priority || filters.category || filters.search) && (
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ status: '', priority: '', category: '', search: '' })}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : tickets.length === 0 ? (
          <div className="empty-state"><div className="icon">🎫</div><p>No tickets found</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Customer</th>
                  <th>Agent</th>
                  <th>SLA</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t.id} onClick={() => navigate(`/tickets/${t.id}`)}
                    style={{ background: slaColor(t) || undefined }}>
                    <td><span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--prodapt-red)', fontSize: 12 }}>{t.id}</span></td>
                    <td style={{ maxWidth: 280 }}>
                      <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
                      {t.tags?.length > 0 && <div>{t.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}</div>}
                    </td>
                    <td style={{ fontSize: 12 }}>{t.category?.icon} {t.category?.name}</td>
                    <td><PriorityBadge priority={t.priority} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td style={{ fontSize: 12 }}>{t.customer?.name || '—'}</td>
                    <td style={{ fontSize: 12 }}>{t.agent?.name || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}</td>
                    <td>
                      <SLABadge slaStatus={t.slaStatus} slaDeadline={t.slaDeadline} />
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {formatDistanceToNow(new Date(t.createdAt), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {total > 15 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Showing {Math.min((page-1)*15+1, total)}–{Math.min(page*15, total)} of {total}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p-1)}>← Prev</button>
              <button className="btn btn-secondary btn-sm" disabled={page * 15 >= total} onClick={() => setPage(p => p+1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SLABadge({ slaStatus, slaDeadline }) {
  const colors = { 'Met': '#10B981', 'On Track': '#3B82F6', 'At Risk': '#F59E0B', 'Breached': '#EF4444', 'N/A': '#9CA3AF' };
  const color = colors[slaStatus] || '#9CA3AF';
  return (
    <span style={{ fontSize: 11, fontWeight: 600, color, display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block' }} />
      {slaStatus}
    </span>
  );
}
