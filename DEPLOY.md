# Deploying Connec Live (5-Minute Guide)

Connec has **zero external npm dependencies** and uses Node.js 24 + built-in SQLite (`node:sqlite`). Setting `NODE_ENV=production` automatically:
- Hides the 1-click demo login box and top-bar profile switcher.
- Disables `/api/demo-accounts`.
- Adds standard security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

---

## Option 1: Render (Easiest — 1-Click Blueprint)
1. Push this folder to a GitHub repository.
2. Go to [render.com](https://render.com) → **New → Blueprint** and select your repo.
3. Render automatically reads [render.yaml](render.yaml), builds [Dockerfile](Dockerfile), generates a secret `CONNEC_PHONE_SALT`, and mounts a persistent `/data` disk for `connec.db`.
4. Wait ~2 minutes → open your live HTTPS URL!
   - Health check: `https://<your-app>.onrender.com/api/health`

## Option 2: Railway
1. Push to GitHub → **New Project → Deploy from GitHub Repo**.
2. Railway detects `Dockerfile` automatically.
3. Add a **Volume** mounted at `/data`.
4. Set environment variables:
   - `NODE_ENV=production`
   - `CONNEC_DB_PATH=/data/connec.db`
   - `CONNEC_PHONE_SALT=<any long random string>`
5. Click **Generate Domain** to get your live HTTPS link.

## Option 3: Local Testing in Production Mode
```powershell
$env:NODE_ENV="production"
$env:PORT=3001
node server.js
```

---

## First Live Invite Code
On first launch, starter invite codes are seeded in SQLite:
- `DPS-FOUNDER-1` (5 uses)
- `BATCH19-PRIYA` (3 uses)
- `BATCH18-ROHAN` (3 uses)

Share `https://<your-live-domain>/?invite=DPS-FOUNDER-1` with your first alumni testers so they go straight to **Create Account** with the invite code pre-filled.

---

## Before Scaling Beyond 100 Users
- Put **Cloudflare (Free)** in front of your custom domain for fast image caching & SSL.
- Add **Resend** (free email alerts) or **Firebase FCM** (free Android push alerts) so users get notified outside the app.
- Schedule daily backups of `/data/connec.db`.
