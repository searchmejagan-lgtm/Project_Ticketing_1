// src/components/Layout.js
import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const NAV = [
  { path: '/dashboard', icon: '⊞',  label: 'Dashboard',  roles: ['admin','supervisor','agent','customer'] },
  { path: '/tickets',   icon: '🎫', label: 'Tickets',    roles: ['admin','supervisor','agent','customer'] },
  { path: '/analytics', icon: '📊', label: 'Analytics',  roles: ['admin','supervisor'] },
  { path: '/users',     icon: '👥', label: 'User Mgmt',  roles: ['admin'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [openCount, setOpenCount] = useState(0);

  useEffect(() => {
    API.get('/analytics/summary').then(r => {
      setOpenCount(r.data.open || 0);
    }).catch(() => {});
  }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const pageTitle = {
    '/dashboard': 'Dashboard',
    '/tickets':   'All Tickets',
    '/tickets/new': 'New Ticket',
    '/analytics': 'Analytics',
    '/users':     'User Management',
  }[location.pathname] || 'Helpdesk';

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">P</div>
          <div className="logo-text">
            <div className="brand">Prodapt</div>
            <div className="sub">HELPDESK 3.0</div>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Main Menu</div>
          {NAV.filter(n => n.roles.includes(user?.role)).map(n => (
            <NavLink key={n.path} to={n.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{n.icon}</span>
              {n.label}
              {n.path === '/tickets' && openCount > 0 && (
                <span className="nav-badge">{openCount}</span>
              )}
            </NavLink>
          ))}
        </div>

        {['admin','supervisor','agent'].includes(user?.role) && (
          <div className="sidebar-section">
            <div className="sidebar-section-label">Quick Actions</div>
            <div className="nav-item" onClick={() => navigate('/tickets/new')}>
              <span className="nav-icon">➕</span> New Ticket
            </div>
          </div>
        )}

        <div className="sidebar-bottom">
          <div className="user-card">
            <div className="user-avatar">{user?.avatar || user?.name?.[0]}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
            <button className="logout-btn" title="Logout" onClick={handleLogout}>⏻</button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">{pageTitle}</div>
          <div className="topbar-actions">
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            {['admin','supervisor','agent'].includes(user?.role) && (
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/tickets/new')}>
                + New Ticket
              </button>
            )}
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
