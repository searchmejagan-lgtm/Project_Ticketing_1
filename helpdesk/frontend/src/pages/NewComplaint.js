import React, { useState, useEffect } from 'react';
import { complaintsAPI, categoriesAPI, aiAPI } from '../utils/api';

export default function NewComplaint({ onSuccess, onBack }) {
  const [form, setForm] = useState({ categoryId: '', priority: '', description: '', contactEmail: '', contactPhone: '' });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  useEffect(() => { categoriesAPI.getAll().then(setCategories).catch(() => {}); }, []);

  const handleClassify = async () => {
    if (!form.description.trim() || form.description.length < 20) return;
    setClassifying(true);
    try {
      const result = await aiAPI.classify(form.description);
      setAiSuggestion(result);
      if (result.categoryId) setForm(f => ({ ...f, categoryId: result.categoryId, priority: result.priority || f.priority }));
    } catch (e) { console.error(e); }
    finally { setClassifying(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const ticket = await complaintsAPI.create(form);
      setSuccess(ticket);
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  if (success) {
    return (
      <div style={{ padding: 40, maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ fontSize: 60, marginBottom: 16 }}>✅</div>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, fontFamily: 'var(--font-display)' }}>Ticket Submitted!</h2>
        <p style={{ color: 'var(--text2)', marginBottom: 16 }}>Your ticket has been created successfully.</p>
        <div style={{ background: 'var(--primary-light)', border: '1px solid #BFDBFE', borderRadius: 12, padding: 20, marginBottom: 24 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>{success.id}</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>Your Ticket ID — Please save this for reference</div>
          <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text2)' }}>
            <strong>SLA Deadline:</strong> {new Date(success.slaDeadline).toLocaleString()}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button onClick={() => onSuccess(success.id)} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>View Ticket</button>
          <button onClick={onBack} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)', fontWeight: 600, cursor: 'pointer' }}>Submit Another</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 14, marginBottom: 12 }}>← Back</button>
        <h1 style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-display)' }}>Submit New Ticket</h1>
        <p style={{ color: 'var(--text2)', fontSize: 13 }}>Describe your issue and we'll get back to you within the SLA timeframe.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24 }}>
        <form onSubmit={handleSubmit}>
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 24, boxShadow: 'var(--shadow)', border: '1px solid var(--border)' }}>
            {/* Description */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text)' }}>Issue Description *</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Please describe your issue in detail..." rows={5} required
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, resize: 'vertical', outline: 'none', color: 'var(--text)', fontFamily: 'var(--font)' }} />
              <button type="button" onClick={handleClassify} disabled={classifying || form.description.length < 20}
                style={{ marginTop: 8, padding: '6px 14px', borderRadius: 6, border: 'none', background: classifying ? '#94A3B8' : '#0D2048', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                {classifying ? '◆ Analyzing...' : '◆ AI Auto-Classify'}
              </button>
            </div>

            {/* Category & Priority */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Category *</label>
                <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} required
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, color: 'var(--text)', outline: 'none', background: 'var(--surface)' }}>
                  <option value="">Select category...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Priority *</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} required
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, color: 'var(--text)', outline: 'none', background: 'var(--surface)' }}>
                  <option value="">Select priority...</option>
                  {['Low', 'Medium', 'High', 'Critical'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {/* Contact */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Contact Email</label>
                <input type="email" value={form.contactEmail} onChange={e => setForm({ ...form, contactEmail: e.target.value })} placeholder="Optional"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, color: 'var(--text)', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Phone Number</label>
                <input value={form.contactPhone} onChange={e => setForm({ ...form, contactPhone: e.target.value })} placeholder="Optional"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, color: 'var(--text)', outline: 'none' }} />
              </div>
            </div>

            {error && <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, padding: '10px 14px', color: '#DC2626', fontSize: 13, marginBottom: 16 }}>{error}</div>}

            <button type="submit" disabled={loading} style={{ padding: '12px 24px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', width: '100%' }}>
              {loading ? '⟳ Submitting...' : '→ Submit Ticket'}
            </button>
          </div>
        </form>

        {/* AI Suggestion Panel */}
        <div>
          {aiSuggestion && (
            <div style={{ background: 'linear-gradient(135deg, #0A1628, #0D2048)', borderRadius: 12, padding: 20, border: '1px solid rgba(255,255,255,0.1)' }}>
              <h3 style={{ color: '#fff', fontSize: 13, fontWeight: 700, marginBottom: 12 }}>◆ AI Analysis</h3>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Category</div>
                <div style={{ color: '#60A5FA', fontSize: 13, fontWeight: 600 }}>{aiSuggestion.category}</div>
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Priority</div>
                <div style={{ color: aiSuggestion.priority === 'Critical' ? '#F87171' : aiSuggestion.priority === 'High' ? '#FB923C' : '#FCD34D', fontSize: 13, fontWeight: 600 }}>{aiSuggestion.priority}</div>
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Sentiment</div>
                <div style={{ color: aiSuggestion.sentiment === 'very_negative' ? '#F87171' : 'rgba(255,255,255,0.7)', fontSize: 13 }}>{aiSuggestion.sentiment}</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 8, padding: 10 }}>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{aiSuggestion.summary}</div>
              </div>
            </div>
          )}

          {/* SLA Info */}
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', marginTop: aiSuggestion ? 16 : 0 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>📋 SLA Commitments</h3>
            {[['Critical', '4 hours', '#9D174D'], ['High', '24 hours', '#DC2626'], ['Medium', '72 hours', '#C2410C'], ['Low', '7 days', '#15803D']].map(([p, t, c]) => (
              <div key={p} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, padding: '6px 10px', borderRadius: 6, background: 'var(--bg)' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: c }}>{p}</span>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
