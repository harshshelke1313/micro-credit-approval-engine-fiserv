# 🏦 Micro-Credit Approval Engine

A production-grade, transparent micro-loan approval system with explainable credit scoring built for the Fiserv Hackathon.

| Layer | Technology | Deployment |
|-------|-----------|------------|
| Frontend | React 19 + Vite + Tailwind CSS | **Vercel** |
| Backend | Node.js + Express.js | **Render** |
| Database | MySQL | **Railway** |

---

## 📐 Architecture

```
┌─────────────────────┐        HTTPS/REST       ┌─────────────────────────┐
│                     │ ──────────────────────▶  │                         │
│  React Frontend     │                          │  Express.js Backend     │
│  (Vercel)           │ ◀──────────────────────  │  (Render)               │
│                     │                          │                         │
└─────────────────────┘                          └───────────┬─────────────┘
                                                             │  mysql2
                                                             ▼
                                                  ┌─────────────────────────┐
                                                  │  MySQL Database         │
                                                  │  (Railway)              │
                                                  └─────────────────────────┘
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js ≥ 18
- MySQL running locally (or a Railway DB)

### 1. Clone the repo

```bash
git clone https://github.com/your-username/Micro--Credit-Approval-Engine.git
cd Micro--Credit-Approval-Engine
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env      # then fill in your local DB credentials
npm install
npm run dev               # starts on http://localhost:5000
```

**Backend `.env` (local):**

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=micro_credit_db
DB_PORT=3306
ALLOWED_ORIGINS=http://localhost:3000
API_BASE_URL=http://localhost:5000
```

### 3. Setup Frontend

```bash
cd frontend
cp .env.example .env.local  # already points to localhost:5000
npm install
npm run dev                 # starts on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000).

---

## ☁️ Production Deployment

### Step 1 — Database → Railway

1. Go to [railway.app](https://railway.app) → **New Project** → **Provision MySQL**
2. Click your MySQL service → **Connect** tab
3. Copy the connection details (host, user, password, database, port)
4. The `initDatabase.js` script will auto-create all required tables on first backend boot.

---

### Step 2 — Backend → Render

1. Push this repository to GitHub.
2. Go to [render.com](https://render.com) → **New** → **Web Service**
3. Connect your GitHub repo.
4. Set these values in the Render dashboard:

   | Field | Value |
   |-------|-------|
   | **Root Directory** | `backend` |
   | **Build Command** | `npm install` |
   | **Start Command** | `node src/server.js` |
   | **Health Check Path** | `/health` |

5. Under **Environment Variables**, add:

   ```
   NODE_ENV=production
   PORT=5000
   DB_HOST=<from Railway>
   DB_USER=<from Railway>
   DB_PASSWORD=<from Railway>
   DB_NAME=<from Railway>
   DB_PORT=<from Railway>
   ALLOWED_ORIGINS=https://your-frontend.vercel.app
   API_BASE_URL=https://your-service-name.onrender.com
   ```

6. Deploy — Render will give you a URL like `https://micro-credit-engine.onrender.com`.
7. Verify: visit `https://micro-credit-engine.onrender.com/health` → should return `{ "status": "ok", ... }`.

> **Tip:** Render's free tier spins down after 15 minutes of inactivity. The first request after sleep takes ~30s. Upgrade to a paid plan or use an uptime monitor like [UptimeRobot](https://uptimerobot.com) to keep it warm.

---

### Step 3 — Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repo.
3. Set the **Root Directory** to `frontend`.
4. Vercel will auto-detect Vite. Confirm these build settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Under **Environment Variables**, add:

   ```
   VITE_API_BASE_URL=https://your-service-name.onrender.com
   ```

6. Click **Deploy**.
7. Once deployed, copy your Vercel URL (e.g. `https://micro-credit.vercel.app`).

8. **Go back to Render** and update `ALLOWED_ORIGINS` to your exact Vercel URL:
   ```
   ALLOWED_ORIGINS=https://micro-credit.vercel.app
   ```
   Then redeploy the Render service.

---

### Step 4 — Verify End-to-End

- [ ] `GET https://your-backend.onrender.com/health` → `{ "status": "ok" }`
- [ ] `GET https://your-backend.onrender.com/api-docs` → Swagger UI loads
- [ ] `https://your-frontend.vercel.app` → App loads, no console CORS errors
- [ ] Submit a loan application → decision appears
- [ ] `/history` and `/portfolio` pages load data from Railway DB

---

## 🌳 Project Structure

```
.
├── backend/                  # Express.js API
│   ├── src/
│   │   ├── app.js            # Express setup, CORS, middleware
│   │   ├── server.js         # Entry point, DB connect, graceful shutdown
│   │   ├── config/
│   │   │   ├── db.js         # MySQL connection pool
│   │   │   ├── initDatabase.js  # Auto-migration on startup
│   │   │   ├── swagger.js    # Swagger/OpenAPI spec
│   │   │   └── rules.json    # Credit scoring rule weights
│   │   ├── controllers/
│   │   │   └── loanController.js
│   │   ├── routes/
│   │   │   └── loanRoutes.js
│   │   ├── services/         # Business logic / credit engine
│   │   └── validations/      # Input validation middleware
│   ├── .env.example          # ← copy to .env, fill in credentials
│   └── package.json
│
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── api/
│   │   │   └── loanApi.js    # All API calls, uses VITE_API_BASE_URL
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── LoanEvaluator.jsx
│   │   │   ├── History.jsx
│   │   │   └── Portfolio.jsx
│   │   └── layouts/
│   ├── .env.example          # ← copy to .env.local for local dev
│   ├── vercel.json           # SPA rewrite rules for Vercel
│   └── vite.config.js
│
├── render.yaml               # Render Blueprint (one-click deploy)
├── .gitignore
└── README.md
```

---

## 🔑 Environment Variables Reference

### Frontend (Vercel)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Full URL of the deployed backend | `https://your-api.onrender.com` |

### Backend (Render)

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Runtime environment | `production` |
| `PORT` | HTTP port | `5000` |
| `DB_HOST` | Railway MySQL hostname | `containers-us-west-xxx.railway.app` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `secret` |
| `DB_NAME` | Database name | `railway` |
| `DB_PORT` | MySQL port | `3306` |
| `ALLOWED_ORIGINS` | Comma-separated allowed CORS origins | `https://your-app.vercel.app` |
| `API_BASE_URL` | Public URL of this backend (for Swagger UI) | `https://your-api.onrender.com` |

---

## 📡 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/api/loan/evaluate` | Submit a loan application |
| `GET` | `/api/loan/history` | All past evaluations |
| `GET` | `/api/loan/portfolio/stats` | Aggregate portfolio analytics |
| `GET` | `/api/loan/report/:applicantId` | Download PDF assessment |
| `GET` | `/api-docs` | Interactive Swagger UI |

---

## 🛡️ Security Notes

- All `.env` files are gitignored — **never commit real credentials**.
- CORS is restricted to explicit origins in production.
- DB credentials are injected at runtime via environment variables.
- The `engines` field in `backend/package.json` pins Node.js ≥ 18 on Render.

---

## 🐛 Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS error in browser console | Ensure `ALLOWED_ORIGINS` on Render exactly matches your Vercel URL (no trailing slash) |
| `ECONNREFUSED` on backend startup | Check Railway DB credentials and that DB is not paused |
| Vercel shows 404 on page refresh | The `vercel.json` rewrites rule fixes this — make sure the file is committed |
| Render service sleeping | Use UptimeRobot free monitor to ping `/health` every 5 minutes |
| `Unknown column` DB error | The `initDatabase.js` migration handles this on next startup |
