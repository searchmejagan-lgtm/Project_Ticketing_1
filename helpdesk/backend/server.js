require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/users', require('./routes/users'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/ai', require('./routes/ai'));
app.get('/api/categories', require('./middleware/auth')(), (req, res) => {
  const { db } = require('./db');
  res.json(db.categories);
});

app.get('/health', (req, res) => res.json({ status: 'OK', message: 'Helpdesk API running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`\n🚀 Helpdesk API running at http://localhost:${PORT}\n📋 Default accounts:\n  admin@helpdesk.com / admin123\n  agent@helpdesk.com / agent123\n  supervisor@helpdesk.com / super123\n  customer@helpdesk.com / cust123\n`));
