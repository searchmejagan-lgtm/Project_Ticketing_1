// src/pages/TicketDetailPage.js
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from './DashboardPage';

const STATUSES  = ['Open','Assigned','In Progress','Pending Customer Response','Escalated','Resolved','Closed'];
const PRIORITIES = ['Low','Medium','High','Critical'];

export default function TicketDetailPage() {
  const { id }  = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket]         = useState(null);
  const [agents, setAgents]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [comment, setComment]       = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [editPriority, setEditPriority] = useState('');
  const [editAgent, setEditAgent]   = useState('');
  const [aiMessages, setAiMessages] = useState([{ role: 'assistant', content: `Hi! I'm HelpBot. Ask me anything about ticket **${id}** or how to resolve it.` }]);
  const [aiInput, setAiInput]       = useState('');
  const [aiLoading, setAiLoading]   = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [analyzing, setAnalyzing]   = useState(false);
  const [suggResponse, setSuggResponse] = useState('');
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [feedback, setFeedback]     = useState({ rating: 5, comment: '' });
  const aiChatRef = useRef(null);

  const reload = () => {
    API.get(`/complaints/${id}`).then(r => {
      setTicket(r.data);
      setEditStatus(r.data.status);
      setEditPriority(r.data.priority);
      setEditAgent(r.data.assignedTo || '');
    });
  };

  useEffect(() => {
    Promise.all([
      API.get(`/complaints/${id}`),
      API.get('/users?role=agent'),
    ]).then(([t, a]) => {
      setTicket(t.data);
      setAgents(a.data);
      setEditStatus(t.data.status);
      setEditPriority(t.data.priority);
      setEditAgent(t.data.assignedTo || '');
    }).catch(() => navigate('/tickets')).finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => { if (aiChatRef.current) aiChatRef.current.scrollTop = aiChatRef.current.scrollHeight; }, [aiMessages]);

  const canEdit = ['admin','supervisor','agent'].includes(user?.role);

  const handleUpdate = async () => {
    try {
      const payload = {};
      if (editStatus !== ticket.status) payload.status = editStatus;
      if (editPriority !== ticket.priority) payload.priority = editPriority;
      if (editAgent !== (ticket.assignedTo || '')) payload.assignedTo = editAgent || null;
      if (!Object.keys(payload).length) return toast('No changes made');
      await API.patch(`/complaints/${id}`, payload);
      toast.success('Ticket updated');
      reload();
    } catch (err) { toast.error(err.response?.data?.error || 'Update failed'); }
  };

  const handleComment = async e => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await API.post(`/complaints/${id}/comments`, { text: comment, isInternal });
      toast.success('Comment added');
      setComment(''); reload();
    } catch (err) { toast.error('Failed to add comment'); }
    finally { setSubmitting(false); }
  };

  const handleFeedback = async e => {
    e.preventDefault();
    try {
      await API.post(`/complaints/${id}/feedback`, feedback);
      toast.success('Thank you for your feedback!');
      reload();
    } catch (err) { toast.error(err.response?.data?.error || 'Feedback failed'); }
  };

  const handleSuggestResponse = async () => {
    setLoadingSuggest(true);
    try {
      const { data } = await API.post(`/ai/suggest-response/${id}`);
      setSuggResponse(data.suggestion);
    } catch (err) { toast.error(err.response?.data?.error || 'AI not available — check API key'); }
    finally { setLoadingSuggest(false); }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const { data } = await API.post(`/ai/analyze/${id}`);
      setAiAnalysis(data.analysis);
    } catch (err) { toast.error(err.response?.data?.error || 'Analysis failed'); }
    finally { setAnalyzing(false); }
  };

  const handleAiChat = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const userMsg = { role: 'user', content: aiInput };
    const newMessages = [...aiMessages, userMsg];
    setAiMessages(newMessages);
    setAiInput('');
    setAiLoading(true);
    try {
      const { data } = await API.post('/ai/chat', {
        messages: newMessages.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.content })),
        ticketId: id,
      });
      setAiMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch { setAiMessages(prev => [...prev, { role: 'assistant', content: '⚠️ AI unavailable. Please check your ANTHROPIC_API_KEY.' }]); }
    finally { setAiLoading(false); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!ticket)  return null;

  const slaStatus = ticket.slaStatus;
  const slaColor  = { 'Breached': 'var(--priority-critical)', 'At Risk': 'var(--priority-medium)', 'On Track': 'var(--priority-low)', 'Met': 'var(--status-resolved)' }[slaStatus] || 'var(--text-muted)';

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tickets')}>← Back</button>
            <span style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--prodapt-red)', fontSize: 16 }}>{ticket.id}</span>
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
          <h1 style={{ fontSize: 20 }}>{ticket.title}</h1>
          <p>{ticket.category?.icon} {ticket.category?.name} · Opened {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}</p>
        </div>
      </div>

      <div className="ticket-grid">
        {/* Left: Main Content */}
        <div>
          {/* Description */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header"><span className="card-title">📋 Description</span></div>
            <div className="card-body">
              <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-primary)' }}>{ticket.description}</p>
              {ticket.tags?.length > 0 && (
                <div style={{ marginTop: 12 }}>{ticket.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
              )}
            </div>
          </div>

          {/* AI Analysis */}
          {canEdit && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <span className="card-title">🤖 AI Analysis <span className="ai-tag" style={{ background: '#FEF2F2', color: '#DC2626' }}>CLAUDE</span></span>
                <button className="btn btn-sm" style={{ background: '#1A1A2E', color: 'white' }} onClick={handleAnalyze} disabled={analyzing}>
                  {analyzing ? '🔄 Analyzing…' : '✨ Analyze Ticket'}
                </button>
              </div>
              {aiAnalysis && (
                <div className="card-body">
                  <div className="grid-2" style={{ gap: 12 }}>
                    <div style={{ background: '#F8FAFC', borderRadius: 8, padding: 12, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Summary</div>
                      <div style={{ fontSize: 13 }}>{aiAnalysis.summary}</div>
                    </div>
                    <div style={{ background: '#F8FAFC', borderRadius: 8, padding: 12, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Root Cause</div>
                      <div style={{ fontSize: 13 }}>{aiAnalysis.rootCause}</div>
                    </div>
                  </div>
                  {aiAnalysis.suggestedActions && (
                    <div style={{ marginTop: 12, background: '#ECFDF5', borderRadius: 8, padding: 12, border: '1px solid #A7F3D0' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#065F46', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Suggested Actions</div>
                      {aiAnalysis.suggestedActions.map((a, i) => (
                        <div key={i} style={{ fontSize: 13, color: '#065F46', display: 'flex', gap: 8, marginBottom: 4 }}>
                          <span>✓</span><span>{a}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="grid-2" style={{ gap: 12, marginTop: 12 }}>
                    {aiAnalysis.sentiment && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>😶 Sentiment: <strong>{aiAnalysis.sentiment}</strong></div>}
                    {aiAnalysis.estimated_resolution && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>⏱️ Est. Resolution: <strong>{aiAnalysis.estimated_resolution}</strong></div>}
                    {aiAnalysis.priority_recommendation && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>🔴 Priority: <strong>{aiAnalysis.priority_recommendation}</strong></div>}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Comments */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header"><span className="card-title">💬 Comments ({ticket.comments?.length || 0})</span></div>
            <div className="card-body">
              {ticket.comments?.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No comments yet.</p>}
              {ticket.comments?.map(c => {
                const u = c.user || {};
                return (
                  <div key={c.id} className={`comment ${c.isInternal ? 'internal' : ''}`}>
                    <div className="comment-avatar">{u.avatar || '?'}</div>
                    <div style={{ flex: 1 }}>
                      <div className="comment-body">
                        {c.isInternal && <span style={{ fontSize: 10, background: '#FDE68A', color: '#92400E', padding: '1px 6px', borderRadius: 4, fontWeight: 700, marginBottom: 4, display: 'inline-block' }}>INTERNAL</span>}
                        <p style={{ fontSize: 13 }}>{c.text}</p>
                      </div>
                      <div className="comment-meta">{u.name || 'User'} · {u.role} · {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</div>
                    </div>
                  </div>
                );
              })}

              {/* Suggest Response */}
              {canEdit && (
                <div style={{ marginTop: 12, marginBottom: 12 }}>
                  <button className="btn btn-ghost btn-sm" onClick={handleSuggestResponse} disabled={loadingSuggest}>
                    {loadingSuggest ? '🔄 Generating…' : '✨ AI: Suggest Response'}
                  </button>
                  {suggResponse && (
                    <div style={{ marginTop: 8, background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 8, padding: 12 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#0369A1', marginBottom: 6 }}>AI SUGGESTED RESPONSE</div>
                      <p style={{ fontSize: 13, color: '#0F172A' }}>{suggResponse}</p>
                      <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }} onClick={() => { setComment(suggResponse); setSuggResponse(''); }}>
                        Use This →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Add Comment */}
              <hr className="divider" />
              <form onSubmit={handleComment}>
                <div className="form-group">
                  <label className="form-label">Add Comment</label>
                  <textarea className="form-control" rows={3} placeholder="Write your comment…"
                    value={comment} onChange={e => setComment(e.target.value)} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {canEdit && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                      <input type="checkbox" checked={isInternal} onChange={e => setIsInternal(e.target.checked)} />
                      Internal note (agents only)
                    </label>
                  )}
                  <button className="btn btn-primary btn-sm ml-auto" type="submit" disabled={submitting || !comment.trim()}>
                    {submitting ? 'Posting…' : 'Post Comment'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Feedback form for customers on resolved tickets */}
          {user?.role === 'customer' && ['Resolved','Closed'].includes(ticket.status) && !ticket.feedback && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header"><span className="card-title">⭐ Your Feedback</span></div>
              <div className="card-body">
                <form onSubmit={handleFeedback}>
                  <div className="form-group">
                    <label className="form-label">Rating</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {[1,2,3,4,5].map(n => (
                        <button key={n} type="button" onClick={() => setFeedback(f => ({ ...f, rating: n }))}
                          style={{ width: 36, height: 36, borderRadius: 8, border: '2px solid', background: feedback.rating >= n ? '#FEF3C7' : 'white', borderColor: feedback.rating >= n ? '#F59E0B' : 'var(--border)', cursor: 'pointer', fontSize: 18, transition: 'all 0.15s' }}>
                          ⭐
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comment (optional)</label>
                    <textarea className="form-control" rows={2} placeholder="How did we do?" value={feedback.comment} onChange={e => setFeedback(f => ({ ...f, comment: e.target.value }))} />
                  </div>
                  <button className="btn btn-primary btn-sm" type="submit">Submit Feedback</button>
                </form>
              </div>
            </div>
          )}
          {ticket.feedback && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header"><span className="card-title">⭐ Customer Feedback</span></div>
              <div className="card-body">
                <div style={{ fontSize: 24, marginBottom: 6 }}>{'⭐'.repeat(ticket.feedback.rating)}</div>
                {ticket.feedback.comment && <p style={{ fontSize: 13 }}>{ticket.feedback.comment}</p>}
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{format(new Date(ticket.feedback.submittedAt), 'PPp')}</div>
              </div>
            </div>
          )}

          {/* History */}
          <div className="card">
            <div className="card-header"><span className="card-title">📜 Activity History</span></div>
            <div className="card-body">
              <ul className="timeline">
                {[...ticket.history].reverse().map(h => {
                  const u = h.user || {};
                  return (
                    <li key={h.id} className="timeline-item">
                      <div className="tl-action">{h.action}</div>
                      <div className="tl-note">{h.note}</div>
                      <div className="tl-time">by {u.name || 'System'} · {formatDistanceToNow(new Date(h.timestamp), { addSuffix: true })}</div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Sidebar */}
        <div>
          {/* Ticket Info */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header"><span className="card-title">Ticket Info</span></div>
            <div className="card-body" style={{ padding: '12px 20px' }}>
              {[
                ['Ticket ID', <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--prodapt-red)' }}>{ticket.id}</span>],
                ['Customer', ticket.customer?.name],
                ['Email', <span style={{ fontSize: 12 }}>{ticket.customer?.email}</span>],
                ['Category', `${ticket.category?.icon} ${ticket.category?.name}`],
                ['Created', format(new Date(ticket.createdAt), 'PPp')],
                ['Last Updated', formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })],
                ['SLA Deadline', ticket.slaDeadline ? format(new Date(ticket.slaDeadline), 'PPp') : 'N/A'],
                ['SLA Status', <span style={{ fontWeight: 700, color: slaColor }}>{slaStatus}</span>],
              ].map(([label, val]) => (
                <div key={label} className="info-row">
                  <span className="info-label">{label}</span>
                  <span style={{ fontSize: 13 }}>{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Edit Panel (agents+) */}
          {canEdit && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header"><span className="card-title">✏️ Update Ticket</span></div>
              <div className="card-body">
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-control" value={editPriority} onChange={e => setEditPriority(e.target.value)}>
                    {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned Agent</label>
                  <select className="form-control" value={editAgent} onChange={e => setEditAgent(e.target.value)}>
                    <option value="">Unassigned</option>
                    {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleUpdate}>
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {/* AI HelpBot Chat */}
          <div className="ai-panel">
            <h3>🤖 HelpBot <span className="ai-tag">AI</span></h3>
            <div className="ai-chat" ref={aiChatRef}>
              {aiMessages.map((m, i) => (
                <div key={i} className={`ai-msg ${m.role === 'user' ? 'user' : 'bot'}`}>
                  {m.role === 'user' && <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: 4 }}>You:</span>}
                  {m.content}
                </div>
              ))}
              {aiLoading && <div className="ai-msg bot" style={{ opacity: 0.6 }}>Thinking…</div>}
            </div>
            <div className="ai-input-row">
              <input className="ai-input" placeholder="Ask about this ticket…" value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleAiChat()} />
              <button className="ai-send" onClick={handleAiChat} disabled={aiLoading || !aiInput.trim()}>→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
