import React from 'react';

const STATUS_COLORS = {
  'Open': { bg: '#FEF3C7', color: '#D97706', dot: '#F59E0B' },
  'Assigned': { bg: '#DBEAFE', color: '#2563EB', dot: '#3B82F6' },
  'In Progress': { bg: '#E0F2FE', color: '#0284C7', dot: '#0EA5E9' },
  'Pending Customer Response': { bg: '#FEF9C3', color: '#CA8A04', dot: '#EAB308' },
  'Escalated': { bg: '#F3E8FF', color: '#7C3AED', dot: '#8B5CF6' },
  'Resolved': { bg: '#DCFCE7', color: '#16A34A', dot: '#22C55E' },
  'Closed': { bg: '#F1F5F9', color: '#64748B', dot: '#94A3B8' },
};

const PRIORITY_COLORS = {
  'Low': { bg: '#F0FDF4', color: '#15803D' },
  'Medium': { bg: '#FFF7ED', color: '#C2410C' },
  'High': { bg: '#FEF2F2', color: '#DC2626' },
  'Critical': { bg: '#FDF2F8', color: '#9D174D' },
};

export function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || { bg: '#F1F5F9', color: '#64748B', dot: '#94A3B8' };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, backgroundColor: c.bg, color: c.color, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: c.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const c = PRIORITY_COLORS[priority] || { bg: '#F1F5F9', color: '#64748B' };
  const icons = { Critical: '🔴', High: '🟠', Medium: '🟡', Low: '🟢' };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 6, backgroundColor: c.bg, color: c.color, fontSize: 12, fontWeight: 600 }}>
      {icons[priority]} {priority}
    </span>
  );
}
