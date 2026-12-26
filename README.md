# AuthFlow — Simple Account & Profile Platform

A small, production-style authentication and profile app. It exists to
demonstrate one thing end to end: how registration, login, JWT
authentication, and a protected profile actually work across a real
frontend, backend, and database — nothing more.

## Demo

[Watch the 2-minute demo video](docs/demo.mp4)

## Screenshots

| Sign in | Sign up |
|---|---|
| ![Sign in](docs/screenshots/sign-in.png) | ![Sign up](docs/screenshots/sign-up.png) |

| The avatar covers its eyes while you type a password | Forgot password |
|---|---|
| ![Avatar covering its eyes](docs/screenshots/password-hidden-eyes.png) | ![Forgot password](docs/screenshots/forgot-password.png) |

| Dashboard | Profile |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Profile](docs/screenshots/profile.png) |

## Features

**Public**
- Split-screen sign in and sign up with an animated avatar that reacts to the form

**Authenticated**
- Forgot password: one-time email link, valid 30 minutes
- Dashboard (account status, role, last login)
- Profile (view + update name, view email, member since)
- Logout

**Under the hood**
- Password hashing with bcrypt
- JWT sessions in an httpOnly cookie, revoked on logout or deactivation
- Rate-limited login and sign-up, security headers
- Request validation with Zod on both frontend and backend
- Centralized error handling with proper HTTP status codes
- Automated API tests (Vitest + Supertest)

## Tech stack

| Layer      | Choices |
|------------|---------|
| Frontend   | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod |
| Backend    | Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT, bcrypt, Zod |
| Testing    | Vitest, Supertest |
| Tooling    | Git, Docker |

## Architecture

```
Browser (React SPA)
     │  axios (JSON, session cookie)
     ▼
Express API  ──controller──▶  service  ──▶  Prisma  ──▶  PostgreSQL
     ▲
     │ JWT verified per-request by auth middleware
```

Each backend request flows **controller → service → database**. Controllers
only handle HTTP concerns (status codes, request/response shape); services
hold the actual business logic; Prisma talks to Postgres. Nothing is
abstracted beyond that.

## Folder structure

```
authflow/
├── backend/
│   ├── prisma/schema.prisma
│   └── src/
│       ├── config/       # env loading, Prisma client singleton
│       ├── controllers/  # HTTP layer
│       ├── services/     # business logic
│       ├── routes/       # route definitions
│       ├── middleware/   # auth, validation, error handling
│       ├── schemas/      # Zod request schemas
│       ├── utils/        # jwt.ts, password.ts
│       └── types/        # Express type augmentation
│   └── tests/            # Vitest + Supertest
├── frontend/
│   └── src/
│       ├── components/   # Navbar, ProtectedRoute, auth layout, avatars, UI primitives
│       ├── layouts/      # MainLayout
│       ├── pages/        # Auth (sign in / sign up), Dashboard, Profile
│       ├── context/      # AuthContext
│       ├── hooks/        # useAuth
│       ├── services/     # axios instance (api.ts)
│       ├── routes/       # AppRoutes
│       └── schemas/      # Zod form schemas
└── docker-compose.yml
```

## Environment variables

