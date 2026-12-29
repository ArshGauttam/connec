# connec

**Warm intros, through people you trust.**

`connec` is an invite-only, privacy-safe warm-intro web app & PWA for school alumni. It turns real-world Layer 1 friendships into a searchable **blind Layer 2 network**—so you can get unstuck without cold DMs or noisy group chats.

- **Palette:** Ink `#000000` · Graphite `#555555` · Mist `#F2F2F2` · Paper `#FFFFFF`
- **Typography:** Bricolage Grotesque (headlines) · Figtree (body)
- **Live app:** https://connec-h7p4.onrender.com

---

## Project Structure

```text
connec/
├── src/
│   ├── server.js          # App entry point, HTTP server, static file host & security headers
│   ├── config.js          # Centralized env configuration, ports & MIME types
│   ├── db/
│   │   ├── adapter.js     # Unified async DB interface (Supabase Postgres or SQLite fallback)
│   │   ├── sqlite.js      # Local SQLite schema & demo seed data
│   │   └── helpers.js     # uid(), normalizeEdge(), safeParseSkills(), mapUserPublic()
│   ├── lib/
│   │   ├── auth.js        # scrypt password hashing, HMAC-SHA256 phone hashing & tokens
│   │   ├── http.js        # sendJson(), parseJsonBody(), parseCookies()
│   │   └── graph.js       # 2-layer graph, privacy checks, scoring, badges & notifications
│   └── routes/
│       └── api.js         # All /api/* REST route handlers
├── public/                # Frontend SPA & installable PWA
│   ├── index.html         # App shell, split auth screen, sidebar, modals
│   ├── styles.css         # Ink / Graphite / Mist / Paper design system
│   ├── app.js             # API client, state, network map SVG, Power Card PNG canvas
│   ├── icon.svg           # Overlapping-circles brand mark
│   ├── manifest.json      # PWA manifest
│   └── sw.js              # Service worker (offline shell cache)
├── supabase/
│   └── schema.sql         # Production Postgres schema (RLS enabled, FK indexes)
├── docs/
│   ├── PRD.md             # Product requirements & launch playbook
│   └── DEPLOY.md          # Render / Railway deployment guide
├── tests/
│   └── api.test.js        # End-to-end API tests (node:test)
├── Dockerfile             # Production container image (node:24-alpine)
├── render.yaml            # Render deployment blueprint
├── .env.example           # Environment variable reference
└── package.json
```

---

## Quick Start (Local)

Requires **Node.js >= 22.5** (uses built-in `node:sqlite` and `node:test`).

```bash
# Start with built-in SQLite (auto-seeds demo alumni & invites)
node src/server.js

# Open http://localhost:3000
```

Run the automated test suite:

```bash
node --test tests/api.test.js
```

**Demo accounts (local / `NODE_ENV=development`):** password is `connec123` (e.g., `aarav@demo.connec`, `priya@demo.connec`, `vikram@external.connec`).

---

## Environment Variables

See [`.env.example`](.env.example):

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | HTTP port |
| `HOST` | `0.0.0.0` | Bind address |
| `NODE_ENV` | `development` | Set to `production` to disable demo accounts & switchers |
| `DATABASE_URL` | *(unset)* | Supabase Postgres URI; falls back to SQLite when unset |
| `CONNEC_DB_PATH` | `data/connec.db` | SQLite file path (local fallback) |
| `CONNEC_PHONE_SALT` | *(dev default)* | Secret HMAC salt for phone-number hashing |

---

## Core API Endpoints

| Area | Routes |
| :--- | :--- |
| **Health & Config** | `GET /api/health`, `GET /api/config`, `GET /api/demo-accounts` |
| **Auth** | `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout` |
| **Profile** | `GET /api/me`, `PATCH /api/me` |
| **Discovery & Graph** | `GET /api/discover?q=&external=`, `GET /api/network` |
| **Warm Intros & Chat** | `GET /api/intros`, `POST /api/intros`, `POST /api/intros/:id/action`, `GET/POST /api/intros/:id/messages` |
| **Open Needs** | `GET /api/needs`, `POST /api/needs`, `PATCH /api/needs/:id/solve`, `POST /api/needs/:id/offer`, `POST /api/needs/:id/recommend` |
| **Contacts & Invites** | `GET /api/contacts`, `POST /api/contacts/sync`, `PATCH /api/contacts/:id`, `POST /api/contacts/:id/invite`, `GET /api/invites`, `POST /api/invites` |
| **Rankings & Alerts** | `GET /api/leaderboard`, `GET /api/notifications`, `POST /api/notifications/read-all` |

---

## Deployment

- **Database:** Supabase Postgres — schema in [`supabase/schema.sql`](supabase/schema.sql) with Row Level Security enabled on all `public` tables and direct `anon`/`authenticated` access revoked.
- **Hosting:** Render Free via [`Dockerfile`](Dockerfile) — see [`docs/DEPLOY.md`](docs/DEPLOY.md) for step-by-step instructions.
