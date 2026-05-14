const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('hd_token');

const api = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...options.headers };
  const res = await fetch(`${BASE}${endpoint}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
};

export const authAPI = {
  login: (data) => api('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data) => api('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
};

export const complaintsAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api(`/complaints${q ? '?' + q : ''}`);
  },
  getOne: (id) => api(`/complaints/${id}`),
  create: (data) => api('/complaints', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => api(`/complaints/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  submitFeedback: (id, data) => api(`/complaints/${id}/feedback`, { method: 'POST', body: JSON.stringify(data) }),
};

export const usersAPI = {
  getAll: () => api('/users'),
  getAgents: () => api('/users/agents'),
  create: (data) => api('/users', { method: 'POST', body: JSON.stringify(data) }),
  toggle: (id) => api(`/users/${id}/toggle`, { method: 'PATCH' }),
};

export const analyticsAPI = {
  getDashboard: () => api('/analytics/dashboard'),
};

export const aiAPI = {
  suggestResolution: (complaintId) => api(`/ai/suggest-resolution/${complaintId}`, { method: 'POST' }),
  classify: (description) => api('/ai/classify', { method: 'POST', body: JSON.stringify({ description }) }),
  chat: (messages, complaintId) => api('/ai/chat', { method: 'POST', body: JSON.stringify({ messages, complaintId }) }),
  insights: () => api('/ai/insights'),
};

export const categoriesAPI = {
  getAll: () => api('/categories'),
};
