# BudgetWise

BudgetWise is a personal finance tracker prototype built as a full-stack TypeScript app with a Next.js frontend and an Express API.

This repo currently ships a working vertical slice for:

- JWT-based signup, login, and authenticated profile lookup
- account, category, transaction, budget, goal, and recurring transaction CRUD APIs
- dashboard summary and report/export endpoints
- a polished landing/dashboard-style UI shell with sidebar navigation and dark visual design
- file-backed local persistence for fast development and demo use

## What was built

### Frontend

The frontend is implemented with **Next.js + React + TypeScript** and includes:

- responsive dashboard-style layout
- sidebar navigation
- dark, minimal visual treatment
- budget progress cards
- savings goals summary
- recent transactions table
- quick-add / command-palette callout in the UI shell

### Backend

The backend is implemented with **Express + TypeScript** and exposes:

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `PATCH /api/v1/auth/settings`
- CRUD endpoints for accounts, categories, transactions, budgets, goals, and recurring transactions
- dashboard summary endpoint
- monthly/yearly/category report endpoints
- CSV transaction export endpoint
- startup recurring-transaction materialization
- zod request validation and JWT auth middleware

## Current architecture

This implementation is a **prototype/dev build**, not the exact final production stack from the original ticket.

### In repo today

- **Frontend:** Next.js 14, React 18, TypeScript
- **Backend:** Express, TypeScript
- **Auth:** JWT + bcryptjs
- **Validation:** zod
- **Charts/UI deps present:** Recharts, lucide-react
- **Persistence:** local JSON file at `data/budgetwise.json`

### Not yet aligned with the original target spec

The original ticket asked for Vite + Tailwind + shadcn/ui + PostgreSQL + Drizzle-backed production deployment. The current implementation does **not** yet include:

- Vite frontend
- Tailwind/shadcn component system
- PostgreSQL wiring
- Drizzle migrations/models in active use
- Docker/ECS/Vercel deployment configuration
- real password reset token delivery flow
- full command palette behavior
- full chart-driven dashboard pages wired to live frontend data

See `docs/IMPLEMENTATION_NOTES.md` for a release/handoff summary.

## Getting started

### Prerequisites

- Node.js 20+ recommended
- npm

### Install

```bash
npm install
```

### Run the frontend

```bash
npm run dev
```

This starts the Next.js app, typically on:

- `http://localhost:3000`

### Run the API

In a second terminal:

```bash
npm run api:dev
```

This starts the Express API, typically on:

- `http://localhost:4000`

### Production build for the frontend

```bash
npm run build
npm start
```

### Type-check

```bash
npm run lint
```

## Project structure

```text
app/                 Next.js app router UI
components/          UI components for the dashboard shell
data/                Local JSON persistence store
src/index.ts         Express API bootstrap
src/routes/          Auth + finance API routes
src/middleware/      JWT auth and zod validation helpers
src/lib/             Schemas and file-store helpers
```

## Data model coverage

The current backend supports these functional areas:

- users
- accounts
- categories
- transactions
- budgets
- recurring transactions
- goals
- settings
- dashboard summaries
- monthly/yearly/category reports
- CSV export

## Notes for reviewers / deploy handoff

- Persistence is currently file-based and intended for local/demo use.
- The recurring transaction engine runs at API startup and materializes due records into the JSON store.
- Multi-currency fields exist on accounts/transactions, but production-grade exchange-rate conversion is not yet implemented.
- The frontend is largely a polished shell/demo surface; most data workflows currently live in the API layer.
- This repo is best treated as a documented prototype that needs a final productionization pass before Vercel + ECS + RDS deployment.

## Suggested next step

Before deployment, complete a hardening pass for:

1. PostgreSQL + Drizzle persistence
2. environment-variable configuration
3. Docker and infra manifests
4. frontend-to-API integration for live dashboards/forms
5. production auth/session/reset flows
6. deployment smoke tests
