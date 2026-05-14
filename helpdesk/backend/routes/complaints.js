const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { db, generateComplaintId, uuidv4 } = require('../db');

// Get all complaints (role-based filtering)
router.get('/', auth(), (req, res) => {
  let complaints = [...db.complaints];
  const { role, id } = req.user;

  if (role === 'customer') complaints = complaints.filter(c => c.customerId === id);
  else if (role === 'agent') complaints = complaints.filter(c => c.assignedTo === id || c.assignedTo === null);

  // Apply query filters
  const { status, priority, category, search } = req.query;
  if (status) complaints = complaints.filter(c => c.status === status);
  if (priority) complaints = complaints.filter(c => c.priority === priority);
  if (category) complaints = complaints.filter(c => c.categoryId === category);
  if (search) {
    const s = search.toLowerCase();
    complaints = complaints.filter(c =>
      c.id.toLowerCase().includes(s) ||
      c.description.toLowerCase().includes(s) ||
      c.customerName.toLowerCase().includes(s)
    );
  }

  complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(complaints);
});

// Get single complaint
router.get('/:id', auth(), (req, res) => {
  const complaint = db.complaints.find(c => c.id === req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  if (req.user.role === 'customer' && complaint.customerId !== req.user.id)
    return res.status(403).json({ message: 'Access denied' });

  const history = db.complaintHistory.filter(h => h.complaintId === complaint.id)
    .sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
  const feedbackItem = db.feedback.find(f => f.complaintId === complaint.id);
  res.json({ ...complaint, history, feedback: feedbackItem || null });
});

// Create complaint
router.post('/', auth(['customer', 'agent', 'admin']), (req, res) => {
  const { categoryId, priority, description, contactEmail, contactPhone } = req.body;
  if (!categoryId || !priority || !description) return res.status(400).json({ message: 'Required fields missing' });

  const category = db.categories.find(c => c.id === categoryId);
  if (!category) return res.status(400).json({ message: 'Invalid category' });

  // Calculate SLA based on priority
  const slaHours = { Critical: 4, High: 24, Medium: 72, Low: 168 };
  const slaMs = (slaHours[priority] || 72) * 3600000;
  const now = new Date();

  const complaint = {
    id: generateComplaintId(),
    customerId: req.user.id,
    customerName: req.user.name,
    customerEmail: contactEmail || req.user.email,
    customerPhone: contactPhone || '',
    categoryId,
    categoryName: category.name,
    priority,
    status: 'Open',
    description,
    assignedTo: null,
    assignedName: null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    slaDeadline: new Date(now.getTime() + slaMs).toISOString(),
    slaBreached: false,
    resolution: null,
    tags: []
  };

  db.complaints.push(complaint);
  db.complaintHistory.push({
    id: uuidv4(), complaintId: complaint.id,
    updatedBy: req.user.name, oldStatus: null, newStatus: 'Open',
    note: 'Complaint registered.', updatedAt: now.toISOString()
  });

  res.status(201).json(complaint);
});

// Update complaint (status, assignment, resolution)
router.patch('/:id', auth(['agent', 'supervisor', 'admin']), (req, res) => {
  const complaint = db.complaints.find(c => c.id === req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

  const { status, assignedTo, resolution, note, priority } = req.body;
  const oldStatus = complaint.status;
  const now = new Date().toISOString();

  if (status) complaint.status = status;
  if (priority) complaint.priority = priority;
  if (resolution) complaint.resolution = resolution;
  if (assignedTo !== undefined) {
    if (assignedTo === null) {
      complaint.assignedTo = null;
      complaint.assignedName = null;
    } else {
      const agent = db.users.find(u => u.id === assignedTo);
      if (agent) {
        complaint.assignedTo = agent.id;
        complaint.assignedName = agent.name;
        if (complaint.status === 'Open') complaint.status = 'Assigned';
      }
    }
  }

  // Check SLA breach
  complaint.slaBreached = new Date() > new Date(complaint.slaDeadline);
  complaint.updatedAt = now;

  if (status !== oldStatus || note) {
    db.complaintHistory.push({
      id: uuidv4(), complaintId: complaint.id,
      updatedBy: req.user.name, oldStatus, newStatus: complaint.status,
      note: note || `Status updated to ${complaint.status}`, updatedAt: now
    });
  }

  res.json(complaint);
});

// Submit feedback
router.post('/:id/feedback', auth(['customer']), (req, res) => {
  const complaint = db.complaints.find(c => c.id === req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  if (complaint.customerId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
  if (complaint.status !== 'Resolved' && complaint.status !== 'Closed')
    return res.status(400).json({ message: 'Can only submit feedback for resolved complaints' });

  const { rating, comments } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be 1-5' });

  const existing = db.feedback.find(f => f.complaintId === complaint.id);
  if (existing) return res.status(409).json({ message: 'Feedback already submitted' });

  const fb = { id: uuidv4(), complaintId: complaint.id, customerId: req.user.id, rating, comments, submittedAt: new Date().toISOString() };
  db.feedback.push(fb);
  if (complaint.status === 'Resolved') {
    complaint.status = 'Closed';
    complaint.updatedAt = new Date().toISOString();
    db.complaintHistory.push({
      id: uuidv4(), complaintId: complaint.id, updatedBy: req.user.name,
      oldStatus: 'Resolved', newStatus: 'Closed', note: 'Customer submitted feedback and closed ticket.', updatedAt: new Date().toISOString()
    });
  }
  res.status(201).json(fb);
});

module.exports = router;
