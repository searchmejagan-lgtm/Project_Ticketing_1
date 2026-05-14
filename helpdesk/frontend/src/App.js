import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ComplaintList from './pages/ComplaintList';
import ComplaintDetail from './pages/ComplaintDetail';
import NewComplaint from './pages/NewComplaint';
import UserManagement from './pages/UserManagement';
import Sidebar from './components/Sidebar';

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [selectedId, setSelectedId] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0A1628' }}>
      <div style={{ color: '#fff', fontSize: 18, fontFamily: 'var(--font-display)' }}>⟳ Loading...</div>
    </div>
  );

  if (!user) return <LoginPage />;

  const navigate = (p) => { setPage(p); setSelectedId(null); };
  const viewComplaint = (id) => { setSelectedId(id); setPage('complaint-detail'); };

  const SIDEBAR_WIDTH = 240;

  const renderContent = () => {
    if (page === 'complaint-detail' && selectedId) {
      return <ComplaintDetail id={selectedId} onBack={() => navigate(user.role === 'customer' ? 'my-complaints' : 'complaints')} />;
    }
    if (page === 'new-complaint') {
      return <NewComplaint onSuccess={id => viewComplaint(id)} onBack={() => navigate('new-complaint')} />;
    }
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={navigate} />;
      case 'complaints':
      case 'all-complaints': return <ComplaintList onView={viewComplaint} onNew={() => navigate('new-complaint')} />;
      case 'my-complaints': return <ComplaintList onView={viewComplaint} onNew={() => navigate('new-complaint')} />;
      case 'escalations': return <ComplaintList onView={viewComplaint} filterEscalated />;
      case 'users': return <UserManagement />;
      case 'analytics':
      case 'ai-insights': return (
        <div style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 8 }}>◈ Analytics</h1>
          <p style={{ color: 'var(--text2)', marginBottom: 24 }}>Use the Dashboard for full metrics and AI Insights.</p>
          <button onClick={() => navigate('dashboard')} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>→ Go to Dashboard</button>
        </div>
      );
      default: return <Dashboard onNavigate={navigate} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar activePage={page} onNavigate={navigate} />
      <main style={{ marginLeft: SIDEBAR_WIDTH, flex: 1, minHeight: '100vh', overflow: 'auto', background: 'var(--bg)' }}>
        {/* Top Bar */}
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--text3)' }}>Prodapt Helpdesk</span>
            <span style={{ fontSize: 13, color: 'var(--text3)' }}>/</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>{page.replace('-', ' ')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {(user.role === 'customer') && (
              <button onClick={() => navigate('new-complaint')} style={{ padding: '7px 14px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>+ New Ticket</button>
            )}
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>{user.name}</span>
              <span style={{ color: 'var(--text3)', marginLeft: 6, fontSize: 12, textTransform: 'capitalize' }}>{user.role}</span>
            </div>
          </div>
        </div>
        <div style={{ minHeight: 'calc(100vh - 56px)' }}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return <AuthProvider><AppContent /></AuthProvider>;
}
