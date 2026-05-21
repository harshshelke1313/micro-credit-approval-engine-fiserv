# 🏦 Micro-Credit Approval Engine

> **Explainable AI-powered micro-loan approval system** built for the Fiserv Hackathon — delivering real-time credit scoring with transparent, rule-based decisioning and a responsive React dashboard.

[![Frontend](https://img.shields.io/badge/Frontend-Vercel-black?style=flat-square&logo=vercel)](https://micro-credit-approval-engine-fiserv.vercel.app)
[![Backend](https://img.shields.io/badge/Backend-Render-46E3B7?style=flat-square&logo=render)](https://micro-credit-approval-engine-fiserv.onrender.com)
[![Database](https://img.shields.io/badge/Database-Aiven%20MySQL-FF5349?style=flat-square&logo=mysql&logoColor=white)](https://aiven.io)
[![Node](https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

---

## 🌐 Live Demo

| Service | URL |
|---------|-----|
| 🖥️ **Frontend (Vercel)** | [https://micro-credit-approval-engine-fiserv.vercel.app](https://micro-credit-approval-engine-fiserv.vercel.app) |
| ⚙️ **Backend API (Render)** | [https://micro-credit-approval-engine-fiserv.onrender.com](https://micro-credit-approval-engine-fiserv.onrender.com) |
| 📖 **Swagger API Docs** | [https://micro-credit-approval-engine-fiserv.onrender.com/api-docs](https://micro-credit-approval-engine-fiserv.onrender.com/api-docs) |
| 💓 **Health Check** | [https://micro-credit-approval-engine-fiserv.onrender.com/health](https://micro-credit-approval-engine-fiserv.onrender.com/health) |

---

## ✨ Project Highlights

| Feature | Description |
|---------|-------------|
| 🤖 **Explainable AI Loan Approval** | Rule-based credit scoring engine with transparent, human-readable reasoning for every decision |
| 📊 **Real-time DTI Analytics** | Live Debt-to-Income ratio visualization with dynamic risk band classification |
| ⚡ **Dynamic Risk Evaluation** | Multi-factor scoring: income, credit history, defaults, EMI capacity, and loan eligibility |
| 🌐 **REST API Architecture** | Fully documented OpenAPI 3.0 / Swagger endpoints for all loan operations |
| ☁️ **Cloud-Native Deployment** | Production stack on Vercel + Render + Aiven MySQL with SSL-secured DB connections |
| 📱 **Responsive React Dashboard** | React 19 + Vite + Tailwind CSS SPA with score gauges, history, and portfolio analytics |
| 📄 **PDF Assessment Reports** | Downloadable per-applicant credit assessment reports via the backend API |

---

## 🏗️ Production Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                            USER / BROWSER                           │
└────────────────────────────────┬────────────────────────────────────┘
                                 │  HTTPS
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│               ☁️  VERCEL  —  React 19 + Vite Frontend               │
│     https://micro-credit-approval-engine-fiserv.vercel.app          │
└────────────────────────────────┬────────────────────────────────────┘
                                 │  HTTPS / REST API
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│              ⚙️  RENDER  —  Node.js + Express.js Backend            │
│     https://micro-credit-approval-engine-fiserv.onrender.com        │
│     • CORS restricted to Vercel origin                              │
│     • Swagger UI at /api-docs                                       │
│     • Health check at /health                                       │
└────────────────────────────────┬────────────────────────────────────┘
                                 │  mysql2  +  SSL/TLS
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│              🗄️  AIVEN  —  Managed MySQL Cloud Database             │
│     • SSL-encrypted connections (rejectUnauthorized: false)         │
│     • Managed backups, monitoring, and high availability            │
│     • Auto-migrated schema on backend startup (initDatabase.js)     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology | Version | Deployment |
|-------|-----------|---------|------------|
| **Frontend** | React + Vite + Tailwind CSS | React 19 | **Vercel** |
| **Backend** | Node.js + Express.js | Node ≥ 18 | **Render** |
| **Database** | MySQL (managed) | MySQL 8 | **Aiven** |
| **API Docs** | Swagger / OpenAPI 3.0 | — | `/api-docs` |
| **HTTP Client** | Axios | ^1.x | — |
| **PDF Reports** | PDFKit | ^0.18 | — |
| **Repository** | GitHub | — | `main` branch |

---

## 📡 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Service health check — returns status, timestamp, environment |
| `POST` | `/api/loan/evaluate` | Submit a loan application — returns score, decision, reasons |
| `GET` | `/api/loan/history` | Retrieve all past loan evaluations from the database |
| `GET` | `/api/loan/portfolio/stats` | Aggregate portfolio analytics (approval rates, score distributions) |
| `GET` | `/api/loan/report/:applicantId` | Download a PDF credit assessment report for an applicant |
| `GET` | `/api-docs` | Interactive Swagger UI with full request/response schemas |

### Example: `POST /api/loan/evaluate`

**Request Body:**
```json
{
  "applicantId": "APPL-001",
  "monthlyIncome": 75000,
  "monthlyExpense": 20000,
  "existingLoans": 1,
  "creditHistoryMonths": 36,
  "defaultsCount": 0
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "applicantId": "APPL-001",
    "score": 82,
    "decision": "APPROVED",
    "riskBand": "LOW",
    "dtiPercentage": 26.67,
    "recommendedLoanAmount": 450000,
    "affordableEmi": 18750,
    "reasons": ["Strong credit history", "Low DTI ratio", "No defaults on record"]
  }
}
```

---

## 🌳 Project Structure

```
.
├── backend/                       # Node.js + Express.js API
│   ├── src/
│   │   ├── app.js                 # Express setup, CORS, middleware
│   │   ├── server.js              # Entry point, DB connect, graceful shutdown
│   │   ├── config/
│   │   │   ├── db.js              # Aiven MySQL connection pool (SSL enabled)
│   │   │   ├── initDatabase.js    # Auto-migration on startup
│   │   │   ├── swagger.js         # Swagger/OpenAPI spec
│   │   │   └── rules.json         # Credit scoring rule weights
│   │   ├── controllers/
│   │   │   └── loanController.js  # Request handlers
│   │   ├── routes/
│   │   │   └── loanRoutes.js      # Route definitions + Swagger JSDoc
│   │   ├── services/              # Business logic / credit engine
│   │   └── validations/           # Input validation middleware
│   ├── .env.example               # ← copy to .env, fill in Aiven credentials
│   └── package.json
│
├── frontend/                      # React 19 + Vite SPA
│   ├── src/
│   │   ├── api/
│   │   │   └── loanApi.js         # All API calls, uses VITE_API_BASE_URL
│   │   ├── components/
│   │   │   ├── LoanForm.jsx       # Main application form
│   │   │   ├── ScoreGauge.jsx     # Animated credit score gauge
│   │   │   ├── LiveDTIBar.jsx     # Real-time DTI visualization
│   │   │   ├── ReasonPanel.jsx    # Explainability reasons display
│   │   │   └── DecisionBadge.jsx  # Approve/Review/Reject badge
│   │   ├── pages/
│   │   │   ├── LoanEvaluator.jsx  # Main evaluation page
│   │   │   ├── History.jsx        # Past evaluations table
│   │   │   └── Portfolio.jsx      # Aggregate portfolio analytics
│   │   └── layouts/               # Shared layout components
│   ├── .env.example               # ← copy to .env.local for local dev
│   ├── vercel.json                # SPA rewrite rules for Vercel
│   └── vite.config.js
│
├── render.yaml                    # Render Blueprint (one-click backend deploy)
├── deployment_guide.md            # Detailed step-by-step deployment guide
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start — Local Development

### Prerequisites

- **Node.js** ≥ 18
- **MySQL** running locally (or an [Aiven](https://aiven.io) free-tier cloud DB)
- **Git**

### 1. Clone the repository

```bash
git clone https://github.com/harshshelke1313/Micro--Credit-Approval-Engine.git
cd Micro--Credit-Approval-Engine
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env      # Fill in your local or Aiven DB credentials
npm install
npm run dev               # Starts on http://localhost:5000
```

**Backend `.env` for local development:**

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_local_password
DB_NAME=micro_credit_db
DB_PORT=3306
ALLOWED_ORIGINS=http://localhost:5173
API_BASE_URL=http://localhost:5000
```

### 3. Setup Frontend

```bash
cd frontend
cp .env.example .env.local    # Points to localhost:5000 by default
npm install
npm run dev                   # Starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ☁️ Production Deployment

> **For the complete step-by-step guide, see [deployment_guide.md](./deployment_guide.md).**

### High-Level Summary

| Step | Service | Action |
|------|---------|--------|
| 1️⃣ | **Aiven** | Create a free MySQL service, copy connection credentials |
| 2️⃣ | **Render** | Deploy backend from GitHub, set Aiven env vars |
| 3️⃣ | **Vercel** | Deploy frontend from GitHub, set `VITE_API_BASE_URL` |
| 4️⃣ | **Render** | Update `ALLOWED_ORIGINS` to your Vercel URL, redeploy |

---

## 🔑 Environment Variables Reference

### Frontend (Vercel)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Full public URL of the deployed backend (no trailing slash) | `https://micro-credit-approval-engine-fiserv.onrender.com` |

### Backend (Render)

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Runtime environment | `production` |
| `PORT` | HTTP listen port | `5000` |
| `DB_HOST` | Aiven MySQL hostname | `mysql-xxxx.aivencloud.com` |
| `DB_USER` | Aiven MySQL username | `avnadmin` |
| `DB_PASSWORD` | Aiven MySQL password | `<from Aiven console>` |
| `DB_NAME` | Database / schema name | `defaultdb` |
| `DB_PORT` | Aiven MySQL port | `14699` (varies) |
| `ALLOWED_ORIGINS` | Comma-separated allowed CORS origins (no trailing slash) | `https://micro-credit-approval-engine-fiserv.vercel.app` |
| `API_BASE_URL` | Public URL of this backend (for Swagger UI) | `https://micro-credit-approval-engine-fiserv.onrender.com` |

---

## ✅ End-to-End Verification Checklist

After deploying all three services, verify the following:

- [ ] `GET https://micro-credit-approval-engine-fiserv.onrender.com/health` → `{ "status": "ok" }`
- [ ] `GET https://micro-credit-approval-engine-fiserv.onrender.com/api-docs` → Swagger UI loads
- [ ] `https://micro-credit-approval-engine-fiserv.vercel.app` → App loads, no console CORS errors
- [ ] Submit a loan application → Credit decision and score appear
- [ ] `/history` page → Loads past evaluations from Aiven MySQL
- [ ] `/portfolio` page → Loads aggregate statistics from Aiven MySQL

---

## 🛡️ Security Notes

- All `.env` files are `.gitignore`d — **never commit real credentials**
- CORS is restricted to explicit origins in production (configured via `ALLOWED_ORIGINS`)
- Database credentials are injected at runtime via environment variables only
- Aiven MySQL enforces SSL/TLS for all connections
- The `engines` field in `backend/package.json` pins Node.js ≥ 18 on Render

---

## 🐛 Troubleshooting

| Issue | Fix |
|-------|-----|
| **CORS error in browser console** | Ensure `ALLOWED_ORIGINS` on Render exactly matches your Vercel URL with no trailing slash |
| **`ECONNREFUSED` on backend startup** | Check Aiven DB credentials, ensure DB service is running, and verify SSL config |
| **Aiven SSL / `CERT_HAS_EXPIRED` error** | Confirm `ssl: { rejectUnauthorized: false }` is set in `db.js` — Aiven uses self-signed certs |
| **Vercel 404 on page refresh** | The `vercel.json` SPA rewrite rule fixes this — ensure the file is committed |
| **Render service cold start (~30s)** | Free tier spins down after inactivity; use [UptimeRobot](https://uptimerobot.com) to ping `/health` every 5 minutes |
| **`Unknown column` DB error** | The `initDatabase.js` migration auto-handles this on next backend startup |
| **Render deploy fails at build** | Confirm `rootDir: backend` is set in `render.yaml` and `npm install` completes without errors |

> **Full troubleshooting guide** → see [deployment_guide.md](./deployment_guide.md)

---

## 📸 Screenshots

> _Screenshots will be added after live deployment is verified._

| View | Preview |
|------|---------|
| Loan Evaluator | _(coming soon)_ |
| Credit Score Gauge | _(coming soon)_ |
| Application History | _(coming soon)_ |
| Portfolio Analytics | _(coming soon)_ |

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

---

## 📄 License

This project is licensed under the **MIT License**.

---

<div align="center">

Built with ❤️ for the **Fiserv Hackathon** · Deployed on **Vercel** + **Render** + **Aiven MySQL**

</div>
