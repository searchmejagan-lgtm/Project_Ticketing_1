// src/pages/RegisterPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-mark">P</div>
          <div>
            <h1>Prodapt</h1>
            <p>Helpdesk 3.0 — Register</p>
          </div>
        </div>
        <h2>Create Account</h2>
        <p className="subtitle">Register to submit and track your complaints</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name <span className="req">*</span></label>
            <input className="form-control" placeholder="John Smith" value={form.name} onChange={f('name')} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address <span className="req">*</span></label>
            <input className="form-control" type="email" placeholder="you@example.com" value={form.email} onChange={f('email')} required />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Password <span className="req">*</span></label>
              <input className="form-control" type="password" placeholder="••••••••" value={form.password} onChange={f('password')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-control" type="password" placeholder="••••••••" value={form.confirm} onChange={f('confirm')} required />
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>
        <div className="auth-divider"><span>already have an account?</span></div>
        <Link to="/login" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
          Sign In
        </Link>
      </div>
    </div>
  );
}
