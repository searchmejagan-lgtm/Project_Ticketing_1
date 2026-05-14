import React, { useState, useEffect } from 'react';
import { complaintsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';

export default function ComplaintList({ onView, onNew, filterEscalated, filterMine }) {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.search) params.search = filters.search;
      if (filterEscalated) params.status = 'Escalated';
      let data = await complaintsAPI.getAll(params);
      if (filterMine && user.role === 'agent') data = data.filter(c => c.assignedTo === user.id);
      setComplaints(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filters, filterEscalated, filterMine]);

  const statuses = ['Open', 'Assigned', 'In Progress', 'Pending Customer Response', 'Escalated', 'Resolved', 'Closed'];
  const priorities = ['Critical', 'High', 'Medium', 'Low'];

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 4 }}>
            {filterEscalated ? '⚡ Escalated Tickets' : filterMine ? '📋 My Queue' : '📋 All Tickets'}
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 13 }}>{complaints.length} ticket{complaints.length !== 1 ? 's' : ''} found</p>
        </div>
        {(user.role === 'customer' || user.role === 'agent' || user.role === 'admin') && !filterEscalated && (
          <button onClick={onNew} style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>+ New Ticket</button>
        )}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} placeholder="🔍 Search tickets..." style={{ flex: '1 1 200px', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 14, outline: 'none', color: 'var(--text)' }} />
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 14, color: 'var(--text)', outline: 'none' }}>
          <option value="">All Statuses</option>
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 14, color: 'var(--text)', outline: 'none' }}>
          <option value="">All Priorities</option>
          {priorities.map(p => <option key={p}>{p}</option>)}
        </select>
        <button onClick={load} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)', fontSize: 14, cursor: 'pointer' }}>↻ Refresh</button>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--surface)', borderRadius: 12, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', overflow: 'hidden' }}>
        {/* Table Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 140px 100px 110px 130px 80px', gap: 0, background: 'var(--surface2)', borderBottom: '1px solid var(--border)', padding: '10px 16px' }}>
          {['Ticket ID', 'Description', 'Category', 'Priority', 'Status', 'Created', 'Action'].map(h => (
            <div key={h} style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</div>
          ))}
        </div>

        {loading && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text2)' }}>Loading...</div>}
        {!loading && complaints.length === 0 && (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text3)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>No tickets found</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Try adjusting your filters</div>
          </div>
        )}
        {!loading && complaints.map((c, i) => {
          const slaOk = new Date(c.slaDeadline) > new Date();
          return (
            <div key={c.id} style={{
              display: 'grid', gridTemplateColumns: '120px 1fr 140px 100px 110px 130px 80px',
              gap: 0, padding: '12px 16px', borderBottom: '1px solid var(--border)',
              background: i % 2 === 0 ? 'var(--surface)' : 'var(--surface2)',
              transition: 'background 0.1s'
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-light)'}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'var(--surface)' : 'var(--surface2)'}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>{c.id}</div>
                {c.slaBreached && <div style={{ fontSize: 10, color: 'var(--danger)', fontWeight: 600 }}>⏰ SLA BREACHED</div>}
                {!c.slaBreached && !slaOk && <div style={{ fontSize: 10, color: 'var(--danger)', fontWeight: 600 }}>⏰ SLA BREACHED</div>}
              </div>
              <div style={{ paddingRight: 12 }}>
                <div style={{ fontSize: 13, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 280 }}>{c.description}</div>
                {c.assignedName && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>→ {c.assignedName}</div>}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)', alignSelf: 'center' }}>{c.categoryName}</div>
              <div style={{ alignSelf: 'center' }}><PriorityBadge priority={c.priority} /></div>
              <div style={{ alignSelf: 'center' }}><StatusBadge status={c.status} /></div>
              <div style={{ fontSize: 12, color: 'var(--text3)', alignSelf: 'center' }}>{new Date(c.createdAt).toLocaleDateString()}</div>
              <div style={{ alignSelf: 'center' }}>
                <button onClick={() => onView(c.id)} style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid var(--primary)', color: 'var(--primary)', background: 'transparent', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>View</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
