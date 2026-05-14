import React, { useState, useEffect } from 'react';
import { analyticsAPI, aiAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, icon, color, sub }) => (
  <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', right: -10, top: -10, fontSize: 48, opacity: 0.07 }}>{icon}</div>
    <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 32, fontWeight: 700, color, fontFamily: 'var(--font-display)', lineHeight: 1 }}>{value ?? '—'}</div>
    {sub && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>{sub}</div>}
  </div>
);

export default function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  useEffect(() => {
    analyticsAPI.getDashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  const loadInsights = async () => {
    setInsightsLoading(true);
    try { setInsights(await aiAPI.insights()); }
    catch (e) { setInsights({ error: e.message }); }
    finally { setInsightsLoading(false); }
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--text2)' }}>Loading dashboard...</div>;
  if (!data) return null;

  const { summary, byStatus, byPriority, byCategory, recentActivity } = data;

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text)', marginBottom: 4 }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>Here's what's happening with your support queue today.</p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Tickets" value={summary.total} icon="📋" color="var(--primary)" />
        <StatCard label="Open" value={summary.open} icon="🔓" color="#D97706" sub="Awaiting assignment" />
        <StatCard label="In Progress" value={summary.inProgress} icon="⚙️" color="#0284C7" />
        <StatCard label="Resolved" value={summary.resolved} icon="✅" color="var(--success)" />
        <StatCard label="Escalated" value={summary.escalated} icon="⚡" color="var(--escalated)" sub="Needs attention" />
        <StatCard label="SLA Breached" value={summary.slaBreached} icon="⏰" color="var(--danger)" sub="Overdue" />
        {summary.avgRating && <StatCard label="Avg. CSAT" value={`${summary.avgRating}★`} icon="⭐" color="var(--warning)" />}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* By Status */}
        <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text)' }}>Tickets by Status</h3>
          {Object.entries(byStatus).map(([status, count]) => {
            const pct = Math.round((count / summary.total) * 100);
            const colors = { Open: '#F59E0B', Assigned: '#3B82F6', 'In Progress': '#0EA5E9', Escalated: '#8B5CF6', Resolved: '#22C55E', Closed: '#94A3B8' };
            const c = colors[status] || '#94A3B8';
            return (
              <div key={status} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, color: 'var(--text2)' }}>{status}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{count}</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: 'var(--bg)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: c, borderRadius: 3, transition: 'width 0.5s' }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* By Priority */}
        <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text)' }}>Tickets by Priority</h3>
          {['Critical', 'High', 'Medium', 'Low'].map(p => {
            const count = byPriority[p] || 0;
            const pct = Math.round((count / summary.total) * 100);
            const colors = { Critical: '#9D174D', High: '#DC2626', Medium: '#C2410C', Low: '#15803D' };
            return (
              <div key={p} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, color: 'var(--text2)' }}>{p}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{count}</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: 'var(--bg)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: colors[p], borderRadius: 3 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Recent Activity */}
        <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Recent Activity</h3>
          {recentActivity.length === 0 && <p style={{ color: 'var(--text3)', fontSize: 13 }}>No activity yet.</p>}
          {recentActivity.map((h, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12, paddingBottom: 12, borderBottom: i < recentActivity.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', marginTop: 5, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>
                  <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{h.complaintId}</span> — {h.note}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{h.updatedBy} · {new Date(h.updatedAt).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Top Categories + AI Insights */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Top Categories</h3>
            {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([cat, count]) => (
              <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>{cat}</span>
                <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 10 }}>{count}</span>
              </div>
            ))}
          </div>

          {(user?.role === 'admin' || user?.role === 'supervisor') && (
            <div style={{ background: 'linear-gradient(135deg, #0A1628, #0D2048)', borderRadius: 12, padding: 20, border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>◆ AI Insights</h3>
                <button onClick={loadInsights} disabled={insightsLoading} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#0056D2', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  {insightsLoading ? '⟳' : 'Generate'}
                </button>
              </div>
              {!insights && <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>Click Generate to get AI-powered insights from your ticket data.</p>}
              {insights?.error && <p style={{ color: '#FCA5A5', fontSize: 13 }}>Error: {insights.error}</p>}
              {insights?.insights && insights.insights.map((ins, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, padding: '8px 12px', background: 'rgba(255,255,255,0.06)', borderRadius: 8 }}>
                  <span style={{ color: '#FF6B35', fontSize: 14 }}>→</span>
                  <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{ins}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: 24, background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {(user?.role === 'customer') && <button onClick={() => onNavigate('new-complaint')} style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>+ New Ticket</button>}
          {(user?.role === 'customer') && <button onClick={() => onNavigate('my-complaints')} style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>View My Tickets</button>}
          {(user?.role !== 'customer') && <button onClick={() => onNavigate('complaints')} style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>View All Tickets</button>}
        </div>
      </div>
    </div>
  );
}
