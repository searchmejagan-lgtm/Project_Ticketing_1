import React, { useState, useEffect } from 'react';
import { complaintsAPI, usersAPI, aiAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';

const STATUSES = ['Open', 'Assigned', 'In Progress', 'Pending Customer Response', 'Escalated', 'Resolved', 'Closed'];

export default function ComplaintDetail({ id, onBack }) {
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updateForm, setUpdateForm] = useState({ status: '', assignedTo: '', note: '', resolution: '' });
  const [feedback, setFeedback] = useState({ rating: 5, comments: '' });
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await complaintsAPI.getOne(id);
      setComplaint(data);
      setUpdateForm({ status: data.status, assignedTo: data.assignedTo || '', note: '', resolution: data.resolution || '' });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    load();
    if (user.role !== 'customer') {
      usersAPI.getAgents().then(setAgents).catch(() => {});
    }
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const payload = { note: updateForm.note };
      if (updateForm.status && updateForm.status !== complaint.status) payload.status = updateForm.status;
      if (updateForm.assignedTo !== (complaint.assignedTo || '')) payload.assignedTo = updateForm.assignedTo || null;
      if (updateForm.resolution) payload.resolution = updateForm.resolution;
      await complaintsAPI.update(id, payload);
      await load();
    } catch (e) { alert(e.message); }
    finally { setUpdating(false); }
  };

  const handleFeedback = async () => {
    try {
      await complaintsAPI.submitFeedback(id, feedback);
      setFeedbackSubmitted(true);
      await load();
    } catch (e) { alert(e.message); }
  };

  const handleAISuggest = async () => {
    setAiLoading(true);
    try { setAiSuggestion(await aiAPI.suggestResolution(id)); }
    catch (e) { setAiSuggestion({ error: e.message }); }
    finally { setAiLoading(false); }
  };

  const applyAISuggestion = () => {
    if (aiSuggestion?.suggestion?.customerMessage) {
      setUpdateForm(f => ({ ...f, resolution: aiSuggestion.suggestion.customerMessage }));
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user', content: chatInput };
    const newMessages = [...chatMessages, userMsg];
    setChatMessages(newMessages);
    setChatInput('');
    setChatLoading(true);
    try {
      const res = await aiAPI.chat(newMessages.map(m => ({ role: m.role, content: m.content })), id);
      setChatMessages([...newMessages, { role: 'assistant', content: res.reply }]);
    } catch (e) {
      setChatMessages([...newMessages, { role: 'assistant', content: 'Sorry, AI assistant is unavailable.' }]);
    } finally { setChatLoading(false); }
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--text2)' }}>Loading ticket...</div>;
  if (!complaint) return <div style={{ padding: 40, color: 'var(--danger)' }}>Ticket not found.</div>;

  const canEdit = user.role === 'agent' || user.role === 'supervisor' || user.role === 'admin';
  const canFeedback = user.role === 'customer' && (complaint.status === 'Resolved') && !complaint.feedback;
  const slaStatus = new Date(complaint.slaDeadline) < new Date() ? 'breached' : 'ok';

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 14, marginBottom: 16 }}>← Back to Tickets</button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Main */}
        <div>
          {/* Ticket Header */}
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 24, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>{complaint.id}</h1>
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge priority={complaint.priority} />
                  {slaStatus === 'breached' && <span style={{ background: '#FEF2F2', color: 'var(--danger)', fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6, border: '1px solid #FECACA' }}>⏰ SLA BREACHED</span>}
                </div>
                <p style={{ color: 'var(--text)', fontSize: 15, lineHeight: 1.6 }}>{complaint.description}</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, background: 'var(--bg)', borderRadius: 8, padding: 16 }}>
              <div><div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Customer</div><div style={{ fontSize: 13, fontWeight: 600 }}>{complaint.customerName}</div></div>
              <div><div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Category</div><div style={{ fontSize: 13, fontWeight: 600 }}>{complaint.categoryName}</div></div>
              <div><div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Assigned To</div><div style={{ fontSize: 13, fontWeight: 600 }}>{complaint.assignedName || 'Unassigned'}</div></div>
              <div><div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Created</div><div style={{ fontSize: 13 }}>{new Date(complaint.createdAt).toLocaleString()}</div></div>
              <div><div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Updated</div><div style={{ fontSize: 13 }}>{new Date(complaint.updatedAt).toLocaleString()}</div></div>
              <div><div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>SLA Deadline</div><div style={{ fontSize: 13, color: slaStatus === 'breached' ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>{new Date(complaint.slaDeadline).toLocaleString()}</div></div>
            </div>

            {complaint.resolution && (
              <div style={{ marginTop: 16, background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>✅ Resolution</div>
                <p style={{ fontSize: 14, color: 'var(--text)' }}>{complaint.resolution}</p>
              </div>
            )}
          </div>

          {/* Activity Timeline */}
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 24, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>📋 Activity Timeline</h3>
            {complaint.history?.map((h, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--primary)', flexShrink: 0 }} />
                  {i < complaint.history.length - 1 && <div style={{ width: 2, flex: 1, background: 'var(--border)', minHeight: 20 }} />}
                </div>
                <div style={{ flex: 1, paddingBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{h.note}</div>
                  {h.oldStatus && h.newStatus && h.oldStatus !== h.newStatus && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <StatusBadge status={h.oldStatus} />
                      <span style={{ color: 'var(--text3)', fontSize: 12 }}>→</span>
                      <StatusBadge status={h.newStatus} />
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{h.updatedBy} · {new Date(h.updatedAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Feedback */}
          {canFeedback && !feedbackSubmitted && (
            <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 24, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>⭐ Rate Your Experience</h3>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                {[1, 2, 3, 4, 5].map(r => (
                  <button key={r} onClick={() => setFeedback(f => ({ ...f, rating: r }))} style={{ width: 42, height: 42, borderRadius: 8, border: 'none', background: feedback.rating >= r ? '#FBBF24' : 'var(--bg)', fontSize: 20, cursor: 'pointer', transition: 'all 0.1s' }}>★</button>
                ))}
              </div>
              <textarea value={feedback.comments} onChange={e => setFeedback(f => ({ ...f, comments: e.target.value }))} placeholder="Tell us about your experience..." rows={3}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, resize: 'none', marginBottom: 12, fontFamily: 'var(--font)' }} />
              <button onClick={handleFeedback} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'var(--success)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Submit Feedback</button>
            </div>
          )}
          {complaint.feedback && (
            <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>⭐ Customer Feedback: {'★'.repeat(complaint.feedback.rating)}</div>
              {complaint.feedback.comments && <p style={{ fontSize: 13, color: 'var(--text2)' }}>{complaint.feedback.comments}</p>}
            </div>
          )}
        </div>

        {/* Sidebar Actions */}
        <div>
          {/* Update Form */}
          {canEdit && (
            <form onSubmit={handleUpdate} style={{ background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)', marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Update Ticket</h3>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: 'var(--text2)' }}>Status</label>
                <select value={updateForm.status} onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13, color: 'var(--text)', outline: 'none', background: 'var(--surface)' }}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: 'var(--text2)' }}>Assign To</label>
                <select value={updateForm.assignedTo} onChange={e => setUpdateForm({ ...updateForm, assignedTo: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13, color: 'var(--text)', outline: 'none', background: 'var(--surface)' }}>
                  <option value="">Unassigned</option>
                  {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: 'var(--text2)' }}>Update Note</label>
                <textarea value={updateForm.note} onChange={e => setUpdateForm({ ...updateForm, note: e.target.value })} rows={3} placeholder="Add a note..." required
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13, resize: 'vertical', fontFamily: 'var(--font)' }} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: 'var(--text2)' }}>Resolution Details</label>
                <textarea value={updateForm.resolution} onChange={e => setUpdateForm({ ...updateForm, resolution: e.target.value })} rows={3} placeholder="Resolution message for customer..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13, resize: 'vertical', fontFamily: 'var(--font)' }} />
              </div>
              <button type="submit" disabled={updating} style={{ width: '100%', padding: '10px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>
                {updating ? 'Updating...' : '→ Update Ticket'}
              </button>
            </form>
          )}

          {/* AI Resolution Assistant */}
          {canEdit && (
            <div style={{ background: 'linear-gradient(135deg, #0A1628, #0D2048)', borderRadius: 12, padding: 20, border: '1px solid rgba(255,255,255,0.1)', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>◆ AI Resolution Assistant</h3>
                <button onClick={handleAISuggest} disabled={aiLoading} style={{ padding: '5px 10px', borderRadius: 6, border: 'none', background: '#FF6B35', color: '#fff', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                  {aiLoading ? '⟳' : 'Analyze'}
                </button>
              </div>
              {!aiSuggestion && <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>Click Analyze to get AI-powered resolution suggestions.</p>}
              {aiSuggestion?.error && <p style={{ color: '#FCA5A5', fontSize: 12 }}>⚠ {aiSuggestion.error}</p>}
              {aiSuggestion?.suggestion && (
                <div>
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Root Cause</div>
                    <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12, lineHeight: 1.5 }}>{aiSuggestion.suggestion.rootCause}</p>
                  </div>
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Steps</div>
                    {aiSuggestion.suggestion.steps?.map((s, i) => (
                      <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                        <span style={{ color: '#FF6B35', fontSize: 12 }}>{i + 1}.</span>
                        <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>{s}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={applyAISuggestion} style={{ width: '100%', padding: '7px', borderRadius: 6, border: 'none', background: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    Apply to Resolution Field
                  </button>
                </div>
              )}
            </div>
          )}

          {/* AI Chat */}
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 20, boxShadow: 'var(--shadow)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>💬 AI Support Chat</h3>
            <div style={{ height: 200, overflowY: 'auto', marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {chatMessages.length === 0 && <p style={{ color: 'var(--text3)', fontSize: 12, textAlign: 'center', marginTop: 40 }}>Ask anything about this ticket...</p>}
              {chatMessages.map((m, i) => (
                <div key={i} style={{ maxWidth: '85%', padding: '8px 12px', borderRadius: 10, fontSize: 12, lineHeight: 1.4, alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', background: m.role === 'user' ? 'var(--primary)' : 'var(--bg)', color: m.role === 'user' ? '#fff' : 'var(--text)' }}>
                  {m.content}
                </div>
              ))}
              {chatLoading && <div style={{ background: 'var(--bg)', padding: '8px 12px', borderRadius: 10, fontSize: 12, alignSelf: 'flex-start' }}>⟳ Thinking...</div>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChat()} placeholder="Ask AI assistant..." style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13, outline: 'none' }} />
              <button onClick={sendChat} disabled={chatLoading} style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
