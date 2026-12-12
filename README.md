# Univibe

[![CI](https://github.com/Sorawas-Laokhom/univibe/actions/workflows/ci.yml/badge.svg)](https://github.com/Sorawas-Laokhom/univibe/actions/workflows/ci.yml)

A university events board. Clubs and organizers submit events, an admin reviews them, and approved events appear on the public site with search and filters.

> **v1** (React + Google Sheets) was a group project for a Programming course.
> **v2** (this repo) is my rebuild: a new backend with Express, PostgreSQL, Prisma, Docker and CI, plus a rewritten TypeScript frontend that uses the v1 design as a guide (with my v1 teammate's permission).

## Features

| Who | What they can do |
|---|---|
| Visitors | Browse upcoming and past events, search (Thai and English), filter by category, open event details |
| Organizers | Register and log in, submit events, see review status and rejection reasons, edit or delete their own events |
| Admin | Review the queue, approve, or reject with a required reason |

Business rules enforced by the API:

- Only approved events are public. Editing an approved event sends it back to review.
- Organizers cannot see or change other organizers' events (returns 404, not 403).
- Approve and reject are atomic: if two admins review the same event, the second gets `409 Conflict`.
- Event times are stored as `timestamptz` and shown in Bangkok time.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["React 19 + TypeScript<br/>TanStack Query, React Router, Tailwind"]
  end
  subgraph Docker Compose
    API["Express 5 API<br/>JWT auth, zod validation"]
    DB[("PostgreSQL 16")]
  end
  UI -- "/api (Vite proxy in dev)" --> API
  API -- Prisma --> DB
  GH["GitHub Actions"] -. "lint, test against Postgres,<br/>docker build, frontend build" .-> API
```

```
backend/    Express API, Prisma schema and migrations, Vitest + supertest tests, Dockerfile
frontend/   React + Vite app
.github/    CI workflow
```

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS
- **Backend:** Node.js, Express 5, Prisma, PostgreSQL 16, zod, JWT, bcrypt, helmet
- **Testing:** Vitest, supertest, against a separate test database
- **DevOps:** Docker, Docker Compose, GitHub Actions, branch protection with required checks

## Run locally

Requires Node 26 and Docker.

```bash
# 1. Backend
cd backend
cp .env.example .env              # set JWT_SECRET (openssl rand -hex 32) and passwords
docker compose up -d db
npm ci
npx prisma migrate deploy
npx prisma db seed                # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run db:seed-dev               # optional: sample events
npm run dev                       # http://localhost:3000

# 2. Frontend (new terminal)
cd frontend
npm ci
npm run dev                       # http://localhost:5173
```

Or run the API in a container: `docker compose up -d` in `backend/` (runs migrations on start).

## Tests

```bash
cd backend
cp .env.test.example .env.test
docker compose exec db createdb -U univibe univibe_test
npm run db:test:migrate
npm test
```

The test setup refuses to run against any database whose name does not end in `_test`, and truncates tables before each test.

CI runs on every pull request: backend lint and tests against a Postgres service container, a Docker image build, and frontend lint and type-checked build. `main` only accepts merges when all three pass.

## API

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | — | API and database status |
| POST | `/auth/register` | — | Create an organizer account |
| POST | `/auth/login` | — | Get a JWT |
| GET | `/auth/me` | user | Current user |
| GET | `/events` | — | Approved events: `q`, `category`, `from`, `to`, `order`, `page`, `limit` |
| GET | `/events/:id` | — | One approved event |
| GET | `/events/mine` | user | My events with status |
| POST | `/events` | user | Submit an event (starts as `PENDING`) |
| PUT | `/events/:id` | owner | Edit (returns to `PENDING`) |
| DELETE | `/events/:id` | owner | Delete |
| GET | `/admin/events` | admin | Review queue by `status` |
| PATCH | `/admin/events/:id/review` | admin | Approve, or reject with `reviewNote` |

## Learnings

Mistakes I made while building this and how I fixed them are in [LEARNINGS.md](LEARNINGS.md).

## Credits

Logo and illustrations were generated with AI for this project.
