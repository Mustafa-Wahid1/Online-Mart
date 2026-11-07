# OnlineMart — Student Web (Next.js)

Production frontend for **OnlineMart**, a UK-style online grocery store. Talks to the **OnlineMart Express + MongoDB** backend over REST (JWT auth).

## Stack

- Next.js 16 · React 19 · TypeScript
- TanStack Query · Zustand (auth)
- Tailwind CSS · sonner toasts

## Prerequisites

1. **Backend running** — OnlineMart backend on `http://localhost:3000` with `URL_PREFIX=v1`
2. Node.js 18+

```bash
# Backend (separate repo)
cd online-mart-backend
cp .env.example .env   # JWT_SECRET ≥32 chars, etc.
npm install && npm run seed && npm run dev
```

## Frontend setup

```bash
cp .env.example .env.local
# NEXT_PUBLIC_BASE_URL=http://localhost:3000/v1

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) if the frontend port differs — Next may use 3001 when 3000 is taken by the API.

### Environment

| Variable | Example | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:3000/v1` | Backend API root (must include `/v1`) |

## Architecture

```
src/
  lib/networking/
    request.ts     # fetch + JWT + ApiError
    mappers.ts     # backend → UI types (pence, isActive→active, …)
    client.ts      # all REST calls
  services/        # TanStack Query hooks only
  stores/auth-store.ts
  app/             # App Router pages (site + admin)
```

- **No mock API** — every call goes through `request()` → real backend.
- Money is stored as **integer pence** in the UI; the client converts pounds ↔ pence at the boundary.
- Auth token lives in Zustand (`om:auth`); `request()` attaches `Authorization: Bearer …` and logs out on 401.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

## Backend endpoint mapping (summary)

| UI action | Method | Path |
|-----------|--------|------|
| Login / Register | POST | `/auth/login`, `/auth/register` |
| Profile | PATCH | `/users/me` |
| Addresses | CRUD | `/addresses` |
| Catalog | GET | `/products`, `/categories` |
| Cart | GET/POST/PATCH/DELETE | `/cart`, `/cart/items` |
| Create order | POST | `/orders` |
| My orders | GET | `/orders/me`, `/orders/me/:id` |
| Cancel | PATCH | `/orders/me/:id/cancel` |
| Pay | POST | `/payments/initiate` + `/payments/:id/mock-complete` |
| Admin | * | `/admin/*` |

Seed admin via backend: `npm run seed` (uses `ADMIN_EMAIL` / `ADMIN_PASSWORD` from backend `.env`).
