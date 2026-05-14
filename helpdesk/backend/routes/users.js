const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const auth = require('../middleware/auth');
const { db } = require('../db');

// Get all users (admin only)
router.get('/', auth(['admin']), (req, res) => {
  const users = db.users.map(({ password, ...u }) => u);
  res.json(users);
});

// Get agents list (for assignment)
router.get('/agents', auth(['admin', 'supervisor']), (req, res) => {
  const agents = db.users.filter(u => u.role === 'agent' && u.active).map(({ password, ...u }) => u);
  res.json(agents);
});

// Create user (admin)
router.post('/', auth(['admin']), async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) return res.status(400).json({ message: 'All fields required' });
  if (db.users.find(u => u.email.toLowerCase() === email.toLowerCase()))
    return res.status(409).json({ message: 'Email already exists' });
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), name, email, password: hashed, role, createdAt: new Date().toISOString(), active: true };
  db.users.push(user);
  const { password: _, ...userOut } = user;
  res.status(201).json(userOut);
});

// Toggle user active status
router.patch('/:id/toggle', auth(['admin']), (req, res) => {
  const user = db.users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.active = !user.active;
  const { password, ...out } = user;
  res.json(out);
});

// Get categories
router.get('/categories', auth(), (req, res) => res.json(db.categories));

module.exports = router;
