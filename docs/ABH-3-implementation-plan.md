# ABH-3 — BudgetWise implementation plan

## Repo starting point

Current repository is effectively empty aside from scaffolding docs, so Grunt should bootstrap both frontend and backend from scratch in a monorepo layout.

## Recommended architecture

### Monorepo structure

```text
apps/
  web/                  # React + Vite + TypeScript
  api/                  # Express + TypeScript
packages/
  ui/                   # shared UI wrappers if needed later
  config/               # tsconfig/eslint/tailwind presets
  schemas/              # shared zod contracts + TS types
infra/
  docker/               # Dockerfiles and compose files
  aws/                  # ECS task/service notes or IaC if added
```

### Frontend stack

- React + TypeScript + Vite
- Tailwind CSS
- shadcn/ui for app shell, forms, dialogs, sheets, dropdowns, command palette
- React Router for page routing
- TanStack Query for server state
- React Hook Form + zod resolver for forms
- Recharts for dashboard/report charts
- Framer Motion for modest transitions
- next-themes pattern or equivalent theme provider for dark mode in Vite

### Backend stack

- Node.js + Express + TypeScript
- Drizzle ORM + PostgreSQL driver
- zod for request/response validation
- JWT auth with refresh/session persistence in `sessions`
- bcrypt/argon2 for password hashing
- node-cron or server-driven recurring generation job
- csv-stringify or equivalent for CSV export

## Domain model

### Core tables

- `users`
  - id, email, password_hash, full_name, base_currency, theme, reset_token_hash, reset_token_expires_at, created_at, updated_at
- `sessions`
  - id, user_id, refresh_token_hash, expires_at, user_agent, ip_address, created_at, revoked_at
- `accounts`
  - id, user_id, name, type (`checking|savings|credit_card|cash|investment`), currency, opening_balance, current_balance_cache, institution_name, is_archived, created_at, updated_at
- `categories`
  - id, user_id nullable for defaults, name, kind (`income|expense|transfer`), icon, color, is_default, is_system, created_at, updated_at
- `transactions`
  - id, user_id, account_id, category_id, type (`income|expense|transfer`), amount_minor, currency, exchange_rate_to_base, base_amount_minor, transaction_date, merchant/payee, notes, recurring_template_id nullable, created_at, updated_at, deleted_at nullable
- `budgets`
  - id, user_id, category_id, month (`YYYY-MM-01`), amount_minor, currency, rollover_enabled default false, created_at, updated_at
- `recurring_transactions`
  - id, user_id, account_id, category_id, type, amount_minor, currency, frequency (`weekly|monthly`), interval_count, start_date, end_date nullable, next_run_date, notes, is_active, last_generated_at nullable, created_at, updated_at
- `goals`
  - id, user_id, name, target_amount_minor, currency, target_date, linked_account_id nullable, notes, created_at, updated_at, archived_at nullable

### Supporting tables worth adding now

- `account_transfers`
  - optional; use only if Grunt wants first-class transfer pairing
- `exchange_rates`
  - id, base_currency, quote_currency, rate, as_of_date
- `password_reset_requests`
  - optional if reset fields are not kept on `users`

### Important schema choices

- Store money as integer minor units, never float.
- Snapshot `currency`, `exchange_rate_to_base`, and `base_amount_minor` on each transaction for stable historical reporting.
- Categories should be user-scoped plus system defaults seeded at bootstrap.
- Soft-delete transactions so report integrity and auditability remain sane.

## API surface

Base prefix: `/api/v1`

### Auth

- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /auth/me`

### Accounts

- `GET /accounts`
- `POST /accounts`
- `GET /accounts/:id`
- `PATCH /accounts/:id`
- `DELETE /accounts/:id`

### Categories

- `GET /categories?kind=expense|income`
- `POST /categories`
- `PATCH /categories/:id`
- `DELETE /categories/:id`

### Transactions

- `GET /transactions?page=1&pageSize=20&accountId=&categoryId=&from=&to=&minAmount=&maxAmount=&q=`
- `POST /transactions`
- `GET /transactions/:id`
- `PATCH /transactions/:id`
- `DELETE /transactions/:id`

### Budgets

- `GET /budgets?month=2026-07`
- `POST /budgets`
- `PATCH /budgets/:id`
- `DELETE /budgets/:id`
- `GET /budgets/summary?month=2026-07`

### Recurring transactions

- `GET /recurring-transactions`
- `POST /recurring-transactions`
- `PATCH /recurring-transactions/:id`
- `DELETE /recurring-transactions/:id`
- internal job/service: generate due transactions from active templates

### Goals

- `GET /goals`
- `POST /goals`
- `PATCH /goals/:id`
- `DELETE /goals/:id`

### Dashboard + reports

- `GET /dashboard/summary?month=2026-07`
- `GET /dashboard/net-worth-trend?months=12`
- `GET /reports/monthly?month=2026-07`
- `GET /reports/yearly?year=2026`
- `GET /reports/category-breakdown?from=&to=`
- `GET /reports/export/transactions.csv?from=&to=&accountId=&categoryId=`

### Settings

- `GET /settings`
- `PATCH /settings`

## Frontend information architecture

### Top-level routes

- `/login`
- `/signup`
- `/forgot-password`
- `/reset-password`
- `/`
  - redirect to `/dashboard`
- `/dashboard`
- `/accounts`
- `/transactions`
- `/budgets`
- `/goals`
- `/reports`
- `/settings`

### Layout

- Auth layout: centered card, minimal branding
- App layout:
  - left sidebar nav on desktop
  - bottom-safe responsive drawer/sheet on mobile
  - top bar with theme switcher, search trigger, profile menu
  - global command palette (`Cmd+K`) for quick add transaction and navigation

## Page-by-page plan

### Dashboard

Cards:
- net worth
- total balance by account type
- this-month income
- this-month expense
- remaining budget

Charts:
- spending by category pie chart
- cash-flow line chart
- budget progress list with bars
- goals progress summary

### Accounts

- account list cards/table
- add/edit account modal
- per-account balance, currency, type
- derived total converted to base currency

### Transactions

- filter bar: date range, account, category, type, amount bounds, search
- paginated table/list
- add/edit transaction modal or drawer
- delete confirm dialog
- recurring badge and quick duplicate action

### Budgets

- month picker
- category budget rows
- spent / remaining / percentage progress
- overspent highlighting

### Goals

- goal cards with progress bars
- create/edit goal modal
- deadline and projected remaining amount

### Reports

- monthly/yearly toggle
- category breakdown visuals
- cash flow and savings trend
- export CSV action

### Settings

- base currency selector
- theme toggle
- category management UI
- maybe session/logout section

## Shared UI components

- `AppShell`
- `SidebarNav`
- `Topbar`
- `CommandPalette`
- `MetricCard`
- `ChartCard`
- `EmptyState`
- `PageHeader`
- `DataTable`
- `FilterBar`
- `CurrencyAmount`
- `ProgressStat`
- `ConfirmDialog`
- transaction/account/budget/goal/category forms

## Backend module breakdown

- `auth`
- `users`
- `accounts`
- `categories`
- `transactions`
- `budgets`
- `recurring-transactions`
- `goals`
- `reports`
- `dashboard`
- `settings`
- `common` (middleware, error handling, pagination, zod helpers, auth utilities)

## Validation and error handling

- zod schemas per endpoint request body/query/params
- central middleware for parsing and 400 responses
- auth middleware returning 401/403 consistently
- domain errors mapped to 409/404/422 where appropriate

## Recurring transaction strategy

Phase 1 should use a backend generator service:
- on app startup and via scheduled job, find `next_run_date <= today`
- create concrete transaction rows
- advance `next_run_date` by weekly/monthly cadence
- ensure idempotency with transaction + template guard

For ECS deployment, either:
- run a lightweight scheduled ECS task, or
- run generation on API boot plus periodic cron inside a single-instance worker service

## Reporting and aggregation strategy

- Build SQL/Drizzle aggregate queries for:
  - monthly income vs expense totals
  - category grouped expense sums
  - net worth trend over time
  - budget spent vs target per month/category
  - goal funded amount from linked account or explicit contribution calculation

## Deployment plan

### Frontend (Vercel)

- build static Vite app
- set `VITE_API_URL`
- ensure SPA routing fallback handled by Vercel config

### Backend (AWS ECS Fargate)

- Dockerize Express API
- env vars for `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `APP_URL`, `CORS_ORIGIN`
- health endpoint `/health`
- production logging to stdout

### Database (AWS RDS PostgreSQL)

- Drizzle migrations checked into repo
- connection pooling considerations documented
- seed script for default categories and maybe demo data in non-prod

## Suggested execution order for Grunt

1. Bootstrap monorepo tooling and workspace scripts.
2. Stand up API server with health check, env loader, DB connection, migration plumbing.
3. Implement auth/session flow and protected-route shell.
4. Add core schema + migrations + seed defaults.
5. Build accounts/categories/transactions CRUD APIs.
6. Build dashboard/report aggregate endpoints.
7. Build frontend shell, auth screens, dashboard, then CRUD pages.
8. Add recurring generator logic.
9. Add CSV export, multi-currency conversion handling, settings.
10. Add responsive polish, dark mode, animations, command palette.
11. Add Docker + deployment docs/config.

## Definition of done for Pedant/Scribe handoff

- full CRUD for accounts, categories, transactions, budgets, recurring templates, goals
- JWT auth and password reset flow working end-to-end
- dashboard and reports render live aggregated data
- CSV export works
- multi-currency totals convert to base currency consistently
- responsive UI with dark mode and command palette
- Dockerized API deployable to ECS, web deployable to Vercel
- README updated with setup, env vars, migrations, deploy steps

## Risks / decisions to preserve

- Transfer support is underspecified; simplest safe approach is either defer true transfers or model them as paired transactions with a shared transfer group id.
- Password reset requires an email delivery story not specified here; Grunt can implement token generation + placeholder delivery/logging unless pipeline provides mail infra.
- Historical currency accuracy depends on persisted exchange rates per transaction; do not compute old reports from current rates.

## Grunt handoff

Build the monorepo in one pass with shared schemas from day one. Prioritize a thin vertical slice first: auth -> accounts/categories -> transactions -> dashboard, then fill in budgets/goals/reports/recurring.
