# 🚀 Deployment Guide — Micro-Credit Approval Engine

**Production Stack:** Vercel (Frontend) → Render (Backend) → Aiven MySQL (Database)

---

## Overview

```
GitHub Repository
       │
       ├──▶ Vercel          (auto-deploy frontend on push to main)
       └──▶ Render          (auto-deploy backend on push to main)
                │
                └──▶ Aiven MySQL Cloud  (managed database)
```

> **Order matters:** Set up the database first, then the backend (which needs DB credentials), then the frontend (which needs the backend URL).

---

## Step 1 — Aiven MySQL Setup

Aiven provides a free-tier managed MySQL service with SSL enabled by default.

### 1.1 Create an Aiven Account

1. Go to [https://aiven.io](https://aiven.io) and sign up for a free account.
2. Once logged in, click **Create Service**.

### 1.2 Provision MySQL

1. Select **MySQL** as the service type.
2. Choose the **Free** plan (or a paid plan for production workloads).
3. Select your preferred cloud region (e.g., `aws-us-east-1` or `gcp-europe-west1`).
4. Name your service (e.g., `micro-credit-mysql`).
5. Click **Create Service** — provisioning takes ~1–2 minutes.

### 1.3 Get Connection Credentials

1. Navigate to your service → **Overview** tab.
2. Under **Connection information**, click **Parameters** to see individual fields:

   | Parameter | Where to find it |
   |-----------|-----------------|
   | `DB_HOST` | **Host** field (e.g., `mysql-xxxx-yourname.aivencloud.com`) |
   | `DB_PORT` | **Port** field (e.g., `14699`) |
   | `DB_USER` | **User** (default: `avnadmin`) |
   | `DB_PASSWORD` | **Password** (click the eye icon to reveal) |
   | `DB_NAME` | **Database** (default: `defaultdb`) |

3. Keep this tab open — you will need these values in Step 2.

### 1.4 Aiven SSL Notes

Aiven enforces SSL on all connections. The backend's `db.js` already handles this:

```js
ssl: {
  rejectUnauthorized: false   // Required for Aiven's certificate chain
}
```

> ⚠️ Do **not** set `rejectUnauthorized: true` without downloading and configuring Aiven's CA certificate. Using `false` is the standard approach for managed cloud databases.

### 1.5 (Optional) Verify the Connection Locally

```bash
mysql -h <DB_HOST> -P <DB_PORT> -u avnadmin -p --ssl-mode=REQUIRED defaultdb
```

---

## Step 2 — Render Backend Deployment

### 2.1 Prerequisites

- Your repository is pushed to **GitHub**.
- You have a **Render** account at [https://render.com](https://render.com).

### 2.2 Create a New Web Service

1. In the Render dashboard, click **New** → **Web Service**.
2. Connect your GitHub account and select the **Micro--Credit-Approval-Engine** repository.
3. Configure the service:

   | Field | Value |
   |-------|-------|
   | **Name** | `micro-credit-approval-engine-fiserv` |
   | **Root Directory** | `backend` |
   | **Runtime** | `Node` |
   | **Build Command** | `npm install` |
   | **Start Command** | `node src/server.js` |
   | **Health Check Path** | `/health` |
   | **Plan** | Free (or Starter for no cold starts) |

### 2.3 Set Environment Variables

In the Render service dashboard → **Environment** tab, add the following variables:

```
NODE_ENV=production
PORT=5000
DB_HOST=<your-aiven-host>
DB_USER=avnadmin
DB_PASSWORD=<your-aiven-password>
DB_NAME=defaultdb
DB_PORT=<your-aiven-port>
ALLOWED_ORIGINS=https://micro-credit-approval-engine-fiserv.vercel.app
API_BASE_URL=https://micro-credit-approval-engine-fiserv.onrender.com
```

> 📝 Replace `<your-aiven-*>` values with your actual Aiven connection parameters from Step 1.3.

### 2.4 Deploy

1. Click **Create Web Service**.
2. Render will pull from GitHub, run `npm install`, and start the server.
3. Watch the **Logs** tab — you should see:
   ```
   Database Connected Successfully
   Loan Applications Table Ready
   [server] Running on port 5000 (production)
   ```

### 2.5 Verify the Backend

Visit your Render service URL:

```
GET https://micro-credit-approval-engine-fiserv.onrender.com/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Loan Approval Engine Running",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "environment": "production"
}
```

Also check the Swagger docs:
```
https://micro-credit-approval-engine-fiserv.onrender.com/api-docs
```

---

## Step 3 — Vercel Frontend Deployment

### 3.1 Prerequisites

- A **Vercel** account at [https://vercel.com](https://vercel.com).
- Your backend is deployed and its URL is confirmed (Step 2.5).

### 3.2 Import the Project

1. In the Vercel dashboard, click **Add New** → **Project**.
2. Select **Import Git Repository** and choose your GitHub repo.
3. Configure the project:

   | Field | Value |
   |-------|-------|
   | **Framework Preset** | Vite (auto-detected) |
   | **Root Directory** | `frontend` |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `dist` |
   | **Install Command** | `npm install` |

### 3.3 Set Environment Variables

Under **Environment Variables**, add:

```
VITE_API_BASE_URL=https://micro-credit-approval-engine-fiserv.onrender.com
```

> ⚠️ **No trailing slash** on the URL. Vite bakes this into the bundle at build time — ensure it is correct before deploying.

### 3.4 Deploy

1. Click **Deploy**.
2. Vercel will build the React app and publish it to your Vercel domain.
3. Your frontend will be live at:
   ```
   https://micro-credit-approval-engine-fiserv.vercel.app
   ```

### 3.5 SPA Routing

The `frontend/vercel.json` already includes the SPA rewrite rule that prevents 404s on page refresh:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

This file **must be committed** to the repository.

---

## Step 4 — CORS Configuration

CORS is the most common production issue. Follow these steps carefully.

### 4.1 How CORS is Configured

The backend (`backend/src/app.js`) reads `ALLOWED_ORIGINS` from the environment:

```js
const getAllowedOrigins = () => {
  const env = process.env.ALLOWED_ORIGINS;
  if (env) return env.split(",").map((o) => o.trim());
  return ["http://localhost:3000", "http://localhost:5173"]; // dev fallback
};
```

### 4.2 Setting ALLOWED_ORIGINS for Production

In your Render service **Environment** tab, set:

```
ALLOWED_ORIGINS=https://micro-credit-approval-engine-fiserv.vercel.app
```

**Rules:**
- ✅ Use the exact URL Vercel assigned (check your Vercel project's **Domains** tab)
- ✅ Include `https://`
- ❌ Do NOT include a trailing slash (`/`)
- ❌ Do NOT include wildcards (`*`)

### 4.3 Multiple Origins

If you have a custom domain **in addition** to the Vercel URL, separate them with commas:

```
ALLOWED_ORIGINS=https://micro-credit-approval-engine-fiserv.vercel.app,https://yourcustomdomain.com
```

### 4.4 Redeploy After Changes

Any time you update `ALLOWED_ORIGINS`, you **must trigger a redeploy** on Render for the change to take effect (Render restarts the Node process with the new env vars).

---

## Step 5 — End-to-End Verification

Run through this checklist after all three services are deployed:

| Check | URL / Action | Expected Result |
|-------|-------------|----------------|
| Backend health | `GET /health` | `{ "status": "ok" }` |
| Swagger UI | `GET /api-docs` | Interactive API docs load |
| Frontend loads | Visit Vercel URL | React app renders, no CORS errors in DevTools |
| Loan evaluation | Submit a form | Score, decision, and reasons displayed |
| History page | Navigate to `/history` | Past applications loaded from Aiven MySQL |
| Portfolio page | Navigate to `/portfolio` | Aggregate stats loaded from Aiven MySQL |
| PDF report | Click Download Report | PDF downloads from `/api/loan/report/:id` |

---

## 🔄 Auto-Deploy (GitHub → Vercel/Render)

Both Vercel and Render support automatic deployments on every push to `main`:

- **Vercel**: Enabled by default when you import from GitHub.
- **Render**: Enable in **Settings** → **Auto-Deploy** → select your branch (`main`).

> This means every `git push origin main` will trigger a new production build on both platforms.

---

## 🐛 Troubleshooting

### CORS Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| `Access-Control-Allow-Origin` missing in response | `ALLOWED_ORIGINS` not set or wrong value | Set exact Vercel URL in Render env vars, redeploy |
| CORS error only on certain routes | Preflight OPTIONS blocked | Ensure Render service allows `OPTIONS` method (it does by default) |
| Works locally but not in production | Different origin in production | Double-check `VITE_API_BASE_URL` and `ALLOWED_ORIGINS` both match |

### Aiven SSL Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| `CERT_HAS_EXPIRED` or `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | SSL verification rejecting Aiven cert | Confirm `ssl: { rejectUnauthorized: false }` in `backend/src/config/db.js` |
| `ECONNREFUSED` | Wrong host/port | Verify `DB_HOST` and `DB_PORT` from Aiven console |
| `ER_ACCESS_DENIED_ERROR` | Wrong credentials | Re-copy `DB_USER` and `DB_PASSWORD` from Aiven console (password may contain special chars — URL-encode if needed) |
| Timeout on first connection | Aiven firewall | In Aiven console → **Allowed IP addresses** → add `0.0.0.0/0` for Render's dynamic IPs |

### Render Deployment Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| Build fails: `Cannot find module` | `node_modules` not installed | Confirm **Build Command** is `npm install` |
| Service won't start | Wrong start command or missing env vars | Check **Logs** tab; confirm **Start Command** is `node src/server.js` |
| Cold start delays (~30s) | Free tier spins down after 15 min inactivity | Use [UptimeRobot](https://uptimerobot.com) to ping `/health` every 5 min, or upgrade to Starter plan |
| `rootDir` ignored | `render.yaml` not committed | Commit `render.yaml` or manually set Root Directory to `backend` in Render dashboard |
| Memory exceeded | Free tier limit | Optimize queries or upgrade plan |

### Vercel Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| 404 on page refresh | SPA routing not configured | Ensure `frontend/vercel.json` with rewrite rule is committed |
| `VITE_API_BASE_URL` is undefined | Env var not set in Vercel | Add `VITE_API_BASE_URL` in Vercel project → Settings → Environment Variables, then redeploy |
| API calls going to wrong URL | Stale build cache | Trigger a manual redeploy from Vercel dashboard |

---

## 🔁 Updating the Deployment

### Backend Changes

```bash
git add .
git commit -m "feat: update backend logic"
git push origin main
# Render auto-deploys
```

### Frontend Changes

```bash
git add .
git commit -m "feat: update UI component"
git push origin main
# Vercel auto-deploys
```

### Environment Variable Changes

1. Go to the respective dashboard (Render or Vercel).
2. Update the variable value.
3. **Trigger a manual redeploy** — env var changes do not auto-deploy on either platform.

---

## 📌 Quick Reference — All URLs

| Service | URL |
|---------|-----|
| Frontend | `https://micro-credit-approval-engine-fiserv.vercel.app` |
| Backend API | `https://micro-credit-approval-engine-fiserv.onrender.com` |
| Health Check | `https://micro-credit-approval-engine-fiserv.onrender.com/health` |
| Swagger Docs | `https://micro-credit-approval-engine-fiserv.onrender.com/api-docs` |
| Aiven Console | `https://console.aiven.io` |
| Render Dashboard | `https://dashboard.render.com` |
| Vercel Dashboard | `https://vercel.com/dashboard` |

---

*Last updated: May 2026 · Stack: Vercel + Render + Aiven MySQL*
