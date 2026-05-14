import React, { useState, useEffect } from 'react';
import { usersAPI } from '../utils/api';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'agent' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => { usersAPI.getAll().then(setUsers).catch(console.error).finally(() => setLoading(false)); };
  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await usersAPI.create(form);
      setShowForm(false);
      setForm({ name: '', email: '', password: '', role: 'agent' });
      load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleToggle = async (id) => {
    try { await usersAPI.toggle(id); load(); }
    catch (e) { alert(e.message); }
  };

  const ROLE_COLORS = { admin: '#FF6B35', supervisor: '#8B5CF6', agent: '#0EA5E9', customer: '#22C55E' };

  return (
    <div style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 4 }}>👤 User Management</h1>
          <p style={{ color: 'var(--text2)', fontSize: 13 }}>{users.length} users registered</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          {showForm ? '✕ Cancel' : '+ Add User'}
        </button>
      </div>

      {showForm && (
        <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 24, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Create New User</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Full Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="John Doe"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Email</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="user@example.com"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Password</label>
                <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Role</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none', background: 'var(--surface)' }}>
                  {['admin', 'supervisor', 'agent', 'customer'].map(r => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                </select>
              </div>
            </div>
            {error && <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, padding: '10px 14px', color: '#DC2626', fontSize: 13, marginBottom: 12 }}>{error}</div>}
            <button type="submit" disabled={saving} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
              {saving ? 'Creating...' : 'Create User'}
            </button>
          </form>
        </div>
      )}

      <div style={{ background: 'var(--surface)', borderRadius: 12, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 100px 80px 80px', gap: 0, background: 'var(--surface2)', borderBottom: '1px solid var(--border)', padding: '10px 16px' }}>
          {['Name', 'Email', 'Role', 'Status', 'Action'].map(h => (
            <div key={h} style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</div>
          ))}
        </div>
        {loading && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text2)' }}>Loading...</div>}
        {!loading && users.map((u, i) => (
          <div key={u.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 100px 80px 80px', gap: 0, padding: '12px 16px', borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'var(--surface)' : 'var(--surface2)', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: `linear-gradient(135deg, ${ROLE_COLORS[u.role] || '#94A3B8'}, #0056D2)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                {u.name.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{u.name}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>{u.email}</div>
            <div>
              <span style={{ fontSize: 12, fontWeight: 600, color: ROLE_COLORS[u.role] || '#94A3B8', background: `${ROLE_COLORS[u.role] || '#94A3B8'}22`, padding: '3px 10px', borderRadius: 20, textTransform: 'capitalize' }}>{u.role}</span>
            </div>
            <div>
              <span style={{ fontSize: 12, fontWeight: 600, color: u.active ? 'var(--success)' : 'var(--danger)', background: u.active ? '#DCFCE7' : '#FEE2E2', padding: '3px 10px', borderRadius: 20 }}>
                {u.active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div>
              <button onClick={() => handleToggle(u.id)} style={{ padding: '5px 10px', borderRadius: 6, border: `1px solid ${u.active ? 'var(--danger)' : 'var(--success)'}`, color: u.active ? 'var(--danger)' : 'var(--success)', background: 'transparent', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                {u.active ? 'Disable' : 'Enable'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
