# Student CRM & Management System

One React frontend (customer/student portal **and** administration UIs) backed by a shared Node.js + Express + MySQL REST API.

```
frontend/   React 18 + Vite + TypeScript + Tailwind
  /student/*   student portal (customer UI)
  /admin/*     institute CRM admin area
  /console/*   EduFlow administration console (second admin UI, lazy-loaded)
backend/    Express REST API  ->  /api/v1/*   (MySQL, JWT auth, role based access, tenant isolation)
```

Both UIs keep their original screens; only their data layer changed: instead of a browser-local store they read and write
through the API (the pages still call the same store functions, which update the UI instantly and sync to the server).

## Run locally

### 1. Backend

```bash
cd backend
cp .env.example .env        # fill in MYSQL_*, JWT_SECRET (>= 16 chars)
npm install
npm run db:schema           # creates the tables (sql/schema.sql)
npm run db:seed             # demo data for two organizations (see below)
npm run dev                 # http://localhost:8888  (health: /api/v1/health)
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:8888/api/v1
npm install
npm run dev                 # http://localhost:5173
```

Add the frontend origin to `CORS_ORIGINS` in the backend `.env` if you use another port/host.

### Demo accounts (created by `npm run db:seed`)

| App route | Organization | Sign in as | Default password |
|-----------|--------------|------------|------------------|
| `/student`, `/admin` | Infinity Techno Hub | `rohan.mehta@student.infinitytechnohub.com` (student) | `student123` |
| `/admin` | Infinity Techno Hub | `director@infinitytechnohub.com` (super admin), `priya.counsellor@…`, `accounts@…`, `sameer.faculty@…`, `placements@…` | `Admin@1234` |
| `/console` | PIIDM | `director@piidm.edu` (super admin), `admin@piidm.edu`, `priya.counsellor@piidm.edu`, … | `Admin@1234` |

Override with `SEED_ADMIN_PASSWORD` / `SEED_STUDENT_PASSWORD`. The seed refuses to run when `NODE_ENV=production`.
The one-click demo buttons need `VITE_DEMO_PASSWORD` / `VITE_DEMO_STUDENT_PASSWORD` in the frontend `.env` (leave unset in production).
One sign-in works across `/student`, `/admin` and `/console` (they share the session token).

## API overview (`/api/v1`)

Envelope: `{ success, message, data, pagination? }`, errors `{ success:false, message, errorCode, errors? }`. Bearer JWT on everything except `/auth/*` and `/health`.

| Area | Endpoints |
|------|-----------|
| Auth | `POST /auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/logout`, `/auth/change-password`; `GET /auth/me` |
| Bootstrap | `GET /bootstrap` – everything the signed-in role may read, in one call |
| CRUD (list supports `page,limit,search,sortBy,sortOrder` + filters) | `/students`, `/enquiries`, `/courses`, `/modules`, `/lessons`, `/batches`, `/assignments`, `/examinations`, `/jobs`, `/job-applications`, `/interviews`, `/documents`, `/notifications`, `/certificates` (read/revoke) |
| Read-only | `/attendance`, `/submissions`, `/exam-results`, `/invoices`, `/payments`, `/staff`, `/activity-logs`, `/lesson-progress` |
| Workflows | `POST /enquiries/:id/convert`, `/invoices`, `/payments`, `/attendance/mark`, `/examinations/:id/results`, `/assignments/:id/submissions`, `PATCH /submissions/:id/evaluate`, `POST /certificates`, `/jobs/:id/applications`, `PUT /lesson-progress`, `PATCH /documents/:id/verify`, `POST /notifications/:id/read`, `POST/PATCH /staff`, `POST /students/:id/portal-account`, `POST /activity-logs`, `POST /system/reset-demo` |

Security model: every table carries `organization_id` and the API scopes all queries by the authenticated user's organization (never by client input);
roles (`super_admin, admin, counsellor, accounts, faculty, placement_officer, student`) are enforced per endpoint; students only see their own records;
writes accept whitelisted fields only; money, balances, numbering and result maths are computed server-side in transactions.

## Tests

`backend/test/api.test.js` is an integration suite (auth, RBAC, tenant isolation, billing, conversion). Point the `MYSQL_*` variables at a **disposable** database,
run `npm run db:reset` (drops all tables there and reseeds) and then `npm test`.

## Notes

- The previous IDURAR-based invoice/quote/lead modules and their frontend were removed; the old database tables are not touched by the new schema (use a fresh database).
- `frontend/supabase/` keeps the original Supabase SQL of both apps for reference; it is no longer used.
- Password-reset e-mails are sent through Resend when `RESEND_API_KEY` is set (otherwise the link is logged in development).
