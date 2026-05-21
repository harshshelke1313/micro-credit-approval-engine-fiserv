# Micro Credit Approval Engine

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-Aiven-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployed-Vercel%20%2B%20Render-000000?style=for-the-badge&logo=vercel" />
  <img src="https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-orange?style=for-the-badge&logo=jsonwebtokens" />
</p>

<p align="center">
  A <strong>production-grade multi-user micro-credit evaluation platform</strong> with JWT authentication, role-based access control, transparent AI-powered credit scoring, and enterprise analytics.
</p>

---

## 🚀 Live Demo

| Service | URL |
|---------|-----|
| **Frontend** | https://micro-credit-approval-engine-fiserv.vercel.app |
| **Backend API** | https://micro-credit-approval-engine-fiserv.onrender.com |
| **Swagger Docs** | https://micro-credit-approval-engine-fiserv.onrender.com/api-docs |

**Default Admin Credentials**
```
Email:    admin@mcae.io
Password: Admin@1234
```

---

## 📐 Architecture

```mermaid
graph TD
  subgraph Frontend [Frontend — Vercel]
    A[React 19 + Vite] --> B[AuthContext + JWT]
    B --> C[PrivateRoute / AdminRoute]
    C --> D[Login / Register]
    C --> E[User Dashboard]
    C --> F[Admin Dashboard + Recharts]
    C --> G[Loan Evaluator]
    C --> H[History + Filters]
    C --> I[Portfolio Stats]
    C --> J[Profile]
  end

  subgraph Backend [Backend — Render]
    K[Express + Helmet + Rate Limit]
    K --> L[/api/auth — Register/Login/Refresh/Logout]
    K --> M[/api/loan — Evaluate/History/Stats/PDF]
    K --> N[/api/admin — Analytics/Users/Applications]
    M --> O[JWT Middleware]
    N --> P[JWT + Admin Role Guard]
    O --> Q[Loan Scoring Engine v1.0]
    O --> R[PDF Report Service — PDFKit]
  end

  subgraph Database [Database — Aiven MySQL]
    S[(users)]
    T[(loan_applications)]
    S -- 1:many FK --> T
  end

  A -- HTTPS + Bearer Token --> K
  Q -- SQL --> T
  R -- SQL --> T
  L -- bcrypt + JWT --> S
```

---

## 🗄️ Database Schema

```sql
-- Users table
CREATE TABLE users (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  full_name     VARCHAR(200) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone_number  VARCHAR(20),
  role          ENUM('user','admin') DEFAULT 'user',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Loan applications (with user ownership)
CREATE TABLE loan_applications (
  id                         INT PRIMARY KEY AUTO_INCREMENT,
  applicant_id               VARCHAR(100) NOT NULL,
  user_id                    INT NULL REFERENCES users(id) ON DELETE SET NULL,
  customer_name              VARCHAR(200),
  customer_email             VARCHAR(255),
  customer_phone             VARCHAR(20),
  monthly_income             DECIMAL(10,2) NOT NULL,
  monthly_expense            DECIMAL(10,2) NOT NULL,
  existing_loans             INT NOT NULL,
  credit_history_months      INT NOT NULL,
  defaults_count             INT NOT NULL,
  score                      INT NOT NULL,         -- 300–900
  decision                   VARCHAR(20) NOT NULL, -- APPROVED | REJECTED
  risk_band                  VARCHAR(20) NOT NULL, -- LOW | MEDIUM | HIGH
  dti_percentage             DECIMAL(5,2),
  recommended_loan_amount    DECIMAL(10,2),
  reasons                    JSON,
  affordable_emi             DECIMAL(10,2),
  estimated_loan_eligibility DECIMAL(10,2),
  created_at                 TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔐 Role-Based Access Control

```mermaid
graph LR
  subgraph User Role
    U1[Submit Loan Evaluation]
    U2[View OWN History]
    U3[Download OWN PDF]
    U4[View OWN Portfolio Stats]
    U5[View Profile]
  end

  subgraph Admin Role
    A1[All User permissions]
    A2[View ALL Applications]
    A3[Admin Analytics Dashboard]
    A4[User Management Table]
    A5[Download ANY PDF]
    A6[Filter/Search Applications]
  end

  JWT --> User Role
  JWT --> Admin Role
```

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, TailwindCSS v3, Recharts |
| **State** | React Context API + useReducer |
| **Auth** | JWT (15-min access) + Refresh Token (7-day httpOnly cookie) |
| **Backend** | Node.js 18+, Express 4, Helmet, express-rate-limit |
| **Validation** | express-validator |
| **Password** | bcryptjs (cost factor 12) |
| **Database** | MySQL 8 on Aiven Cloud |
| **PDF** | PDFKit (streamed, no disk I/O) |
| **Frontend Host** | Vercel |
| **Backend Host** | Render |

---

## 📁 Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # MySQL pool (Aiven)
│   │   │   ├── initDatabase.js    # Auto-migration + admin seed
│   │   │   ├── rules.json         # Scoring rules config
│   │   │   └── swagger.js
│   │   ├── controllers/
│   │   │   ├── authController.js  # Register, login, refresh, logout, me
│   │   │   ├── adminController.js # Users, analytics, applications
│   │   │   └── loanController.js  # Evaluate, history (scoped), PDF
│   │   ├── middleware/
│   │   │   ├── auth.js            # verifyToken, requireRole, optionalAuth
│   │   │   └── rateLimiter.js     # loginLimiter + apiLimiter
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   └── loanRoutes.js
│   │   ├── services/
│   │   │   ├── loanScoringService.js   # ← untouched scoring logic
│   │   │   ├── loanDatabaseService.js
│   │   │   └── pdfReportService.js     # Professional PDF
│   │   ├── validations/
│   │   │   └── loanValidation.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── authApi.js      # login, register, logout, me, refresh
    │   │   └── loanApi.js      # loan + admin APIs + auth interceptor
    │   ├── components/
    │   │   ├── AdminRoute.jsx
    │   │   ├── LoanForm.jsx    # + customer info fields
    │   │   ├── PrivateRoute.jsx
    │   │   ├── ScoreGauge.jsx
    │   │   ├── SkeletonLoader.jsx
    │   │   └── Toast.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx # user, token, login, logout, register
    │   ├── layouts/
    │   │   └── Layout.jsx      # Sidebar + profile dropdown
    │   ├── pages/
    │   │   ├── AdminDashboard.jsx  # Recharts analytics
    │   │   ├── Dashboard.jsx       # User home
    │   │   ├── History.jsx         # Scoped + search + filters
    │   │   ├── Login.jsx
    │   │   ├── LoanEvaluator.jsx
    │   │   ├── Portfolio.jsx
    │   │   ├── Profile.jsx
    │   │   └── Register.jsx
    │   ├── App.jsx             # All routes + AuthProvider
    │   └── index.css
    └── package.json
```

