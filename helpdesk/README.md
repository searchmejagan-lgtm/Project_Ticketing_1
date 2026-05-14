# Prodapt Helpdesk 3.0
## Customer Complaint & Resolution Tracking System
### FDE Training Mini Project — Full Stack with AI/LLM Integration

---

## 🏗️ Project Architecture

```
helpdesk/
├── backend/                    # Node.js + Express REST API
│   ├── server.js               # Entry point
│   ├── db.js                   # In-memory database + seed data
│   ├── middleware/
│   │   └── auth.js             # JWT authentication middleware
│   └── routes/
│       ├── auth.js             # Login / Register
│       ├── complaints.js       # Ticket CRUD + workflow
│       ├── users.js            # User management
│       ├── analytics.js        # Dashboard metrics
│       └── ai.js               # LLM (Claude) powered features
│
└── frontend/                   # React.js SPA
    └── src/
        ├── App.js              # Main router
        ├── context/
        │   └── AuthContext.js  # Global auth state
        ├── utils/
        │   └── api.js          # All API calls
        ├── components/
        │   ├── Sidebar.js      # Navigation sidebar
        │   └── StatusBadge.js  # Status/Priority badges
        └── pages/
            ├── LoginPage.js        # Auth screen
            ├── Dashboard.js        # Analytics dashboard
            ├── ComplaintList.js    # Ticket list with filters
            ├── ComplaintDetail.js  # Ticket view + actions + AI chat
            ├── NewComplaint.js     # Ticket submission + AI classify
            └── UserManagement.js   # Admin user CRUD
```

---

## ✨ Key Features

| Feature | Description |
|---|---|
| Role-Based Access | Admin, Supervisor, Agent, Customer roles |
| Ticket Lifecycle | Open → Assigned → In Progress → Escalated → Resolved → Closed |
| SLA Tracking | Auto-calculated deadlines based on priority (Critical=4h, High=24h, Medium=72h, Low=7d) |
| AI Auto-Classify | LLM classifies category, priority & sentiment from description |
| AI Resolution Assist | LLM suggests root cause + resolution steps for agents |
| AI Chat | In-ticket AI assistant for both customers and agents |
| AI Insights | Dashboard-level trend analysis and recommendations |
| Activity Timeline | Full audit trail of all ticket updates |
| CSAT Feedback | Star rating system on resolved tickets |
| Demo Accounts | 4 pre-seeded test users across all roles |

---

## 🚀 Step-by-Step Local Setup

### Prerequisites

Ensure these are installed on your laptop:

| Tool | Version | Download |
|---|---|---|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | Included with Node.js |
| Git | Any | https://git-scm.com |
| VS Code | Any | https://code.visualstudio.com |

Verify installation:
```bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show 9.x.x or higher
```

---

### Step 1: Get the Code

Copy the project folder to your laptop. If received as a ZIP:
```bash
unzip helpdesk.zip
cd helpdesk
```

Or if from Git:
```bash
git clone <repo-url>
cd helpdesk
```

---

### Step 2: Get Your Anthropic API Key

1. Go to **https://console.anthropic.com/**
2. Sign up or log in
3. Navigate to **API Keys** → **Create Key**
4. Copy the key (starts with `sk-ant-...`)

> ⚠️ Keep this key private. Never commit it to Git.

---

### Step 3: Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` in VS Code and fill in:

```env
PORT=5000
JWT_SECRET=my_super_secret_jwt_key_2025
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxx
```

---

### Step 4: Install & Start Backend

```bash
# You should be in the backend/ folder
npm install

# Start the server
node server.js
```

✅ **Expected output:**
```
🚀 Helpdesk API running at http://localhost:5000

📋 Default accounts:
  admin@helpdesk.com / admin123
  agent@helpdesk.com / agent123
  supervisor@helpdesk.com / super123
  customer@helpdesk.com / cust123
```

Test the API is working:
```
Open browser: http://localhost:5000/health
Should show: {"status":"OK","message":"Helpdesk API running"}
```

---

### Step 5: Install & Start Frontend

Open a **new terminal window/tab** (keep backend running):

```bash
cd ../frontend
npm install

# Start React dev server
npm start
```

✅ **Expected:** Browser opens automatically at **http://localhost:3000**

> If browser doesn't open, manually navigate to `http://localhost:3000`

---

### Step 6: Log In and Explore

Use the demo accounts to explore each role:

| Role | Email | Password | What You Can Do |
|---|---|---|---|
| **Admin** | admin@helpdesk.com | admin123 | Full access, user management, AI insights |
| **Supervisor** | supervisor@helpdesk.com | super123 | Monitor escalations, analytics |
| **Agent** | agent@helpdesk.com | agent123 | Handle tickets, AI resolution assist, AI chat |
| **Customer** | customer@helpdesk.com | cust123 | Submit tickets, track status, submit feedback |

---

## 🔑 API Endpoints Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Register customer |

### Complaints
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/complaints | List tickets (role-filtered) |
| GET | /api/complaints/:id | Get ticket details + history |
| POST | /api/complaints | Create new ticket |
| PATCH | /api/complaints/:id | Update status/assignment |
| POST | /api/complaints/:id/feedback | Submit CSAT feedback |

### AI (require Anthropic API key)
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/ai/classify | Auto-classify description |
| POST | /api/ai/suggest-resolution/:id | AI resolution suggestion |
| POST | /api/ai/chat | AI chat assistant |
| GET | /api/ai/insights | Dashboard AI insights |

### Users & Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users | List users (admin) |
| GET | /api/users/agents | List agents (for assignment) |
| POST | /api/users | Create user (admin) |
| PATCH | /api/users/:id/toggle | Enable/disable user |
| GET | /api/analytics/dashboard | Dashboard metrics |

---

## 🧪 Testing with Postman

1. Import these sample requests or test manually:

**Login:**
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json
{ "email": "admin@helpdesk.com", "password": "admin123" }
```

Copy the `token` from response. Use as `Authorization: Bearer <token>` header.

**Create Ticket:**
```
POST http://localhost:5000/api/complaints
Authorization: Bearer <token>
Content-Type: application/json
{
  "categoryId": "cat1",
  "priority": "High",
  "description": "My invoice shows double charges for last month"
}
```

---

## 🛠️ Troubleshooting

| Issue | Solution |
|---|---|
| Port 5000 in use | Change PORT in .env to 5001, update frontend proxy in package.json |
| `npm install` fails | Delete node_modules + package-lock.json, run npm install again |
| AI features show error | Verify ANTHROPIC_API_KEY in .env is correct and has credits |
| CORS errors | Ensure backend is running before starting frontend |
| Login fails | Backend might not be running; check terminal for errors |
| Blank screen | Open browser console (F12) and check for errors |

---

## 📦 Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend | React 18, plain CSS (no UI library) |
| Backend | Node.js 18, Express 4 |
| Database | In-memory (no external DB needed) |
| Authentication | JWT (jsonwebtoken) |
| AI/LLM | Anthropic Claude claude-sonnet-4-20250514 |
| Password Hashing | bcryptjs |

> **Note:** This uses an in-memory database — data resets on backend restart. For production, replace `db.js` with MongoDB/PostgreSQL.

---

## 🔮 Future Enhancements (Phase 2)

- [ ] MongoDB/PostgreSQL persistence
- [ ] File attachment uploads
- [ ] Email notifications (Nodemailer)
- [ ] Real-time updates (Socket.io)
- [ ] Mobile-responsive design improvements
- [ ] Export reports to PDF/Excel
- [ ] Chatbot for first-level triage
- [ ] Multi-language support
