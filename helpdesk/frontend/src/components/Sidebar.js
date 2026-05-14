import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const NAV = {
  admin: [
    { key: 'dashboard', icon: '▦', label: 'Dashboard' },
    { key: 'complaints', icon: '◉', label: 'All Tickets' },
    { key: 'users', icon: '◎', label: 'User Management' },
    { key: 'analytics', icon: '◈', label: 'Analytics' },
    { key: 'ai-insights', icon: '◆', label: 'AI Insights' },
  ],
  supervisor: [
    { key: 'dashboard', icon: '▦', label: 'Dashboard' },
    { key: 'complaints', icon: '◉', label: 'All Tickets' },
    { key: 'escalations', icon: '⚡', label: 'Escalations' },
    { key: 'analytics', icon: '◈', label: 'Analytics' },
    { key: 'ai-insights', icon: '◆', label: 'AI Insights' },
  ],
  agent: [
    { key: 'dashboard', icon: '▦', label: 'Dashboard' },
    { key: 'complaints', icon: '◉', label: 'My Queue' },
    { key: 'all-complaints', icon: '○', label: 'All Tickets' },
  ],
  customer: [
    { key: 'dashboard', icon: '▦', label: 'My Dashboard' },
    { key: 'my-complaints', icon: '◉', label: 'My Tickets' },
    { key: 'new-complaint', icon: '+', label: 'New Ticket' },
  ],
};

const ROLE_COLORS = { admin: '#FF6B35', supervisor: '#8B5CF6', agent: '#0EA5E9', customer: '#22C55E' };

export default function Sidebar({ activePage, onNavigate }) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const navItems = NAV[user?.role] || [];
  const roleColor = ROLE_COLORS[user?.role] || '#FF6B35';

  return (
    <aside style={{
      width: collapsed ? 64 : 240, minHeight: '100vh', background: 'var(--sidebar-bg)',
      display: 'flex', flexDirection: 'column', transition: 'width 0.2s ease',
      position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100, overflow: 'hidden'
    }}>
      {/* Logo */}
      <div style={{ padding: collapsed ? '20px 16px' : '20px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${roleColor}, #0056D2)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🎯</div>
        {!collapsed && (
          <div>
            <div style={{ color: '#fff', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>Prodapt</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 500, letterSpacing: '0.1em' }}>HELPDESK 3.0</div>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 14, padding: 4, flexShrink: 0 }}>
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
        {navItems.map(item => {
          const isActive = activePage === item.key;
          return (
            <button key={item.key} onClick={() => onNavigate(item.key)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: collapsed ? '10px 16px' : '10px 12px', borderRadius: 8, border: 'none',
              background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
              color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
              fontSize: 14, fontWeight: isActive ? 600 : 400, cursor: 'pointer',
              marginBottom: 2, textAlign: 'left', transition: 'all 0.15s',
              borderLeft: isActive ? `3px solid ${roleColor}` : '3px solid transparent',
            }}>
              <span style={{ fontSize: 16, flexShrink: 0, width: 20, textAlign: 'center' }}>{item.icon}</span>
              {!collapsed && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* User Info */}
      <div style={{ padding: collapsed ? '12px 8px' : '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        {!collapsed && (
          <div style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: `linear-gradient(135deg, ${roleColor}, #0056D2)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                <div style={{ color: roleColor, fontSize: 11, fontWeight: 500, textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
            </div>
          </div>
        )}
        <button onClick={logout} style={{ width: '100%', padding: collapsed ? '8px' : '8px 12px', borderRadius: 8, border: 'none', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 8 }}>
          <span>⎋</span>
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