---

## ⚙️ Local Development Setup

### Prerequisites
- Node.js 18+
- MySQL database (Aiven free tier works)

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your Aiven MySQL credentials and JWT secrets
npm install
npm run dev
# Server starts at http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
# Set VITE_API_BASE_URL=http://localhost:5000
npm install
npm run dev
# App starts at http://localhost:3000
```

---

## 🚢 Deployment

### Backend → Render

1. Connect GitHub repo in Render dashboard
2. Set **Root Directory**: `backend`
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `npm start`
5. Add all environment variables from `backend/.env.example`:

| Variable | Value |
|----------|-------|
| `PORT` | `5000` |
| `NODE_ENV` | `production` |
| `DB_HOST` | From Aiven console |
| `DB_USER` | From Aiven console |
| `DB_PASSWORD` | From Aiven console |
| `DB_NAME` | `defaultdb` |
| `DB_PORT` | From Aiven console |
| `ALLOWED_ORIGINS` | `https://your-app.vercel.app` |
| `JWT_SECRET` | Strong random 48+ char string |
| `JWT_REFRESH_SECRET` | Strong random 48+ char string |
| `ADMIN_EMAIL` | `admin@yourcompany.com` |
| `ADMIN_PASSWORD` | Strong password |
| `API_BASE_URL` | `https://your-service.onrender.com` |

### Frontend → Vercel

1. Connect GitHub repo in Vercel dashboard
2. Set **Root Directory**: `frontend`
3. Set **Build Command**: `npm run build`
4. Set **Output Directory**: `dist`
5. Add environment variable:

| Variable | Value |
|----------|-------|
| `VITE_API_BASE_URL` | `https://your-service.onrender.com` |

---

## 🔑 Default Admin Account

The admin user is **automatically created** on first server startup using these environment variables:

```env
ADMIN_EMAIL=admin@mcae.io
ADMIN_PASSWORD=Admin@1234
ADMIN_NAME=Platform Admin
```

> ⚠️ **Change these before production deployment!**

Generate secure JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## 🧠 Scoring Engine

The rule-based engine starts at **900 points** and applies deductions:

| Rule | Condition | Impact |
|------|-----------|--------|
| Income Check | Income < ₹15,000 | **Immediate Reject** |
| DTI Check | DTI > 60% | -250 pts |
| DTI Check | DTI > 45% | -150 pts |
| Defaults | 2+ defaults | **Immediate Reject**, score = 300 |
| Defaults | 1 default | -200 pts |
| Credit History | < 6 months | **Immediate Reject** |
| Credit History | < 12 months | -100 pts |
| Existing Loans | 3+ loans | -100 pts |

**Decision thresholds:**
- Score ≥ 750 → **APPROVED** (LOW risk)
- Score ≥ 550 → **APPROVED** (MEDIUM risk)  
- Score < 550 → **REJECTED** (HIGH risk)

---

## 📊 API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | Public | Create account |
| `POST` | `/api/auth/login` | Public | Get JWT tokens |
| `POST` | `/api/auth/refresh` | Cookie | Refresh access token |
| `POST` | `/api/auth/logout` | Cookie | Clear refresh token |
| `GET`  | `/api/auth/me` | Bearer | Get current user |

### Loan Operations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/loan/evaluate` | Bearer | Submit loan evaluation |
| `GET`  | `/api/loan/history` | Bearer | Get applications (scoped) |
| `GET`  | `/api/loan/portfolio/stats` | Bearer | Get analytics (scoped) |
| `GET`  | `/api/loan/report/:id` | Bearer | Download PDF (ownership checked) |

### Admin Only
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET`  | `/api/admin/analytics` | Admin | Platform-wide analytics |
| `GET`  | `/api/admin/users` | Admin | All users with stats |
| `GET`  | `/api/admin/applications` | Admin | All applications with filters |
| `GET`  | `/api/admin/users/:id/applications` | Admin | Applications for one user |

---

## 🔒 Security Features

- **bcryptjs** password hashing (cost factor 12)
- **JWT** short-lived access tokens (15 minutes)
- **Refresh tokens** in httpOnly cookies (7 days)
- **Helmet.js** security headers
- **Rate limiting**: 10 login attempts / 15 min, 150 API calls / min
- **express-validator** input sanitization
- **Ownership validation** on all data access
- **Role-based guards** on all admin routes
- **CORS** production-only origin whitelist

---

## 📄 License

MIT License — Built for enterprise portfolio demonstration.
