// data/store.js - In-memory data store (replace with DB in production)
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const SALT = bcrypt.genSaltSync(10);

const users = [
  { id: 'u1', name: 'Admin User',      email: 'admin@prodapt.com',    password: bcrypt.hashSync('admin123', SALT),   role: 'admin',     avatar: 'AU', department: 'IT' },
  { id: 'u2', name: 'Raj Kumar',       email: 'raj@prodapt.com',      password: bcrypt.hashSync('agent123', SALT),   role: 'agent',     avatar: 'RK', department: 'Support' },
  { id: 'u3', name: 'Priya Singh',     email: 'priya@prodapt.com',    password: bcrypt.hashSync('agent123', SALT),   role: 'agent',     avatar: 'PS', department: 'Support' },
  { id: 'u4', name: 'Vikram Nair',     email: 'vikram@prodapt.com',   password: bcrypt.hashSync('super123', SALT),   role: 'supervisor',avatar: 'VN', department: 'Operations' },
  { id: 'u5', name: 'Aisha Patel',     email: 'aisha@prodapt.com',    password: bcrypt.hashSync('super123', SALT),   role: 'supervisor',avatar: 'AP', department: 'Operations' },
  { id: 'u6', name: 'John Customer',   email: 'john@example.com',     password: bcrypt.hashSync('cust123', SALT),    role: 'customer',  avatar: 'JC', department: 'External' },
  { id: 'u7', name: 'Sarah Wilson',    email: 'sarah@example.com',    password: bcrypt.hashSync('cust123', SALT),    role: 'customer',  avatar: 'SW', department: 'External' },
];

const categories = [
  { id: 'cat1', name: 'Billing Issues',              icon: '💳', slaHours: 24 },
  { id: 'cat2', name: 'Service Disruption',           icon: '⚡', slaHours: 4  },
  { id: 'cat3', name: 'Product Defects',              icon: '🔧', slaHours: 48 },
  { id: 'cat4', name: 'Technical Problems',           icon: '💻', slaHours: 8  },
  { id: 'cat5', name: 'Delivery Delays',              icon: '🚚', slaHours: 12 },
  { id: 'cat6', name: 'Account Issues',               icon: '👤', slaHours: 24 },
  { id: 'cat7', name: 'Customer Service Complaints',  icon: '🎧', slaHours: 48 },
];

const now = Date.now();
const complaints = [
  {
    id: 'TKT-1001', customerId: 'u6', assignedTo: 'u2', categoryId: 'cat1',
    title: 'Wrong charge on invoice #INV-8823',
    description: 'I was charged $150 more than expected on my last invoice. Please investigate and issue a refund.',
    priority: 'High', status: 'In Progress',
    createdAt: new Date(now - 86400000 * 3).toISOString(),
    updatedAt: new Date(now - 86400000 * 1).toISOString(),
    slaDeadline: new Date(now - 86400000 * 2).toISOString(),
    tags: ['billing', 'refund'],
    history: [
      { id: uuidv4(), action: 'Created',  by: 'u6', note: 'Ticket created by customer', timestamp: new Date(now - 86400000*3).toISOString() },
      { id: uuidv4(), action: 'Assigned', by: 'u4', note: 'Assigned to Raj Kumar',       timestamp: new Date(now - 86400000*2.5).toISOString() },
      { id: uuidv4(), action: 'Status Changed', by: 'u2', note: 'Started investigation', timestamp: new Date(now - 86400000*1).toISOString() },
    ],
    comments: [
      { id: uuidv4(), userId: 'u2', text: 'Hi John, I am reviewing your invoice. Will update you shortly.', createdAt: new Date(now - 86400000*1).toISOString(), isInternal: false },
    ],
    feedback: null,
  },
  {
    id: 'TKT-1002', customerId: 'u7', assignedTo: 'u3', categoryId: 'cat2',
    title: 'Network outage in sector B for 6+ hours',
    description: 'Our entire office sector B has no internet connectivity since 9 AM. Affecting 50+ employees.',
    priority: 'Critical', status: 'Escalated',
    createdAt: new Date(now - 86400000 * 1).toISOString(),
    updatedAt: new Date(now - 3600000 * 2).toISOString(),
    slaDeadline: new Date(now - 3600000 * 5).toISOString(),
    tags: ['network', 'outage', 'urgent'],
    history: [
      { id: uuidv4(), action: 'Created',   by: 'u7',  note: 'Ticket created by customer',   timestamp: new Date(now - 86400000*1).toISOString() },
      { id: uuidv4(), action: 'Escalated', by: 'u4',  note: 'SLA breach - escalated to supervisor', timestamp: new Date(now - 3600000*6).toISOString() },
    ],
    comments: [],
    feedback: null,
  },
  {
    id: 'TKT-1003', customerId: 'u6', assignedTo: 'u2', categoryId: 'cat4',
    title: 'Cannot login to customer portal',
    description: 'Getting "invalid credentials" error even with correct password. Tried reset multiple times.',
    priority: 'Medium', status: 'Resolved',
    createdAt: new Date(now - 86400000 * 7).toISOString(),
    updatedAt: new Date(now - 86400000 * 5).toISOString(),
    slaDeadline: new Date(now - 86400000 * 6).toISOString(),
    tags: ['login', 'portal'],
    history: [
      { id: uuidv4(), action: 'Created',  by: 'u6', note: 'Ticket created', timestamp: new Date(now - 86400000*7).toISOString() },
      { id: uuidv4(), action: 'Resolved', by: 'u2', note: 'Reset user session and cleared cache. Issue fixed.', timestamp: new Date(now - 86400000*5).toISOString() },
    ],
    comments: [
      { id: uuidv4(), userId: 'u2', text: 'Issue resolved. Your account session was corrupted. Please try logging in now.', createdAt: new Date(now - 86400000*5).toISOString(), isInternal: false },
    ],
    feedback: { rating: 5, comment: 'Very fast resolution, thank you!', submittedAt: new Date(now - 86400000*4).toISOString() },
  },
  {
    id: 'TKT-1004', customerId: 'u7', assignedTo: null, categoryId: 'cat5',
    title: 'Order #ORD-5567 delayed by 2 weeks',
    description: 'My order was supposed to arrive on the 1st but still not delivered. No tracking updates either.',
    priority: 'Low', status: 'Open',
    createdAt: new Date(now - 3600000 * 5).toISOString(),
    updatedAt: new Date(now - 3600000 * 5).toISOString(),
    slaDeadline: new Date(now + 86400000 * 1).toISOString(),
    tags: ['delivery', 'order'],
    history: [
      { id: uuidv4(), action: 'Created', by: 'u7', note: 'Ticket created by customer', timestamp: new Date(now - 3600000*5).toISOString() },
    ],
    comments: [],
    feedback: null,
  },
];

module.exports = { users, categories, complaints, uuidv4 };