**backend/.env** (copy from `backend/.env.example`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string used by Prisma |
| `JWT_SECRET` | Secret used to sign/verify JWTs — use a long random string |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1h` |
| `CLIENT_ORIGIN` | Frontend origin allowed by CORS |
| `PORT` | Port the API listens on (default `4000`) |
| `COOKIE_SAMESITE` | `lax` (default), `strict`, or `none` for unrelated domains |
| `COOKIE_SECURE` | Send the cookie over HTTPS only (default: true in production) |

**frontend/.env** (copy from `frontend/.env.example`)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL the frontend calls, e.g. `http://localhost:4000/api` |

## Local setup

```bash
# Needs Node 22.12+ and pnpm (`corepack enable`, or see https://pnpm.io/installation)
# 1. Install dependencies
cd backend && pnpm install
cd ../frontend && pnpm install

# 2. Configure environment variables
cd ../backend && cp .env.example .env
cd ../frontend && cp .env.example .env
# edit backend/.env with a real JWT_SECRET and DATABASE_URL

# 3. Set up the database (see below), then run migrations
cd ../backend
pnpm exec prisma migrate dev

# 4. Run both apps (in two terminals)
pnpm run dev                     # from backend/  → http://localhost:4000
cd ../frontend && pnpm run dev   # from frontend/ → http://localhost:5173
```

## Database setup

The easiest path is Docker:

```bash
docker run --name authflow-db \
  -e POSTGRES_USER=authflow \
  -e POSTGRES_PASSWORD=authflow \
  -e POSTGRES_DB=authflow \
  -p 5432:5432 -d postgres:16-alpine
```

Then point `DATABASE_URL` in `backend/.env` at it (the `.env.example`
value already matches this container) and run:

```bash
pnpm exec prisma migrate dev
```

This creates the `users` table from `prisma/schema.prisma`.

## API endpoints

| Method | Endpoint | Auth required | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create an account, sets the session cookie |
| POST | `/api/auth/login` | No | Log in, sets the session cookie |
| POST | `/api/auth/forgot-password` | No | Email a reset link (same reply for any email) |
| POST | `/api/auth/reset-password` | No | Set a new password with `{ token, password }` |
| GET | `/api/auth/me` | Yes | Return the current authenticated user |
| POST | `/api/auth/logout` | Yes | Revoke all of the user's tokens |
| GET | `/api/profile` | Yes | Get the current user's profile |
| PUT | `/api/profile` | Yes | Update the current user's name |
| GET | `/health` | No | Health check |

## Authentication flow

1. `POST /auth/register` or `/auth/login` sets a signed JWT containing
   `{ id, email, role, ver }` as an httpOnly, SameSite cookie. Page
   scripts can't read it.
2. The browser sends the cookie automatically (axios `withCredentials`).
3. `requireAuth` verifies the token, then checks the database: the user
   must still be active and `ver` must match their `tokenVersion`.
4. On page load, `AuthContext` calls `GET /auth/me` to restore the session.
5. Logout bumps `tokenVersion`, which ends the session on every device,
   and clears the cookie.
6. State-changing requests from any other origin are refused (CSRF).

**Still open:** without email verification, sign-up has to say when an
email is already registered; the rate limit only slows that probing.

## Testing

```bash
cd backend
pnpm test
```

Covers: successful registration, duplicate email, invalid registration,
successful login, invalid password, protected route without a token,
protected route with an invalid token, and a successful profile
request. Point `DATABASE_URL` at a disposable test database first — the
tests write real rows and clean up after themselves.

## Docker setup

Docker is the fastest way to run the whole thing — no local Node.js,
no local Postgres, no separate `pnpm install` in each folder.

```bash
# from the project root (same folder as docker-compose.yml)
cp .env.example .env
# edit .env: set JWT_SECRET (openssl rand -hex 32) and
# POSTGRES_PASSWORD (openssl rand -hex 16).
# Upgrading an existing setup? Keep POSTGRES_PASSWORD=authflow, or change
# it in the database too (see .env.example).

docker compose up --build
```

That's the entire setup. No manual migration step is needed —
the backend container runs `prisma migrate deploy` automatically
every time it starts (see `backend/Dockerfile`), applying the
migration already shipped in `backend/prisma/migrations/`.

Once it's up:
- Frontend: http://localhost:5173
- Password reset emails (local inbox): http://localhost:8025
- Backend health check: http://localhost:4000/health
- Postgres: exposed on `127.0.0.1:5432` only (user/db: `authflow`, password from `.env`) if
  you want to inspect it with a GUI tool like TablePlus or pgAdmin

Useful commands:

```bash
docker compose ps            # see container status
docker compose logs -f       # follow logs from all services
docker compose logs backend  # logs from just the API
docker compose down          # stop and remove containers
docker compose down -v       # also wipe the Postgres data volume
```

`backend/.env` and `frontend/.env` (copied from their `.env.example`
files) are only needed if you run the apps directly with `pnpm run dev`
instead of Docker — Compose does not read them.

## Deployment

Free-tier-friendly options:

- **Database:** [Neon](https://neon.tech) or [Supabase](https://supabase.com) (managed Postgres, free tier)
- **Backend:** [Render](https://render.com) or [Railway](https://railway.app) (free/low-cost Node hosting)
- **Frontend:** [Vercel](https://vercel.com) or [Netlify](https://netlify.com) (static hosting for the Vite build)

General steps: provision the database first and copy its connection
string into the backend host's `DATABASE_URL`; deploy the backend and
note its public URL; set that URL as `VITE_API_URL` when deploying the
frontend; finally set `CLIENT_ORIGIN` on the backend to the frontend's
deployed URL so CORS allows it.

## What I learned

Building this end to end is the fastest way to actually understand why
each piece of a typical auth stack exists — password hashing, token
signing, middleware ordering, and the very deliberate choice not to
tell a failed login *which* field was wrong.

## Future improvements

- Add refresh tokens instead of a single short-lived access token
- Add email verification
- Move the login rate limit to a shared store if running more than one API instance
