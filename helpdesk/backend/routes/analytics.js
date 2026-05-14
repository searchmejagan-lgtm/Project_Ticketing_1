const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { db } = require('../db');

router.get('/dashboard', auth(), (req, res) => {
  const complaints = db.complaints;
  const now = new Date();

  const byStatus = {};
  const byPriority = {};
  const byCategory = {};
  let totalResolved = 0;
  let totalSLABreached = 0;

  complaints.forEach(c => {
    byStatus[c.status] = (byStatus[c.status] || 0) + 1;
    byPriority[c.priority] = (byPriority[c.priority] || 0) + 1;
    byCategory[c.categoryName] = (byCategory[c.categoryName] || 0) + 1;
    if (c.status === 'Resolved' || c.status === 'Closed') totalResolved++;
    if (c.slaBreached || new Date(c.slaDeadline) < now) totalSLABreached++;
  });

  const avgRating = db.feedback.length
    ? (db.feedback.reduce((s, f) => s + f.rating, 0) / db.feedback.length).toFixed(1)
    : null;

  // Recent activity
  const recentHistory = db.complaintHistory
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 10);

  res.json({
    summary: {
      total: complaints.length,
      open: byStatus['Open'] || 0,
      inProgress: byStatus['In Progress'] || 0,
      resolved: totalResolved,
      escalated: byStatus['Escalated'] || 0,
      slaBreached: totalSLABreached,
      avgRating
    },
    byStatus,
    byPriority,
    byCategory,
    recentActivity: recentHistory
  });
});

module.exports = router;
