// In-memory database (no external DB needed for local dev)
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const db = {
  users: [],
  complaints: [],
  categories: [],
  complaintHistory: [],
  feedback: [],
  attachments: []
};

// Seed default categories
db.categories = [
  { id: 'cat1', name: 'Billing Issues', description: 'Payment and invoice related issues' },
  { id: 'cat2', name: 'Service Disruption', description: 'Service outages and connectivity issues' },
  { id: 'cat3', name: 'Product Defects', description: 'Defective or faulty products' },
  { id: 'cat4', name: 'Technical Problems', description: 'Technical or software issues' },
  { id: 'cat5', name: 'Delivery Delays', description: 'Shipping and delivery related complaints' },
  { id: 'cat6', name: 'Account Issues', description: 'Account access or management problems' },
  { id: 'cat7', name: 'Customer Service', description: 'Poor customer service experience' }
];

// Seed default users
async function seedUsers() {
  const adminPwd = await bcrypt.hash('admin123', 10);
  const agentPwd = await bcrypt.hash('agent123', 10);
  const supPwd = await bcrypt.hash('super123', 10);
  const custPwd = await bcrypt.hash('cust123', 10);

  db.users = [
    { id: 'u1', name: 'System Admin', email: 'admin@helpdesk.com', password: adminPwd, role: 'admin', createdAt: new Date().toISOString(), active: true },
    { id: 'u2', name: 'Alex Agent', email: 'agent@helpdesk.com', password: agentPwd, role: 'agent', createdAt: new Date().toISOString(), active: true },
    { id: 'u3', name: 'Sam Supervisor', email: 'supervisor@helpdesk.com', password: supPwd, role: 'supervisor', createdAt: new Date().toISOString(), active: true },
    { id: 'u4', name: 'John Customer', email: 'customer@helpdesk.com', password: custPwd, role: 'customer', createdAt: new Date().toISOString(), active: true }
  ];

  // Seed sample complaints
  const now = new Date();
  db.complaints = [
    {
      id: 'CMP-0001', customerId: 'u4', customerName: 'John Customer',
      categoryId: 'cat1', categoryName: 'Billing Issues',
      priority: 'High', status: 'Open',
      description: 'I was charged twice for my monthly subscription on 10th May.',
      assignedTo: null, assignedName: null,
      createdAt: new Date(now - 86400000 * 3).toISOString(), updatedAt: new Date(now - 86400000 * 3).toISOString(),
      slaDeadline: new Date(now - 86400000).toISOString(), slaBreached: true, resolution: null
    },
    {
      id: 'CMP-0002', customerId: 'u4', customerName: 'John Customer',
      categoryId: 'cat4', categoryName: 'Technical Problems',
      priority: 'Medium', status: 'In Progress',
      description: 'The mobile app crashes when I try to view my account details.',
      assignedTo: 'u2', assignedName: 'Alex Agent',
      createdAt: new Date(now - 86400000 * 2).toISOString(), updatedAt: new Date(now - 86400000).toISOString(),
      slaDeadline: new Date(now + 86400000).toISOString(), slaBreached: false, resolution: null
    },
    {
      id: 'CMP-0003', customerId: 'u4', customerName: 'John Customer',
      categoryId: 'cat2', categoryName: 'Service Disruption',
      priority: 'Critical', status: 'Escalated',
      description: 'Internet service has been down for 12 hours affecting my business operations.',
      assignedTo: 'u2', assignedName: 'Alex Agent',
      createdAt: new Date(now - 86400000).toISOString(), updatedAt: new Date(now - 3600000 * 2).toISOString(),
      slaDeadline: new Date(now - 3600000).toISOString(), slaBreached: true, resolution: null
    },
    {
      id: 'CMP-0004', customerId: 'u4', customerName: 'John Customer',
      categoryId: 'cat5', categoryName: 'Delivery Delays',
      priority: 'Low', status: 'Resolved',
      description: 'Order #45678 was supposed to arrive on Monday but has not been delivered.',
      assignedTo: 'u2', assignedName: 'Alex Agent',
      createdAt: new Date(now - 86400000 * 5).toISOString(), updatedAt: new Date(now - 86400000).toISOString(),
      slaDeadline: new Date(now + 86400000 * 2).toISOString(), slaBreached: false,
      resolution: 'Order was delayed due to logistics issue. Redelivery scheduled and completed. Customer confirmed receipt.'
    }
  ];

  // Seed complaint history
  db.complaintHistory = [
    { id: uuidv4(), complaintId: 'CMP-0002', updatedBy: 'Alex Agent', oldStatus: 'Open', newStatus: 'Assigned', note: 'Ticket assigned to agent.', updatedAt: new Date(now - 86400000).toISOString() },
    { id: uuidv4(), complaintId: 'CMP-0002', updatedBy: 'Alex Agent', oldStatus: 'Assigned', newStatus: 'In Progress', note: 'Investigation started. Reproducing the issue in test environment.', updatedAt: new Date(now - 3600000 * 4).toISOString() },
    { id: uuidv4(), complaintId: 'CMP-0003', updatedBy: 'Alex Agent', oldStatus: 'Open', newStatus: 'Escalated', note: 'SLA breached. Escalating to supervisor.', updatedAt: new Date(now - 3600000 * 2).toISOString() },
    { id: uuidv4(), complaintId: 'CMP-0004', updatedBy: 'Alex Agent', oldStatus: 'In Progress', newStatus: 'Resolved', note: 'Issue resolved. Customer confirmed delivery.', updatedAt: new Date(now - 86400000).toISOString() }
  ];
}

seedUsers();

// Helper to generate complaint ID
function generateComplaintId() {
  const maxNum = db.complaints.reduce((max, c) => {
    const num = parseInt(c.id.split('-')[1]) || 0;
    return Math.max(max, num);
  }, 0);
  return `CMP-${String(maxNum + 1).padStart(4, '0')}`;
}

module.exports = { db, generateComplaintId, uuidv4 };
