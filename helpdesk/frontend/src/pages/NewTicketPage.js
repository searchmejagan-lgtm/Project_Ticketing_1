// src/pages/NewTicketPage.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function NewTicketPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cats, setCats] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', categoryId: '', priority: 'Medium', tags: '', customerId: '' });
  const [submitting, setSubmitting] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  useEffect(() => {
    API.get('/users/categories').then(r => setCats(r.data));
    if (['admin','supervisor','agent'].includes(user?.role)) {
      API.get('/users?role=customer').then(r => setCustomers(r.data));
    }
  }, [user]);

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleAIClassify = async () => {
    if (!form.title || !form.description) return toast.error('Enter title and description first');
    setClassifying(true);
    try {
      const { data } = await API.post('/ai/classify', { title: form.title, description: form.description });
      setAiSuggestion(data);
      toast.success('AI classified your ticket!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'AI classification failed — check API key');
    } finally { setClassifying(false); }
  };

  const applyAISuggestion = () => {
    if (!aiSuggestion) return;
    setForm(f => ({ ...f, categoryId: aiSuggestion.categoryId, priority: aiSuggestion.priority }));
    setAiSuggestion(null);
    toast.success('Applied AI suggestions!');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title || !form.description || !form.categoryId) return toast.error('Please fill all required fields');
    setSubmitting(true);
    try {
      const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      if (user?.role !== 'customer' && form.customerId) payload.customerId = form.customerId;
      const { data } = await API.post('/complaints', payload);
      toast.success(`Ticket ${data.id} created!`);
      navigate(`/tickets/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create ticket');
    } finally { setSubmitting(false); }
  };

  return (
    <div style={{ maxWidth: 780, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>New Ticket</h1>
          <p>Submit a new customer complaint or service request</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/tickets')}>← Back</button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid-2">
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            <div className="card">
              <div className="card-header"><span className="card-title">Complaint Details</span></div>
              <div className="card-body">
                <div className="form-group">
                  <label className="form-label">Title / Summary <span className="req">*</span></label>
                  <input className="form-control" placeholder="Brief description of the issue" value={form.title} onChange={f('title')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Description <span className="req">*</span></label>
                  <textarea className="form-control" rows={5} placeholder="Describe the issue in detail — include any error messages, order numbers, dates, etc." value={form.description} onChange={f('description')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Tags</label>
                  <input className="form-control" placeholder="e.g. billing, urgent, portal (comma-separated)" value={form.tags} onChange={f('tags')} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="card-header"><span className="card-title">Classification</span></div>
              <div className="card-body">
                {/* AI Classify Button */}
                <div style={{ background: 'linear-gradient(135deg, #1A1A2E, #16213E)', borderRadius: 10, padding: 14, marginBottom: 16 }}>
                  <div style={{ color: 'white', fontSize: 13, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                    🤖 AI Auto-Classify
                    <span className="ai-tag">POWERED BY CLAUDE</span>
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 12 }}>
                    Let AI suggest category and priority based on your description
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleAIClassify} disabled={classifying}>
                    {classifying ? '🔄 Classifying…' : '✨ Auto-Classify'}
                  </button>
                  {aiSuggestion && (
                    <div style={{ marginTop: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: 10 }}>
                      <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 6 }}>AI Suggestion:</div>
                      <div style={{ color: 'white', fontSize: 13, marginBottom: 4 }}>📂 {aiSuggestion.categoryName}</div>
                      <div style={{ color: 'white', fontSize: 13, marginBottom: 4 }}>🔴 {aiSuggestion.priority} priority</div>
                      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 8 }}>{aiSuggestion.reason}</div>
                      <button type="button" className="btn btn-primary btn-sm" onClick={applyAISuggestion}>Apply →</button>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Category <span className="req">*</span></label>
                  <select className="form-control" value={form.categoryId} onChange={f('categoryId')} required>
                    <option value="">Select category…</option>
                    {cats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Priority <span className="req">*</span></label>
                  <select className="form-control" value={form.priority} onChange={f('priority')}>
                    {['Low','Medium','High','Critical'].map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>

                {['admin','supervisor','agent'].includes(user?.role) && customers.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Customer (optional)</label>
                    <select className="form-control" value={form.customerId} onChange={f('customerId')}>
                      <option value="">Submit as self</option>
                      {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
                    </select>
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}
              style={{ width: '100%', justifyContent: 'center' }}>
              {submitting ? '⏳ Submitting…' : '🎫 Submit Ticket'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
