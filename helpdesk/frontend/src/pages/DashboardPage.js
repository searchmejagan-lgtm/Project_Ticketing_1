// src/pages/DashboardPage.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const STATUS_COLORS = {
  'Open': '#3B82F6', 'Assigned': '#8B5CF6', 'In Progress': '#F59E0B',
  'Escalated': '#EF4444', 'Resolved': '#10B981', 'Closed': '#6B7280',
  'Pending Customer Response': '#F97316'
};
const PRIORITY_COLORS = { Critical: '#DC2626', High: '#EA580C', Medium: '#CA8A04', Low: '#16A34A' };

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get('/analytics/summary'), API.get('/analytics/trend')]).then(([s, t]) => {
      setSummary(s.data); setTrend(t.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const statCards = [
    { label: 'Total Tickets',   value: summary.total,       icon: '🎫', color: '#EFF6FF', iconBg: '#DBEAFE' },
    { label: 'Open',            value: summary.open,        icon: '📬', color: '#F0FDF4', iconBg: '#DCFCE7' },
    { label: 'In Progress',     value: summary.inProgress,  icon: '⚡', color: '#FFFBEB', iconBg: '#FEF3C7' },
    { label: 'Escalated',       value: summary.escalated,   icon: '🔺', color: '#FEF2F2', iconBg: '#FEE2E2' },
    { label: 'Resolved',        value: summary.resolved,    icon: '✅', color: '#F0FDF4', iconBg: '#DCFCE7' },
    { label: 'SLA Breached',    value: summary.breached,    icon: '⚠️', color: '#FFF7ED', iconBg: '#FED7AA' },
    { label: 'Avg Resolution',  value: `${summary.avgResolutionHours}h`, icon: '⏱️', color: '#F5F3FF', iconBg: '#EDE9FE' },
    { label: 'CSAT Score',      value: summary.avgCsat ? `${summary.avgCsat}★` : 'N/A', icon: '⭐', color: '#FEFCE8', iconBg: '#FEF9C3' },
  ];

  return (
    <div>
      {/* Welcome */}
      <div className="page-header">
        <div>
          <h1>Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p>Here's what's happening in your helpdesk today</p>
        </div>
        {['admin','supervisor','agent'].includes(user?.role) && (
          <button className="btn btn-primary" onClick={() => navigate('/tickets/new')}>+ New Ticket</button>
        )}
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {statCards.map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.iconBg}` }}>
            <div className="stat-icon" style={{ background: s.iconBg }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Trend */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Ticket Trend — Last 7 Days</span>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3B82F6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10B981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' }} />
                <Area type="monotone" dataKey="created"  stroke="#3B82F6" fill="url(#gCreated)"  strokeWidth={2} name="Created" />
                <Area type="monotone" dataKey="resolved" stroke="#10B981" fill="url(#gResolved)" strokeWidth={2} name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* By Status Pie */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Tickets by Status</span>
          </div>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={summary.byStatus.filter(s => s.count > 0)} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={45} outerRadius={70}>
                  {summary.byStatus.map(s => <Cell key={s.status} fill={STATUS_COLORS[s.status] || '#CBD5E1'} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {summary.byStatus.filter(s => s.count > 0).map(s => (
                <div key={s.status} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontSize: 12 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_COLORS[s.status] || '#CBD5E1', flexShrink: 0 }} />
                  <span style={{ flex: 1, color: 'var(--text-secondary)' }}>{s.status}</span>
                  <span style={{ fontWeight: 700 }}>{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid-2">
        {/* Recent */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Tickets</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tickets')}>View all →</button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {summary.recent.length === 0 ? (
              <div className="empty-state"><p>No tickets yet</p></div>
            ) : summary.recent.map(t => (
              <div key={t.id} onClick={() => navigate(`/tickets/${t.id}`)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.15s' }}
                onMouseOver={e => e.currentTarget.style.background='#FAFBFC'}
                onMouseOut={e => e.currentTarget.style.background='white'}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {t.id} · {t.customer} · {formatDistanceToNow(new Date(t.createdAt), { addSuffix: true })}
                  </div>
                </div>
                <StatusBadge status={t.status} />
                <PriorityBadge priority={t.priority} />
              </div>
            ))}
          </div>
        </div>

        {/* Agent Leaderboard or Category Breakdown */}
        {summary.agentStats ? (
          <div className="card">
            <div className="card-header"><span className="card-title">Agent Performance</span></div>
            <div className="card-body" style={{ padding: 0 }}>
              {summary.agentStats.map((a, i) => (
                <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: i < 3 ? ['#FFD700','#C0C0C0','#CD7F32'][i] : 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: i < 3 ? '#1A1A2E' : 'var(--text-muted)' }}>{i+1}</div>
                  <div className="user-avatar" style={{ width: 30, height: 30, fontSize: 11 }}>{a.avatar}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{a.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.open} open · {a.resolved} resolved</div>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--prodapt-red)' }}>{a.total}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="card-header"><span className="card-title">By Category</span></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={summary.byCat} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={130} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Bar dataKey="count" fill="#E8001D" radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

export function StatusBadge({ status }) {
  const map = {
    'Open': 'open', 'Assigned': 'assigned', 'In Progress': 'progress',
    'Escalated': 'escalated', 'Resolved': 'resolved', 'Closed': 'closed',
    'Pending Customer Response': 'pending'
  };
  return <span className={`badge badge-${map[status] || 'closed'}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge badge-${priority?.toLowerCase()}`}>{priority}</span>;
}
